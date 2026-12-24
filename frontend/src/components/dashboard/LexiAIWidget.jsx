import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  X, Send, RotateCcw, Mic, MicOff, Brain, Sparkles,
  Volume2, VolumeX, ChevronRight, Copy, Check, Minimize2,
  Zap, BookOpen, BarChart2, Settings, MessageSquare
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { KNOWLEDGE_BASE, FALLBACK_RESPONSE } from '../ChatBot/chatData';

/* ── Knowledge matcher ── */
function matchAnswer(input) {
  const lower = input.toLowerCase().trim();
  for (const rule of KNOWLEDGE_BASE) {
    if (rule.keywords.some(kw => lower.includes(kw))) return rule.answer;
  }
  return FALLBACK_RESPONSE;
}

/* ── Role-aware context ── */
function getRoleContext(role, path) {
  if (role === 'admin') {
    if (path.includes('users')) return 'I can help you manage users, roles, and permissions.';
    if (path.includes('analytics')) return 'I can analyze platform metrics and generate insights.';
    if (path.includes('tickets')) return 'I can help you prioritize and resolve support tickets.';
    return "Hello Admin! I'm your AI assistant. Ask me about platform management.";
  }
  if (role === 'instructor') {
    if (path.includes('courses')) return 'Need help structuring your course content or curriculum?';
    if (path.includes('students')) return 'I can help you analyze student performance and engagement.';
    if (path.includes('earnings')) return 'Want insights on your revenue and top-performing courses?';
    return "Hello Instructor! I can help with course creation, student analytics, and more.";
  }
  // student
  if (path.includes('analytics')) return 'Your stats look great! Want me to suggest areas to improve?';
  if (path.includes('billing')) return 'Questions about your plan or payments? I can help!';
  if (path.includes('my-courses')) return 'Need help picking your next lesson or course?';
  return "Hi! I'm Lexi, your AI learning companion. How can I help you today?";
}

/* ── Role-aware quick chips ── */
function getRoleChips(role) {
  if (role === 'admin') return [
    { label: '👥 Manage Users', q: 'How do I manage users?' },
    { label: '📊 Platform Stats', q: 'Show me platform analytics' },
    { label: '🎫 Tickets', q: 'How do I handle support tickets?' },
    { label: '⚙️ Settings', q: 'What system settings are available?' },
  ];
  if (role === 'instructor') return [
    { label: '📚 Create Course', q: 'How do I create a course?' },
    { label: '💰 Earnings', q: 'How do instructors earn?' },
    { label: '👨‍🎓 My Students', q: 'How can I track student progress?' },
    { label: '🎙️ Live Session', q: 'How do I start a live session?' },
  ];
  return [
    { label: '📚 My Courses', q: 'What courses do you offer?' },
    { label: '🎓 Certificates', q: 'Do I get a certificate?' },
    { label: '📊 My Progress', q: 'How do I track my progress?' },
    { label: '💰 Pricing', q: 'What are the pricing plans?' },
  ];
}

/* ── Format bold & links ── */
function FormatText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return <strong key={i} style={{ color: '#93c5fd', fontWeight: 700 }}>{p.slice(2,-2)}</strong>;
        }
        return p.split(/(\[[^\]]+\]\([^)]+\))/g).map((lp, j) => {
          const m = lp.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (m) return <Link key={`${i}-${j}`} to={m[2]} style={{ color: '#60a5fa', textDecoration: 'underline' }}>{m[1]}</Link>;
          return <span key={`${i}-${j}`}>{lp}</span>;
        });
      })}
    </>
  );
}

/* ── Typing dots ── */
const TypingDots = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '10px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderLeft: '2px solid #0563f3', borderRadius: '14px 14px 14px 3px' }}>
    {[0,1,2].map(i => (
      <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'linear-gradient(135deg,#0563f3,#7c3aed)', animation: 'lexi-dot 1.3s ease-in-out infinite', animationDelay: `${i*0.22}s` }} />
    ))}
    <style>{`@keyframes lexi-dot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}`}</style>
  </div>
);

