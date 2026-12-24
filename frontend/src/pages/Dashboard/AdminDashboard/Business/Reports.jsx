import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    FileText, Download, Calendar, TrendingUp, Users, DollarSign,
    BookOpen, Star, BarChart2, RefreshCw, ArrowUpRight
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { 
    exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint 
} from '../../../../utils/exportUtils';

const CAT_COLORS = ['#0563f3', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const REPORTS = [
    { type: 'financial', title: 'Financial & Transaction Report', size: 'CSV Auto-Generated', color: '#10b981', icon: <DollarSign size={16} /> },
    { type: 'users', title: 'Users Directory & Growth', size: 'CSV Auto-Generated', color: '#0563f3', icon: <Users size={16} /> },
    { type: 'courses', title: 'Courses Performance Metrics', size: 'CSV Auto-Generated', color: '#8b5cf6', icon: <BookOpen size={16} /> },
];

const ChartTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: 'rgba(8,14,44,0.97)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '10px 14px' }}>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginBottom: 4 }}>{label}</div>
            {payload.map((p, i) => <div key={i} style={{ color: p.color, fontSize: '0.85rem', fontWeight: 700 }}>{p.name}: <strong>{typeof p.value === 'number' && p.value > 100 ? `$${p.value.toLocaleString()}` : `${p.value}%`}</strong></div>)}
        </div>
    );
};

