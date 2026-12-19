import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import * as AuthSession from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useEntryLayout } from '../components/entry/useEntryLayout';
import * as z from 'zod';
import { Action } from '../components/entry/Action';
import { EntryFrame } from '../components/entry/EntryFrame';
import { color, font } from '../constants/entryTheme';
import { useAuth } from '../src/hooks/useAuth';

WebBrowser.maybeCompleteAuthSession();

const googleClient = '688334401903-ec00cbeekct22ltjgvn7bnv6tjvs9p35.apps.googleusercontent.com';

const loginSchema = z.object({
  email: z.string().min(5, 'Please enter a valid email or phone'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function failureMessage(error: unknown, fallback: string) {
  const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
  return typeof message === 'string' && message ? message : fallback;
}

export default function LoginScreen() {
  const router = useRouter();
  const { wide } = useEntryLayout();
  const { login, isLoggingIn, googleLogin, isGoogleLoggingIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [openingGoogle, setOpeningGoogle] = useState(false);
  const [failure, setFailure] = useState<{ source: 'google' | 'login'; message: string }>();
  const [focused, setFocused] = useState<string>();
  const [hovered, setHovered] = useState<string>();
  const passwordRef = useRef<TextInput | null>(null);
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleClient,
    iosClientId: googleClient,
    androidClientId: googleClient,
    redirectUri: AuthSession.makeRedirectUri(),
  });

  const { control, handleSubmit, formState: { isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const googleBusy = openingGoogle || isGoogleLoggingIn;
  const busy = isSubmitting || isLoggingIn || googleBusy;
  const submit = handleSubmit(async data => {
    if (busy) return;
    setFailure(undefined);
    try {
      await login(data);
    } catch (error) {
      setFailure({ source: 'login', message: failureMessage(error, 'Login failed. Check your details and try again.') });
    }
  });

  const startGoogle = async () => {
    setFailure(undefined);
    setOpeningGoogle(true);
    try {
      await promptAsync();
    } catch {
      setFailure({ source: 'google', message: 'Could not open Google sign-in. Please try again.' });
    } finally {
      setOpeningGoogle(false);
    }
  };

  useEffect(() => {
    if (response?.type === 'success' && response.params.id_token) {
      googleLogin(response.params.id_token).catch(error => {
        setFailure({ source: 'google', message: failureMessage(error, 'Google login failed. Please try again.') });
      });
    } else if (response?.type === 'error' || response?.type === 'success') {
      setFailure({ source: 'google', message: 'Could not complete Google sign-in. Please try again.' });
    }
  }, [response, googleLogin]);

  const back = () => router.canGoBack() ? router.back() : router.replace('/');
  return (
    <EntryFrame login onHeaderPress={back}>
      <Text accessibilityRole="header" style={[styles.title, !wide && styles.center]}>Welcome Back</Text>
      {(['email', 'password'] as const).map(name => {
        const password = name === 'password';
        const label = password ? 'Password' : 'Email or Phone';
        return (
          <Controller
            key={name}
            name={name}
            control={control}
            render={({ field, fieldState: { error } }) => (
              <View style={styles.group}>
                <Text style={styles.label}>{label}</Text>
                <View
                  onPointerEnter={() => setHovered(name)}
                  onPointerLeave={() => setHovered(undefined)}
                  style={[
                    styles.field,
                    hovered === name && !busy && styles.hover,
                    error && styles.invalid,
                    focused === name && styles.focus,
                    busy && styles.disabled,
                  ]}
                >
                  <Feather name={password ? 'lock' : 'mail'} color={color.hint} size={19} />
                  <TextInput
                    ref={node => {
                      field.ref(node);
                      if (password) passwordRef.current = node;
                    }}
                    accessibilityLabel={label}
                    accessibilityHint={error?.message}
                    accessibilityState={{ disabled: busy, busy }}
                    editable={!busy}
                    placeholder={password ? 'Enter your password' : 'Email or phone number'}
                    placeholderTextColor={color.hint}
                    selectionColor={color.accent}
                    style={styles.input}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={password ? 'current-password' : 'username'}
                    keyboardType={password ? 'default' : 'email-address'}
                    secureTextEntry={password && !showPassword}
                    returnKeyType={password ? 'go' : 'next'}
                    onSubmitEditing={() => password ? submit() : passwordRef.current?.focus()}
                    onFocus={() => setFocused(name)}
                    onBlur={() => { field.onBlur(); setFocused(undefined); }}
                    onChangeText={value => { setFailure(undefined); field.onChange(value); }}
                    value={field.value}
                  />
                  {password && (
                    <Action kind="icon" icon={showPassword ? 'eye-off' : 'eye'}
                      label={showPassword ? 'Hide password' : 'Show password'}
                      disabled={busy} onPress={() => setShowPassword(value => !value)} />
                  )}
                </View>
                {error && <Text accessibilityRole="alert" style={styles.error}>{error.message}</Text>}
              </View>
            )}
          />
        );
      })}
      <View style={styles.forgot}>
        <Action label="Forgot Password?" kind="link" disabled={busy} onPress={() => router.push('/forgot-password')} />
      </View>
      <Action label="Login" icon="arrow-right" onPress={submit} loading={isLoggingIn || isSubmitting}
        disabled={busy} error={failure?.source === 'login'} />
      {failure?.source === 'login' && <Text accessibilityRole="alert" style={styles.error}>{failure.message}</Text>}
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.muted}>or continue with</Text>
        <View style={styles.line} />
      </View>
      <Action label="Continue with Google" kind="secondary" onPress={startGoogle}
        leading={<Text style={styles.google}>G</Text>}
        disabled={busy || !request} loading={googleBusy} error={failure?.source === 'google'} />
      {failure?.source === 'google' && <Text accessibilityRole="alert" style={styles.error}>{failure.message}</Text>}
      <View style={styles.signup}>
        <Text style={styles.muted}>Don&apos;t have an account?</Text>
        <Action label="Sign up" kind="link" disabled={busy} onPress={() => router.push('/signup')} />
      </View>
    </EntryFrame>
  );
}

const styles = StyleSheet.create({
  title: { color: color.text, fontFamily: font.display, fontSize: 60, lineHeight: 64, textTransform: 'uppercase' },
  center: { textAlign: 'center', fontSize: 48, lineHeight: 52 },
  group: { marginTop: 16, gap: 8 },
  label: { fontFamily: font.bold, color: color.text, fontSize: 14 },
  field: {
    backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 12,
    paddingLeft: 16, paddingRight: 8, gap: 12, flexDirection: 'row', alignItems: 'center', minHeight: 52,
  },
  hover: { borderColor: color.muted, backgroundColor: color.hover },
  focus: { borderColor: color.accent, borderWidth: 2, paddingLeft: 15, paddingRight: 7 },
  invalid: { borderColor: color.error },
  disabled: { backgroundColor: color.canvas, borderColor: color.rule },
  input: {
    flex: 1, minWidth: 0, paddingVertical: 12, fontSize: 16, fontFamily: font.body,
    color: color.text, outlineColor: 'transparent', outlineWidth: 0,
  },
  error: { fontSize: 14, lineHeight: 20, fontFamily: font.body, color: color.error, marginTop: 4 },
  forgot: { alignItems: 'flex-end', marginBottom: 8 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 16 },
  line: { flex: 1, height: 1, backgroundColor: color.rule },
  muted: { fontSize: 14, fontFamily: font.body, color: color.muted },
  google: {
    fontFamily: font.bold, fontSize: 16, color: '#C63028', backgroundColor: '#FFFFFF',
    width: 24, lineHeight: 24, textAlign: 'center', borderRadius: 12, overflow: 'hidden',
  },
  signup: { marginTop: 12, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
});
