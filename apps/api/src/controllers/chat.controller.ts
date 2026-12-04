import type { Request, Response } from 'express';
import { prisma } from '../db.js';

interface ChatSource {
  notice: string;
  pages: number[];
}

interface ChatbotResponse {
  answer: string;
  sources: ChatSource[];
  session_id?: number | null;
}

interface ChatbotSuccessResponse {
  success: true;
  data: ChatbotResponse;
}

const CHATBOT_URL =
  process.env.CHATBOT_URL ?? 'http://127.0.0.1:8000';

const CHATBOT_TIMEOUT_MS = 30_000;

export const chatWithAssistant = async (
  req: Request,
  res: Response,
) => {
  try {
    const { question, session_id } = req.body;
    // req.user might be defined by authenticate middleware
    const user = (req as any).user;

    if (
      typeof question !== 'string' ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Question is required',
      });
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, CHATBOT_TIMEOUT_MS);

    try {
      const chatbotResponse = await fetch(
        `${CHATBOT_URL}/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: question.trim(),
            user_id: user?.userId,
            session_id: session_id ? Number(session_id) : undefined,
          }),
          signal: controller.signal,
        },
      );

      if (!chatbotResponse.ok) {
        console.error(
          `Chatbot service returned HTTP ${chatbotResponse.status}`,
        );

        return res.status(502).json({
          success: false,
          message: 'Chatbot service is unavailable',
        });
      }

      const data =
        (await chatbotResponse.json()) as ChatbotResponse;

      const response: ChatbotSuccessResponse = {
        success: true,
        data,
      };

      return res.json(response);
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    if (
      error instanceof DOMException &&
      error.name === 'AbortError'
    ) {
      console.error('Chatbot service request timed out');

      return res.status(504).json({
        success: false,
        message: 'Chatbot service request timed out',
      });
    }

    console.error(
      'Chatbot service communication error:',
      error,
    );

    return res.status(502).json({
      success: false,
      message: 'Unable to reach chatbot service',
    });
  }
};

export const getLatestChatHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const session = await prisma.chatSession.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 30,
        },
      },
    });

    return res.json({
      success: true,
      data: session
        ? {
            session_id: session.id,
            messages: session.messages.map((m) => ({
              id: m.id,
              sender: m.role === 'USER' ? 'user' : 'ai',
              text: m.content,
            })),
          }
        : { session_id: null, messages: [] },
    });
  } catch (error) {
    console.error('Failed to load chat history:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load chat history',
    });
  }
};
