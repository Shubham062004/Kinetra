import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraView } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import type { Detection, PoseDetectionHandle } from '@/features/workout/components/PoseDetectionView';
import type { Frame } from '@/features/workout/components/SkeletonOverlay';
import { capture } from '@/features/workout/services/capture';
import { analyzeExercise, initialState, WorkoutStats, type Result } from '@/features/workout/ml/exerciseEngine';

export function useTracking(id: string, running: boolean, onError: () => void) {
  const camera = useRef<CameraView>(null);
  const detector = useRef<PoseDetectionHandle>(null);
  const overlay = useRef<Frame | null>(null);
  const engine = useRef(initialState);
  const stats = useRef(new WorkoutStats());
  const latest = useRef<Result | null>(null);
  const lastSeen = useRef(0);
  const serial = useRef(0);
  const accept = useRef<((frame: Detection) => void) | null>(null);
  const onFrame = useCallback((frame: Detection) => accept.current?.(frame), []);
  const [display, setDisplay] = useState({ reps: 0, score: '', cue: '', angle: '' });

  useEffect(() => {
    if (!running) return;
    let closed = false;
    let next: ReturnType<typeof setTimeout>;
    let watchdog: ReturnType<typeof setTimeout>;
    let waitingFor = -1;
    let inference = 100;
    let failures = 0;
    lastSeen.current = Date.now();

    async function requestFrame() {
      if (closed || !camera.current || !detector.current) return;
      watchdog = setTimeout(onError, 8000);
      try {
        const jpeg = await capture(camera.current);
        if (closed) return;
        waitingFor = ++serial.current;
        detector.current?.processFrame(jpeg, waitingFor);
      } catch {
        clearTimeout(watchdog);
        if (closed) return;
        if (++failures >= 3) onError();
        else next = setTimeout(requestFrame, 250);
      }
    }

    accept.current = (sample) => {
      if (sample.id !== waitingFor || closed) return;
      clearTimeout(watchdog);
      waitingFor = -1;
      failures = 0;
      const { points, width, height, inferenceMs } = sample;
      const result = analyzeExercise(id, points, engine.current);
      overlay.current = points.length ? { points, width, height, severity: result?.severity ?? {} } : null;
      latest.current = result;
      if (result) {
        lastSeen.current = Date.now();
        if (result.state.reps > engine.current.reps) {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        engine.current = result.state;
        stats.current.record(result);
      }
      // One frame in flight. Back off when inference takes longer.
      inference = 0.7 * inference + 0.3 * inferenceMs;
      next = setTimeout(requestFrame, Math.min(400, Math.max(16, inference * 0.35)));
    };

    // Sample the HUD independently of the camera. Never render from the inference callback.
    const hud = setInterval(() => {
      const result = latest.current;
      const cue =
        result?.feedback ??
        (Date.now() - lastSeen.current >= 3000
          ? 'Step back so I can see your full body'
          : 'Looking for you...');
      const score = result ? result.formAccuracy + '%' : '';
      const angle = result ? result.angle + '\u00b0' : '';
      const reps = engine.current.reps;
      setDisplay((old) =>
        old.cue === cue && old.score === score && old.reps === reps && old.angle === angle
          ? old
          : { cue, score, reps, angle },
      );
    }, 300);
    void requestFrame();
    return () => {
      closed = true;
      clearTimeout(next);
      clearTimeout(watchdog);
      clearInterval(hud);
      accept.current = null;
      overlay.current = null;
      latest.current = null;
      engine.current = { ...initialState, reps: engine.current.reps };
    };
  }, [id, running, onError]);

  function resetTracking() {
    engine.current = initialState;
    stats.current = new WorkoutStats();
    latest.current = null;
    overlay.current = null;
    setDisplay({ reps: 0, score: '', cue: '', angle: '' });
  }
  return { camera, detector, overlay, onFrame, engine, stats, display, resetTracking };
}
