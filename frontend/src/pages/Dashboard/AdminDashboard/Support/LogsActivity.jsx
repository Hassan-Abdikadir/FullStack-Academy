import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Activity, Search, Shield, User, DollarSign, BookOpen, AlertTriangle, Server, RefreshCw, X, Clock, Cpu, Database, Wifi, BarChart2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

const activityData = [
    { time: '00:00', load: 12 }, { time: '04:00', load: 8 }, { time: '08:00', load: 35 },
    { time: '12:00', load: 78 }, { time: '16:00', load: 64 }, { time: '20:00', load: 42 },
];

const METRICS_DATA = [
    { label: 'CPU Usage', val: '42%', pct: 42, color: '#10b981', icon: <Cpu size={16} /> },
    { label: 'RAM Usage', val: '88%', pct: 88, color: '#f59e0b', icon: <Database size={16} /> },
    { label: 'DB Latency', val: '12ms', pct: 24, color: '#06b6d4', icon: <Wifi size={16} /> },
    { label: 'Requests/s', val: '1.2k', pct: 60, color: '#8b5cf6', icon: <BarChart2 size={16} /> },
];

const TYPE_CFG = {
    security: { color: '#f43f5e', icon: <Shield size={14} />, bg: 'rgba(244,63,94,0.1)' },
    payment: { color: '#10b981', icon: <DollarSign size={14} />, bg: 'rgba(16,185,129,0.1)' },
    content: { color: '#8b5cf6', icon: <BookOpen size={14} />, bg: 'rgba(139,92,246,0.1)' },
    course: { color: '#8b5cf6', icon: <BookOpen size={14} />, bg: 'rgba(139,92,246,0.1)' },
    user: { color: '#0563f3', icon: <User size={14} />, bg: 'rgba(5,99,243,0.1)' },
    system: { color: '#f59e0b', icon: <Server size={14} />, bg: 'rgba(245,158,11,0.1)' },
};

const TYPE_FILTERS = [
    { id: 'all', label: 'All Events', color: '#fff' },
    { id: 'security', label: 'Security', color: '#f43f5e' },
    { id: 'system', label: 'System', color: '#f59e0b' },
    { id: 'payment', label: 'Payments', color: '#10b981' },
    { id: 'content', label: 'Content', color: '#8b5cf6' },
    { id: 'user', label: 'Users', color: '#0563f3' },
];

