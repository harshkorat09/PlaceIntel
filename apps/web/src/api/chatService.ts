import { apiClient } from './client';

export interface ChatSource {
  notice: string;
  pages: number[];
}

export interface ChatResponse {
  answer: string;
  sources: ChatSource[];
  session_id?: number | null;
}

export interface ChatHistoryMessage {
  id: number;
  sender: 'user' | 'ai';
  text: string;
}

export interface ChatHistoryResponse {
  session_id: number | null;
  messages: ChatHistoryMessage[];
}

export const chatService = {
  async getHistory(): Promise<ChatHistoryResponse> {
    try {
      const response = await apiClient.get('/chat/history');
      return {
        session_id: response?.session_id ?? null,
        messages: Array.isArray(response?.messages) ? response.messages : [],
      };
    } catch (error) {
      console.error('Chat History Error:', error);
      return { session_id: null, messages: [] };
    }
  },

  async askQuestion(
    question: string,
    sessionId?: number | null
  ): Promise<ChatResponse> {
    try {
      const response = await apiClient.post('/chat', {
        question,
        ...(sessionId ? { session_id: sessionId } : {}),
      });

      if (response && response.answer) {
        return {
          answer: response.answer,
          sources: response.sources ?? [],
          session_id: response.session_id ?? null,
        };
      }

      throw new Error(
        response?.message ||
          'Failed to get a response from the intelligence server.'
      );
    } catch (error) {
      console.error('Chat API Error:', error);
      throw error;
    }
  },
};