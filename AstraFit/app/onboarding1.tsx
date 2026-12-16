import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useEntryLayout } from '../components/entry/useEntryLayout';
import { Action } from '../components/entry/Action';
import { EntryFrame } from '../components/entry/EntryFrame';
import { color, font } from '../constants/entryTheme';

export default function OnboardingScreen1() {
  const router = useRouter();
  const { width, wide, short, landscape } = useEntryLayout();
  const compact = short && !wide;
  const size = wide ? Math.min(landscape ? 56 : 120, width * 0.083)
    : compact ? Math.min(50, width * 0.098) : Math.min(72, width * 0.17);
  const goToLogin = () => router.push('/login');

  return (
    <EntryFrame onHeaderPress={goToLogin}>
      <Text
        accessibilityRole="header"
        style={[
          styles.heading, !wide && styles.center,
          { fontSize: size, lineHeight: Math.round(size * 0.97) },
        ]}
      >
        AI Posture{compact ? ' ' : '\n'}<Text style={styles.accent}>Tracking</Text>
      </Text>
      <Text style={[
        styles.description, !wide && styles.mobileDescription,
        (compact || landscape) && { marginTop: 12, marginBottom: 16, fontSize: 16, lineHeight: 22 },
      ]}>
        Perfect your form with real-time AI feedback to prevent injuries and maximize gains.
      </Text>
      <View style={wide && styles.button}>
        <Action label="Get Started" icon="arrow-right" onPress={goToLogin} />
      </View>
    </EntryFrame>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontFamily: font.display, textTransform: 'uppercase', color: color.text,
    letterSpacing: -1, paddingRight: 6,
  },
  accent: { color: color.accent },
  center: { textAlign: 'center' },
  description: {
    marginTop: 24, marginBottom: 36, maxWidth: 440, color: color.muted,
    fontFamily: font.body, fontSize: 19, lineHeight: 30,
  },
  mobileDescription: {
    marginTop: 16, marginBottom: 24, textAlign: 'center', alignSelf: 'center',
    fontSize: 16, lineHeight: 24,
  },
  button: { width: 232 },
});
