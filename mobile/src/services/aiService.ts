import { request } from './api';
import { chat } from './contracts';

export const aiService = {
  chat: (message: string) => request(chat, { url: 'ai/chat', method: 'POST', data: { message } }),
};
