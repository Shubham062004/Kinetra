import { memo, useMemo } from 'react';
import { FlatList, View } from 'react-native';
import {
  EmptyState,
  Button,
  Card,
  Detail,
  FormError,
  Label,
  LoadError,
  Loading,
  minutes,
  ScreenTitle,
} from '@/shared/ui/DataScreen';
import { useTheme } from '@/shared/theme';
import { getExerciseById } from '@/features/workout/config/exerciseConfig';
import { useWorkoutHistory } from '@/features/workout/hooks/useWorkout';
import type { WorkoutEntry } from '@/shared/api/apiTypes';

const HistoryCard = memo(function HistoryCard({ item }: { item: WorkoutEntry }) {
  return (
    <Card>
      <Label>{getExerciseById(item.exerciseId ?? '')?.name ?? 'Unidentified exercise'}</Label>
      <Detail>{new Date(item.completedAt).toLocaleString()}</Detail>
      <Detail>
        {item.totalReps} reps · {minutes(item.durationSeconds)} min
        {item.calories === null ? '' : ' · ' + item.calories + ' kcal'}
      </Detail>
      <Detail>{item.formScore === null ? 'No form score' : 'Form score ' + item.formScore + '%'}</Detail>
    </Card>
  );
});

export default function History() {
  const theme = useTheme();
  const history = useWorkoutHistory();
  const items = useMemo(() => history.data?.pages.flatMap((page) => page.items) ?? [], [history.data]);
  return (
    <FlatList
      data={items}
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 32,
        gap: 16,
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
      }}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <HistoryCard item={item} />}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={7}
      ListHeaderComponent={<ScreenTitle title="Workout history" />}
      ListEmptyComponent={
        history.isPending ? (
          <Loading />
        ) : history.isError ? (
          <LoadError error={history.error} retry={history.refetch} />
        ) : (
          <EmptyState />
        )
      }
      ListFooterComponent={
        history.hasNextPage ? (
          <View style={{ gap: 8 }}>
            <FormError error={history.isFetchNextPageError ? history.error : undefined} />
            <Button
              title={history.isFetchingNextPage ? 'Loading…' : 'Load more'}
              disabled={history.isFetchingNextPage}
              onPress={() => void history.fetchNextPage()}
            />
          </View>
        ) : undefined
      }
    />
  );
}
