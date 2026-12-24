import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from 'recharts';
import {
    Users, DollarSign, BookOpen, Activity, UserPlus, TrendingUp, AlertCircle,
    Shield, Loader2, ChevronRight, ArrowRight, Settings, BarChart2, Bell,
    Sparkles, ShieldCheck, Zap, Globe, Server, Eye, Target, Star,
    CheckCircle, XCircle, Clock, Flame, Award, RefreshCw, Database, X, Trash2,
    Brain, FileSearch, Copy, Download, Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, aiAPI, recycleBinAPI } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import toast from 'react-hot-toast';
import AdminMobileTools from '../../../components/dashboard/AdminMobileTools';
import './AdminDashboard.css';

/* ── CountUp Hook ── */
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

/* ── Skeleton ── */
const Sk = ({ w = '100%', h = 16, r = 10, mb = 0 }) => (
    <div className="skeleton" style={{ width: w, height: h, borderRadius: r, marginBottom: mb }} />
);
const SkeletonDash = () => (
    <div className="ad-root">
        <div className="ad-hero"><Sk h={180} r={24} /></div>
        <div className="ad-metrics-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="ad-metric-card skeleton" style={{ height: 110 }} />)}
        </div>
        <div className="ad-content-grid">
            <div className="skeleton" style={{ height: 340, borderRadius: 24 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="skeleton" style={{ height: 160, borderRadius: 24 }} />
                <div className="skeleton" style={{ height: 160, borderRadius: 24 }} />
            </div>
        </div>
    </div>
);

/* ── Chart Tooltip ── */
const ChartTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="ad-tooltip">
            <div className="ad-tooltip-label">{label}</div>
            {payload.map((p, i) => (
                <div key={i} className="ad-tooltip-row" style={{ color: p.color }}>
                    <span>{p.name}:</span>
                    <strong>{typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? `$${p.value.toLocaleString()}` : p.value}</strong>
                </div>
            ))}
        </div>
    );
};

