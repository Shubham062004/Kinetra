import { useTheme } from '@/shared/theme';
import { useFormScroll } from '@/shared/ui/DataScreen';
import type { MeasuredView } from '@/shared/ui/keyboard';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { create } from 'zustand';

// Keep the verified code out of URLs and navigation history.
export const useResetCode = create(() => ({ email: '', code: '' }));

export function OtpInput({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const t = useTheme();
  const formScroll = useFormScroll();
  const rowRef = React.useRef<MeasuredView>(null);
  const [focused, setFocused] = React.useState(false);
  return (
    <View ref={rowRef} collapsable={false} style={styles.row}>
      {Array.from({ length: 6 }, (_, index) => (
        <View
          key={index}
          accessible={false}
          style={[
            styles.box,
            { borderColor: t.border, backgroundColor: t.surface },
            focused && index === Math.min(value.length, 5) && { borderColor: t.accent },
          ]}
        >
          <Text style={[styles.digit, { color: t.text, fontFamily: t.font.bold }]}>{value[index]}</Text>
        </View>
      ))}
      <TextInput
        accessibilityLabel="Six-digit reset code"
        style={[StyleSheet.absoluteFill, { opacity: 0.01 }]}
        value={value}
        autoComplete="one-time-code"
        keyboardType="number-pad"
        caretHidden
        onFocus={() => {
          setFocused(true);
          formScroll?.registerField(rowRef);
          formScroll?.ensureVisible(rowRef);
        }}
        onBlur={() => {
          setFocused(false);
          formScroll?.registerField(null, rowRef);
        }}
        onChangeText={(text) => {
          formScroll?.registerField(rowRef);
          formScroll?.ensureVisible(rowRef);
          onChange(text.replace(/\D/g, '').slice(0, 6));
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, marginBottom: 24 },
  box: { flex: 1, height: 52, justifyContent: 'center', borderWidth: 1, borderRadius: 10 },
  digit: { textAlign: 'center', fontSize: 22 },
});
