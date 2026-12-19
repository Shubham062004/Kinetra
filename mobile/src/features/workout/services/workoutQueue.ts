import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { createQueue, type SessionInput } from '@/features/workout/services/pending';
import { useAuthStore } from '@/features/auth/services/authStore';
import { queryClient } from '@/shared/api/queryClient';
import { workoutService } from '@/features/workout/services/workoutService';

const queue = createQueue(AsyncStorage, async (id, input) => {
  const { user, token } = useAuthStore.getState();
  if (!token || user?.id !== id) throw new Error('Sign in to sync this workout.');
  await workoutService.save(input);
  void queryClient.invalidateQueries({ queryKey: ['activity'] });
  void queryClient.invalidateQueries({ queryKey: ['workoutHistory'] });
});

export async function saveWorkout(id: string, input: SessionInput) {
  // Resolve as soon as the device has a durable copy, even if the server is waking.
  const send = await queue.enqueue(id, input);
  void send().then(saved => {
    if (!saved) Alert.alert('Workout saved on this device', 'Sync failed. We will retry when you next open the app with this account.');
  });
}

export async function retryWorkouts(id: string) {
  try {
    const { pending, saved } = await queue.retry(id);
    if (useAuthStore.getState().user?.id !== id) return;
    if (pending) Alert.alert('Sync incomplete', pending + ' workout(s) still on this device. We will retry on the next launch.');
    else if (saved) Alert.alert('Workouts synced', 'Your saved workouts are now in History.');
  } catch {
    Alert.alert('Could not read saved workouts', 'Check your device storage and reopen the app.');
  }
}

export const clearPendingWorkouts = (id: string) => queue.clear(id);
