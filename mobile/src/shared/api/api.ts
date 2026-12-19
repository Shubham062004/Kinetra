import axios, { AxiosRequestConfig, create as createClient, isAxiosError, isCancel } from 'axios';
import { z } from 'zod';
import { create } from 'zustand';
import { useAuthStore } from '@/features/auth/services/authStore';
import { config } from '@/shared/config/env';
import { health } from '@/shared/api/contracts';

const api = createClient({ baseURL: config.apiUrl, timeout: 15_000 });
const errorBody = z.object({
  success: z.literal(false),
  error: z.object({ code: z.string(), message: z.string() }),
});
type ServerStatus = 'ready' | 'waking' | 'failed';
const useStatus = create<{ status: ServerStatus }>(() => ({ status: 'waking' }));

export const useServerStatus = () => useStatus((state) => state.status);
let wake: Promise<void> | undefined;

function retryable(error: unknown) {
  return (
    isAxiosError(error) &&
    !isCancel(error) &&
    (!error.response || [502, 503, 504].includes(error.response.status))
  );
}

async function retry<T>(request: (attempt: number) => Promise<T>, enabled: boolean): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request(attempt);
    } catch (error) {
      if (!enabled || attempt >= 3 || !retryable(error)) throw error;
      await new Promise<void>((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }
}

function unpack<T>(body: unknown, schema: z.ZodType<T>): T {
  const error = errorBody.safeParse(body);
  if (error.success) throw new Error(error.data.error.message);
  const result = z.object({ success: z.literal(true), data: schema }).safeParse(body);
  if (!result.success) throw new Error('The server returned an unexpected response.');
  return result.data.data;
}

export function wakeServer() {
  if (!config.apiUrl) {
    useStatus.setState({ status: 'failed' });
    return Promise.reject(new Error('Set EXPO_PUBLIC_API_URL to your API base URL.'));
  }
  if (!wake) {
    useStatus.setState({ status: 'waking' });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90_000);
    wake = retry(async (attempt) => {
      const healthUrl = new URL('/health', config.apiUrl).href;
      const { data } = await axios.get<unknown>(healthUrl, {
        signal: controller.signal,
        timeout: attempt === 0 ? 60_000 : 15_000,
      });
      unpack(data, health);
    }, true)
      .then(() => {
        useStatus.setState({ status: 'ready' });
      })
      .catch((error) => {
        wake = undefined;
        useStatus.setState({ status: 'failed' });
        throw error;
      })
      .finally(() => clearTimeout(timer));
  }
  return wake;
}

export async function request<T>(
  schema: z.ZodType<T>,
  options: AxiosRequestConfig & { url: string; public?: boolean; idempotent?: boolean },
): Promise<T> {
  const token = options.public ? null : useAuthStore.getState().token;
  try {
    await wakeServer();
    if (token !== null && token !== useAuthStore.getState().token) throw new Error('Session expired.');
    const response = await retry(
      () => {
        if (token !== null && token !== useAuthStore.getState().token) throw new Error('Session expired.');
        return api.request<unknown>({
          ...options,
          headers: token ? { Authorization: 'Bearer ' + token } : undefined,
        });
      },
      !options.method || options.method.toLowerCase() === 'get' || options.idempotent === true,
    );
    return unpack(response.data, schema);
  } catch (error) {
    if (isAxiosError(error)) {
      if (error.response?.status === 401 && token && token === useAuthStore.getState().token) {
        await useAuthStore.getState().logout();
      }
      const result = errorBody.safeParse(error.response?.data);
      if (result.success) {
        // Preserve HTTP status for the query retry policy.
        error.message = result.data.error.message;
      } else if (error.response) {
        error.message = 'The server returned an unexpected response.';
      } else {
        error.message = 'Could not connect to the server.';
      }
    }
    throw error;
  }
}