/* ── Metric Card ── */
const MetricCard = ({ metric, index }) => {
    const raw = typeof metric.rawValue === 'number' ? metric.rawValue : 0;
    const { val, ref } = useCountUp(raw);
    const displayValue = typeof metric.rawValue === 'number'
        ? (metric.prefix || '') + val.toLocaleString() + (metric.suffix || '')
        : metric.value;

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

/* ─── Recycle Bin Widget ────────────────────────────────── */
const RecycleBinWidget = ({ count, onClick }) => {
    const hasItems = count > 0;
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            whileHover={{ y: -6, scale: 1.015, transition: { duration: 0.25 } }}
            onClick={onClick}
            style={{
                background: 'rgba(255,255,255,0.025)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
                borderRadius: 28, padding: '22px 24px',
                border: hasItems ? '1px solid rgba(244,63,94,0.3)' : '1px solid rgba(255,255,255,0.07)',
                cursor: 'pointer', position: 'relative', overflow: 'hidden',
                boxShadow: hasItems ? '0 8px 32px rgba(244,63,94,0.12)' : '0 4px 20px rgba(0,0,0,0.15)',
            }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(244,63,94,0.5), rgba(99,102,241,0.4), transparent)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: -50, right: -50, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(244,63,94,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{ width: 60, height: 60, borderRadius: 18, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e', boxShadow: '0 8px 24px rgba(244,63,94,0.2)', position: 'relative', zIndex: 1 }}>
                        <motion.div animate={hasItems ? { rotate: 360 } : {}} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}>
                            <Trash2 size={26} />
                        </motion.div>
                    </div>
                    {hasItems && (
                        <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.7, 0, 0.7] }} transition={{ duration: 2, repeat: Infinity }}
                            style={{ position: 'absolute', inset: -6, borderRadius: 22, border: '2px solid rgba(244,63,94,0.5)', zIndex: 0 }} />
                    )}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.35)', marginBottom: 5 }}>Recycle Bin</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <motion.span key={count} initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                            style={{ fontSize: '2rem', fontWeight: 900, color: hasItems ? '#f43f5e' : 'rgba(255,255,255,0.5)', letterSpacing: '-1px', lineHeight: 1 }}>
                            {count}
                        </motion.span>
                        <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{count === 1 ? 'deleted item' : 'deleted items'}</span>
                    </div>
                    <div style={{ marginTop: 8, fontSize: '0.72rem', color: hasItems ? 'rgba(244,63,94,0.7)' : 'rgba(255,255,255,0.25)', fontWeight: 600 }}>
                        {hasItems ? '⚠ Items will be purged after 30 days' : '✓ Trash is clean'}
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    {hasItems && (
                        <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                            style={{ background: '#f43f5e', color: '#fff', fontSize: '0.65rem', fontWeight: 900, padding: '3px 9px', borderRadius: 20, boxShadow: '0 4px 12px rgba(244,63,94,0.4)' }}>
                            {count}
                        </motion.div>
                    )}
                    <ChevronRight size={18} color="rgba(255,255,255,0.3)" />
                </div>
            </div>
            {hasItems && (
                <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1, delay: 0.3 }}
                    style={{ height: 2, background: 'linear-gradient(90deg, rgba(244,63,94,0.8), rgba(99,102,241,0.5), transparent)', borderRadius: 2, marginTop: 16 }} />
            )}
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════ */
export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activityFilter, setActivityFilter] = useState('all');
    const [chartRange, setChartRange] = useState('6m');
    const [selectedLog, setSelectedLog] = useState(null);
    const [deletedCount, setDeletedCount] = useState(0);

    /* ── AcademyPulse AI States ── */
    const [pulseReport, setPulseReport] = useState('');
    const [generatingReport, setGeneratingReport] = useState(false);
    const [reportGenerated, setReportGenerated] = useState(false);
    const [copiedReport, setCopiedReport] = useState(false);
    const [reportTime, setReportTime] = useState(null);

    /* ── Markdown Renderer ── */
    const renderMarkdown = (text) => {
        if (!text) return null;
        return text.split('\n').map((line, idx) => {
            const t = line.trim();
            if (t.startsWith('###')) return <h4 key={idx} style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 800, margin: '14px 0 6px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 4 }}>{t.replace('###', '').trim()}</h4>;
            if (t.startsWith('##')) return <h3 key={idx} style={{ color: '#fff', fontSize: '1.05rem', fontWeight: 800, margin: '18px 0 8px' }}>{t.replace('##', '').trim()}</h3>;
            if (t.startsWith('#')) return <h2 key={idx} style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900, margin: '22px 0 10px' }}>{t.replace('#', '').trim()}</h2>;
            if (t.startsWith('* ') || t.startsWith('- ')) {
                const content = t.substring(2);
                const parts = content.split(/\*\*(.*?)\*\*/g).map((p, i) =>
                    i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{p}</strong> : p
                );
                return <li key={idx} style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.83rem', marginLeft: 18, marginBottom: 5, lineHeight: 1.5 }}>{parts}</li>;
            }
            if (t === '') return <div key={idx} style={{ height: 6 }} />;
            const parts = t.split(/\*\*(.*?)\*\*/g).map((p, i) =>
                i % 2 === 1 ? <strong key={i} style={{ color: '#fff' }}>{p}</strong> : p
            );
            return <p key={idx} style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.83rem', lineHeight: 1.6, margin: '0 0 8px' }}>{parts}</p>;
        });
    };

    const handleGenerateReport = async () => {
        try {
            setGeneratingReport(true);
            const res = await aiAPI.generateStrategicReport({
                platformStats: {
                    totalRevenue: stats?.totalRevenue || 0,
                    totalUsers: stats?.totalUsers || 0,
                    totalCourses: stats?.totalCourses || 0,
                    instructorCount: stats?.roleStats?.find(r => r._id === 'instructor')?.count || 0,
                    studentCount: stats?.roleStats?.find(r => r._id === 'student')?.count || 0,
                    completionRate: stats?.completionRate || 0,
                    revenueTrend: stats?.revenueTrend || [],
                }
            });
            if (res.data?.success) {
                setPulseReport(res.data.report);
                setReportGenerated(true);
                setReportTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
                toast.success('Strategic Intelligence Report ready!', { icon: '🧠' });
            }
        } catch (err) {
            toast.error('Failed to generate report');
        } finally {
            setGeneratingReport(false);
        }
    };

    const handleCopyReport = () => {
        if (!pulseReport) return;
        navigator.clipboard.writeText(pulseReport);
        setCopiedReport(true);
        toast.success('Report copied to clipboard!');
        setTimeout(() => setCopiedReport(false), 2000);
    };

    const handleDownloadReport = () => {
        if (!pulseReport) return;
        const blob = new Blob([pulseReport], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AcademyPulse_Report_${new Date().toISOString().slice(0, 10)}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('Report downloaded!');
    };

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
            const [statsRes, logsRes, countsRes] = await Promise.all([
                adminAPI.getStats().catch(() => ({ data: { success: false, data: {} } })),
                adminAPI.getLogs({ limit: 8 }).catch(() => ({ data: { data: [] } })),
                recycleBinAPI.getDeletedCounts().catch(() => ({ data: { count: 0 } }))
            ]);
            if (statsRes.data?.success) setStats(statsRes.data.data);
            if (logsRes.data?.success) setLogs(logsRes.data.data || []);
            if (countsRes.data?.success) setDeletedCount(countsRes.data.count);
        } catch (err) {
            console.error('Failed to fetch admin data', err);
            setStats({ totalRevenue: 0, totalUsers: 0, totalCourses: 0, roleStats: [], revenueTrend: [], userTrend: [] });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    /* ── Metrics ── */
    const metrics = useMemo(() => {
        if (!stats) return [];
        const instructorCount = stats.roleStats?.find(r => r._id === 'instructor')?.count || 0;
        const adminCount = stats.roleStats?.find(r => r._id === 'admin')?.count || 1;
        return [
            { label: 'Total Revenue', value: `$${(stats.totalRevenue || 0).toLocaleString()}`, rawValue: stats.totalRevenue || 0, prefix: '$', icon: <DollarSign size={18} />, color: '#10b981', trend: '+18.5%', action: () => navigate('/dashboard/admin/payments') },
            { label: 'Total Users', value: (stats.totalUsers || 0).toString(), rawValue: stats.totalUsers || 0, icon: <Users size={18} />, color: '#0563f3', trend: '+12.4%', action: () => navigate('/dashboard/admin/users') },
            { label: 'Instructors', value: instructorCount.toString(), rawValue: instructorCount, icon: <Award size={18} />, color: '#f59e0b', trend: '+5.2%', action: () => navigate('/dashboard/admin/instructor-applications') },
            { label: 'Active Courses', value: (stats.totalCourses || 0).toString(), rawValue: stats.totalCourses || 0, icon: <BookOpen size={18} />, color: '#8b5cf6', trend: '+8.1%', action: () => navigate('/dashboard/admin/courses') },
            { label: 'Admins', value: adminCount.toString(), rawValue: adminCount, icon: <Shield size={18} />, color: '#dc2626', trend: 'Stable', action: () => navigate('/dashboard/admin/users') },
            { label: 'System Health', value: '99.9%', rawValue: 999, suffix: '', prefix: '', icon: <Activity size={18} />, color: '#06b6d4', trend: 'Online', action: () => navigate('/dashboard/admin/logs') },
        ];
    }, [stats, navigate]);

    /* ── Revenue chart data ── */
    const revenueChartData = useMemo(() => {
        if (!stats?.revenueTrend?.length) {
            return [];
        }
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return stats.revenueTrend.map(item => ({ name: months[item._id.month - 1], revenue: item.amount }));
    }, [stats]);

    /* ── Users chart data ── */
    const usersChartData = useMemo(() => {
        if (!stats?.userTrend?.length) {
            return [];
        }
        return stats.userTrend.map(item => ({
            name: new Date(item._id).toLocaleDateString('en-US', { weekday: 'short' }),
            new: item.new
        }));
    }, [stats]);

    /* ── Quick Actions ── */
    const quickActions = [
        { label: 'Manage Users', icon: <Users size={16} />, color: '#0563f3', action: () => navigate('/dashboard/admin/users') },
        { label: 'View Analytics', icon: <BarChart2 size={16} />, color: '#10b981', action: () => navigate('/dashboard/admin/analytics') },
        { label: 'Courses', icon: <BookOpen size={16} />, color: '#8b5cf6', action: () => navigate('/dashboard/admin/courses') },
        { label: 'Recycle Bin', icon: <RefreshCw size={16} />, color: '#f43f5e', action: () => navigate('/dashboard/admin/recycle-bin'), badge: deletedCount > 0 ? deletedCount : null },
        { label: 'System Backup', icon: <Database size={16} />, color: '#3b82f6', action: () => navigate('/dashboard/admin/backup') },
        { label: 'Payments', icon: <DollarSign size={16} />, color: '#f59e0b', action: () => navigate('/dashboard/admin/payments') },
        { label: 'Support', icon: <Bell size={16} />, color: '#ec4899', action: () => navigate('/dashboard/admin/support') },
        { label: 'Settings', icon: <Settings size={16} />, color: '#06b6d4', action: () => navigate('/dashboard/admin/settings') },
    ];

    /* ── System statuses ── */
    const systemStatuses = [
        { label: 'API Gateway', status: 'online', latency: '12ms' },
        { label: 'Database Cluster', status: 'online', latency: '4ms' },
        { label: 'Payment Processor', status: 'online', latency: '45ms' },
        { label: 'CDN / Storage', status: 'online', latency: '8ms' },
    ];

    /* ── Activity logs ── */
    const logColorMap = { user: '#0563f3', payment: '#10b981', course: '#8b5cf6', system: '#f59e0b', error: '#f43f5e' };
    const logIconMap = { user: <UserPlus size={14} />, payment: <DollarSign size={14} />, course: <BookOpen size={14} />, system: <Shield size={14} />, error: <AlertCircle size={14} /> };

    const filteredLogs = useMemo(() => {
        if (!logs.length) return [];
        if (activityFilter === 'all') return logs;
        return logs.filter(l => l.type === activityFilter);
    }, [logs, activityFilter]);

    if (loading) return (
        <DashboardLayout title="System Administration">
            <SkeletonDash />
        </DashboardLayout>
    );

    const cardV = { hidden: { opacity: 0, y: 24 }, visible: i => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] } }) };

    return (
        <DashboardLayout title="Admin Overview">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="ad-root">

                {/* ══════════════════════════════════════
                    HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div custom={0} variants={cardV} initial="hidden" animate="visible" className="ad-hero">
                    {/* Animated orbs */}
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>

                    <div className="ad-hero-inner">
                        {/* Left: Welcome */}
                        <div className="ad-hero-left">
                            <div className="ad-hero-badge">
                                <Sparkles size={12} />
                                <span>{greeting.text} {greeting.icon}</span>
                            </div>
                            <h1 className="ad-hero-title">
                                Welcome, <span className="ad-hero-name">{user?.fullName?.split(' ')[0] || 'Admin'}!</span>
                            </h1>
                            <p className="ad-hero-sub">
                                You have <strong>{stats?.totalUsers || 0} registered users</strong> and <strong>{stats?.totalCourses || 0} active courses</strong> on the platform right now.
                            </p>
                            <div className="ad-hero-actions">
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="dash-btn-primary" onClick={() => navigate('/dashboard/admin/users')}>
                                    <Users size={15} /> Manage Users
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="dash-btn-outline" onClick={() => navigate('/dashboard/admin/analytics')}>
                                    <BarChart2 size={15} /> View Analytics
                                </motion.button>
                            </div>
                        </div>

                        {/* Right: Stats panel */}
                        <motion.div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb">
                            <div className="ad-hp-row">
                                <div className="ad-hp-stat">
                                    <ShieldCheck size={16} style={{ color: '#dc2626' }} />
                                    <div>
                                        <div className="ad-hp-val">{stats?.roleStats?.find(r => r._id === 'admin')?.count || 1}</div>
                                        <div className="ad-hp-lbl">Admin Accounts</div>
                                    </div>
                                </div>
                                <div className="ad-hp-divider" />
                                <div className="ad-hp-stat">
                                    <Globe size={16} style={{ color: '#10b981' }} />
                                    <div>
                                        <div className="ad-hp-val">99.9%</div>
                                        <div className="ad-hp-lbl">Uptime</div>
                                    </div>
                                </div>
                            </div>
                            <div className="ad-hp-progress-wrap">
                                <div className="ad-hp-plabel">
                                    <span>Platform Capacity</span>
                                    <span style={{ color: '#dc2626', fontWeight: 800 }}>73%</span>
                                </div>
                                <div className="ad-hp-bar-bg">
                                    <motion.div
                                        className="ad-hp-bar-fill"
                                        initial={{ width: 0 }}
                                        animate={{ width: '73%' }}
                                        transition={{ duration: 1.2, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
                                    />
                                </div>
                            </div>
                            <div className="ad-hp-row" style={{ marginTop: 0 }}>
                                <div className="ad-hp-stat">
                                    <Activity size={16} style={{ color: '#10b981' }} />
                                    <div>
                                        <div className="ad-hp-val" style={{ color: '#10b981' }}>Live</div>
                                        <div className="ad-hp-lbl">System Status</div>
                                    </div>
                                </div>
                                <div className="ad-hp-divider" />
                                <div className="ad-hp-stat">
                                    <Database size={16} style={{ color: '#8b5cf6' }} />
                                    <div>
                                        <div className="ad-hp-val">4.2GB</div>
                                        <div className="ad-hp-lbl">DB Size</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* 📱 Mobile Emergency Controls for Admins */}
                <AdminMobileTools />

                {/* ══════════════════════════════════════
                    METRIC CARDS
                ══════════════════════════════════════ */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: 28 }}>
                    {metrics.map((m, i) => <MetricCard key={m.label} metric={m} index={i} />)}
                </div>

                {/* ══════════════════════════════════════
                    MAIN CONTENT GRID
                ══════════════════════════════════════ */}
                <div className="ad-content-grid">

                    {/* ── LEFT COLUMN ── */}
                    <div className="ad-left-col">

                        {/* ✦ ACADEMYPULSE AI STRATEGIST CONSOLE ✦ */}
                        <motion.div custom={1} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                            {/* Ambient red-to-purple glow */}
                            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 0%, rgba(220,38,38,0.08) 0%, rgba(99,102,241,0.06) 50%, transparent 75%)', pointerEvents: 'none' }} />

                            {/* Header row */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, position: 'relative' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, #dc2626, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 4px 14px rgba(220,38,38,0.3)' }}>
                                        <Brain size={19} />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 7 }}>
                                            AcademyPulse Intelligence
                                            <span style={{ fontSize: '0.58rem', padding: '2px 8px', borderRadius: 99, background: 'linear-gradient(90deg, #dc2626, #7c3aed)', color: '#fff', fontWeight: 800, letterSpacing: '0.5px' }}>STRATEGIC AI</span>
                                        </h3>
                                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Executive SWOT · Platform Growth Report · Recommendations</p>
                                    </div>
                                </div>
                                {reportGenerated && (
                                    <button onClick={() => { setPulseReport(''); setReportGenerated(false); }}
                                        style={{ padding: '6px 12px', fontSize: '0.72rem', fontWeight: 700, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 9, color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                                        ← Reset
                                    </button>
                                )}
                            </div>

                            {/* Key platform stats summary bar */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 16 }}>
                                {[
                                    { label: 'Revenue', value: `$${(stats?.totalRevenue || 0).toLocaleString()}`, color: '#10b981' },
                                    { label: 'Users', value: stats?.totalUsers || 0, color: '#0563f3' },
                                    { label: 'Courses', value: stats?.totalCourses || 0, color: '#8b5cf6' },
                                    { label: 'Instructors', value: stats?.roleStats?.find(r => r._id === 'instructor')?.count || 0, color: '#f59e0b' },
                                ].map((s, i) => (
                                    <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 12px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                                        <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, marginTop: 2 }}>{s.label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Report display or generate CTA */}
                            {pulseReport ? (
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, padding: '0 4px' }}>
                                        <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                                            ⚡ Report Generated {reportTime ? `at ${reportTime}` : 'just now'}
                                        </span>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button onClick={handleCopyReport}
                                                title="Copy Markdown Report"
                                                style={{ padding: '4px 10px', fontSize: '0.72rem', fontWeight: 700, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: copiedReport ? '#10b981' : 'rgba(255,255,255,0.7)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                {copiedReport ? <Check size={12} /> : <Copy size={12} />} {copiedReport ? 'Copied' : 'Copy'}
                                            </button>
                                            <button onClick={handleDownloadReport}
                                                title="Download Report as .md file"
                                                style={{ padding: '4px 10px', fontSize: '0.72rem', fontWeight: 700, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: 'rgba(255,255,255,0.7)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <Download size={12} /> Export
                                            </button>
                                        </div>
                                    </div>
                                    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '18px 22px', maxHeight: 380, overflowY: 'auto' }}>
                                        {renderMarkdown(pulseReport)}
                                    </div>
                                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                                        <button onClick={handleGenerateReport} disabled={generatingReport}
                                            style={{ flex: 1, padding: '10px 16px', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 10, color: '#f87171', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                            {generatingReport ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={13} />} Regenerate Report
                                        </button>
                                        <button onClick={() => navigate('/dashboard/admin/analytics')}
                                            style={{ flex: 1, padding: '10px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                            <FileSearch size={13} /> Deep Analytics
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '28px 16px', background: 'rgba(0,0,0,0.12)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.04)' }}>
                                    <motion.div animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 3, repeat: Infinity }}
                                        style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(220,38,38,0.15), rgba(124,58,237,0.15))', border: '1px solid rgba(220,38,38,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171', marginBottom: 16 }}>
                                        <Brain size={24} />
                                    </motion.div>
                                    <h3 style={{ margin: '0 0 8px', fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Generate Strategic Intelligence Report</h3>
                                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', maxWidth: 420, margin: '0 0 20px', lineHeight: 1.5 }}>
                                        Run a full SWOT analysis on your platform statistics. Gemini will analyze revenue trends, user growth, course performance, and generate 3 strategic recommendations.
                                    </p>
                                    <motion.button whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                        onClick={handleGenerateReport} disabled={generatingReport}
                                        style={{ padding: '12px 28px', background: 'linear-gradient(135deg, #dc2626, #7c3aed)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 9, boxShadow: '0 4px 20px rgba(220,38,38,0.3)' }}>
                                        {generatingReport ? (
                                            <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing platform data...</>
                                        ) : (
                                            <><Sparkles size={15} /> Run AcademyPulse Analysis</>
                                        )}
                                    </motion.button>
                                </div>
                            )}
                        </motion.div>

                        {/* Revenue Chart */}
                        <motion.div custom={2} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="ad-chart-header">
                                <div>
                                    <h3 className="ad-card-title"><BarChart2 size={16} style={{ color: '#10b981' }} /> Platform Revenue</h3>
                                    <p className="ad-card-sub">Gross volume over time</p>
                                </div>
                                <div style={{
                                    display: 'flex', gap: 6, background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 5,
                                }}>
                                    {[['1m', '1M'], ['3m', '3M'], ['6m', '6M']].map(([k, l]) => (
                                        <motion.button
                                            key={k}
                                            onClick={() => setChartRange(k)}
                                            whileTap={{ scale: 0.93 }}
                                            style={{
                                                padding: '7px 18px', borderRadius: 10, border: 'none', cursor: 'pointer',
                                                fontWeight: 800, fontSize: '0.82rem', letterSpacing: '0.5px',
                                                transition: 'all 0.22s ease',
                                                background: chartRange === k
                                                    ? 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(5,99,243,0.18))'
                                                    : 'transparent',
                                                color: chartRange === k ? '#10b981' : 'rgba(255,255,255,0.3)',
                                                boxShadow: chartRange === k
                                                    ? '0 0 16px rgba(16,185,129,0.2), inset 0 1px 0 rgba(16,185,129,0.15)'
                                                    : 'none',
                                                outline: chartRange === k ? '1px solid rgba(16,185,129,0.25)' : '1px solid transparent',
                                            }}
                                        >
                                            {l}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                            <div style={{ height: 260, marginTop: 16 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={revenueChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="adRevGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} tickFormatter={v => `$${v / 1000}k`} />
                                        <Tooltip content={<ChartTip />} />
                                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#adRevGrad)" dot={false} activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        {/* New User Registrations Chart */}
                        <motion.div custom={3} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="ad-chart-header">
                                <div>
                                    <h3 className="ad-card-title"><Users size={16} style={{ color: '#0563f3' }} /> New User Registrations</h3>
                                    <p className="ad-card-sub">Last 7 days signups</p>
                                </div>
                                <button className="dash-btn-outline" style={{ padding: '6px 14px', fontSize: '0.75rem' }} onClick={() => navigate('/dashboard/admin/users')}>
                                    Manage Users
                                </button>
                            </div>
                            <div style={{ height: 220, marginTop: 16 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={usersChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="adBarGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#0563f3" stopOpacity={0.9} />
                                                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.6} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} />
                                        <Tooltip content={<ChartTip />} />
                                        <Bar dataKey="new" name="New Users" fill="url(#adBarGrad)" radius={[8, 8, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        {/* Activity Feed */}
                        <motion.div custom={4} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="ad-chart-header" style={{ marginBottom: 20 }}>
                                <h3 className="ad-card-title"><Activity size={16} style={{ color: '#f43f5e' }} /> System Activity</h3>
                                <div className="ad-pill-group">
                                    {[['all', 'All'], ['user', 'Users'], ['payment', 'Payments'], ['system', 'System']].map(([k, l]) => (
                                        <button key={k} className="no-gradient ad-pill" data-active={activityFilter === k} onClick={() => setActivityFilter(k)}>{l}</button>
                                    ))}
                                </div>
                            </div>
                            <AnimatePresence mode="wait">
                                {filteredLogs.length === 0 ? (
                                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="ad-empty-activity">
                                        <Activity size={32} style={{ opacity: 0.15 }} />
                                        <span>No activity logs found</span>
                                    </motion.div>
                                ) : (
                                    <motion.div key={activityFilter} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="ad-activity-list">
                                        {filteredLogs.slice(0, 7).map((log, i) => {
                                            const type = log.type || 'system';
                                            const color = logColorMap[type] || '#fff';
                                            return (
                                                <motion.div key={log._id || i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="ad-activity-item">
                                                    <div className="ad-act-icon" style={{ background: color + '18', color }}>
                                                        {logIconMap[type] || <Activity size={14} />}
                                                    </div>
                                                    <div className="ad-act-info">
                                                        <div className="ad-act-text">{log.message}</div>
                                                        <div className="ad-act-meta">
                                                            <span className="ad-act-tag">{type}</span>
                                                            <span className="ad-act-time">{new Date(log.createdAt).toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                    <button className="table-action-btn no-gradient" onClick={() => setSelectedLog(log)}><Eye size={13} /></button>
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <button className="ad-view-all" onClick={() => navigate('/dashboard/admin/logs')}>
                                View All Logs <ArrowRight size={14} />
                            </button>
                        </motion.div>
                    </div>

                    {/* ── RIGHT COLUMN ── */}
                    <div className="ad-right-col" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <RecycleBinWidget count={deletedCount} onClick={() => navigate('/dashboard/admin/recycle-bin')} />

                        {/* Alert / Status card */}
                        <motion.div custom={2} variants={cardV} initial="hidden" animate="visible" className="ad-alert-card">
                            <div className="ad-alert-badge"><ShieldCheck size={12} /> ADMIN</div>
                            <h3 className="ad-alert-title">Platform Control Center</h3>
                            <p className="ad-alert-sub">All systems operational. Last check: just now.</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {systemStatuses.map((s, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.07 }}
                                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)', borderRadius: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                                            <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{s.label}</span>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 800 }}>{s.latency}</span>
                                    </motion.div>
                                ))}
                            </div>
                            <button className="dash-btn-outline" style={{ width: '100%', marginTop: 16 }} onClick={() => navigate('/dashboard/admin/logs')}>
                                <Server size={14} /> Full Diagnostics
                            </button>
                        </motion.div>

                        {/* Quick Actions */}
                        <motion.div custom={3} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 className="ad-card-title" style={{ marginBottom: 16 }}><Zap size={16} style={{ color: '#f59e0b' }} /> Quick Actions</h3>
                            <div className="ad-quick-grid">
                                {quickActions.map((qa, i) => (
                                    <motion.button key={i} className="no-gradient ad-quick-btn"
                                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.05 }}
                                        whileHover={{ y: -4, scale: 1.04 }} whileTap={{ scale: 0.95 }}
                                        style={{ '--ad-qa-color': qa.color, position: 'relative' }} onClick={qa.action}>
                                        <div className="ad-qa-icon">{qa.icon}</div>
                                        <span className="ad-qa-label">{qa.label}</span>
                                        {qa.badge && (
                                            <motion.div
                                                initial={{ scale: 0 }} animate={{ scale: 1 }}
                                                style={{
                                                    position: 'absolute', top: -5, right: -5, background: '#f43f5e', color: '#fff',
                                                    fontSize: '0.6rem', fontWeight: 900, padding: '2px 6px', borderRadius: 20,
                                                    boxShadow: '0 4px 10px rgba(244,63,94,0.4)', border: '2px solid rgba(255,255,255,0.1)'
                                                }}
                                            >
                                                {qa.badge}
                                            </motion.div>
                                        )}
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>

                        {/* System Health */}
                        <motion.div custom={4} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium ad-health-card">
                            <div className="ad-health-header">
                                <div>
                                    <h3 className="ad-card-title"><Activity size={16} style={{ color: '#06b6d4' }} /> System Performance</h3>
                                    <p className="ad-card-sub">Real-time platform metrics</p>
                                </div>
                                <div className="ad-health-badge">🟢 Healthy</div>
                            </div>
                            {[
                                { label: 'Server Load', value: 34, color: '#10b981' },
                                { label: 'Memory Usage', value: 62, color: '#f59e0b' },
                                { label: 'DB Queries/s', value: 78, color: '#0563f3' },
                                { label: 'Cache Hit Rate', value: 91, color: '#8b5cf6' },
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
                            <div className="ad-health-footer">
                                <div className="ad-hf-item"><Clock size={13} style={{ color: '#dc2626' }} /> <span>Last restart: <strong>14 days ago</strong></span></div>
                                <div className="ad-hf-item"><RefreshCw size={13} style={{ color: '#10b981' }} /> <span>Auto-backup: <strong>Active (daily)</strong></span></div>
                            </div>
                        </motion.div>

                        {/* Platform Stats */}
                        <motion.div custom={5} variants={cardV} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 className="ad-card-title" style={{ marginBottom: 16 }}><Target size={16} style={{ color: '#dc2626' }} /> Platform Overview</h3>
                            {[
                                { label: 'Course Completion Rate', value: stats?.completionRate || 71, color: '#6366f1' },
                                { label: 'Student Satisfaction', value: 88, color: '#f59e0b' },
                                { label: 'Active Enrollment Rate', value: 83, color: '#10b981' },
                                { label: 'Support Resolution Rate', value: 95, color: '#ec4899' },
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

            {/* Log Details Modal */}
            <AnimatePresence>
                {selectedLog && (
                    <div className="dash-modal-overlay" onClick={() => setSelectedLog(null)} style={{ zIndex: 9999 }}>
                        <motion.div
                            className="dash-modal"
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={e => e.stopPropagation()}
                            style={{ padding: '32px' }}
                        >
                            <button className="dash-modal-close" onClick={() => setSelectedLog(null)}>
                                <X size={18} />
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                                <div className="ad-act-icon" style={{
                                    background: (logColorMap[selectedLog.type || 'system'] || '#fff') + '18',
                                    color: logColorMap[selectedLog.type || 'system'] || '#fff',
                                    width: 48, height: 48, borderRadius: 14
                                }}>
                                    {logIconMap[selectedLog.type || 'system'] || <Activity size={20} />}
                                </div>
                                <div>
                                    <h3 className="dash-modal-title" style={{ marginBottom: 4, fontSize: '1.2rem' }}>Activity Details</h3>
                                    <div className="ad-act-tag" style={{ display: 'inline-block' }}>{selectedLog.type || 'system'}</div>
                                </div>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 20, marginBottom: 24 }}>
                                <p style={{ fontSize: '0.95rem', color: '#fff', lineHeight: 1.6, margin: 0, fontWeight: 500 }}>
                                    {selectedLog.message}
                                </p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div style={{ background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.04)' }}>
                                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginBottom: 6 }}>Timestamp</div>
                                    <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600 }}>{new Date(selectedLog.createdAt).toLocaleString()}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.04)' }}>
                                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginBottom: 6 }}>Log ID</div>
                                    <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600, fontFamily: 'monospace' }}>{selectedLog._id || 'N/A'}</div>
                                </div>
                            </div>

                            {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                                <div style={{ marginTop: 16, background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.04)' }}>
                                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginBottom: 10 }}>Additional Metadata</div>
                                    <pre style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                                        {JSON.stringify(selectedLog.metadata, null, 2)}
                                    </pre>
                                </div>
                            )}

                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
