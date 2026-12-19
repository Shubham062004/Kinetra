import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import 'react-native-reanimated';
import '../global.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../src/store/authStore';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { entryFonts } from '../constants/entryTheme';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function useProtectedRoute(user: any, isLoading: boolean) {
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    if (!navigationState?.key || isLoading) return; // Wait until root layout mounts and auth is loaded

    const inTabsGroup = segments[0] === '(tabs)';
    
    // Check if user is on authentication pages
    const isAuthPage = ['login', 'signup', 'verify-otp', 'onboarding1', 'index'].includes(segments[0] || '');

    if (!user && inTabsGroup) {
      // If not authenticated and trying to access tabs, redirect to login
      router.replace('/login' as any);
    } else if (user && isAuthPage) {
      // If authenticated and on auth pages, redirect to tabs
      router.replace('/(tabs)');
    }
  }, [user, segments, navigationState?.key, isLoading, router]);
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded, fontError] = useFonts(entryFonts);
  const [route] = useSegments();
  const entry = !route || route === 'login' || route === 'onboarding1';

  const { isAuthenticated, isLoading, loadStoredAuth } = useAuthStore();
  
  useEffect(() => {
    loadStoredAuth();
  }, [loadStoredAuth]);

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
