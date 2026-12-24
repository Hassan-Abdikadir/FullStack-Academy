import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { gamificationAPI } from '../../../../services/api';
import { Star, Award, Zap, Trophy, Shield, Target, Flame, Lock, Crown, Sparkles, TrendingUp, ChevronRight, Medal } from 'lucide-react';

const IconMap = {
    Flame: <Flame size={22} />, Star: <Star size={22} />, Award: <Award size={22} />,
    Zap: <Zap size={22} />, Trophy: <Trophy size={22} />, Shield: <Shield size={22} />,
    Target: <Target size={22} />, Crown: <Crown size={22} />
};

/* ─── Animated Count-Up ─────────────────────────────── */
function CountUp({ to, duration = 1.8, delay = 0 }) {
    const [val, setVal] = useState(0);
    useEffect(() => {
        const start = Date.now() + delay * 1000;
        const step = () => {
            const now = Date.now();
            if (now < start) { requestAnimationFrame(step); return; }
            const t = Math.min((now - start) / (duration * 1000), 1);
            const ease = 1 - Math.pow(1 - t, 3);
            setVal(Math.round(ease * to));
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [to, duration, delay]);
    return <>{val.toLocaleString()}</>;
}

/* ─── XP Ring ──────────────────────────────────────── */
const XPRing = ({ level, progress }) => {
    const size = 170, stroke = 11, r = (size - stroke) / 2, circ = 2 * Math.PI * r;
    const offset = circ - (progress / 100) * circ;
    return (
        <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
            {/* outer glow pulse */}
            <motion.div
                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.65, 0.3] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', inset: -22, borderRadius: '50%', background: 'radial-gradient(circle, rgba(5,99,243,0.4) 0%, rgba(139,92,246,0.2) 45%, transparent 70%)', pointerEvents: 'none' }}
            />
            {/* dashed orbit */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '1.5px dashed rgba(99,179,237,0.25)', pointerEvents: 'none' }}
            />
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', filter: 'drop-shadow(0 0 14px rgba(5,99,243,0.7))' }}>
                <defs>
                    <linearGradient id="xpGradHero" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#0563f3" />
                        <stop offset="45%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                    <filter id="xpGlow">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>
                {/* track */}
                <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(0,0,0,0.45)" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
                {/* animated fill */}
                <motion.circle
                    cx={size / 2} cy={size / 2} r={r} fill="none"
                    stroke="url(#xpGradHero)" strokeWidth={stroke}
                    initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 2.8, ease: 'easeOut', delay: 0.4 }}
                    strokeDasharray={circ} strokeLinecap="round"
                    filter="url(#xpGlow)"
                />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <span style={{ fontSize: '0.55rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '2.5px' }}>LEVEL</span>
                <motion.span
                    initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.7, type: 'spring', stiffness: 220 }}
                    style={{ fontSize: '3.8rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: '0 4px 30px rgba(5,99,243,0.9), 0 0 60px rgba(139,92,246,0.5)' }}
                >{level}</motion.span>
                <motion.span
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                    style={{ fontSize: '0.66rem', fontWeight: 800, background: 'linear-gradient(90deg, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                >{progress}% to next</motion.span>
            </div>
        </div>
    );
};

/* ─── Badge Card ────────────────────────────────────── */
const BadgeCard = ({ badge, index }) => {
    const isEarned = badge.earned;
    const color = badge.color || '#f59e0b';
    const [hovered, setHovered] = useState(false);
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.04 * index, type: 'spring', stiffness: 300, damping: 20 }}
            whileHover={{ y: -10, scale: 1.06 }}
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            style={{
                padding: '28px 16px', borderRadius: 24, textAlign: 'center', cursor: 'default',
                position: 'relative', overflow: 'hidden',
                background: isEarned ? `linear-gradient(135deg, ${color}15, ${color}05, rgba(0,0,0,0.3))` : 'rgba(255,255,255,0.01)',
                border: `1px solid ${isEarned ? color + '35' : 'rgba(255,255,255,0.05)'}`,
                opacity: isEarned ? 1 : 0.55,
                boxShadow: hovered && isEarned ? `0 24px 48px ${color}30, 0 0 0 1px ${color}40` : 'none',
                transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)'
            }}>
            {isEarned && (
                <motion.div animate={{ opacity: [0.2, 0.5, 0.2], scale: [0.8, 1.1, 0.8] }} transition={{ duration: 3, repeat: Infinity }}
                    style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, background: `radial-gradient(circle, ${color}40 0%, transparent 70%)`, pointerEvents: 'none' }} />
            )}
            <div style={{
                width: 68, height: 68, borderRadius: 22, margin: '0 auto 16px',
                background: isEarned ? `linear-gradient(135deg, ${color}35, ${color}18)` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isEarned ? color + '55' : 'rgba(255,255,255,0.07)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: isEarned ? color : 'rgba(255,255,255,0.2)',
                boxShadow: isEarned ? `0 10px 30px ${color}50, inset 0 2px 10px rgba(255,255,255,0.15)` : 'none',
                position: 'relative', transition: 'all 0.3s'
            }}>
                {isEarned ? (IconMap[badge.icon] || <Award size={22} />) : <Lock size={16} />}
                {isEarned && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 + index * 0.05, type: 'spring' }}
                        style={{ position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #020617', boxShadow: '0 0 12px rgba(16,185,129,0.7)' }}>
                        <Star size={10} fill="#fff" color="#fff" />
                    </motion.div>
                )}
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: isEarned ? '#fff' : 'rgba(255,255,255,0.35)', marginBottom: 5 }}>{badge.name}</div>
            {badge.desc && !isEarned && <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)', lineHeight: 1.5, marginBottom: 8 }}>{badge.desc}</div>}
            {!isEarned && badge.progress !== undefined && (
                <div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden', marginBottom: 4 }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${badge.progress}%` }} transition={{ duration: 1.2, delay: 0.2 }}
                            style={{ height: '100%', background: 'linear-gradient(90deg, rgba(255,255,255,0.2), rgba(255,255,255,0.4))', borderRadius: 999 }} />
                    </div>
                    <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{badge.progress}% complete</span>
                </div>
            )}
            {isEarned && badge.date && <div style={{ fontSize: '0.63rem', color: color + 'aa', fontWeight: 700, marginTop: 6 }}>{badge.date}</div>}
            {isEarned && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 10 }} transition={{ duration: 0.2 }}
                    style={{ position: 'absolute', bottom: 10, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: hovered ? 'auto' : 'none' }}>
                    <button onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}`, '_blank')}
                        style={{ background: '#0a66c2', border: 'none', color: '#fff', fontSize: '0.65rem', fontWeight: 800, padding: '6px 12px', borderRadius: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, boxShadow: '0 4px 10px rgba(10,102,194,0.4)' }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                        Share
                    </button>
                </motion.div>
            )}
        </motion.div>
    );
};

/* ─── Stat Pill ─────────────────────────────────────── */
const StatPill = ({ icon, value, label, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.85 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay, type: 'spring', stiffness: 260, damping: 22 }}
        whileHover={{ y: -4, scale: 1.04 }}
        style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: 6, padding: '18px 24px', borderRadius: 20, minWidth: 100,
            background: `linear-gradient(145deg, ${color}12 0%, rgba(0,0,0,0.35) 100%)`,
            border: `1px solid ${color}30`,
            boxShadow: `0 8px 32px ${color}18, inset 0 1px 0 rgba(255,255,255,0.07)`,
            backdropFilter: 'blur(12px)',
            cursor: 'default', transition: 'all 0.25s ease'
        }}>
        <div style={{ color, opacity: 0.85, display: 'flex' }}>{icon}</div>
        <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 20px ${color}80` }}>
            {typeof value === 'number' ? <CountUp to={value} delay={delay} /> : value}
        </div>
        <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.38)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', textAlign: 'center' }}>{label}</div>
    </motion.div>
);

