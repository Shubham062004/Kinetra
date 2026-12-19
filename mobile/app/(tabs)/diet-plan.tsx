import { useState } from 'react';
import { Switch, View } from 'react-native';
import { Button, Card, DataScreen, Detail, Field, FormError, Label, LoadError, Loading } from '../../components/DataScreen';
import { useDiet } from '../../src/hooks/useDiet';
import type { DietPreferences } from '../../src/types/apiTypes';

function Preferences({ current, save }: { current: DietPreferences; save: ReturnType<typeof useDiet>['save'] }) {
  const [type, setType] = useState(current.dietType ?? '');
  const [allergies, setAllergies] = useState(current.allergies.join(', '));
  const [fasting, setFasting] = useState(current.intermittentFasting);
  return <Card>
    <Label>Diet preferences</Label>
    <Field label="Diet type" value={type} onChangeText={setType} maxLength={150} />
    <Field label="Allergies (comma separated)" value={allergies} onChangeText={setAllergies} />
    <View className="flex-row items-center justify-between">
      <Label>Intermittent fasting</Label>
      <Switch accessibilityLabel="Intermittent fasting" value={fasting} onValueChange={setFasting} />
    </View>
    <FormError error={save.error} />
    {save.isSuccess && <Detail>Preferences saved</Detail>}
    <Button title={save.isPending ? 'Saving…' : 'Save preferences'} disabled={save.isPending}
      onPress={() => save.mutate({ dietType: type.trim() || undefined, allergies: allergies.split(',').map(value => value.trim()).filter(Boolean), intermittentFasting: fasting })} />
  </Card>;
}

export default function DietScreen() {
  const { diet, generate, save } = useDiet();
  return <DataScreen title="Diet plan">
    {diet.isPending ? <Loading /> : diet.isError ? <LoadError error={diet.error} retry={diet.refetch} /> : <>
      {diet.data.plan ? <Card>
        <Label>Daily plan</Label>
        <Detail>{diet.data.plan.calories} kcal · {diet.data.plan.protein} g protein · {diet.data.plan.carbs} g carbs · {diet.data.plan.fats} g fat</Detail>
        {diet.data.plan.meals.map((meal, index) => <View key={meal.name + index}>
          <Label>{meal.name}</Label>
          <Detail>{meal.description} · {meal.calories} kcal · {meal.protein} g protein</Detail>
        </View>)}
      </Card> : <Detail>No diet plan yet</Detail>}
      <FormError error={generate.error} />
      <Button title={generate.isPending ? 'Generating…' : 'Generate plan'} disabled={generate.isPending || save.isPending}
        onPress={() => generate.mutate()} />
      <Preferences current={diet.data.preferences} save={save} />
    </>}
  </DataScreen>;
}
