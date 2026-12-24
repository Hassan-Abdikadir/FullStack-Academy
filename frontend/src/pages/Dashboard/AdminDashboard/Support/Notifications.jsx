import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Bell, Send, CheckCircle, Users, GraduationCap, ArrowRight, Clock, Megaphone, Zap, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';

const TARGET_OPTS = [
    { id: 'all', l: 'All Users', i: <Globe size={15} />, color: '#8b5cf6', desc: 'Broadcast to every platform member' },
    { id: 'students', l: 'Students Only', i: <GraduationCap size={15} />, color: '#0563f3', desc: 'Target enrolled learners' },
    { id: 'instructors', l: 'Instructors Only', i: <CheckCircle size={15} />, color: '#10b981', desc: 'Reach all course instructors' },
];

export default function Notifications() {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [target, setTarget] = useState('all');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getBroadcasts();
            if (res.data?.success) {
                setHistory(res.data.data.map(n => ({
                    id: n._id,
                    target: 'All Platform',
                    title: n.title,
                    date: new Date(n.createdAt).toLocaleString(),
                    status: 'delivered',
                    reach: 'N/A'
                })));
            }
        } catch (error) {
            toast.error("Failed to load broadcast history");
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!title.trim() || !message.trim()) return toast.error('Title and message required');
        try {
            setSending(true);
            const res = await adminAPI.broadcastNotification({ title, message, targetRole: target });
            if (res.data?.success) {
                toast.success('Notification broadcast initiated!');
                setTitle('');
                setMessage('');
                fetchHistory();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to broadcast message");
        } finally {
            setSending(false);
        }
    };

    const selectedTarget = TARGET_OPTS.find(t => t.id === target);

    return (
        <DashboardLayout title="System Notifications" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Hero Banner */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#ec4899', borderColor: 'rgba(236,72,153,0.3)', background: 'rgba(236,72,153,0.15)' }}><Megaphone size={14} /> Communications</span>
                            <h1 className="ad-hero-title">Push Notifications</h1>
                            <p className="ad-hero-sub">Broadcast global messages to your entire platform audience</p>

                            <div className="ad-hero-actions" style={{ marginTop: 24 }}>
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="dash-btn-primary"
                                    onClick={handleSend} disabled={sending}
                                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', boxShadow: '0 8px 24px rgba(236,72,153,0.3)', opacity: sending ? 0.7 : 1 }}>
                                    {sending ? <><Zap size={16} /> Broadcasting...</> : <><Send size={16} /> Send Now</>}
                                </motion.button>
                            </div>
                        </div>

                        {/* Stats Panel */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 360 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Broadcast Intelligence</div>
                                <Send size={16} color="#8b5cf6" />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 8px 0' }}>Total Broadcasts</div>
                                    <div style={{ fontSize: '1.8rem', color: '#ec4899', fontWeight: 900, lineHeight: 1, letterSpacing: '-1px' }}>{loading ? '–' : history.length}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700, marginTop: 4 }}>Sent Globally</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 8px 0' }}>Latest Delivery</div>
                                    <div style={{ fontSize: '1rem', color: '#8b5cf6', fontWeight: 900, lineHeight: 1. }}>{loading || history.length === 0 ? 'None' : history[0].date.split(',')[0]}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700, marginTop: 4 }}>Most Recent</div>
                                </div>
                            </div>

                            {/* Live indicator */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, padding: '10px 14px', background: 'rgba(16,185,129,0.05)', borderRadius: 10, border: '1px solid rgba(16,185,129,0.1)' }}>
                                <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                                    style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                                <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 700 }}>System broadcast active — all channels open</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, alignItems: 'start' }}>

                    {/* Compose Panel */}
                    <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        style={{ position: 'relative', overflow: 'hidden' }}>
                        {/* Ambient glow */}
                        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 100% 0%, rgba(236,72,153,0.06) 0%, transparent 60%)', pointerEvents: 'none' }} />

                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, position: 'relative' }}>
                            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 4px 14px rgba(236,72,153,0.3)' }}>
                                <Send size={18} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900, color: '#fff' }}>Compose Broadcast</h3>
                                <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Send targeted platform-wide messages</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {/* Target Audience */}
                            <div>
                                <label style={{ display: 'block', marginBottom: 10, fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Target Audience</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {TARGET_OPTS.map(t => (
                                        <button key={t.id} id={`target-${t.id}-btn`} className="no-gradient"
                                            onClick={() => setTarget(t.id)}
                                            style={{
                                                padding: '14px 16px', borderRadius: 14,
                                                background: target === t.id ? `${t.color}12` : 'rgba(255,255,255,0.02)',
                                                border: `1.5px solid ${target === t.id ? t.color : 'rgba(255,255,255,0.07)'}`,
                                                color: target === t.id ? t.color : 'rgba(255,255,255,0.55)',
                                                display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
                                                transition: 'all 0.2s', textAlign: 'left'
                                            }}>
                                            <div style={{ width: 34, height: 34, borderRadius: 10, background: target === t.id ? `${t.color}20` : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: target === t.id ? t.color : 'rgba(255,255,255,0.4)', flexShrink: 0 }}>
                                                {t.i}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.88rem', fontWeight: 800 }}>{t.l}</div>
                                                <div style={{ fontSize: '0.72rem', color: target === t.id ? `${t.color}99` : 'rgba(255,255,255,0.3)', fontWeight: 600 }}>{t.desc}</div>
                                            </div>
                                            {target === t.id && (
                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                                                    style={{ width: 18, height: 18, borderRadius: '50%', background: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto', flexShrink: 0 }}>
                                                    <CheckCircle size={11} color="#fff" />
                                                </motion.div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <label htmlFor="notification-title-input" style={{ display: 'block', marginBottom: 8, fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notification Title</label>
                                <input id="notification-title-input" value={title} onChange={e => setTitle(e.target.value)}
                                    placeholder="E.g., System Maintenance Tomorrow" className="dash-input" disabled={sending}
                                    style={{ fontSize: '0.95rem' }} />
                            </div>

                            {/* Message */}
                            <div>
                                <label htmlFor="notification-message-textarea" style={{ display: 'block', marginBottom: 8, fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Message Content</label>
                                <textarea id="notification-message-textarea" value={message} onChange={e => setMessage(e.target.value)}
                                    placeholder="Write your message to the platform community..." className="dash-input"
                                    style={{ minHeight: 130, resize: 'vertical', lineHeight: 1.6, fontSize: '0.9rem' }} disabled={sending} />
                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)', fontWeight: 600, marginTop: 6, textAlign: 'right' }}>{message.length} characters</div>
                            </div>

                            {/* Preview strip */}
                            {(title || message) && (
                                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                    style={{ padding: '14px 16px', background: 'rgba(236,72,153,0.05)', border: '1px solid rgba(236,72,153,0.15)', borderRadius: 14 }}>
                                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>Preview</div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginBottom: 3 }}>{title || '(Untitled)'}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{message || '...'}</div>
                                    <div style={{ fontSize: '0.7rem', color: `${selectedTarget?.color || '#ec4899'}99`, fontWeight: 700, marginTop: 8 }}>→ {selectedTarget?.l}</div>
                                </motion.div>
                            )}

                            <motion.button id="broadcast-submit-btn" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }}
                                className="dash-btn-primary" onClick={handleSend} disabled={sending}
                                style={{ padding: '16px', fontSize: '0.95rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', boxShadow: '0 8px 24px rgba(236,72,153,0.35)', opacity: sending ? 0.7 : 1, borderRadius: 14 }}>
                                {sending ? (
                                    <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}><Zap size={16} /></motion.div> Broadcasting...</>
                                ) : (
                                    <><Send size={16} /> Broadcast to {selectedTarget?.l} <ArrowRight size={15} /></>
                                )}
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* History Panel */}
                    <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                                <Bell size={18} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900, color: '#fff' }}>Broadcast History</h3>
                                <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{history.length} past broadcasts on record</p>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {loading ? (
                                <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                                    <div className="loader-ring" style={{ margin: '0 auto 16px' }} />
                                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem', fontWeight: 700 }}>Loading history...</div>
                                </div>
                            ) : history.length === 0 ? (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    style={{ padding: '60px 20px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: 20 }}>
                                    <Send size={40} style={{ opacity: 0.1, margin: '0 auto 16px', display: 'block' }} />
                                    <div style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 700, fontSize: '0.9rem' }}>No broadcasts sent yet</div>
                                    <div style={{ color: 'rgba(255,255,255,0.15)', fontWeight: 600, fontSize: '0.8rem', marginTop: 6 }}>Your first broadcast will appear here</div>
                                </motion.div>
                            ) : (
                                <AnimatePresence>
                                    {history.map((n, i) => (
                                        <motion.div key={n.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.07 }}
                                            style={{ padding: '16px 18px', background: 'rgba(255,255,255,0.025)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', transition: 'all 0.2s' }}
                                            whileHover={{ background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                        <CheckCircle size={16} />
                                                    </div>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem', lineHeight: 1.3 }}>{n.title}</div>
                                                </div>
                                                <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 900, textTransform: 'uppercase', background: 'rgba(16,185,129,0.1)', padding: '3px 10px', borderRadius: 8, flexShrink: 0 }}>
                                                    {n.status}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                                                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Globe size={11} /> {n.target}
                                                    </span>
                                                </div>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                    <Clock size={11} /> {n.date}
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            )}
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
