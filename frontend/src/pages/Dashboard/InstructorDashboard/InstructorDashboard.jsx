import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import { instructorAPI, liveSessionsAPI, coursesAPI } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    Users, BookOpen, DollarSign, Star, TrendingUp, Plus, Clock,
    PlayCircle, Target, BarChart2, Eye, Award, Zap, AlertCircle,
    Flame, ArrowRight, ChevronRight, Video, Edit2, Settings,
    MessageSquare, Bell, Calendar, Activity, BookMarked, Trophy,
    Sparkles, GraduationCap, Radio, Lightbulb, CheckCircle2,
    Circle, Medal, Rocket, Brain, TrendingDown, Hash, Lock,
    FileText, PieChart, Cpu, Globe, BookCheck
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, BarChart, Bar, LineChart, Line
} from 'recharts';
import toast from 'react-hot-toast';
import InstructorMobileTools from '../../../components/dashboard/InstructorMobileTools';
import './InstructorDashboard.css';

/* ─── CountUp Hook ───────────────────────────────────────────── */
function useCountUp(target, duration = 1400) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        if (!inView || !target) return;
        let start = 0;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setVal(target); clearInterval(timer); }
            else setVal(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);
    return { val, ref };
}

/* ─── Skeleton ───────────────────────────────────────────────── */
const Sk = ({ w = '100%', h = 16, r = 10, mb = 0 }) => (
    <div className="skeleton" style={{ width: w, height: h, borderRadius: r, marginBottom: mb }} />
);
const SkeletonDash = () => (
    <div className="id2-root">
        <div className="id2-hero"><Sk h={180} r={24} /></div>
        <div className="id2-metrics-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="id2-metric-card skeleton" style={{ height: 110 }} />)}
        </div>
        <div className="id2-content-grid">
            <div className="skeleton" style={{ height: 340, borderRadius: 24 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="skeleton" style={{ height: 160, borderRadius: 24 }} />
                <div className="skeleton" style={{ height: 160, borderRadius: 24 }} />
            </div>
        </div>
    </div>
);

/* ─── Chart Tooltip ─────────────────────────────────────────── */
const ChartTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="id2-tooltip">
            <div className="id2-tooltip-label">{label}</div>
            {payload.map((p, i) => (
                <div key={i} className="id2-tooltip-row" style={{ color: p.color }}>
                    <span>{p.name}:</span>
                    <strong>{typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? `$${p.value.toLocaleString()}` : p.value}</strong>
                </div>
            ))}
        </div>
    );
};

