import { useTheme } from '../src/shared/theme';
import { useEffect, useState } from 'react';
import { AppState, Linking, Text, View, Pressable, ScrollView, Alert } from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { getExerciseById } from '../src/features/workout/config/exerciseConfig';
import LiveWorkout from '../src/features/workout/LiveWorkout';
import { Button, Card, DataScreen, Detail, Loading } from '../components/DataScreen';

function Diagram({ front, floor }: { front: boolean; floor: boolean }) {
  const t = useTheme();
  return (
    <Svg viewBox="0 0 320 185" width="100%" height={210} accessible={false}>
      <Path d="M16 146H304" stroke={t.border} strokeWidth={1.5} />
      <Rect fill={t.surface} x={25} y={floor ? 101 : 61} width={23} height={41} rx={5} stroke={t.accent} strokeWidth={3} />
      <Circle cx={36} cy={floor ? 108 : 68} r={2} fill={t.accent} />
      <Path
        d={floor ? 'M52 108L151 80M52 108L151 144' : 'M52 68L196 12M52 68L196 142'}
        stroke={t.muted}
        strokeDasharray="5 5"
      />
      <Circle cx={floor ? 172 : 244} cy={floor ? 91 : 29} r={12} fill={t.accent} />
      <Path
        stroke={t.text}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        d={
          floor
            ? 'M188 98L244 120L289 142M192 101L192 142'
            : front
              ? 'M244 49V91L222 141M244 91L266 141M212 82L244 51L276 82'
              : 'M244 49V91L242 141M245 52L234 87M234 29L228 31'
        }
      />
      <Path
        d="M36 165H249M42 160L36 165L42 170M243 160L249 165L243 170"
        fill="none"
        stroke={t.accent}
        strokeWidth={2}
      />
    </Svg>
  );
}

export default function WorkoutScreen() {
  const { exercise: id } = useLocalSearchParams<{ exercise: string }>();
  const exercise = getExerciseById(id);
  const router = useRouter();
  const [permission, request, refresh] = useCameraPermissions();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (status) => {
      if (status === 'active') void refresh();
    });
    return () => listener.remove();
  }, [refresh]);

  if (!exercise?.ready || !exercise.aiTracked)
    return (
      <DataScreen title="Workout unavailable">
        <Button title="Back to workouts" onPress={() => router.replace('/workouts')} />
      </DataScreen>
    );

  const front = ['lateralraise', 'shoulderpress'].includes(id);
  const floor = id === 'pushup';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/workouts'));
  if (!started)
    return (
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 24, gap: 20 }}>
        <Pressable
          style={{ minHeight: 48, justifyContent: 'center' }}
          onPress={back}
          accessibilityRole="button"
        >
          <Text className="font-body text-accent">Back to workouts</Text>
        </Pressable>
        <Text className="text-text text-4xl font-bold">{exercise.name}</Text>
        <View className="bg-surface rounded-sheet p-4">
          <Diagram front={front} floor={floor} />
          <Text className="text-accent text-center text-lg font-bold">About 2 metres away</Text>
        </View>
        <Text className="text-text text-2xl font-bold">{front ? 'Front view' : 'Side view'}</Text>
        <Text className="font-body text-text text-lg">
          Prop your phone upright at {floor ? 'floor level' : 'hip height'} with the screen facing you.
          {front ? ' Face the camera.' : ' Turn sideways to the camera.'}
        </Text>
        <Text className="font-body text-muted text-base">
          Keep your whole body in view{front ? ', including your hands at full reach' : ', from head to feet'}
          .{id === 'lunges' ? ' Keep the working leg nearest the camera.' : ''}
        </Text>
        <Button
          title="Start"
          onPress={() => {
            setStarted(true);
            if (permission?.status === 'undetermined') void request();
          }}
        />
      </ScrollView>
    );
  if (!permission)
    return (
      <DataScreen title="Checking camera">
        <Loading />
      </DataScreen>
    );
  if (!permission.granted)
    return (
      <DataScreen title="Camera access needed">
        <Card>
          <Detail>
            Allow camera access to count reps and check form. In Expo Go, open Permissions and enable Camera.
          </Detail>
          {permission.canAskAgain && <Button title="Allow camera" onPress={() => void request()} />}
          <Button
            title="Open settings"
            onPress={() =>
              void Linking.openSettings().catch(() =>
                Alert.alert('Open the camera permissions in your phone settings.'),
              )
            }
          />
        </Card>
        <Button title="Back to workouts" onPress={back} />
      </DataScreen>
    );
  return (
    <>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <LiveWorkout key={exercise.id} exercise={exercise} onExit={back} />
    </>
  );
}
