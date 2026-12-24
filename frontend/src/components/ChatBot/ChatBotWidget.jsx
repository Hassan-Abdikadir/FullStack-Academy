import React, { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  X, Send, RotateCcw, Sparkles, Bot, Mic, MicOff,
  Maximize2, Volume2, VolumeX, Zap, Brain, MessageSquare,
  ChevronRight, Star, ArrowUpRight
} from 'lucide-react';
import { useChatBot } from './useChatBot';
import { PAGE_CHIPS, DEFAULT_CHIPS } from './chatData';
import './ChatBotWidget.css';

/* ── Decorative particle constellation ── */
const STARS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  top: `${5 + Math.floor(Math.random() * 90)}%`,
  left: `${3 + Math.floor(Math.random() * 94)}%`,
  delay: `${(i * 0.55).toFixed(1)}s`,
  size: i % 4 === 0 ? 3 : i % 3 === 0 ? 2.5 : 1.5,
  dur: `${2.5 + (i % 3)}s`,
}));

/* ── Format text: bold **text**, inline links [text](/path) ── */
function FormatText({ text, isUser }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          const inner = part.slice(2, -2);
          return (
            <strong key={i} style={{ color: isUser ? '#e0e7ff' : '#93c5fd', fontWeight: 700 }}>
              {inner}
            </strong>
          );
        }
        const linkParts = part.split(/(\[[^\]]+\]\([^)]+\))/g);
        return linkParts.map((lp, j) => {
          const linkMatch = lp.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (linkMatch) {
            return (
              <Link key={`${i}-${j}`} to={linkMatch[2]} className="lcb-msg-link">
                {linkMatch[1]}<ArrowUpRight size={10} style={{ display: 'inline', marginLeft: 2 }} />
              </Link>
            );
          }
          return <span key={`${i}-${j}`}>{lp}</span>;
        });
      })}
    </>
  );
}

