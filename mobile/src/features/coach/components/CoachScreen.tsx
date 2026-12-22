import { useTheme } from '@/shared/theme';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { z } from 'zod';
import { aiService, type ChatTurn } from '@/features/coach/services/aiService';
import { chat } from '@/shared/api/contracts';
import { historyStore } from '@/features/coach/services/historyStore';
import { useAuthStore } from '@/features/auth/services/authStore';
import { storage } from '@/shared/utils/storage';
import { Button, Detail, Loading } from '@/shared/ui/DataScreen';
import { useKeyboardOverlap, type MeasuredView } from '@/shared/ui/keyboard';
import { CoachAnswer } from '@/features/coach/components/CoachCards';

const chips = ['Make me a push workout', 'Plan my meals', 'Fix my squat'];
const row = z.discriminatedUnion('role', [
  z.object({ role: z.literal('user'), content: z.string().min(1).max(1000) }),
  z.object({ role: z.literal('assistant'), reply: chat }),
]);
type Message = z.infer<typeof row>;

function asTurn(message: Message): ChatTurn {
  if (message.role === 'user') return message;
  const { reply } = message;
  const extra =
    reply.type === 'workout_plan'
      ? reply.items.map((item) => item.exerciseId + ' ' + item.sets + 'x' + item.reps).join(', ')
      : reply.type === 'diet_summary'
        ? [
            reply.targets.calories + ' kcal',
            reply.targets.protein + 'g protein',
            reply.targets.carbs + 'g carbs',
            reply.targets.fats + 'g fat',
          ].join(', ')
        : '';
  return { role: 'assistant', content: (reply.message + ' ' + extra).trim().slice(0, 1000) };
}

export default function CoachScreen() {
  const id = useAuthStore((state) => state.user?.id);
  return id ? <AccountChat key={id} userId={id} /> : <Loading />;
}

function AccountChat({ userId }: { userId: string }) {
  const t = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const history = useMemo(() => historyStore(storage, userId), [userId]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const list = useRef<FlatList<Message>>(null);
  const containerRef = useRef<MeasuredView>(null);
  const keyboardOverlap = useKeyboardOverlap(containerRef);

  useEffect(() => {
    let active = true;
    history
      .read()
      .then((saved) => {
        if (!active) return;
        const rows = z.array(row).parse(saved);
        setMessages(rows);
        if (rows.at(-1)?.role === 'user') setError('No answer was saved. Try again.');
      })
      .catch(() => {
        if (active) setNotice('Could not read chat history on this device.');
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [history]);

  function append(message: Message) {
    setMessages((current) => [...current, message].slice(-50));
    void history.append(message).catch(() => setNotice('Could not save this message on the device.'));
  }

  async function send(value: string, retry = false) {
    const content = value.trim();
    if (lock.current || !loaded || !content || content.length > 1000) return;
    lock.current = true;
    setTyping(true);
    setError('');
    if (!retry) {
      append({ role: 'user', content });
      setDraft('');
    }
    try {
      const previous = retry ? messages.slice(0, -1) : messages;
      const reply = await aiService.chat(content, previous.slice(-10).map(asTurn));
      append({ role: 'assistant', reply });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not load an answer.');
    } finally {
      setTyping(false);
      lock.current = false;
    }
  }

  const last = messages.at(-1);
  const scroll = () => list.current?.scrollToEnd({ animated: false });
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
        keyboardVerticalOffset={Math.max(top, 40)}
      >
      <View className="px-5 py-3 gap-1">
        <Text className="text-2xl font-bold text-text">Kinetra Coach</Text>
        <Detail>Fitness, nutrition and recovery</Detail>
      </View>
      <FlatList
        ref={list}
        initialNumToRender={12}
        maxToRenderPerBatch={8}
        windowSize={7}
        style={{ flex: 1 }}
        data={messages}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 16, padding: 16 }}
        onLayout={scroll}
        onContentSizeChange={scroll}
        keyExtractor={(_, index) => String(index)}
        ListEmptyComponent={
          loaded ? (
            <Detail>
              Choose a prompt or ask about your training. Gemini uses your recent chat, fitness profile and
              activity. Leave out identifying details.
            </Detail>
          ) : (
            <Loading />
          )
        }
        renderItem={({ item }) =>
          item.role === 'assistant' ? (
            <CoachAnswer reply={item.reply} />
          ) : (
            <View className="self-end max-w-[86%] rounded-card bg-surface px-4 py-3">
              <Text className="font-body text-base text-text">{item.content}</Text>
            </View>
          )
        }
        ListFooterComponent={
          typing ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator color={t.accent} />
              <Detail>Coach is typing...</Detail>
            </View>
          ) : error && last?.role === 'user' ? (
            <View className="rounded-xl p-4 gap-3 bg-raised">
              <Text accessibilityRole="alert" className="text-danger">
                {error}
              </Text>
              <Button title="Retry" onPress={() => void send(last.content, true)} />
            </View>
          ) : undefined
        }
      />
      <View style={{ paddingBottom: Math.max(10, bottom) }} className="gap-2 px-3 pt-2">
        {!!notice && <Detail>{notice}</Detail>}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ gap: 8 }}
          style={{ flexGrow: 0 }}
        >
          {chips.map((chip) => {
            const chipDisabled = !loaded || typing;
            return (
              <Pressable
                key={chip}
                accessibilityRole="button"
                disabled={chipDisabled}
                onPress={() => void send(chip)}
                style={{
                  minHeight: 48,
                  justifyContent: 'center',
                  borderRadius: 24,
                  borderWidth: 1,
                  borderColor: t.border,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  backgroundColor: t.raised,
                  opacity: chipDisabled ? 0.55 : 1,
                }}
              >
                <Text style={{ fontFamily: t.font.medium, color: t.text }}>{chip}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <View className="flex-row items-end gap-2">
          <TextInput
            accessibilityLabel="Ask the coach"
            multiline
            maxLength={1000}
            value={draft}
            onChangeText={setDraft}
            placeholder="Ask the coach"
            placeholderTextColor={t.muted}
            className="flex-1 min-h-[48px] max-h-28 px-4 py-3 text-base rounded-card bg-surface text-text"
          />
          <Pressable
            accessibilityLabel="Send"
            accessibilityRole="button"
            onPress={() => void send(draft)}
            disabled={!loaded || typing || !draft.trim()}
            style={{
              padding: 12,
              backgroundColor: t.volt,
              borderRadius: t.radius.card,
              opacity: !loaded || typing || !draft.trim() ? 0.45 : 1,
              minWidth: 48,
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MaterialIcons name="arrow-upward" size={24} color={t.ink} />
          </Pressable>
        </View>
      </View>
      </KeyboardAvoidingView>
    </View>
  );
}
