import React, { createContext, useContext, useEffect, useState } from 'react';
import { View, useColorScheme, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { vars } from 'nativewind';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { storage } from '@/shared/utils/storage';
import { tokens } from '@/shared/theme/tokens';

export const modes = ['Light', 'Dark', 'System'] as const;
type Mode = (typeof modes)[number];
function usePreferences() {
  const [mode, setMode] = useState<Mode>('System');
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<unknown>();
  const system = useColorScheme();
  const dark = mode === 'Dark' || (mode === 'System' && system === 'dark');
  const colors = dark ? tokens.dark : tokens.light;
  useEffect(() => {
    async function restore() {
      const saved = (await AsyncStorage.getItem('appearance')) ?? (await storage.getItem('appearance'));
      const choice = modes.find((m) => m === saved);
      if (choice) setMode(choice);
    }
    restore()
      .catch(setError)
      .finally(() => setHydrated(true));
  }, []);
  useEffect(() => {
    if (Platform.OS === 'android')
      void NavigationBar.setButtonStyleAsync(dark ? 'light' : 'dark').catch(() => {});
  }, [dark]);
  function choose(next: Mode) {
    setMode(next);
    setError(undefined);
    void AsyncStorage.setItem('appearance', next).catch(setError);
  }
  return { ...tokens, ...colors, colors, dark, mode, choose, error, hydrated, camera: tokens.dark };
}
const Context = createContext<ReturnType<typeof usePreferences> | null>(null);
export function useTheme() {
  const theme = useContext(Context);
  if (!theme) throw Error('Missing theme provider');
  return theme;
}
export function ThemeProvider({ children }: React.PropsWithChildren) {
  const t = usePreferences();
  const base = t.dark ? DarkTheme : DefaultTheme;
  const variables = vars(Object.fromEntries(Object.entries(t.colors).map(([k, v]) => ['--' + k, v])));
  return (
    <Context.Provider value={t}>
      <NavigationTheme
        value={{
          ...base,
          colors: {
            ...base.colors,
            primary: t.accent,
            background: t.background,
            card: t.surface,
            text: t.text,
            border: t.border,
            notification: t.danger,
          },
        }}
      >
        <View style={[variables, { flex: 1, backgroundColor: t.background }]}>
          <StatusBar style={t.dark ? 'light' : 'dark'} />
          {children}
        </View>
      </NavigationTheme>
    </Context.Provider>
  );
}
