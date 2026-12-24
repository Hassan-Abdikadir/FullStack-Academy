import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    DollarSign, Search, Filter, Download, ArrowUpRight,
    RefreshCcw, CreditCard, TrendingUp, CheckCircle, Clock, XCircle, Edit,
    Hash, Calendar, Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const STATUS_CFG = {
    completed: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle size={11} />, label: 'Completed' },
    processing: { color: '#0563f3', bg: 'rgba(5,99,243,0.1)', icon: <RefreshCcw size={11} />, label: 'Processing' },
    pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Clock size={11} />, label: 'Pending' },
    rejected: { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', icon: <XCircle size={11} />, label: 'Rejected' },
};

export default function AdminPayouts() {
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchPayouts();
    }, []);

    const fetchPayouts = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getAllPayouts();
            if (res.data?.success) {
                setPayouts(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to fetch payouts");
        } finally {
            setLoading(false);
        }
    };

    const formattedData = useMemo(() => {
        return payouts.map(p => ({
            _id: p._id,
            id: p._id.substring(0, 8),
            date: new Date(p.createdAt).toLocaleDateString(),
            instructor: p.instructorId?.fullName || 'Unknown Instructor',
            email: p.instructorId?.email || 'N/A',
            amount: p.amount,
            method: p.method,
            status: p.status,
            notes: p.notes
        }));
    }, [payouts]);

    const filtered = useMemo(() => formattedData.filter(p => {
        const matchSearch = p.id.toLowerCase().includes(search.toLowerCase()) || p.instructor.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || p.status === statusFilter;
        return matchSearch && matchStatus;
    }), [formattedData, search, statusFilter]);

    const updateStatus = async (id, newStatus) => {
        try {
            const res = await adminAPI.updatePayoutStatus(id, { status: newStatus });
            if (res.data?.success) {
                setPayouts(prev => prev.map(p => p._id === id ? { ...p, status: newStatus } : p));
                toast.success(`Payout marked as ${newStatus}`);
            }
        } catch (error) {
            toast.error("Failed to update payout status");
        }
    };

    const exportColumns = [
        { header: 'Payout ID', key: 'id' },
        { header: 'Date', key: 'date' },
        { header: 'Instructor', key: 'instructor' },
        { header: 'Method', key: 'method' },
        { header: 'Amount ($)', key: 'amount' },
        { header: 'Status', key: 'status' }
    ];

    return (
        <DashboardLayout title="Instructor Payouts" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#fcd34d', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.15)' }}><ArrowUpRight size={14} /> Withdrawals</span>
                            <h1 className="ad-hero-title">Payout Approvals</h1>
                            <p className="ad-hero-sub">Manage and moderate instructor withdrawal requests</p>
                            
                            {/* ── Controls Row ── */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 28, flexWrap: 'wrap' }}>

                                {/* Status Segmented Pills */}
                                <div style={{
                                    background: 'rgba(255,255,255,0.04)',
                                    backdropFilter: 'blur(16px)',
                                    WebkitBackdropFilter: 'blur(16px)',
                                    borderRadius: 18,
                                    padding: '6px 8px',
                                    display: 'flex',
                                    gap: 6,
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                                }}>
                                    {['all', 'pending', 'processing', 'completed', 'rejected'].map(t => {
                                        const colors = {
                                            pending: '#f59e0b',
                                            processing: '#0563f3',
                                            completed: '#10b981',
                                            rejected: '#f43f5e',
                                            all: '#a78bfa',
                                        };
                                        const isActive = statusFilter === t;
                                        const c = colors[t];
                                        return (
                                            <motion.button
                                                key={t}
                                                onClick={() => setStatusFilter(t)}
                                                className="no-gradient"
                                                whileTap={{ scale: 0.92 }}
                                                style={{
                                                    padding: '8px 18px',
                                                    borderRadius: 11,
                                                    background: isActive
                                                        ? `linear-gradient(135deg, ${c}25, ${c}12)`
                                                        : 'transparent',
                                                    color: isActive ? c : 'rgba(255,255,255,0.35)',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 800,
                                                    letterSpacing: '0.4px',
                                                    border: isActive ? `1px solid ${c}45` : '1px solid transparent',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.22s ease',
                                                    boxShadow: isActive ? `0 0 16px ${c}18` : 'none',
                                                    textTransform: 'capitalize',
                                                    minWidth: 48,
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t === 'all' ? 'All' : t}
                                            </motion.button>
                                        );
                                    })}
                                </div>

                                {/* Divider */}
                                <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.08)', borderRadius: 999, flexShrink: 0 }} />

                                {/* Export */}
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Instructor_Payouts')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Instructor_Payouts', 'Instructor Payouts')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Instructor_Payouts')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Instructor_Payouts')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Instructor Payouts')}
                                    disabled={!filtered.length}
                                />
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 380 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Payout Overview</div>
                                <DollarSign size={16} color="#f59e0b" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Pending Action</div>
                                    <div style={{ fontSize: '1.4rem', color: '#f59e0b', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>${formattedData.filter(p => p.status === 'pending').reduce((a, p) => a + p.amount, 0).toLocaleString('en', { minimumFractionDigits: 2 })}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b' }}>
                                        <Clock size={12} /> {formattedData.filter(p => p.status === 'pending').length} Requests
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Processed</div>
                                    <div style={{ fontSize: '1.4rem', color: '#10b981', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>${formattedData.filter(p => p.status === 'completed' || p.status === 'processing').reduce((a, p) => a + p.amount, 0).toLocaleString('en', { minimumFractionDigits: 2 })}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#10b981' }}>
                                        <CheckCircle size={12} /> {formattedData.filter(p => p.status === 'completed' || p.status === 'processing').length} Payouts
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ── Premium Search Bar ── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: 'rgba(255,255,255,0.025)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        borderRadius: 20,
                        border: '1px solid rgba(255,255,255,0.07)',
                        padding: '20px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none' }} />
                        <ValidatedInput
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search by Instructor or ID..."
                            className="dash-input"
                            validationType="name"
                            style={{
                                paddingLeft: 48,
                                paddingRight: 20,
                                height: 48,
                                fontSize: '0.9rem',
                                borderRadius: 14,
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.06)',
                                width: '100%',
                                color: '#fff',
                            }}
                        />
                    </div>
                    <div style={{
                        background: 'rgba(245,158,11,0.1)',
                        border: '1px solid rgba(245,158,11,0.2)',
                        borderRadius: 12,
                        padding: '8px 18px',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        color: '#fcd34d',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                    }}>
                        {filtered.length} {filtered.length === 1 ? 'payout' : 'payouts'}
                    </div>
                </motion.div>


                {/* Modern Payouts DataGrid */}
                <motion.div 
                    className="dashboard-card-premium" 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ delay: 0.3 }} 
                    style={{ padding: 0, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(10,18,45,0.4)' }}
                >
                    <div style={{ overflowX: 'auto', minHeight: 400 }}>
                        {loading ? (
                            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 300, gap: 16 }}>
                                <div className="loader-ring" />
                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 600 }}>Syncing Payout Requests...</div>
                            </div>
                        ) : (
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', padding: '0 20px 20px' }}>
                            <thead>
                                <tr>
                                    {['Payout ID', 'Date', 'Instructor', 'Method', 'Status', 'Amount', 'Action'].map((h, i) => (
                                        <th key={i} style={{ 
                                            padding: '24px 16px 12px', 
                                            textAlign: h === 'Amount' ? 'right' : (h === 'Action' ? 'center' : 'left'),
                                            fontSize: '0.72rem',
                                            textTransform: 'uppercase',
                                            letterSpacing: '1px',
                                            color: 'rgba(255,255,255,0.3)',
                                            fontWeight: 800
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence mode="popLayout">
                                    {filtered.map((t, i) => {
                                        const sc = STATUS_CFG[t.status] || STATUS_CFG.pending;
                                        return (
                                            <motion.tr 
                                                key={t._id} 
                                                initial={{ opacity: 0, x: -10 }} 
                                                animate={{ opacity: 1, x: 0 }} 
                                                exit={{ opacity: 0, scale: 0.95 }} 
                                                transition={{ delay: i * 0.03 }}
                                                className="dash-row-premium"
                                                style={{ 
                                                    background: 'rgba(255,255,255,0.02)',
                                                    borderRadius: 12,
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                <td style={{ padding: '16px', borderRadius: '12px 0 0 12px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
                                                            <Hash size={14} color="rgba(255,255,255,0.4)" />
                                                        </div>
                                                        <span style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 800, color: '#fff', fontSize: '0.82rem', letterSpacing: '0.5px' }}>{t.id}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', fontWeight: 600 }}>
                                                        <Calendar size={13} style={{ opacity: 0.6 }} />
                                                        {t.date}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, #f59e0b20, #dc262620)`, border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#fff', fontSize: '0.75rem' }}>
                                                            {t.instructor.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', letterSpacing: '-0.2px' }}>{t.instructor}</div>
                                                            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.72rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                                <Users size={11} /> {t.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ 
                                                        display: 'inline-flex', 
                                                        alignItems: 'center', 
                                                        gap: 6, 
                                                        fontSize: '0.75rem', 
                                                        fontWeight: 800, 
                                                        color: '#60a5fa', 
                                                        background: 'rgba(96,165,250,0.08)', 
                                                        padding: '6px 12px', 
                                                        borderRadius: 8,
                                                        border: '1px solid rgba(96,165,250,0.15)',
                                                        textTransform: 'uppercase'
                                                    }}>
                                                        <CreditCard size={13} />
                                                        {t.method}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <span style={{ 
                                                        display: 'inline-flex', 
                                                        alignItems: 'center', 
                                                        gap: 6, 
                                                        padding: '6px 14px', 
                                                        borderRadius: 30, 
                                                        background: sc?.bg, 
                                                        color: sc?.color, 
                                                        fontSize: '0.7rem', 
                                                        fontWeight: 900, 
                                                        textTransform: 'uppercase', 
                                                        letterSpacing: '0.8px',
                                                        boxShadow: `0 0 15px ${sc?.color}15`,
                                                        border: `1px solid ${sc?.color}20`
                                                    }}>
                                                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc?.color, boxShadow: `0 0 8px ${sc?.color}` }} />
                                                        {sc?.label}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <div style={{ 
                                                        fontWeight: 900, 
                                                        fontSize: '1.1rem', 
                                                        color: '#10b981', 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        justifyContent: 'flex-end', 
                                                        gap: 2,
                                                        fontFamily: 'var(--font-mono, monospace)'
                                                    }}>
                                                        <DollarSign size={15} strokeWidth={3} />
                                                        {t.amount.toLocaleString('en', { minimumFractionDigits: 2 })}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', borderRadius: '0 12px 12px 0', textAlign: 'center' }}>
                                                    {t.status === 'pending' || t.status === 'processing' ? (
                                                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                                                            {t.status === 'pending' && (
                                                                <motion.button 
                                                                    whileHover={{ scale: 1.1, background: 'rgba(5,99,243,0.1)' }}
                                                                    whileTap={{ scale: 0.9 }}
                                                                    onClick={() => updateStatus(t._id, 'processing')} 
                                                                    className="table-action-btn no-gradient" 
                                                                    style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(5,99,243,0.15)', color: '#0563f3', background: 'rgba(5,99,243,0.05)' }} 
                                                                    title="Process Payout"
                                                                >
                                                                    <RefreshCcw size={15} />
                                                                </motion.button>
                                                            )}
                                                            <motion.button 
                                                                whileHover={{ scale: 1.1, background: 'rgba(16,185,129,0.1)' }}
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => updateStatus(t._id, 'completed')} 
                                                                className="table-action-btn no-gradient" 
                                                                style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(16,185,129,0.15)', color: '#10b981', background: 'rgba(16,185,129,0.05)' }} 
                                                                title="Mark as Completed"
                                                            >
                                                                <CheckCircle size={15} />
                                                            </motion.button>
                                                            <motion.button 
                                                                whileHover={{ scale: 1.1, background: 'rgba(244,63,94,0.1)' }}
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => updateStatus(t._id, 'rejected')} 
                                                                className="table-action-btn no-gradient" 
                                                                style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(244,63,94,0.15)', color: '#f43f5e', background: 'rgba(244,63,94,0.05)' }} 
                                                                title="Reject Payout"
                                                            >
                                                                <XCircle size={15} />
                                                            </motion.button>
                                                        </div>
                                                    ) : (
                                                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                            Archived
                                                        </div>
                                                    )}
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan="7" style={{ textAlign: 'center', padding: '100px 40px' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                                                    <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                        <DollarSign size={32} color="rgba(255,255,255,0.1)" />
                                                    </div>
                                                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.95rem', fontWeight: 600 }}>No payout requests found matching your filters.</div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </AnimatePresence>
                            </tbody>
                        </table>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </DashboardLayout>
    );
}
