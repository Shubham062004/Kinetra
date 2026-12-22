import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  type SwitchProps,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter, useSegments } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/shared/theme';
import { useKeyboardOverlap, type MeasuredView } from '@/shared/ui/keyboard';

type MeasuredScrollView = ComponentRef<typeof ScrollView>;
type FormScrollApi = {
  registerField: (ref: RefObject<MeasuredView | null> | null, current?: RefObject<MeasuredView | null>) => void;
  ensureVisible: (ref: RefObject<MeasuredView | null>) => void;
};
const FormScrollContext = createContext<FormScrollApi | null>(null);
export function useFormScroll() {
  return useContext(FormScrollContext);
}

type Content = { children: ReactNode };
export function DataScreen({ title, children, action }: { title: string; action?: ReactNode } & Content) {
  const t = useTheme();
  const containerRef = useRef<MeasuredView>(null);
  const scrollRef = useRef<MeasuredScrollView>(null);
  const scrollY = useRef(0);
  const activeFieldRef = useRef<RefObject<MeasuredView | null> | null>(null);
  const keyboardOverlap = useKeyboardOverlap(containerRef);

  const ensureVisible = useCallback((fieldRef: RefObject<MeasuredView | null>) => {
    const field = fieldRef.current;
    const scroller = scrollRef.current;
    if (!field || !scroller) return;
    if (typeof field.measureInWindow !== 'function' || typeof scroller.measureInWindow !== 'function') {
      return;
    }
    requestAnimationFrame(() => {
      const currentField = fieldRef.current;
      const currentScroller = scrollRef.current;
      if (!currentField || !currentScroller) return;
      currentScroller.measureInWindow((_sx: number, scrollTop: number, _sw: number, scrollHeight: number) => {
        if (scrollHeight <= 0) return;
        currentField.measureInWindow((_fx: number, fieldTop: number, _fw: number, fieldHeight: number) => {
          const safeTop = scrollTop + 16;
          const safeBottom = scrollTop + scrollHeight - 28;
          let delta = 0;
          if (fieldTop < safeTop || fieldHeight >= safeBottom - safeTop) {
            delta = fieldTop - safeTop;
          } else if (fieldTop + fieldHeight > safeBottom) {
            delta = fieldTop + fieldHeight - safeBottom;
          }
          if (Math.abs(delta) > 4) {
            currentScroller.scrollTo({ y: Math.max(0, scrollY.current + delta), animated: true });
          }
        });
      });
    });
  }, []);

  const registerField = useCallback(
    (ref: RefObject<MeasuredView | null> | null, current?: RefObject<MeasuredView | null>) => {
      if (ref === null && current && activeFieldRef.current !== current) return;
      activeFieldRef.current = ref;
    },
    [],
  );

  useEffect(() => {
    if (keyboardOverlap > 0 && activeFieldRef.current) {
      ensureVisible(activeFieldRef.current);
    }
  }, [keyboardOverlap, ensureVisible]);

  const scrollApi = useMemo(() => ({ registerField, ensureVisible }), [registerField, ensureVisible]);

  return (
    <View
      ref={containerRef}
      collapsable={false}
      style={{
        flex: 1,
        backgroundColor: t.background,
        paddingBottom: Platform.OS === 'android' ? keyboardOverlap : 0,
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FormScrollContext.Provider value={scrollApi}>
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            scrollEventThrottle={16}
            onScroll={(event) => {
              scrollY.current = event.nativeEvent.contentOffset.y;
            }}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 40,
              gap: 16,
              width: '100%',
              maxWidth: 640,
              alignSelf: 'center',
            }}
          >
            <ScreenTitle title={title} action={action} />
            {children}
          </ScrollView>
        </FormScrollContext.Provider>
      </KeyboardAvoidingView>
    </View>
  );
}
export function Card({ children }: Content) {
  const t = useTheme();
  return (
    <View
      style={{
        gap: 12,
        borderRadius: t.radius.card,
        backgroundColor: t.surface,
        borderColor: t.border,
        borderWidth: 1,
        padding: 16,
      }}
    >
      {children}
    </View>
  );
}
export function Label({ children }: Content) {
  const t = useTheme();
  return <Text style={{ fontFamily: t.font.medium, fontSize: t.type.body, color: t.text }}>{children}</Text>;
}
export function Detail({ children }: Content) {
  const t = useTheme();
  return (
    <Text style={{ fontFamily: t.font.body, fontSize: 14, lineHeight: 21, color: t.muted }}>{children}</Text>
  );
}
type Action = { title: string; onPress: () => void; disabled?: boolean };
export function Button({
  title,
  onPress,
  disabled,
  variant = 'primary',
}: Action & { variant?: 'primary' | 'secondary' | 'destructive' }) {
  const t = useTheme();
  const [pressed, setPressed] = useState(false);
  const primary = variant === 'primary' && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{
        minHeight: 52,
        borderRadius: t.radius.small,
        borderWidth: 1,
        borderColor: primary ? t.volt : t.border,
        paddingHorizontal: 16,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.65 : pressed ? 0.85 : 1,
        backgroundColor: primary ? t.volt : t.raised,
      }}
    >
      <Text
        style={{
          fontFamily: t.font.bold,
          fontSize: 16,
          color: disabled ? t.muted : primary ? t.ink : variant === 'destructive' ? t.danger : t.text,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Chip({ title, onPress, selected, disabled }: Action & { selected?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        minHeight: 48,
        justifyContent: 'center',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: selected ? t.volt : t.border,
        opacity: disabled ? 0.6 : 1,
        backgroundColor: selected ? t.volt : t.raised,
      }}
    >
      <Text style={{ fontFamily: t.font.medium, color: selected ? t.ink : t.text }}>{title}</Text>
    </Pressable>
  );
}
export function Input({
  label,
  error,
  secureTextEntry,
  onFocus,
  onBlur,
  onChangeText,
  ...props
}: { label: string; error?: string } & TextInputProps) {
  const t = useTheme();
  const formScroll = useFormScroll();
  const fieldRef = useRef<MeasuredView>(null);
  const [show, toggle] = useState(false);
  const [focused, focus] = useState(false);
  return (
    <View ref={fieldRef} collapsable={false} style={{ gap: 8 }}>
      <Label>{label}</Label>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: t.surface,
          borderWidth: 1,
          borderColor: error ? t.danger : focused ? t.accent : t.border,
          borderRadius: t.radius.small,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          onFocus={(event) => {
            focus(true);
            formScroll?.registerField(fieldRef);
            formScroll?.ensureVisible(fieldRef);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            focus(false);
            formScroll?.registerField(null, fieldRef);
            onBlur?.(event);
          }}
          onChangeText={(text) => {
            formScroll?.registerField(fieldRef);
            formScroll?.ensureVisible(fieldRef);
            onChangeText?.(text);
          }}
          placeholderTextColor={t.muted}
          selectionColor={t.accent}
          style={{
            flex: 1,
            minHeight: 52,
            paddingHorizontal: 12,
            fontSize: 16,
            fontFamily: t.font.body,
            color: t.text,
          }}
          secureTextEntry={secureTextEntry && !show}
          {...props}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityLabel={show ? 'Hide password' : 'Show password'}
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
            onPress={() => toggle(!show)}
          >
            <MaterialIcons name={show ? 'visibility-off' : 'visibility'} color={t.muted} size={22} />
          </Pressable>
        )}
      </View>
      {!!error && <FormError error={new Error(error)} />}
    </View>
  );
}
export function FormError({ error }: { error: unknown }) {
  const t = useTheme();
  return error ? (
    <Text accessibilityRole="alert" style={{ color: t.danger, fontFamily: t.font.medium }}>
      {error instanceof Error ? error.message : 'Please try again.'}
    </Text>
  ) : null;
}
export function Skeleton() {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel="Loading" style={{ gap: 12 }}>
      {[1, 2].map((key) => (
        <Card key={key}>
          {[1, 2, 3].map((n) => (
            <View
              key={n}
              style={{
                height: n === 1 ? 24 : 14,
                borderRadius: 8,
                backgroundColor: t.raised,
                width: n === 3 ? '62%' : '100%',
              }}
            />
          ))}
        </Card>
      ))}
    </View>
  );
}
export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <Card>
      <FormError error={error} />
      <Button title="Retry" onPress={retry} />
    </Card>
  );
}
export function EmptyState({
  title = 'No workouts yet',
  action = 'Start your first one',
  onPress,
}: {
  title?: string;
  action?: string;
  onPress?: () => void;
}) {
  const router = useRouter();
  return (
    <Card>
      <Label>{title}</Label>
      <Button title={action} onPress={onPress ?? (() => router.push('/workouts'))} />
    </Card>
  );
}
export function Avatar({ name, onPress }: { name: string; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      disabled={!onPress}
      accessibilityLabel="Profile"
      onPress={onPress}
      style={{
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: t.surface,
        borderRadius: 24,
      }}
    >
      <Text style={{ color: t.accent, fontFamily: t.font.bold, fontSize: 18 }}>
        {name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => n[0])
          .join('')
          .toUpperCase()}
      </Text>
    </Pressable>
  );
}
export function ProgressRing({ progress, children }: { progress: number } & Content) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: 72, height: 72 }}>
      <Svg width={72} height={72} style={{ position: 'absolute' }}>
        <Circle cx={36} cy={36} r={31} fill="none" stroke={t.border} strokeWidth={5} />
        <Circle
          cx={36}
          cy={36}
          r={31}
          fill="none"
          stroke={t.accent}
          strokeWidth={5}
          strokeDasharray={[195, 195]}
          strokeDashoffset={195 * (1 - progress)}
          rotation={-90}
          origin="36,36"
        />
      </Svg>
      {children}
    </View>
  );
}
export function StatTile({ label, value, volt }: { label: string; value: string; volt?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: 4, paddingVertical: 8 }}>
      <Text style={{ fontSize: 30, fontFamily: t.font.display, color: volt ? t.ink : t.text }}>{value}</Text>
      <Text style={{ fontSize: 13, fontFamily: t.font.medium, color: volt ? t.ink : t.muted }}>{label}</Text>
    </View>
  );
}
export function Toast({ children }: Content) {
  const t = useTheme();
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={{
        backgroundColor: t.raised,
        color: t.text,
        padding: 12,
        borderRadius: 12,
        fontFamily: t.font.medium,
      }}
    >
      {children}
    </Text>
  );
}
export { Input as Field, Skeleton as Loading, ErrorState as LoadError };
export { minutes } from '@/shared/utils/format';

export function Toggle(props: SwitchProps) {
  const t = useTheme();
  return (
    <Switch
      hitSlop={10}
      trackColor={{ false: t.border, true: t.volt }}
      thumbColor={props.value ? t.ink : t.muted}
      {...props}
    />
  );
}

export function ScreenTitle({ title, action }: { title: string; action?: ReactNode }) {
  const t = useTheme(),
    router = useRouter();
  const segments = useSegments() as string[];
  const back =
    (router.canGoBack() || ['settings', 'edit-profile'].includes(segments.at(-1) ?? '')) &&
    !['(tabs)', 'start', 'index', 'onboarding1', 'workouts', 'progress', 'ai-chatbot'].includes(
      segments.at(-1) ?? 'index',
    );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {back && (
        <Pressable
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={{ width: 48, height: 48, justifyContent: 'center' }}
        >
          <MaterialIcons name="arrow-back" color={t.text} size={26} />
        </Pressable>
      )}
      <Text
        accessibilityRole="header"
        style={{
          flex: 1,
          color: t.text,
          fontFamily: t.font.display,
          fontSize: t.type.heading,
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Text>
      {action}
    </View>
  );
}