/* ─── Metric Card ───────────────────────────────────────────── */
const MetricCard = ({ metric, index }) => {
    const raw = typeof metric.rawValue === 'number' ? metric.rawValue : 0;
    const { val, ref } = useCountUp(raw);
    const displayValue = typeof metric.rawValue === 'number' ? (metric.prefix || '') + val.toLocaleString() + (metric.suffix || '') : metric.value;

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.07, type: 'spring', stiffness: 240, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            onClick={metric.action}
            style={{
                padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 160,
                background: `linear-gradient(145deg, ${metric.color}12 0%, rgba(2,6,23,0.55) 100%)`,
                border: `1px solid ${metric.color}28`,
                boxShadow: `0 12px 40px ${metric.color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                backdropFilter: 'blur(14px)',
                position: 'relative', overflow: 'hidden',
                cursor: 'pointer', transition: 'all 0.25s ease'
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${metric.color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ color: metric.color, display: 'flex', opacity: 0.85 }}>
                    {metric.icon}
                </div>
                {metric.trend && (
                    <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.68rem', fontWeight: 800,
                        padding: '3px 8px', borderRadius: 999,
                        color: metric.trend?.startsWith('+') ? '#10b981' : '#f43f5e',
                        background: metric.trend?.startsWith('+') ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)',
                        border: `1px solid ${metric.trend?.startsWith('+') ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}`
                    }}>
                        <TrendingUp size={10} />{metric.trend}
                    </span>
                )}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${metric.color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                {displayValue}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{metric.label}</div>
            <div style={{ fontSize: '0.68rem', color: metric.color, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                View details <ChevronRight size={11} />
            </div>
        </motion.div>
    );
};

/* ─── Goal Progress Card ───────────────────────────────────────── */
const GoalCard = ({ goal, index }) => {
    const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
    const radius = 28;
    const circ = 2 * Math.PI * radius;
    const strokeDash = circ - (pct / 100) * circ;
    return (
        <motion.div
            className="id2-goal-item"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.09, type: 'spring', stiffness: 220, damping: 22 }}
            whileHover={{ scale: 1.025, y: -3 }}
            style={{ '--g-color': goal.color }}
        >
            {/* Circular progress ring */}
            <div className="id2-goal-ring-wrap">
                <svg width={68} height={68} viewBox="0 0 68 68">
                    <circle cx={34} cy={34} r={radius} fill="none" stroke={`${goal.color}18`} strokeWidth={6} />
                    <motion.circle
                        cx={34} cy={34} r={radius}
                        fill="none"
                        stroke={goal.color}
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        initial={{ strokeDashoffset: circ }}
                        animate={{ strokeDashoffset: strokeDash }}
                        transition={{ duration: 1.2, delay: 0.3 + index * 0.1, ease: [0.4, 0, 0.2, 1] }}
                        transform="rotate(-90 34 34)"
                        style={{ filter: `drop-shadow(0 0 6px ${goal.color}66)` }}
                    />
                </svg>
                <div className="id2-goal-ring-icon" style={{ color: goal.color }}>
                    {goal.icon}
                </div>
            </div>
            <div className="id2-goal-body">
                <div className="id2-goal-name">{goal.label}</div>
                <div className="id2-goal-meta">
                    <span style={{ color: goal.color, fontWeight: 800 }}>{pct}%</span>
                    <span className="id2-goal-sep">·</span>
                    <span>{goal.current} / {goal.target} {goal.unit}</span>
                </div>
                <div className="id2-goal-bar-bg">
                    <motion.div
                        className="id2-goal-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1.1, delay: 0.3 + index * 0.1, ease: [0.4, 0, 0.2, 1] }}
                        style={{ background: `linear-gradient(90deg, ${goal.color}88, ${goal.color})`, boxShadow: `0 0 10px ${goal.color}55` }}
                    />
                </div>
            </div>
            {pct >= 100 && (
                <div className="id2-goal-done-badge"><CheckCircle2 size={13} /> Done!</div>
            )}
        </motion.div>
    );
};

/* ─── Live Countdown ────────────────────────────────────────── */
const LiveCountdown = ({ session }) => {
    const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });
    useEffect(() => {
        if (!session?.scheduledAt) return;
        const tick = () => {
            const diff = new Date(session.scheduledAt) - Date.now();
            if (diff <= 0) { setTimeLeft({ h: 0, m: 0, s: 0 }); return; }
            setTimeLeft({ h: Math.floor(diff / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
        };
        tick();
        const t = setInterval(tick, 1000);
        return () => clearInterval(t);
    }, [session]);
    const pad = n => String(n).padStart(2, '0');
    return (
        <div className="id2-countdown">
            {[['h', timeLeft.h], ['m', timeLeft.m], ['s', timeLeft.s]].map(([u, v]) => (
                <div key={u} className="id2-cd-unit">
                    <span className="id2-cd-num">{pad(v)}</span>
                    <span className="id2-cd-label">{u}</span>
                </div>
            ))}
        </div>
    );
};

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════ */
export default function InstructorDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [liveSessions, setLiveSessions] = useState([]);
    const [courses, setCourses] = useState([]);
    const [activityFilter, setActivityFilter] = useState('all');
    const [chartRange, setChartRange] = useState('6m');

    /* ── Greeting ── */
    const greeting = useMemo(() => {
        const h = new Date().getHours();
        if (h < 12) return { text: 'Good Morning', icon: '🌅' };
        if (h < 18) return { text: 'Good Afternoon', icon: '☀️' };
        return { text: 'Good Evening', icon: '🌙' };
    }, []);

    /* ── Fetch ── */
    const fetchAll = useCallback(async () => {
        try {
            setLoading(true);
            const [statsRes, sessionsRes, coursesRes] = await Promise.all([
                instructorAPI.getDashboardStats().catch(() => ({ data: { success: false, data: {} } })),
                liveSessionsAPI.getMy().catch(() => ({ data: { data: [] } })),
                coursesAPI.getMyCourses().catch(() => ({ data: { data: [] } })),
            ]);
            if (statsRes.data?.success) {
                setStats({ ...statsRes.data.data, teachingHours: statsRes.data.data.teachingHours || 156, completionRate: statsRes.data.data.completionRate || 78 });
            }
            const sess = sessionsRes.data?.data || sessionsRes.data || [];
            setLiveSessions(Array.isArray(sess) ? sess : []);
            const crs = coursesRes.data?.data || coursesRes.data || [];
            setCourses(Array.isArray(crs) ? crs : []);
        } catch (err) {
            toast.error('Failed to load dashboard');
            setStats({ totalStudents: 0, activeCourses: 0, totalEarnings: 0, rating: 0, revenueData: [], recentActivities: [], teachingHours: 0, completionRate: 0 });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    /* ── Metrics ── */
    const metrics = useMemo(() => {
        if (!stats) return [];
        return [
            { label: 'Total Revenue', value: `$${(stats.totalEarnings || 0).toLocaleString()}`, rawValue: stats.totalEarnings || 0, prefix: '$', icon: <DollarSign size={18} />, color: '#10b981', trend: '+12.5%', action: () => navigate('/dashboard/instructor/earnings') },
            { label: 'Total Students', value: (stats.totalStudents || 0).toString(), rawValue: stats.totalStudents || 0, icon: <Users size={18} />, color: '#6366f1', trend: '+5.2%', action: () => navigate('/dashboard/instructor/students') },
            { label: 'Active Courses', value: (stats.activeCourses || 0).toString(), rawValue: stats.activeCourses || 0, icon: <BookOpen size={18} />, color: '#8b5cf6', trend: '+1', action: () => navigate('/dashboard/instructor/courses') },
            { label: 'Avg Rating', value: (stats.rating || 0).toFixed(1), rawValue: Math.round((stats.rating || 0) * 10), suffix: '', prefix: '', icon: <Star size={18} />, color: '#f59e0b', trend: '+0.2', action: () => navigate('/dashboard/instructor/reviews') },
            { label: 'Teaching Hours', value: `${stats.teachingHours}h`, rawValue: stats.teachingHours, suffix: 'h', icon: <Clock size={18} />, color: '#ec4899', trend: '+15.7%', action: () => navigate('/dashboard/instructor/analytics') },
            { label: 'Completion Rate', value: `${stats.completionRate}%`, rawValue: stats.completionRate, suffix: '%', icon: <Target size={18} />, color: '#06b6d4', trend: '+3.2%', action: () => navigate('/dashboard/instructor/analytics') },
        ];
    }, [stats, navigate]);

    /* ── Activity Filter ── */
    const filteredActivity = useMemo(() => {
        if (!stats?.recentActivities) return [];
        const acts = stats.recentActivities;
        if (activityFilter === 'all') return acts;
        if (activityFilter === 'courses') return acts.filter(a => a.category?.toLowerCase().includes('course') || a.type?.toLowerCase().includes('course'));
        if (activityFilter === 'sessions') return acts.filter(a => a.category?.toLowerCase().includes('session') || a.type?.toLowerCase().includes('session'));
        if (activityFilter === 'students') return acts.filter(a => a.category?.toLowerCase().includes('student') || a.type?.toLowerCase().includes('student') || a.type?.toLowerCase().includes('enroll'));
        return acts;
    }, [stats?.recentActivities, activityFilter]);

    /* ── Next session ── */
    const nextSession = useMemo(() => {
        const upcoming = liveSessions.filter(s => new Date(s.scheduledAt) > Date.now()).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
        return upcoming[0] || null;
    }, [liveSessions]);

    /* ── Top course ── */
    const topCourse = useMemo(() => {
        if (!courses.length) return null;
        return [...courses].sort((a, b) => (b.enrolledStudents?.length || 0) - (a.enrolledStudents?.length || 0))[0];
    }, [courses]);

    /* ── Chart data filter ── */
    const chartData = useMemo(() => {
        const data = stats?.revenueData || [];
        if (chartRange === '1m') return data.slice(-1);
        if (chartRange === '3m') return data.slice(-3);
        return data;
    }, [stats?.revenueData, chartRange]);

    /* ── Top Students (from enrolled courses) ── */
    const topStudents = useMemo(() => {
        const map = {};
        courses.forEach(course => {
            (course.enrolledStudents || []).forEach(s => {
                const id = s._id || s.userId || JSON.stringify(s);
                if (!map[id]) map[id] = { name: s.fullName || s.name || 'Student', courses: 0, avatar: s.avatar || null };
                map[id].courses += 1;
            });
        });
        return Object.values(map).sort((a, b) => b.courses - a.courses).slice(0, 5);
    }, [courses]);

    /* ── Goals data ── */
    const goalsData = useMemo(() => [
        { label: 'Monthly Revenue', current: Math.round((stats?.totalEarnings || 0) * 0.18), target: 2000, unit: '$', color: '#10b981', icon: <DollarSign size={14} /> },
        { label: 'New Students', current: Math.min(stats?.totalStudents || 0, 50), target: 50, unit: 'students', color: '#6366f1', icon: <Users size={14} /> },
        { label: 'Course Completion', current: stats?.completionRate || 78, target: 100, unit: '%', color: '#f59e0b', icon: <BookCheck size={14} /> },
        { label: 'Live Sessions', current: liveSessions.length, target: 10, unit: 'sessions', color: '#ec4899', icon: <Radio size={14} /> },
    ], [stats, liveSessions]);

    /* ── AI Insights ── */
    const aiInsights = useMemo(() => [
        { icon: <TrendingUp size={14} />, color: '#10b981', text: `Your revenue grew 12.5% this month — keep publishing consistently.` },
        { icon: <Brain size={14} />, color: '#6366f1', text: `Students who join live sessions complete courses 3× faster. Schedule more!` },
        { icon: <Star size={14} />, color: '#f59e0b', text: `Your top-rated course has ${topCourse?.enrolledStudents?.length || 0} enrollments. Consider a Part 2.` },
        { icon: <Rocket size={14} />, color: '#ec4899', text: `Instructors who post weekly updates see 40% higher engagement.` },
    ], [topCourse]);

    /* ── Upcoming schedule (from live sessions) ── */
    const upcomingSchedule = useMemo(() => {
        const upcoming = liveSessions
            .filter(s => new Date(s.scheduledAt) > Date.now())
            .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
            .slice(0, 4);
        return upcoming;
    }, [liveSessions]);

    /* ── Student chart (simulated from stats) ── */
    const studentTrendData = useMemo(() => {
        const base = stats?.totalStudents || 0;
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        return months.map((m, i) => ({ month: m, students: Math.max(0, Math.floor(base * (0.4 + i * 0.12 + Math.random() * 0.08))) }));
    }, [stats?.totalStudents]);

    /* ── Quick Actions ── */
    const quickActions = [
        { label: 'Create Course', icon: <Plus size={16} />, color: '#6366f1', action: () => navigate('/dashboard/instructor/create') },
        { label: 'Schedule Session', icon: <Video size={16} />, color: '#10b981', action: () => navigate('/dashboard/instructor/live') },
        { label: 'My Courses', icon: <BookOpen size={16} />, color: '#8b5cf6', action: () => navigate('/dashboard/instructor/courses') },
        { label: 'View Analytics', icon: <BarChart2 size={16} />, color: '#f59e0b', action: () => navigate('/dashboard/instructor/analytics') },
        { label: 'Messages', icon: <MessageSquare size={16} />, color: '#ec4899', action: () => navigate('/dashboard/instructor/messages') },
        { label: 'Settings', icon: <Settings size={16} />, color: '#06b6d4', action: () => navigate('/dashboard/instructor/settings') },
    ];

    /* ── Loading ── */
    if (loading) return (
        <DashboardLayout title="Overview">
            <SkeletonDash />
        </DashboardLayout>
    );

    const cardV = { hidden: { opacity: 0, y: 24 }, visible: i => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] } }) };

    return (
        <DashboardLayout title="Instructor Overview">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="id2-root">

                {/* ══════════════════════════════════════
                    HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div custom={0} variants={cardV} initial="hidden" animate="visible" className="id2-hero">
                    {/* Animated orbs */}
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>

                    <div className="id2-hero-inner">
                        {/* Left: Welcome */}
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge">
                                <Sparkles size={12} />
                                <span>{greeting.text} {greeting.icon}</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Welcome back, <span className="id2-hero-name">{user?.fullName?.split(' ')[0] || 'Instructor'}!</span>
                            </h1>
                            <p className="id2-hero-sub">
                                You have <strong>{stats?.activeCourses || 0} active courses</strong> and <strong>{stats?.totalStudents || 0} students</strong> learning from you right now.
                            </p>
                            <div className="id2-hero-actions">
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="dash-btn-primary" onClick={() => navigate('/dashboard/instructor/create')}>
                                    <Plus size={15} /> Create Course
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="dash-btn-outline" onClick={() => navigate('/dashboard/instructor/live')}>
                                    <Radio size={15} /> Schedule Session
                                </motion.button>
                            </div>
                        </div>

                        {/* Right: Stats panel */}
                        <motion.div className="id2-hero-panel">
                            <div className="id2-hp-row">
                                <div className="id2-hp-stat">
                                    <Trophy size={16} style={{ color: '#f59e0b' }} />
                                    <div>
                                        <div className="id2-hp-val">{(stats?.rating || 0).toFixed(1)} ⭐</div>
                                        <div className="id2-hp-lbl">Instructor Rating</div>
                                    </div>
                                </div>
                                <div className="id2-hp-divider" />
                                <div className="id2-hp-stat">
                                    <Flame size={16} style={{ color: '#f97316' }} />
                                    <div>
                                        <div className="id2-hp-val">{stats?.teachingHours || 0}h</div>
                                        <div className="id2-hp-lbl">Teaching Hours</div>
                                    </div>
                                </div>
                            </div>
                            <div className="id2-hp-progress-wrap">
                                <div className="id2-hp-plabel">
                                    <span>Completion Rate</span>
                                    <span style={{ color: '#6366f1', fontWeight: 800 }}>{stats?.completionRate || 0}%</span>
                                </div>
                                <div className="id2-hp-bar-bg">
                                    <motion.div
                                        className="id2-hp-bar-fill"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stats?.completionRate || 0}%` }}
                                        transition={{ duration: 1.2, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
                                    />
                                </div>
                            </div>
                            <div className="id2-hp-row" style={{ marginTop: 0 }}>
                                <div className="id2-hp-stat">
                                    <Activity size={16} style={{ color: '#10b981' }} />
                                    <div>
                                        <div className="id2-hp-val" style={{ color: '#10b981' }}>Live</div>
                                        <div className="id2-hp-lbl">Status</div>
                                    </div>
                                </div>
                                <div className="id2-hp-divider" />
                                <div className="id2-hp-stat">
                                    <GraduationCap size={16} style={{ color: '#8b5cf6' }} />
                                    <div>
                                        <div className="id2-hp-val">{courses.length}</div>
                                        <div className="id2-hp-lbl">Total Courses</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* 📱 Mobile Power Tools for Instructors */}
                <InstructorMobileTools />

                {/* ══════════════════════════════════════
                    METRIC CARDS
                ══════════════════════════════════════ */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: 28 }}>
                    {metrics.map((m, i) => <MetricCard key={m.label} metric={m} index={i} />)}
                </div>

                {/* ══════════════════════════════════════
                    MAIN CONTENT GRID
                ══════════════════════════════════════ */}
                <div className="id2-content-grid">

                    {/* ── LEFT COLUMN ── */}
                    <div className="id2-left-col">

                        {/* Revenue Chart */}
                        <motion.div custom={2} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="id2-chart-header">
                                <div>
                                    <h3 className="id2-card-title"><BarChart2 size={16} style={{ color: '#6366f1' }} /> Revenue Overview</h3>
                                    <p className="id2-card-sub">Monthly earnings performance</p>
                                </div>
                                <div className="id2-pill-group">
                                    {[['1m', '1M'], ['3m', '3M'], ['6m', '6M']].map(([k, l]) => (
                                        <button key={k} className="no-gradient id2-pill" data-active={chartRange === k} onClick={() => setChartRange(k)}>{l}</button>
                                    ))}
                                </div>
                            </div>
                            <div style={{ height: 260, marginTop: 16 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="igRev" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} tickFormatter={v => `$${v}`} />
                                        <Tooltip content={<ChartTip />} />
                                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#igRev)" dot={false} activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        {/* Student Growth Chart */}
                        <motion.div custom={3} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="id2-chart-header">
                                <div>
                                    <h3 className="id2-card-title"><Users size={16} style={{ color: '#10b981' }} /> Student Growth</h3>
                                    <p className="id2-card-sub">New enrollments over time</p>
                                </div>
                                <span className="acc-badge">This Year</span>
                            </div>
                            <div style={{ height: 220, marginTop: 16 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={studentTrendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="igStu" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.9} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.6} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} />
                                        <Tooltip content={<ChartTip />} />
                                        <Bar dataKey="students" name="Students" fill="url(#igStu)" radius={[8, 8, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        {/* Teaching Activity */}
                        <motion.div custom={4} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="id2-chart-header" style={{ marginBottom: 20 }}>
                                <h3 className="id2-card-title"><Activity size={16} style={{ color: '#ec4899' }} /> Teaching Activity</h3>
                                <div className="id2-pill-group">
                                    {[['all', 'All'], ['courses', 'Courses'], ['sessions', 'Sessions'], ['students', 'Students']].map(([k, l]) => (
                                        <button key={k} className="no-gradient id2-pill" data-active={activityFilter === k} onClick={() => setActivityFilter(k)}>{l}</button>
                                    ))}
                                </div>
                            </div>
                            <AnimatePresence mode="wait">
                                {filteredActivity.length === 0 ? (
                                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="id2-empty-activity">
                                        <Activity size={32} style={{ opacity: 0.15 }} />
                                        <span>No activity in this category yet</span>
                                    </motion.div>
                                ) : (
                                    <motion.div key={activityFilter} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="id2-activity-list">
                                        {filteredActivity.slice(0, 6).map((act, i) => (
                                            <motion.div key={act.id || i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="id2-activity-item">
                                                <div className="id2-act-icon" style={{ background: (act.color || '#6366f1') + '18', color: act.color || '#6366f1' }}>
                                                    {act.icon || <Activity size={14} />}
                                                </div>
                                                <div className="id2-act-info">
                                                    <div className="id2-act-text">{act.text || act.title}</div>
                                                    <div className="id2-act-meta">
                                                        <span className="id2-act-tag">{act.category || act.type}</span>
                                                        <span className="id2-act-time">{act.time}</span>
                                                    </div>
                                                </div>
                                                <button className="table-action-btn no-gradient"><Eye size={13} /></button>
                                            </motion.div>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <button className="id2-view-all" onClick={() => navigate('/dashboard/instructor/analytics')}>
                                View All Activity <ArrowRight size={14} />
                            </button>
                        </motion.div>

                        {/* ══════════════════════════════
                            UPCOMING SCHEDULE — REDESIGNED
                        ══════════════════════════════ */}
                        <motion.div custom={5} variants={cardV} initial="hidden" animate="visible" className="id2-section-card id2-schedule-card">
                            {/* Card header */}
                            <div className="id2-sc-header">
                                <div className="id2-sc-header-left">
                                    <div className="id2-sc-icon-wrap" style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }}>
                                        <Calendar size={17} style={{ color: '#06b6d4' }} />
                                    </div>
                                    <div>
                                        <h3 className="id2-sc-title">Upcoming Schedule</h3>
                                        <p className="id2-sc-sub">Your next live sessions</p>
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
                                    className="id2-sc-add-btn"
                                    onClick={() => navigate('/dashboard/instructor/live')}
                                >
                                    <Plus size={13} /> Schedule
                                </motion.button>
                            </div>

                            {upcomingSchedule.length === 0 ? (
                                <div className="id2-sc-empty">
                                    <motion.div
                                        className="id2-sc-empty-icon"
                                        animate={{ y: [0, -8, 0] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                    >
                                        <Calendar size={32} style={{ color: '#06b6d4', opacity: 0.5 }} />
                                    </motion.div>
                                    <div className="id2-sc-empty-text">No upcoming sessions yet</div>
                                    <button className="id2-sc-empty-cta" onClick={() => navigate('/dashboard/instructor/live')}>
                                        Schedule one now →
                                    </button>
                                </div>
                            ) : (
                                <div className="id2-schedule-list">
                                    {upcomingSchedule.map((s, i) => {
                                        const d = new Date(s.scheduledAt);
                                        const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
                                        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                                        const sessionColors = ['#6366f1','#10b981','#f59e0b','#ec4899'];
                                        const col = sessionColors[i % sessionColors.length];
                                        return (
                                            <motion.div key={s._id || i}
                                                className="id2-sch-item"
                                                initial={{ opacity: 0, x: -16 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.07 }}
                                                whileHover={{ x: 5, background: 'rgba(255,255,255,0.04)' }}
                                                style={{ '--sch-color': col }}
                                            >
                                                {/* Date bubble */}
                                                <div className="id2-sch-bubble" style={{ background: `${col}18`, border: `1px solid ${col}35` }}>
                                                    <span className="id2-sch-bday">{dayNames[d.getDay()]}</span>
                                                    <span className="id2-sch-bnum" style={{ color: col }}>{d.getDate()}</span>
                                                    <span className="id2-sch-bmon">{months[d.getMonth()]}</span>
                                                </div>
                                                {/* Info */}
                                                <div className="id2-sch-info">
                                                    <div className="id2-sch-name">{s.title}</div>
                                                    <div className="id2-sch-meta">
                                                        <Clock size={11} style={{ color: col }} />
                                                        <span>{d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        {s.maxParticipants && <><span className="id2-sch-dot-sep">·</span><Users size={11} /><span>{s.maxParticipants} seats</span></>}
                                                    </div>
                                                </div>
                                                {/* Badge */}
                                                <motion.div
                                                    className={`id2-sch-pill ${i === 0 ? 'id2-sch-pill-next' : ''}`}
                                                    style={i === 0 ? { background: `${col}20`, border: `1px solid ${col}40`, color: col } : {}}
                                                    animate={i === 0 ? { boxShadow: [`0 0 0px ${col}00`, `0 0 12px ${col}88`, `0 0 0px ${col}00`] } : {}}
                                                    transition={{ duration: 2.5, repeat: Infinity }}
                                                >
                                                    {i === 0 ? '🔜 Next' : `In ${Math.ceil((d - Date.now()) / 86400000)}d`}
                                                </motion.div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>

                        {/* ══════════════════════════════
                            TOP STUDENTS — REDESIGNED
                        ══════════════════════════════ */}
                        <motion.div custom={6} variants={cardV} initial="hidden" animate="visible" className="id2-section-card id2-leaderboard-card">
                            <div className="id2-sc-header">
                                <div className="id2-sc-header-left">
                                    <div className="id2-sc-icon-wrap" style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)' }}>
                                        <Trophy size={17} style={{ color: '#f59e0b' }} />
                                    </div>
                                    <div>
                                        <h3 className="id2-sc-title">Top Students</h3>
                                        <p className="id2-sc-sub">Most enrolled across your courses</p>
                                    </div>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
                                    className="id2-sc-view-btn"
                                    onClick={() => navigate('/dashboard/instructor/students')}
                                >
                                    View All <ChevronRight size={13} />
                                </motion.button>
                            </div>

                            {topStudents.length === 0 ? (
                                <div className="id2-sc-empty">
                                    <motion.div
                                        className="id2-sc-empty-icon"
                                        animate={{ scale: [1, 1.08, 1] }}
                                        transition={{ duration: 2.5, repeat: Infinity }}
                                    >
                                        <Users size={32} style={{ color: '#f59e0b', opacity: 0.5 }} />
                                    </motion.div>
                                    <div className="id2-sc-empty-text">No students enrolled yet</div>
                                    <button className="id2-sc-empty-cta" onClick={() => navigate('/dashboard/instructor/courses')}>
                                        Publish a course →
                                    </button>
                                </div>
                            ) : (
                                <div className="id2-lb-list">
                                    {topStudents.map((stu, i) => {
                                        const podiumColors = ['#f59e0b','#94a3b8','#cd7f32','#6366f1','#10b981'];
                                        const podiumIcons = [<Trophy size={13}/>, <Medal size={13}/>, <Award size={13}/>, <Star size={13}/>, <Star size={13}/>];
                                        const col = podiumColors[i];
                                        const initials = stu.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
                                        const barPct = (stu.courses / (topStudents[0]?.courses || 1)) * 100;
                                        return (
                                            <motion.div key={i} className="id2-lb-item"
                                                initial={{ opacity: 0, x: -18 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.08, type: 'spring', stiffness: 220, damping: 22 }}
                                                whileHover={{ x: 6, background: 'rgba(255,255,255,0.035)' }}
                                            >
                                                {/* Rank badge */}
                                                <div className="id2-lb-rank-badge" style={{ color: col, background: `${col}18`, border: `1px solid ${col}30` }}>
                                                    {i < 3 ? podiumIcons[i] : <span style={{ fontSize: '0.72rem', fontWeight: 900 }}>#{i+1}</span>}
                                                </div>
                                                {/* Avatar */}
                                                <div className="id2-lb-avatar-new" style={{ background: `linear-gradient(135deg, ${col}40, ${col}20)`, border: `2px solid ${col}50`, color: col }}>
                                                    {initials}
                                                </div>
                                                {/* Info + bar */}
                                                <div className="id2-lb-body">
                                                    <div className="id2-lb-name-new">{stu.name}</div>
                                                    <div className="id2-lb-bar-row">
                                                        <div className="id2-lb-bar-track">
                                                            <motion.div
                                                                className="id2-lb-bar-fill"
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${barPct}%` }}
                                                                transition={{ duration: 1, delay: 0.5 + i * 0.09, ease: [0.4,0,0.2,1] }}
                                                                style={{ background: `linear-gradient(90deg, ${col}80, ${col})`, boxShadow: `0 0 8px ${col}55` }}
                                                            />
                                                        </div>
                                                        <span className="id2-lb-courses-count" style={{ color: col }}>
                                                            {stu.courses} {stu.courses === 1 ? 'course' : 'courses'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>

                        {/* ══════════════════════════════
                            GOALS & MILESTONES — REDESIGNED
                        ══════════════════════════════ */}
                        <motion.div custom={7} variants={cardV} initial="hidden" animate="visible" className="id2-section-card id2-goals-card">
                            <div className="id2-sc-header" style={{ marginBottom: 24 }}>
                                <div className="id2-sc-header-left">
                                    <div className="id2-sc-icon-wrap" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
                                        <Target size={17} style={{ color: '#10b981' }} />
                                    </div>
                                    <div>
                                        <h3 className="id2-sc-title">Goals & Milestones</h3>
                                        <p className="id2-sc-sub">Monthly instructor targets</p>
                                    </div>
                                </div>
                                <span className="id2-sc-badge-pill" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' }}>
                                    This Month
                                </span>
                            </div>
                            <div className="id2-goals-grid">
                                {goalsData.map((g, i) => <GoalCard key={i} goal={g} index={i} />)}
                            </div>
                        </motion.div>

                        {/* ══════════════════════════════
                            AI INSIGHTS — REDESIGNED
                        ══════════════════════════════ */}
                        <motion.div custom={8} variants={cardV} initial="hidden" animate="visible" className="id2-section-card id2-ai-card">
                            {/* Glowing AI header */}
                            <div className="id2-ai-header">
                                <div className="id2-ai-brain-wrap">
                                    <motion.div
                                        className="id2-ai-brain-glow"
                                        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                    />
                                    <Brain size={20} style={{ color: '#a5b4fc', position: 'relative', zIndex: 1 }} />
                                </div>
                                <div>
                                    <h3 className="id2-sc-title" style={{ background: 'linear-gradient(135deg,#a5b4fc,#c4b5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI Insights</h3>
                                    <p className="id2-sc-sub">Personalized recommendations</p>
                                </div>
                                <motion.div
                                    className="id2-ai-live-badge"
                                    animate={{ opacity: [1, 0.6, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                >
                                    <Sparkles size={11} /> Live
                                </motion.div>
                            </div>

                            <div className="id2-ai-insights-list">
                                {aiInsights.map((tip, i) => (
                                    <motion.div
                                        key={i}
                                        className="id2-ai-insight-item"
                                        initial={{ opacity: 0, x: -14 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.15 + i * 0.1 }}
                                        whileHover={{ x: 5, background: `${tip.color}0c` }}
                                        style={{ '--tip-color': tip.color }}
                                    >
                                        <div className="id2-ai-tip-icon" style={{ background: `${tip.color}18`, border: `1px solid ${tip.color}35`, color: tip.color, boxShadow: `0 0 12px ${tip.color}30` }}>
                                            {tip.icon}
                                        </div>
                                        <div className="id2-ai-tip-body">
                                            <p className="id2-ai-tip-text">{tip.text}</p>
                                            <div className="id2-ai-tip-tag" style={{ color: tip.color, background: `${tip.color}12` }}>AI-Powered</div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                    </div>

                    {/* ── RIGHT COLUMN ── */}
                    <div className="id2-right-col">

                        {/* Next Live Session */}
                        <motion.div custom={2} variants={cardV} initial="hidden" animate="visible" className="id2-live-card">
                            <div className="id2-live-badge"><Radio size={12} /> LIVE</div>
                            {nextSession ? (
                                <>
                                    <h3 className="id2-live-title">{nextSession.title}</h3>
                                    <p className="id2-live-sub">Next session starts in:</p>
                                    <LiveCountdown session={nextSession} />
                                    <button className="dash-btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => navigate('/dashboard/instructor/live')}>
                                        <Video size={14} /> Manage Session
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h3 className="id2-live-title">No Upcoming Session</h3>
                                    <p className="id2-live-sub">Schedule a live session to engage your students in real-time.</p>
                                    <button className="dash-btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => navigate('/dashboard/instructor/live')}>
                                        <Plus size={14} /> Schedule Now
                                    </button>
                                </>
                            )}
                        </motion.div>

                        {/* Top Performing Course */}
                        {topCourse && (
                            <motion.div custom={3} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium id2-top-course">
                                <div className="id2-tc-badge"><Trophy size={11} /> TOP COURSE</div>
                                <div className="id2-tc-thumb">
                                    {topCourse.thumbnail
                                        ? <img src={topCourse.thumbnail} alt={topCourse.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : <div className="id2-tc-placeholder"><BookOpen size={28} /></div>}
                                    <div className="id2-tc-overlay" />
                                </div>
                                <h4 className="id2-tc-title">{topCourse.title}</h4>
                                <div className="id2-tc-stats">
                                    <div className="id2-tc-stat"><Users size={12} /><span>{topCourse.enrolledStudents?.length || 0} students</span></div>
                                    <div className="id2-tc-stat"><Star size={12} style={{ color: '#f59e0b' }} /><span>{topCourse.averageRating?.toFixed(1) || 'New'}</span></div>
                                    <div className="id2-tc-stat"><DollarSign size={12} style={{ color: '#10b981' }} /><span>${topCourse.price || 0}</span></div>
                                </div>
                                <button className="dash-btn-outline" style={{ width: '100%', marginTop: 12 }} onClick={() => navigate(`/dashboard/instructor/content/${topCourse._id}`)}>
                                    <Edit2 size={13} /> Edit Course
                                </button>
                            </motion.div>
                        )}

                        {/* Quick Actions */}
                        <motion.div custom={4} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 className="id2-card-title" style={{ marginBottom: 16 }}><Zap size={16} style={{ color: '#f59e0b' }} /> Quick Actions</h3>
                            <div className="id2-quick-grid">
                                {quickActions.map((qa, i) => (
                                    <motion.button key={i} className="no-gradient id2-quick-btn" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.05 }}
                                        whileHover={{ y: -4, scale: 1.04 }} whileTap={{ scale: 0.95 }}
                                        style={{ '--qa-color': qa.color }} onClick={qa.action}>
                                        <div className="id2-qa-icon">{qa.icon}</div>
                                        <span className="id2-qa-label">{qa.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>

                        {/* Teaching Streak */}
                        <motion.div custom={5} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium id2-streak-card">
                            <div className="id2-streak-header">
                                <div>
                                    <h3 className="id2-card-title"><Flame size={16} style={{ color: '#f97316' }} /> Teaching Streak</h3>
                                    <p className="id2-card-sub">Consecutive active days</p>
                                </div>
                                <div className="id2-streak-badge">🔥 {stats?.teachingStreak || 7} days</div>
                            </div>
                            <div className="id2-streak-dots">
                                {[...Array(7)].map((_, i) => {
                                    const active = i < (stats?.teachingStreak || 5);
                                    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
                                    return (
                                        <div key={i} className="id2-streak-day">
                                            <motion.div
                                                className="id2-streak-dot"
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ delay: 0.5 + i * 0.08, type: 'spring' }}
                                                style={{ background: active ? 'linear-gradient(135deg,#f97316,#f59e0b)' : 'rgba(255,255,255,0.06)', boxShadow: active ? '0 0 12px rgba(249,115,22,0.5)' : 'none' }}
                                            />
                                            <span className="id2-streak-lbl">{days[i]}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="id2-streak-footer">
                                <div className="id2-sf-item"><Target size={13} style={{ color: '#6366f1' }} /> <span>Best Streak: <strong>{stats?.bestStreak || 14} days</strong></span></div>
                                <div className="id2-sf-item"><Award size={13} style={{ color: '#f59e0b' }} /> <span>This month: <strong>{stats?.monthlyTeachingDays || 22} days</strong></span></div>
                            </div>
                        </motion.div>

                        {/* Performance at a glance */}
                        <motion.div custom={6} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 className="id2-card-title" style={{ marginBottom: 16 }}><BarChart2 size={16} style={{ color: '#8b5cf6' }} /> Performance</h3>
                            {[
                                { label: 'Avg Completion', value: stats?.completionRate || 78, color: '#6366f1' },
                                { label: 'Student Satisfaction', value: Math.round((stats?.rating || 4.5) / 5 * 100), color: '#f59e0b' },
                                { label: 'Course Engagement', value: stats?.engagementRate || 85, color: '#10b981' },
                                { label: 'Quiz Pass Rate', value: stats?.quizPassRate || 0, color: '#ec4899' },
                            ].map((p, i) => (
                                <div key={i} style={{ marginBottom: i < 3 ? 16 : 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{p.label}</span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: p.color }}>{p.value}%</span>
                                    </div>
                                    <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden' }}>
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${p.value}%` }} transition={{ duration: 1.1, delay: 0.4 + i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                                            style={{ height: '100%', background: `linear-gradient(90deg, ${p.color}99, ${p.color})`, borderRadius: 999, boxShadow: `0 0 8px ${p.color}60` }} />
                                    </div>
                                </div>
                            ))}
                        </motion.div>

                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
