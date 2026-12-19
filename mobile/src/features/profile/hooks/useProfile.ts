import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/features/profile/services/userService';
import { historyStore } from '@/features/coach/services/historyStore';
import { clearPendingWorkouts } from '@/features/workout/services/workoutQueue';
import { storage } from '@/shared/utils/storage';
import { useAuthStore } from '@/features/auth/services/authStore';

export function useProfile() {
  const cache = useQueryClient();
  const account = useQuery({ queryKey: ['profile'], queryFn: userService.getProfile });
  const update = useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: (profile) => {
      cache.setQueryData(['profile'], profile);
      useAuthStore.getState().setUser(profile);
    },
  });
  const settings = useMutation({
    mutationFn: userService.updateSettings,
    onSuccess: () => cache.invalidateQueries({ queryKey: ['profile'] }),
  });
  const remove = useMutation({
    mutationFn: async () => {
      const { user, logout } = useAuthStore.getState();
      await userService.deleteAccount();
      if (useAuthStore.getState().user?.id === user?.id) await logout();
      if (user) {
        return Promise.allSettled([historyStore(storage, user.id).clear(), clearPendingWorkouts(user.id)]);
      }
      return [];
    },
  });
  return { account, update, settings, remove };
}
