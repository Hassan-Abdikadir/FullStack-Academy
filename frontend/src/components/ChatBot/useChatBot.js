// ================================================================
// LEXI AI — Smart Answer Engine Hook
// ================================================================
import { useState, useCallback, useRef } from 'react';
import { KNOWLEDGE_BASE, FALLBACK_RESPONSE } from './chatData';

const WELCOME_MESSAGE = {
  id: 'welcome',
  text: `👋 Hi! I'm **Lexi**, your Fullstack Academy AI assistant!\n\nI can instantly answer questions about courses, pricing, certificates, instructors, and more.\n\nWhat can I help you with today? 😊`,
  isBot: true,
  timestamp: new Date(),
};

function matchAnswer(input) {
  const lower = input.toLowerCase().trim();

  for (const rule of KNOWLEDGE_BASE) {
    const matched = rule.keywords.some((kw) => lower.includes(kw));
    if (matched) return rule.answer;
  }

  return FALLBACK_RESPONSE;
}

export function useChatBot() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const msgIdRef = useRef(1);

  const addMessage = useCallback((text, isBot) => {
    const id = msgIdRef.current++;
    setMessages((prev) => [...prev, { id, text, isBot, timestamp: new Date() }]);
    return id;
  }, []);

  const sendMessage = useCallback(
    (text) => {
      const trimmed = (text || input).trim();
      if (!trimmed) return;

      // Add user message
      addMessage(trimmed, false);
      setInput('');
      setIsTyping(true);

      // Simulate AI thinking delay (600–1100ms)
      const delay = 600 + Math.random() * 500;
      setTimeout(() => {
        const answer = matchAnswer(trimmed);
        setIsTyping(false);
        addMessage(answer, true);
        if (!isOpen) setHasNewMessage(true);
      }, delay);
    },
    [input, addMessage, isOpen]
  );

  const handleChipClick = useCallback(
    (query) => {
      sendMessage(query);
    },
    [sendMessage]
  );

  const openChat = useCallback(() => {
    setIsOpen(true);
    setHasNewMessage(false);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) setHasNewMessage(false);
      return !prev;
    });
  }, []);

  const clearChat = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
    msgIdRef.current = 1;
  }, []);

  return {
    messages,
    input,
    setInput,
    isTyping,
    isOpen,
    hasNewMessage,
    sendMessage,
    handleChipClick,
    openChat,
    closeChat,
    toggleChat,
    clearChat,
  };
}
