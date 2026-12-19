import { Card, Detail, Label } from './DataScreen';
import type { User } from '../src/types/apiTypes';

export function ProfileDetails({ user }: { user: User }) {
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('');
  return <>
    <Card>
      <Label>{initials || user.email.slice(0, 2).toUpperCase()}</Label>
      <Label>{user.name}</Label>
      <Detail>{user.email}</Detail>
    </Card>
    <Card>
      <Label>Profile details</Label>
      <Detail>Age · {user.age ? user.age + ' years' : 'Not set'}</Detail>
      <Detail>Height · {user.height ? user.height + ' cm' : 'Not set'}</Detail>
      <Detail>Weight · {user.weight ? user.weight + ' kg' : 'Not set'}</Detail>
      <Detail>Primary goal · {user.primaryGoal || 'Not set'}</Detail>
      <Detail>Weekly commitment · {user.weeklyCommitment ? user.weeklyCommitment + ' days' : 'Not set'}</Detail>
    </Card>
  </>;
}
