import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { notificationsAPI } from '../../../../services/api';
import { useSocket } from '../../../../context/SocketContext';
import { Bell, Check, Trash2, Clock, CheckCircle, AlertCircle, MessageSquare, Award, CreditCard, Filter, X, Zap, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    
    useEffect(() => {
        const numTarget = typeof target === 'number' ? target : parseInt(target) || 0;
        if (!inView || numTarget === 0) {
            setVal(numTarget);
            return;
        }
        let start = 0;
        const step = numTarget / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= numTarget) { setVal(numTarget); clearInterval(timer); }
            else setVal(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);
    
    return { val, ref };
}

const NOTIF_ICONS = {
    course: <Bell size={16} />,
    achievement: <Award size={16} />,
    message: <MessageSquare size={16} />,
    payment: <CreditCard size={16} />,
    system: <AlertCircle size={16} />
};

const NOTIF_COLORS = {
    course: '#0563f3', achievement: '#f59e0b', message: '#10b981',
    payment: '#8b5cf6', system: '#f97316'
};

const NOTIF_TYPE_LABELS = {
    course: 'Course Update', achievement: 'Achievement', message: 'Message',
    payment: 'Payment', system: 'System Alert'
};

const timeAgo = (date) => {
    const s = Math.floor((new Date() - new Date(date)) / 1000);
    if (s < 60) return 'Just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
};

const formatFullDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long',
        day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
};