/* ── Single message bubble ── */
const MessageBubble = React.memo(({ msg, idx }) => {
  const isBot = msg.isBot;
  const timeStr = msg.timestamp
    ? msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <motion.div
      className={`lcb-msg-row ${isBot ? 'bot' : 'user'}`}
      initial={{ opacity: 0, y: 14, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26, delay: idx * 0.02 }}
    >
      {isBot && (
        <div className="lcb-msg-avatar" aria-hidden="true">
          <div className="lcb-avatar-inner">
            <Brain size={13} color="#fff" />
          </div>
          <div className="lcb-avatar-glow-ring" />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className={isBot ? 'lcb-bubble-bot' : 'lcb-bubble-user'}>
          <FormatText text={msg.text} isUser={!isBot} />
        </div>
        {timeStr && <div className="lcb-msg-time">{timeStr}</div>}
      </div>
    </motion.div>
  );
});
MessageBubble.displayName = 'MessageBubble';

/* ── Neural typing indicator ── */
const TypingIndicator = () => (
  <motion.div
    className="lcb-typing-row"
    initial={{ opacity: 0, x: -14 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
  >
    <div className="lcb-msg-avatar">
      <div className="lcb-avatar-inner">
        <Brain size={13} color="#fff" />
      </div>
      <div className="lcb-avatar-glow-ring" />
    </div>
    <div className="lcb-typing-bubble" aria-label="Lexi is thinking">
      <div className="lcb-neural-dot" />
      <div className="lcb-neural-dot" />
      <div className="lcb-neural-dot" />
      <div className="lcb-typing-label">Lexi is thinking...</div>
    </div>
  </motion.div>
);

/* ── Voice waveform visualization ── */
const VoiceWave = ({ isActive }) => (
  <div className={`lcb-voice-wave ${isActive ? 'active' : ''}`} aria-hidden="true">
    {Array.from({ length: 5 }, (_, i) => (
      <div key={i} className="lcb-wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
    ))}
  </div>
);

/* ── Main Widget ── */
export function ChatBotWidget() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    messages, input, setInput, isTyping, isOpen, hasNewMessage,
    sendMessage, handleChipClick, toggleChat, clearChat,
  } = useChatBot();

  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [showWelcomePulse, setShowWelcomePulse] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  /* ── Hide welcome pulse after 4 s ── */
  useEffect(() => {
    const t = setTimeout(() => setShowWelcomePulse(false), 4000);
    return () => clearTimeout(t);
  }, []);

  /* ── Auto-scroll ── */
  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  /* ── Focus input ── */
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 350);
  }, [isOpen]);

  /* ── Page chips ── */
  const chips = PAGE_CHIPS[location.pathname] || DEFAULT_CHIPS;

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    },
    [sendMessage]
  );

  /* ── Voice input (chat-aware) ── */
  const startVoiceInput = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => { setIsListening(true); setVoiceTranscript(''); };
    recognition.onresult = (event) => {
      let cur = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        cur += event.results[i][0].transcript;
      }
      setVoiceTranscript(cur);
      setInput(cur);
      if (event.results[event.results.length - 1].isFinal) {
        setIsListening(false);
        sendMessage(cur);
        setInput('');
        setVoiceTranscript('');
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  }, [isListening, setInput, sendMessage]);

  /* ── Text-to-speech for bot responses ── */
  useEffect(() => {
    if (isMuted) return;
    const last = messages[messages.length - 1];
    if (!last?.isBot || last.id === 'welcome') return;
    if (!window.speechSynthesis) return;
    const clean = last.text.replace(/\*\*/g, '').replace(/\[[^\]]+\]\([^)]+\)/g, '').slice(0, 160);
    const utt = new SpeechSynthesisUtterance(clean);
    utt.rate = 1.05;
    utt.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  }, [messages, isMuted]);

  /* ── Animation variants ── */
  const windowVariants = {
    hidden: { opacity: 0, scale: 0.72, y: 28, transformOrigin: 'bottom right' },
    visible: {
      opacity: 1, scale: 1, y: 0,
      transition: { type: 'spring', stiffness: 350, damping: 28, mass: 0.75 },
    },
    exit: { opacity: 0, scale: 0.8, y: 18, transition: { duration: 0.18, ease: 'easeIn' } },
  };

  return (
    <div className="lcb-root lcb-trigger-wrap" id="lexi-ai-chatbot">
      {/* ── Chat Window ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="lcb-window"
            variants={windowVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-label="Lexi AI Chat"
            aria-modal="true"
          >
            {/* Animated gradient border */}
            <div className="lcb-window-border-anim" aria-hidden="true" />

            {/* Background neural network decoration */}
            <div className="lcb-neural-bg" aria-hidden="true">
              <svg width="100%" height="100%" viewBox="0 0 380 560" fill="none" preserveAspectRatio="xMidYMid slice">
                <circle cx="50" cy="80" r="1.5" fill="rgba(5,99,243,0.25)" className="lcb-neural-node" />
                <circle cx="180" cy="40" r="1.5" fill="rgba(124,58,237,0.25)" className="lcb-neural-node" style={{ animationDelay: '0.7s' }} />
                <circle cx="320" cy="120" r="1.5" fill="rgba(6,182,212,0.2)" className="lcb-neural-node" style={{ animationDelay: '1.4s' }} />
                <circle cx="260" cy="220" r="1" fill="rgba(5,99,243,0.15)" className="lcb-neural-node" style={{ animationDelay: '0.3s' }} />
                <circle cx="90" cy="300" r="1" fill="rgba(124,58,237,0.15)" className="lcb-neural-node" style={{ animationDelay: '1.1s' }} />
                <line x1="50" y1="80" x2="180" y2="40" stroke="rgba(5,99,243,0.08)" strokeWidth="1" />
                <line x1="180" y1="40" x2="320" y2="120" stroke="rgba(124,58,237,0.07)" strokeWidth="1" />
                <line x1="320" y1="120" x2="260" y2="220" stroke="rgba(6,182,212,0.06)" strokeWidth="1" />
                <line x1="260" y1="220" x2="90" y2="300" stroke="rgba(5,99,243,0.06)" strokeWidth="1" />
              </svg>
            </div>

            {/* ── Header ── */}
            <div className="lcb-header">
              <div className="lcb-header-left">
                <div className="lcb-avatar-wrap">
                  <div className="lcb-avatar">
                    <Brain size={18} color="#fff" />
                    <div className="lcb-avatar-ring" />
                    <div className="lcb-avatar-ring lcb-avatar-ring-2" />
                  </div>
                  <div className="lcb-avatar-dot" />
                </div>
                <div className="lcb-header-info">
                  <div className="lcb-header-name">
                    <Sparkles size={11} style={{ display: 'inline', marginRight: 5, color: '#fbbf24' }} />
                    Lexi AI
                    <span className="lcb-header-version">v2.0</span>
                  </div>
                  <div className="lcb-header-status">
                    <span className="lcb-status-dot" />
                    Neural Engine Active • Fullstack Academy
                  </div>
                </div>
              </div>

              <div className="lcb-header-actions">
                {/* Mute toggle */}
                <button
                  className="lcb-header-btn"
                  onClick={() => setIsMuted(m => !m)}
                  title={isMuted ? 'Unmute voice' : 'Mute voice'}
                  data-no-gradient
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
                {/* Go to full page */}
                <button
                  className="lcb-header-btn"
                  onClick={() => { toggleChat(); navigate('/ai'); }}
                  title="Open full AI chat"
                  data-no-gradient
                  aria-label="Full screen"
                >
                  <Maximize2 size={13} />
                </button>
                {/* Clear */}
                <button
                  className="lcb-header-btn"
                  onClick={clearChat}
                  title="Clear conversation"
                  data-no-gradient
                  aria-label="Clear chat"
                >
                  <RotateCcw size={13} />
                </button>
                {/* Close */}
                <button
                  className="lcb-header-btn close-btn"
                  onClick={toggleChat}
                  title="Close chat"
                  data-no-gradient
                  aria-label="Close chat"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* ── Capability pills ── */}
            <div className="lcb-caps-bar">
              <span className="lcb-cap-pill"><Zap size={9} /> Instant Answers</span>
              <span className="lcb-cap-pill"><MessageSquare size={9} /> Text</span>
              <span className="lcb-cap-pill"><Mic size={9} /> Voice</span>
              <span className="lcb-cap-pill"><Brain size={9} /> AI-Powered</span>
            </div>

            {/* ── Messages ── */}
            <div className="lcb-messages" role="log" aria-live="polite">
              {/* Floating stars */}
              <div className="lcb-msg-stars" aria-hidden="true">
                {STARS.map((s) => (
                  <div
                    key={s.id}
                    className="lcb-star"
                    style={{
                      top: s.top, left: s.left,
                      animationDelay: s.delay,
                      width: s.size, height: s.size,
                      animationDuration: s.dur,
                    }}
                  />
                ))}
              </div>

              {messages.map((msg, idx) => (
                <MessageBubble key={msg.id} msg={msg} idx={idx} />
              ))}

              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            {/* ── Voice transcript preview ── */}
            <AnimatePresence>
              {isListening && voiceTranscript && (
                <motion.div
                  className="lcb-voice-preview"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Mic size={11} color="#f43f5e" />
                  <span>{voiceTranscript}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Suggestion Chips ── */}
            <div className="lcb-chips-wrap">
              <div className="lcb-chips-label">
                <Star size={9} style={{ display: 'inline', marginRight: 4, color: '#fbbf24' }} />
                Quick Questions
              </div>
              <div className="lcb-chips-scroll">
                {chips.map((chip) => (
                  <button
                    key={chip.label}
                    className="lcb-chip"
                    onClick={() => handleChipClick(chip.query)}
                    disabled={isTyping}
                    data-no-gradient
                    aria-label={`Ask: ${chip.query}`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Input Area ── */}
            <div className="lcb-input-wrap">
              <div className={`lcb-input-row ${isListening ? 'listening' : ''}`}>
                {isListening && <VoiceWave isActive={isListening} />}
                <input
                  ref={inputRef}
                  className="lcb-input"
                  type="text"
                  placeholder={isListening ? 'Listening…' : 'Ask Lexi anything…'}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isTyping || isListening}
                  maxLength={300}
                  aria-label="Type your message"
                  autoComplete="off"
                />
                <button
                  className={`lcb-mic-btn ${isListening ? 'active' : ''}`}
                  onClick={startVoiceInput}
                  title={isListening ? 'Stop listening' : 'Voice input'}
                  aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                  type="button"
                  data-no-gradient
                >
                  {isListening
                    ? <MicOff size={15} color="#f43f5e" />
                    : <Mic size={15} color="rgba(255,255,255,0.55)" />
                  }
                </button>
                <button
                  className="lcb-send-btn"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                >
                  <Send size={14} color="#fff" />
                </button>
              </div>

              <div className="lcb-input-footer">
                <Bot size={9} />
                Lexi AI · Fullstack Academy · 
                <Link to="/ai" className="lcb-full-link" onClick={toggleChat}>
                  Full experience <ChevronRight size={9} style={{ display: 'inline' }} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating Trigger Button ── */}
      <motion.button
        className="lcb-trigger-btn"
        onClick={toggleChat}
        whileTap={{ scale: 0.88 }}
        whileHover={{ scale: 1.08 }}
        aria-label={isOpen ? 'Close chat' : 'Open Lexi AI chat'}
        title={isOpen ? 'Close chat' : 'Chat with Lexi AI'}
      >
        {/* Orbital rings */}
        <span className="lcb-ring lcb-ring-1" aria-hidden="true" />
        <span className="lcb-ring lcb-ring-2" aria-hidden="true" />
        <span className="lcb-ring lcb-ring-3" aria-hidden="true" />

        {/* Ambient glow orbs */}
        <span className="lcb-orb lcb-orb-1" aria-hidden="true" />
        <span className="lcb-orb lcb-orb-2" aria-hidden="true" />

        {/* Online dot */}
        <span className="lcb-online-dot" aria-hidden="true" />

        {/* New message badge */}
        {hasNewMessage && !isOpen && (
          <motion.span
            className="lcb-badge-count"
            aria-label="New message"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            1
          </motion.span>
        )}

        {/* Welcome pulse */}
        {showWelcomePulse && !isOpen && (
          <span className="lcb-welcome-pulse" aria-hidden="true" />
        )}

        {/* Icon — animated between open/close */}
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0, scale: 0.4 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.22 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={22} color="#fff" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0, scale: 0.4 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.22 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Brain size={24} color="#fff" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

export default ChatBotWidget;
