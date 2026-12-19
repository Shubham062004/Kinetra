import { useState } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { config } from '@/shared/config/env';

function loadGoogle() {
  const { googleWebClientId: webClientId, googleIosClientId: iosClientId } = config;
  if (Platform.OS === 'web' || Constants.executionEnvironment === 'storeClient' ||
      !webClientId || (Platform.OS === 'ios' && !iosClientId)) return null;
  try {
    // Expo Go and older builds may lack the native bridge.
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Expo Go lacks this native module.
    const { GoogleSignin } = require('@react-native-google-signin/google-signin') as
      typeof import('@react-native-google-signin/google-signin');
    GoogleSignin.configure({ webClientId, iosClientId });
    return GoogleSignin;
  } catch {
    return null;
  }
}

export function useGoogleSignIn(login: (idToken: string) => Promise<unknown>) {
  const [google] = useState(loadGoogle);
  const [pending, setPending] = useState(false);

  async function signIn() {
    if (!google || pending) return;
    setPending(true);
    try {
      if (Platform.OS === 'android') await google.hasPlayServices();
      const result = await google.signIn();
      if (result.type === 'cancelled') return;
      if (!result.data.idToken) throw new Error('Missing Google ID token');
      await login(result.data.idToken);
    } finally {
      setPending(false);
    }
  }

  return { available: !!google, pending, signIn };
}
