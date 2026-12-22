import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { modes, useTheme } from '@/shared/theme';
import { Button, Chip, Detail, FormError, Label } from '@/shared/ui/DataScreen';
import { KinetraLogo } from '@/shared/ui/WakeScreen';

export default function Welcome() {
  const t = useTheme(),
    router = useRouter();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{
        flexGrow: 1,
        padding: 24,
        gap: 16,
        justifyContent: 'center',
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
      }}
    >
      <KinetraLogo full size={56} />
      <Text style={{ color: t.text, fontSize: t.type.display, fontFamily: t.font.display }}>
        EVERY REP.{'\n'}
        <Text style={{ color: t.accent }}>IN FOCUS.</Text>
      </Text>
      <Detail>Use your camera to count reps, check form and track each workout.</Detail>
      <Button title="Get started" onPress={() => router.push('/login')} />
      <Button variant="secondary" title="Create account" onPress={() => router.push('/signup')} />
      <View style={{ gap: 8, paddingTop: 12 }}>
        <Label>Appearance</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {modes.map((mode) => (
            <Chip key={mode} title={mode} selected={mode === t.mode} onPress={() => t.choose(mode)} />
          ))}
        </View>
        <FormError error={t.error} />
      </View>
    </ScrollView>
  );
}
