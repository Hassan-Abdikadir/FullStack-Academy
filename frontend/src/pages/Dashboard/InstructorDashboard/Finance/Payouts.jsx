import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { instructorAPI } from '../../../../services/api';
import {
    CreditCard, ArrowUpRight, Clock, CheckCircle, AlertCircle,
    Building2, FileText, ChevronRight, Download, DollarSign, X
} from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

export default function Payouts() {
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ available: 0, pending: 0, totalWithdrawn: 0 });

    const [showRequestModal, setShowRequestModal] = useState(false);
    const [requestAmount, setRequestAmount] = useState('');
    const [method, setMethod] = useState('bank');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const payoutRes = await instructorAPI.getMyPayouts().catch(() => ({ data: { data: [] } }));
            setPayouts(payoutRes.data?.data || payoutRes.data || []);

            const earnRes = await instructorAPI.getEarnings().catch(() => ({ data: { data: {} } }));
            const eData = earnRes.data?.data || {};
            setStats({
                available: eData.availableBalance || 0,
                pending: eData.pendingClearance || 0,
                totalWithdrawn: eData.totalWithdrawn || 0,
            });
        } catch {
            toast.error('Could not load payout history');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleRequest = async (e) => {
        e.preventDefault();
        const amt = parseFloat(requestAmount);
        if (isNaN(amt) || amt < 50) return toast.error('Minimum payout request is $50');
        if (amt > stats.available) return toast.error('Insufficient available funds');

        try {
            await instructorAPI.requestPayout({ amount: amt, method });
            toast.success('Payout request submitted successfully!');
            setShowRequestModal(false);
            setRequestAmount('');
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error submitting payout request');
        }
    };

    const getStatusIcon = (status) => {
        if (status === 'completed' || status === 'paid') return <CheckCircle size={14} color="#10b981" />;
        if (status === 'pending') return <Clock size={14} color="#f59e0b" />;
        return <AlertCircle size={14} color="#f43f5e" />;
    };

    const exportColumns = [
        { header: 'Transaction ID', key: p => p._id ? p._id.substring(0,8).toUpperCase() : `TRX-${Math.floor(Math.random()*1000)}` },
        { header: 'Date', key: p => new Date(p.createdAt || p.date || Date.now()).toLocaleDateString() },
        { header: 'Method', key: p => p.method || 'Bank Transfer' },
        { header: 'Amount ($)', key: p => p.amount || 0 },
        { header: 'Status', key: p => p.status || 'pending' }
    ];

    return (
        <DashboardLayout title="Payouts & Withdrawals">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(5,99,243,0.13) 0%, rgba(124,58,237,0.08) 60%, rgba(99,102,241,0.04) 100%)', borderColor: 'rgba(5,99,243,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(5,99,243,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 18, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(5,99,243,0.18)', borderColor: 'rgba(5,99,243,0.35)', color: '#3b82f6' }}>
                                <CreditCard size={12} />
                                <span>Finance</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Payouts & <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Withdrawals</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Request payouts and view your <strong>transaction history</strong>.
                            </p>
                            <div className="id2-hero-actions">
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    className="dash-btn-primary" onClick={() => setShowRequestModal(true)}
                                    style={{ background: 'linear-gradient(135deg, #0563f3, #4f46e5)', border: 'none', boxShadow: '0 8px 24px rgba(5,99,243,0.3)' }}>
                                    <DollarSign size={16} /> Request Payout
                                </motion.button>
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(5,99,243,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Payout Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Available', value: `$${stats.available.toLocaleString()}`, icon: <DollarSign size={20} />, color: '#10b981' },
                                    { label: 'Pending', value: `$${stats.pending.toLocaleString()}`, icon: <Clock size={20} />, color: '#f59e0b' },
                                    { label: 'Withdrawn', value: `$${stats.totalWithdrawn.toLocaleString()}`, icon: <CheckCircle size={20} />, color: '#6366f1' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color, fontSize: '1.4rem' }}>{loading ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(5,99,243,0.06)', border: '1px solid rgba(5,99,243,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>PAYOUT REQUESTS</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#3b82f6' }}>{payouts.length} total</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: payouts.length > 0 ? `${Math.min(100, (payouts.filter(p => p.status === 'completed' || p.status === 'paid').length / payouts.length) * 100)}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #0563f3, #6366f1)', boxShadow: '0 0 8px rgba(5,99,243,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                <div className="dashboard-card-premium" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}><FileText size={18} color="#6366f1" /> Payout History</h3>
                        <ExportMenu 
                            onExportCSV={() => exportToCSV(payouts, exportColumns, 'Payouts_Statement')}
                            onExportPDF={() => exportToPDF(payouts, exportColumns, 'Payouts_Statement', 'Instructor Payouts Statement')}
                            onExportExcel={() => exportToExcel(payouts, exportColumns, 'Payouts_Statement')}
                            onExportJSON={() => exportToJSON(payouts, exportColumns, 'Payouts_Statement')}
                            onExportPrint={() => exportToPrint(payouts, exportColumns, 'Instructor Payouts Statement')}
                            disabled={!payouts.length}
                        />
                    </div>

                    {loading ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading records...</div>
                    ) : payouts.length === 0 ? (
                        <div style={{ padding: 60, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                            <CreditCard size={40} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No payouts yet</h3>
                            <p>When you request a payout, it will appear here.</p>
                        </div>
                    ) : (
                        <table className="dash-table" style={{ width: '100%' }}>
                            <thead>
                                <tr>
                                    <th>Transaction ID</th>
                                    <th>Date</th>
                                    <th>Method</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payouts.map((p, i) => (
                                    <tr key={p._id || i}>
                                        <td style={{ fontFamily: 'monospace', color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>{p._id ? p._id.substring(0,8).toUpperCase() : `TRX-${1000+i}`}</td>
                                        <td style={{ color: 'rgba(255,255,255,0.8)' }}>{new Date(p.createdAt || p.date || Date.now()).toLocaleDateString()}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                {p.method === 'bank' ? <Building2 size={14} /> : <CreditCard size={14} />}
                                                <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{p.method || 'Bank Transfer'}</span>
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: 800, color: '#fff' }}>${(p.amount || 0).toLocaleString()}</td>
                                        <td>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', background: p.status === 'completed' || p.status === 'paid' ? 'rgba(16,185,129,0.1)' : (p.status === 'pending' ? 'rgba(245,158,11,0.1)' : 'rgba(244,63,94,0.1)'), color: p.status === 'completed' || p.status === 'paid' ? '#10b981' : (p.status === 'pending' ? '#f59e0b' : '#f43f5e') }}>
                                                {getStatusIcon(p.status || 'pending')} {p.status || 'pending'}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Request Modal */}
                {showRequestModal && document.body && createPortal(
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.92)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                        <motion.div initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="dashboard-card-premium" style={{ maxWidth: 500, width: '100%', padding: 0 }}>
                            <div style={{ padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}><ArrowUpRight size={18} color="#0563f3" /> Request Payout</h2>
                                <button onClick={() => setShowRequestModal(false)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={18} /></button>
                            </div>
                            <form onSubmit={handleRequest} style={{ padding: 30 }}>
                                <div style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)', padding: 16, borderRadius: 12, marginBottom: 24, textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>Available to Withdraw</div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#10b981' }}>${stats.available.toLocaleString()}</div>
                                </div>
                                <div className="dash-form-group">
                                    <label className="dash-label">Amount to Withdraw ($)</label>
                                    <ValidatedInput type="text" className="dash-input" required 
                                        validationType="decimal"
                                        value={requestAmount} onChange={e => setRequestAmount(e.target.value)} placeholder="e.g. 500" />
                                </div>
                                <div className="dash-form-group">
                                    <label className="dash-label">Payout Method</label>
                                    <select className="dash-select" value={method} onChange={e => setMethod(e.target.value)}>
                                        <option value="bank">Bank Transfer</option>
                                        <option value="paypal">PayPal</option>
                                    </select>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 16, lineHeight: 1.5 }}>
                                    Note: Payouts take 2-3 business days to process. Minimum withdrawal amount is $50.00.
                                </div>
                                <button type="submit" className="dash-btn-primary" style={{ width: '100%', marginTop: 24, padding: 16, fontSize: '1rem', background: 'linear-gradient(135deg, #0563f3, #4f46e5)', border: 'none' }}>
                                    Submit Request
                                </button>
                            </form>
                        </motion.div>
                    </div>, document.body
                )}
            </motion.div>
        </DashboardLayout>
    );
}
