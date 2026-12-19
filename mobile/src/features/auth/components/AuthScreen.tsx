import { useState, useEffect } from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { Toggle, Button, DataScreen, Input, Detail, FormError, Label, Toast } from '@/shared/ui/DataScreen';
import { OtpInput, useResetCode } from '@/features/auth/components/OtpInput';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGoogleSignIn } from '@/features/auth/hooks/useGoogleSignIn';
import { authService } from '@/features/auth/services/authService';
import { isStrongPassword, passwordHint } from '../../../../../backend/src/shared/password';
import { KinetraLogo, WakeScreen } from '@/shared/ui/WakeScreen';

export function AuthScreen({ mode }: { mode: 'login' | 'signup' | 'forgot' | 'verify' | 'reset' }) {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const { login, register, googleLogin } = useAuth();
  const google = useGoogleSignIn(googleLogin);
  const [email, setEmail] = useState(params.email ?? '');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, accept] = useState(false);
  const [info, setInfo] = useState({ age: '', height: '', weight: '', goal: '' });
  const [otp, setOtp] = useState(() => {
    const saved = useResetCode.getState();
    return mode === 'reset' && saved.email === email ? saved.code : '';
  });
  const [seconds, setSeconds] = useState(60);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [notice, setNotice] = useState('');
  const signup = mode === 'signup',
    signIn = mode === 'login',
    verify = mode === 'verify',
    reset = mode === 'reset';
  const titles = {
    login: 'Welcome back',
    signup: 'Create account',
    forgot: 'Forgot password',
    verify: 'Verify email',
    reset: 'Reset password',
  };
  const actions = {
    login: 'Log in',
    signup: 'Create account',
    forgot: 'Send code',
    verify: 'Verify code',
    reset: 'Save password',
  };
  useEffect(() => {
    if (reset) useResetCode.setState({ email: '', code: '' });
    if (!verify) return;
    const timer = setInterval(() => setSeconds((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(timer);
  }, [reset, verify]);
  async function submit(action: 'submit' | 'google' | 'resend' = 'submit') {
    if (busy) return;
    setError(undefined);
    setBusy(true);
    const address = email.trim();
    try {
      if (action === 'google') return await google.signIn();
      if (!z.email().safeParse(address).success) throw Error('Enter a valid email.');
      if (action === 'resend' || mode === 'forgot') {
        await authService.forgot(address);
        if (action === 'resend') {
          setSeconds(60);
          setNotice('If the account exists, another code is on its way.');
          return;
        }
        return router.push({ pathname: '/verify-otp', params: { email: address } });
      }
      if (verify || reset) {
        if (otp.length !== 6) throw Error('Enter all six digits.');
        if (verify) {
          await authService.verify(address, otp);
          useResetCode.setState({ email: address, code: otp });
          return router.replace({ pathname: '/reset-password', params: { email: address } });
        }
      }
      if (signIn) {
        if (!password) throw Error('Enter your password.');
        return await login({ email: address, password });
      }
      if (!isStrongPassword(password)) throw Error(passwordHint);
      if (password !== confirm) throw Error('Passwords do not match.');
      if (reset) {
        await authService.reset(address, otp, password);
        return router.replace('/login');
      }
      if (name.trim().length < 2) throw Error('Enter your name.');
      if (!accepted) throw Error('Accept the terms to continue.');
      await register({
        email: address,
        name: name.trim(),
        password,
        age: info.age ? Number(info.age) : undefined,
        height: info.height ? Number(info.height) : undefined,
        weight: info.weight ? Number(info.weight) : undefined,
        goal: info.goal.trim() || undefined,
      });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  if (signIn && busy) return <WakeScreen retry={() => setBusy(false)} />;
  return (
    <DataScreen title={titles[mode]}>
      <KinetraLogo size={44} full />
      {signup && <Input label="Name" value={name} onChangeText={setName} />}
      {verify || reset ? (
        <>
          <Detail>Enter the six-digit code sent to {email}.</Detail>
          <OtpInput value={otp} onChange={setOtp} />
        </>
      ) : (
        <Input
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
      )}
      {signup &&
        (['age', 'height', 'weight', 'goal'] as const).map((key) => (
          <Input
            key={key}
            label={
              { age: 'Age', height: 'Height (cm)', weight: 'Weight (kg)', goal: 'Primary goal' }[key] +
              ' (optional)'
            }
            keyboardType={key === 'goal' ? 'default' : 'decimal-pad'}
            value={info[key]}
            onChangeText={(v) => setInfo({ ...info, [key]: v })}
          />
        ))}
      {(signIn || signup || reset) && (
        <Input
          label={reset ? 'New password' : 'Password'}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoComplete={signIn ? 'current-password' : 'new-password'}
        />
      )}
      {(signup || reset) && (
        <>
          <Detail>{passwordHint}</Detail>
          <Input label="Confirm password" secureTextEntry value={confirm} onChangeText={setConfirm} />
        </>
      )}
      {signup && (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 48 }}>
          <Toggle accessibilityLabel="Accept terms" value={accepted} onValueChange={accept} />
          <Label>I accept the terms of service</Label>
        </View>
      )}
      {!!notice && <Toast>{notice}</Toast>}
      <FormError error={error} />
      <Button title={busy ? 'Please wait...' : actions[mode]} disabled={busy} onPress={() => void submit()} />
      {verify && (
        <Button
          variant="secondary"
          title={seconds ? 'Resend in ' + seconds + 's' : 'Resend code'}
          disabled={busy || seconds > 0}
          onPress={() => void submit('resend')}
        />
      )}
      {(signIn || signup) && google.available && (
        <Button
          variant="secondary"
          title="Continue with Google"
          onPress={() => void submit('google')}
          disabled={busy}
        />
      )}
      {signIn && (
        <Button
          variant="secondary"
          title="Forgot password?"
          onPress={() => router.push('/forgot-password')}
        />
      )}
      <Button
        variant="secondary"
        title={signIn ? 'Create account' : 'Back to login'}
        onPress={() => router.replace(signIn ? '/signup' : '/login')}
      />
    </DataScreen>
  );
}
