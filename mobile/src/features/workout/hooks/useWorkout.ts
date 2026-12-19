import { useInfiniteQuery } from '@tanstack/react-query';
import { workoutService } from '@/features/workout/services/workoutService';

export function useWorkoutHistory() {
  return useInfiniteQuery({
    queryKey: ['workoutHistory'],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => workoutService.history(pageParam),
    getNextPageParam: page => page.nextCursor ?? undefined,
  });
}
