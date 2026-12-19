import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button, Card, DataScreen, Detail, Field, Label } from '../../components/DataScreen';
import { exercises } from '../../src/features/workout/config/exerciseConfig';

export default function Workouts() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const matches = exercises.filter(exercise => exercise.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <DataScreen title="Workouts">
    <Field label="Search exercises" value={search} onChangeText={setSearch} />
    {!matches.length && <Detail>No exercises match your search.</Detail>}
    {matches.map(exercise => <Card key={exercise.id}>
      <Label>{exercise.name}</Label>
      <Detail>{exercise.category} · {exercise.difficulty} · {exercise.minutes} min</Detail>
      {exercise.ready && exercise.aiTracked
        ? <Button title="Start tracking" onPress={() => router.push({ pathname: '/workout-screen', params: { exercise: exercise.id } })} />
        : <Detail>Tracking unavailable</Detail>}
    </Card>)}
  </DataScreen>;
}
