import { useEffect, useState } from 'react';
import { Alert, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { Button, Card, DataScreen, Detail, Field, FormError, Label, LoadError, Loading } from '../components/DataScreen';
import { useProfile } from '../src/hooks/useProfile';
import { useAuthStore } from '../src/store/authStore';
import { authService } from '../src/services/authService';
import { storage } from '../src/utils/storage';
import { isStrongPassword, passwordHint } from '../../backend/src/shared/password';

const modes = ['Light', 'Dark', 'System'] as const;
type Appearance = typeof modes[number];

export default function Settings() {
  const router = useRouter();
  const { account, settings, remove } = useProfile();
  const logout = useAuthStore(state => state.logout);
  const [appearance, setAppearance] = useState<Appearance>('System');
  const [appearanceError, setAppearanceError] = useState<unknown>();
  const [showPassword, setShowPassword] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const password = useMutation({ mutationFn: () => authService.changePassword(current, next) });

  useEffect(() => {
    let mounted = true;
    storage.getItem('appearance').then(value => {
      if (mounted && modes.some(mode => mode === value)) setAppearance(value as Appearance);
    }).catch(error => { if (mounted) setAppearanceError(error); });
    return () => { mounted = false; };
  }, []);

  async function choose(mode: Appearance) {
    try {
      await storage.setItem('appearance', mode);
      setAppearance(mode);
      setAppearanceError(undefined);
    } catch (error) {
      setAppearanceError(error);
    }
  }

  const deleteAccount = () => Alert.alert('Delete account', 'Permanently delete your account and workout data?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => remove.mutate(undefined, { onSuccess: logout }) },
  ]);

  return <DataScreen title="Settings">
    {account.isPending ? <Loading /> : account.isError ? <LoadError error={account.error} retry={account.refetch} /> : <>
      <Card>
        <Label>Email</Label><Detail>{account.data.email}</Detail>
        <Button title="Edit profile" onPress={() => router.push('/edit-profile')} />
      </Card>
      <Card>
        <View className="flex-row items-center justify-between">
          <Label>Notifications</Label>
          <Switch accessibilityLabel="Notifications" disabled={settings.isPending} value={settings.variables?.notifications != null && settings.isPending
            ? settings.variables.notifications : account.data.preferences.notifications}
            onValueChange={notifications => settings.mutate({ notifications })} />
        </View>
        <FormError error={settings.error} />
      </Card>
      <Card>
        <Label>Appearance</Label><Detail>{appearance}</Detail>
        <View className="flex-row gap-2">
          {modes.map(mode => <Button key={mode} title={mode} onPress={() => choose(mode)} disabled={mode === appearance} />)}
        </View>
        <FormError error={appearanceError} />
      </Card>
      <Card>
        <Button title={showPassword ? 'Cancel' : 'Change password'} onPress={() => {
          password.reset();
          setCurrent('');
          setNext('');
          setShowPassword(value => !value);
        }} disabled={password.isPending} />
        {showPassword && <>
          <Field label="Current password" secureTextEntry autoComplete="current-password" value={current} onChangeText={setCurrent} />
          <Field label="New password" secureTextEntry autoComplete="new-password" value={next} onChangeText={setNext} />
          <Detail>{passwordHint}</Detail>
          <FormError error={password.error} />
          <Button title={password.isPending ? 'Saving…' : 'Save password'} disabled={!current || !isStrongPassword(next) || password.isPending}
            onPress={() => password.mutate(undefined, { onSuccess: () => {
              setShowPassword(false);
              setCurrent('');
              setNext('');
            } })} />
        </>}
        {password.isSuccess && <Detail>Password updated</Detail>}
      </Card>
      <Button title="Log out" onPress={logout} />
      <Button title="Delete account" onPress={deleteAccount} disabled={remove.isPending} />
      <FormError error={remove.error} />
    </>}
    <Detail>Kinetra (c) 2026 · {Constants.expoConfig?.version}</Detail>
  </DataScreen>;
}
