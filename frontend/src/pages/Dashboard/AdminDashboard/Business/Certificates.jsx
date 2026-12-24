import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    Award, Search, Download, Filter, CheckCircle, Clock,
    Eye, MoreVertical, Users, BookOpen, Star, Sparkles, Shield, RefreshCw,
    Hash, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

const AVATAR_COLORS = ['#0563f3', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#dc2626'];

const statusCfg = {
    issued: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle size={12} />, label: 'Issued' },
    pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Clock size={12} />, label: 'Pending' },
};

export default function Certificates() {
    const [certs, setCerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getCertificates();
            if (res.data?.success) {
                setCerts(res.data.data.map(c => ({
                    id: c._id.substring(c._id.length - 6).toUpperCase(),
                    _id: c._id,
                    student: c.studentId?.fullName || 'Unknown Student',
                    email: c.studentId?.email || 'N/A',
                    course: c.courseId?.title || 'Unknown Course',
                    date: new Date(c.issuedAt).toLocaleDateString(),
                    status: 'issued', // Since they are created in DB they are issued
                    avatar: (c.studentId?.fullName || '?').substring(0, 2).toUpperCase()
                })));
            }
        } catch (error) {
            toast.error("Failed to fetch certificates");
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => certs.filter(c => {
        const matchSearch = c.student.toLowerCase().includes(search.toLowerCase()) || c.course.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchSearch && matchStatus;
    }), [certs, search, statusFilter]);

    const stats = useMemo(() => ({
        total: certs.length,
        issued: certs.filter(c => c.status === 'issued').length,
        pending: certs.filter(c => c.status === 'pending').length,
    }), [certs]);

    const exportColumns = [
        { header: 'Certificate ID', key: c => `CERT-${c.id}` },
        { header: 'Student Name', key: 'student' },
        { header: 'Student Email', key: 'email' },
        { header: 'Course Name', key: 'course' },
        { header: 'Issue Date', key: 'date' },
        { header: 'Status', key: 'status' }
    ];

    const cardV = { hidden: { opacity: 0, y: 20 }, visible: i => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45 } }) };

    return (
        <DashboardLayout title="Certificates Management" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#34d399', borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.15)' }}><Award size={14} /> Credentials</span>
                            <h1 className="ad-hero-title">Certificate Management</h1>
                            <p className="ad-hero-sub">Issue, manage and verify student certificates</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Global_Certificates')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Global_Certificates', 'Issued Certificates Log')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Global_Certificates')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Global_Certificates')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Issued Certificates Log')}
                                    disabled={!filtered.length}
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="dash-btn-outline"
                                    onClick={fetchCertificates}
                                    style={{ padding: '10px 18px', background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.82rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}
                                >
                                    <RefreshCw size={14} /> Sync
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 400 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Credentials Overview</div>
                                <Shield size={16} color="#10b981" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Issued successfully</div>
                                    <div style={{ fontSize: '1.4rem', color: '#10b981', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : stats.issued}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#10b981' }}>
                                        <CheckCircle size={12} /> Active
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Pending Processing</div>
                                    <div style={{ fontSize: '1.4rem', color: '#f59e0b', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : stats.pending}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b' }}>
                                        <Clock size={12} /> Waiting
                                    </div>
                                </div>
                                
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', gridColumn: '1 / -1' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Total Certificates</div>
                                            <div style={{ fontSize: '1.4rem', color: '#8b5cf6', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : stats.total}</div>
                                        </div>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Award size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Filters row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: 380 }}>
                        <Search size={14} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by student, course, or ID..." className="dash-input" style={{ paddingLeft: 42 }} />
                    </div>
                </div>

                {/* Modern Certificates DataGrid */}
                <motion.div
                    className="dashboard-card-premium"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    style={{ padding: 0, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(10,18,45,0.4)' }}
                >
                    <div style={{ overflowX: 'auto', minHeight: 400 }}>
                        {loading ? (
                            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 300, gap: 16 }}>
                                <div className="loader-ring" />
                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 600 }}>Authenticating Certificates...</div>
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', padding: '0 20px 20px' }}>
                                <thead>
                                    <tr>
                                        {['Certificate ID', 'Student', 'Course', 'Issue Date', 'Status', 'Actions'].map((h, i) => (
                                            <th key={i} style={{
                                                padding: '24px 16px 12px',
                                                textAlign: h === 'Actions' ? 'center' : 'left',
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
                                        {filtered.map((c, i) => {
                                            const s = statusCfg[c.status];
                                            return (
                                                <motion.tr
                                                    key={c._id}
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
                                                            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(139,92,246,0.2)' }}>
                                                                <Hash size={14} color="#8b5cf6" />
                                                            </div>
                                                            <span style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 800, color: '#fff', fontSize: '0.82rem', letterSpacing: '0.5px' }}>CERT-{c.id}</span>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${AVATAR_COLORS[i % AVATAR_COLORS.length]}20, ${AVATAR_COLORS[(i + 2) % AVATAR_COLORS.length]}20)`, border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#fff', fontSize: '0.75rem' }}>
                                                                {c.avatar}
                                                            </div>
                                                            <div>
                                                                <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', letterSpacing: '-0.2px' }}>{c.student}</div>
                                                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.72rem', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                                                    <Users size={11} /> {c.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <BookOpen size={14} style={{ color: '#8b5cf6', opacity: 0.7 }} />
                                                            <span style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600, fontSize: '0.85rem' }}>{c.course}</span>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', fontWeight: 600 }}>
                                                            <Calendar size={13} style={{ opacity: 0.6 }} />
                                                            {c.date}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px' }}>
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 6,
                                                            padding: '6px 14px',
                                                            borderRadius: 30,
                                                            background: s?.bg,
                                                            color: s?.color,
                                                            fontSize: '0.7rem',
                                                            fontWeight: 900,
                                                            textTransform: 'uppercase',
                                                            letterSpacing: '0.8px',
                                                            boxShadow: `0 0 15px ${s?.color}15`,
                                                            border: `1px solid ${s?.color}20`
                                                        }}>
                                                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: s?.color, boxShadow: `0 0 8px ${s?.color}` }} />
                                                            {s?.label}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '16px', borderRadius: '0 12px 12px 0', textAlign: 'center' }}>
                                                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                                            <motion.button
                                                                whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="table-action-btn no-gradient"
                                                                style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', color: '#fff', background: 'rgba(255,255,255,0.05)' }}
                                                                title="View Certificate"
                                                                onClick={() => toast("Certificate preview not available yet")}
                                                            >
                                                                <Eye size={15} />
                                                            </motion.button>
                                                            <motion.button
                                                                whileHover={{ scale: 1.1, background: 'rgba(16,185,129,0.1)' }}
                                                                whileTap={{ scale: 0.9 }}
                                                                className="table-action-btn no-gradient"
                                                                style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(16,185,129,0.15)', color: '#10b981', background: 'rgba(16,185,129,0.05)' }}
                                                                title="Download PDF"
                                                            >
                                                                <Download size={15} />
                                                            </motion.button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })}
                                        {filtered.length === 0 && (
                                            <tr>
                                                <td colSpan="6" style={{ textAlign: 'center', padding: '100px 40px' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                                                        <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                            <Award size={32} color="rgba(255,255,255,0.1)" />
                                                        </div>
                                                        <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.95rem', fontWeight: 600 }}>No certificates found matching your criteria.</div>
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
