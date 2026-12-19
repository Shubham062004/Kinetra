import { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '@/shared/theme';
import { KinetraLogo } from '@/shared/ui/WakeScreen';
import { Button as Action } from '@/shared/ui/DataScreen';
import { Alert, AppState, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { CameraView } from 'expo-camera';
import { randomUUID } from 'expo-crypto';
import { useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PoseDetectionView from '@/features/workout/components/PoseDetectionView';
import SkeletonOverlay from '@/features/workout/components/SkeletonOverlay';
import { useAuthStore } from '@/features/auth/services/authStore';
import { saveWorkout } from '@/features/workout/services/workoutQueue';
import { estimateCalories } from '../../../../../backend/src/shared/calories';
import type { SessionInput } from '@/features/workout/services/pending';
import { useTracking } from '@/features/workout/hooks/useTracking';

type Props = { exercise: { id: string; name: string; met: number }; onExit: () => void };
type Stage = 'runtime' | 'model' | 'ready' | 'failed';

export default function LiveWorkout({ exercise, onExit }: Props) {
  useKeepAwake();
  const t = useTheme(),
    c = t.camera;
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [stage, setStage] = useState<Stage>('runtime');
  const [attempt, setAttempt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [cameraReady, setCameraReady] = useState(false);
  const focused = useIsFocused();
  const [seconds, setSeconds] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const input = useRef<SessionInput | null>(null);
  const finishing = useRef(false);
  const clock = useRef({ elapsed: 0, since: 0 });
  const visible = active && focused;
  const running = stage === 'ready' && cameraReady && visible && !paused && !saving && !saveFailed;
  const fail = useCallback(() => {
    setPaused(true);
    setStage('failed');
  }, []);
  const { camera, detector, overlay, onFrame, engine, stats, display, resetTracking } = useTracking(
    exercise.id,
    running,
    fail,
  );
  const modelStage = useCallback(() => setStage((old) => (old === 'runtime' ? 'model' : old)), []);
  const ready = useCallback(() => setStage((old) => (old === 'failed' ? old : 'ready')), []);
  const loaded = stage === 'ready' && cameraReady;
  const failed = stage === 'failed';

  useEffect(() => {
    if (!visible || loaded || failed) return;
    const timer = setTimeout(fail, 25000);
    return () => clearTimeout(timer);
  }, [visible, loaded, failed, fail, attempt]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      setActive(state === 'active');
      if (state !== 'active') setPaused(true);
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!visible) {
      setPaused(true);
      setCameraReady(false);
    }
  }, [visible]);

  function elapsed() {
    const { elapsed, since } = clock.current;
    return Math.floor((elapsed + (since ? Date.now() - since : 0)) / 1000);
  }

  useEffect(() => {
    if (!running) return;
    const time = clock.current;
    time.since = Date.now();
    const timer = setInterval(() => setSeconds(elapsed()), 500);
    return () => {
      clearInterval(timer);
      time.elapsed += Date.now() - time.since;
      time.since = 0;
    };
  }, [running]);

  const close = useCallback(() => {
    if (finishing.current) return;
    setPaused(true);
    if (!elapsed() && !input.current) return onExit();
    Alert.alert('Leave workout?', 'Leaving now will discard this workout.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onExit },
    ]);
  }, [onExit]);

  useEffect(() => {
    if (!focused) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [focused, close]);

  async function finish() {
    if (finishing.current || !user || !elapsed()) return;
    finishing.current = true;
    setPaused(true);
    setSaving(true);
    try {
      input.current ??= {
        exerciseId: exercise.id,
        requestId: randomUUID(),
        completedAt: new Date().toISOString(),
        durationSeconds: elapsed(),
        totalReps: engine.current.reps,
        formScore: stats.current.average,
      };
      const workout = input.current;
      await saveWorkout(user.id, workout);
      router.replace({
        pathname: '/workout-summary',
        params: {
          exercise: exercise.id,
          totalReps: workout.totalReps,
          duration: workout.durationSeconds,
          calories: estimateCalories(exercise.met, workout.durationSeconds, user.weight),
          form: workout.formScore ?? '',
          faults: JSON.stringify(stats.current.topFaults),
        },
      });
    } catch {
      finishing.current = false;
      setSaveFailed(true);
      setSaving(false);
    }
  }

  function reset() {
    setPaused(true);
    Alert.alert('Reset workout?', 'Clear reps, time and form for this workout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          clock.current = { elapsed: 0, since: 0 };
          setSeconds(0);
          resetTracking();
        },
      },
    ]);
  }
  const score = parseInt(display.score, 10);
  const cueColor = !display.score ? c.text : score >= 90 ? c.good : score >= 70 ? c.warning : c.danger;
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      {visible && !failed && (
        <CameraView
          key={attempt}
          ref={camera}
          facing="front"
          mirror
          mute
          flash="off"
          animateShutter={false}
          style={StyleSheet.absoluteFill}
          onCameraReady={() => setCameraReady(true)}
          onMountError={fail}
        />
      )}
      {running && <SkeletonOverlay source={overlay} />}
      {!failed && (
        <PoseDetectionView
          key={'model' + attempt}
          ref={detector}
          onFrame={onFrame}
          onReady={ready}
          onModelStage={modelStage}
          onError={fail}
        />
      )}
      <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ backgroundColor: t.overlay, paddingHorizontal: 16, paddingVertical: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: t.font.bold, fontSize: 18, color: c.text }}>{exercise.name}</Text>
            <Pressable
              accessibilityRole="button"
              style={{ minHeight: 48, minWidth: 48, justifyContent: 'center' }}
              onPress={close}
            >
              <Text style={{ color: c.accent, fontFamily: t.font.medium }}>Close</Text>
            </Pressable>
          </View>
          {loaded && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Text
                style={{
                  fontFamily: t.font.display,
                  fontSize: t.type.counter,
                  color: c.accent,
                  lineHeight: 88,
                }}
              >
                {display.reps}
              </Text>
              <Text style={{ flex: 1, color: c.muted, fontFamily: t.font.bold }}>REPS</Text>
              <View>
                <Text style={{ fontFamily: t.font.bold, fontSize: 20, color: c.text }}>
                  {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
                </Text>
                <Text style={{ fontFamily: t.font.medium, color: cueColor }}>
                  Form {display.score || '--'}
                </Text>
              </View>
            </View>
          )}
        </View>
        {!loaded && (
          <View
            style={{
              backgroundColor: c.surface,
              margin: 16,
              padding: 24,
              gap: 16,
              borderRadius: t.radius.sheet,
              alignItems: 'center',
            }}
          >
            {failed ? (
              <>
                <Text style={{ color: c.text, fontFamily: t.font.bold, fontSize: 20 }}>
                  Tracking unavailable
                </Text>
                <Text style={{ color: c.text, textAlign: 'center' }}>
                  Check camera access. If your internet is slow, try a stronger Wi-Fi connection.
                </Text>
                <Action
                  title="Retry"
                  onPress={() => {
                    setCameraReady(false);
                    setAttempt((value) => value + 1);
                    setStage('runtime');
                  }}
                />
              </>
            ) : (
              <>
                <KinetraLogo scan size={64} />
                <Text style={{ color: c.text, fontFamily: t.font.medium }}>
                  {stage === 'runtime'
                    ? '1 of 2  Loading TensorFlow.js'
                    : stage === 'model'
                      ? '2 of 2  Loading MoveNet'
                      : 'Starting camera'}
                </Text>
              </>
            )}
          </View>
        )}
        <View style={{ backgroundColor: t.overlay, padding: 12, alignItems: 'center', gap: 12 }}>
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: cueColor, fontFamily: t.font.bold, fontSize: 18, textAlign: 'center' }}
          >
            {saving
              ? 'Saving on device...'
              : saveFailed
                ? 'Could not save. Free device storage and retry before closing.'
                : paused
                  ? 'Paused'
                  : running
                    ? display.cue
                    : 'Keep your full body in view'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {loaded && !saving && !saveFailed && (
              <Action title={paused ? 'Resume' : 'Pause'} onPress={() => setPaused((value) => !value)} />
            )}
            {loaded && !saving && !saveFailed && <Action title="Reset" variant="secondary" onPress={reset} />}
            {(loaded || seconds > 0) && (
              <Action
                title={saveFailed ? 'Retry save' : 'Finish'}
                onPress={finish}
                disabled={saving || seconds < 1}
              />
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