/* ══════════════════════════════════════════ */
export default function LexiAIWidget() {
  const { user } = useAuth();
  const location = useLocation();
  const role = user?.role || 'student';

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [copied, setCopied] = useState(null);
  const [pulse, setPulse] = useState(true);

  const endRef = useRef(null);
  const inputRef = useRef(null);
  const recogRef = useRef(null);

  // Init greeting
  useEffect(() => {
    setMessages([{ id: 0, text: getRoleContext(role, location.pathname), isBot: true, ts: new Date() }]);
  }, [role, location.pathname]);

  // Pulse off after 5s
  useEffect(() => { const t = setTimeout(() => setPulse(false), 5000); return () => clearTimeout(t); }, []);

  // Scroll
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  // Focus
  useEffect(() => { if (isOpen) setTimeout(() => inputRef.current?.focus(), 300); }, [isOpen]);

  // TTS
  useEffect(() => {
    if (isMuted || !isOpen) return;
    const last = messages[messages.length - 1];
    if (!last?.isBot || last.id === 0) return;
    if (!window.speechSynthesis) return;
    const clean = last.text.replace(/\*\*/g,'').replace(/\[[^\]]+\]\([^)]+\)/g,'').slice(0,120);
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = 1.05;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }, [messages, isMuted, isOpen]);

  const sendMsg = useCallback((text) => {
    const t = (text || input).trim();
    if (!t) return;
    const id = Date.now();
    setMessages(p => [...p, { id, text: t, isBot: false, ts: new Date() }]);
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(p => [...p, { id: id+1, text: matchAnswer(t), isBot: true, ts: new Date() }]);
    }, 600 + Math.random()*500);
  }, [input]);

  const startVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (isListening) { recogRef.current?.stop(); setIsListening(false); return; }
    const r = new SR();
    recogRef.current = r;
    r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    r.onstart = () => setIsListening(true);
    r.onresult = e => {
      let cur = '';
      for (let i = e.resultIndex; i < e.results.length; i++) cur += e.results[i][0].transcript;
      setInput(cur);
      if (e.results[e.results.length-1].isFinal) { setIsListening(false); sendMsg(cur); setInput(''); }
    };
    r.onerror = () => setIsListening(false);
    r.onend = () => setIsListening(false);
    r.start();
  }, [isListening, sendMsg]);

  const chips = getRoleChips(role);

  /* ── Colors per role ── */
  const roleColor = role === 'admin' ? '#f43f5e' : role === 'instructor' ? '#f59e0b' : '#0563f3';
  const roleGrad  = role === 'admin'
    ? 'linear-gradient(135deg,#f43f5e,#7c3aed)'
    : role === 'instructor'
      ? 'linear-gradient(135deg,#f59e0b,#f43f5e)'
      : 'linear-gradient(135deg,#0563f3,#7c3aed)';

  return (
    <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 9999, fontFamily: "'Inter',sans-serif" }}>

      {/* ── Chat window ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.75, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.78, y: 16 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            style={{
              position: 'absolute', bottom: 82, right: 0,
              width: 360, height: 520,
              background: 'rgba(2,6,23,0.97)',
              backdropFilter: 'blur(28px)',
              border: `1px solid ${roleColor}30`,
              borderRadius: 22,
              boxShadow: `0 28px 80px rgba(0,0,0,0.7), 0 0 0 1px ${roleColor}18`,
              display: 'flex', flexDirection: 'column', overflow: 'hidden',
            }}
          >
            {/* Animated top border */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: roleGrad, backgroundSize: '200% 100%', animation: 'lexi-shift 3s linear infinite', borderRadius: '22px 22px 0 0', zIndex: 10 }} />
            <style>{`@keyframes lexi-shift{0%{background-position:0%}100%{background-position:200%}}`}</style>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'rgba(255,255,255,0.025)', borderBottom: '1px solid rgba(255,255,255,0.055)', flexShrink: 0, zIndex: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: roleGrad, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 20px ${roleColor}50`, position: 'relative', animation: 'lexi-glow 3s ease-in-out infinite' }}>
                  <Brain size={17} color="#fff" />
                  <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: `1.5px solid ${roleColor}55`, animation: 'lexi-spin 4s linear infinite' }} />
                  <div style={{ position: 'absolute', bottom: 1, right: 1, width: 9, height: 9, background: '#10b981', borderRadius: '50%', border: '2px solid #020617', boxShadow: '0 0 6px #10b981' }} />
                  <style>{`@keyframes lexi-spin{to{transform:rotate(360deg)}} @keyframes lexi-glow{0%,100%{box-shadow:0 0 18px ${roleColor}45}50%{box-shadow:0 0 32px ${roleColor}70}}`}</style>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', background: 'linear-gradient(135deg,#fff,#93c5fd,#c4b5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Sparkles size={11} color="#fbbf24" style={{ flexShrink: 0 }} /> Lexi AI
                    <span style={{ fontSize: '0.55rem', fontWeight: 700, border: `1px solid ${roleColor}40`, borderRadius: 4, padding: '0 4px', background: `${roleColor}12`, WebkitTextFillColor: roleColor }}>{role.charAt(0).toUpperCase()+role.slice(1)} Mode</span>
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 5px #10b981', display: 'inline-block' }} /> Neural Engine Active
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                {[
                  { icon: isMuted ? VolumeX : Volume2, action: () => setIsMuted(m=>!m), title: 'Toggle voice' },
                  { icon: RotateCcw, action: () => setMessages([{ id: 0, text: getRoleContext(role, location.pathname), isBot: true, ts: new Date() }]), title: 'Clear' },
                  { icon: Minimize2, action: () => setIsOpen(false), title: 'Close' },
                ].map(({ icon: Icon, action, title }, i) => (
                  <button key={i} onClick={action} title={title} data-no-gradient style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, boxShadow: 'none' }}>
                    <Icon size={13} />
                  </button>
                ))}
              </div>
            </div>

            {/* Capability pills */}
            <div style={{ display: 'flex', gap: 5, padding: '6px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
              {[{i: MessageSquare, l:'Text'},{i:Mic,l:'Voice'},{i:Zap,l:'Instant'},{i:Brain,l:'AI'}].map(({i:Icon,l}) => (
                <span key={l} style={{ display:'flex',alignItems:'center',gap:4,padding:'2px 9px',background:`${roleColor}10`,border:`1px solid ${roleColor}22`,borderRadius:999,fontSize:'0.62rem',fontWeight:600,color:roleColor,whiteSpace:'nowrap',flexShrink:0 }}>
                  <Icon size={9}/>{l}
                </span>
              ))}
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 12, scrollBehavior: 'smooth', minHeight: 0 }}>
              {messages.map((msg) => (
                <div key={msg.id} style={{ display: 'flex', gap: 8, flexDirection: msg.isBot ? 'row' : 'row-reverse', alignItems: 'flex-end' }}>
                  {msg.isBot && (
                    <div style={{ width: 26, height: 26, borderRadius: '50%', background: roleGrad, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 0 10px ${roleColor}35` }}>
                      <Brain size={12} color="#fff" />
                    </div>
                  )}
                  <div style={{ maxWidth: '80%' }}>
                    <div style={msg.isBot ? { padding: '10px 13px', background: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.07)', borderLeft: `2px solid ${roleColor}`, borderRadius: '14px 14px 14px 3px', fontSize: '0.83rem', lineHeight: 1.65, color: '#e2e8f0', wordWrap: 'break-word', whiteSpace: 'pre-wrap' } : { padding: '10px 13px', background: roleGrad, borderRadius: '14px 14px 3px 14px', fontSize: '0.83rem', lineHeight: 1.65, color: '#fff', wordWrap: 'break-word', whiteSpace: 'pre-wrap', boxShadow: `0 4px 18px ${roleColor}38` }}>
                      <FormatText text={msg.text} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                      <span style={{ fontSize: '0.58rem', color: '#64748b' }}>{msg.ts?.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                      {msg.isBot && (
                        <button data-no-gradient onClick={() => { navigator.clipboard.writeText(msg.text.replace(/\*\*/g,'')); setCopied(msg.id); setTimeout(()=>setCopied(null),1800); }} style={{ width: 18, height: 18, borderRadius: 5, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', padding: 0, boxShadow: 'none' }}>
                          {copied===msg.id ? <Check size={9} color="#10b981"/> : <Copy size={9}/>}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && <TypingDots />}
              <div ref={endRef} />
            </div>

            {/* Chips */}
            <div style={{ padding: '7px 12px', borderTop: '1px solid rgba(255,255,255,0.045)', flexShrink: 0 }}>
              <div style={{ fontSize: '0.6rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Quick Questions</div>
              <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 2, scrollbarWidth: 'none' }}>
                {chips.map(c => (
                  <button key={c.label} data-no-gradient onClick={() => sendMsg(c.q)} disabled={isTyping} style={{ flexShrink: 0, padding: '4px 10px', background: `${roleColor}09`, border: `1px solid ${roleColor}25`, borderRadius: 999, fontSize: '0.7rem', fontWeight: 600, color: roleColor, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: 'none', opacity: isTyping ? 0.45 : 1 }}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div style={{ padding: '11px 12px', borderTop: '1px solid rgba(255,255,255,0.055)', background: 'rgba(255,255,255,0.018)', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'rgba(255,255,255,0.048)', border: `1px solid ${isListening ? roleColor+'55' : 'rgba(255,255,255,0.09)'}`, borderRadius: 13, padding: '7px 7px 7px 12px', transition: 'border-color 0.2s, box-shadow 0.2s', boxShadow: isListening ? `0 0 0 3px ${roleColor}12` : 'none' }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } }}
                  placeholder={isListening ? 'Listening…' : 'Ask Lexi anything…'}
                  disabled={isTyping || isListening}
                  maxLength={300}
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: '0.83rem', color: '#f1f5f9', fontFamily: 'inherit' }}
                />
                <button data-no-gradient onClick={startVoice} style={{ width: 32, height: 32, borderRadius: 9, background: isListening ? `${roleColor}18` : 'rgba(255,255,255,0.03)', border: `1px solid ${isListening ? roleColor+'40':'rgba(255,255,255,0.07)'}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', padding:0, boxShadow:'none', flexShrink:0, animation: isListening ? 'lexi-mic 1.5s infinite':'' }}>
                  {isListening ? <MicOff size={14} color="#f43f5e"/> : <Mic size={14} color="rgba(255,255,255,0.5)"/>}
                  <style>{`@keyframes lexi-mic{0%{box-shadow:0 0 0 0 rgba(244,63,94,.5)}70%{box-shadow:0 0 0 8px rgba(244,63,94,0)}100%{box-shadow:0 0 0 0 rgba(244,63,94,0)}}`}</style>
                </button>
                <button onClick={() => sendMsg()} disabled={!input.trim()||isTyping} style={{ width: 34, height: 34, borderRadius: 10, background: roleGrad, border: 'none', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', padding:0, boxShadow:`0 4px 12px ${roleColor}40`, flexShrink:0, opacity: (!input.trim()||isTyping)?0.38:1 }}>
                  <Send size={14} color="#fff"/>
                </button>
              </div>
              <div style={{ textAlign:'center', fontSize:'0.6rem', color:'rgba(100,116,139,0.5)', marginTop:6, display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
                <Brain size={9}/> Lexi AI · {role.charAt(0).toUpperCase()+role.slice(1)} Dashboard
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Trigger button ── */}
      <motion.button
        onClick={() => setIsOpen(o=>!o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.88 }}
        style={{ width: 58, height: 58, borderRadius: '50%', background: roleGrad, border: 'none', cursor: 'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', boxShadow:`0 8px 30px ${roleColor}55`, position:'relative', animation:'lexi-float 3.5s ease-in-out infinite' }}
      >
        <style>{`@keyframes lexi-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`}</style>
        {/* Orbital rings */}
        {[{i:-8,d:2.8,c:`${roleColor}70`},{i:-16,d:4.5,c:`${roleColor}40`,rev:true},{i:-24,d:7,c:`${roleColor}20`}].map((r,i)=>(
          <span key={i} style={{ position:'absolute', inset:r.i, borderRadius:'50%', border:`1.5px solid ${r.c}`, animation:`lexi-spin ${r.d}s linear infinite${r.rev?' reverse':''}`, pointerEvents:'none' }}/>
        ))}
        {/* Online dot */}
        <span style={{ position:'absolute', top:3, right:3, width:11, height:11, background:'#10b981', borderRadius:'50%', border:'2px solid #020617', boxShadow:'0 0 8px #10b981', zIndex:2 }}/>
        {/* Pulse on load */}
        {pulse && !isOpen && <span style={{ position:'absolute', inset:-6, borderRadius:'50%', border:`2px solid ${roleColor}70`, animation:'lexi-ping 2s ease-out 3', pointerEvents:'none' }}/>}
        <style>{`@keyframes lexi-ping{0%{transform:scale(1);opacity:.9}100%{transform:scale(2);opacity:0}}`}</style>
        <AnimatePresence mode="wait">
          {isOpen
            ? <motion.span key="x" initial={{rotate:-90,opacity:0,scale:.4}} animate={{rotate:0,opacity:1,scale:1}} exit={{rotate:90,opacity:0,scale:.4}} transition={{duration:.2}} style={{display:'flex'}}><X size={22} color="#fff"/></motion.span>
            : <motion.span key="b" initial={{rotate:90,opacity:0,scale:.4}} animate={{rotate:0,opacity:1,scale:1}} exit={{rotate:-90,opacity:0,scale:.4}} transition={{duration:.2}} style={{display:'flex'}}><Brain size={24} color="#fff"/></motion.span>
          }
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
