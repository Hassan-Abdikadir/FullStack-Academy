import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import {
    TrendingUp, Users, DollarSign, Activity, Download, Globe, Target,
    ChevronRight, ArrowRight, BarChart2, Zap, Award, Eye, Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

const PIE_COLORS = ['#0563f3', '#10b981', '#f59e0b', '#8b5cf6'];
const topRegions = [
    { country: 'Maroodi Jeex', code: 'MZ', p: 45, d: '14,230 students' },
    { country: 'Saaxil', code: 'SL', p: 20, d: '6,450 students' },
    { country: 'Awdal', code: 'AD', p: 15, d: '4,800 students' },
    { country: 'Togdheer', code: 'TD', p: 10, d: '3,210 students' },
    { country: 'Sanaag', code: 'SN', p: 10, d: '3,100 students' },
];

/* ── CountUp ── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        if (!inView || !target) return;
        let s = 0;
        const step = target / (duration / 16);
        const t = setInterval(() => { s += step; if (s >= target) { setVal(target); clearInterval(t); } else setVal(Math.floor(s)); }, 16);
        return () => clearInterval(t);
    }, [inView, target, duration]);
    return { val, ref };
}

const ChartTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'rgba(8,14,44,0.97)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 16px', backdropFilter: 'blur(20px)' }}>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginBottom: 6, textTransform: 'uppercase' }}>{label}</div>
            {payload.map((p, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, color: p.color, fontSize: '0.88rem', fontWeight: 700 }}>
                    <span>{p.name}:</span><strong>{typeof p.value === 'number' && p.value > 1000 ? `$${(p.value / 1000).toFixed(1)}k` : p.value}</strong>
                </div>
            ))}
        </div>
    );
};

const KpiCard = ({ m, i }) => {
    return (
        <motion.div className="dashboard-card-premium" custom={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -5 }} style={{ cursor: 'pointer', borderColor: m.color + '20' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>{m.title}</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', marginBottom: 10, letterSpacing: '-1px' }}>{m.val}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', fontWeight: 800, color: m.inc ? '#10b981' : '#f43f5e' }}>
                <TrendingUp size={13} style={{ transform: m.inc ? 'none' : 'rotate(180deg)' }} />{m.change} vs last period
            </div>
        </motion.div>
    );
};

export default function Analytics() {
    const [timeframe, setTimeframe] = useState('6M');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getStats();
            if (res.data?.success) {
                setStats(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to load analytics");
        } finally {
            setLoading(false);
        }
    };

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const revenueData = useMemo(() => {
        if (!stats?.revenueTrend) return [];
        return stats.revenueTrend.map(r => ({
            name: `${MONTHS[r._id.month - 1]}`,
            revenue: r.amount,
            profit: r.amount * 0.8 // Simulated 80% profit margin
        }));
    }, [stats]);

    const enrollmentData = useMemo(() => {
        if (!stats?.userTrend) return [];
        return stats.userTrend.map(u => ({
            name: u._id.substring(5), // YYYY-MM-DD -> MM-DD
            students: u.new
        }));
    }, [stats]);

    const trafficData = useMemo(() => {
        if (!stats?.roleStats) return [];
        return stats.roleStats.map(r => ({
            name: r._id.charAt(0).toUpperCase() + r._id.slice(1) + 's',
            value: r.count
        }));
    }, [stats]);

    const kpis = useMemo(() => {
        if (!stats) return [];
        return [
            { title: 'Gross Volume', val: `$${stats.totalRevenue.toLocaleString()}`, change: '+24.5%', inc: true, color: '#10b981' },
            { title: 'Total Enrollments', val: stats.totalEnrollments.toLocaleString(), change: '+18.2%', inc: true, color: '#0563f3' },
            { title: 'Total Courses', val: stats.totalCourses.toLocaleString(), change: '+4.1%', inc: true, color: '#8b5cf6' },
            { title: 'Total Users', val: stats.totalUsers.toLocaleString(), change: '+12.5%', inc: true, color: '#f59e0b' },
        ];
    }, [stats]);

    if (loading) {
        return (
            <DashboardLayout title="Business Analytics" fullHeight>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'rgba(255,255,255,0.5)' }}>Loading analytics...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Business Analytics" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(5,99,243,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#10b981', borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.15)' }}><Activity size={14} /> Analytics Engine</span>
                            <h1 className="ad-hero-title">Business Analytics</h1>
                            <p className="ad-hero-sub">In-depth analysis of sales, user acquisition, and traffic</p>
                            
                            {/* ── Controls Row ── */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 28, flexWrap: 'wrap' }}>

                                {/* Timeframe Segmented Selector */}
                                <div style={{
                                    background: 'rgba(255,255,255,0.04)',
                                    backdropFilter: 'blur(16px)',
                                    WebkitBackdropFilter: 'blur(16px)',
                                    borderRadius: 18,
                                    padding: '6px 8px',
                                    display: 'flex',
                                    gap: 8,
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                }}>
                                    {['1M', '3M', '6M', '1Y', 'ALL'].map(t => (
                                        <motion.button
                                            key={t}
                                            onClick={() => setTimeframe(t)}
                                            className="no-gradient"
                                            whileTap={{ scale: 0.92 }}
                                            style={{
                                                padding: '10px 22px',
                                                borderRadius: 12,
                                                background: timeframe === t
                                                    ? 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(5,99,243,0.18))'
                                                    : 'transparent',
                                                color: timeframe === t ? '#10b981' : 'rgba(255,255,255,0.35)',
                                                fontSize: '0.82rem',
                                                fontWeight: 800,
                                                letterSpacing: '0.8px',
                                                border: timeframe === t ? '1px solid rgba(16,185,129,0.3)' : '1px solid transparent',
                                                cursor: 'pointer',
                                                transition: 'all 0.22s ease',
                                                boxShadow: timeframe === t ? '0 0 18px rgba(16,185,129,0.18)' : 'none',
                                                minWidth: 52,
                                                textAlign: 'center',
                                            }}
                                        >
                                            {t}
                                        </motion.button>
                                    ))}
                                </div>

                                {/* Divider */}
                                <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.08)', borderRadius: 999, flexShrink: 0 }} />

                                {/* Export Button */}
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(revenueData, [
                                        { header: 'Month', key: 'name' },
                                        { header: 'Gross Revenue ($)', key: 'revenue' },
                                        { header: 'Net Profit ($)', key: 'profit' },
                                    ], 'Business_Analytics_Revenue')}
                                    onExportPDF={() => exportToPDF(revenueData, [
                                        { header: 'Month', key: 'name' },
                                        { header: 'Gross Revenue ($)', key: 'revenue' },
                                        { header: 'Net Profit ($)', key: 'profit' },
                                    ], 'Business_Analytics_Revenue', 'Business Analytics — Revenue Report')}
                                    onExportExcel={() => exportToExcel(revenueData, [
                                        { header: 'Month', key: 'name' },
                                        { header: 'Gross Revenue ($)', key: 'revenue' },
                                        { header: 'Net Profit ($)', key: 'profit' },
                                    ], 'Business_Analytics_Revenue')}
                                    onExportJSON={() => exportToJSON(revenueData, [
                                        { header: 'Month', key: 'name' },
                                        { header: 'Gross Revenue ($)', key: 'revenue' },
                                        { header: 'Net Profit ($)', key: 'profit' },
                                    ], 'Business_Analytics_Revenue')}
                                    onExportPrint={() => exportToPrint(revenueData, [
                                        { header: 'Month', key: 'name' },
                                        { header: 'Gross Revenue ($)', key: 'revenue' },
                                        { header: 'Net Profit ($)', key: 'profit' },
                                    ], 'Business Analytics — Revenue Report')}
                                    disabled={!revenueData.length}
                                />
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 420 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Performance</div>
                                <Globe size={16} color="#10b981" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {kpis.map((m, i) => (
                                    <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>{m.title}</div>
                                        <div style={{ fontSize: '1.4rem', color: m.color, fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{m.val}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: m.inc ? '#10b981' : '#f43f5e' }}>
                                            <TrendingUp size={12} style={{ transform: m.inc ? 'none' : 'rotate(180deg)' }} />{m.change}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Revenue Chart */}
                <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <BarChart2 size={18} color="#10b981" /> Financial Performance
                            </h3>
                            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'rgba(255,255,255,0.35)' }}>Gross Revenue vs Net Profit</p>
                        </div>
                        <div style={{ display: 'flex', gap: 16 }}>
                            {[{ c: '#0563f3', l: 'Gross Revenue' }, { c: '#10b981', l: 'Net Profit' }].map((leg, i) => (
                                <div key={i} style={{ display: 'flex', gap: 7, alignItems: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>
                                    <div style={{ width: 12, height: 12, borderRadius: 4, background: leg.c }} />{leg.l}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ height: 320, width: '100%' }}>
                        {revenueData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="gGross" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0563f3" stopOpacity={0.3} /><stop offset="95%" stopColor="#0563f3" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)', fontWeight: 600 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)', fontWeight: 600 }} tickFormatter={(v) => `$${v / 1000}k`} />
                                    <Tooltip content={<ChartTip />} />
                                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0563f3" strokeWidth={3} fillOpacity={1} fill="url(#gGross)" dot={false} activeDot={{ r: 6, fill: '#0563f3', stroke: '#fff', strokeWidth: 2 }} />
                                    <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#gNet)" dot={false} activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>Not enough revenue data</div>
                        )}
                    </div>
                </motion.div>

                {/* Student Enrollments Chart */}
                <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Users size={17} color="#8b5cf6" /> Student Registration Trend
                            </h3>
                            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>New users over the last 7 days</p>
                        </div>
                        <span style={{ padding: '4px 12px', borderRadius: 30, background: 'rgba(139,92,246,0.1)', color: '#a78bfa', fontSize: '0.72rem', fontWeight: 800, border: '1px solid rgba(139,92,246,0.2)' }}>Past 7 Days</span>
                    </div>
                    <div style={{ height: 220 }}>
                        {enrollmentData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={enrollmentData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="gEnroll" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.9} /><stop offset="95%" stopColor="#0563f3" stopOpacity={0.6} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} />
                                    <Tooltip content={<ChartTip />} />
                                    <Bar dataKey="students" name="New Students" fill="url(#gEnroll)" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>Not enough registration data</div>
                        )}
                    </div>
                </motion.div>

                {/* Bottom Grid: Traffic + Regions */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

                    {/* Roles Distribution */}
                    <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <h3 style={{ margin: '0 0 20px', fontSize: '1.1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><Target size={17} color="#f59e0b" /> User Base Distribution</h3>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ height: 220, width: '48%' }}>
                                {trafficData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={trafficData} cx="50%" cy="50%" innerRadius={58} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                                {trafficData.map((e, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={{ background: 'rgba(8,16,48,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontWeight: 800 }} itemStyle={{ color: '#fff' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>No user data</div>
                                )}
                            </div>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
                                {trafficData.map((t, i) => {
                                    const total = trafficData.reduce((s, d) => s + d.value, 0);
                                    const percent = total > 0 ? ((t.value / total) * 100).toFixed(1) : 0;
                                    return (
                                        <div key={i}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', marginBottom: 5, fontWeight: 600 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                                    <div style={{ width: 9, height: 9, borderRadius: '50%', background: PIE_COLORS[i] }} />{t.name}
                                                </div>
                                                <span style={{ fontWeight: 800, color: '#fff' }}>{percent}%</span>
                                            </div>
                                            <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.9, delay: 0.5 + i * 0.1 }}
                                                    style={{ height: '100%', background: PIE_COLORS[i], borderRadius: 999 }} />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </motion.div>

                    {/* Top Regions */}
                    <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                        <h3 style={{ margin: '0 0 20px', fontSize: '1.1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><Globe size={17} color="#60a5fa" /> Top Regions</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            {topRegions.map((r, i) => (
                                <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 800, color: '#fff', marginBottom: 6 }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ fontSize: '0.7rem', padding: '2px 7px', background: 'rgba(255,255,255,0.05)', borderRadius: 6, fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>{r.code}</span>
                                            {r.country}
                                        </span>
                                        <span style={{ color: '#dc2626' }}>{r.p}%</span>
                                    </div>
                                    <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 10, overflow: 'hidden', marginBottom: 3 }}>
                                        <motion.div initial={{ width: 0 }} animate={{ width: `${r.p}%` }} transition={{ duration: 1, delay: i * 0.1 }}
                                            style={{ height: '100%', background: 'linear-gradient(90deg, #dc2626, #7c3aed)', borderRadius: 999, boxShadow: '0 0 6px rgba(220,38,38,0.4)' }} />
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', textAlign: 'right', fontWeight: 600 }}>{r.d}</div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
