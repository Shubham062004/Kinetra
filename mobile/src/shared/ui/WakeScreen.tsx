import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { useTheme } from '@/shared/theme';
import { Button, Card, Detail, Label, ProgressRing } from '@/shared/ui/DataScreen';

export function KinetraLogo({
  scan = false,
  size = 64,
  full = false,
}: {
  scan?: boolean;
  size?: number;
  full?: boolean;
}) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (scan && !reduced) y.value = withRepeat(withTiming(size * 0.54, { duration: 1350 }), -1, true);
    return () => cancelAnimation(y);
  }, [scan, reduced, size, y]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: size, height: size, backgroundColor: t.ink, borderRadius: size * 0.24 }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Path
            d="M18 34V18H34M66 18H82V34M82 66V82H66M34 82H18V66M40 32V68M40 52L62 34M40 52L62 68"
            fill="none"
            strokeWidth={7}
            stroke={t.volt}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
        {scan && !reduced && (
          <Animated.View
            style={[
              motion,
              {
                position: 'absolute',
                top: size * 0.22,
                left: size * 0.2,
                width: size * 0.6,
                height: 2,
                backgroundColor: t.volt,
              },
            ]}
          />
        )}
      </View>
      {full && (
        <Text style={{ fontFamily: t.font.display, fontSize: size * 0.78, color: t.text }}>KINETRA</Text>
      )}
    </View>
  );
}

const lines = ['Waking up your coach', 'Calibrating the camera', 'Warming up the model'];
const steps = [
  ['Neck rolls', 'Film pushups from the side.'],
  ['Arm circles', 'Keep your hands in frame when pressing.'],
  ['Hip circles', 'Keep your feet visible for squats.'],
  ['Shoulder rolls', 'Set the phone at hip height for deadlifts.'],
];
export function WakeScreen({ failed, retry }: { failed?: boolean; retry: () => void }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(0);
  const [offset, shift] = useState(0);
  const [stepStart, restart] = useState(4000);
  useEffect(() => {
    if (failed) return;
    const start = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - start), 500);
    return () => clearInterval(timer);
  }, [failed]);
  const seconds = Math.max(0, Math.floor((elapsed - stepStart) / 1000));
  const index = (Math.floor(seconds / 20) + offset) % 4;
  const remaining = 20 - (seconds % 20);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentContainerStyle={{
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        padding: 24,
      }}
    >
      <KinetraLogo size={112} scan={!failed} />
      <Text style={{ fontFamily: t.font.display, fontSize: 40, color: t.text }}>KINETRA</Text>
      {failed || elapsed >= 90000 ? (
        <Card>
          <Label>We couldn’t connect</Label>
          <Detail>Check your internet connection and try again.</Detail>
          <Button title="Retry" onPress={retry} />
        </Card>
      ) : (
        <>
          <Label>{lines[Math.floor(elapsed / 3500) % 3]}</Label>
          {elapsed >= 4000 && (
            <Animated.View
              entering={reduced ? undefined : FadeInDown.duration(360)}
              style={{ width: '100%', maxWidth: 430 }}
            >
              <Card>
                <Label>While you wait</Label>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                  <ProgressRing progress={remaining / 20}>
                    <Label>{remaining}s</Label>
                  </ProgressRing>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Label>{steps[index][0]}</Label>
                    <Detail>{steps[index][1]}</Detail>
                  </View>
                </View>
                <Button
                  variant="secondary"
                  title={'Next warm-up  ' + (index + 1) + ' / 4'}
                  onPress={() => {
                    shift(index + 1);
                    restart(elapsed);
                  }}
                />
                <Detail>The first start of the day can take up to a minute.</Detail>
              </Card>
            </Animated.View>
          )}
        </>
      )}
    </ScrollView>
  );
}
