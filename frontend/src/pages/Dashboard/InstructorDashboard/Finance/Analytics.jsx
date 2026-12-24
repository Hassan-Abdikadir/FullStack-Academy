import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
    CartesianGrid, PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { BarChart2, Users, TrendingUp, Eye, Star, BookOpen, Award, Globe } from 'lucide-react';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import { instructorAPI, courseAPI } from '../../../../services/api';
import toast from 'react-hot-toast';

const trafficSources = [
    { name: 'Organic Search', value: 44, color: '#818cf8' },
    { name: 'Direct Traffic', value: 28, color: '#10b981' },
    { name: 'Social Media',   value: 18, color: '#f59e0b' },
    { name: 'Referrals',      value: 10, color: '#ec4899' },
];

const AreaTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'rgba(8,16,48,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '12px 18px', backdropFilter: 'blur(20px)' }}>
            <p style={{ margin: '0 0 4px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</p>
            <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#818cf8' }}>{payload[0].value} students</p>
        </div>
    );
};

const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item    = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function Analytics() {
    const [period, setPeriod] = useState('7d');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ views: 0, enrollments: 0, revenue: 0, satisfaction: 0 });
    const [enrollmentChart, setEnrollmentChart] = useState([]);
    const [coursePerformance, setCoursePerformance] = useState([]);

    useEffect(() => {
        fetchAnalytics();
    }, [period]);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const [statsRes, earningsRes] = await Promise.all([
                instructorAPI.getDashboardStats().catch(() => ({ data: { data: {} } })),
                instructorAPI.getEarnings().catch(() => ({ data: { data: {} } })),
            ]);

            const s = statsRes.data?.data || {};
            const e = earningsRes.data?.data || {};

            setStats({
                views: s.totalStudents ? s.totalStudents * 8 : 0,
                enrollments: s.totalStudents || 0,
                revenue: e.totalEarnings || 0,
                satisfaction: s.avgRating ? Math.round(s.avgRating * 20) : 0,
            });

            // Build enrollment chart from earnings history
            const history = e.history || [];
            if (history.length > 0) {
                const chartData = history.slice(-7).map((h, i) => ({
                    name: h.month || `Day ${i+1}`,
                    students: Math.round((h.revenue || 0) / 30)
                }));
                setEnrollmentChart(chartData);
            } else {
                setEnrollmentChart([
                    { name: 'Mon', students: 0 }, { name: 'Tue', students: 0 },
                    { name: 'Wed', students: 0 }, { name: 'Thu', students: 0 },
                    { name: 'Fri', students: 0 }, { name: 'Sat', students: 0 },
                    { name: 'Sun', students: 0 },
                ]);
            }

            // Fetch courses for performance table
            const coursesRes = await courseAPI.getInstructorCourses().catch(() => ({ data: { data: [] } }));
            const courses = coursesRes.data?.data || [];
            setCoursePerformance(courses.slice(0, 6).map(c => ({
                name: c.title,
                students: c.enrollmentCount || 0,
                rating: c.rating?.average || 0,
                revenue: (c.enrollmentCount || 0) * (c.price || 0) * 0.7,
            })));
        } catch (err) {
            toast.error('Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    const statCards = useMemo(() => [
        { label: 'Profile Views',    value: stats.views.toLocaleString(),        icon: <Eye size={18} />,       color: '#818cf8', bg: 'rgba(99,102,241,0.12)',  suffix: '' },
        { label: 'New Enrollments',  value: stats.enrollments.toLocaleString(),  icon: <Users size={18} />,     color: '#10b981', bg: 'rgba(16,185,129,0.12)',  suffix: '' },
        { label: 'Revenue Generated',value: `$${stats.revenue.toLocaleString()}`,icon: <TrendingUp size={18} />,color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  suffix: '' },
        { label: 'Satisfaction Rate', value: `${stats.satisfaction}%`,           icon: <Star size={18} />,      color: '#ec4899', bg: 'rgba(236,72,153,0.12)', suffix: '' },
    ], [stats]);

    return (
        <DashboardLayout title="Course Analytics" fullHeight>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(99,102,241,0.13) 0%, rgba(139,92,246,0.08) 60%, rgba(6,182,212,0.04) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '20px 28px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(99,102,241,0.18)', borderColor: 'rgba(99,102,241,0.35)', color: '#818cf8' }}>
                                <BarChart2 size={12} />
                                <span>Finance Analytics</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Performance <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #818cf8, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Analytics</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Deep insights into <strong>student engagement</strong>, reach, and revenue.
                            </p>
                            <div className="id2-hero-actions" style={{ flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: 4, gap: 2 }}>
                                    {['7d', '30d', '90d'].map(t => (
                                        <motion.button key={t} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                            onClick={() => setPeriod(t)}
                                            style={{ padding: '8px 18px', borderRadius: 10, border: 'none', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s',
                                                background: period === t ? 'rgba(99,102,241,0.2)' : 'transparent',
                                                color: period === t ? '#818cf8' : 'rgba(255,255,255,0.4)',
                                                boxShadow: period === t ? '0 4px 16px rgba(99,102,241,0.15)' : 'none' }}>
                                            {t === '7d' ? 'Week' : t === '30d' ? 'Month' : '90 Days'}
                                        </motion.button>
                                    ))}
                                </div>
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(coursePerformance, [
                                        { header: 'Course', key: 'name' },
                                        { header: 'Students', key: 'students' },
                                        { header: 'Avg Rating', key: 'rating' },
                                        { header: 'Revenue ($)', key: 'revenue' },
                                    ], 'Course_Performance')}
                                    onExportPDF={() => exportToPDF(coursePerformance, [
                                        { header: 'Course', key: 'name' },
                                        { header: 'Students', key: 'students' },
                                        { header: 'Avg Rating', key: 'rating' },
                                        { header: 'Revenue ($)', key: 'revenue' },
                                    ], 'Course_Performance', 'Course Performance Report')}
                                    onExportExcel={() => exportToExcel(coursePerformance, [
                                        { header: 'Course', key: 'name' },
                                        { header: 'Students', key: 'students' },
                                        { header: 'Avg Rating', key: 'rating' },
                                        { header: 'Revenue ($)', key: 'revenue' },
                                    ], 'Course_Performance')}
                                    onExportJSON={() => exportToJSON(coursePerformance, [
                                        { header: 'Course', key: 'name' },
                                        { header: 'Students', key: 'students' },
                                        { header: 'Avg Rating', key: 'rating' },
                                        { header: 'Revenue ($)', key: 'revenue' },
                                    ], 'Course_Performance')}
                                    onExportPrint={() => exportToPrint(coursePerformance, [
                                        { header: 'Course', key: 'name' },
                                        { header: 'Students', key: 'students' },
                                        { header: 'Avg Rating', key: 'rating' },
                                        { header: 'Revenue ($)', key: 'revenue' },
                                    ], 'Course Performance Report')}
                                />
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Period Stats</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {statCards.slice(0, 3).map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color, fontSize: s.value.length > 6 ? '1.3rem' : '1.7rem' }}>{s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>SATISFACTION RATE</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#ec4899' }}>{stats.satisfaction}%</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div animate={{ width: `${stats.satisfaction}%` }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #6366f1, #a78bfa)', boxShadow: '0 0 8px rgba(99,102,241,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Charts Row ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 24, marginBottom: 28 }}>

                    {/* Enrollment Area Chart */}
                    <motion.div variants={item} initial="hidden" animate="visible" className="dashboard-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Users size={16} style={{ color: '#818cf8' }} /> Enrollment Trend
                            </h3>
                            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)', fontWeight: 700 }}>
                                {enrollmentChart.reduce((s, d) => s + d.students, 0)} total this period
                            </span>
                        </div>
                        <AnimatePresence mode="wait">
                            <motion.div key={period} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: 240 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={enrollmentChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%"   stopColor="#818cf8" stopOpacity={0.35} />
                                                <stop offset="100%" stopColor="#818cf8" stopOpacity={0}    />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} />
                                        <Tooltip cursor={{ stroke: 'rgba(255,255,255,0.06)' }} content={<AreaTooltip />} />
                                        <Area type="monotone" dataKey="students" stroke="#818cf8" strokeWidth={2.5} fill="url(#areaGrad)" dot={{ fill: '#818cf8', r: 3, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>

                    {/* Traffic Sources Donut */}
                    <motion.div variants={item} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: '0 0 20px', fontSize: '1.05rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Globe size={16} style={{ color: '#10b981' }} /> Traffic Sources
                        </h3>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <PieChart width={180} height={160}>
                                <Pie data={trafficSources} cx="50%" cy="50%" innerRadius={54} outerRadius={80} dataKey="value" strokeWidth={0} paddingAngle={3}>
                                    {trafficSources.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                </Pie>
                            </PieChart>
                            <div style={{ width: '100%', marginTop: 8 }}>
                                {trafficSources.map((s, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, boxShadow: `0 0 8px ${s.color}80` }} />
                                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.55)', fontWeight: 600 }}>{s.name}</span>
                                        </div>
                                        <span style={{ fontWeight: 900, color: '#fff', fontSize: '0.88rem' }}>{s.value}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ── Course Performance Table ── */}
                <motion.div variants={item} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '22px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <BookOpen size={16} style={{ color: '#f59e0b' }} /> Course Performance Breakdown
                        </h3>
                    </div>
                    <table className="dash-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Course</th>
                                <th>Students</th>
                                <th style={{ width: '34%' }}>Engagement Rate</th>
                                <th>Avg Rating</th>
                                <th style={{ textAlign: 'right' }}>Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            {coursePerformance.map((c, i) => {
                                const rankColors = ['#f59e0b', '#60a5fa', '#10b981'];
                                const engagePct = Math.round((c.students / 124) * 100);
                                return (
                                    <tr key={i}>
                                        <td>
                                            <div style={{ width: 32, height: 32, borderRadius: 10, background: `${rankColors[i]}15`, color: rankColors[i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.9rem' }}>
                                                #{i + 1}
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem' }}>{c.name}</div>
                                        </td>
                                        <td style={{ fontWeight: 800, color: '#fff' }}>{c.students.toLocaleString()}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 6, overflow: 'hidden' }}>
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${engagePct}%` }} transition={{ duration: 0.8, delay: i * 0.15, ease: 'easeOut' }}
                                                        style={{ height: '100%', background: `linear-gradient(90deg, ${rankColors[i]}, ${rankColors[i]}aa)`, borderRadius: 6 }} />
                                                </div>
                                                <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontWeight: 700, flexShrink: 0 }}>{engagePct}%</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                                <Star size={13} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                                                <span style={{ fontWeight: 800, color: '#fff' }}>{c.rating}</span>
                                            </div>
                                        </td>
                                        <td style={{ textAlign: 'right', fontWeight: 900, color: '#10b981', fontSize: '1rem' }}>${c.revenue.toLocaleString()}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </motion.div>

            </motion.div>
        </DashboardLayout>
    );
}
