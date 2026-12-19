import { memo } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, Detail, Label } from '@/shared/ui/DataScreen';
import { getExerciseById } from '@/features/workout/config/exerciseConfig';
import type { CoachReply, DietPlan } from '@/shared/api/apiTypes';

export function Guidance() {
  return (
    <Text className="font-body text-xs leading-5 text-muted">General guidance, not medical advice.</Text>
  );
}

export function Targets({ values }: { values: Pick<DietPlan, 'calories' | 'protein' | 'carbs' | 'fats'> }) {
  return (
    <View className="rounded-card bg-surface p-4 gap-3">
      <Text className="text-accent text-xs font-bold tracking-widest">DAILY TARGETS</Text>
      <Text className="text-text font-bold text-3xl">{values.calories} kcal</Text>
      <View className="flex-row justify-between flex-wrap gap-2">
        {(
          [
            ['Protein', values.protein],
            ['Carbs', values.carbs],
            ['Fat', values.fats],
          ] as const
        ).map(([name, grams]) => (
          <View key={name}>
            <Text className="font-body text-muted text-sm">{name}</Text>
            <Text className="text-text text-base font-bold">{grams} g</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export const CoachAnswer = memo(function CoachAnswer({ reply }: { reply: CoachReply }) {
  const router = useRouter();
  const items =
    reply.type === 'workout_plan'
      ? reply.items.flatMap((item) => {
          const exercise = getExerciseById(item.exerciseId);
          return exercise?.ready && exercise.aiTracked ? [{ ...item, name: exercise.name }] : [];
        })
      : [];
  return (
    <View className="gap-2 mr-4">
      <Card>
        <Text className="font-body text-[16px] leading-6 text-text">{reply.message}</Text>
        {reply.type === 'workout_plan' && !items.length && (
          <Detail>These exercises are unavailable. Ask for another workout.</Detail>
        )}
        {items.map((item, index) => (
          <View key={item.exerciseId + index} className="gap-2 pt-3 border-t border-border">
            <Label>{item.name}</Label>
            <Detail>
              {item.sets} sets of {item.reps} reps
            </Detail>
            <Button
              title="Start Workout"
              onPress={() =>
                router.push({
                  pathname: '/workout-screen',
                  params: { exercise: item.exerciseId },
                })
              }
            />
          </View>
        ))}
        {reply.type === 'diet_summary' && (
          <>
            <Targets values={reply.targets} />
            <Button title="Open diet plan" onPress={() => router.push('/(tabs)/diet-plan')} />
          </>
        )}
      </Card>
      <Guidance />
    </View>
  );
});
