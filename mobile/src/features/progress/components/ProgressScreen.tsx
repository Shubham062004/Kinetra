import { useRouter } from 'expo-router';
import {
  Button,
  EmptyState,
  Card,
  DataScreen,
  Detail,
  Label,
  LoadError,
  Loading,
} from '@/shared/ui/DataScreen';
import { Totals, WeeklyActivity } from '@/features/progress/components/Activity';
import { useDashboard } from '@/features/progress/hooks/useDashboard';

export default function Progress() {
  const router = useRouter();
  const activity = useDashboard();
  return (
    <DataScreen title="Progress">
      {activity.isPending ? (
        <Loading />
      ) : activity.isError ? (
        <LoadError error={activity.error} retry={activity.refetch} />
      ) : (
        <>
          {!activity.data.totals.workouts && <EmptyState />}
          <Totals title="Today" totals={activity.data.today} />
          <Totals title="All workouts" totals={activity.data.totals} />
          <Card>
            <Label>Current streak</Label>
            <Detail>{activity.data.streak} days</Detail>
          </Card>
          <Card>
            <Label>Average form score</Label>
            <Detail>
              {activity.data.averageScore === null ? 'No data yet' : activity.data.averageScore + '%'}
            </Detail>
          </Card>
          <WeeklyActivity summary={activity.data} />
        </>
      )}
      <Button title="Workout history" onPress={() => router.push('/history')} />
      <Button variant="secondary" title="Profile" onPress={() => router.push('/profile')} />
    </DataScreen>
  );
}