export default function LogsActivity() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [showMetrics, setShowMetrics] = useState(false);

    const fetchLogs = useCallback(async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getLogs();
            if (res.data?.success) {
                setLogs(res.data.data.map(l => ({
                    id: `LOG-${l._id.substring(l._id.length - 6).toUpperCase()}`,
                    time: new Date(l.createdAt).toLocaleString(),
                    rawTime: l.createdAt,
                    type: l.type || 'system',
                    msg: l.message || l.action || 'Unknown Event',
                    user: l.userId?.fullName || 'System',
                })));
            }
        } catch (error) {
            toast.error("Failed to load system logs");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchLogs(); }, [fetchLogs]);

    const filtered = useMemo(() => logs.filter(l => {
        const mType = typeFilter === 'all' || l.type === typeFilter;
        const mSearch = l.msg.toLowerCase().includes(search.toLowerCase()) || l.user.toLowerCase().includes(search.toLowerCase());
        return mType && mSearch;
    }), [logs, search, typeFilter]);

    const typeCounts = useMemo(() => {
        const counts = {};
        logs.forEach(l => { counts[l.type] = (counts[l.type] || 0) + 1; });
        return counts;
    }, [logs]);

    const exportColumns = [
        { header: 'Log ID', key: 'id' },
        { header: 'Timestamp', key: 'time' },
        { header: 'Type', key: 'type' },
        { header: 'Message', key: 'msg' },
        { header: 'User', key: 'user' }
    ];

    return (
        <DashboardLayout title="System Logs" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Hero Banner */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#06b6d4', borderColor: 'rgba(6,182,212,0.3)', background: 'rgba(6,182,212,0.15)' }}><Activity size={14} /> Telemetry</span>
                            <h1 className="ad-hero-title">Logs & Activity</h1>
                            <p className="ad-hero-sub">Real-time system events, security audits, and admin actions</p>

                            <div className="ad-hero-actions" style={{ marginTop: 24, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'System_Logs')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'System_Logs', 'System Activity Logs')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'System_Logs')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'System_Logs')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'System Activity Logs')}
                                    disabled={!filtered.length}
                                    label="Export Logs"
                                />
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}
                                    className="dash-btn-outline"
                                    onClick={() => fetchLogs()}
                                    style={{ padding: '10px 18px', background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.82rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <motion.div animate={loading ? { rotate: 360 } : {}} transition={loading ? { repeat: Infinity, duration: 1, ease: 'linear' } : {}}>
                                        <RefreshCw size={14} />
                                    </motion.div>
                                    Refresh
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}
                                    className="dash-btn-primary"
                                    onClick={() => setShowMetrics(true)}
                                    style={{ padding: '10px 18px', background: 'linear-gradient(135deg, #06b6d4, #7c3aed)', border: 'none', fontSize: '0.82rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(6,182,212,0.3)' }}>
                                    <Server size={14} /> System Metrics
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Panel — System Load Chart */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 380, display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>System Load (24h)</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', fontWeight: 800, color: '#10b981' }}>
                                    <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                                        style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                                    Live
                                </div>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', height: 100 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={activityData}>
                                        <defs>
                                            <linearGradient id="logsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide />
                                        <Tooltip contentStyle={{ background: 'rgba(8,16,48,0.95)', border: 'none', borderRadius: 8, fontSize: '0.78rem' }} />
                                        <Area type="monotone" dataKey="load" stroke="#06b6d4" strokeWidth={2.5} fill="url(#logsAreaGrad)" dot={false} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>Total Logs</div>
                                    <div style={{ fontSize: '1.3rem', color: '#06b6d4', fontWeight: 900, lineHeight: 1 }}>{logs.length}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>Filtered</div>
                                    <div style={{ fontSize: '1.3rem', color: '#8b5cf6', fontWeight: 900, lineHeight: 1 }}>{filtered.length}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Main Log Feed */}
                <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    {/* Toolbar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
                        <div style={{ position: 'relative', flex: '1', minWidth: 200, maxWidth: 360 }}>
                            <Search size={14} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search logs, events or users..."
                                className="dash-input" style={{ paddingLeft: 42, height: 42 }} />
                        </div>

                        {/* Filter Pills */}
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {TYPE_FILTERS.map(f => (
                                <motion.button key={f.id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                                    className="no-gradient"
                                    onClick={() => setTypeFilter(f.id)}
                                    style={{
                                        padding: '8px 14px', borderRadius: 12, fontSize: '0.78rem', fontWeight: 800,
                                        background: typeFilter === f.id ? `${f.color}18` : 'rgba(255,255,255,0.03)',
                                        border: `1.5px solid ${typeFilter === f.id ? f.color : 'rgba(255,255,255,0.07)'}`,
                                        color: typeFilter === f.id ? f.color : 'rgba(255,255,255,0.5)',
                                        cursor: 'pointer', transition: 'all 0.2s',
                                        display: 'flex', alignItems: 'center', gap: 6
                                    }}>
                                    {f.label}
                                    {f.id !== 'all' && typeCounts[f.id] > 0 && (
                                        <span style={{ background: typeFilter === f.id ? f.color : 'rgba(255,255,255,0.1)', color: typeFilter === f.id ? '#fff' : 'rgba(255,255,255,0.5)', borderRadius: 20, padding: '1px 6px', fontSize: '0.65rem', fontWeight: 900 }}>
                                            {typeCounts[f.id]}
                                        </span>
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Log Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {loading ? (
                            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                                <div className="loader-ring" style={{ margin: '0 auto 16px' }} />
                                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem', fontWeight: 700 }}>Loading system logs...</div>
                            </div>
                        ) : filtered.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                style={{ padding: '60px 20px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.07)', borderRadius: 20 }}>
                                <Activity size={40} style={{ opacity: 0.1, margin: '0 auto 16px', display: 'block' }} />
                                <div style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>No logs match your filters.</div>
                            </motion.div>
                        ) : (
                            <AnimatePresence>
                                {filtered.map((log, i) => {
                                    const cfg = TYPE_CFG[log.type] || TYPE_CFG.system;
                                    return (
                                        <motion.div key={log.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(i * 0.03, 0.4) }}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px',
                                                background: 'rgba(255,255,255,0.02)', borderRadius: 14,
                                                borderLeft: `3px solid ${cfg.color}`, border: `1px solid rgba(255,255,255,0.05)`,
                                                borderLeftWidth: 3, borderLeftColor: cfg.color,
                                                transition: 'all 0.2s'
                                            }}
                                            whileHover={{ background: 'rgba(255,255,255,0.04)', borderColor: `rgba(255,255,255,0.1)` }}>
                                            <div style={{ width: 38, height: 38, borderRadius: 11, background: cfg.bg, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                {cfg.icon}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.88rem', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.msg}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <span style={{ color: cfg.color, background: cfg.bg, padding: '1px 8px', borderRadius: 6, fontWeight: 800, fontSize: '0.68rem', textTransform: 'uppercase' }}>{log.type}</span>
                                                    </span>
                                                    <span>By: <strong style={{ color: 'rgba(255,255,255,0.7)' }}>{log.user}</strong></span>
                                                    <span style={{ marginLeft: 'auto' }}>ID: <code style={{ fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)' }}>{log.id}</code></span>
                                                </div>
                                            </div>
                                            <div style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <Clock size={11} /> {log.time}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        )}
                    </div>
                </motion.div>
            </motion.div>

            {/* System Metrics Modal */}
            <AnimatePresence>
                {showMetrics && (
                    <div className="dash-modal-overlay" onClick={() => setShowMetrics(false)}>
                        <motion.div className="dash-modal" initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} onClick={e => e.stopPropagation()} style={{ maxWidth: 560, padding: 0, overflow: 'hidden' }}>
                            {/* Modal Header */}
                            <div style={{ padding: '28px 32px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(6,182,212,0.08), rgba(124,58,237,0.06))' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 13, background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06b6d4' }}>
                                        <Activity size={20} />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, color: '#fff' }}>Real-time System Metrics</h2>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Live platform performance snapshot</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowMetrics(false)} className="no-gradient"
                                    style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <X size={18} />
                                </button>
                            </div>

                            <div style={{ padding: 32 }}>
                                {/* Metric Bars */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                    {METRICS_DATA.map((m, i) => (
                                        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                                            style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ color: m.color }}>{m.icon}</div>
                                                    <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', fontWeight: 700 }}>{m.label}</span>
                                                </div>
                                                <span style={{ fontSize: '1.1rem', fontWeight: 900, color: m.color }}>{m.val}</span>
                                            </div>
                                            <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden' }}>
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${m.pct}%` }} transition={{ duration: 1, delay: 0.3 + i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                                                    style={{ height: '100%', background: `linear-gradient(90deg, ${m.color}99, ${m.color})`, borderRadius: 999, boxShadow: `0 0 8px ${m.color}60` }} />
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Load Chart */}
                                <div style={{ marginBottom: 24 }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Request Load (24h)</div>
                                    <div style={{ height: 140, background: 'rgba(255,255,255,0.02)', borderRadius: 12, padding: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={activityData}>
                                                <defs>
                                                    <linearGradient id="metricsGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                                                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.3)', fontWeight: 600 }} axisLine={false} tickLine={false} dy={8} />
                                                <YAxis hide />
                                                <Tooltip contentStyle={{ background: 'rgba(8,16,48,0.98)', border: 'none', borderRadius: 10, fontSize: '0.78rem' }} />
                                                <Area type="monotone" dataKey="load" stroke="#06b6d4" strokeWidth={2.5} fill="url(#metricsGrad)" dot={{ r: 3, fill: '#06b6d4' }} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Status Grid */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
                                    {[
                                        { l: 'API Gateway', s: 'online', lat: '12ms' },
                                        { l: 'Database', s: 'online', lat: '4ms' },
                                        { l: 'CDN', s: 'online', lat: '8ms' },
                                    ].map((svc, i) => (
                                        <div key={i} style={{ padding: '12px', borderRadius: 12, background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.12)', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4 }}>
                                                <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                                                    style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                                                <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase' }}>{svc.s}</span>
                                            </div>
                                            <div style={{ fontSize: '0.82rem', color: '#fff', fontWeight: 700 }}>{svc.l}</div>
                                            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>{svc.lat}</div>
                                        </div>
                                    ))}
                                </div>

                                <button className="dash-btn-primary" style={{ width: '100%', padding: '14px' }} onClick={() => setShowMetrics(false)}>
                                    Close Overview
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
