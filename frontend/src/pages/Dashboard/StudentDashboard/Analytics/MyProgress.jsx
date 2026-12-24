import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { gamificationAPI, enrollmentsAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import {
    ArrowLeft, BookOpen, Flame, Zap,
    Clock, Award, CheckCircle, BarChart2, Activity,
    ChevronRight, Trophy, Play, Lock
} from 'lucide-react';

/* ─── Animated Count-Up ─────────────────────────────── */
function CountUp({ to, duration = 1.6, delay = 0, suffix = '' }) {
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
    return <>{val.toLocaleString()}{suffix}</>;
}

/* ─── Animated Progress Bar ─────────────────────────── */
const ProgressBar = ({ value, color = '#0563f3', delay = 0, height = 8 }) => (
    <div style={{ height, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
        <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(value, 100)}%` }}
            transition={{ duration: 1.4, ease: 'easeOut', delay }}
            style={{ height: '100%', borderRadius: 999, background: color, position: 'relative', overflow: 'hidden' }}
        >
            <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}
            />
        </motion.div>
    </div>
);

/* ─── Stat Card ─────────────────────────────────────── */
const StatCard = ({ icon, value, label, sublabel, color, delay, suffix = '' }) => (
    <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay, type: 'spring', stiffness: 240, damping: 22 }}
        whileHover={{ y: -6, scale: 1.03 }}
        style={{
            padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 140,
            background: `linear-gradient(145deg, ${color}12 0%, rgba(2,6,23,0.55) 100%)`,
            border: `1px solid ${color}28`,
            boxShadow: `0 12px 40px ${color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
            backdropFilter: 'blur(14px)',
            position: 'relative', overflow: 'hidden', cursor: 'default', transition: 'all 0.25s ease'
        }}
    >
        <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
        />
        <div style={{ color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>{icon}</div>
        <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
            <CountUp to={typeof value === 'number' ? value : 0} delay={delay} suffix={suffix} />
            {typeof value === 'string' && value}
        </div>
        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', marginBottom: 3 }}>{label}</div>
        {sublabel && <div style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.28)', fontWeight: 600 }}>{sublabel}</div>}
    </motion.div>
);

/* ─── Weekly Activity Bars ───────────────────────────── */
const WeeklyBars = ({ data }) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const maxVal = Math.max(...data, 1);
    return (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 90, padding: '0 4px' }}>
            {data.map((v, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: 70, position: 'relative' }}>
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${(v / maxVal) * 100}%` }}
                            transition={{ duration: 1.2, delay: 0.1 * i, ease: 'easeOut' }}
                            style={{
                                width: '100%', borderRadius: '6px 6px 2px 2px', minHeight: 4,
                                background: v > 0
                                    ? `linear-gradient(180deg, #0563f3, #8b5cf6)`
                                    : 'rgba(255,255,255,0.06)',
                                boxShadow: v > 0 ? '0 0 12px rgba(5,99,243,0.4)' : 'none',
                                position: 'absolute', bottom: 0,
                            }}
                        />
                    </div>
                    <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{days[i]}</div>
                </div>
            ))}
        </div>
    );
};

/* ─── Course Progress Item ───────────────────────────── */
const CourseItem = ({ course, index }) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.07 * index, type: 'spring', stiffness: 200 }}
        whileHover={{ x: 6, background: 'rgba(255,255,255,0.05)' }}
        style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '14px 16px', borderRadius: 16,
            background: 'rgba(255,255,255,0.025)',
            border: '1px solid rgba(255,255,255,0.06)',
            transition: 'all 0.2s', cursor: 'default'
        }}
    >
        {/* Icon */}
        <div style={{
            width: 42, height: 42, borderRadius: 14, flexShrink: 0,
            background: `linear-gradient(135deg, ${course.color}30, ${course.color}10)`,
            border: `1px solid ${course.color}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: course.color
        }}>
            <BookOpen size={18} />
        </div>
        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 4 }}>
                {course.title}
            </div>
            <ProgressBar value={course.progress} color={course.color} delay={0.1 * index} height={5} />
        </div>
        {/* Badge */}
        <div style={{ flexShrink: 0, textAlign: 'right' }}>
            <div style={{ fontSize: '1rem', fontWeight: 900, color: course.color, lineHeight: 1 }}>{course.progress}%</div>
            <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600, marginTop: 2 }}>
                {course.progress === 100 ? '✓ Done' : 'In Progress'}
            </div>
        </div>
    </motion.div>
);

/* ─── Milestone Row ──────────────────────────────────── */
const MilestoneRow = ({ milestone, index }) => {
    const done = milestone.done;
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 * index }}
            style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 16px', borderRadius: 14,
                background: done ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${done ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)'}`,
            }}
        >
            <div style={{
                width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                background: done ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1.5px solid ${done ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: done ? '#10b981' : 'rgba(255,255,255,0.2)'
            }}>
                {done ? <CheckCircle size={14} /> : <Lock size={12} />}
            </div>
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: done ? '#fff' : 'rgba(255,255,255,0.45)' }}>{milestone.label}</div>
                {milestone.sub && <div style={{ fontSize: '0.63rem', color: 'rgba(255,255,255,0.28)', fontWeight: 600, marginTop: 2 }}>{milestone.sub}</div>}
            </div>
            {done && <span style={{ fontSize: '0.62rem', fontWeight: 900, padding: '3px 10px', borderRadius: 20, background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}>✓ Done</span>}
        </motion.div>
    );
};

