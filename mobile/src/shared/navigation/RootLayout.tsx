import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import 'react-native-reanimated';
import '../../../global.css';
import { queryClient } from '@/shared/api/queryClient';
import { QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/services/authStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@/shared/theme';
import { WakeScreen } from '@/shared/ui/WakeScreen';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { retryWorkouts } from '@/features/workout/services/workoutQueue';
import { wakeServer, useServerStatus } from '@/shared/api/api';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

function useProtectedRoute(authenticated: boolean, isLoading: boolean) {
  const [route] = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const loginRequired = useAuthStore((state) => state.loginRequired);
  const redirecting = React.useRef(false);

  useEffect(() => {
    if (!navigationState?.key || isLoading) return;
    const publicPage =
      !route ||
      ['login', 'signup', 'forgot-password', 'verify-otp', 'reset-password', 'onboarding1'].includes(route);
    if (!authenticated && (loginRequired || !publicPage) && route !== 'login') {
      if (!redirecting.current) {
        redirecting.current = true;
        router.replace('/login');
      }
      return;
    }
    redirecting.current = false;
    if (route === 'login' && loginRequired) useAuthStore.setState({ loginRequired: false });
    if (authenticated && publicPage) router.replace('/(tabs)');
  }, [authenticated, route, navigationState?.key, isLoading, loginRequired, router]);
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <Root />
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
const fonts = {
  BarlowDisplay: require('../../../assets/fonts/BarlowCondensed-ExtraBoldItalic.ttf'),
  InterRegular: require('../../../assets/fonts/Inter-Regular.ttf'),
  InterBold: require('../../../assets/fonts/Inter-Bold.ttf'),
  InterSemiBold: Inter_600SemiBold,
};
function Root() {
  const t = useTheme();
  const [loaded, fontError] = useFonts(fonts);
  const { isAuthenticated, isLoading, loadStoredAuth, user } = useAuthStore();
  const status = useServerStatus();
  const [attempt, retry] = React.useState(0);
  const [started, start] = React.useState(false);
  useEffect(() => {
    if (started) return;
    let current = true;
    wakeServer()
      .then(async () => {
        if (!current) return;
        await loadStoredAuth();
        if (current) start(true);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [attempt, started, loadStoredAuth]);
  useEffect(() => {
    if (user?.id && isAuthenticated) void retryWorkouts(user.id);
  }, [user?.id, isAuthenticated]);
  const ready = (loaded || !!fontError) && t.hydrated;
  useProtectedRoute(isAuthenticated, isLoading || !started);
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
      {started ? (
        <Stack screenOptions={{ headerShown: false }} />
      ) : (
        <WakeScreen key={attempt} failed={status === 'failed'} retry={() => retry((n) => n + 1)} />
      )}
    </SafeAreaView>
  );
}
