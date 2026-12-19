import { Feather } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { color, font } from '../../constants/entryTheme';

type ActionProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'header' | 'link' | 'icon';
  icon?: React.ComponentProps<typeof Feather>['name'];
  leading?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  error?: boolean;
};

export function Action({
  label, onPress, kind = 'primary', icon, leading, loading, disabled, error,
}: ActionProps) {
  const [focused, setFocused] = useState(false);
  const [hover, setHover] = useState(false);
  const blocked = !!(disabled || loading);
  useEffect(() => {
    if (blocked) {
      setFocused(false);
      setHover(false);
    }
  }, [blocked]);
  const primary = kind === 'primary';
  const link = kind === 'link';
  const bare = link || kind === 'icon';
  const ink = blocked && !loading ? color.hint : primary ? color.canvas : link ? color.accent : color.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy: !!loading }}
      disabled={blocked}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={({ pressed }) => [
        styles.row, styles[kind],
        !blocked && hover && !link && { backgroundColor: primary ? color.highlight : color.hover },
        pressed && { backgroundColor: primary ? color.pressed : color.rule },
        blocked && !loading && !bare && { backgroundColor: color.surface, borderColor: color.rule },
        error && { borderWidth: 2, borderColor: color.error },
      ]}
    >
      {focused && !blocked && <View pointerEvents="none" style={[styles.ring, kind === 'header' && { borderRadius: 40 }]} />}
      {loading ? <ActivityIndicator color={ink} /> : leading}
      {kind !== 'icon' && (
        <Text style={[
          styles.label, { color: ink }, (kind === 'header' || link) && { fontSize: 14 },
          link && hover && { textDecorationLine: 'underline' },
        ]}>
          {loading ? 'Loading...' : label}
        </Text>
      )}
      {icon && !loading && <Feather name={icon} color={ink} size={kind === 'header' ? 17 : 21} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    minHeight: 44, gap: 12, borderRadius: 12,
  },
  primary: { minHeight: 56, backgroundColor: color.accent, paddingHorizontal: 24 },
  secondary: { minHeight: 52, borderWidth: 1, borderColor: color.border, paddingHorizontal: 12 },
  header: { borderWidth: 1, borderColor: color.border, borderRadius: 32, paddingHorizontal: 20, gap: 8 },
  link: { paddingHorizontal: 4, borderRadius: 6 },
  icon: { width: 44 },
  label: { fontFamily: font.bold, fontSize: 16, flexShrink: 1, textAlign: 'center' },
  ring: {
    position: 'absolute', top: -5, bottom: -5, left: -5, right: -5,
    borderRadius: 16, borderWidth: 2, borderColor: color.text,
  },
});
