import React from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { color, font } from '../../constants/entryTheme';
import { Action } from './Action';
import { TrackingPreview } from './TrackingPreview';
import { useEntryLayout } from './useEntryLayout';

type FrameProps = {
  login?: boolean;
  onHeaderPress: () => void;
  children: React.ReactNode;
};

export function EntryFrame({ login = false, onHeaderPress, children }: FrameProps) {
  const { width, height, wide, short, landscape } = useEntryLayout();
  const margin = wide ? Math.round(width * 0.065) : width < 360 ? 16 : 24;
  const available = width - 2 * margin;
  const contentWidth = Math.min(wide ? 1280 : 520, available);
  const size = wide
    ? Math.min(contentWidth * 0.525, landscape ? Math.max(300, height - 92) : Math.max(440, height - 168))
    : Math.min(contentWidth, Math.max(232, height - (short ? 356 : 452)));
  const preview = <TrackingPreview size={Math.max(0, size)} login={login} horizontal={login && !wide} />;

  return (
    <SafeAreaView style={styles.page}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scroll, { paddingHorizontal: margin }]}
        >
          <View style={[styles.header, { maxWidth: wide ? 1280 : 520, paddingVertical: wide && !landscape ? 28 : 12 }]}>
            <View style={styles.brand}>
              <View style={styles.mark}>
                <Image source={require('../../assets/images/in-app-logo.png')} style={styles.logo} />
              </View>
              <Text style={styles.wordmark}>AstraFit</Text>
            </View>
            <Action kind="header" label={login ? 'Back' : 'Log in'} icon={login ? 'arrow-left' : 'arrow-up-right'} onPress={onHeaderPress} />
          </View>
          <View style={[
            styles.content,
            wide ? styles.columns : styles.stack,
            short ? { paddingTop: 4, paddingBottom: 16, gap: 16 } : { paddingTop: 12, paddingBottom: wide ? 56 : 24 },
          ]}>
            {!wide && !login && preview}
            <View style={[styles.copy, wide && { width: '44%' }, login && { maxWidth: 440 }]}>
              <View style={[styles.kicker, !wide && styles.centered]}>
                <View style={styles.dash} />
                <Text style={styles.tagline}>Your personal AI trainer</Text>
              </View>
              {children}
            </View>
            {(wide || login) && preview}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.canvas },
  flex: { flex: 1 },
  scroll: { alignItems: 'center', flexGrow: 1 },
  header: {
    width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  mark: { width: 40, height: 40, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 68, height: 68 },
  wordmark: { fontSize: 26, letterSpacing: -1.2, fontFamily: font.bold, color: color.text, flexShrink: 1 },
  content: { flexGrow: 1, alignItems: 'center', width: '100%' },
  columns: { maxWidth: 1280, flexDirection: 'row', justifyContent: 'space-between' },
  stack: { maxWidth: 520, justifyContent: 'center', gap: 24 },
  copy: { width: '100%' },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  centered: { justifyContent: 'center' },
  dash: { height: 2, width: 32, backgroundColor: color.accent },
  tagline: {
    flexShrink: 1, color: color.accent, fontFamily: font.bold, textTransform: 'uppercase',
    fontSize: 12, lineHeight: 18, letterSpacing: 1.8,
  },
});