/* ─── Notification Detail Modal ─── */
function NotifModal({ notif, onClose, onMarkRead, onDelete }) {
    const type = notif?.type || 'course';
    const color = NOTIF_COLORS[type] || NOTIF_COLORS.course;

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    if (!notif) return null;

    return (
        <AnimatePresence>
            <motion.div
                key="overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={onClose}
                style={{
                    position: 'fixed', inset: 0, zIndex: 9000,
                    background: 'rgba(0,0,0,0.72)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: 24,
                }}
            >
                <motion.div
                    key="modal"
                    initial={{ opacity: 0, scale: 0.88, y: 32 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.88, y: 32 }}
                    transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                    onClick={e => e.stopPropagation()}
                    style={{
                        width: '100%', maxWidth: 560,
                        background: 'rgba(6,10,32,0.97)',
                        backdropFilter: 'blur(32px)',
                        border: `1px solid ${color}35`,
                        borderRadius: 28,
                        boxShadow: `0 40px 100px rgba(0,0,0,0.75), 0 0 60px ${color}18`,
                        overflow: 'hidden',
                        position: 'relative',
                    }}
                >
                    {/* Glow orb top */}
                    <div style={{
                        position: 'absolute', top: -60, right: -60, width: 200, height: 200,
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${color}30 0%, transparent 70%)`,
                        pointerEvents: 'none',
                    }} />

                    {/* Header */}
                    <div style={{
                        padding: '28px 32px 20px',
                        borderBottom: `1px solid rgba(255,255,255,0.05)`,
                        display: 'flex', alignItems: 'flex-start', gap: 16, position: 'relative',
                    }}>
                        {/* Icon */}
                        <div style={{
                            width: 54, height: 54, borderRadius: 18, flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: color + '18', color,
                            border: `1px solid ${color}40`,
                            boxShadow: `0 8px 24px ${color}25`,
                            fontSize: 22,
                        }}>
                            {NOTIF_ICONS[type] || <Bell size={22} />}
                        </div>

                        <div style={{ flex: 1 }}>
                            {/* Type badge */}
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                padding: '3px 10px', borderRadius: 8, marginBottom: 8,
                                background: color + '14', border: `1px solid ${color}30`,
                                fontSize: '0.62rem', fontWeight: 900,
                                color, textTransform: 'uppercase', letterSpacing: '1.2px',
                            }}>
                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
                                {NOTIF_TYPE_LABELS[type] || 'Notification'}
                            </div>

                            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.4px', lineHeight: 1.3 }}>
                                {notif.title}
                                {!notif.isRead && (
                                    <span style={{
                                        display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
                                        background: '#0563f3', marginLeft: 10,
                                        boxShadow: '0 0 10px #0563f3', verticalAlign: 'middle',
                                    }} />
                                )}
                            </h2>
                        </div>

                        {/* Close btn */}
                        <motion.button
                            whileHover={{ scale: 1.1, background: 'rgba(244,63,94,0.15)' }}
                            whileTap={{ scale: 0.92 }}
                            onClick={onClose}
                            style={{
                                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                color: 'rgba(255,255,255,0.4)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', transition: 'background 0.2s',
                            }}
                        >
                            <X size={16} />
                        </motion.button>
                    </div>

                    {/* Body — full message */}
                    <div style={{ padding: '24px 32px' }}>
                        <div style={{
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: 16, padding: '20px 22px',
                            marginBottom: 20,
                        }}>
                            <div style={{
                                fontSize: '0.68rem', fontWeight: 800,
                                color: 'rgba(255,255,255,0.28)',
                                textTransform: 'uppercase', letterSpacing: '1px',
                                marginBottom: 10,
                            }}>
                                Message
                            </div>
                            <p style={{
                                margin: 0, color: 'rgba(255,255,255,0.75)',
                                fontSize: '0.97rem', lineHeight: 1.75, fontWeight: 500,
                            }}>
                                {notif.message || 'No message content.'}
                            </p>
                        </div>

                        {/* Timestamp */}
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            color: 'rgba(255,255,255,0.28)',
                            fontSize: '0.78rem', fontWeight: 600, marginBottom: 28,
                        }}>
                            <Clock size={14} />
                            {formatFullDate(notif.createdAt)}
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            {!notif.isRead && (
                                <motion.button
                                    whileHover={{ scale: 1.03, boxShadow: '0 14px 36px rgba(16,185,129,0.3)' }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => { onMarkRead(notif._id); onClose(); }}
                                    style={{
                                        flex: 1, padding: '13px 20px',
                                        background: 'linear-gradient(135deg, rgba(16,185,129,0.18), rgba(16,185,129,0.08))',
                                        border: '1px solid rgba(16,185,129,0.32)',
                                        borderRadius: 14, color: '#10b981',
                                        fontSize: '0.88rem', fontWeight: 800,
                                        cursor: 'pointer', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', gap: 8, transition: 'box-shadow 0.2s',
                                    }}
                                >
                                    <CheckCircle size={17} /> Mark as Read
                                </motion.button>
                            )}
                            <motion.button
                                whileHover={{ scale: 1.03, boxShadow: '0 14px 36px rgba(239,68,68,0.25)' }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => { onDelete(notif._id); onClose(); }}
                                style={{
                                    flex: 1, padding: '13px 20px',
                                    background: 'rgba(244,63,94,0.08)',
                                    border: '1px solid rgba(244,63,94,0.2)',
                                    borderRadius: 14, color: '#f43f5e',
                                    fontSize: '0.88rem', fontWeight: 800,
                                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', gap: 8, transition: 'box-shadow 0.2s',
                                }}
                            >
                                <Trash2 size={17} /> Delete
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

export default function Notifications() {
    const [notifs, setNotifs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [preferences, setPreferences] = useState({ email: true, push: false, sms: true });
    const [selectedNotif, setSelectedNotif] = useState(null);

    useEffect(() => { fetchNotifs(); }, []);

    // Real-time listener
    const { socket } = useSocket();
    useEffect(() => {
        if (!socket) return;
        socket.on('new_notification', (notif) => {
            setNotifs(prev => [notif, ...prev]);
            toast.success(notif.title || "New Notification", { icon: '🔔' });
        });
        return () => socket.off('new_notification');
    }, [socket]);

    const fetchNotifs = async () => {
        try {
            const res = await notificationsAPI.getMy();
            setNotifs(res.data.data || res.data || []);
        } catch { }
        finally { setLoading(false); }
    };

    const markRead = async (id) => {
        try {
            await notificationsAPI.markRead(id);
            setNotifs(notifs.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch { toast.error('Failed to update'); }
    };

    const markAllRead = async () => {
        try {
            await notificationsAPI.markAllRead();
            setNotifs(notifs.map(n => ({ ...n, isRead: true })));
            toast.success('All marked as read');
        } catch { toast.error('Failed to mark all as read'); }
    };

    const deleteNotif = async (id) => {
        try {
            await notificationsAPI.delete(id);
            setNotifs(notifs.filter(n => n._id !== id));
            toast.success('Deleted');
        } catch { toast.error('Failed to delete'); }
    };

    const filtered = notifs.filter(n => {
        if (filter === 'unread') return !n.isRead;
        if (filter === 'system') return n.type === 'system';
        return true;
    });

    const unreadCount = notifs.filter(n => !n.isRead).length;
    const { val: animatedUnread, ref: unreadRef } = useCountUp(unreadCount);

    if (loading) return <DashboardLayout title="Notifications"><div className="premium-spinner-container"><div className="premium-spinner" /></div></DashboardLayout>;

    return (
        <DashboardLayout title="Notifications Center">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══ ULTRA-PREMIUM HERO BANNER — NOTIFICATIONS ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }} animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{ borderRadius:32, padding:'28px 32px', marginBottom:32,
                        background:'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(139,92,246,0.10) 50%, rgba(244,63,94,0.07) 100%)',
                        border:'1px solid rgba(5,99,243,0.18)', position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)' }}
                >
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-90, right:-90, width:440, height:440, background:'radial-gradient(circle, rgba(5,99,243,0.22) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ scale:[1,1.18,1], x:[0,-20,0] }} transition={{ duration:12, repeat:Infinity, ease:'easeInOut', delay:3 }}
                        style={{ position:'absolute', bottom:-80, left:-80, width:360, height:360, background:'radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ y:[0,-25,0], opacity:[0.05,0.13,0.05] }} transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:5 }}
                        style={{ position:'absolute', top:'30%', left:'42%', width:180, height:180, background:'radial-gradient(circle, rgba(244,63,94,0.1) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'52px 52px', pointerEvents:'none' }} />
                    <motion.div animate={{ rotate:[0,360] }} transition={{ duration:22, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-50, right:200, width:140, height:140, borderRadius:'50%', border:'1px dashed rgba(5,99,243,0.2)', pointerEvents:'none' }} />
                    <motion.div animate={{ rotate:[360,0] }} transition={{ duration:36, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-80, right:158, width:210, height:210, borderRadius:'50%', border:'1px dashed rgba(139,92,246,0.12)', pointerEvents:'none' }} />
                    {[...Array(9)].map((_,i) => (
                        <motion.div key={i} animate={{ y:[0,-20-(i*3),0], x:[0,(i%2===0?10:-10),0], opacity:[0.2,0.6,0.2] }}
                            transition={{ duration:4+i*0.9, repeat:Infinity, ease:'easeInOut', delay:i*0.45 }}
                            style={{ position:'absolute', pointerEvents:'none', left:`${7+(i*10)}%`, top:`${14+(i%4)*20}%`,
                                width:3+(i%3)*2, height:3+(i%3)*2, borderRadius:'50%',
                                background:i%3===0?'rgba(5,99,243,0.7)':i%3===1?'rgba(139,92,246,0.65)':'rgba(244,63,94,0.6)',
                                boxShadow:i%3===0?'0 0 10px rgba(5,99,243,0.5)':i%3===1?'0 0 10px rgba(139,92,246,0.5)':'0 0 10px rgba(244,63,94,0.4)' }} />
                    ))}

                    {/* LEFT */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
                            <div style={{ position:'relative' }}>
                                {unreadCount > 0 && (
                                    <motion.div animate={{ scale:[1,1.2,1], opacity:[0.8,1,0.8] }} transition={{ duration:1.5, repeat:Infinity }}
                                        style={{ position:'absolute', top:-6, right:-6, width:18, height:18, borderRadius:'50%', background:'linear-gradient(135deg, #f43f5e, #dc2626)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.55rem', fontWeight:900, color:'#fff', zIndex:3, boxShadow:'0 0 12px rgba(244,63,94,0.7)' }}>
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </motion.div>
                                )}
                                <motion.div animate={{ rotate:[0,360] }} transition={{ duration:9, repeat:Infinity, ease:'linear' }}
                                    style={{ position:'absolute', inset:-3, borderRadius:20, background:'conic-gradient(from 0deg, #0563f3, #8b5cf6, #0563f3)', opacity:0.5 }} />
                                <div style={{ width:50, height:50, borderRadius:16, position:'relative', zIndex:1, background:'#0a0f1d', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(5,99,243,0.35)' }}>
                                    <Bell size={24} color="#60a5fa" />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>Command Center</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Real-time notification feed</div>
                            </div>
                        </motion.div>
                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}>
                            Global
                            <span style={{ background:'linear-gradient(135deg, #60a5fa, #a78bfa, #fb7185)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:12 }}>Feed</span>
                        </motion.h1>
                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:'0 0 20px', fontSize:'0.95rem', lineHeight:1.7, maxWidth:460 }} ref={unreadRef}>
                            You have <span style={{ color:'#60a5fa', fontWeight:900, background:'rgba(96,165,250,0.1)', padding:'2px 10px', borderRadius:8, border:'1px solid rgba(96,165,250,0.2)' }}>{animatedUnread}</span> unread items requiring your attention.
                        </motion.p>
                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
                            style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                            {[
                                { label:'Total', value:notifs.length, color:'#0563f3' },
                                { label:'Unread', value:unreadCount, color:'#f43f5e' },
                                { label:'Courses', value:notifs.filter(n => n.type==='course').length, color:'#10b981' },
                            ].map((s,i) => (
                                <motion.div key={i} whileHover={{ scale:1.05, y:-2 }}
                                    style={{ padding:'7px 14px', borderRadius:11, background:'rgba(0,0,0,0.28)', backdropFilter:'blur(12px)', border:`1px solid ${s.color}25`, textAlign:'center' }}>
                                    <div style={{ fontSize:'1rem', fontWeight:900, color:s.color, lineHeight:1, textShadow:`0 0 14px ${s.color}50` }}>{s.value}</div>
                                    <div style={{ fontSize:'0.56rem', color:'rgba(255,255,255,0.4)', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.8px', marginTop:3 }}>{s.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* RIGHT */}
                    <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display:'flex', gap:12, alignItems:'center', position:'relative', zIndex:2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                        {unreadCount > 0 && (
                            <motion.button whileHover={{ scale:1.05, boxShadow:'0 20px 50px rgba(5,99,243,0.5)' }} whileTap={{ scale:0.95 }}
                                onClick={markAllRead}
                                style={{ padding:'14px 28px', background:'linear-gradient(135deg, #0563f3, #7c3aed)', borderRadius:16, border:'none', color:'#fff', fontSize:'0.9rem', fontWeight:800, display:'flex', alignItems:'center', gap:8, cursor:'pointer', boxShadow:'0 10px 30px rgba(5,99,243,0.3)' }}>
                                <CheckCircle size={18} /> Mark All Read
                            </motion.button>
                        )}
                        <motion.button whileHover={{ scale:1.05, background:'rgba(239,68,68,0.12)' }} whileTap={{ scale:0.95 }}
                            style={{ padding:'14px 20px', background:'rgba(255,255,255,0.04)', borderRadius:16, border:'1px solid rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.4)', cursor:'pointer', display:'flex', alignItems:'center', backdropFilter:'blur(10px)' }}>
                            <Trash2 size={18} />
                        </motion.button>
                    </motion.div>
                </motion.div>

                {/* ── Stat Cards ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
                    {[
                        { label: 'Total', value: notifs.length, color: '#0563f3', icon: <Bell size={18}/> },
                        { label: 'Unread', value: unreadCount, color: '#f59e0b', icon: <Zap size={18}/> },
                        { label: 'Courses', value: notifs.filter(n => n.type === 'course').length, color: '#10b981', icon: <Sparkles size={18}/> },
                        { label: 'Achievements', value: notifs.filter(n => n.type === 'achievement').length, color: '#8b5cf6', icon: <Award size={18}/> },
                    ].map((s, i) => (
                        <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.07, type: 'spring' }}
                            whileHover={{ y: -5, scale: 1.02 }}
                            className="dashboard-card-premium"
                            style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'default', position: 'relative', overflow: 'hidden', background: `linear-gradient(135deg, ${s.color}08, rgba(255,255,255,0.01))`, transition: 'border-color 0.3s, box-shadow 0.3s' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = s.color + '55'; e.currentTarget.style.boxShadow = `0 16px 36px ${s.color}20`; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.boxShadow = 'none'; }}>
                            <motion.div animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 3, repeat: Infinity }}
                                style={{ position: 'absolute', top: -30, right: -30, width: 90, height: 90, background: `radial-gradient(circle, ${s.color}30 0%, transparent 70%)`, pointerEvents: 'none' }}/>
                            <div style={{ width: 46, height: 46, borderRadius: 14, background: s.color + '18', border: `1px solid ${s.color}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0, boxShadow: `0 6px 16px ${s.color}30` }}>
                                {s.icon}
                            </div>
                            <div>
                                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', lineHeight: 1, letterSpacing: '-0.5px' }}>{s.value}</div>
                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Filters & Preferences */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 20 }}>
                    <div style={{ display: 'flex', gap: 12 }}>
                        {[['all', 'All Activities'], ['unread', 'Unread Only'], ['system', 'Security Alerts']].map(([k, l]) => (
                            <motion.button key={k} whileHover={{ y: -2 }} onClick={() => setFilter(k)}
                                style={{ padding: '12px 24px', borderRadius: 14, border: '1px solid', borderColor: filter === k ? 'rgba(5,99,243,0.3)' : 'rgba(255,255,255,0.06)', background: filter === k ? 'rgba(5,99,243,0.15)' : 'rgba(255,255,255,0.02)', color: filter === k ? '#fff' : 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: filter === k ? '0 10px 20px rgba(5,99,243,0.1)' : 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
                                {filter === k && <Sparkles size={14} style={{ color: '#60a5fa' }} />}
                                {l}
                            </motion.button>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: 16, background: 'rgba(255,255,255,0.02)', padding: '10px 20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', fontWeight: 700, marginRight: 8, alignSelf: 'center' }}>Delivery:</span>
                        {[
                            { id: 'email', label: 'Email' },
                            { id: 'push', label: 'Push' },
                            { id: 'sms', label: 'SMS' }
                        ].map(pref => (
                            <label key={pref.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: preferences[pref.id] ? '#fff' : 'rgba(255,255,255,0.4)', fontSize: '0.85rem', fontWeight: 600 }}>
                                <div style={{ width: 36, height: 20, borderRadius: 20, background: preferences[pref.id] ? '#0563f3' : 'rgba(255,255,255,0.1)', position: 'relative', transition: '0.3s' }}>
                                    <div style={{ position: 'absolute', top: 2, left: preferences[pref.id] ? 18 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: '0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }} />
                                </div>
                                <input type="checkbox" style={{ display: 'none' }} checked={preferences[pref.id]} onChange={() => {
                                    setPreferences(p => ({ ...p, [pref.id]: !p[pref.id] }));
                                    toast.success(`${pref.label} notifications ${!preferences[pref.id] ? 'enabled' : 'disabled'}`);
                                }} />
                                {pref.label}
                            </label>
                        ))}
                    </div>
                </div>

                {/* List */}
                <div className="dashboard-card-premium" style={{ padding: 0, overflow: 'hidden', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 28 }}>
                    <AnimatePresence mode="popLayout">
                        {filtered.length === 0 ? (
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                                className="dash-empty" style={{ border: 'none', padding: '100px 40px' }}>
                                <div style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, color: 'rgba(255,255,255,0.2)' }}>
                                    <Bell size={40} />
                                </div>
                                <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 12px' }}>Zero Distractions</h3>
                                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', maxWidth: 400, lineHeight: 1.6, fontWeight: 500 }}>You're all caught up! No notifications in this category at the moment.</p>
                            </motion.div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {filtered.map((n, i) => {
                                    const type = n.type || 'course';
                                    const color = NOTIF_COLORS[type] || NOTIF_COLORS.course;
                                    const isRead = n.isRead;

                                    return (
                                        <motion.div
                                            key={n._id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            transition={{ delay: i * 0.05 }}
                                            onClick={() => setSelectedNotif(n)}
                                            whileHover={{
                                                background: `rgba(${color === '#0563f3' ? '5,99,243' : color === '#f59e0b' ? '245,158,11' : color === '#10b981' ? '16,185,129' : color === '#8b5cf6' ? '139,92,246' : '249,115,22'}, 0.06)`,
                                                x: 4,
                                            }}
                                            style={{
                                                display: 'flex', gap: 20, alignItems: 'flex-start',
                                                padding: '22px 32px',
                                                borderBottom: '1px solid rgba(255,255,255,0.04)',
                                                background: isRead ? 'transparent' : 'rgba(5,99,243,0.03)',
                                                transition: 'background 0.25s, border-left 0.25s',
                                                cursor: 'pointer',
                                                borderLeft: `3px solid transparent`,
                                                position: 'relative',
                                            }}
                                            onMouseEnter={e => {
                                                e.currentTarget.style.borderLeft = `3px solid ${color}60`;
                                                e.currentTarget.style.paddingLeft = '29px';
                                            }}
                                            onMouseLeave={e => {
                                                e.currentTarget.style.borderLeft = '3px solid transparent';
                                                e.currentTarget.style.paddingLeft = '32px';
                                            }}
                                        >
                                            {/* Icon */}
                                            <motion.div
                                                whileHover={{ scale: 1.12, rotate: 5 }}
                                                style={{ width: 48, height: 48, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: color + '12', color, flexShrink: 0, border: `1px solid ${color}25`, boxShadow: `0 8px 16px ${color}10`, transition: 'box-shadow 0.2s' }}
                                            >
                                                {NOTIF_ICONS[type] || <Bell size={18} />}
                                            </motion.div>

                                            {/* Content */}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                                                    <h4 style={{ margin: 0, fontSize: '1.03rem', fontWeight: 900, color: isRead ? 'rgba(255,255,255,0.75)' : '#fff', letterSpacing: '-0.3px' }}>
                                                        {n.title}
                                                        {!isRead && <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#0563f3', marginLeft: 8, transform: 'translateY(-2px)', boxShadow: '0 0 10px #0563f3' }} />}
                                                    </h4>
                                                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, flexShrink: 0, marginLeft: 12 }}>
                                                        <Clock size={12} /> {timeAgo(n.createdAt)}
                                                    </span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: '0.88rem', color: isRead ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.5)', lineHeight: 1.6, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {n.message}
                                                </p>
                                                <div style={{ marginTop: 6, fontSize: '0.68rem', color: color, fontWeight: 700, opacity: 0.7 }}>
                                                    Click to read full message →
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                                                {!isRead && (
                                                    <motion.button whileHover={{ scale: 1.1, background: 'rgba(16,185,129,0.12)' }} whileTap={{ scale: 0.9 }}
                                                        className="table-action-btn" onClick={() => markRead(n._id)} title="Mark as read"
                                                        style={{ width: 38, height: 38, borderRadius: 10, border: '1px solid rgba(16,185,129,0.2)', color: '#10b981' }}>
                                                        <Check size={16} />
                                                    </motion.button>
                                                )}
                                                <motion.button whileHover={{ scale: 1.1, background: 'rgba(239,68,68,0.1)' }} whileTap={{ scale: 0.9 }}
                                                    className="table-action-btn" onClick={() => deleteNotif(n._id)} title="Delete"
                                                    style={{ width: 38, height: 38, borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.3)' }}>
                                                    <Trash2 size={16} />
                                                </motion.button>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </AnimatePresence>
                </div>

            </motion.div>

            {/* ── Notification Detail Modal ── */}
            <AnimatePresence>
                {selectedNotif && (
                    <NotifModal
                        notif={selectedNotif}
                        onClose={() => setSelectedNotif(null)}
                        onMarkRead={markRead}
                        onDelete={deleteNotif}
                    />
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
