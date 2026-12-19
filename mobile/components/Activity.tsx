import { View } from 'react-native';
import { Card, Detail, Label, minutes } from './DataScreen';
import type { ActivitySummary, WorkoutTotals } from '../src/types/apiTypes';

export function Totals({ title, totals }: { title: string; totals: WorkoutTotals }) {
  return <Card>
    <Label>{title}</Label>
    <Detail>{totals.workouts} workouts · {totals.totalReps} reps</Detail>
    <Detail>{minutes(totals.durationSeconds)} min · {totals.calories} kcal</Detail>
  </Card>;
}

export function WeeklyActivity({ summary }: { summary: ActivitySummary }) {
  const max = Math.max(1, ...summary.week.map(day => day.totalReps));
  return <Card>
    <Label>Last 7 days</Label>
    <View className="flex-row justify-between items-end">
      {summary.week.map(day => (
        <View key={day.date} accessibilityLabel={day.date + ', ' + day.totalReps + ' reps'} className="items-center flex-1 gap-1">
          <Detail>{day.totalReps}</Detail>
          <View className="w-4 rounded bg-[#4D7A00] dark:bg-[#C1FA49]" style={{ height: 64 * day.totalReps / max }} />
          <Detail>{day.date.slice(-2)}</Detail>
        </View>
      ))}
    </View>
  </Card>;
}
