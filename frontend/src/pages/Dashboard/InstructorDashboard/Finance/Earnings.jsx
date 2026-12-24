import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { instructorAPI } from '../../../../services/api';
import {
    DollarSign, TrendingUp, Download, Calendar, Filter,
    CreditCard, ArrowUpRight, Activity, Wallet, BarChart2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

export default function Earnings() {
    const [earningsData, setEarningsData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('6m'); // 1m, 3m, 6m, 1y, all

    const fetchEarnings = useCallback(async () => {
        try {
            setLoading(true);
            const res = await instructorAPI.getEarnings().catch(() => ({ data: { data: {} } }));
            const data = res.data?.data || res.data || {};
            setEarningsData({
                total: data.totalEarnings || 0,
                available: data.availableBalance || 0,
                pending: data.pendingClearance || 0,
                history: data.history || [],
                recent: data.recentTransactions || []
            });
        } catch (err) {
            toast.error('Failed to load earnings');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchEarnings(); }, [fetchEarnings]);

    const chartData = useMemo(() => {
        if (!earningsData?.history) return [];
        return earningsData.history; // Based on dateRange ideally, filtered here
    }, [earningsData, dateRange]);

    const ChartTip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null;
        return (
            <div style={{ background: 'rgba(8,16,48,0.95)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px', borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>{label}</div>
                <div style={{ color: '#10b981', fontWeight: 900, fontSize: '1.2rem' }}>${payload[0].value.toLocaleString()}</div>
            </div>
        );
    };

    const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

    const exportColumns = [
        { header: 'Transaction ID', key: 'id' },
        { header: 'Date', key: 'date' },
        { header: 'Type', key: 'type' },
        { header: 'Course', key: 'course' },
        { header: 'Amount ($)', key: 'amount' }
    ];

    return (
        <DashboardLayout title="Revenue & Earnings">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(16,185,129,0.13) 0%, rgba(5,150,105,0.08) 60%, rgba(6,182,212,0.04) 100%)', borderColor: 'rgba(16,185,129,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(5,150,105,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, 20, 0], y: [0, -15, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(16,185,129,0.18)', borderColor: 'rgba(16,185,129,0.35)', color: '#10b981' }}>
                                <DollarSign size={12} />
                                <span>Finance</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Lifetime <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Earnings</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Track your <strong>revenue</strong>, sales history, and available balance.
                            </p>
                            <div className="id2-hero-actions">
                                <ExportMenu 
                                    onExportCSV={() => exportToCSV(earningsData?.recent || [], exportColumns, 'Earnings_History')}
                                    onExportPDF={() => exportToPDF(earningsData?.recent || [], exportColumns, 'Earnings_History', 'Earnings & Transactions History')}
                                    onExportExcel={() => exportToExcel(earningsData?.recent || [], exportColumns, 'Earnings_History')}
                                    onExportJSON={() => exportToJSON(earningsData?.recent || [], exportColumns, 'Earnings_History')}
                                    onExportPrint={() => exportToPrint(earningsData?.recent || [], exportColumns, 'Earnings & Transactions History')}
                                    disabled={!earningsData?.recent?.length}
                                />
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(16,185,129,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Earnings Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Available Balance', value: `$${loading ? '...' : (earningsData?.available || 0).toLocaleString()}`, icon: <Wallet size={20} />, color: '#10b981' },
                                    { label: 'Total Earnings', value: `$${loading ? '...' : (earningsData?.total || 0).toLocaleString()}`, icon: <TrendingUp size={20} />, color: '#6366f1' },
                                    { label: 'Pending', value: `$${loading ? '...' : (earningsData?.pending || 0).toLocaleString()}`, icon: <Activity size={20} />, color: '#f59e0b' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color, fontSize: '1.4rem' }}>{s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>AVAILABLE / TOTAL</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#10b981' }}>{earningsData?.total > 0 ? Math.round((earningsData.available / earningsData.total) * 100) : 0}%</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: earningsData?.total > 0 ? `${(earningsData.available / earningsData.total) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #10b981, #34d399)', boxShadow: '0 0 8px rgba(16,185,129,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 24 }}>
                    
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="dashboard-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><BarChart2 size={18} color="#10b981" /> Revenue Trend</h3>
                            <select className="dash-select" style={{ padding: '6px 12px', fontSize: '0.8rem', minWidth: 100 }} value={dateRange} onChange={e => setDateRange(e.target.value)}>
                                <option value="1m">This Month</option>
                                <option value="3m">Last 3 Months</option>
                                <option value="6m">Last 6 Months</option>
                                <option value="1y">This Year</option>
                            </select>
                        </div>
                        <div style={{ height: 320 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }} tickFormatter={v => `$${v}`} />
                                    <Tooltip content={<ChartTip />} />
                                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fill="url(#colorRev)" activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="dashboard-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>Recent Transactions</h3>
                            <button className="no-gradient" style={{ background: 'transparent', border: 'none', color: '#6366f1', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>View All</button>
                        </div>
                        {loading ? <div style={{ color: 'rgba(255,255,255,0.4)' }}>Loading ledger...</div> : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                {(earningsData?.recent || []).map((t, i) => {
                                    const isPos = t.amount > 0;
                                    return (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                                <div style={{ width: 40, height: 40, borderRadius: 12, background: isPos ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)', color: isPos ? '#10b981' : '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    {isPos ? <ArrowUpRight size={18} /> : <CreditCard size={18} />}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', marginBottom: 4 }}>{t.type}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', display: 'flex', gap: 8 }}>
                                                        <span>{t.course}</span> • <span>{t.date}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: 900, color: isPos ? '#10b981' : '#fff', fontSize: '1rem' }}>
                                                {isPos ? '+' : ''}${Math.abs(t.amount).toFixed(2)}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>

                </div>
            </motion.div>
        </DashboardLayout>
    );
}
