import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { messagesAPI } from '../../../../services/api';
import { useSocket } from '../../../../context/SocketContext';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import { MessageSquare, Search, Send, CheckCheck, Smile, Phone, Video, MoreVertical, ImageIcon, Wifi } from 'lucide-react';

const AVATAR_PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export default function Messages() {
    const [conversations, setConversations] = useState([]);
    const [activeId, setActiveId] = useState(null); // The other user's ID
    const [activeConvo, setActiveConvo] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [input, setInput] = useState('');
    const [search, setSearch] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Fetch left sidebar (all conversations)
    const fetchConversations = useCallback(async () => {
        try {
            const res = await messagesAPI.getConversations().catch(() => ({ data: { data: [] } }));
            let convos = res.data?.data || res.data || [];
            
            // Format colors and initials if not provided
            const formatted = convos.map((c, i) => {
                const color = AVATAR_PALETTE[i % AVATAR_PALETTE.length];
                const otherUser = c.otherUser || c.user || { fullName: 'Student ' + (i+1) };
                return {
                    id: otherUser._id || i, // User ID of the other person
                    name: otherUser.fullName || 'Unknown Student',
                    role: otherUser.role === 'student' ? 'Student' : 'User',
                    status: c.isOnline ? 'online' : 'offline',
                    unread: c.unreadCount || 0,
                    avatar: (otherUser.fullName || 'S').charAt(0).toUpperCase(),
                    color,
                    lastMessage: c.lastMessage || null,
                    updatedAt: c.updatedAt || new Date().toISOString()
                };
            });
            
            // Fallbacks removed to ensure full functionality based on real data

            setConversations(formatted);
            if (!activeId && formatted.length > 0) openConvo(formatted[0].id, formatted[0]);
            setLoading(false);
        } catch {
            toast.error("Failed to load messages");
            setLoading(false);
        }
    }, [activeId]);

    useEffect(() => { fetchConversations(); }, [fetchConversations]);
    
    // Join socket room on active conversation change
    const { socket } = useSocket();
    useEffect(() => {
        if (!socket || !activeConvo) return;
        const chatId = activeConvo.chatId || activeId;
        socket.emit('join_chat', chatId);
    }, [socket, activeId, activeConvo]);

    // Real-time listener
    useEffect(() => {
        if (!socket) return;
        
        const handleNewMsg = (msg) => {
            const senderId = msg.sender?._id || msg.sender;
            
            if (senderId === activeId || msg.chatId === (activeConvo?.chatId)) {
                setMessages(prev => {
                    if (prev.some(m => m._id === msg._id)) return prev;
                    return [...prev, { ...msg, senderStr: 'them' }];
                });
                if (activeId) {
                    messagesAPI.markAsRead(activeId).catch(() => null);
                }
            } else {
                setConversations(prev => prev.map(c => 
                    c.id === senderId ? { ...c, unread: (c.unread || 0) + 1, lastMessage: { text: msg.content || msg.text, sender: 'them' } } : c
                ));
            }
            
            fetchConversations();
        };

        socket.on('new_message', handleNewMsg);
        return () => socket.off('new_message', handleNewMsg);
    }, [socket, activeId, activeConvo, fetchConversations]);

    // Fetch conversation details + messages
    const fetchMessages = async (userId) => {
        try {
            // Using API
            const res = await messagesAPI.getMessages(userId).catch(() => ({ data: { data: [] } }));
            let msgs = res.data?.data || res.data || [];
            
            // Fallback removed
            // Sort old to new
            const sorted = msgs.sort((a,b) => new Date(a.createdAt || a.date) - new Date(b.createdAt || b.date));
            setMessages(sorted);
        } catch {
            // fallback handled
        }
    };

    const openConvo = (id, convoObj = null) => {
        setActiveId(id);
        const focusConvo = convoObj || conversations.find(c => c.id === id);
        setActiveConvo(focusConvo);
        
        // Optimistically clear unread
        setConversations(prev => prev.map(c => c.id === id ? { ...c, unread: 0 } : c));
        
        // Mark read in DB
        messagesAPI.markAsRead(id).catch(()=>null);
        
        fetchMessages(id);
        setTimeout(() => inputRef.current?.focus(), 100);
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length, isTyping]);

    const handleSend = async (e) => {
        e?.preventDefault();
        const text = input.trim();
        if (!text || !activeId) return;

        setInput('');
        
        // Optimistic UI Append
        const newMsg = {
            _id: Date.now(),
            senderStr: 'me',
            text: text,
            createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, newMsg]);

        try {
            await messagesAPI.sendMessage({ receiverId: activeId, content: text });
            // Background update
            fetchConversations();
        } catch (err) {
            toast.error("Failed to send message");
            setMessages(prev => prev.filter(m => m._id !== newMsg._id)); // Revert
        }
    };

    const filteredConvos = conversations.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.role.toLowerCase().includes(search.toLowerCase())
    );
    const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);

    const formatTime = (isoString) => {
        if (!isoString) return '';
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <DashboardLayout title="Messages">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(99,102,241,0.13) 0%, rgba(139,92,246,0.08) 60%, rgba(6,182,212,0.05) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '36px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(99,102,241,0.18)', borderColor: 'rgba(99,102,241,0.35)', color: '#818cf8' }}>
                                <MessageSquare size={12} />
                                <span>Community</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Direct <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Messages</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Connect directly with your <strong>students</strong> to answer questions and provide support.
                            </p>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Messaging Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Total Chats', value: conversations.length, icon: <MessageSquare size={20} />, color: '#818cf8' },
                                    { label: 'Unread', value: totalUnread, icon: <CheckCheck size={20} />, color: totalUnread > 0 ? '#f43f5e' : '#10b981' },
                                    { label: 'Online Now', value: conversations.filter(c => c.status === 'online').length, icon: <Wifi size={20} />, color: '#10b981' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{loading && conversations.length === 0 ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>INBOX STATUS</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: totalUnread > 0 ? '#f43f5e' : '#10b981' }}>
                                        {totalUnread > 0 ? `${totalUnread} unread` : 'All read ✓'}
                                    </span>
                                </div>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {conversations.slice(0, 6).map((c, i) => (
                                        <div key={i} style={{ width: 32, height: 32, borderRadius: '50%', background: `${c.color}22`, border: `2px solid ${c.color}44`, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 900, position: 'relative' }}>
                                            {c.avatar}
                                            {c.unread > 0 && <div style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: '50%', background: '#f43f5e', border: '1.5px solid rgba(6,10,40,0.92)' }} />}
                                        </div>
                                    ))}
                                    {conversations.length > 6 && <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800 }}>+{conversations.length - 6}</div>}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
                    style={{ height: 'calc(100vh - 340px)', minHeight: 500, display: 'flex', borderRadius: 28, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 40px 100px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)', background: 'rgba(6,10,30,0.7)', backdropFilter: 'blur(40px)' }}>

                    {/* ════ SIDEBAR ════ */}
                <div style={{ width: 320, borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', flexShrink: 0, background: 'rgba(4,8,24,0.5)' }}>
                    <div style={{ padding: '22px 20px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
                                    <MessageSquare size={17} />
                                </div>
                                <span style={{ fontWeight: 900, color: '#fff', fontSize: '1.05rem' }}>Messages</span>
                            </div>
                            {totalUnread > 0 && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ background: 'linear-gradient(135deg,#f43f5e,#e11d48)', color: '#fff', fontWeight: 900, fontSize: '0.7rem', padding: '3px 9px', borderRadius: 10 }}>{totalUnread}</motion.div>
                            )}
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Search size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', zIndex: 1 }} />
                            <ValidatedInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Search connections..." style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 13, padding: '9px 12px 9px 34px', color: '#fff', fontSize: '0.82rem', outline: 'none' }} 
                                validationType="name" />
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto' }} className="custom-scrollbar">
                        {loading && conversations.length === 0 ? <div style={{ padding: 20, color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>Syncing chats... <Wifi size={14} className="spin-slow" /></div> : null}
                        
                        <AnimatePresence>
                            {filteredConvos.map((c) => {
                                const isActive = c.id === activeId;
                                return (
                                    <motion.div key={c.id} onClick={() => openConvo(c.id, c)} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                                        style={{ padding: '13px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid rgba(255,255,255,0.03)', background: isActive ? 'rgba(99,102,241,0.08)' : 'transparent', borderLeft: isActive ? `3px solid ${c.color}` : '3px solid transparent' }}>
                                        <div style={{ position: 'relative', flexShrink: 0 }}>
                                            <div style={{ width: 46, height: 46, borderRadius: '50%', background: `${c.color}22`, border: `2px solid ${c.color}50`, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{c.avatar}</div>
                                            <div style={{ position: 'absolute', bottom: 1, right: 1, width: 11, height: 11, borderRadius: '50%', background: c.status === 'online' ? '#10b981' : '#475569', border: '2px solid rgba(4,8,24,0.95)' }} />
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                                                <span style={{ fontWeight: c.unread > 0 ? 900 : 700, color: '#fff', fontSize: '0.9rem' }}>{c.name}</span>
                                                <span style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.28)', fontWeight: 700 }}>{formatTime(c.updatedAt)}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                                <div style={{ fontSize: '0.76rem', color: c.unread > 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.28)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 145 }}>
                                                    {c.lastMessage?.sender === 'me' && <CheckCheck size={10} style={{ display: 'inline', marginRight: 3, color: '#818cf8', verticalAlign: 'middle' }} />}
                                                    {c.lastMessage?.text || 'No messages yet'}
                                                </div>
                                                {c.unread > 0 && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ background: c.color, color: '#fff', fontWeight: 900, fontSize: '0.65rem', padding: '2px 6px', borderRadius: 8 }}>{c.unread}</motion.div>}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                </div>

                {/* ════ CHAT AREA ════ */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: 'rgba(6,10,28,0.4)' }}>
                    
                    {activeConvo ? (
                        <>
                            <div style={{ padding: '16px 26px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(4,8,24,0.6)', backdropFilter: 'blur(20px)', flexShrink: 0 }}>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ width: 46, height: 46, borderRadius: '50%', background: `${activeConvo.color}22`, border: `2px solid ${activeConvo.color}50`, color: activeConvo.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{activeConvo.avatar}</div>
                                    <div style={{ position: 'absolute', bottom: 1, right: 1, width: 11, height: 11, borderRadius: '50%', background: activeConvo.status === 'online' ? '#10b981' : '#475569', border: '2px solid rgba(4,8,24,0.95)' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 900, color: '#fff', fontSize: '1rem', marginBottom: 2 }}>{activeConvo.name}</div>
                                    <div style={{ fontSize: '0.73rem', color: activeConvo.status === 'online' ? '#10b981' : 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{activeConvo.status === 'online' ? '● Active now' : '○ Offline'}</div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {[<Phone key={1} size={16} />, <Video key={2} size={16} />, <MoreVertical key={3} size={16} />].map((icon, j) => (
                                        <button key={j} style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                            {icon}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ flex: 1, overflowY: 'auto', padding: '28px 28px 20px', display: 'flex', flexDirection: 'column', gap: 6 }} className="custom-scrollbar">
                                <AnimatePresence initial={false}>
                                    {messages.map((msg, i) => {
                                        // "senderStr" can be "me" or "them". Or use msg.sender._id vs auth.user._id
                                        const isMe = msg.senderStr === 'me' || (msg.sender?._id && msg.sender._id !== activeId);
                                        const isPrev = i > 0 && messages[i - 1].senderStr === msg.senderStr;
                                        return (
                                            <motion.div key={msg._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                                style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 10, marginTop: isPrev ? 2 : 12 }}>
                                                {!isMe && (
                                                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: `${activeConvo.color}22`, border: `1.5px solid ${activeConvo.color}50`, color: activeConvo.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 900, flexShrink: 0, opacity: isPrev ? 0 : 1 }}>{activeConvo.avatar}</div>
                                                )}
                                                <div style={{ maxWidth: '65%', display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', gap: 3 }}>
                                                    <div style={{ padding: '10px 16px', borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px', background: isMe ? `linear-gradient(135deg, ${activeConvo.color}, ${activeConvo.color}cc)` : 'rgba(255,255,255,0.07)', color: '#fff', fontSize: '0.88rem', fontWeight: 500, lineHeight: 1.55, border: isMe ? 'none' : '1px solid rgba(255,255,255,0.06)' }}>
                                                        {msg.text || msg.content}
                                                    </div>
                                                    <div style={{ fontSize: '0.63rem', color: 'rgba(255,255,255,0.22)', fontWeight: 700, display: 'flex', gap: 4 }}>
                                                        {formatTime(msg.createdAt)} {isMe && <CheckCheck size={10} style={{ color: '#818cf8' }} />}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                                <div ref={messagesEndRef} />
                            </div>

                            <div style={{ padding: '14px 24px 18px', borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(4,8,24,0.7)' }}>
                                <form onSubmit={handleSend} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                    <button type="button" style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.35)' }}><ImageIcon size={17} style={{ margin: 'auto' }} /></button>
                                    <button type="button" style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.35)' }}><Smile size={17} style={{ margin: 'auto' }} /></button>
                                    <ValidatedInput ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder={`Message ${activeConvo?.name}...`}
                                        style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 18, padding: '12px 20px', color: '#fff', fontSize: '0.9rem', outline: 'none' }} 
                                        validationType="name" />
                                    <button type="submit" disabled={!input.trim()}
                                        style={{ width: 44, height: 44, borderRadius: '50%', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() ? 'pointer' : 'not-allowed', background: input.trim() ? `linear-gradient(135deg,${activeConvo.color},${activeConvo.color}bb)` : 'rgba(255,255,255,0.06)' }}>
                                        <Send size={18} />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                            <MessageSquare size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                            <h3>No conversation selected</h3>
                        </div>
                    )}
                </div>
            </motion.div>
            </motion.div>
        </DashboardLayout>
    );
}