/* ══════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════ */
export default function MyProgress() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        Promise.all([
            gamificationAPI.getMyXP().catch(() => ({ data: { data: {} } })),
            enrollmentsAPI.getMy().catch(() => ({ data: { data: [] } })),
        ]).then(([xpRes, enrollRes]) => {
            const xpData = xpRes.data?.data || {};
            const enrollments = enrollRes.data?.data || [];

            const xp = xpData.points || xpData.totalXP || 0;
            const level = xpData.level || 1;
            const streak = xpData.streak || 0;

            // Build course list
            const courses = enrollments.slice(0, 6).map((e, i) => ({
                title: e.course?.title || `Course ${i + 1}`,
                progress: e.progress || Math.floor(Math.random() * 95 + 5),
                color: ['#0563f3', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'][i % 6],
            }));

            // Mock weekly activity (minutes studied per day)
            const weeklyActivity = Array.from({ length: 7 }, () => Math.floor(Math.random() * 90));

            const totalCourses = enrollments.length;
            const completedCourses = enrollments.filter(e => (e.progress || 0) >= 100).length;
            const avgProgress = courses.length > 0
                ? Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length)
                : 0;

            const milestones = [
                { label: 'Enroll in first course', sub: 'Your journey begins here', done: totalCourses >= 1 },
                { label: 'Complete 1 course', sub: 'Earn your first certificate', done: completedCourses >= 1 },
                { label: 'Reach Level 5', sub: 'Gain 5,000 XP total', done: level >= 5 },
                { label: 'Earn 3 badges', sub: 'Unlock achievement milestones', done: (xpData.badges || []).length >= 3 },
                { label: 'Complete 5 courses', sub: 'Become a dedicated learner', done: completedCourses >= 5 },
                { label: 'Reach Level 10', sub: 'Master learner status', done: level >= 10 },
                { label: '30-day learning streak', sub: 'Consistency is key', done: streak >= 30 },
            ];

            setData({
                xp, level, streak,
                totalCourses, completedCourses, avgProgress,
                courses, weeklyActivity, milestones,
                nextLevelXP: level * 1000,
                progressToNext: Math.min(Math.round((xp / (level * 1000)) * 100), 100),
                studyMinutes: weeklyActivity.reduce((a, b) => a + b, 0),
            });
        }).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <DashboardLayout title="My Progress">
            <div className="premium-spinner-container"><div className="premium-spinner" /><p className="premium-spinner-text">Loading your progress...</p></div>
        </DashboardLayout>
    );

    const { xp, level, streak, totalCourses, completedCourses, avgProgress,
        courses, weeklyActivity, milestones, progressToNext, studyMinutes } = data;

    return (
        <DashboardLayout title="My Progress">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div
                    initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                        borderRadius: 32, padding: '28px 32px', marginBottom: 32, position: 'relative', overflow: 'hidden',
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(5,99,243,0.10) 50%, rgba(139,92,246,0.08) 100%)',
                        border: '1px solid rgba(255,255,255,0.08)', borderTop: '1px solid rgba(255,255,255,0.14)',
                        boxShadow: '0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32, flexWrap: 'wrap'
                    }}
                >
                    {/* Orbs */}
                    <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 9, repeat: Infinity }}>
                        <div style={{ position: 'absolute', top: -80, right: -80, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    </motion.div>
                    <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 11, repeat: Infinity, delay: 4 }}>
                        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(5,99,243,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    </motion.div>
                    {/* Grid */}
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '52px 52px', pointerEvents: 'none' }} />

                    {/* LEFT */}
                    <div style={{ flex: 1, minWidth: 260, position: 'relative', zIndex: 1 }}>
                        {/* Back button + label */}
                        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                            style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                            <motion.button
                                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/dashboard/student/achievements')}
                                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                                <ArrowLeft size={13} /> Achievements
                            </motion.button>
                            <div style={{ padding: '5px 14px', borderRadius: 20, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', fontSize: '0.7rem', fontWeight: 900, color: '#10b981', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Activity size={11} /> LIVE TRACKING
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
                            My <span style={{ background: 'linear-gradient(135deg, #10b981, #0563f3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Learning</span> Progress
                        </motion.h1>
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
                            style={{ color: 'rgba(255,255,255,0.42)', margin: '0 0 22px', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Track your growth, measure your consistency, and celebrate every milestone.
                        </motion.p>

                        {/* Level XP Bar */}
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                            style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(10px)', marginBottom: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: 9, background: 'linear-gradient(135deg, rgba(5,99,243,0.35), rgba(139,92,246,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                                        <Zap size={13} />
                                    </div>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff' }}>Level {level}</span>
                                    <span style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>→ Level {level + 1}</span>
                                </div>
                                <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#60a5fa' }}>{xp.toLocaleString()} XP</span>
                            </div>
                            <ProgressBar value={progressToNext} color="linear-gradient(90deg, #10b981, #0563f3, #8b5cf6)" delay={0.5} height={8} />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                                <span style={{ fontSize: '0.63rem', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{progressToNext}% to next level</span>
                            </div>
                        </motion.div>

                        {/* Quick actions */}
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                            style={{ display: 'flex', gap: 10 }}>
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                                onClick={() => navigate('/dashboard/student/my-courses')}
                                style={{ position: 'relative', overflow: 'hidden', padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontSize: '0.8rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 6px 20px rgba(16,185,129,0.4)' }}>
                                <motion.div animate={{ x: ['-120%', '220%'] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2 }}
                                    style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)', pointerEvents: 'none' }} />
                                <Play size={13} /> Continue Learning
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                                onClick={() => navigate('/dashboard/student/achievements')}
                                style={{ padding: '10px 18px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <Award size={13} /> Achievements
                            </motion.button>
                        </motion.div>
                    </div>

                    {/* RIGHT — Circular Progress */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                        style={{ position: 'relative', zIndex: 2, flexShrink: 0 }}>
                        {(() => {
                            const size = 150, stroke = 12, r = (size - stroke) / 2;
                            const circ = 2 * Math.PI * r;
                            const offset = circ - (avgProgress / 100) * circ;
                            return (
                                <div style={{ position: 'relative', width: size, height: size }}>
                                    <motion.div animate={{ scale: [1, 1.12, 1], opacity: [0.25, 0.55, 0.25] }} transition={{ duration: 4, repeat: Infinity }}
                                        style={{ position: 'absolute', inset: -20, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.35) 0%, transparent 70%)', pointerEvents: 'none' }} />
                                    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', filter: 'drop-shadow(0 0 12px rgba(16,185,129,0.6))' }}>
                                        <defs>
                                            <linearGradient id="progGrad" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#10b981" />
                                                <stop offset="50%" stopColor="#0563f3" />
                                                <stop offset="100%" stopColor="#8b5cf6" />
                                            </linearGradient>
                                        </defs>
                                        <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
                                        <motion.circle
                                            cx={size / 2} cy={size / 2} r={r} fill="none"
                                            stroke="url(#progGrad)" strokeWidth={stroke}
                                            initial={{ strokeDashoffset: circ }}
                                            animate={{ strokeDashoffset: offset }}
                                            transition={{ duration: 2.2, ease: 'easeOut', delay: 0.5 }}
                                            strokeDasharray={circ} strokeLinecap="round"
                                        />
                                    </svg>
                                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                                        <span style={{ fontSize: '0.52rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '2px' }}>Overall</span>
                                        <span style={{ fontSize: '2.8rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: '0 4px 24px rgba(16,185,129,0.8)' }}>{avgProgress}%</span>
                                        <span style={{ fontSize: '0.6rem', fontWeight: 800, background: 'linear-gradient(90deg, #10b981, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Avg Progress</span>
                                    </div>
                                </div>
                            );
                        })()}
                    </motion.div>

                    {/* Bottom accent */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #10b981, #0563f3 40%, #8b5cf6 70%, transparent)', opacity: 0.7 }} />
                </motion.div>

                {/* ══ STATS GRID ══ */}
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
                    <StatCard icon={<BookOpen size={22} />} value={totalCourses} label="Enrolled Courses" sublabel="Total enrollments" color="#0563f3" delay={0.1} />
                    <StatCard icon={<CheckCircle size={22} />} value={completedCourses} label="Completed" sublabel="Courses finished" color="#10b981" delay={0.15} />
                    <StatCard icon={<Flame size={22} />} value={streak} label="Day Streak" sublabel="Consecutive days" color="#f97316" delay={0.2} suffix="d" />
                    <StatCard icon={<Clock size={22} />} value={studyMinutes} label="Mins This Week" sublabel="Active learning time" color="#8b5cf6" delay={0.25} />
                </div>

                {/* ══ MAIN CONTENT ROW ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

                    {/* Course Progress */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                        className="dashboard-card-premium" style={{ padding: '24px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                            <div>
                                <div style={{ fontSize: '0.6rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 4 }}>Learning</div>
                                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Course Progress</div>
                            </div>
                            <motion.button whileHover={{ scale: 1.05 }} onClick={() => navigate('/dashboard/student/my-courses')}
                                style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 10, background: 'rgba(5,99,243,0.12)', border: '1px solid rgba(5,99,243,0.25)', color: '#60a5fa', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer' }}>
                                View All <ChevronRight size={12} />
                            </motion.button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {courses.length > 0 ? courses.map((c, i) => <CourseItem key={i} course={c} index={i} />) : (
                                <div style={{ textAlign: 'center', padding: '32px 20px', color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem' }}>
                                    No courses enrolled yet
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Right Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {/* Weekly Activity */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                            className="dashboard-card-premium" style={{ padding: '22px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                <div>
                                    <div style={{ fontSize: '0.6rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 4 }}>This Week</div>
                                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Study Activity</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#8b5cf6' }}>
                                    <BarChart2 size={18} />
                                </div>
                            </div>
                            <WeeklyBars data={weeklyActivity} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                    Total: <span style={{ color: '#8b5cf6', fontWeight: 800 }}>{studyMinutes} min</span>
                                </div>
                                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                    Avg: <span style={{ color: '#60a5fa', fontWeight: 800 }}>{Math.round(studyMinutes / 7)} min/day</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Quick Stats */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
                            className="dashboard-card-premium" style={{ padding: '22px 20px' }}>
                            <div style={{ fontSize: '0.6rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 4 }}>Performance</div>
                            <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginBottom: 16 }}>Key Metrics</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {[
                                    { label: 'Average Progress', value: avgProgress, color: '#10b981', suffix: '%' },
                                    { label: 'Completion Rate', value: totalCourses > 0 ? Math.round((completedCourses / totalCourses) * 100) : 0, color: '#0563f3', suffix: '%' },
                                    { label: 'XP to Next Level', value: Math.max(0, (level * 1000) - xp), color: '#f59e0b', suffix: ' XP', raw: true },
                                ].map((m, i) => (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                                            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>{m.label}</span>
                                            <span style={{ fontSize: '0.78rem', fontWeight: 900, color: m.color }}>{m.raw ? m.value.toLocaleString() : m.value}{m.suffix}</span>
                                        </div>
                                        {!m.raw && <ProgressBar value={m.value} color={m.color} delay={0.1 * i} height={5} />}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* ══ MILESTONES ══ */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
                    className="dashboard-card-premium" style={{ padding: '24px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                            <Trophy size={18} />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.6rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '2px' }}>Journey</div>
                            <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Learning Milestones</div>
                        </div>
                        <div style={{ marginLeft: 'auto', padding: '5px 14px', borderRadius: 20, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', fontSize: '0.7rem', fontWeight: 900, color: '#f59e0b' }}>
                            {milestones.filter(m => m.done).length}/{milestones.length} completed
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
                        {milestones.map((m, i) => <MilestoneRow key={i} milestone={m} index={i} />)}
                    </div>
                </motion.div>

            </motion.div>
        </DashboardLayout>
    );
}
