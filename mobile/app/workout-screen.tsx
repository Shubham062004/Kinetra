import { useEffect, useState } from 'react';
import { AppState, Linking, Text, View, Pressable, ScrollView, Alert } from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { getExerciseById } from '../src/features/workout/config/exerciseConfig';
import LiveWorkout from '../src/features/workout/LiveWorkout';
import { Button, Card, DataScreen, Detail, Loading } from '../components/DataScreen';

function Diagram({ front, floor }: { front: boolean; floor: boolean }) {
  return <Svg viewBox="0 0 320 185" width="100%" height={210} accessible={false}>
    <Path d="M16 146H304" stroke="#586359" strokeWidth={1.5} />
    <Rect x={25} y={floor ? 101 : 61} width={23} height={41} rx={5} stroke="#C1FA49" strokeWidth={3} />
    <Circle cx={36} cy={floor ? 108 : 68} r={2} fill="#C1FA49" />
    <Path d={floor ? 'M52 108L151 80M52 108L151 144' : 'M52 68L196 12M52 68L196 142'}
      stroke="#A7AFA9" strokeDasharray="5 5" />
    <Circle cx={floor ? 172 : 244} cy={floor ? 91 : 29} r={12} fill="#C1FA49" />
    <Path stroke="#F4F6F0" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none"
      d={floor ? 'M188 98L244 120L289 142M192 101L192 142'
        : front ? 'M244 49V91L222 141M244 91L266 141M212 82L244 51L276 82'
        : 'M244 49V91L242 141M245 52L234 87M234 29L228 31'} />
    <Path d="M36 165H249M42 160L36 165L42 170M243 160L249 165L243 170" fill="none" stroke="#C1FA49" strokeWidth={2} />
  </Svg>;
}

export default function WorkoutScreen() {
  const { exercise: id } = useLocalSearchParams<{ exercise: string }>();
  const exercise = getExerciseById(id);
  const router = useRouter();
  const [permission, request, refresh] = useCameraPermissions();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const listener = AppState.addEventListener('change', status => {
      if (status === 'active') void refresh();
    });
    return () => listener.remove();
  }, [refresh]);

  if (!exercise?.ready || !exercise.aiTracked) return <DataScreen title="Workout unavailable">
    <Button title="Back to workouts" onPress={() => router.replace('/workouts')} />
  </DataScreen>;

  const front = ['lateralraise', 'shoulderpress'].includes(id);
  const floor = id === 'pushup';
  const back = () => router.canGoBack() ? router.back() : router.replace('/workouts');
  if (!started) return <ScrollView className="flex-1 bg-[#090B0C]" contentContainerStyle={{ padding: 24, gap: 20 }}>
    <Pressable onPress={back} accessibilityRole="button"><Text className="text-[#C1FA49]">Back to workouts</Text></Pressable>
    <Text className="text-white text-4xl font-bold">{exercise.name}</Text>
    <View className="bg-[#151A17] rounded-3xl p-4">
      <Diagram front={front} floor={floor} />
      <Text className="text-[#C1FA49] text-center text-lg font-bold">About 2 metres away</Text>
    </View>
    <Text className="text-white text-2xl font-bold">{front ? 'Front view' : 'Side view'}</Text>
    <Text className="text-[#F4F6F0] text-lg">
      Prop your phone upright at {floor ? 'floor level' : 'hip height'} with the screen facing you.
      {front ? ' Face the camera.' : ' Turn sideways to the camera.'}
    </Text>
    <Text className="text-[#A7AFA9] text-base">
      Keep your whole body in view{front ? ', including your hands at full reach' : ', from head to feet'}.
      {id === 'lunges' ? ' Keep the working leg nearest the camera.' : ''}
    </Text>
    <Pressable className="bg-[#C1FA49] p-4 rounded-2xl mb-6" accessibilityRole="button"
      onPress={() => {
        setStarted(true);
        if (permission?.status === 'undetermined') void request();
      }}>
      <Text className="text-[#090B0C] text-lg text-center font-bold">Start</Text>
    </Pressable>
  </ScrollView>;
  if (!permission) return <DataScreen title="Checking camera"><Loading /></DataScreen>;
  if (!permission.granted) return <DataScreen title="Camera access needed">
    <Card>
      <Detail>Allow camera access to count reps and check form. In Expo Go, open Permissions and enable Camera.</Detail>
      {permission.canAskAgain && <Button title="Allow camera" onPress={() => void request()} />}
      <Button title="Open settings" onPress={() => void Linking.openSettings().catch(() => Alert.alert('Open the camera permissions in your phone settings.'))} />
    </Card>
    <Button title="Back to workouts" onPress={back} />
  </DataScreen>;
  return <>
    <Stack.Screen options={{ gestureEnabled: false }} />
    <LiveWorkout key={exercise.id} exercise={exercise} onExit={back} />
  </>;
}
