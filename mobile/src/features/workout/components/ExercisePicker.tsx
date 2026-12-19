import { useState } from 'react';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Button, Card, DataScreen, Detail, Field, Label, EmptyState } from '@/shared/ui/DataScreen';
import { exercises } from '@/features/workout/config/exerciseConfig';
import { useTheme } from '@/shared/theme';

export function ExercisePicker({ quick = false }: { quick?: boolean }) {
  const router = useRouter(),
    t = useTheme();
  const [search, setSearch] = useState('');
  const matches = exercises.filter(
    (e) => e.ready && e.aiTracked && e.name.toLowerCase().includes(search.toLowerCase().trim()),
  );
  return (
    <DataScreen title={quick ? 'Choose exercise' : 'Workouts'}>
      <Field label="Find an exercise" value={search} onChangeText={setSearch} />
      {!matches.length && (
        <EmptyState title="No matching exercises" action="Clear search" onPress={() => setSearch('')} />
      )}
      {matches.map((e) => (
        <Card key={e.id}>
          <MaterialIcons
            name={
              e.category === 'bodyweight'
                ? 'sports-gymnastics'
                : e.category === 'weights'
                  ? 'fitness-center'
                  : 'sports-handball'
            }
            color={t.accent}
            size={30}
          />
          <Label>{e.name}</Label>
          <Detail>
            {e.difficulty} / {e.minutes} min
          </Detail>
          <Button
            title={quick ? 'Start' : 'Set up ' + e.name}
            onPress={() => router.push({ pathname: '/workout-screen', params: { exercise: e.id } })}
          />
        </Card>
      ))}
    </DataScreen>
  );
}
