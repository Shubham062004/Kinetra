import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dietService } from '../services/dietService';

export function useDiet() {
  const cache = useQueryClient();
  const refresh = () => cache.invalidateQueries({ queryKey: ['diet'] });
  const diet = useQuery({ queryKey: ['diet'], queryFn: dietService.get });
  const generate = useMutation({ mutationFn: dietService.generate, onSuccess: refresh });
  const save = useMutation({ mutationFn: dietService.savePreferences, onSuccess: refresh });
  return { diet, generate, save };
}
