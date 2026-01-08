import { create } from 'zustand';

const generateSessionId = () => {
  return (
    'sess_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
  );
};

interface ChatState {
  sessionId: string;
}

export const useChatStore = create<ChatState>(set => ({
  sessionId: generateSessionId(),
}));
