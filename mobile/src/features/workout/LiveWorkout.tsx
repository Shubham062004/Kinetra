import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { CameraView } from 'expo-camera';
import { randomUUID } from 'expo-crypto';
import { useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PoseDetectionView from '../../components/PoseDetectionView';
import SkeletonOverlay from '../../components/SkeletonOverlay';
import { useAuthStore } from '../../store/authStore';
import { saveWorkout } from '../../services/workoutQueue';
import { estimateCalories } from '../../../../backend/src/shared/calories';
import type { SessionInput } from './pending';
import { useTracking } from './useTracking';

type Props = { exercise: { id: string; name: string; met: number }; onExit: () => void };
type Stage = 'runtime' | 'model' | 'ready' | 'failed';

function Action({ title, onPress, disabled = false }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    className="bg-[#C1FA49] px-6 py-3 rounded-2xl disabled:opacity-50">
    <Text className="font-bold text-base text-[#090B0C]">{title}</Text>
  </Pressable>;
}

export default function LiveWorkout({ exercise, onExit }: Props) {
  useKeepAwake();
  const router = useRouter();
  const user = useAuthStore(state => state.user);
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
  const { camera, detector, overlay, onFrame, engine, stats, display } = useTracking(exercise.id, running, fail);
  const modelStage = useCallback(() => setStage(old => old === 'runtime' ? 'model' : old), []);
  const ready = useCallback(() => setStage(old => old === 'failed' ? old : 'ready'), []);
  const loaded = stage === 'ready' && cameraReady;
  const failed = stage === 'failed';

  useEffect(() => {
    if (!visible || loaded || failed) return;
    const timer = setTimeout(fail, 25000);
    return () => clearTimeout(timer);
  }, [visible, loaded, failed, fail, attempt]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', state => {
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
      { text: 'Stay', style: 'cancel' }, { text: 'Discard', style: 'destructive', onPress: onExit },
    ]);
  }, [onExit]);

  useEffect(() => {
    if (!focused) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [focused, close]);

  async function finish() {
    if (finishing.current || !user || !elapsed()) return;
    finishing.current = true;
    setPaused(true);
    setSaving(true);
    try {
      input.current ??= {
        exerciseId: exercise.id, requestId: randomUUID(), completedAt: new Date().toISOString(),
        durationSeconds: elapsed(), totalReps: engine.current.reps, formScore: stats.current.average,
      };
      const workout = input.current;
      await saveWorkout(user.id, workout);
      router.replace({ pathname: '/workout-summary', params: {
        exercise: exercise.id, totalReps: workout.totalReps, duration: workout.durationSeconds,
        calories: estimateCalories(exercise.met, workout.durationSeconds, user.weight),
        form: workout.formScore ?? '', faults: JSON.stringify(stats.current.topFaults),
      } });
    } catch {
      finishing.current = false;
      setSaveFailed(true);
      setSaving(false);
    }
  }

  return <View className="flex-1 bg-[#090B0C]">
    {visible && !failed && <CameraView key={attempt} ref={camera} facing="front" mirror mute flash="off"
      animateShutter={false} style={StyleSheet.absoluteFill}
      onCameraReady={() => setCameraReady(true)} onMountError={fail} />}
    {running && <SkeletonOverlay source={overlay} />}
    {!failed && <PoseDetectionView key={'model' + attempt} ref={detector} onFrame={onFrame}
      onReady={ready} onModelStage={modelStage} onError={fail} />}
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ flex: 1, justifyContent: 'space-between' }}>
      <View className="bg-black/80 p-4 gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-white font-bold text-xl">{exercise.name}</Text>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={close}><Text className="text-[#C1FA49]">Close</Text></Pressable>
        </View>
        <Text className="text-white text-lg">{display.reps} reps    {seconds}s    {display.score && display.score + ' form'}    {display.angle}</Text>
      </View>
      {!loaded && <View className="m-5 p-6 gap-4 rounded-3xl bg-[#151A17] items-center">
        {failed ? <>
          <Text className="text-white font-bold text-xl">Tracking unavailable</Text>
          <Text className="text-[#F4F6F0] text-center">Check camera access. If your internet is slow, try a stronger Wi-Fi connection.</Text>
          <Action title="Retry" onPress={() => {
            setCameraReady(false);
            setAttempt(value => value + 1);
            setStage('runtime');
          }} />
        </> : <>
          <ActivityIndicator color="#C1FA49" />
          <Text className="text-white">{stage === 'runtime' ? '1 of 2  Loading TensorFlow.js'
            : stage === 'model' ? '2 of 2  Loading MoveNet' : 'Starting camera'}</Text>
        </>}
      </View>}
      <View className="bg-black/90 p-5 items-center gap-4">
        <Text accessibilityLiveRegion="polite" className="text-white font-bold text-center text-lg">
          {saving ? 'Saving on device...' : saveFailed ? 'Could not save. Free device storage and retry before closing.'
            : paused ? 'Paused' : running ? display.cue : 'Keep your full body in view'}
        </Text>
        <View className="flex-row gap-4">
          {loaded && !saving && !saveFailed && <Action title={paused ? 'Resume' : 'Pause'} onPress={() => setPaused(value => !value)} />}
          {(loaded || seconds > 0) && <Action title={saveFailed ? 'Retry save' : 'Finish'} onPress={finish} disabled={saving || seconds < 1} />}
        </View>
      </View>
    </SafeAreaView>
  </View>;
}
