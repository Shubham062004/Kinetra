import { useQuery } from '@tanstack/react-query';
import { workoutService } from '@/features/workout/services/workoutService';

export function useDashboard() {
  const offset = -new Date().getTimezoneOffset();
  return useQuery({
    queryKey: ['activity', offset],
    queryFn: () => workoutService.activity(offset),
    refetchInterval: 60_000,
  });
}
