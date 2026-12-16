import { Feather } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { color, font } from '../../constants/entryTheme';

// Coordinates use the original square photo, so the overlay scales with the athlete.
const joints = {
  wrist: [399, 369], elbow: [441, 503], shoulder: [618, 352],
  hip: [609, 731], frontKnee: [247, 713], frontAnkle: [248, 1068],
  backKnee: [762, 1021], backAnkle: [1099, 994],
};
const { wrist, elbow, shoulder, hip, frontKnee, frontAnkle, backKnee, backAnkle } = joints;
const pose = `M${wrist} L${elbow} ${shoulder} ${hip} ${frontKnee} ${frontAnkle} M${hip} L${backKnee} ${backAnkle}`;
const score = 92;

type PreviewProps = { size: number; login: boolean; horizontal: boolean };

export function TrackingPreview({ size, login, horizontal }: PreviewProps) {
  const small = horizontal || size < 500;
  const tiny = !horizontal && size < 320;
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(reducedMotion ? score : 0)).current;
  useEffect(() => {
    if (reducedMotion) return;
    const animation = Animated.timing(progress, { toValue: score, duration: 900, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [progress, reducedMotion]);

  const badge = login ? 'AI Tracking Active' : 'Form Perfect';
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Tracking preview of a forward lunge. ${badge}. Spine Alignment ${score}%.`}
      style={[styles.preview, horizontal ? styles.banner : { width: size, height: size, borderRadius: small ? 20 : 32 }]}
    >
      <View style={horizontal ? styles.thumbnail : StyleSheet.absoluteFill}>
        <Image source={require('../../assets/images/lunge.jpg')} style={styles.photo} resizeMode="cover" />
        <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill}>
          <Path d={pose} fill="none" stroke={color.accent} strokeWidth={16} opacity={0.12} />
          <Path d={pose} fill="none" stroke={color.accent} strokeWidth={5} strokeLinejoin="round" />
          {Object.entries(joints).map(([name, [x, y]]) => (
            <React.Fragment key={name}>
              <Circle cx={x} cy={y} r={30} fill={color.accent} opacity={0.18} />
              <Circle cx={x} cy={y} r={15} fill={color.accent} stroke="#fff" strokeWidth={4} />
            </React.Fragment>
          ))}
          <Path
            d="M104 54H70Q54 54 54 70V104 M1150 54H1184Q1200 54 1200 70V104 M104 1200H70Q54 1200 54 1184V1150 M1150 1200H1184Q1200 1200 1200 1184V1150"
            stroke="white" strokeOpacity={0.8} strokeWidth={4} strokeLinecap="round" fill="none"
          />
        </Svg>
      </View>
      <View style={horizontal ? styles.readings : StyleSheet.absoluteFill}>
        <View style={[styles.caption, tiny && { left: '5%', paddingHorizontal: 6 }, horizontal && styles.inline]}>
          {!tiny && <View style={styles.dot} />}
          <Text maxFontSizeMultiplier={1.15} style={[styles.captionText, small && { fontSize: 10 }]}>PREVIEW</Text>
        </View>
        <View style={[styles.glass, styles.badge, small && styles.compactBadge, tiny && styles.tinyBadge, horizontal && styles.inline]}>
          <Feather name={login ? 'zap' : 'check-circle'} color={color.accent} size={small ? 15 : 20} />
          <Text maxFontSizeMultiplier={1.15} style={[styles.label, small && { fontSize: 12 }, (tiny || horizontal) && { flexShrink: 1 }]}>{badge}</Text>
        </View>
        <View style={[styles.glass, styles.metric, small && styles.compactMetric, tiny && styles.tinyMetric, horizontal && styles.inline]}>
          <View style={[styles.metricTitle, small && styles.stacked, horizontal && styles.inlineScore]}>
            <Text maxFontSizeMultiplier={1.15} style={[styles.label, small && { fontSize: 12 }]}>Spine Alignment</Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.score}>{score}%</Text>
          </View>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, {
              width: progress.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
            }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { overflow: 'hidden', backgroundColor: color.surface, alignSelf: 'center' },
  banner: { width: '100%', maxWidth: 440, borderRadius: 16, flexDirection: 'row', alignItems: 'center' },
  thumbnail: { width: '42%', aspectRatio: 1 },
  readings: { flex: 1, padding: 12, gap: 12 },
  inline: { position: 'relative', left: 0, right: 0, top: 0, paddingHorizontal: 0, paddingVertical: 0, backgroundColor: 'transparent', borderWidth: 0 },
  inlineScore: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  photo: { width: '100%', height: '100%' },
  caption: {
    position: 'absolute', left: '8%', top: '7%', flexDirection: 'row', alignItems: 'center',
    gap: 6, backgroundColor: 'rgba(9,11,12,0.84)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: color.accent },
  captionText: { fontSize: 11, letterSpacing: 1.4, fontFamily: font.bold, color: color.text },
  glass: {
    position: 'absolute', backgroundColor: 'rgba(19,23,24,0.93)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)',
  },
  badge: {
    top: '20%', right: '7%', flexDirection: 'row', alignItems: 'center', borderRadius: 32,
    paddingHorizontal: 16, paddingVertical: 12, gap: 8,
  },
  compactBadge: { top: '19%', right: '4%', paddingHorizontal: 10, paddingVertical: 8, gap: 5 },
  tinyBadge: { right: '2%', width: '38%', paddingHorizontal: 6, borderRadius: 12 },
  label: { color: color.text, fontSize: 14, fontFamily: font.bold },
  metric: { top: '53%', right: '5%', padding: 16, borderRadius: 16, gap: 12 },
  compactMetric: { right: '4%', top: '48%', padding: 10, borderRadius: 12, gap: 6 },
  tinyMetric: { right: '2%', width: '38%', padding: 6, top: '42%' },
  metricTitle: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  stacked: { flexDirection: 'column', gap: 4, alignItems: 'flex-start' },
  score: { color: color.accent, fontSize: 18, fontFamily: font.bold },
  track: { backgroundColor: '#525957', height: 5, borderRadius: 4 },
  fill: { height: '100%', borderRadius: 4, backgroundColor: color.accent },
});