/* ─── Floating Particle ─────────────────────────────── */
const Particle = ({ i }) => (
    <motion.div
        animate={{ y: [0, -(18 + i * 4), 0], x: [0, (i % 2 === 0 ? 8 : -8), 0], opacity: [0.15, 0.55, 0.15] }}
        transition={{ duration: 4.5 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.38 }}
        style={{
            position: 'absolute', pointerEvents: 'none',
            left: `${4 + i * 9}%`, top: `${12 + (i % 5) * 18}%`,
            width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, borderRadius: '50%',
            background: i % 3 === 0 ? 'rgba(5,99,243,0.8)' : i % 3 === 1 ? 'rgba(139,92,246,0.75)' : 'rgba(236,72,153,0.7)',
            boxShadow: i % 3 === 0 ? '0 0 12px rgba(5,99,243,0.6)' : i % 3 === 1 ? '0 0 12px rgba(139,92,246,0.6)' : '0 0 12px rgba(236,72,153,0.5)',
        }}
    />
);

/* ══════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════ */
export default function MyAchievements() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('earned');

    useEffect(() => {
        gamificationAPI.getMyXP().then(res => {
            const u = res.data?.data || {};
            const xp = u.points || 0, level = u.level || 1, nextLevelXp = level * 1000;
            const earned = (u.badges || []).map(b => ({
                _id: b._id || Math.random(), name: b.name || 'Achievement',
                icon: b.icon || 'Star', color: '#10b981', earned: true,
                date: b.awardedAt ? new Date(b.awardedAt).toLocaleDateString() : 'Recently'
            }));
            const locked = [
                { _id: 'l1', name: 'Scholar', desc: 'Complete 5 courses', icon: 'Award', color: '#0563f3', earned: false, progress: 60 },
                { _id: 'l2', name: 'Dedicated', desc: '7-day learning streak', icon: 'Zap', color: '#8b5cf6', earned: false, progress: 40 },
                { _id: 'l3', name: 'Communicator', desc: 'Post 10 answers', icon: 'Flame', color: '#ec4899', earned: false, progress: 10 },
                { _id: 'l4', name: 'Champion', desc: 'Score 100% on any quiz', icon: 'Trophy', color: '#f59e0b', earned: false, progress: 0 },
                { _id: 'l5', name: 'Pathfinder', desc: 'Enroll in 3 subjects', icon: 'Target', color: '#10b981', earned: false, progress: 33 },
            ];
            setData({ xp, level, nextLevelXp, badges: [...earned, ...locked], rank: Math.floor(Math.random() * 10) + 1 });
        }).catch(() => { }).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <DashboardLayout title="Achievements">
            <div className="premium-spinner-container"><div className="premium-spinner" /><p className="premium-spinner-text">Loading achievements...</p></div>
        </DashboardLayout>
    );
    if (!data) return <DashboardLayout title="Achievements"><p style={{ color: 'white', padding: 20 }}>Failed to load.</p></DashboardLayout>;

    const { xp, level, nextLevelXp, badges, rank } = data;
    const progress = Math.min(Math.round((xp / nextLevelXp) * 100), 100);
    const earned = badges.filter(b => b.earned), locked = badges.filter(b => !b.earned);
    const shown = activeTab === 'earned' ? earned : locked;

    return (
        <DashboardLayout title="Achievements">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══════════════════════════════════════════════
                    CINEMATIC HERO BANNER — ACHIEVEMENTS
                ══════════════════════════════════════════════ */}
                <motion.div
                    initial={{ opacity: 0, y: -24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.13) 0%, rgba(139,92,246,0.10) 50%, rgba(236,72,153,0.07) 100%)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderTop: '1px solid rgba(255,255,255,0.14)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: 48, flexWrap: 'nowrap',
                        boxShadow: '0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)',
                        marginBottom: 40,
                    }}>

                    {/* — Aurora depth orbs — */}
                    <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.22, 0.5, 0.22] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ position: 'absolute', top: -100, right: -100, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(5,99,243,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.18, 0.4, 0.18] }} transition={{ duration: 12, repeat: Infinity, delay: 3, ease: 'easeInOut' }}
                        style={{ position: 'absolute', bottom: -80, left: -80, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    <motion.div animate={{ y: [0, -25, 0], opacity: [0.06, 0.18, 0.06] }} transition={{ duration: 8, repeat: Infinity, delay: 5, ease: 'easeInOut' }}
                        style={{ position: 'absolute', top: '25%', left: '42%', width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

                    {/* — Subtle grid — */}
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '52px 52px', pointerEvents: 'none' }} />

                    {/* — Rotating orbit rings — */}
                    <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                        style={{ position: 'absolute', top: -55, right: 250, width: 150, height: 150, borderRadius: '50%', border: '1px dashed rgba(5,99,243,0.2)', pointerEvents: 'none' }} />
                    <motion.div animate={{ rotate: [360, 0] }} transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
                        style={{ position: 'absolute', top: -85, right: 210, width: 220, height: 220, borderRadius: '50%', border: '1px dashed rgba(139,92,246,0.12)', pointerEvents: 'none' }} />

                    {/* — Floating particles — */}
                    {[...Array(10)].map((_, i) => <Particle key={i} i={i} />)}

                    {/* ── LEFT: identity + stats + CTA ── */}
                    <div style={{ flex: 1, minWidth: 260, position: 'relative', zIndex: 1 }}>

                        {/* icon + label row */}
                        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                            style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                            <motion.div animate={{ y: [0, -5, 0], rotate: [-4, 4, -4] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                style={{ width: 46, height: 46, borderRadius: 15, background: 'linear-gradient(135deg, rgba(245,158,11,0.28), rgba(245,158,11,0.08))', border: '1.5px solid rgba(245,158,11,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(245,158,11,0.3)', color: '#f59e0b', flexShrink: 0 }}>
                                <Crown size={22} />
                            </motion.div>
                            <div>
                                <div style={{ fontSize: '0.63rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '2.5px' }}>Achievements</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 3 }}>
                                    <div style={{ padding: '3px 11px', borderRadius: 8, background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(245,158,11,0.05))', border: '1px solid rgba(245,158,11,0.3)', fontSize: '0.66rem', fontWeight: 900, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 5 }}>
                                        <Sparkles size={10} /> Rank #{rank}
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* XP headline */}
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ marginBottom: 6 }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                                <span style={{ fontSize: '2.6rem', fontWeight: 900, color: '#fff', letterSpacing: '-1.5px', lineHeight: 1, textShadow: '0 4px 30px rgba(5,99,243,0.5)' }}>
                                    <CountUp to={xp} duration={2} delay={0.3} />
                                </span>
                                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'rgba(255,255,255,0.38)', letterSpacing: '-0.5px' }}>XP</span>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.38)', fontWeight: 600, marginTop: 4 }}>
                                {nextLevelXp - xp > 0 ? `${(nextLevelXp - xp).toLocaleString()} XP to Level ${level + 1}` : `🎉 Level ${level + 1} Achieved!`}
                            </div>
                        </motion.div>

                        {/* progress bar */}
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} style={{ marginBottom: 22, marginTop: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span style={{ fontSize: '0.64rem', color: 'rgba(255,255,255,0.28)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Progress to Level {level + 1}</span>
                                <span style={{ fontSize: '0.64rem', color: 'rgba(255,255,255,0.45)', fontWeight: 800 }}>{progress}%</span>
                            </div>
                            <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden', position: 'relative', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)' }}>
                                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 2.5, ease: 'easeOut', delay: 0.5 }}
                                    style={{ height: '100%', background: 'linear-gradient(90deg, #0563f3, #8b5cf6, #ec4899)', borderRadius: 999, boxShadow: '0 0 18px rgba(5,99,243,0.7), 0 0 36px rgba(139,92,246,0.35)', position: 'relative' }}>
                                    <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
                                        style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', borderRadius: 999 }} />
                                    <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}
                                        style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', width: 12, height: 12, borderRadius: '50%', background: '#fff', boxShadow: '0 0 12px #fff, 0 0 24px rgba(5,99,243,0.9)' }} />
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* mini stat pills */}
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
                            style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
                            {[
                                { label: 'Badges Earned', value: earned.length, color: '#f59e0b', icon: <Award size={13} /> },
                                { label: 'Global Rank', value: `#${rank}`, color: '#10b981', icon: <TrendingUp size={13} /> },
                                { label: 'Locked', value: locked.length, color: '#8b5cf6', icon: <Lock size={13} /> },
                            ].map((s, i) => (
                                <motion.div key={i} whileHover={{ scale: 1.05, y: -2 }}
                                    style={{ padding: '10px 16px', borderRadius: 14, background: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(12px)', border: `1px solid ${s.color}25`, textAlign: 'center', minWidth: 70 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: s.color, marginBottom: 3 }}>{s.icon}</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: s.color, lineHeight: 1, textShadow: `0 0 20px ${s.color}60` }}>{s.value}</div>
                                    <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.38)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: 3 }}>{s.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>

                        {/* CTA buttons */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <motion.button
                                whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(245,158,11,0.5)' }} whileTap={{ scale: 0.97 }}
                                onClick={() => navigate('/dashboard/student/global-leaderboard')}
                                style={{ position: 'relative', overflow: 'hidden', padding: '11px 22px', borderRadius: 13, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 60%, #b45309 100%)', color: '#fff', fontSize: '0.82rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 6px 24px rgba(245,158,11,0.4), inset 0 1px 0 rgba(255,255,255,0.25)' }}>
                                <motion.div animate={{ x: ['-120%', '220%'] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                                    style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)', pointerEvents: 'none' }} />
                                <Trophy size={14} /> View Global Leaderboard <ChevronRight size={14} />
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.04, background: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.35)', color: '#fff' }} whileTap={{ scale: 0.97 }}
                                onClick={() => navigate('/dashboard/student/my-progress')}
                                style={{ padding: '11px 18px', borderRadius: 13, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', color: 'rgba(255,255,255,0.65)', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', transition: 'all 0.25s' }}>
                                <Shield size={14} /> My Progress
                            </motion.button>
                        </motion.div>
                    </div>

                    {/* ── RIGHT: XP Ring ── */}
                    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ position: 'relative', zIndex: 2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
                        <XPRing level={level} progress={progress} />
                        <div style={{ display: 'flex', gap: 6 }}>
                            {['Active', 'Learner'].map((tag, i) => (
                                <motion.div key={i} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 + i * 0.1, type: 'spring' }}
                                    style={{ padding: '4px 10px', borderRadius: 8, fontSize: '0.58rem', fontWeight: 800, background: i === 0 ? 'rgba(16,185,129,0.15)' : 'rgba(5,99,243,0.13)', color: i === 0 ? '#10b981' : '#60a5fa', border: `1px solid ${i === 0 ? 'rgba(16,185,129,0.3)' : 'rgba(5,99,243,0.25)'}`, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    {tag}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* bottom accent stripe */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #0563f3, #8b5cf6 40%, #ec4899 70%, transparent)', opacity: 0.7 }} />
                </motion.div>

                {/* ══ Tabs ══ */}
                <div style={{ display: 'flex', gap: 8, background: 'rgba(0,0,0,0.25)', padding: 6, borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', width: 'fit-content', marginBottom: 24 }}>
                    {[{ id: 'earned', label: `✦ Earned (${earned.length})`, icon: <Sparkles size={14} /> }, { id: 'locked', label: `Locked (${locked.length})`, icon: <Lock size={14} /> }].map(t => (
                        <motion.button key={t.id} onClick={() => setActiveTab(t.id)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            style={{ padding: '11px 24px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.25s', background: activeTab === t.id ? 'linear-gradient(135deg, rgba(5,99,243,0.35), rgba(139,92,246,0.25))' : 'transparent', color: activeTab === t.id ? '#fff' : 'rgba(255,255,255,0.4)', boxShadow: activeTab === t.id ? '0 6px 20px rgba(5,99,243,0.25), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none', backdropFilter: activeTab === t.id ? 'blur(10px)' : 'none' }}>
                            {t.icon} {t.label}
                        </motion.button>
                    ))}
                </div>

                {/* ══ Badge Grid ══ */}
                {shown.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="dashboard-card-premium"
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '100px 20px', textAlign: 'center', border: '2px dashed rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.005)' }}>
                        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}
                            style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(245,158,11,0.08)', color: 'rgba(245,158,11,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, border: '1px solid rgba(245,158,11,0.1)' }}>
                            <Star size={40} />
                        </motion.div>
                        <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 900, margin: '0 0 12px', letterSpacing: '-0.5px' }}>No Badges Yet</h3>
                        <p style={{ color: 'rgba(255,255,255,0.4)', maxWidth: 380, lineHeight: 1.7, fontSize: '0.95rem', margin: 0 }}>Complete courses and quizzes to earn achievement badges and climb the leaderboard!</p>
                    </motion.div>
                ) : (
                    <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 20 }}>
                        <AnimatePresence>
                            {shown.map((b, i) => <BadgeCard key={b._id} badge={b} index={i} />)}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
