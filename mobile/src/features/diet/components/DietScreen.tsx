import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Toggle, Button,
  Card,
  DataScreen,
  Detail,
  Field,
  FormError,
  Label,
  LoadError,
  Loading,
} from '@/shared/ui/DataScreen';
import { Guidance, Targets } from '@/features/coach/components/CoachCards';
import { useDiet } from '@/features/diet/hooks/useDiet';
import { useTheme } from '@/shared/theme';
import type { DietPreferences } from '@/shared/api/apiTypes';

function Choice<T extends string>({
  choices,
  value,
  change,
}: {
  choices: readonly T[];
  value: T | undefined;
  change: (next: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {choices.map((option) => {
        const selected = value === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => change(option)}
            style={{
              minHeight: 48,
              justifyContent: 'center',
              borderRadius: 24,
              borderWidth: 1,
              borderColor: selected ? t.volt : t.border,
              paddingHorizontal: 16,
              paddingVertical: 8,
              backgroundColor: selected ? t.volt : t.raised,
            }}
          >
            <Text style={{ fontFamily: t.font.bold, color: selected ? t.ink : t.text }}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Cooldown({
  until,
  busy,
  pending,
  hasPlan,
  generate,
}: {
  until: string | null;
  busy: boolean;
  pending: boolean;
  hasPlan: boolean;
  generate: () => void;
}) {
  const [now, setNow] = useState(Date.now);
  const left = until ? Math.max(0, Math.ceil((Date.parse(until) - now) / 1000)) : 0;
  const waiting = left > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [waiting]);
  return (
    <>
      {waiting && (
        <Detail>
          Regenerate in {Math.floor(left / 60)} min {left % 60} sec
        </Detail>
      )}
      <Button
        title={pending ? 'Generating meals...' : hasPlan ? 'Regenerate' : 'Generate'}
        disabled={waiting || pending || busy}
        onPress={generate}
      />
    </>
  );
}

function Plan({
  data,
  generate,
  save,
}: {
  data: NonNullable<ReturnType<typeof useDiet>['diet']['data']>;
  generate: ReturnType<typeof useDiet>['generate'];
  save: ReturnType<typeof useDiet>['save'];
}) {
  const router = useRouter();
  const { preferences: current, plan } = data;
  const [dietType, setType] = useState(current.dietType ?? '');
  const [allergies, setAllergies] = useState(current.allergies.join(', '));
  const [fasting, setFasting] = useState(current.intermittentFasting);
  const [sex, setSex] = useState(current.equationSex);
  const [activity, setActivity] = useState(current.activity);
  const allergens = allergies
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const changed =
    dietType.trim() !== (current.dietType ?? '') ||
    fasting !== current.intermittentFasting ||
    sex !== current.equationSex ||
    activity !== current.activity ||
    allergens.join(',') !== current.allergies.join(',');
  const preferences: DietPreferences = {
    dietType: dietType.trim() || undefined,
    allergies: allergens,
    intermittentFasting: fasting,
    equationSex: sex,
    activity,
  };
  return (
    <>
      {plan ? (
        <>
          <Targets values={plan} />
          <Detail>Saved {new Date(plan.generatedAt).toLocaleString()}</Detail>
          <Text className="font-bold text-xl text-text">Meals</Text>
          {plan.meals.map((meal, index) => (
            <Card key={meal.name + index}>
              <Label>{meal.name}</Label>
              <Text className="font-medium text-accent">
                {meal.calories} kcal / {meal.protein} g protein
              </Text>
              <Detail>{meal.description}</Detail>
            </Card>
          ))}
          <Card>
            <Label>Supplements</Label>
            {plan.supplements.length ? (
              plan.supplements.map((item, index) => <Detail key={index}>{item}</Detail>)
            ) : (
              <Detail>None listed.</Detail>
            )}
          </Card>
          <Guidance />
        </>
      ) : (
        <Card>
          <Label>No saved plan yet</Label>
          <Detail>
            Add your age, height, weight and goal in your profile. Save your preferences below to generate a
            day of meals.
          </Detail>
        </Card>
      )}
      <Card>
        <Label>Diet preferences</Label>
        <Field
          label="Diet type"
          placeholder="e.g. Vegetarian"
          value={dietType}
          onChangeText={setType}
          maxLength={150}
        />
        <Field label="Allergies (comma separated)" value={allergies} onChangeText={setAllergies} />
        <View className="flex-row items-center justify-between">
          <Label>Intermittent fasting</Label>
          <Toggle accessibilityLabel="Intermittent fasting" value={fasting} onValueChange={setFasting} />
        </View>
        <Label>Sex for calorie calculation</Label>
        <Choice choices={['female', 'male'] as const} value={sex} change={setSex} />
        <Label>Activity level</Label>
        <Choice
          choices={['low', 'light', 'moderate', 'high'] as const}
          value={activity}
          change={setActivity}
        />
        <Detail>Used with your profile to estimate daily energy needs.</Detail>
        <FormError error={save.error} />
        {!changed && save.isSuccess && <Detail>Preferences saved. Changes apply to your next plan.</Detail>}
        <Button
          title={save.isPending ? 'Saving...' : 'Save preferences'}
          disabled={save.isPending || generate.isPending || !changed}
          onPress={() => {
            generate.reset();
            save.mutate(preferences);
          }}
        />
      </Card>
      <Card>
        <Detail>
          Gemini receives daily targets and food preferences. Check every ingredient for allergens before
          using a plan.
        </Detail>
        {changed && <Detail>Save your edits before generating a plan.</Detail>}
        <FormError error={generate.error} />
        <Cooldown
          key={data.nextGenerationAt ?? 'ready'}
          until={data.nextGenerationAt}
          busy={changed || save.isPending}
          pending={generate.isPending}
          hasPlan={!!plan}
          generate={() => generate.mutate()}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/edit-profile')}
          className="min-h-[48px] justify-center"
        >
          <Text className="font-bold text-accent">Edit profile</Text>
        </Pressable>
      </Card>
    </>
  );
}

export default function DietScreen() {
  const { diet, generate, save } = useDiet();
  return (
    <DataScreen title="Diet plan">
      {diet.isPending ? (
        <Loading />
      ) : diet.isError ? (
        <LoadError error={diet.error} retry={diet.refetch} />
      ) : (
        <Plan data={diet.data} generate={generate} save={save} />
      )}
    </DataScreen>
  );
}
