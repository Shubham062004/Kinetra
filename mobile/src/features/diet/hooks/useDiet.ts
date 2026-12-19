import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dietService } from '@/features/diet/services/dietService';
import { useAuthStore } from '@/features/auth/services/authStore';

type Snapshot = Awaited<ReturnType<typeof dietService.get>>;

export function useDiet() {
  const cache = useQueryClient();
  const owner = useAuthStore(state => state.user?.id);
  const queryKey = ['diet', owner];
  const diet = useQuery({ queryKey, queryFn: dietService.get, enabled: !!owner });
  const generate = useMutation({
    mutationFn: dietService.generate,
    onSuccess: data => {
      if (owner === useAuthStore.getState().user?.id) cache.setQueryData(queryKey, data);
    },
    // A timed-out request may have completed. Refresh the saved plan and its cooldown.
    onError: () => cache.invalidateQueries({ queryKey }),
  });
  const save = useMutation({
    mutationFn: dietService.savePreferences,
    onSuccess: preferences => { cache.setQueryData<Snapshot>(queryKey, old => old && { ...old, preferences }); },
  });
  return { diet, generate, save };
}
