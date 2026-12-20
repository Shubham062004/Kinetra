import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import {
  Chip,
  Toast,
  Toggle,
  Button,
  Card,
  DataScreen,
  Detail,
  Field,
  FormError,
  Label,
  LoadError,
  Loading,
} from '@/shared/ui/DataScreen';
import { useProfile } from '@/features/profile/hooks/useProfile';
import { useAuthStore } from '@/features/auth/services/authStore';
import { authService } from '@/features/auth/services/authService';
import { modes, useTheme } from '@/shared/theme';
import { isStrongPassword, passwordHint } from '../../../../../backend/src/shared/password';

export default function Settings() {
  const router = useRouter();
  const { account, settings, remove } = useProfile();
  const logout = useAuthStore((state) => state.logout);
  const { mode: appearance, choose, error: appearanceError } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const password = useMutation({ mutationFn: () => authService.changePassword(current, next) });

  const deleteAccount = () =>
    Alert.alert('Delete account', 'Permanently delete your account and workout data?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          remove.mutate(undefined, {
            onSuccess: (results) => {
              if (results.some((result) => result.status === 'rejected')) {
                Alert.alert(
                  'Account deleted',
                  'Some local data could not be cleared. Clear Kinetra storage in your phone settings.',
                );
              }
            },
          }),
      },
    ]);

  return (
    <DataScreen title="Settings">
      {account.isPending ? (
        <Loading />
      ) : account.isError ? (
        <LoadError error={account.error} retry={account.refetch} />
      ) : (
        <>
          <Card>
            <Label>Email</Label>
            <Detail>{account.data.email}</Detail>
            <Button title="Edit profile" onPress={() => router.push('/edit-profile')} />
          </Card>
          <Card>
            <View className="flex-row items-center justify-between">
              <Label>Notifications</Label>
              <Toggle
                accessibilityLabel="Notifications"
                disabled={settings.isPending}
                value={
                  settings.variables?.notifications != null && settings.isPending
                    ? settings.variables.notifications
                    : account.data.preferences.notifications
                }
                onValueChange={(notifications) => settings.mutate({ notifications })}
              />
            </View>
            <FormError error={settings.error} />
          </Card>
          <Card>
            <Label>Appearance</Label>
            <Detail>{appearance}</Detail>
            <View className="flex-row flex-wrap gap-2">
              {modes.map((mode) => (
                <Chip key={mode} title={mode} onPress={() => choose(mode)} selected={mode === appearance} />
              ))}
            </View>
            <FormError error={appearanceError} />
          </Card>
          <Card>
            <Button
              title={showPassword ? 'Cancel' : 'Change password'}
              onPress={() => {
                password.reset();
                setCurrent('');
                setNext('');
                setShowPassword((value) => !value);
              }}
              disabled={password.isPending}
            />
            {showPassword && (
              <>
                <Field
                  label="Current password"
                  secureTextEntry
                  autoComplete="current-password"
                  value={current}
                  onChangeText={setCurrent}
                />
                <Field
                  label="New password"
                  secureTextEntry
                  autoComplete="new-password"
                  value={next}
                  onChangeText={setNext}
                />
                <Detail>{passwordHint}</Detail>
                <FormError error={password.error} />
                <Button
                  title={password.isPending ? 'Saving…' : 'Save password'}
                  disabled={!current || !isStrongPassword(next) || password.isPending}
                  onPress={() =>
                    password.mutate(undefined, {
                      onSuccess: () => {
                        setShowPassword(false);
                        setCurrent('');
                        setNext('');
                      },
                    })
                  }
                />
              </>
            )}
            {password.isSuccess && <Toast>Password updated</Toast>}
          </Card>
          <Button title="Log out" onPress={logout} />
          <Button
            variant="destructive"
            title="Delete account"
            onPress={deleteAccount}
            disabled={remove.isPending}
          />
          <FormError error={remove.error} />
        </>
      )}
      <Detail>Kinetra (c) 2026 · {Constants.expoConfig?.version}</Detail>
    </DataScreen>
  );
}
