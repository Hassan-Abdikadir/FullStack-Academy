import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    GraduationCap, Search, CheckCircle, XCircle, Clock, Eye,
    Star, BookOpen, Users, Mail, ExternalLink, TrendingUp, Filter, RotateCcw, X
} from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationsAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const STATUS_CFG = {
    pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Clock size={13} />, label: 'Pending Review' },
    approved: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle size={13} />, label: 'Approved' },
    rejected: { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', icon: <XCircle size={13} />, label: 'Rejected' },
};

const AVATAR_COLORS = ['#0563f3', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#dc2626'];

export default function InstructorApplications() {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);

    const resetAllAppFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    useEffect(() => {
        fetchApps();
    }, []);

    const fetchApps = async () => {
        try {
            setLoading(true);
            const res = await applicationsAPI.adminGetAll();
            if (res.data?.success) {
                setApps(res.data.data || []);
            }
        } catch (error) {
            toast.error("Failed to fetch applications");
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => (apps || []).filter(a => {
        const fullName = (a.firstName && a.lastName) ? `${a.firstName} ${a.lastName}` : (a.userId?.fullName || '');
        const titleMatch = fullName.toLowerCase().includes(search.toLowerCase());
        const extMatch = a.department?.toLowerCase().includes(search.toLowerCase());
        const matchSearch = titleMatch || extMatch;
        const matchStatus = statusFilter === 'all' || a.status === statusFilter;
        return matchSearch && matchStatus;
    }), [apps, search, statusFilter]);

    const stats = useMemo(() => {
        const safeApps = apps || [];
        return {
            total: safeApps.length,
            pending: safeApps.filter(a => a.status === 'pending').length,
            approved: safeApps.filter(a => a.status === 'approved').length,
            rejected: safeApps.filter(a => a.status === 'rejected').length,
        };
    }, [apps]);

    const decide = async (id, status) => {
        try {
            const res = await applicationsAPI.adminReview(id, { status });
            if (res.data?.success) {
                setApps(prev => prev.map(a => a._id === id ? { ...a, status } : a));
                toast.success(status === 'approved' ? '✅ Application approved! Instructor account created.' : '❌ Application rejected. Applicant notified.');
            }
        } catch (error) {
            toast.error("Failed to update application status");
        }
    };

    const getApplicantName = (app) => {
        if (!app) return 'Applicant';
        let fn = (app.firstName || '').replace(/undefined/gi, '').trim();
        let ln = (app.lastName || '').replace(/undefined/gi, '').trim();
        let full = `${fn} ${ln}`.trim();
        if (full) return full;
        
        if (app.userId?.fullName) {
            let uFull = app.userId.fullName.replace(/undefined/gi, '').trim();
            if (uFull) return uFull;
        }
        if (app.email) {
            return app.email.split('@')[0];
        }
        return 'Instructor Applicant';
    };

    const getInitials = (name) => {
        if (!name || typeof name !== 'string') return 'IA';
        const cleaned = name.replace(/undefined/gi, '').trim();
        if (!cleaned) return 'IA';
        const parts = cleaned.split(/\s+/).filter(Boolean);
        if (parts.length > 1) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return cleaned.substring(0, 2).toUpperCase();
    };

    const exportColumns = [
        { header: 'Applicant Name', key: a => getApplicantName(a) },
        { header: 'Email', key: a => a.email || a.userId?.email || 'N/A' },
        { header: 'Expertise', key: a => a.department || 'N/A' },
        { header: 'Status', key: 'status' },
        { header: 'Applied Date', key: a => new Date(a.createdAt).toLocaleDateString() },
    ];

    return (
        <DashboardLayout title="Instructor Applications" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#fcd34d', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.15)' }}><GraduationCap size={14} /> Onboarding</span>
                            <h1 className="ad-hero-title">Instructor Onboarding</h1>
                            <p className="ad-hero-sub">Review credentials and expand our elite faculty network</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                                <button 
                                    className="dash-btn-outline" 
                                    style={{ 
                                        height: 42,
                                        padding: '0 20px', 
                                        background: filterMenuOpen || statusFilter !== 'all' ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.05)',
                                        color: filterMenuOpen || statusFilter !== 'all' ? '#f59e0b' : '#fff',
                                        borderColor: filterMenuOpen || statusFilter !== 'all' ? '#f59e0b' : 'rgba(255,255,255,0.1)',
                                        fontSize: '0.82rem',
                                        fontWeight: 800,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 10,
                                        position: 'relative'
                                    }} 
                                    onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                                >
                                    <Filter size={15} /> Selection Filter 
                                    {statusFilter !== 'all' && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 10px #f59e0b' }} />}
                                </button>

                                <AnimatePresence>
                                    {filterMenuOpen && (
                                        <>
                                            <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setFilterMenuOpen(false)} />
                                            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                style={{ position: 'absolute', top: 52, left: 0, background: 'rgba(10,18,45,0.98)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: 24, zIndex: 100, backdropFilter: 'blur(30px)', boxShadow: '0 20px 60px rgba(0,0,0,0.8)', width: 240, display: 'flex', flexDirection: 'column', gap: 24 }}>
                                                
                                                <div>
                                                    <div style={{ fontSize: '0.72rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 14 }}>Queue Status</div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                        {[
                                                            { id: 'all', label: 'All Requests', icon: <Users size={14} /> },
                                                            { id: 'pending', label: 'In Review', icon: <Clock size={14} />, color: '#f59e0b' },
                                                            { id: 'approved', label: 'Onboarded', icon: <CheckCircle size={14} />, color: '#10b981' },
                                                            { id: 'rejected', label: 'Declined', icon: <XCircle size={14} />, color: '#f43f5e' }
                                                        ].map(s => (
                                                            <button 
                                                                key={s.id} 
                                                                className="no-gradient"
                                                                onClick={() => setStatusFilter(s.id)}
                                                                style={{ 
                                                                    width: '100%',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 12,
                                                                    padding: '12px', 
                                                                    borderRadius: 14, 
                                                                    fontSize: '0.85rem', 
                                                                    fontWeight: 700, 
                                                                    border: 'none',
                                                                    background: statusFilter === s.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                                                                    color: statusFilter === s.id ? '#fff' : 'rgba(255,255,255,0.45)',
                                                                    cursor: 'pointer',
                                                                    textAlign: 'left',
                                                                    transition: 'all 0.2s'
                                                                }}
                                                            >
                                                                <span style={{ color: statusFilter === s.id ? (s.color || '#f59e0b') : 'inherit' }}>{s.icon}</span>
                                                                {s.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                
                                                <button 
                                                    className="dash-btn-primary" 
                                                    style={{ 
                                                        padding: '12px', 
                                                        fontSize: '0.85rem', 
                                                        width: '100%', 
                                                        fontWeight: 900,
                                                        background: 'linear-gradient(135deg, #f59e0b, #d97706)'
                                                    }} 
                                                    onClick={() => { setFilterMenuOpen(false); }}
                                                >
                                                    Update View
                                                </button>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>

                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Instructor_Applications')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Instructor_Applications', 'Instructor Applications Report')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Instructor_Applications')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Instructor_Applications')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Instructor Applications Report')}
                                    disabled={!filtered.length}
                                />
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 340 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Application Queue</div>
                                <GraduationCap size={16} color="#f59e0b" />
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                                <div style={{ fontSize: '3rem', fontWeight: 950, color: '#fff', lineHeight: 1, letterSpacing: '-2px' }}>{stats.total}</div>
                                <div style={{ paddingBottom: 6 }}>
                                    <div style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={14} /> {stats.pending} Pending</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Verified</div>
                                    <div style={{ fontSize: '1.2rem', color: '#10b981', fontWeight: 900, margin: 0 }}>{stats.approved}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Archived</div>
                                    <div style={{ fontSize: '1.2rem', color: '#f43f5e', fontWeight: 900, margin: 0 }}>{stats.rejected}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Insane Glassmorphic Filters & Search Control Container for Instructor Applications */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: 'linear-gradient(135deg, rgba(16, 26, 62, 0.75), rgba(9, 15, 38, 0.85))',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: 22,
                        padding: '18px 24px',
                        backdropFilter: 'blur(20px)',
                        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                        margin: '10px 0 14px 0'
                    }}
                >
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        {/* Search Input Box */}
                        <div style={{ position: 'relative', flex: 1, minWidth: 280, maxWidth: 460 }}>
                            <Search size={15} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(245, 158, 11, 0.8)' }} />
                            <ValidatedInput
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search by talent name or domain expertise..."
                                className="dash-input"
                                style={{
                                    paddingLeft: 44,
                                    paddingRight: search ? 38 : 16,
                                    height: 44,
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    borderColor: 'rgba(255, 255, 255, 0.12)',
                                    borderRadius: 14,
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: '#fff',
                                    transition: 'all 0.2s ease'
                                }}
                                validationType="name"
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch('')}
                                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'flex', padding: 4 }}
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        {/* Quick Status Segmented Pills */}
                        <div style={{
                            display: 'flex',
                            gap: 5,
                            background: 'rgba(5, 12, 32, 0.6)',
                            padding: 4,
                            borderRadius: 16,
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
                        }}>
                            {[
                                { id: 'all', label: 'All Requests', icon: <Users size={13} />, grad: 'linear-gradient(135deg, #0563f3, #4f46e5)', shadow: '0 4px 14px rgba(5,99,243,0.4)' },
                                { id: 'pending', label: 'In Review', icon: <Clock size={13} />, grad: 'linear-gradient(135deg, #f59e0b, #d97706)', shadow: '0 4px 14px rgba(245,158,11,0.4)' },
                                { id: 'approved', label: 'Onboarded', icon: <CheckCircle size={13} />, grad: 'linear-gradient(135deg, #10b981, #059669)', shadow: '0 4px 14px rgba(16,185,129,0.4)' },
                                { id: 'rejected', label: 'Declined', icon: <XCircle size={13} />, grad: 'linear-gradient(135deg, #f43f5e, #be123c)', shadow: '0 4px 14px rgba(244,63,94,0.4)' }
                            ].map(s => {
                                const isSelected = statusFilter === s.id;
                                return (
                                    <motion.button
                                        key={s.id}
                                        className="no-gradient"
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => setStatusFilter(s.id)}
                                        style={{
                                            padding: '8px 14px',
                                            borderRadius: 12,
                                            fontSize: '0.78rem',
                                            fontWeight: 800,
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            background: isSelected ? s.grad : 'transparent',
                                            color: isSelected ? '#fff' : 'rgba(255,255,255,0.5)',
                                            boxShadow: isSelected ? s.shadow : 'none',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6
                                        }}
                                    >
                                        <span style={{ display: 'flex', opacity: isSelected ? 1 : 0.6 }}>{s.icon}</span>
                                        <span>{s.label}</span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Active Filter Chips Row */}
                    {(statusFilter !== 'all' || search) && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                paddingTop: 10,
                                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                                flexWrap: 'wrap'
                            }}
                        >
                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginRight: 4 }}>
                                Active Filters:
                            </span>

                            {search && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(245,158,11,0.15)', color: '#fcd34d', border: '1px solid rgba(245,158,11,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Query: "{search}"
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />
                                </span>
                            )}

                            {statusFilter !== 'all' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: statusFilter === 'approved' ? 'rgba(16,185,129,0.15)' : statusFilter === 'pending' ? 'rgba(245,158,11,0.15)' : 'rgba(244,63,94,0.15)', color: statusFilter === 'approved' ? '#6ee7b7' : statusFilter === 'pending' ? '#fcd34d' : '#f87171', border: `1px solid ${statusFilter === 'approved' ? 'rgba(16,185,129,0.3)' : statusFilter === 'pending' ? 'rgba(245,158,11,0.3)' : 'rgba(244,63,94,0.3)'}`, fontSize: '0.72rem', fontWeight: 800 }}>
                                    Status: {statusFilter}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setStatusFilter('all')} />
                                </span>
                            )}

                            <button
                                onClick={resetAllAppFilters}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    padding: '4px 10px',
                                    borderRadius: 20,
                                    background: 'rgba(244,63,94,0.15)',
                                    color: '#f43f5e',
                                    border: '1px solid rgba(244,63,94,0.3)',
                                    fontSize: '0.72rem',
                                    fontWeight: 900,
                                    cursor: 'pointer',
                                    marginLeft: 'auto',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <RotateCcw size={11} /> Reset All
                            </button>
                        </motion.div>
                    )}
                </motion.div>

                {/* Talent Grid */}
                {loading ? (
                    <div style={{ padding: 100, textAlign: 'center', color: 'rgba(255,255,255,0.3)', letterSpacing: '2px', fontWeight: 800 }}>
                        <div className="loader-ring" style={{ margin: '0 auto 24px' }} />
                        RETRIEVING APPLICATIONS...
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 24 }}>
                        <AnimatePresence>
                            {filtered.map((app, i) => {
                                const sc = STATUS_CFG[app.status] || STATUS_CFG.pending;
                                const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
                                const applicantName = getApplicantName(app);
                                const initials = getInitials(applicantName);
                                const proposedCourses = Array.isArray(app.courseIdeas) ? app.courseIdeas : (app.courseIdeas ? app.courseIdeas.split(',').map(s => s.trim()) : []);
                                
                                return (
                                    <motion.div
                                        key={app._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: i * 0.05 }}
                                        whileHover={{ y: -8, borderColor: color + '60', boxShadow: `0 24px 48px -12px ${color}25` }}
                                        style={{
                                            background: 'linear-gradient(135deg, rgba(16, 26, 62, 0.75), rgba(9, 15, 38, 0.85))',
                                            border: '1px solid rgba(255, 255, 255, 0.12)',
                                            borderRadius: 24,
                                            padding: 24,
                                            backdropFilter: 'blur(20px)',
                                            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justify: 'space-between'
                                        }}
                                    >
                                        {/* Glowing Accent Top Line */}
                                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

                                        {/* Subtle Background Glow Orb */}
                                        <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: color, opacity: 0.08, filter: 'blur(50px)', pointerEvents: 'none' }} />

                                        {/* Main Identity & Header */}
                                        <div>
                                            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 18 }}>
                                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                                    <div style={{
                                                        width: 58,
                                                        height: 58,
                                                        borderRadius: 18,
                                                        background: `linear-gradient(135deg, ${color}, #4f46e5)`,
                                                        color: '#fff',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justify: 'center',
                                                        fontWeight: 950,
                                                        fontSize: '1.2rem',
                                                        border: '2px solid rgba(255,255,255,0.15)',
                                                        boxShadow: `0 8px 22px ${color}40`,
                                                        letterSpacing: '0.5px'
                                                    }}>
                                                        {initials}
                                                    </div>
                                                    <div style={{
                                                        position: 'absolute',
                                                        bottom: -4,
                                                        right: -4,
                                                        width: 22,
                                                        height: 22,
                                                        borderRadius: 7,
                                                        background: '#0a0f29',
                                                        border: '1px solid rgba(255,255,255,0.15)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justify: 'center',
                                                        color: color
                                                    }}>
                                                        <Star size={11} fill={color} />
                                                    </div>
                                                </div>

                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <h3 style={{ margin: 0, fontWeight: 950, color: '#fff', fontSize: '1.15rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.3px' }}>
                                                        {applicantName}
                                                    </h3>
                                                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 8, background: `${color}18`, border: `1px solid ${color}35`, color: color, fontSize: '0.72rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                        {app.department || 'Software Engineering'}
                                                    </div>
                                                </div>

                                                <div style={{
                                                    padding: '6px 12px',
                                                    borderRadius: 12,
                                                    background: sc.bg,
                                                    color: sc.color,
                                                    fontSize: '0.7rem',
                                                    fontWeight: 900,
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.8px',
                                                    border: `1px solid ${sc.color}30`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 6,
                                                    flexShrink: 0
                                                }}>
                                                    {sc.icon}
                                                    <span>{sc.label}</span>
                                                </div>
                                            </div>

                                            {/* Credentials & Bio Snippet */}
                                            <div style={{
                                                background: 'rgba(255,255,255,0.03)',
                                                borderRadius: 16,
                                                padding: 14,
                                                marginBottom: 16,
                                                border: '1px solid rgba(255,255,255,0.06)',
                                                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.3)'
                                            }}>
                                                <p style={{ margin: 0, fontSize: '0.86rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontStyle: 'italic' }}>
                                                    "{app.bio || 'No professional biography provided for this applicant.'}"
                                                </p>
                                            </div>

                                            {/* Specialized Domains */}
                                            {proposedCourses.length > 0 && (
                                                <div style={{ marginBottom: 18 }}>
                                                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <BookOpen size={12} style={{ color: color }} /> Target Curriculum
                                                    </div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                                        {proposedCourses.slice(0, 3).map((c, ci) => (
                                                            <span key={ci} style={{ padding: '4px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.9)', fontWeight: 700, border: '1px solid rgba(255,255,255,0.08)' }}>
                                                                {c}
                                                            </span>
                                                        ))}
                                                        {proposedCourses.length > 3 && <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, padding: '4px 6px' }}>+{proposedCourses.length - 3} more</span>}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Bottom Footer & Action Buttons */}
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.08)', marginBottom: 16 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                                                    <Mail size={13} style={{ color: color }} /> 
                                                    <span style={{ maxWidth: 170, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.email || app.userId?.email || 'N/A'}</span>
                                                </div>
                                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, background: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
                                                    {new Date(app.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>

                                            {/* Decisions Action Controls */}
                                            {app.status === 'pending' ? (
                                                <div style={{ display: 'flex', gap: 10 }}>
                                                    <motion.button
                                                        whileHover={{ scale: 1.02, y: -2 }}
                                                        whileTap={{ scale: 0.97 }}
                                                        className="no-gradient"
                                                        style={{
                                                            flex: 1,
                                                            height: 42,
                                                            fontSize: '0.82rem',
                                                            fontWeight: 800,
                                                            background: 'linear-gradient(135deg, #10b981, #059669)',
                                                            color: '#fff',
                                                            border: 'none',
                                                            borderRadius: 12,
                                                            boxShadow: '0 6px 20px rgba(16,185,129,0.3)',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: 7
                                                        }}
                                                        onClick={() => decide(app._id, 'approved')}
                                                    >
                                                        <CheckCircle size={15} /> Approve
                                                    </motion.button>
                                                    <motion.button
                                                        whileHover={{ scale: 1.04 }}
                                                        whileTap={{ scale: 0.96 }}
                                                        className="no-gradient"
                                                        style={{
                                                            width: 46,
                                                            height: 42,
                                                            padding: 0,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#f43f5e',
                                                            background: 'rgba(244,63,94,0.12)',
                                                            border: '1px solid rgba(244,63,94,0.3)',
                                                            borderRadius: 12,
                                                            cursor: 'pointer'
                                                        }}
                                                        onClick={() => decide(app._id, 'rejected')}
                                                    >
                                                        <XCircle size={18} />
                                                    </motion.button>
                                                </div>
                                            ) : (
                                                <motion.button
                                                    whileHover={{ y: -2, background: 'rgba(255,255,255,0.08)' }}
                                                    whileTap={{ scale: 0.98 }}
                                                    className="no-gradient"
                                                    style={{
                                                        width: '100%',
                                                        height: 42,
                                                        fontSize: '0.82rem',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 8,
                                                        justifyContent: 'center',
                                                        background: 'rgba(255,255,255,0.04)',
                                                        border: '1px solid rgba(255,255,255,0.12)',
                                                        borderRadius: 12,
                                                        color: '#fff',
                                                        fontWeight: 800,
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    onClick={() => setSelectedApp(app)}
                                                >
                                                    <Eye size={15} style={{ color: color }} /> Examination Details
                                                </motion.button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                        </div>
                    )}

                    <ApplicationDetailsModal 
                        app={selectedApp} 
                        onClose={() => setSelectedApp(null)} 
                        onDecide={decide} 
                    />

                {!loading && filtered.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: 100, textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: 32, border: '1px dashed rgba(255,255,255,0.08)' }}>
                        <GraduationCap size={64} style={{ opacity: 0.05, margin: '0 auto 24px', display: 'block' }} />
                        <p style={{ margin: 0, fontWeight: 800, color: 'rgba(255,255,255,0.3)', fontSize: '1.1rem', letterSpacing: '1px' }}>QUEUE IS EMPTY</p>
                        <p style={{ margin: '8px 0 0', color: 'rgba(255,255,255,0.15)', fontSize: '0.85rem' }}>No pending applications found for the selected criteria.</p>
                    </motion.div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}

function ApplicationDetailsModal({ app, onClose, onDecide }) {
    if (!app) return null;

    const sections = [
        {
            title: 'Professional Background',
            icon: <Users size={16} />,
            items: [
                { label: 'Current Role', value: app.currentRole },
                { label: 'Company', value: app.company || 'N/A' },
                { label: 'Experience', value: `${app.yearsExp} Years` },
                { label: 'Education', value: app.education },
                { label: 'Certifications', value: app.certifications || 'None' },
            ]
        },
        {
            title: 'Teaching Expertise',
            icon: <BookOpen size={16} />,
            items: [
                { label: 'Department', value: app.department },
                { label: 'Core Skills', value: app.skills?.join(', ') || 'N/A' },
                { label: 'Languages', value: app.teachLanguages?.join(', ') || 'N/A' },
                { label: 'Availability', value: app.availability || 'N/A' },
                { label: 'Course Ideas', value: app.courseIdeas, fullWidth: true },
            ]
        },
        {
            title: 'Digital Presence',
            icon: <ExternalLink size={16} />,
            items: [
                { label: 'LinkedIn', value: app.linkedin, isLink: true },
                { label: 'GitHub', value: app.github, isLink: true },
                { label: 'Portfolio', value: app.portfolio, isLink: true },
                { label: 'YouTube', value: app.youtube, isLink: true },
            ]
        }
    ];

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
                onClick={onClose}
            >
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 32, width: '100%', maxWidth: 800, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div style={{ padding: 32, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(245,158,11,0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 900, border: '1px solid rgba(245,158,11,0.2)' }}>
                                {app.firstName?.[0]}{app.lastName?.[0]}
                            </div>
                            <div>
                                <h2 style={{ margin: 0, color: '#fff', fontSize: '1.5rem', fontWeight: 950 }}>{app.firstName} {app.lastName}</h2>
                                <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 600 }}>{app.email} • {app.phone}</p>
                            </div>
                        </div>
                        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', width: 44, height: 44, borderRadius: 14, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <XCircle size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div style={{ padding: 32, overflowY: 'auto', flex: 1 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
                            {/* Bio */}
                            <div>
                                <h3 style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16 }}>Personal Statement</h3>
                                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20, padding: 24, fontSize: '1rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, fontStyle: 'italic' }}>
                                    "{app.bio}"
                                </div>
                            </div>

                            {/* Detailed Sections */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                                {sections.map((sec, i) => (
                                    <div key={i} style={{ gridColumn: sec.title === 'Teaching Expertise' ? '1 / span 2' : 'auto' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                                            <div style={{ color: '#f59e0b' }}>{sec.icon}</div>
                                            <h3 style={{ margin: 0, fontSize: '0.95rem', color: '#fff', fontWeight: 800 }}>{sec.title}</h3>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: sec.title === 'Teaching Expertise' ? '1fr 1fr' : '1fr', gap: 16 }}>
                                            {sec.items.map((item, j) => (
                                                <div key={j} style={{ gridColumn: item.fullWidth ? '1 / span 2' : 'auto' }}>
                                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 800, marginBottom: 4, textTransform: 'uppercase' }}>{item.label}</div>
                                                    {item.isLink ? (
                                                        <a href={item.value} target="_blank" rel="noreferrer" style={{ fontSize: '0.9rem', color: '#f59e0b', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                            {item.value ? 'View Link' : 'N/A'} <ExternalLink size={12} />
                                                        </a>
                                                    ) : (
                                                        <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', fontWeight: 600, lineHeight: 1.5 }}>{item.value || 'N/A'}</div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    {app.status === 'pending' && (
                        <div style={{ padding: 32, background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 16 }}>
                            <button 
                                className="dash-btn-primary" 
                                style={{ flex: 1, height: 54, fontSize: '0.95rem', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', fontWeight: 900 }}
                                onClick={() => { onDecide(app._id, 'approved'); onClose(); }}
                            >
                                <CheckCircle size={18} /> Confirm & Appoint Faculty
                            </button>
                            <button 
                                className="dash-btn-outline" 
                                style={{ padding: '0 32px', height: 54, color: '#f43f5e', borderColor: 'rgba(244,63,94,0.3)', fontWeight: 800 }}
                                onClick={() => { onDecide(app._id, 'rejected'); onClose(); }}
                            >
                                Decline Application
                            </button>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
