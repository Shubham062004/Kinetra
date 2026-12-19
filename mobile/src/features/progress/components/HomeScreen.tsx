import { useRouter } from 'expo-router';
import { Pressable, View, Text } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  Avatar,
  Card,
  DataScreen,
  Detail,
  Label,
  Loading,
  LoadError,
  StatTile,
  minutes,
} from '@/shared/ui/DataScreen';
import { WeeklyActivity } from '@/features/progress/components/Activity';
import { useDashboard } from '@/features/progress/hooks/useDashboard';
import { useAuthStore } from '@/features/auth/services/authStore';
import { useTheme } from '@/shared/theme';
import { exercises } from '@/features/workout/config/exerciseConfig';

export default function Home() {
  const t = useTheme(),
    router = useRouter();
  const activity = useDashboard();
  const name = useAuthStore((s) => s.user?.name) ?? '';
  const hour = new Date().getHours();
  const today = activity.data?.today;
  return (
    <DataScreen
      title={
        'Good ' + (hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening') + ', ' + name.split(' ')[0]
      }
      action={<Avatar name={name} onPress={() => router.push('/profile')} />}
    >
      {activity.isPending ? (
        <Loading />
      ) : activity.isError ? (
        <LoadError error={activity.error} retry={activity.refetch} />
      ) : (
        today && (
          <Pressable
            onPress={() => router.push('/history')}
            accessibilityRole="button"
            style={{ backgroundColor: t.volt, padding: 20, borderRadius: t.radius.card, gap: 12 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, color: t.ink, fontFamily: t.font.bold, letterSpacing: 2 }}>
                TODAY
              </Text>
              <MaterialIcons name="north-east" size={22} color={t.ink} />
            </View>
            <View style={{ flexDirection: 'row' }}>
              <StatTile volt label="Reps" value={String(today.totalReps)} />
              <StatTile volt label="Minutes" value={minutes(today.durationSeconds)} />
              <StatTile volt label="Calories" value={String(today.calories)} />
            </View>
            <Text style={{ color: t.ink, fontFamily: t.font.medium }}>
              {today.workouts ? today.workouts + ' completed today' : 'No workouts yet today'} / View history
            </Text>
          </Pressable>
        )
      )}
      <Label>Quick start</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {exercises
          .filter((e) => e.ready && e.aiTracked)
          .slice(0, 3)
          .map((e) => (
            <Pressable
              key={e.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/workout-screen', params: { exercise: e.id } })}
              style={{
                flex: 1,
                padding: 12,
                gap: 8,
                borderRadius: t.radius.small,
                backgroundColor: t.surface,
                borderColor: t.border,
                borderWidth: 1,
              }}
            >
              <MaterialIcons
                name={
                  e.id === 'pushup'
                    ? 'sports-gymnastics'
                    : e.id === 'squats'
                      ? 'accessibility-new'
                      : 'fitness-center'
                }
                size={28}
                color={t.accent}
              />
              <View style={{flex:1}}><Label>{e.name}</Label></View>
              <Detail>{e.minutes} min</Detail>
            </Pressable>
          ))}
      </View>
      {activity.data && <WeeklyActivity summary={activity.data} />}
      <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/diet-plan')}>
        <Card>
          <View style={{flexDirection:'row',alignItems:'center',gap:16}}>
            <MaterialIcons name="restaurant" color={t.accent} size={26} />
            <View style={{flex:1,gap:4}}>
              <Label>Nutrition</Label>
              <Detail>Meals and daily targets</Detail>
            </View>
            <MaterialIcons name="chevron-right" color={t.muted} size={24}/>
          </View>
        </Card>
      </Pressable>
    </DataScreen>
  );
}
