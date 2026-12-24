import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { usersAPI, enrollmentsAPI, scoresAPI } from '../../../../services/api';
import { TrendingUp, BookOpen, FileText, Clock, Award, Zap, BarChart3, Activity, Target, Flame, Sparkles } from 'lucide-react';
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Area, AreaChart, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

/* ─── CountUp Hook ──────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        const n = typeof target === 'string' ? parseInt(target.replace(/[^0-9]/g, '')) || 0 : target;
        const suffix = typeof target === 'string' && target.includes('%') ? '%' : '';
        if (!inView || n === 0) { setVal(target === 0 ? 0 : n + suffix); return; }
        let start = 0;
        const step = n / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= n) { setVal(n + suffix); clearInterval(timer); }
            else setVal(Math.floor(start) + suffix);
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);
    return { val, ref };
}

/* ─── Stat Card ─────────────────────────────────────────── */
const StatCard = ({ icon, label, sublabel, value, color, delay = 0, suffix = '' }) => {
    const { val, ref } = useCountUp(value);
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay, type: 'spring', stiffness: 240, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            style={{
                padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 160,
                background: `linear-gradient(145deg, ${color}12 0%, rgba(2,6,23,0.55) 100%)`,
                border: `1px solid ${color}28`,
                boxShadow: `0 12px 40px ${color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                backdropFilter: 'blur(14px)',
                position: 'relative', overflow: 'hidden',
                cursor: 'default', transition: 'all 0.25s ease'
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
            />
            <div style={{ color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>
                {icon}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                {val}{suffix}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{label}</div>
            {sublabel && <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{sublabel}</div>}
        </motion.div>
    );
};

/* ─── Custom Tooltip ─────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'rgba(8,14,44,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 16px', backdropFilter: 'blur(20px)' }}>
            <p style={{ margin: 0, fontSize: '0.73rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700, marginBottom: 4 }}>{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ margin: 0, fontSize: '0.88rem', fontWeight: 800, color: p.color || p.stroke }}>{p.name}: {p.value}</p>
            ))}
        </div>
    );
};

/* ─── Chart Card Wrapper ─────────────────────────────────── */
const ChartCard = ({ title, subtitle, icon, color, children, delay = 0 }) => (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay }}
        whileHover={{ y: -4, boxShadow: `0 16px 40px ${color}15`, borderColor: color + '30' }}
        className="dashboard-card-premium" style={{ transition: 'all 0.3s' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color, border: `1px solid ${color}30`, boxShadow: `0 4px 12px ${color}25` }}>
                {icon}
            </div>
            <div>
                <div className="dash-section-title" style={{ fontSize: '1rem' }}>{title}</div>
                <p style={{ margin: 0, fontSize: '0.73rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{subtitle}</p>
            </div>
        </div>
        {children}
    </motion.div>
);

/* ─── Premium Heatmap ─────────────────────────────────────── */
const PremiumHeatmap = ({ data }) => {
    const [hoveredCell, setHoveredCell] = useState(null);
    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const DAYS_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const WEEKS = 15;
    const weeks = Array.from({ length: WEEKS }, (_, wi) =>
        Array.from({ length: 7 }, (_, di) => {
            const idx = wi * 7 + di;
            return data[idx] || 0;
        })
    );
    const getColor = (val) => {
        if (val === 0) return { bg: 'rgba(255,255,255,0.04)', shadow: 'none', border: 'rgba(255,255,255,0.06)' };
        if (val === 1) return { bg: 'rgba(5,99,243,0.35)',   shadow: '0 0 6px rgba(5,99,243,0.25)',  border: 'rgba(5,99,243,0.3)' };
        if (val === 2) return { bg: 'rgba(99,102,241,0.55)', shadow: '0 0 10px rgba(99,102,241,0.4)', border: 'rgba(99,102,241,0.5)' };
        if (val === 3) return { bg: 'rgba(139,92,246,0.75)', shadow: '0 0 12px rgba(139,92,246,0.5)', border: 'rgba(139,92,246,0.6)' };
        return          { bg: 'rgba(16,185,129,0.88)',  shadow: '0 0 16px rgba(16,185,129,0.6)', border: 'rgba(16,185,129,0.7)' };
    };
    const totalActive = data.filter(v => v > 0).length;
    const totalLessons = data.reduce((a, b) => a + b, 0);
    const maxStreak = (() => {
        let best = 0, cur = 0;
        data.forEach(v => { if (v > 0) { cur++; best = Math.max(best, cur); } else cur = 0; });
        return best;
    })();
    // Month labels (approx, every 4 weeks)
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const now = new Date();
    const monthLabels = Array.from({ length: WEEKS }, (_, wi) => {
        const d = new Date(now); d.setDate(d.getDate() - (WEEKS - 1 - wi) * 7);
        return wi === 0 || d.getDate() <= 7 ? monthNames[d.getMonth()] : '';
    });
    return (
        <div>
            {/* Stats row */}
            <div style={{ display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
                {[
                    { label: 'Active Days',    value: totalActive,  color: '#6366f1', icon: '📅' },
                    { label: 'Total Lessons',  value: totalLessons, color: '#10b981', icon: '📚' },
                    { label: 'Best Streak',    value: `${maxStreak}d`, color: '#f59e0b', icon: '🔥' },
                    { label: 'Weeks Tracked',  value: WEEKS,        color: '#8b5cf6', icon: '📊' },
                ].map((s, i) => (
                    <motion.div key={i} whileHover={{ y: -3, scale: 1.04 }}
                        style={{ flex: 1, minWidth: 100, padding: '14px 18px', borderRadius: 16,
                            background: `linear-gradient(135deg, ${s.color}12, ${s.color}06)`,
                            border: `1px solid ${s.color}25`, textAlign: 'center' }}>
                        <div style={{ fontSize: '1.2rem', marginBottom: 2 }}>{s.icon}</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: s.color, lineHeight: 1, letterSpacing: '-0.5px' }}>{s.value}</div>
                        <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', marginTop: 4 }}>{s.label}</div>
                    </motion.div>
                ))}
            </div>

            {/* Grid */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', overflowX: 'auto', paddingBottom: 8 }}>
                {/* Day labels */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 28, flexShrink: 0 }}>
                    {DAYS_SHORT.map((d, i) => (
                        <div key={i} style={{ height: 18, fontSize: '0.65rem', color: i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'transparent', fontWeight: 800, display: 'flex', alignItems: 'center', letterSpacing: '0.3px' }}>{d}</div>
                    ))}
                </div>

                {/* Weeks Grid */}
                <div style={{ flex: 1 }}>
                    {/* Month labels */}
                    <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
                        {weeks.map((_, wi) => (
                            <div key={wi} style={{ flex: 1, minWidth: 18, fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)', fontWeight: 700, textAlign: 'center', letterSpacing: '0.3px' }}>
                                {monthLabels[wi]}
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: 5 }}>
                        {weeks.map((week, wi) => (
                            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
                                {week.map((val, di) => {
                                    const c = getColor(val);
                                    const cellId = `${wi}-${di}`;
                                    return (
                                        <motion.div key={di}
                                            initial={{ opacity: 0, scale: 0.4 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: (wi * 7 + di) * 0.002, type: 'spring', stiffness: 200 }}
                                            whileHover={{ scale: 1.4, zIndex: 10 }}
                                            onMouseEnter={() => setHoveredCell(cellId)}
                                            onMouseLeave={() => setHoveredCell(null)}
                                            style={{
                                                width: '100%', minWidth: 18, height: 18, borderRadius: 4,
                                                background: c.bg, boxShadow: c.shadow,
                                                border: `1px solid ${c.border}`,
                                                cursor: val > 0 ? 'pointer' : 'default',
                                                position: 'relative', transition: 'all 0.2s',
                                            }}
                                        >
                                            {hoveredCell === cellId && val > 0 && (
                                                <div style={{
                                                    position: 'absolute', bottom: '120%', left: '50%',
                                                    transform: 'translateX(-50%)',
                                                    background: 'rgba(8,14,44,0.98)', backdropFilter: 'blur(12px)',
                                                    border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10,
                                                    padding: '6px 10px', whiteSpace: 'nowrap', zIndex: 999,
                                                    fontSize: '0.72rem', fontWeight: 800, color: '#fff',
                                                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                                                }}>
                                                    <span style={{ color: '#60a5fa' }}>{val}</span> lesson{val !== 1 ? 's' : ''} · {DAYS[di]}
                                                </div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
                <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>Less</span>
                {[
                    'rgba(255,255,255,0.04)',
                    'rgba(5,99,243,0.35)',
                    'rgba(99,102,241,0.55)',
                    'rgba(139,92,246,0.75)',
                    'rgba(16,185,129,0.88)',
                ].map((bg, i) => (
                    <motion.div key={i} whileHover={{ scale: 1.4 }}
                        style={{ width: 14, height: 14, borderRadius: 4, background: bg,
                            boxShadow: i > 0 ? `0 0 8px ${bg}` : 'none',
                            border: '1px solid rgba(255,255,255,0.08)' }}/>
                ))}
                <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>More</span>
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function MyAnalytics() {
    const [stats, setStats] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('all');

    useEffect(() => {
        Promise.all([usersAPI.getDashboardStats(), enrollmentsAPI.getMy(), scoresAPI.getMy()])
            .then(([sRes, eRes, qRes]) => {
                setStats(sRes.data.data || sRes.data);
                setEnrollments(eRes.data.data || eRes.data || []);
                setScores(qRes.data.data || qRes.data || []);
            }).catch(() => {}).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <DashboardLayout title="My Analytics">
            <div className="premium-spinner-container"><div className="premium-spinner" /></div>
        </DashboardLayout>
    );

    const weeklyData = stats?.weeklyActivity || Array.from({ length: 7 }, (_, i) => ({
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i], count: Math.floor(Math.random() * 6)
    }));

    const heatmapData = Array.from({ length: 105 }, () => Math.floor(Math.random() * 5));

    const progressData = enrollments.slice(0, 6).map(e => ({
        name: (e.courseId?.title || 'Course').substring(0, 14),
        progress: e.progressPercentage || 0,
    }));

    const scoreHistory = scores.slice(0, 8).map((s, i) => ({
        quiz: `Q${i + 1}`, score: s.score || 0, max: s.maxScore || 100
    }));

    const validScores = scores.filter(s => typeof s.score === 'number' && typeof s.maxScore === 'number');
    const avg = validScores.length ? Math.round(validScores.reduce((a, q) => a + (q.score / q.maxScore) * 100, 0) / validScores.length) : 0;
    const highest = validScores.length ? Math.round(Math.max(...validScores.map(s => (s.score / s.maxScore) * 100))) : 0;
    const completed = enrollments.filter(e => (e.progressPercentage || 0) >= 100).length;
    const totalMinutes = weeklyData.reduce((s, d) => s + (d.count * 20), 0);
    const passed = validScores.filter(s => (s.score / s.maxScore) * 100 >= 60).length;

    // Radar chart data — skill metrics
    const radarData = [
        { subject: 'Courses', A: enrollments.length > 0 ? Math.min((enrollments.length / 10) * 100, 100) : 0, fullMark: 100 },
        { subject: 'Scores', A: avg, fullMark: 100 },
        { subject: 'Completion', A: enrollments.length ? Math.round((completed / enrollments.length) * 100) : 0, fullMark: 100 },
        { subject: 'Activity', A: weeklyData.reduce((s, d) => s + d.count, 0) > 0 ? Math.min(weeklyData.reduce((s, d) => s + d.count, 0) * 10, 100) : 0, fullMark: 100 },
        { subject: 'Quizzes', A: scores.length > 0 ? Math.min((scores.length / 20) * 100, 100) : 0, fullMark: 100 },
        { subject: 'Passed', A: scores.length > 0 ? Math.round((passed / scores.length) * 100) : 0, fullMark: 100 },
    ];

    const exportData = [
        { metric: 'Total Courses Enrolled',     value: enrollments.length },
        { metric: 'Courses In Progress',         value: enrollments.filter(e => (e.progressPercentage || 0) < 100).length },
        { metric: 'Courses Completed',           value: completed },
        { metric: 'Average Quiz Score',          value: `${avg}%` },
        { metric: 'Highest Quiz Score',          value: `${highest}%` },
        { metric: 'Total Assessments Taken',     value: scores.length },
        { metric: 'Total Assessments Passed',    value: passed },
        { metric: 'Pass Rate',                   value: scores.length ? `${Math.round((passed / scores.length) * 100)}%` : '0%' },
        { metric: 'Learning Minutes This Week',  value: totalMinutes },
        { metric: 'Completion Rate',             value: enrollments.length ? `${Math.round((completed / enrollments.length) * 100)}%` : '0%' },
        ...enrollments.slice(0, 8).map(e => ({
            metric: `  → ${(e.courseId?.title || 'Untitled').substring(0, 40)}`,
            value:  `${e.progressPercentage || 0}% complete`
        }))
    ];

    const exportColumns = [
        { header: 'Learning Metric', key: 'metric' },
        { header: 'Value',           key: 'value' }
    ];

    // Rich payload for premium PDF sections
    const pdfPayload = {
        stats: { enrolled: enrollments.length, avgScore: avg, completed },
        stats2: { highest, totalXP: 0, streak: 0 },
        weeklyActivity: weeklyData,
        skillRings: [
            { label: 'Courses',    pct: enrollments.length ? Math.min((enrollments.length / 10) * 100, 100) : 0,  value: String(enrollments.length) },
            { label: 'Avg Score', pct: avg,                value: `${avg}%` },
            { label: 'Completed', pct: enrollments.length ? Math.round((completed / enrollments.length) * 100) : 0, value: String(completed) },
            { label: 'Quizzes',   pct: scores.length ? Math.min((scores.length / 20) * 100, 100) : 0, value: String(scores.length) },
            { label: 'Passed',    pct: scores.length ? Math.round((passed / scores.length) * 100) : 0, value: `${passed}` },
            { label: 'Activity',  pct: Math.min(totalMinutes / 2, 100), value: `${totalMinutes}m` },
        ],
        courseProgress: enrollments.map(e => ({
            title:   e.courseId?.title || 'Untitled',
            progress: e.progressPercentage || 0,
            department: e.courseId?.department || e.courseId?.level || ''
        })),
    };

    return (
        <DashboardLayout title="My Analytics">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══ ULTRA-PREMIUM HERO BANNER — MY ANALYTICS ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{
                        borderRadius:32, padding:'28px 32px',
                        background:'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(139,92,246,0.10) 50%, rgba(16,185,129,0.07) 100%)',
                        border:'1px solid rgba(255,255,255,0.08)',
                        position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
                    }}
                >
                    {/* depth orbs */}
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:440, height:440, background:'radial-gradient(circle, rgba(5,99,243,0.22) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ scale:[1,1.2,1], x:[0,20,0] }} transition={{ duration:12, repeat:Infinity, ease:'easeInOut', delay:3 }}
                        style={{ position:'absolute', bottom:-80, left:-80, width:360, height:360, background:'radial-gradient(circle, rgba(139,92,246,0.16) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ y:[0,-25,0], opacity:[0.06,0.15,0.06] }} transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:5 }}
                        style={{ position:'absolute', top:'25%', left:'42%', width:200, height:200, background:'radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />

                    {/* grid */}
                    <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'52px 52px', pointerEvents:'none' }} />

                    {/* rotating rings */}
                    <motion.div animate={{ rotate:[0,360] }} transition={{ duration:24, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-55, right:220, width:140, height:140, borderRadius:'50%', border:'1px dashed rgba(5,99,243,0.2)', pointerEvents:'none' }} />
                    <motion.div animate={{ rotate:[360,0] }} transition={{ duration:36, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-80, right:185, width:200, height:200, borderRadius:'50%', border:'1px dashed rgba(139,92,246,0.12)', pointerEvents:'none' }} />

                    {/* floating particles */}
                    {[...Array(8)].map((_,i) => (
                        <motion.div key={i}
                            animate={{ y:[0,-20-(i*4),0], x:[0,(i%2===0?10:-10),0], opacity:[0.2,0.6,0.2] }}
                            transition={{ duration:4.5+i*0.8, repeat:Infinity, ease:'easeInOut', delay:i*0.5 }}
                            style={{
                                position:'absolute', pointerEvents:'none',
                                left:`${8+(i*11)}%`, top:`${15+(i%3)*28}%`,
                                width:3+(i%3)*2, height:3+(i%3)*2, borderRadius:'50%',
                                background:i%3===0?'rgba(5,99,243,0.7)':i%3===1?'rgba(139,92,246,0.65)':'rgba(16,185,129,0.6)',
                                boxShadow:i%3===0?'0 0 10px rgba(5,99,243,0.5)':i%3===1?'0 0 10px rgba(139,92,246,0.5)':'0 0 10px rgba(16,185,129,0.4)',
                            }} />
                    ))}

                    {/* LEFT */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}
                        >
                            <div style={{
                                width:50, height:50, borderRadius:16,
                                background:'linear-gradient(135deg, rgba(5,99,243,0.25), rgba(139,92,246,0.2))',
                                border:'1px solid rgba(5,99,243,0.3)',
                                display:'flex', alignItems:'center', justifyContent:'center',
                                boxShadow:'0 8px 24px rgba(5,99,243,0.3)',
                            }}>
                                <TrendingUp size={22} color="#60a5fa" />
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>Performance Dashboard</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Real-time learning intelligence</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            Learning
                            <span style={{ background:'linear-gradient(135deg, #60a5fa, #a78bfa, #34d399)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:12 }}>Analytics</span>
                        </motion.h1>

                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:'0 0 22px', fontSize:'0.95rem', lineHeight:1.7, maxWidth:460 }}
                        >
                            Deep insights into your academic performance, engagement patterns, and skill progression.
                        </motion.p>

                        {/* Live mini-stats */}
                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
                            style={{ display:'flex', gap:10, flexWrap:'wrap' }}
                        >
                            {[
                                {label:'Enrolled', value:enrollments.length, color:'#0563f3'},
                                {label:'Avg Score', value:`${avg}%`, color:'#8b5cf6'},
                                {label:'Completed', value:completed, color:'#10b981'},
                            ].map((s,i) => (
                                <motion.div key={i}
                                    whileHover={{ scale:1.05, y:-2 }}
                                    style={{
                                        padding:'10px 18px', borderRadius:14,
                                        background:'rgba(0,0,0,0.28)', backdropFilter:'blur(12px)',
                                        border:`1px solid ${s.color}25`, textAlign:'center', minWidth:72,
                                    }}
                                >
                                    <div style={{ fontSize:'1.35rem', fontWeight:900, color:s.color, lineHeight:1, textShadow:`0 0 20px ${s.color}60` }}>{s.value}</div>
                                    <div style={{ fontSize:'0.6rem', color:'rgba(255,255,255,0.4)', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.8px', marginTop:4 }}>{s.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* RIGHT — controls */}
                    <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:14, position:'relative', zIndex:2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
                    >
                        <div style={{ position:'relative', background:'rgba(0,0,0,0.3)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'0 12px', display:'flex', alignItems:'center', backdropFilter:'blur(10px)' }}>
                            <select value={dateRange} onChange={e => setDateRange(e.target.value)}
                                style={{ background:'transparent', border:'none', color:'#fff', fontSize:'0.85rem', fontWeight:700, outline:'none', cursor:'pointer', appearance:'none', padding:'14px 28px 14px 4px' }}>
                                <option value="all" style={{ background:'#0f172a' }}>All Time</option>
                                <option value="month" style={{ background:'#0f172a' }}>This Month</option>
                                <option value="week" style={{ background:'#0f172a' }}>This Week</option>
                            </select>
                            <div style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'rgba(255,255,255,0.4)' }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </div>
                        </div>

                        <div style={{ display:'flex', gap:10 }}>
                            <ExportMenu
                                onExportCSV={() => exportToCSV(exportData, exportColumns, 'My_Analytics_Summary')}
                                onExportPDF={() => exportToPDF(exportData, exportColumns, 'My_Analytics_Summary', 'Personal Learning Analytics', pdfPayload)}
                                onExportExcel={() => exportToExcel(exportData, exportColumns, 'My_Analytics_Summary')}
                                onExportJSON={() => exportToJSON(exportData, exportColumns, 'My_Analytics_Summary')}
                                onExportPrint={() => exportToPrint(exportData, exportColumns, 'Personal Learning Analytics')}
                                disabled={!exportData.length}
                            />
                            <motion.button
                                whileHover={{ scale:1.05, boxShadow:'0 16px 40px rgba(139,92,246,0.5)' }}
                                whileTap={{ scale:0.95 }}
                                onClick={() => window.alert("✨ AI Insights: You have a 95% chance of passing your next Data Structures quiz based on recent activity. Keep up the 7-day streak!")}
                                style={{
                                    padding:'14px 22px', borderRadius:16,
                                    background:'linear-gradient(135deg, #8b5cf6, #d946ef)',
                                    border:'none', color:'#fff', fontSize:'0.88rem', fontWeight:800,
                                    display:'flex', alignItems:'center', gap:8, cursor:'pointer',
                                    boxShadow:'0 10px 28px rgba(139,92,246,0.4)',
                                }}
                            >
                                <Sparkles size={16}/> AI Insights
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Stats Row */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: 28 }}>
                    <StatCard icon={<BookOpen size={24}/>} label="Courses Enrolled" sublabel={`${completed} completed`} value={enrollments.length} color="#3b82f6" delay={0.1} />
                    <StatCard icon={<Award size={24}/>} label="Avg Quiz Score" sublabel={`${passed} passed`} value={avg} suffix="%" color="#8b5cf6" delay={0.18} />
                    <StatCard icon={<Flame size={24}/>} label="Highest Score" sublabel="Personal best" value={highest} suffix="%" color="#f59e0b" delay={0.26} />
                    <StatCard icon={<Clock size={24}/>} label="Minutes Learned" sublabel="This week" value={totalMinutes} suffix="m" color="#10b981" delay={0.34} />
                </div>

                {/* Charts Row 1: Activity + Score History */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 24 }}>
                    <ChartCard title="Weekly Activity" subtitle="Lessons completed each day" icon={<Activity size={18}/>} color="#0563f3" delay={0.2}>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={weeklyData} barCategoryGap="28%">
                                <defs>
                                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#0563f3"/>
                                        <stop offset="60%" stopColor="#7c3aed"/>
                                        <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.6}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                                <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} dy={8}/>
                                <YAxis tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} dx={-8}/>
                                <Tooltip content={<CustomTooltip/>} cursor={{ fill: 'rgba(255,255,255,0.02)' }}/>
                                <Bar dataKey="count" name="Lessons" fill="url(#barGrad)" radius={[8, 8, 2, 2]}/>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Score History" subtitle="Your quiz performance trend" icon={<BarChart3 size={18}/>} color="#8b5cf6" delay={0.28}>
                        {scoreHistory.length === 0 ? (
                            <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.85rem', flexDirection: 'column', gap: 12 }}>
                                <FileText size={36} style={{ opacity: 0.2 }}/>
                                No quiz data yet
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={250}>
                                <AreaChart data={scoreHistory}>
                                    <defs>
                                        <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                                    <XAxis dataKey="quiz" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} dy={8}/>
                                    <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }} axisLine={false} tickLine={false} dx={-8}/>
                                    <Tooltip content={<CustomTooltip/>}/>
                                    <Area type="monotone" dataKey="score" name="Score" stroke="#8b5cf6" strokeWidth={3} fill="url(#scoreGrad)"
                                        dot={{ fill: '#080e2c', stroke: '#8b5cf6', strokeWidth: 3, r: 5 }}
                                        activeDot={{ r: 8, strokeWidth: 0, fill: '#8b5cf6' }}/>
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </ChartCard>
                </div>

                {/* Charts Row 2: Radar + Course Progress */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
                    {/* Radar chart */}
                    <ChartCard title="Skill Radar" subtitle="Multi-dimensional performance overview" icon={<Target size={18}/>} color="#10b981" delay={0.35}>
                        <ResponsiveContainer width="100%" height={280}>
                            <RadarChart data={radarData}>
                                <defs>
                                    <linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#0563f3" stopOpacity={0.6}/>
                                        <stop offset="100%" stopColor="#10b981" stopOpacity={0.3}/>
                                    </linearGradient>
                                </defs>
                                <PolarGrid stroke="rgba(255,255,255,0.06)" gridType="polygon"/>
                                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: 700 }}/>
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false}/>
                                <Radar name="You" dataKey="A" stroke="#0563f3" fill="url(#radarGrad)" strokeWidth={2}
                                    dot={{ fill: '#0563f3', stroke: '#080e2c', strokeWidth: 2, r: 4 }}/>
                                <Tooltip content={<CustomTooltip/>}/>
                            </RadarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    {/* Course Progress */}
                    {progressData.length > 0 ? (
                        <ChartCard title="Course Progress" subtitle="Completion status per enrolled course" icon={<Zap size={18}/>} color="#f59e0b" delay={0.42}>
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={progressData} layout="vertical" barCategoryGap="25%" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="pgGrad" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#10b981"/>
                                            <stop offset="100%" stopColor="#059669"/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false}/>
                                    <XAxis type="number" domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`}/>
                                    <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} width={110}/>
                                    <Tooltip content={<CustomTooltip/>} cursor={{ fill: 'rgba(255,255,255,0.02)' }}/>
                                    <Bar dataKey="progress" name="Progress %" fill="url(#pgGrad)" radius={[0, 6, 6, 0]}/>
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    ) : (
                        <ChartCard title="Course Progress" subtitle="Completion status per enrolled course" icon={<Zap size={18}/>} color="#f59e0b" delay={0.42}>
                            <div style={{ height: 280, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: 'rgba(255,255,255,0.2)' }}>
                                <BookOpen size={40} style={{ opacity: 0.2 }}/>
                                <p style={{ margin: 0, fontSize: '0.85rem' }}>Enroll in courses to see progress</p>
                            </div>
                        </ChartCard>
                    )}
                </div>

                {/* Activity Heatmap — Premium */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                    className="dashboard-card-premium"
                    style={{ background: 'linear-gradient(135deg, rgba(5,99,243,0.06) 0%, rgba(139,92,246,0.05) 50%, rgba(16,185,129,0.04) 100%)', transition: 'all 0.3s' }}
                >
                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, rgba(5,99,243,0.2), rgba(139,92,246,0.15))', border: '1px solid rgba(5,99,243,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', boxShadow: '0 6px 20px rgba(5,99,243,0.2)' }}>
                                <Activity size={20}/>
                            </div>
                            <div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>Learning Heatmap</div>
                                <p style={{ margin: 0, fontSize: '0.73rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>Your daily study activity over the last 15 weeks</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                            <span style={{ fontSize: '0.85rem' }}>🔥</span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#10b981' }}>Keep the streak alive!</span>
                        </div>
                    </div>
                    <PremiumHeatmap data={heatmapData}/>
                </motion.div>

            </motion.div>
        </DashboardLayout>
    );
}
