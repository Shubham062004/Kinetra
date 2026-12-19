import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function DataScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} className="flex-1 bg-slate-50 dark:bg-slate-900">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 36 }}>
        <Text accessibilityRole="header" className="text-3xl font-bold text-slate-900 dark:text-white">{title}</Text>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View className="gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">{children}</View>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text className="font-semibold text-slate-900 dark:text-white">{children}</Text>;
}

export function Detail({ children }: { children: ReactNode }) {
  return <Text className="text-slate-600 dark:text-slate-300">{children}</Text>;
}

export function Button({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      className="self-start rounded-lg bg-[#C1FA49] px-4 py-2 disabled:opacity-50">
      <Text className="font-bold text-[#090B0C]">{title}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View className="gap-1">
      <Label>{label}</Label>
      <TextInput {...props} accessibilityLabel={label} placeholderTextColor="#64748b"
        className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900 dark:border-slate-600 dark:text-white" />
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator accessibilityLabel="Loading" color="#4D7A00" />;
}

export function FormError({ error }: { error: unknown }) {
  if (!error) return null;
  return <Text accessibilityRole="alert" className="text-red-700 dark:text-red-300">{error instanceof Error ? error.message : 'Please try again.'}</Text>;
}

export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  return <Card><FormError error={error} /><Button title="Try again" onPress={retry} /></Card>;
}

export const minutes = (seconds: number) => (seconds / 60).toLocaleString(undefined, { maximumFractionDigits: 1 });
