import { useTheme } from '@/shared/theme';
import { View } from 'react-native';
import { Card, Detail, Label, minutes } from '@/shared/ui/DataScreen';
import type { ActivitySummary, WorkoutTotals } from '@/shared/api/apiTypes';

export function Totals({ title, totals }: { title: string; totals: WorkoutTotals }) {
  return (
    <Card>
      <Label>{title}</Label>
      <Detail>
        {totals.workouts} workouts · {totals.totalReps} reps
      </Detail>
      <Detail>
        {minutes(totals.durationSeconds)} min · {totals.calories} kcal
      </Detail>
    </Card>
  );
}

export function WeeklyActivity({ summary }: { summary: ActivitySummary }) {
  const t = useTheme();
  const max = Math.max(1, ...summary.week.map((day) => day.totalReps));
  return (
    <Card>
      <Label>Weekly activity / reps</Label>
      <View className="flex-row justify-between items-end">
        {summary.week.map((day) => (
          <View
            key={day.date}
            accessibilityLabel={day.date + ', ' + day.totalReps + ' reps'}
            className="items-center flex-1 gap-1"
          >
            <Detail>{day.totalReps}</Detail>
            <View
              className="w-4 rounded "
              style={{ backgroundColor: day.totalReps ? t.accent : t.border, height: day.totalReps ? (48 * day.totalReps) / max : 2 }}
            />
            <Detail>{new Date(day.date+'T12:00:00').toLocaleDateString('en',{weekday:'short'})}</Detail>
          </View>
        ))}
      </View>
    </Card>
  );
}
