import { request } from '@/shared/api/api';
import { chat } from '@/shared/api/contracts';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export const aiService = {
  chat: (message: string, history: ChatTurn[]) => request(chat, {
    url: 'ai/chat', method: 'POST', timeout: 45_000,
    data: { message, history: history.slice(-10), offset: -new Date().getTimezoneOffset() },
  }),
};
