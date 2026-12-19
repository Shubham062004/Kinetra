import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, Detail, Label } from './DataScreen';
import { getExerciseById } from '../src/features/workout/config/exerciseConfig';
import type { CoachReply, DietPlan } from '../src/types/apiTypes';

export function Guidance() {
  return <Text className="text-xs leading-5 text-slate-500 dark:text-slate-400">General guidance, not medical advice.</Text>;
}

export function Targets({ values }: { values: Pick<DietPlan, 'calories' | 'protein' | 'carbs' | 'fats'> }) {
  return <View className="rounded-2xl bg-[#151A17] p-4 gap-3">
    <Text className="text-[#C1FA49] text-xs font-bold tracking-widest">DAILY TARGETS</Text>
    <Text className="text-white font-bold text-3xl">{values.calories} kcal</Text>
    <View className="flex-row justify-between flex-wrap gap-2">
      {([['Protein', values.protein], ['Carbs', values.carbs], ['Fat', values.fats]] as const).map(([name, grams]) =>
        <View key={name}>
          <Text className="text-[#A7AFA9] text-sm">{name}</Text>
          <Text className="text-white text-base font-bold">{grams} g</Text>
        </View>)}
    </View>
  </View>;
}

export function CoachAnswer({ reply }: { reply: CoachReply }) {
  const router = useRouter();
  const items = reply.type === 'workout_plan' ? reply.items.flatMap(item => {
    const exercise = getExerciseById(item.exerciseId);
    return exercise?.ready && exercise.aiTracked ? [{ ...item, name: exercise.name }] : [];
  }) : [];
  return <View className="gap-2 mr-4">
    <Card>
      <Text className="text-[16px] leading-6 text-slate-900 dark:text-white">{reply.message}</Text>
      {reply.type === 'workout_plan' && !items.length && <Detail>These exercises are unavailable. Ask for another workout.</Detail>}
      {items.map((item, index) => <View key={item.exerciseId + index} className="gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
        <Label>{item.name}</Label>
        <Detail>{item.sets} sets of {item.reps} reps</Detail>
        <Button title="Start Workout" onPress={() => router.push({
          pathname: '/workout-screen', params: { exercise: item.exerciseId },
        })} />
      </View>)}
      {reply.type === 'diet_summary' && <>
        <Targets values={reply.targets} />
        <Button title="Open diet plan" onPress={() => router.push('/(tabs)/diet-plan')} />
      </>}
    </Card>
    <Guidance />
  </View>;
}
