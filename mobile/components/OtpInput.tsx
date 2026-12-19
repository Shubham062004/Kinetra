import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { create } from 'zustand';

// Keep the verified code out of URLs and navigation history.
export const useResetCode = create(() => ({ email: '', code: '' }));

export function OtpInput({ value, onChange }: { value: string; onChange: (code: string) => void }) {
    const [focused, setFocused] = React.useState(false);
    return (
        <View style={styles.row}>
            {Array.from({ length: 6 }, (_, index) => (
                <View key={index} accessible={false} style={[
                    styles.box, focused && index === Math.min(value.length, 5) && styles.focus,
                ]}>
                    <Text style={styles.digit}>{value[index]}</Text>
                </View>
            ))}
            <TextInput
                accessibilityLabel="Six-digit reset code"
                style={[StyleSheet.absoluteFill, { opacity: 0.01 }]}
                value={value}
                autoComplete="one-time-code"
                keyboardType="number-pad"
                caretHidden
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 6))}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 6, marginBottom: 24 },
    box: { flex: 1, height: 52, justifyContent: 'center', borderWidth: 1, borderColor: '#64748b', borderRadius: 10 },
    focus: { borderColor: '#C1FA49' },
    digit: { textAlign: 'center', fontSize: 22, color: '#fff' },
});
