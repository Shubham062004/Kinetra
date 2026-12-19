import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import 'react-native-reanimated';
import '../global.css';
import { queryClient } from '../src/store/queryClient';
import { QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../src/store/authStore';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { retryWorkouts } from '../src/services/workoutQueue';
import { wakeServer } from '../src/services/api';
import { entryFonts } from '../constants/entryTheme';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

function useProtectedRoute(authenticated: boolean, isLoading: boolean) {
  const [route] = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const loginRequired = useAuthStore(state => state.loginRequired);
  const redirecting = React.useRef(false);

  useEffect(() => {
    if (!navigationState?.key || isLoading) return;
    const publicPage = !route || ['login', 'signup', 'forgot-password', 'verify-otp', 'reset-password', 'onboarding1'].includes(route);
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
  const colorScheme = useColorScheme();
  const [loaded, fontError] = useFonts(entryFonts);
  const [route] = useSegments();
  const entry = !route || route === 'login' || route === 'onboarding1';

  const { isAuthenticated, isLoading, loadStoredAuth } = useAuthStore();
  
  useEffect(() => {
    void wakeServer().catch(() => {});
    loadStoredAuth();
  }, [loadStoredAuth]);

  const ownerId = useAuthStore(state => state.user?.id);
  useEffect(() => {
    if (ownerId && isAuthenticated) void retryWorkouts(ownerId);
  }, [ownerId, isAuthenticated]);

  useProtectedRoute(isAuthenticated, isLoading);

  useEffect(() => {
    if ((loaded || fontError) && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [loaded, fontError, isLoading]);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <View className={entry ? 'flex-1' : 'flex-1 pt-10 bg-gray-50 dark:bg-slate-900'}>
            <StackScreen />
          </View>
          <StatusBar style={entry ? 'light' : 'auto'} />
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function StackScreen() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding1" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="verify-otp" />
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: true, title: 'Settings' }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
    </Stack>
  );
}
