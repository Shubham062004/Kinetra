import { useTheme } from '@/shared/theme';
import React, { memo, useEffect, useState, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { confidence, type Point } from '@/features/workout/ml/geometry';
import type { Severity } from '@/features/workout/ml/exerciseEngine';

const segments = [
  ['left_shoulder', 'right_shoulder'],
  ['left_hip', 'right_hip'],
  ...['left_', 'right_'].flatMap((side) =>
    [
      ['shoulder', 'elbow'],
      ['elbow', 'wrist'],
      ['shoulder', 'hip'],
      ['hip', 'knee'],
      ['knee', 'ankle'],
    ].map((pair) => pair.map((joint) => side + joint)),
  ),
];

export type Frame = { width: number; height: number; points: Point[]; severity: Severity };

function smooth(frame: Frame, previous: Frame | null) {
  if (!previous || previous.height !== frame.height || previous.width !== frame.width) return frame;
  const severity: Severity = {};
  const points = frame.points.map((point) => {
    const old = previous.points.find((p) => p.name === point.name);
    const penalty = frame.severity[point.name] ?? 0;
    severity[point.name] = Math.max(penalty, (previous.severity[point.name] ?? 0) * 0.45);
    if (!old || old.score < confidence) return point;
    const weight = point.score < confidence ? 0 : 0.65;
    return { ...point, x: old.x + weight * (point.x - old.x), y: old.y + weight * (point.y - old.y) };
  });
  return { ...frame, points, severity };
}

function SkeletonOverlay({ source }: { source: RefObject<Frame | null> }) {
  const { camera } = useTheme();
  const [frame, setFrame] = useState<Frame | null>(null);
  useEffect(() => {
    let last: Frame | null = null;
    const timer = setInterval(() => {
      const sample = source.current;
      if (sample === last) return;
      last = sample;
      setFrame((previous) => (sample ? smooth(sample, previous) : null));
    }, 120);
    return () => clearInterval(timer);
  }, [source]);

  if (!frame) return null;
  const { width, height, points, severity } = frame;
  const map = new Map(points.map((point) => [point.name, point]));
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice">
        {segments.map(([from, to]) => {
          const a = map.get(from),
            b = map.get(to);
          if (!a || !b) return null;
          const risk = Math.max(severity[from] ?? 0, severity[to] ?? 0);
          const color =
            Math.min(a.score, b.score) < confidence
              ? camera.muted
              : risk >= 25
                ? camera.fix
                : risk >= 1
                  ? camera.warning
                  : camera.good;
          return (
            <Line
              key={from + to}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={color}
              strokeWidth={1.15}
              strokeLinecap="round"
            />
          );
        })}
      </Svg>
    </View>
  );
}

export default memo(SkeletonOverlay);