export default function Reports() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(null);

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
            toast.error("Failed to load reports data");
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadReport = async (type, format = 'csv') => {
        try {
            setDownloading(type);
            toast.loading(`Preparing ${format.toUpperCase()} ${type} report...`, { id: 'dl' });
            
            const res = await adminAPI.downloadReport(type);
            const csvString = res.data;

            if (!csvString) {
                toast.error("Received empty report data", { id: 'dl' });
                return;
            }

            const titleMap = {
                'financial': 'Financial & Transaction Report',
                'users': 'Users Directory & Growth Report',
                'courses': 'Courses Performance Metrics Report'
            };
            const reportTitle = titleMap[type] || 'Platform Report';
            const filename = `${type}_report`;

            // If user wants just raw CSV, we can download the blob directly
            if (format === 'csv') {
                const url = window.URL.createObjectURL(new Blob([csvString]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
                document.body.appendChild(link);
                link.click();
                link.remove();
                toast.success(`${type} CSV downloaded!`, { id: 'dl' });
                return;
            }

            // For other formats, we need to parse the CSV string to a data array
            const lines = csvString.trim().split('\n');
            if (lines.length < 2) {
                toast.error("Not enough data to generate report", { id: 'dl' });
                return;
            }

            const parseLine = (line) => line.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
            const headers = parseLine(lines[0]);
            const columns = headers.map(h => ({ header: h, key: h }));
            
            const data = lines.slice(1).map(line => {
                const values = parseLine(line);
                const row = {};
                headers.forEach((h, idx) => {
                    row[h] = values[idx] || '';
                });
                return row;
            });

            // Route to appropriate export utility
            switch (format) {
                case 'pdf':
                    exportToPDF(data, columns, filename, reportTitle);
                    break;
                case 'excel':
                    exportToExcel(data, columns, filename, reportTitle);
                    break;
                case 'json':
                    exportToJSON(data, columns, filename);
                    break;
                case 'print':
                    exportToPrint(data, columns, reportTitle);
                    break;
                default:
                    toast.error("Unsupported format", { id: 'dl' });
            }
            
            toast.success(`${format.toUpperCase()} generated!`, { id: 'dl' });
        } catch (error) {
            console.error("Download failed:", error);
            toast.error(`Failed to generate ${type} report`, { id: 'dl' });
        } finally {
            setDownloading(null);
        }
    };

    const revenueMonthly = useMemo(() => {
        if (!stats?.revenueTrend) return [];
        return stats.revenueTrend.map(r => ({
            name: `${MONTHS[r._id.month - 1]}`,
            revenue: r.amount
        }));
    }, [stats]);

    const trafficData = useMemo(() => {
        if (!stats?.roleStats) return [];
        const total = stats.roleStats.reduce((sum, r) => sum + r.count, 0);
        return stats.roleStats.map(r => ({
            name: r._id.charAt(0).toUpperCase() + r._id.slice(1) + 's',
            value: total > 0 ? parseFloat(((r.count / total) * 100).toFixed(1)) : 0
        }));
    }, [stats]);

    return (
        <DashboardLayout title="Platform Reports" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#c4b5fd', borderColor: 'rgba(139,92,246,0.3)', background: 'rgba(139,92,246,0.15)' }}><FileText size={14} /> Intelligence</span>
                            <h1 className="ad-hero-title">Platform Reports</h1>
                            <p className="ad-hero-sub">Business intelligence and platform analytics export</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                                <motion.button 
                                    whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.08)' }}
                                    whileTap={{ scale: 0.95 }}
                                    className="dash-btn-outline" 
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: 8, 
                                        background: loading ? 'rgba(255,255,255,0.05)' : 'transparent',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        padding: '10px 20px',
                                        borderRadius: 12,
                                        color: loading ? 'rgba(255,255,255,0.3)' : '#fff',
                                        fontWeight: 700,
                                        fontSize: '0.85rem'
                                    }} 
                                    onClick={fetchStats} 
                                    disabled={loading}
                                >
                                    <motion.div
                                        animate={loading ? { rotate: 360 } : { rotate: 0 }}
                                        transition={loading ? { repeat: Infinity, duration: 1, ease: "linear" } : { duration: 0.5 }}
                                        style={{ display: 'flex' }}
                                    >
                                        <RefreshCw size={15} />
                                    </motion.div>
                                    {loading ? 'Synchronizing...' : 'Refresh Data'}
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 420 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Summary</div>
                                <BarChart2 size={16} color="#8b5cf6" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {[
                                    { l: 'Total Revenue', v: `$${stats?.totalRevenue?.toLocaleString() || 0}`, c: '#10b981', i: <DollarSign size={12} /> },
                                    { l: 'Total Enrollments', v: stats?.totalEnrollments?.toLocaleString() || 0, c: '#f59e0b', i: <TrendingUp size={12} /> },
                                    { l: 'Total Users', v: stats?.totalUsers?.toLocaleString() || 0, c: '#0563f3', i: <Users size={12} /> },
                                    { l: 'Active Courses', v: stats?.totalCourses?.toLocaleString() || 0, c: '#8b5cf6', i: <BookOpen size={12} /> },
                                ].map((s, i) => (
                                    <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>{s.l}</div>
                                        <div style={{ fontSize: '1.4rem', color: s.c, fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{s.v}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: s.c }}>
                                            {s.i} Platform Total
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
                {loading && !stats ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, color: 'rgba(255,255,255,0.5)' }}>Loading reports data...</div>
                ) : (
                    <>
                        {/* Charts Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                                <h3 style={{ margin: '0 0 20px', fontSize: '1.05rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <TrendingUp size={16} color="#10b981" /> Monthly Revenue Trend
                                </h3>
                                <div style={{ height: 220 }}>
                                    {revenueMonthly.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={revenueMonthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                                <defs>
                                                    <linearGradient id="rptRev" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)', fontWeight: 600 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }} tickFormatter={v => `$${v / 1000}k`} />
                                                <Tooltip content={<ChartTip />} />
                                                <Area type="monotone" name="Revenue" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#rptRev)" dot={false} activeDot={{ r: 5, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>Not enough data</div>
                                    )}
                                </div>
                            </motion.div>
                            <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                                <h3 style={{ margin: '0 0 20px', fontSize: '1.05rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Users size={16} color="#0563f3" /> User Roles Breakdown
                                </h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <div style={{ height: 220, width: '50%' }}>
                                        {trafficData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={trafficData} cx="50%" cy="50%" innerRadius={58} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                                                    {trafficData.map((e, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                                                </Pie>
                                                <Tooltip contentStyle={{ background: 'rgba(8,16,48,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontWeight: 800 }} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        ) : (
                                            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>No distribution data</div>
                                        )}
                                    </div>
                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
                                        {trafficData.map((c, i) => (
                                            <div key={i}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)', marginBottom: 5, fontWeight: 700 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}><div style={{ width: 9, height: 9, borderRadius: '50%', background: CAT_COLORS[i % CAT_COLORS.length] }} />{c.name}</div>
                                                    <strong style={{ color: '#fff' }}>{c.value}%</strong>
                                                </div>
                                                <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden' }}>
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${c.value}%` }} transition={{ duration: 0.9, delay: 0.4 + i * 0.1 }} style={{ height: '100%', background: CAT_COLORS[i % CAT_COLORS.length], borderRadius: 999 }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        </div>
        
                        {/* Downloadable Reports */}
                        <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                            <h3 style={{ margin: '0 0 20px', fontSize: '1.1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <FileText size={17} color="#dc2626" /> Download Center
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {REPORTS.map((r, i) => (
                                    <motion.div key={r.type} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 + i * 0.07 }}
                                        style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, cursor: 'default', transition: 'all 0.2s' }}>
                                        <div style={{ width: 42, height: 42, borderRadius: 13, background: r.color + '15', color: r.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{r.icon}</div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem', marginBottom: 3 }}>{r.title}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'flex', gap: 12 }}>
                                                <span><Calendar size={11} style={{ display: 'inline', marginRight: 4 }} />Current Snapshot</span>
                                                <span style={{ color: r.color, background: r.color + '10', padding: '2px 8px', borderRadius: 6, fontWeight: 800, fontSize: '0.7rem' }}>{r.size}</span>
                                            </div>
                                        </div>
                                        <ExportMenu 
                                            onExportCSV={() => handleDownloadReport(r.type, 'csv')}
                                            onExportPDF={() => handleDownloadReport(r.type, 'pdf')}
                                            onExportExcel={() => handleDownloadReport(r.type, 'excel')}
                                            onExportJSON={() => handleDownloadReport(r.type, 'json')}
                                            onExportPrint={() => handleDownloadReport(r.type, 'print')}
                                            disabled={downloading === r.type}
                                            label={downloading === r.type ? "Generating..." : "Download"}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
