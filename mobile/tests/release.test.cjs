jest.mock('axios', () => ({
  create: jest.fn(() => ({ request: jest.fn() })),
  get: jest.fn(),
  isAxiosError: (error) => error?.isAxiosError === true,
  isCancel: () => false,
}));
jest.mock('@/shared/utils/storage', () => ({
  storage: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() },
}));
jest.mock('@/shared/config/env', () => ({ config: { apiUrl: 'https://example.test/api/' } }));

const axios = require('axios');
const { z } = require('zod');
const { useAuthStore } = require('@/features/auth/services/authStore');
const { request } = require('@/shared/api/api');
const { storage } = require('@/shared/utils/storage');
const { minutes } = require('@/shared/utils/format');
const { resolveDark, parseAppearance } = require('@/shared/theme/appearance');
const send = axios.create.mock.results[0].value.request;
const schema = z.object({ value: z.number() });
const user = { id: 'test', name: 'Test', email: 'test@example.test' };
const response = { data: { success: true, data: { value: 1 } } };
const failure = (status) =>
  Object.assign(new Error(), {
    isAxiosError: true,
    response: { status, data: { success: false, error: { code: 'FAIL', message: 'Request failed' } } },
  });

beforeEach(() => {
  send.mockReset();
  storage.removeItem.mockClear();
  storage.setItem.mockClear();
  axios.get.mockResolvedValue({ data: { success: true, data: { status: 'ok', uptime: 1 } } });
  useAuthStore.setState({ token: null, user: null, isAuthenticated: false, loginRequired: false });
});
afterEach(() => jest.useRealTimers());

test('retries a transient GET but sends a regular POST only once', async () => {
  jest.useFakeTimers();
  send.mockRejectedValueOnce(failure(503)).mockResolvedValueOnce(response);
  const pending = request(schema, { url: 'workouts' });
  await jest.runAllTimersAsync();
  await expect(pending).resolves.toEqual({ value: 1 });
  expect(send).toHaveBeenCalledTimes(2);
  send.mockReset().mockRejectedValueOnce(failure(503));
  await expect(request(schema, { method: 'POST', url: 'auth/login', public: true })).rejects.toThrow(
    'Request failed',
  );
  expect(send).toHaveBeenCalledTimes(1);
});

test('simultaneous 401s clear private auth once, while a public login failure keeps the session', async () => {
  await useAuthStore.getState().setAuth(user, 'test-token');
  expect(storage.setItem).toHaveBeenCalledWith('userToken', 'test-token');
  send.mockRejectedValue(failure(401));
  await expect(request(schema, { url: 'auth/login', method: 'POST', public: true })).rejects.toThrow();
  expect(useAuthStore.getState().token).toBe('test-token');
  await Promise.allSettled([request(schema, { url: 'user/profile' }), request(schema, { url: 'workouts' })]);
  expect(storage.removeItem).toHaveBeenCalledTimes(1);
  expect(useAuthStore.getState()).toMatchObject({ token: null, user: null, loginRequired: true });
});

test.each([
  ['Light', 'dark', false],
  ['Dark', 'light', true],
  ['System', 'dark', true],
  ['System', 'light', false],
  ['System', null, false],
])('%s with system %s selects dark=%s', (mode, system, dark) => {
  expect(resolveDark(mode, system)).toBe(dark);
  expect(parseAppearance(mode)).toBe(mode);
});

test('unknown stored appearance falls back to System and duration is formatted in minutes', () => {
  expect(parseAppearance('unknown')).toBe('System');
  expect(minutes(90)).toBe((1.5).toLocaleString());
  expect(minutes(0)).toBe('0');
});
