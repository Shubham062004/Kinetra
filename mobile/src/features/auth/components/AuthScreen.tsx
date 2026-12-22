import { useState, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { Toggle, Button, DataScreen, Input, Detail, FormError, Label, Toast } from '@/shared/ui/DataScreen';
import { OtpInput, useResetCode } from '@/features/auth/components/OtpInput';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGoogleSignIn } from '@/features/auth/hooks/useGoogleSignIn';
import { authService } from '@/features/auth/services/authService';
import {
  validateLogin,
  validateSignup,
  type AuthField,
  type FieldErrors,
} from '@/features/auth/utils/validation';
import { isStrongPassword, passwordHint } from '../../../../../backend/src/shared/password';
import { KinetraLogo } from '@/shared/ui/WakeScreen';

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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
  const busyLabels = {
    login: 'Logging in...',
    signup: 'Creating account...',
    forgot: 'Sending code...',
    verify: 'Verifying...',
    reset: 'Saving password...',
  };
  useEffect(() => {
    if (reset) useResetCode.setState({ email: '', code: '' });
    if (!verify) return;
    const timer = setInterval(() => setSeconds((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(timer);
  }, [reset, verify]);

  function clearFieldError(field: AuthField) {
    setError(undefined);
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function submit(action: 'submit' | 'google' | 'resend' = 'submit') {
    if (busy) return;
    setError(undefined);
    setFieldErrors({});
    setNotice('');
    setBusy(true);
    const address = email.trim();
    try {
      if (action === 'google') return await google.signIn();
      if (action === 'resend' || mode === 'forgot') {
        if (!z.email().safeParse(address).success) {
          setFieldErrors({ email: 'Enter a valid email address.' });
          throw Error('Enter a valid email address.');
        }
        await authService.forgot(address);
        if (action === 'resend') {
          setSeconds(60);
          setNotice('If the account exists, another code is on its way.');
          return;
        }
        return router.push({ pathname: '/verify-otp', params: { email: address } });
      }
      if (verify || reset) {
        if (!z.email().safeParse(address).success) {
          setFieldErrors({ email: 'Enter a valid email address.' });
          throw Error('Enter a valid email address.');
        }
        if (otp.length !== 6) {
          setFieldErrors({ otp: 'Enter all six digits.' });
          throw Error('Enter all six digits.');
        }
        if (verify) {
          await authService.verify(address, otp);
          useResetCode.setState({ email: address, code: otp });
          return router.replace({ pathname: '/reset-password', params: { email: address } });
        }
      }
      if (signIn) {
        const result = validateLogin({ email: address, password });
        if (result.firstError) {
          setFieldErrors(result.errors);
          throw Error(result.firstError);
        }
        return await login({ email: result.email, password });
      }
      if (reset) {
        if (!isStrongPassword(password)) {
          setFieldErrors({ password: passwordHint });
          throw Error(passwordHint);
        }
        if (password !== confirm) {
          setFieldErrors({ confirm: 'Passwords do not match.' });
          throw Error('Passwords do not match.');
        }
        await authService.reset(address, otp, password);
        return router.replace('/login');
      }
      const result = validateSignup({ name, email: address, password, confirm, accepted, info });
      if (!result.payload) {
        setFieldErrors(result.errors);
        throw Error(result.firstError ?? 'Check the highlighted fields.');
      }
      await register(result.payload);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <DataScreen title={titles[mode]}>
      <KinetraLogo size={44} full />
      {signup && (
        <Input
          label="Name"
          autoComplete="name"
          value={name}
          error={fieldErrors.name}
          onChangeText={(value) => {
            clearFieldError('name');
            setName(value);
          }}
        />
      )}
      {verify || reset ? (
        <>
          <Detail>Enter the six-digit code sent to {email}.</Detail>
          <OtpInput
            value={otp}
            onChange={(value) => {
              clearFieldError('otp');
              setOtp(value);
            }}
          />
          {!!fieldErrors.otp && <FormError error={new Error(fieldErrors.otp)} />}
        </>
      ) : (
        <Input
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          error={fieldErrors.email}
          onChangeText={(value) => {
            clearFieldError('email');
            setEmail(value);
          }}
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
            error={fieldErrors[key]}
            onChangeText={(v) => {
              clearFieldError(key);
              setInfo({ ...info, [key]: v });
            }}
          />
        ))}
      {(signIn || signup || reset) && (
        <Input
          label={reset ? 'New password' : 'Password'}
          secureTextEntry
          value={password}
          error={fieldErrors.password}
          onChangeText={(value) => {
            clearFieldError('password');
            setPassword(value);
          }}
          autoComplete={signIn ? 'current-password' : 'new-password'}
        />
      )}
      {(signup || reset) && (
        <>
          <Detail>{passwordHint}</Detail>
          <Input
            label="Confirm password"
            secureTextEntry
            value={confirm}
            error={fieldErrors.confirm}
            onChangeText={(value) => {
              clearFieldError('confirm');
              setConfirm(value);
            }}
          />
        </>
      )}
      {signup && (
        <View style={{ gap: 6 }}>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: accepted }}
            onPress={() => {
              clearFieldError('terms');
              accept((current) => !current);
            }}
            style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 48 }}
          >
            <Toggle
              accessibilityLabel="Accept terms"
              value={accepted}
              onValueChange={(value) => {
                clearFieldError('terms');
                accept(value);
              }}
            />
            <View style={{ flex: 1 }}>
              <Label>I accept the terms of service</Label>
            </View>
          </Pressable>
          {!!fieldErrors.terms && <FormError error={new Error(fieldErrors.terms)} />}
        </View>
      )}
      {!!notice && <Toast>{notice}</Toast>}
      <FormError error={error} />
      <Button
        title={busy ? busyLabels[mode] : actions[mode]}
        disabled={busy}
        onPress={() => void submit()}
      />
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
          disabled={busy}
          onPress={() => router.push('/forgot-password')}
        />
      )}
      <Button
        variant="secondary"
        title={signIn ? 'Create account' : 'Back to login'}
        disabled={busy}
        onPress={() => router.replace(signIn ? '/signup' : '/login')}
      />
    </DataScreen>
  );
}
