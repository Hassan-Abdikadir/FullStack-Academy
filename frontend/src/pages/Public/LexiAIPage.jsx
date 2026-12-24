import React, { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Send, RotateCcw, Mic, MicOff, Volume2, VolumeX, Sparkles, Bot,
  Brain, Zap, MessageSquare, Star, ArrowLeft, ChevronRight,
  Globe, BookOpen, GraduationCap, Lightbulb, Code2, Shield,
  Copy, Check, ArrowUpRight, X, Activity
} from 'lucide-react';
import { useChatBot } from '../../components/ChatBot/useChatBot';
import { PAGE_CHIPS, DEFAULT_CHIPS } from '../../components/ChatBot/chatData';
import Navbar from '../../layouts/Navbar';
import './LexiAIPage.css';

/* ── Decorative stars ── */
const STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i, top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`,
  delay: `${(i * 0.4).toFixed(1)}s`, size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
  dur: `${2.5 + (i % 4) * 0.8}s`,
}));

/* ── Format message text ── */
function FormatText({ text, isUser }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          const inner = part.slice(2, -2);
          return <strong key={i} style={{ color: isUser ? '#e0e7ff' : '#93c5fd', fontWeight: 700 }}>{inner}</strong>;
        }
        const linkParts = part.split(/(\[[^\]]+\]\([^)]+\))/g);
        return linkParts.map((lp, j) => {
          const m = lp.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (m) return <Link key={`${i}-${j}`} to={m[2]} className="ai-msg-link">{m[1]}<ArrowUpRight size={10} style={{ display: 'inline', marginLeft: 2 }} /></Link>;
          return <span key={`${i}-${j}`}>{lp}</span>;
        });
      })}
    </>
  );
}

/* ── Message bubble ── */
const MessageBubble = React.memo(({ msg, idx }) => {
  const isBot = msg.isBot;
  const [copied, setCopied] = useState(false);
  const timeStr = msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || '';

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.text.replace(/\*\*/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      className={`ai-msg-row ${isBot ? 'bot' : 'user'}`}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24, delay: Math.min(idx * 0.03, 0.3) }}
    >
      {isBot && (
        <div className="ai-avatar-wrap">
          <div className="ai-avatar">
            <Brain size={16} color="#fff" />
          </div>
          <div className="ai-avatar-ring" />
          <div className="ai-avatar-dot" />
        </div>
      )}

      <div className="ai-bubble-wrap">
        <div className={isBot ? 'ai-bubble-bot' : 'ai-bubble-user'}>
          <FormatText text={msg.text} isUser={!isBot} />
        </div>
        <div className="ai-bubble-footer">
          <span className="ai-msg-time">{timeStr}</span>
          {isBot && (
            <button className="ai-copy-btn" onClick={handleCopy} title="Copy" data-no-gradient>
              {copied ? <Check size={11} color="#10b981" /> : <Copy size={11} />}
            </button>
          )}
        </div>
      </div>

      {!isBot && (
        <div className="ai-user-avatar">
          <span>U</span>
        </div>
      )}
    </motion.div>
  );
});
MessageBubble.displayName = 'MessageBubble';

/* ── Typing indicator ── */
const TypingIndicator = () => (
  <motion.div
    className="ai-msg-row bot"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 8 }}
    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
  >
    <div className="ai-avatar-wrap">
      <div className="ai-avatar"><Brain size={16} color="#fff" /></div>
      <div className="ai-avatar-ring" />
      <div className="ai-avatar-dot" />
    </div>
    <div className="ai-bubble-wrap">
      <div className="ai-bubble-bot ai-typing-bubble">
        <div className="ai-dot" />
        <div className="ai-dot" />
        <div className="ai-dot" />
        <span className="ai-typing-text">Lexi is thinking...</span>
      </div>
    </div>
  </motion.div>
);

/* ── Capability card ── */
const CapCard = ({ icon: Icon, color, title, desc, onClick }) => (
  <motion.button
    className="ai-cap-card"
    onClick={onClick}
    whileHover={{ y: -4, scale: 1.02 }}
    whileTap={{ scale: 0.97 }}
    data-no-gradient
    style={{ '--card-color': color }}
  >
    <div className="ai-cap-icon" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
      <Icon size={18} color={color} />
    </div>
    <div className="ai-cap-info">
      <div className="ai-cap-title" style={{ color }}>{title}</div>
      <div className="ai-cap-desc">{desc}</div>
    </div>
    <ChevronRight size={14} className="ai-cap-arrow" />
  </motion.button>
);

/* ── Voice wave bars ── */
const VoiceWaveBar = () => (
  <div className="ai-voice-anim">
    {Array.from({ length: 7 }, (_, i) => (
      <div key={i} className="ai-vbar" style={{ animationDelay: `${i * 0.08}s` }} />
    ))}
  </div>
);

/* ═══════════════════════════════════════ */
/*  MAIN PAGE COMPONENT                   */
/* ═══════════════════════════════════════ */
export default function LexiAIPage({ user, onLogout }) {
  const navigate = useNavigate();
  const {
    messages, input, setInput, isTyping, sendMessage, handleChipClick, clearChat,
  } = useChatBot();

  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  const chips = DEFAULT_CHIPS;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 400);
  }, []);

  /* TTS for bot messages */
  useEffect(() => {
    if (isMuted) return;
    const last = messages[messages.length - 1];
    if (!last?.isBot || last.id === 'welcome') return;
    if (!window.speechSynthesis) return;
    const clean = last.text.replace(/\*\*/g, '').replace(/\[[^\]]+\]\([^)]+\)/g, '').slice(0, 200);
    const utt = new SpeechSynthesisUtterance(clean);
    utt.rate = 1.05; utt.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  }, [messages, isMuted]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }, [sendMessage]);

  /* Voice input */
  const startVoiceInput = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return; }
    const r = new SR();
    recognitionRef.current = r;
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
    r.onstart = () => { setIsListening(true); setVoiceTranscript(''); };
    r.onresult = (e) => {
      let cur = '';
      for (let i = e.resultIndex; i < e.results.length; ++i) cur += e.results[i][0].transcript;
      setVoiceTranscript(cur); setInput(cur);
      if (e.results[e.results.length - 1].isFinal) {
        setIsListening(false); sendMessage(cur); setInput(''); setVoiceTranscript('');
      }
    };
    r.onerror = () => setIsListening(false);
    r.onend = () => setIsListening(false);
    r.start();
  }, [isListening, setInput, sendMessage]);

  const CAP_CARDS = [
    { icon: BookOpen, color: '#3b82f6', title: 'Browse Courses', desc: 'Explore 120+ premium courses', query: 'What courses do you offer?' },
    { icon: GraduationCap, color: '#10b981', title: 'Certificates', desc: 'Get verified credentials', query: 'Do I get a certificate?' },
    { icon: Code2, color: '#a855f7', title: 'Programming', desc: 'JavaScript, Python & more', query: 'What programming courses are available?' },
    { icon: Shield, color: '#f97316', title: 'Cybersecurity', desc: 'Ethical hacking & defense', query: 'Tell me about cybersecurity courses' },
    { icon: Globe, color: '#06b6d4', title: 'Pricing Plans', desc: 'Free & Pro options', query: 'What are the pricing plans?' },
    { icon: Lightbulb, color: '#fbbf24', title: 'Getting Started', desc: 'Begin your journey', query: 'How do I start learning?' },
  ];

  const showCapCards = messages.length <= 1;

  return (
    <div className="ai-page">
      <Navbar user={user} onLogout={onLogout} />

      {/* ── Background ── */}
      <div className="ai-bg" aria-hidden="true">
        <div className="ai-bg-orb ai-orb-1" />
        <div className="ai-bg-orb ai-orb-2" />
        <div className="ai-bg-orb ai-orb-3" />
        <div className="ai-bg-grid" />
        {/* Stars */}
        {STARS.map(s => (
          <div key={s.id} className="ai-bg-star" style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.dur }} />
        ))}
      </div>

      <div className="ai-layout">
        {/* ── Sidebar ── */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              className="ai-sidebar"
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            >
              {/* Sidebar header */}
              <div className="ai-sb-header">
                <div className="ai-sb-logo">
                  <div className="ai-sb-logo-icon">
                    <Brain size={20} color="#fff" />
                    <div className="ai-sb-logo-ring" />
                  </div>
                  <div>
                    <div className="ai-sb-title">Lexi AI</div>
                    <div className="ai-sb-sub">Neural Assistant</div>
                  </div>
                </div>
                <button className="ai-sb-close" onClick={() => setSidebarOpen(false)} data-no-gradient aria-label="Close sidebar"><X size={16} /></button>
              </div>

              {/* Status card */}
              <div className="ai-sb-status">
                <div className="ai-sb-status-dot" />
                <div>
                  <div className="ai-sb-status-label">System Status</div>
                  <div className="ai-sb-status-value">All Systems Online</div>
                </div>
                <Activity size={14} color="#10b981" className="ai-sb-status-icon" />
              </div>

              {/* Capabilities */}
              <div className="ai-sb-section-label">AI Capabilities</div>
              <div className="ai-sb-caps">
                {[
                  { icon: MessageSquare, label: 'Text Chat', desc: 'Type your questions' },
                  { icon: Mic, label: 'Voice Input', desc: 'Speak naturally' },
                  { icon: Volume2, label: 'Voice Output', desc: 'Hear responses' },
                  { icon: Zap, label: 'Instant Answers', desc: 'Real-time responses' },
                  { icon: Brain, label: 'AI-Powered', desc: 'Smart knowledge base' },
                  { icon: Star, label: 'Multi-Language', desc: 'English & Somali' },
                ].map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="ai-sb-cap-item">
                    <Icon size={13} color="#60a5fa" />
                    <div>
                      <div className="ai-sb-cap-label">{label}</div>
                      <div className="ai-sb-cap-desc">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick links */}
              <div className="ai-sb-section-label" style={{ marginTop: 20 }}>Quick Navigate</div>
              <nav className="ai-sb-nav">
                {[
                  { label: 'Home', path: '/' },
                  { label: 'Courses', path: '/courses' },
                  { label: 'Learning Paths', path: '/learning-paths' },
                  { label: 'Instructors', path: '/instructors' },
                  { label: 'Blog', path: '/blog' },
                  { label: 'Contact', path: '/contact' },
                ].map(({ label, path }) => (
                  <Link key={label} to={path} className="ai-sb-nav-link">
                    <ChevronRight size={12} />
                    {label}
                  </Link>
                ))}
              </nav>

              {/* Clear chat */}
              <button className="ai-sb-clear" onClick={clearChat} data-no-gradient>
                <RotateCcw size={13} /> Clear Conversation
              </button>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Main chat area ── */}
        <div className="ai-main">
          {/* Chat header */}
          <div className="ai-chat-header">
            <div className="ai-chat-header-left">
              {!sidebarOpen && (
                <button className="ai-sidebar-toggle" onClick={() => setSidebarOpen(true)} data-no-gradient aria-label="Open sidebar">
                  <Brain size={18} />
                </button>
              )}
              <div className="ai-chat-title">
                <Sparkles size={13} color="#fbbf24" />
                <span>Chat with <strong>Lexi AI</strong></span>
                <span className="ai-badge-live">
                  <span className="ai-badge-dot" />
                  Live
                </span>
              </div>
            </div>
            <div className="ai-chat-header-actions">
              <button className="ai-action-btn" onClick={() => setIsMuted(m => !m)} title={isMuted ? 'Unmute' : 'Mute'} data-no-gradient>
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button className="ai-action-btn" onClick={clearChat} title="Clear chat" data-no-gradient>
                <RotateCcw size={15} />
              </button>
              <Link to="/" className="ai-action-btn" title="Go back">
                <ArrowLeft size={15} />
              </Link>
            </div>
          </div>

          {/* ── Messages ── */}
          <div className="ai-messages" role="log" aria-live="polite">
            {/* Bg stars */}
            <div className="ai-msg-stars" aria-hidden="true">
              {STARS.slice(0, 16).map(s => (
                <div key={s.id} className="ai-msg-star" style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.dur }} />
              ))}
            </div>

            {/* Hero when empty */}
            <AnimatePresence>
              {showCapCards && (
                <motion.div
                  className="ai-hero-section"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="ai-hero-badge">
                    <span className="ai-hero-badge-dot" />
                    Powered by Fullstack Academy Intelligence
                  </div>
                  <h1 className="ai-hero-title">
                    Hi! I'm <span className="ai-hero-gradient">Lexi AI</span> 👋
                  </h1>
                  <p className="ai-hero-sub">
                    Your intelligent assistant for courses, pricing, certificates, and everything Fullstack Academy. Ask me anything — via text or voice!
                  </p>

                  {/* Capability cards grid */}
                  <div className="ai-caps-grid">
                    {CAP_CARDS.map(card => (
                      <CapCard key={card.title} {...card} onClick={() => handleChipClick(card.query)} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message list */}
            {messages.map((msg, idx) => (
              <MessageBubble key={msg.id} msg={msg} idx={idx} />
            ))}

            <AnimatePresence>
              {isTyping && <TypingIndicator />}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* ── Voice transcript bar ── */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                className="ai-voice-bar"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <VoiceWaveBar />
                <span className="ai-voice-text">{voiceTranscript || 'Listening…'}</span>
                <button className="ai-voice-stop" onClick={startVoiceInput} data-no-gradient>
                  <X size={13} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Suggestion chips ── */}
          {messages.length > 1 && (
            <div className="ai-chips-bar">
              <div className="ai-chips-scroll">
                {chips.map(chip => (
                  <button key={chip.label} className="ai-chip" onClick={() => handleChipClick(chip.query)} disabled={isTyping} data-no-gradient>
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Input area ── */}
          <div className="ai-input-area">
            <div className={`ai-input-container ${isListening ? 'listening' : ''}`}>
              <textarea
                ref={inputRef}
                className="ai-textarea"
                placeholder={isListening ? '🎙️ Listening for your voice…' : 'Ask Lexi anything about Fullstack Academy…'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isTyping || isListening}
                maxLength={500}
                rows={1}
                aria-label="Message input"
              />

              <div className="ai-input-actions">
                <button
                  className={`ai-mic-btn ${isListening ? 'active' : ''}`}
                  onClick={startVoiceInput}
                  title={isListening ? 'Stop' : 'Voice input'}
                  data-no-gradient
                  aria-label={isListening ? 'Stop listening' : 'Start voice'}
                >
                  {isListening ? <MicOff size={18} color="#f43f5e" /> : <Mic size={18} />}
                </button>

                <motion.button
                  className="ai-send-btn"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isTyping}
                  whileTap={{ scale: 0.92 }}
                  aria-label="Send message"
                >
                  <Send size={17} color="#fff" />
                </motion.button>
              </div>
            </div>

            <div className="ai-input-footer">
              <Bot size={11} />
              <span>Lexi AI · Fullstack Academy · Press <kbd>Enter</kbd> to send, <kbd>Shift+Enter</kbd> for new line</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
