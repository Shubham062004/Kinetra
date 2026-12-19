import { useMutation } from '@tanstack/react-query';
import { authService } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/services/authStore';

export const useAuth = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const logoutStore = useAuthStore((state) => state.logout);

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: data => setAuth(data.user, data.token),
  });

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: data => setAuth(data.user, data.token),
  });

  const googleLoginMutation = useMutation({
    mutationFn: authService.googleAuth,
    onSuccess: data => setAuth(data.user, data.token),
  });

  return {
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    googleLogin: googleLoginMutation.mutateAsync,
    isGoogleLoggingIn: googleLoginMutation.isPending,
    logout: logoutStore,
  };
};
