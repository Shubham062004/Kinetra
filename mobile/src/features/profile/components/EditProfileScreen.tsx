import { useState } from 'react';
import { z } from 'zod';
import { useRouter } from 'expo-router';
import { Button, DataScreen, Detail, Field, FormError, Label, LoadError, Loading } from '@/shared/ui/DataScreen';
import { useProfile } from '@/features/profile/hooks/useProfile';
import type { User } from '@/shared/api/apiTypes';

const fields = {
  age: 'Age', height: 'Height (cm)', weight: 'Weight (kg)', weeklyCommitment: 'Weekly commitment (days)',
} as const;
const measurements = z.object({
  age: z.number().int().min(1).max(130).optional(),
  height: z.number().positive().max(350).optional(),
  weight: z.number().positive().max(1000).optional(),
  weeklyCommitment: z.number().int().min(1).max(7).optional(),
});

function ProfileForm({ user, onSave, busy }: {
  user: User; onSave: (data: Partial<User>) => Promise<unknown>; busy: boolean;
}) {
  const [name, setName] = useState(user.name);
  const [goal, setGoal] = useState(user.primaryGoal ?? '');
  const [numbers, setNumbers] = useState({
    age: user.age ? String(user.age) : '', height: user.height ? String(user.height) : '',
    weight: user.weight ? String(user.weight) : '', weeklyCommitment: user.weeklyCommitment ? String(user.weeklyCommitment) : '',
  });
  const [error, setError] = useState<unknown>();
  const router = useRouter();

  async function submit() {
    setError(undefined);
    const result = measurements.safeParse(Object.fromEntries(Object.entries(numbers)
      .filter(([, value]) => value.trim()).map(([key, value]) => [key, Number(value)])));
    if (!name.trim() || !result.success) {
      setError(new Error('Enter a name and check your measurements and weekly commitment.'));
      return;
    }
    try {
      await onSave({ name: name.trim(), primaryGoal: goal.trim() || undefined, ...result.data });
      router.back();
    } catch (failure) {
      setError(failure);
    }
  }
  return <>
    <Field label="Name" value={name} onChangeText={setName} maxLength={150} />
    <Label>Email</Label><Detail>{user.email}</Detail>
    {(Object.keys(fields) as (keyof typeof fields)[]).map(key => <Field key={key} label={fields[key]}
      keyboardType="decimal-pad" value={numbers[key]} onChangeText={value => setNumbers(current => ({ ...current, [key]: value }))} />)}
    <Field label="Primary goal" value={goal} onChangeText={setGoal} maxLength={150} />
    <FormError error={error} />
    <Button title={busy ? 'Saving…' : 'Save changes'} onPress={submit} disabled={busy} />
  </>;
}

export default function EditProfile() {
  const { account, update } = useProfile();
  return <DataScreen title="Edit profile">
    {account.isPending ? <Loading /> : account.isError
      ? <LoadError error={account.error} retry={account.refetch} />
      : <ProfileForm user={account.data} busy={update.isPending} onSave={update.mutateAsync} />}
  </DataScreen>;
}
