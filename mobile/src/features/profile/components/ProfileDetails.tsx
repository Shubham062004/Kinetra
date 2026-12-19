import { Avatar, Card, Detail, Label } from '@/shared/ui/DataScreen';
import type { User } from '@/shared/api/apiTypes';

export function ProfileDetails({ user }: { user: User }) {
  return (
    <>
      <Card>
        <Avatar name={user.name || user.email} />
        <Label>{user.name}</Label>
        <Detail>{user.email}</Detail>
      </Card>
      <Card>
        <Label>Profile details</Label>
        <Detail>Age · {user.age ? user.age + ' years' : 'Not set'}</Detail>
        <Detail>Height · {user.height ? user.height + ' cm' : 'Not set'}</Detail>
        <Detail>Weight · {user.weight ? user.weight + ' kg' : 'Not set'}</Detail>
        <Detail>Primary goal · {user.primaryGoal || 'Not set'}</Detail>
        <Detail>
          Weekly commitment · {user.weeklyCommitment ? user.weeklyCommitment + ' days' : 'Not set'}
        </Detail>
      </Card>
    </>
  );
}
