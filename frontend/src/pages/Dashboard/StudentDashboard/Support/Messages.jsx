import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { messagesAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import { useSocket } from '../../../../context/SocketContext';
import { MessageSquare, Send, Search, Check, CheckCheck, User, Paperclip, MoreVertical, Phone, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const ChatBubble = ({ msg, isMe }) => (
    <motion.div initial={{ opacity: 0, x: isMe ? 20 : -20, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ type: "spring", damping: 20 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', marginBottom: 20 }}>
        <div style={{
            maxWidth: '75%',
            padding: '16px 20px',
            borderRadius: isMe ? '24px 24px 4px 24px' : '24px 24px 24px 4px',
            background: isMe ? 'linear-gradient(135deg, #0563f3, #7c3aed)' : 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(10px)',
            border: isMe ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255,255,255,0.06)',
            color: '#fff',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            boxShadow: isMe ? '0 10px 24px rgba(5,99,243,0.2)' : 'none'
        }}>
            {msg.content}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            {isMe && (
                msg.isRead ? <CheckCheck size={14} style={{ color: '#60a5fa' }} /> : <Check size={14} />
            )}
        </div>
    </motion.div>
);

export default function Messages() {
    const { user } = useAuth();
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [loadingChats, setLoadingChats] = useState(true);
    const [search, setSearch] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const endRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        messagesAPI.getConversations().then(res => {
            setChats(res.data.data || res.data || []);
            if ((res.data.data || res.data)?.length > 0) setActiveChat((res.data.data || res.data)[0]);
        }).catch(() => {}).finally(() => setLoadingChats(false));
    }, []);

    useEffect(() => {
        if (!activeChat?._id) return;
        messagesAPI.getMessages(activeChat._id).then(res => {
            setMessages(res.data.data || res.data || []);
        });
    }, [activeChat]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Join socket room on active chat change
    const { socket } = useSocket();
    useEffect(() => {
        if (!activeChat || !socket) return;
        const currentChatId = activeChat.chatId || activeChat._id;
        socket.emit('join_chat', currentChatId);
    }, [activeChat, socket]);

    // Real-time listener for messages & receipts
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (msg) => {
            const currentChatId = activeChat?.chatId || activeChat?._id;
            if (msg.chatId === currentChatId) {
                setMessages(prev => {
                    // Prevent duplicate if added optimistically
                    if (prev.some(m => m._id === msg._id)) return prev;
                    return [...prev, msg];
                });
                if (currentChatId) {
                    messagesAPI.markAsRead(currentChatId).catch(() => null);
                }
            } else {
                setChats(prev => prev.map(c => {
                    if ((c.chatId || c._id) === msg.chatId) {
                        return { ...c, lastMessage: msg, unreadCount: (c.unreadCount || 0) + 1 };
                    }
                    return c;
                }));
            }
        };

        const handleReadReceipt = (data) => {
            const currentChatId = activeChat?.chatId || activeChat?._id;
            if (data.chatId === currentChatId) {
                setMessages(prev => prev.map(m => ({ ...m, isRead: true })));
            }
        };

        const handleTyping = ({ userId }) => {
            const currentOtherId = activeChat?.otherUser?._id;
            if (userId !== user?._id && userId === currentOtherId) {
                setIsTyping(true);
            }
        };

        const handleStopTyping = ({ userId }) => {
            const currentOtherId = activeChat?.otherUser?._id;
            if (userId !== user?._id && userId === currentOtherId) {
                setIsTyping(false);
            }
        };

        socket.on('new_message', handleNewMessage);
        socket.on('messages_read', handleReadReceipt);
        socket.on('user_typing', handleTyping);
        socket.on('user_stopped_typing', handleStopTyping);

        return () => {
            socket.off('new_message', handleNewMessage);
            socket.off('messages_read', handleReadReceipt);
            socket.off('user_typing', handleTyping);
            socket.off('user_stopped_typing', handleStopTyping);
        };
    }, [socket, activeChat, user]);

    const handleTextChange = (e) => {
        setText(e.target.value);
        if (!socket || !activeChat) return;
        const chatId = activeChat.chatId || activeChat._id;
        socket.emit('typing_start', { chatId, userId: user?._id, name: user?.fullName });
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit('typing_stop', { chatId, userId: user?._id });
        }, 1500);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!text.trim() || !activeChat) return;

        if (socket) {
            const chatId = activeChat.chatId || activeChat._id;
            socket.emit('typing_stop', { chatId, userId: user?._id });
        }

        const receiverId = activeChat.otherUser?._id || activeChat.participants?.find(p => p._id !== user._id)?._id;
        const tempMsg = { _id: Date.now().toString(), sender: { _id: user?._id }, content: text, createdAt: new Date() };
        setMessages(prev => [...prev, tempMsg]);
        const val = text;
        setText('');

        try {
            await messagesAPI.sendMessage({ receiverId, content: val });
        } catch { toast.error('Failed to send message'); }
    };

    const filteredChats = chats.filter(c => {
        const otherUser = c.participants?.find(p => p._id !== user?._id) || {};
        return (otherUser.fullName || '').toLowerCase().includes(search.toLowerCase());
    });

    if (loadingChats) return <DashboardLayout title="Messages"><div className="premium-spinner-container"><div className="premium-spinner" /></div></DashboardLayout>;

    const activeUser = activeChat?.participants?.find(p => p._id !== user?._id) || {};
    const totalChats = chats.length;
    const unreadChats = chats.filter(c => c.unreadCount > 0).length;

    return (
        <DashboardLayout title="Messages" fullHeight>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', gap: 0, overflow: 'hidden' }}>
            {/* ══ ULTRA-PREMIUM HERO BANNER — MESSAGES ══ */}
            <motion.div
                initial={{ opacity:0, y:-24 }} animate={{ opacity:1, y:0 }}
                transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                style={{ borderRadius:32, padding:'22px 32px', marginBottom:20, flexShrink:0,
                    background:'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(16,185,129,0.10) 55%, rgba(139,92,246,0.07) 100%)',
                    border:'1px solid rgba(5,99,243,0.18)', position:'relative', overflow:'hidden',
                    display:'flex', justifyContent:'space-between', alignItems:'center',
                    flexWrap:'nowrap', gap:32,
                    boxShadow:'0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)' }}
            >
                <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
                    style={{ position:'absolute', top:-90, right:-90, width:400, height:400, background:'radial-gradient(circle, rgba(5,99,243,0.22) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                <motion.div animate={{ scale:[1,1.18,1], x:[0,-20,0] }} transition={{ duration:12, repeat:Infinity, ease:'easeInOut', delay:3 }}
                    style={{ position:'absolute', bottom:-70, left:-70, width:320, height:320, background:'radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'52px 52px', pointerEvents:'none' }} />

                <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                    <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                        style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                        <div style={{ position:'relative' }}>
                            <motion.div animate={{ rotate:[0,360] }} transition={{ duration:10, repeat:Infinity, ease:'linear' }}
                                style={{ position:'absolute', inset:-3, borderRadius:20, background:'conic-gradient(from 0deg, #0563f3, #10b981, #0563f3)', opacity:0.5 }} />
                            <div style={{ width:46, height:46, borderRadius:14, position:'relative', zIndex:1, background:'#0a0f1d', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(5,99,243,0.35)' }}>
                                <MessageSquare size={22} color="#60a5fa" />
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>Real-Time</div>
                            <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Secure messaging center</div>
                        </div>
                    </motion.div>
                    <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                        style={{ fontSize:'1.7rem', fontWeight:900, color:'#fff', margin:'0 0 8px', letterSpacing:'-1.5px', lineHeight:1.1 }}>
                        My Messages
                    </motion.h1>
                    <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                        style={{ color:'rgba(255,255,255,0.45)', margin:0, fontSize:'0.88rem', lineHeight:1.7, maxWidth:460 }}>
                        {totalChats === 0 ? 'No conversations yet. Connect with your instructors.' : `${totalChats} conversation${totalChats !== 1 ? 's' : ''}${unreadChats > 0 ? ` · ${unreadChats} unread` : ' · all read'}`}
                    </motion.p>
                </div>

                <motion.div initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.3, type:'spring', bounce:0.3 }}
                    className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                    style={{ display:'flex', alignItems:'center', gap:16, position:'relative', zIndex:2, padding: '16px 20px', background: 'rgba(2,6,23,0.4)', borderRadius: '22px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                        <div style={{ width:8, height:8, borderRadius:'50%', background:'#10b981', boxShadow:'0 0 12px #10b981', animation:'pulse 2s infinite' }} />
                        <div style={{ fontSize:'0.65rem', fontWeight:900, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'1px' }}>Status</div>
                        <div style={{ fontSize:'0.9rem', fontWeight:900, color:'#fff' }}>Online</div>
                    </div>
                    <div style={{ width:1, height:40, background:'rgba(255,255,255,0.08)' }} />
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                        <div style={{ fontSize:'1.4rem', fontWeight:900, color:'#60a5fa', lineHeight:1 }}>{totalChats}</div>
                        <div style={{ fontSize:'0.65rem', fontWeight:800, color:'rgba(255,255,255,0.4)', textTransform:'uppercase' }}>Chats</div>
                    </div>
                    {unreadChats > 0 && <>
                        <div style={{ width:1, height:40, background:'rgba(255,255,255,0.08)' }} />
                        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                            <div style={{ fontSize:'1.4rem', fontWeight:900, color:'#f43f5e', lineHeight:1 }}>{unreadChats}</div>
                            <div style={{ fontSize:'0.65rem', fontWeight:800, color:'rgba(255,255,255,0.4)', textTransform:'uppercase' }}>Unread</div>
                        </div>
                    </>}
                </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 0.1 }}
                style={{ flex: 1, background: 'linear-gradient(135deg, rgba(8,16,48,0.4), rgba(5,99,243,0.05))', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)', display: 'grid', gridTemplateColumns: '320px 1fr', overflow: 'hidden', backdropFilter: 'blur(30px)', minHeight: 0 }}>

                {/* Sidebar */}
                <div style={{ borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ padding: '32px 24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', letterSpacing: '-1px' }}>Messages</h2>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <motion.button 
                                    whileHover={{ scale: 1.1, background: 'rgba(5,99,243,0.2)' }} 
                                    whileTap={{ scale: 0.9 }} 
                                    title="Start New Chat" 
                                    onClick={() => toast('Select a student from the directory to start chatting.', { icon: '📝' })}
                                    style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(5,99,243,0.1)', color: '#60a5fa', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                </motion.button>
                                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <MessageSquare size={18} />
                                </div>
                            </div>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                                <ValidatedInput 
                                    value={search} 
                                    onChange={e => setSearch(e.target.value)} 
                                    placeholder="Find a chat..." 
                                    validationType="name"
                                    className="dash-input premium-focus" 
                                    style={{ paddingLeft: 42, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, height: 42, fontSize: '0.9rem' }} 
                                />
                        </div>
                    </div>
                    
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px' }} className="custom-scrollbar">
                        {filteredChats.length === 0 ? (
                            <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.2)' }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>No conversations found.</div>
                            </div>
                        ) : (
                            filteredChats.map((chat, i) => {
                                const other = chat.participants?.find(p => p._id !== user?._id) || {};
                                const isActive = activeChat?._id === chat._id;
                                const isOnline = i % 2 === 0; // Mock online status
                                
                                return (
                                    <motion.div key={chat._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                                        onClick={() => setActiveChat(chat)}
                                        style={{ 
                                            padding: '16px 16px', 
                                            borderRadius: 20,
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: 16, 
                                            cursor: 'pointer', 
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                                            background: isActive ? 'rgba(5,99,243,0.15)' : 'transparent',
                                            border: isActive ? '1px solid rgba(5,99,243,0.3)' : '1px solid transparent',
                                            marginBottom: 6,
                                            boxShadow: isActive ? '0 10px 25px rgba(0,0,0,0.2)' : 'none'
                                        }}
                                        whileHover={{ background: isActive ? 'rgba(5,99,243,0.2)' : 'rgba(255,255,255,0.03)' }}>
                                        
                                        <div style={{ position: 'relative' }}>
                                            <div style={{ width: 52, height: 52, borderRadius: 18, background: 'linear-gradient(135deg, #0563f3, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '1.2rem', boxShadow: '0 8px 20px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                {other.avatar ? <img src={other.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: 18, objectFit: 'cover' }} /> : (other.fullName?.[0] || 'U')}
                                            </div>
                                            {isOnline && <div style={{ position: 'absolute', bottom: -2, right: -2, width: 14, height: 14, background: '#10b981', borderRadius: '50%', border: '3px solid #081028', boxShadow: '0 0 10px #10b981' }} />}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.3px' }}>{other.fullName || 'Unknown User'}</div>
                                                <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>12:30</span>
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: isActive ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.35)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 500 }}>
                                                {chat.lastMessage?.content || 'Say hello!'}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                {!activeChat ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)' }}>
                        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                            <MessageSquare size={34} style={{ opacity: 0.5 }} />
                        </div>
                        <h3 style={{ margin: 0, fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>Select a conversation</h3>
                        <p style={{ margin: '8px 0 0', fontSize: '0.85rem' }}>Choose a chat from the left or start a new one.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'rgba(255,255,255,0.01)' }}>
                        
                        {/* Chat Topbar */}
                        <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(8,16,48,0.3)', backdropFilter: 'blur(20px)', position: 'relative', zIndex: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                <div style={{ width: 48, height: 48, borderRadius: 16, background: 'linear-gradient(135deg, #0563f3, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 16px rgba(0,0,0,0.3)' }}>
                                    {activeUser.avatar ? <img src={activeUser.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: 16, objectFit: 'cover' }} /> : (activeUser.fullName?.[0] || 'U')}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>{activeUser.fullName || 'Loading...'}</h3>
                                    <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} /> Active Now
                                    </span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <motion.button whileHover={{ scale: 1.1, background: 'rgba(5,99,243,0.1)' }} whileTap={{ scale: 0.9 }} className="table-action-btn" style={{ width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}><Phone size={18} color="rgba(255,255,255,0.6)"/></motion.button>
                                <motion.button whileHover={{ scale: 1.1, background: 'rgba(139,92,246,0.1)' }} whileTap={{ scale: 0.9 }} className="table-action-btn" style={{ width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}><Video size={18} color="rgba(255,255,255,0.6)"/></motion.button>
                                <motion.button whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }} whileTap={{ scale: 0.9 }} className="table-action-btn" style={{ width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}><MoreVertical size={18} color="rgba(255,255,255,0.6)"/></motion.button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div style={{ flex: 1, padding: '24px 30px', overflowY: 'auto' }} className="custom-scrollbar">
                            {messages.length === 0 ? (
                                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem' }}>
                                    Send a message to start the conversation!
                                </div>
                            ) : (
                                messages.map((m, i) => <ChatBubble key={m._id || i} msg={m} isMe={m.sender?._id === user?._id} />)
                            )}
                            {/* Typing indicator */}
                            {isTyping && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
                                    <div style={{ display: 'flex', gap: 4, padding: '10px 16px', background: 'rgba(255,255,255,0.05)', borderRadius: '16px 16px 16px 4px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                        {[0,1,2].map(i => (
                                            <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#60a5fa', animation: `bounce 1.2s ${i * 0.15}s infinite ease-in-out` }} />
                                        ))}
                                    </div>
                                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)' }}>typing...</span>
                                </div>
                            )}
                            <div ref={endRef} />
                        </div>

                        {/* Input Area */}
                        <div style={{ padding: '24px 32px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8,16,48,0.4)', backdropFilter: 'blur(20px)' }}>
                            <form onSubmit={handleSend} style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(0,0,0,0.3)', padding: '8px 8px 8px 24px', borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                                <motion.button whileHover={{ scale: 1.1, color: '#fff' }} type="button" className="no-gradient" style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', padding: 0, cursor: 'pointer', transition: 'all 0.3s' }}><Paperclip size={20} /></motion.button>
                                <ValidatedInput 
                                    value={text} 
                                    onChange={handleTextChange} 
                                    placeholder="Write something..." 
                                    validationType="name"
                                    style={{ flex: 1, background: 'transparent', border: 'none', color: '#fff', fontSize: '1rem', outline: 'none', fontWeight: 500 }} 
                                />
                                <motion.button whileHover={text.trim() ? { scale: 1.05, boxShadow: '0 5px 15px rgba(5,99,243,0.4)' } : {}} whileTap={text.trim() ? { scale: 0.95 } : {}}
                                    type="submit" style={{ width: 48, height: 48, borderRadius: 18, background: text.trim() ? 'linear-gradient(135deg, #0563f3, #7c3aed)' : 'rgba(255,255,255,0.03)', color: text.trim() ? '#fff' : 'rgba(255,255,255,0.1)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: text.trim() ? 'pointer' : 'default', transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                                    <Send size={20} style={{ transform: text.trim() ? 'rotate(-10deg) translateX(2px)' : 'none' }} />
                                </motion.button>
                            </form>
                        </div>

                    </div>
                )}
            </motion.div>
            </motion.div>
        </DashboardLayout>
    );
}

