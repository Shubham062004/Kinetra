import { useRouter } from 'expo-router';
import { Button, DataScreen, LoadError, Loading } from '@/shared/ui/DataScreen';
import { ProfileDetails } from '@/features/profile/components/ProfileDetails';
import { useProfile } from '@/features/profile/hooks/useProfile';

export default function ProfileScreen() {
  const router = useRouter();
  const { account } = useProfile();
  return <DataScreen title="Profile">
    {account.isPending ? <Loading /> : account.isError
      ? <LoadError error={account.error} retry={account.refetch} />
      : <>
        <ProfileDetails user={account.data} />
        <Button title="Edit profile" onPress={() => router.push('/edit-profile')} />
        <Button title="Settings" onPress={() => router.push('/settings')} />
      </>}
  </DataScreen>;
}
