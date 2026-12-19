import {
  EmptyState,
  Button,
  Card,
  DataScreen,
  Detail,
  FormError,
  Label,
  LoadError,
  Loading,
  minutes,
} from '../../components/DataScreen';
import { getExerciseById } from '../../src/features/workout/config/exerciseConfig';
import { useWorkoutHistory } from '../../src/hooks/useWorkout';

export default function History() {
  const history = useWorkoutHistory();
  const items = history.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <DataScreen title="Workout history">
      {history.isPending ? (
        <Loading />
      ) : history.isError && !items.length ? (
        <LoadError error={history.error} retry={history.refetch} />
      ) : (
        <>
          {items.length === 0 && <EmptyState />}
          {items.map((item) => (
            <Card key={item.id}>
              <Label>{getExerciseById(item.exerciseId ?? '')?.name ?? 'Unidentified exercise'}</Label>
              <Detail>{new Date(item.completedAt).toLocaleString()}</Detail>
              <Detail>
                {item.totalReps} reps · {minutes(item.durationSeconds)} min
                {item.calories === null ? '' : ' · ' + item.calories + ' kcal'}
              </Detail>
              <Detail>
                {item.formScore === null ? 'No form score' : 'Form score ' + item.formScore + '%'}
              </Detail>
            </Card>
          ))}
          <FormError error={history.isFetchNextPageError ? history.error : undefined} />
          {history.hasNextPage && (
            <Button
              title={history.isFetchingNextPage ? 'Loading…' : 'Load more'}
              disabled={history.isFetchingNextPage}
              onPress={() => history.fetchNextPage()}
            />
          )}
        </>
      )}
    </DataScreen>
  );
}
