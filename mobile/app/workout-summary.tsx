import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { z } from 'zod';
import { getExerciseById } from '../src/features/workout/config/exerciseConfig';
import { Button, DataScreen, Detail } from '../components/DataScreen';

const details = z.object({
  exercise: z.string(),
  totalReps: z.coerce.number().int().nonnegative(),
  duration: z.coerce.number().int().positive(),
  calories: z.coerce.number().int().nonnegative(),
  form: z.union([z.literal(''), z.coerce.number().min(0).max(100)]),
  faults: z.string().transform((value, ctx) => {
    try { return JSON.parse(value) as unknown; }
    catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid faults' });
      return z.NEVER;
    }
  }).pipe(z.array(z.object({ cue: z.string(), tip: z.string(), count: z.number().int().positive() })).max(2)),
});

function Stat({ label, value }: { label: string; value: string }) {
  return <View className="flex-1 gap-2 rounded-2xl bg-[#151A17] p-4">
    <Text className="text-[#A7AFA9]">{label}</Text>
    <Text className="text-white text-2xl font-bold">{value}</Text>
  </View>;
}

export default function WorkoutSummary() {
  const router = useRouter();
  const parsed = details.safeParse(useLocalSearchParams());
  const done = () => router.dismissTo('/(tabs)');
  if (!parsed.success) return <DataScreen title="Summary unavailable">
    <Detail>Check History after your device syncs.</Detail><Button title="Done" onPress={done} />
  </DataScreen>;
  const { exercise, totalReps, duration, calories, form, faults } = parsed.data;

  return <ScrollView className="flex-1 bg-[#090B0C]" contentContainerStyle={{ padding: 24, gap: 16, paddingBottom: 48 }}>
    <Text className="text-[#C1FA49] font-bold tracking-widest">WORKOUT COMPLETE</Text>
    <Text className="text-white text-4xl font-bold mb-3">{getExerciseById(exercise)?.name}</Text>
    <View className="flex-row gap-3">
      <Stat label="Reps" value={String(totalReps)} />
      <Stat label="Duration" value={Math.floor(duration / 60) + ':' + String(duration % 60).padStart(2, '0')} />
    </View>
    <View className="flex-row gap-3">
      <Stat label="Estimated kcal" value={String(calories)} />
      <Stat label="Average form" value={form === '' ? 'No data yet' : form + '%'} />
    </View>
    <Text className="text-white text-xl font-bold mt-3">Most frequent faults</Text>
    {!faults.length && <Text className="text-[#A7AFA9]">{form === '' ? 'No form data recorded.' : 'No faults recorded.'}</Text>}
    {faults.map(fault => <View key={fault.cue} className="p-4 gap-2 bg-[#151A17] rounded-2xl">
      <Text className="text-[#FFB020] text-lg font-bold">{fault.cue} ({fault.count})</Text>
      <Text className="text-[#F4F6F0] text-base">{fault.tip}</Text>
    </View>)}
    <Text className="text-[#A7AFA9]">Saved on this device for sync. If offline, reopen the app when connected.</Text>
    <Pressable accessibilityRole="button" onPress={done} className="p-4 mt-2 bg-[#C1FA49] rounded-2xl">
      <Text className="text-center text-lg font-bold text-[#090B0C]">Done</Text>
    </Pressable>
  </ScrollView>;
}
