import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/shared/theme';
import { Button, Detail } from '../components/DataScreen';
import { KinetraLogo } from '../components/WakeScreen';
export default function Welcome() {
  const t = useTheme(),
    router = useRouter();
  return (
    <View style={{ flex: 1, padding: 24, gap: 16, justifyContent: 'center' }}>
      <KinetraLogo full size={56} />
      <Text style={{ color: t.text, fontSize: t.type.display, fontFamily: t.font.display }}>
        EVERY REP.{'\n'}
        <Text style={{ color: t.accent }}>IN FOCUS.</Text>
      </Text>
      <Detail>Use your camera to count reps, check form and track each workout.</Detail>
      <Button title="Get started" onPress={() => router.push('/login')} />
      <Button variant="secondary" title="Create account" onPress={() => router.push('/signup')} />
    </View>
  );
}
