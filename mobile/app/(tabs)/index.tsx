import { useRouter } from 'expo-router';
import { Button, Card, DataScreen, Detail, Label, LoadError, Loading } from '../../components/DataScreen';
import { Totals, WeeklyActivity } from '../../components/Activity';
import { useDashboard } from '../../src/hooks/useDashboard';
import { exercises } from '../../src/features/workout/config/exerciseConfig';

export default function Home() {
  const router = useRouter();
  const activity = useDashboard();
  return <DataScreen title="Home">
    {activity.isPending ? <Loading /> : activity.isError
      ? <LoadError error={activity.error} retry={activity.refetch} />
      : <>
        <Totals title="Today" totals={activity.data.today} />
        {activity.data.today.workouts === 0 && <Detail>No workouts today</Detail>}
        <WeeklyActivity summary={activity.data} />
      </>}
    <Label>Quick workouts</Label>
    {exercises.filter(exercise => exercise.ready).slice(0, 3).map(exercise => <Card key={exercise.id}>
      <Label>{exercise.name}</Label>
      <Detail>{exercise.difficulty} · {exercise.minutes} min</Detail>
      <Button title="Start" onPress={() => router.push({ pathname: '/workout-screen', params: { exercise: exercise.id } })} />
    </Card>)}
  </DataScreen>;
}
