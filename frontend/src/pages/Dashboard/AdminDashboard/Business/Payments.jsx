import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    DollarSign, Search, Filter, Download, ArrowUpRight, ArrowDownRight,
    RefreshCcw, CreditCard, TrendingUp, CheckCircle, Clock, XCircle, Eye,
    Hash, Calendar, BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

const STATUS_CFG = {
    completed: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle size={11} />, label: 'Completed' },
    processed: { color: '#0563f3', bg: 'rgba(5,99,243,0.1)', icon: <CheckCircle size={11} />, label: 'Processed' },
    pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Clock size={11} />, label: 'Pending' },
    refunded: { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', icon: <RefreshCcw size={11} />, label: 'Refunded' },
    failed: { color: '#dc2626', bg: 'rgba(220,38,38,0.1)', icon: <XCircle size={11} />, label: 'Failed' },
};

export default function Payments() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getPayments();
            if (res.data?.success) {
                setTransactions(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to fetch payments");
        } finally {
            setLoading(false);
        }
    };

    const formattedData = useMemo(() => {
        const safeTransactions = transactions || [];
        return safeTransactions.map(t => {
            const isRefund = t.status === 'refunded';
            return {
                id: t.transactionId || t._id?.substring(0, 8),
                _id: t._id,
                date: new Date(t.createdAt).toLocaleDateString(),
                type: isRefund ? 'Refund' : 'Course Sale',
                user: t.studentId?.fullName || 'Unknown User',
                entity: t.courseId?.title || 'Unknown Course',
                amount: isRefund ? -t.amount : t.amount,
                status: t.status,
                rawAmount: t.amount
            };
        });
    }, [transactions]);

    const filtered = useMemo(() => (formattedData || []).filter(t => {
        const matchSearch = t.id.toLowerCase().includes(search.toLowerCase()) || t.user.toLowerCase().includes(search.toLowerCase()) || t.entity.toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter === 'all' || t.type === typeFilter;
        const matchStatus = statusFilter === 'all' || t.status === statusFilter;
        return matchSearch && matchType && matchStatus;
    }), [formattedData, search, typeFilter, statusFilter]);

    const totals = useMemo(() => {
        const safeData = formattedData || [];
        return {
            volume: safeData.filter(t => t.type === 'Course Sale' && t.status === 'completed').reduce((a, t) => a + t.rawAmount, 0),
            pending: safeData.filter(t => t.status === 'pending').reduce((a, t) => a + t.rawAmount, 0),
            refunds: safeData.filter(t => t.type === 'Refund').reduce((a, t) => a + Math.abs(t.amount), 0),
        };
    }, [formattedData]);

    const approve = (id) => {
        // Implement actual approve flow here if payments need manual approval
        toast.error(`Approval flow for ${id} not implemented`);
    };

    const exportColumns = [
        { header: 'Transaction ID', key: 'id' },
        { header: 'Date', key: 'date' },
        { header: 'Type', key: 'type' },
        { header: 'User', key: 'user' },
        { header: 'Entity', key: 'entity' },
        { header: 'Amount ($)', key: 'amount' },
        { header: 'Status', key: 'status' }
    ];

    return (
        <DashboardLayout title="Financial Transactions" fullHeight>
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
                            <span className="ad-hero-badge" style={{ color: '#10b981', borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.15)' }}><DollarSign size={14} /> Financials</span>
                            <h1 className="ad-hero-title">Global Payments Ledger</h1>
                            <p className="ad-hero-sub">Track revenue, instructor payouts, and student refunds</p>
                            
                            {/* ── Controls Row ── */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 28, flexWrap: 'wrap' }}>

                                {/* Filter Button */}
                                <motion.button
                                    className="no-gradient"
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 9,
                                        padding: '10px 20px',
                                        borderRadius: 14,
                                        background: filterMenuOpen || typeFilter !== 'all' || statusFilter !== 'all'
                                            ? 'linear-gradient(135deg, rgba(5,99,243,0.2), rgba(99,102,241,0.15))'
                                            : 'rgba(255,255,255,0.04)',
                                        border: filterMenuOpen || typeFilter !== 'all' || statusFilter !== 'all'
                                            ? '1px solid rgba(5,99,243,0.4)'
                                            : '1px solid rgba(255,255,255,0.08)',
                                        color: filterMenuOpen || typeFilter !== 'all' || statusFilter !== 'all'
                                            ? '#60a5fa'
                                            : 'rgba(255,255,255,0.6)',
                                        fontSize: '0.82rem',
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                        backdropFilter: 'blur(12px)',
                                        letterSpacing: '0.3px',
                                        position: 'relative',
                                        boxShadow: filterMenuOpen || typeFilter !== 'all' || statusFilter !== 'all'
                                            ? '0 4px 20px rgba(5,99,243,0.2)'
                                            : 'none',
                                    }}
                                >
                                    <Filter size={15} />
                                    Filters
                                    {(typeFilter !== 'all' || statusFilter !== 'all') && (
                                        <span style={{
                                            width: 7, height: 7, borderRadius: '50%',
                                            background: '#0563f3',
                                            boxShadow: '0 0 8px #0563f3',
                                            flexShrink: 0,
                                        }} />
                                    )}
                                </motion.button>

                                <AnimatePresence>
                                    {filterMenuOpen && (
                                        <>
                                            <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setFilterMenuOpen(false)} />
                                            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                style={{ position: 'absolute', top: 50, left: 0, background: 'rgba(10,18,45,0.98)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: 20, zIndex: 100, backdropFilter: 'blur(20px)', boxShadow: '0 16px 40px rgba(0,0,0,0.6)', width: 240, display: 'flex', flexDirection: 'column', gap: 20 }}>

                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Transaction Type</div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                        {['all', 'Course Sale', 'Refund'].map(t => (
                                                            <button
                                                                key={t}
                                                                className="no-gradient"
                                                                onClick={() => setTypeFilter(t)}
                                                                style={{
                                                                    width: '100%',
                                                                    padding: '10px 12px',
                                                                    borderRadius: 10,
                                                                    fontSize: '0.82rem',
                                                                    fontWeight: 600,
                                                                    border: 'none',
                                                                    background: typeFilter === t ? 'rgba(255,255,255,0.08)' : 'transparent',
                                                                    color: typeFilter === t ? '#fff' : 'rgba(255,255,255,0.5)',
                                                                    cursor: 'pointer',
                                                                    textAlign: 'left'
                                                                }}
                                                            >
                                                                {t === 'all' ? 'All Types' : t}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Payment Status</div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                        {[
                                                            { id: 'all', label: 'All Statuses', icon: <DollarSign size={14} /> },
                                                            { id: 'completed', label: 'Completed', icon: <CheckCircle size={14} />, color: '#10b981' },
                                                            { id: 'pending', label: 'Pending', icon: <Clock size={14} />, color: '#f59e0b' },
                                                            { id: 'failed', label: 'Failed', icon: <XCircle size={14} />, color: '#dc2626' }
                                                        ].map(s => (
                                                            <button
                                                                key={s.id}
                                                                className="no-gradient"
                                                                onClick={() => setStatusFilter(s.id)}
                                                                style={{
                                                                    width: '100%',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 10,
                                                                    padding: '10px 12px',
                                                                    borderRadius: 10,
                                                                    fontSize: '0.82rem',
                                                                    fontWeight: 600,
                                                                    border: 'none',
                                                                    background: statusFilter === s.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                                                                    color: statusFilter === s.id ? '#fff' : 'rgba(255,255,255,0.5)',
                                                                    cursor: 'pointer',
                                                                    textAlign: 'left'
                                                                }}
                                                            >
                                                                <span style={{ color: statusFilter === s.id ? (s.color || '#0563f3') : 'inherit' }}>{s.icon}</span>
                                                                {s.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                                                <button
                                                    className="dash-btn-outline"
                                                    style={{
                                                        padding: '10px',
                                                        fontSize: '0.82rem',
                                                        width: '100%',
                                                        borderColor: 'rgba(255,255,255,0.1)',
                                                        color: 'rgba(255,255,255,0.8)',
                                                        fontWeight: 800
                                                    }}
                                                    onClick={() => { setStatusFilter('all'); setTypeFilter('all'); setFilterMenuOpen(false); }}
                                                >
                                                    Reset Filters
                                                </button>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>

                                {/* Vertical Divider */}
                                <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.08)', borderRadius: 999, flexShrink: 0 }} />

                                {/* Export */}
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Global_Payments')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Global_Payments', 'Global Payments Ledger')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Global_Payments')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Global_Payments')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Global Payments Ledger')}
                                    disabled={!filtered.length}
                                />
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 420 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Ledger</div>
                                <DollarSign size={16} color="#10b981" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {[
                                    { label: 'Total Volume', val: `$${totals.volume.toLocaleString('en', { minimumFractionDigits: 2 })}`, change: 'Gross Sales', color: '#10b981', icon: <TrendingUp size={12} /> },
                                    { label: 'Pending Sales', val: `$${totals.pending.toLocaleString('en', { minimumFractionDigits: 2 })}`, change: 'Awaiting Auth', color: '#f59e0b', icon: <Clock size={12} /> },
                                ].map((s, i) => (
                                    <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>{s.label}</div>
                                        <div style={{ fontSize: '1.4rem', color: s.color, fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{s.val}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: s.color }}>
                                            {s.icon}{s.change}
                                        </div>
                                    </div>
                                ))}
                                
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', gridColumn: '1 / -1' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Total Refunds</div>
                                            <div style={{ fontSize: '1.4rem', color: '#f43f5e', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>-${totals.refunds.toLocaleString('en', { minimumFractionDigits: 2 })}</div>
                                        </div>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(244,63,94,0.1)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <RefreshCcw size={16} />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#f43f5e' }}>
                                        <ArrowDownRight size={12} />Processed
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
                    {/* Search */}
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none' }} />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search by TX ID, user, or entity..."
                            className="dash-input"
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

                    {/* Count badge */}
                    <div style={{
                        background: 'rgba(5,99,243,0.1)',
                        border: '1px solid rgba(5,99,243,0.2)',
                        borderRadius: 12,
                        padding: '8px 18px',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        color: '#60a5fa',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                    }}>
                        {filtered.length} {filtered.length === 1 ? 'transaction' : 'transactions'}
                    </div>
                </motion.div>

                {/* Modern DataGrid */}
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
                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 600 }}>Syncing Global Ledger...</div>
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', padding: '0 20px 20px' }}>
                                <thead>
                                    <tr>
                                        {['Transaction ID', 'Date', 'User & Details', 'Type', 'Status', 'Amount', 'Action'].map((h, i) => (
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
                                                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, #0563f320, #8b5cf620)`, border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#fff', fontSize: '0.75rem' }}>
                                                                {t.user.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', letterSpacing: '-0.2px' }}>{t.user}</div>
                                                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.72rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                                    <BookOpen size={11} /> {t.entity}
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
                                                            color: t.type === 'Refund' ? '#f43f5e' : '#3b82f6',
                                                            background: (t.type === 'Refund' ? 'rgba(244,63,94,0.08)' : 'rgba(59,130,246,0.08)'),
                                                            padding: '6px 12px',
                                                            borderRadius: 8,
                                                            border: `1px solid ${t.type === 'Refund' ? 'rgba(244,63,94,0.15)' : 'rgba(59,130,246,0.15)'}`
                                                        }}>
                                                            {t.type === 'Refund' ? <RefreshCcw size={13} /> : <CreditCard size={13} />}
                                                            {t.type}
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
                                                            color: t.amount > 0 ? '#10b981' : (t.type === 'Refund' ? '#f43f5e' : 'rgba(255,255,255,0.8)'),
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'flex-end',
                                                            gap: 4,
                                                            fontFamily: 'var(--font-mono, monospace)'
                                                        }}>
                                                            {t.amount > 0 ? <ArrowUpRight size={16} strokeWidth={3} /> : <ArrowDownRight size={16} strokeWidth={3} />}
                                                            ${Math.abs(t.amount).toLocaleString('en', { minimumFractionDigits: 2 })}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px', borderRadius: '0 12px 12px 0', textAlign: 'center' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                                                            <motion.button
                                                                whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="table-action-btn no-gradient"
                                                                style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}
                                                            >
                                                                <Eye size={15} color="rgba(255,255,255,0.7)" />
                                                            </motion.button>
                                                            <motion.button
                                                                whileHover={{ scale: 1.1, background: 'rgba(5,99,243,0.1)' }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="table-action-btn no-gradient"
                                                                style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(5,99,243,0.15)', background: 'rgba(5,99,243,0.05)' }}
                                                            >
                                                                <Download size={15} color="#0563f3" />
                                                            </motion.button>
                                                        </div>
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
                                                        <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.95rem', fontWeight: 600 }}>No transactions found matching your criteria.</div>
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
