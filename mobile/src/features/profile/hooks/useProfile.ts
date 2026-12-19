import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/features/profile/services/userService';
import { useAuthStore } from '@/features/auth/services/authStore';

export function useProfile() {
  const cache = useQueryClient();
  const account = useQuery({ queryKey: ['profile'], queryFn: userService.getProfile });
  const update = useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: profile => {
      cache.setQueryData(['profile'], profile);
      useAuthStore.getState().setUser(profile);
    },
  });
  const settings = useMutation({
    mutationFn: userService.updateSettings,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['profile'] }),
  });
  const remove = useMutation({ mutationFn: userService.deleteAccount });
  return { account, update, settings, remove };
}
