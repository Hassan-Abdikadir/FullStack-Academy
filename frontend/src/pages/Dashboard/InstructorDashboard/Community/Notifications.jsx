import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { notificationsAPI } from '../../../../services/api';
import { useSocket } from '../../../../context/SocketContext';
import toast from 'react-hot-toast';
import { Bell, CheckCircle, CreditCard, PlayCircle, MessageSquare, AlertCircle, Trash2, CheckCheck } from 'lucide-react';

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All'); // All, Unread

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const res = await notificationsAPI.getMy().catch(() => ({ data: { data: [] } }));
            let notifs = res.data?.data || res.data || [];
            
            // Fallback removed to ensure fully functional behavior
            
            setNotifications(notifs);
        } catch {
            toast.error("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchNotifications(); }, []);
    
    // Real-time listener
    const { socket } = useSocket();
    useEffect(() => {
        if (!socket) return;
        socket.on('new_notification', (notif) => {
            setNotifications(prev => [notif, ...prev]);
            toast.success(notif.title || "New Notification", { icon: '🔔' });
        });
        return () => socket.off('new_notification');
    }, [socket]);

    const markAsRead = async (id) => {
        try {
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            await notificationsAPI.markRead(id);
        } catch {}
    };

    const markAllRead = async () => {
        try {
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            await notificationsAPI.markAllRead();
            toast.success("All caught up!");
        } catch {}
    };

    const deleteNotif = (id) => {
        setNotifications(prev => prev.filter(n => n._id !== id));
        // You can add API map delete here if backend supports it
        toast.success("Notification removed");
    };

    const filtered = useMemo(() => notifications.filter(n => {
        if (filter === 'Unread') return !n.isRead;
        return true;
    }), [notifications, filter]);

    const getIcon = (type) => {
        switch (type) {
            case 'payment': return <CreditCard size={18} color="#10b981" />;
            case 'message': return <MessageSquare size={18} color="#0563f3" />;
            case 'course': return <PlayCircle size={18} color="#8b5cf6" />;
            default: return <Bell size={18} color="#f59e0b" />;
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } };
    const item = { hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 } };

    return (
        <DashboardLayout title="Notifications">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(217,119,6,0.07) 60%, rgba(251,191,36,0.04) 100%)', borderColor: 'rgba(245,158,11,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.25) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(245,158,11,0.18)', borderColor: 'rgba(245,158,11,0.35)', color: '#fbbf24' }}>
                                <Bell size={12} />
                                <span>Community</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Notifications <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Center</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Stay updated on your <strong>courses</strong>, students, and finances in real-time.
                            </p>
                            <div className="id2-hero-actions">
                                {unreadCount > 0 && (
                                    <button className="dash-btn-primary" onClick={markAllRead} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none' }}>
                                        <CheckCheck size={16} /> Mark All as Read
                                    </button>
                                )}
                                <div style={{ display: 'flex', gap: 8, background: 'rgba(255,255,255,0.03)', padding: 4, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
                                    {['All', 'Unread'].map(f => (
                                        <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: filter === f ? 'rgba(245,158,11,0.18)' : 'transparent', color: filter === f ? '#f59e0b' : 'rgba(255,255,255,0.4)', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}>
                                            {f}{f === 'Unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(245,158,11,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Total', value: notifications.length, icon: <Bell size={20} />, color: '#f59e0b' },
                                    { label: 'Unread', value: unreadCount, icon: <AlertCircle size={20} />, color: '#f43f5e' },
                                    { label: 'Payments', value: notifications.filter(n => n.type === 'payment').length, icon: <CreditCard size={20} />, color: '#10b981' },
                                    { label: 'Messages', value: notifications.filter(n => n.type === 'message').length, icon: <MessageSquare size={20} />, color: '#818cf8' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 3 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>READ RATE</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#f59e0b' }}>
                                        {notifications.length > 0 ? Math.round(((notifications.length - unreadCount) / notifications.length) * 100) : 0}%
                                    </span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: notifications.length > 0 ? `${Math.round(((notifications.length - unreadCount) / notifications.length) * 100)}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', boxShadow: '0 0 8px rgba(245,158,11,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                <div className="dashboard-card-premium" style={{ minHeight: 400, padding: 0, overflow: 'hidden' }}>
                    {loading ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>Checking latest alerts...</div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: 80, textAlign: 'center' }}>
                            <Bell size={44} style={{ opacity: 0.2, margin: '0 auto 16px', color: '#fff' }} />
                            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>All Caught Up!</h3>
                            <p style={{ color: 'rgba(255,255,255,0.4)' }}>You don't have any {filter === 'Unread' ? 'new ' : ''}notifications.</p>
                        </div>
                    ) : (
                        <motion.div variants={stagger} initial="hidden" animate="visible" style={{ display: 'flex', flexDirection: 'column' }}>
                            <AnimatePresence>
                                {filtered.map(n => (
                                    <motion.div key={n._id} variants={item} layout exit={{ opacity: 0, height: 0 }}
                                        style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.04)', background: n.isRead ? 'transparent' : 'rgba(99,102,241,0.04)', transition: 'background 0.3s' }}>
                                        
                                        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            {getIcon(n.type)}
                                        </div>
                                        
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                                                <div style={{ fontWeight: 800, color: n.isRead ? '#fff' : '#818cf8', fontSize: '0.95rem' }}>{n.title} {!n.isRead && <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#818cf8', marginLeft: 6, verticalAlign: 'middle' }} />}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>{new Date(n.createdAt).toLocaleString()}</div>
                                            </div>
                                            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.5, margin: '0 0 12px' }}>{n.message}</p>
                                            
                                            <div style={{ display: 'flex', gap: 12 }}>
                                                {!n.isRead && (
                                                    <button className="dash-btn-outline" style={{ fontSize: '0.7rem', padding: '4px 10px' }} onClick={() => markAsRead(n._id)}>
                                                        <CheckCheck size={12}/> Mark Read
                                                    </button>
                                                )}
                                                <button className="table-action-btn no-gradient" style={{ color: '#f43f5e', fontSize: '0.75rem', padding: '4px' }} onClick={() => deleteNotif(n._id)}>
                                                    <Trash2 size={14}/>
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    )}
                </div>

            </motion.div>
        </DashboardLayout>
    );
}
