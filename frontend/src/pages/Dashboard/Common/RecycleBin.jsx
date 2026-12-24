import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
    Trash2, RotateCcw, Search, AlertTriangle,
    Calendar, FileText, User as UserIcon, BookOpen,
    MessageSquare, CheckCircle2, XCircle, Zap,
    Shield, Clock, Star, Filter, ChevronDown,
    RefreshCw, Sparkles, Package, GraduationCap,
    PenTool, Rss, Award, Play
} from 'lucide-react';
import { recycleBinAPI } from '../../../services/api';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import './RecycleBin.css';

/* ─── Type Config ─── */
const TYPE_CONFIG = {
    course:     { icon: BookOpen,      color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',    border: 'rgba(6,182,212,0.25)',    label: 'Course'     },
    lesson:     { icon: Play,          color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',   border: 'rgba(245,158,11,0.25)',   label: 'Lesson'     },
    quiz:       { icon: PenTool,       color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)',   border: 'rgba(139,92,246,0.25)',   label: 'Quiz'       },
    assignment: { icon: FileText,      color: '#10b981', bg: 'rgba(16,185,129,0.12)',   border: 'rgba(16,185,129,0.25)',   label: 'Assignment' },
    user:       { icon: UserIcon,      color: '#f43f5e', bg: 'rgba(244,63,94,0.12)',    border: 'rgba(244,63,94,0.25)',    label: 'User'       },
    blog:       { icon: Rss,           color: '#ec4899', bg: 'rgba(236,72,153,0.12)',   border: 'rgba(236,72,153,0.25)',   label: 'Blog'       },
    certificate:{ icon: Award,         color: '#fbbf24', bg: 'rgba(251,191,36,0.12)',   border: 'rgba(251,191,36,0.25)',   label: 'Certificate'},
    message:    { icon: MessageSquare, color: '#6366f1', bg: 'rgba(99,102,241,0.12)',   border: 'rgba(99,102,241,0.25)',   label: 'Message'    },
};

const FILTER_TABS = [
    { key: 'all',        label: 'All Items', icon: Package },
    { key: 'course',     label: 'Courses',   icon: BookOpen },
    { key: 'lesson',     label: 'Lessons',   icon: Play },
    { key: 'quiz',       label: 'Quizzes',   icon: PenTool },
    { key: 'assignment', label: 'Assignments',icon: FileText },
    { key: 'user',       label: 'Users',     icon: UserIcon },
    { key: 'blog',       label: 'Blogs',     icon: Rss },
];

/* ─── Skeleton Card ─── */
const SkeletonCard = ({ i }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.07 }}
        className="rb-skeleton"
    />
);

/* ─── Trash Card ─── */
const TrashCard = ({ item, index, onRestore, onDelete }) => {
    const cfg = TYPE_CONFIG[item.itemType] || TYPE_CONFIG.course;
    const Icon = cfg.icon;
    const label = item.title || item.fullName || item.email || item.content || 'Untitled';
    const daysLeft = Math.max(0, 30 - Math.floor((Date.now() - new Date(item.deletedAt)) / 86400000));
    const urgency = daysLeft <= 3 ? 'critical' : daysLeft <= 7 ? 'warning' : 'safe';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ delay: index * 0.06, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.25 } }}
            className="rb-card"
            style={{ '--card-color': cfg.color, '--card-bg': cfg.bg, '--card-border': cfg.border }}
        >
            {/* Glow */}
            <div className="rb-card-glow" />

            {/* Header */}
            <div className="rb-card-top">
                <div className="rb-type-badge" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
                    <Icon size={13} />
                    <span>{cfg.label}</span>
                </div>
                <div className={`rb-days-badge rb-days-${urgency}`}>
                    <Clock size={11} />
                    <span>{daysLeft}d left</span>
                </div>
            </div>

            {/* Icon spotlight */}
            <div className="rb-icon-wrap" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                <Icon size={28} style={{ color: cfg.color }} />
                <div className="rb-icon-pulse" style={{ background: cfg.color }} />
            </div>

            {/* Content */}
            <div className="rb-card-body">
                <h3 className="rb-card-title">{label}</h3>
                {item.description && (
                    <p className="rb-card-desc">{item.description.substring(0, 75)}…</p>
                )}
                <div className="rb-deleted-at">
                    <Calendar size={11} />
                    <span>Deleted {new Date(item.deletedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
            </div>

            {/* Divider */}
            <div className="rb-card-divider" style={{ background: `linear-gradient(90deg, transparent, ${cfg.color}40, transparent)` }} />

            {/* Actions */}
            <div className="rb-card-actions">
                <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="rb-btn rb-btn-restore"
                    onClick={() => onRestore(item)}
                >
                    <RotateCcw size={15} />
                    <span>Restore</span>
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="rb-btn rb-btn-delete"
                    onClick={() => onDelete(item)}
                >
                    <Trash2 size={15} />
                    <span>Delete</span>
                </motion.button>
            </div>
        </motion.div>
    );
};

/* ═══ MAIN ═══ */
const RecycleBin = () => {
    const [items, setItems]           = useState([]);
    const [loading, setLoading]       = useState(true);
    const [search, setSearch]         = useState('');
    const [filter, setFilter]         = useState('all');
    const [confirm, setConfirm]       = useState(null);
    const [toast, setToast]           = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const headerRef = useRef(null);
    const inView    = useInView(headerRef, { once: true });

    useEffect(() => { fetchItems(); }, []);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const res = await recycleBinAPI.getDeletedItems();
            setItems(res.data.data || []);
        } catch {
            triggerToast('Failed to load deleted items', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchItems();
        setRefreshing(false);
    };

    const handleRestore = async () => {
        if (!confirm) return;
        try {
            await recycleBinAPI.restoreItem(confirm.type, confirm.id);
            triggerToast('Item restored successfully ✓', 'success');
            fetchItems();
        } catch {
            triggerToast('Restore failed', 'error');
        } finally {
            setConfirm(null);
        }
    };

    const handleDeletePermanent = async () => {
        if (!confirm) return;
        try {
            await recycleBinAPI.permanentlyDelete(confirm.type, confirm.id);
            triggerToast('Permanently deleted', 'success');
            fetchItems();
        } catch {
            triggerToast('Delete failed', 'error');
        } finally {
            setConfirm(null);
        }
    };

    const triggerToast = (message, type) => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    const filtered = items.filter(item => {
        const hay = (item.title || item.fullName || item.email || item.content || '').toLowerCase();
        return hay.includes(search.toLowerCase()) && (filter === 'all' || item.itemType === filter);
    });

    const stats = {
        total: items.length,
        types: [...new Set(items.map(i => i.itemType))].length,
        urgent: items.filter(i => {
            const d = Math.floor((Date.now() - new Date(i.deletedAt)) / 86400000);
            return d >= 27;
        }).length,
    };

    return (
        <DashboardLayout title="Recycle Bin">
            <div className="rb-root">
            {/* Background ambient */}
            <div className="rb-ambient-1" />
            <div className="rb-ambient-2" />

            {/* ── HEADER ── */}
            <motion.div
                ref={headerRef}
                initial={{ opacity: 0, y: -30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                className="rb-header"
            >
                <div className="rb-header-left">
                    <div className="rb-header-icon-wrap">
                        <motion.div
                            animate={{ rotate: [0, -10, 10, -10, 0] }}
                            transition={{ duration: 3, repeat: Infinity, repeatDelay: 4 }}
                        >
                            <Trash2 size={28} style={{ color: '#f43f5e' }} />
                        </motion.div>
                        <div className="rb-header-icon-glow" />
                    </div>
                    <div>
                        <motion.h1
                            className="rb-title"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.15 }}
                        >
                            Recycle Bin
                        </motion.h1>
                        <motion.p
                            className="rb-subtitle"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.25 }}
                        >
                            Manage and restore recently deleted items · Auto-purge after 30 days
                        </motion.p>
                    </div>
                </div>

                <div className="rb-header-right">
                    {/* Stats */}
                    <div className="rb-stats-row">
                        {[
                            { label: 'Total', value: stats.total, color: '#6366f1', icon: Package },
                            { label: 'Types', value: stats.types, color: '#06b6d4', icon: Filter },
                            { label: 'Expiring', value: stats.urgent, color: '#f43f5e', icon: AlertTriangle },
                        ].map(s => {
                            const SIcon = s.icon;
                            return (
                                <motion.div
                                    key={s.label}
                                    whileHover={{ scale: 1.05, y: -3 }}
                                    className="rb-stat-chip"
                                    style={{ '--stat-color': s.color }}
                                >
                                    <SIcon size={13} style={{ color: s.color }} />
                                    <span className="rb-stat-value" style={{ color: s.color }}>{s.value}</span>
                                    <span className="rb-stat-label">{s.label}</span>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Search */}
                    <div className="rb-search">
                        <Search size={15} className="rb-search-icon" />
                        <input
                            className="rb-search-input"
                            type="text"
                            placeholder="Search in trash…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Refresh */}
                    <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.94 }}
                        className="rb-refresh-btn"
                        onClick={handleRefresh}
                    >
                        <motion.div animate={refreshing ? { rotate: 360 } : {}} transition={{ duration: 0.8, repeat: refreshing ? Infinity : 0, ease: 'linear' }}>
                            <RefreshCw size={16} />
                        </motion.div>
                    </motion.button>
                </div>
            </motion.div>

            {/* ── FILTER TABS ── */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rb-filters"
            >
                {FILTER_TABS.map(tab => {
                    const TIcon = tab.icon;
                    const count = tab.key === 'all' ? items.length : items.filter(i => i.itemType === tab.key).length;
                    return (
                        <motion.button
                            key={tab.key}
                            whileHover={{ scale: 1.04, y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            className={`rb-filter-btn ${filter === tab.key ? 'rb-filter-active' : ''}`}
                            onClick={() => setFilter(tab.key)}
                        >
                            <TIcon size={14} />
                            <span>{tab.label}</span>
                            {count > 0 && <span className="rb-filter-count">{count}</span>}
                            {filter === tab.key && (
                                <motion.div className="rb-filter-underline" layoutId="filterUnderline" />
                            )}
                        </motion.button>
                    );
                })}
            </motion.div>

            {/* ── GRID ── */}
            <div className="rb-grid">
                <AnimatePresence mode="popLayout">
                    {loading ? (
                        [0,1,2,3,4,5].map(i => <SkeletonCard key={i} i={i} />)
                    ) : filtered.length > 0 ? (
                        filtered.map((item, index) => (
                            <TrashCard
                                key={`${item.itemType}-${item._id}`}
                                item={item}
                                index={index}
                                onRestore={item => setConfirm({ id: item._id, type: item.itemType, action: 'restore', label: item.title || item.fullName || 'Item' })}
                                onDelete={item => setConfirm({ id: item._id, type: item.itemType, action: 'delete', label: item.title || item.fullName || 'Item' })}
                            />
                        ))
                    ) : (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rb-empty"
                        >
                            <motion.div
                                className="rb-empty-icon"
                                animate={{ y: [0, -12, 0], rotate: [0, -5, 5, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                <Trash2 size={60} />
                            </motion.div>
                            <h2 className="rb-empty-title">Trash is Empty</h2>
                            <p className="rb-empty-sub">
                                {search || filter !== 'all'
                                    ? 'No items match your current filter'
                                    : 'Items you delete will appear here for 30 days before being permanently removed'}
                            </p>
                            {(search || filter !== 'all') && (
                                <motion.button
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    className="rb-clear-filters"
                                    onClick={() => { setSearch(''); setFilter('all'); }}
                                >
                                    <RefreshCw size={14} />
                                    Clear Filters
                                </motion.button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ── CONFIRM MODAL ── */}
            <AnimatePresence>
                {confirm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="rb-modal-overlay"
                        onClick={() => setConfirm(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.85, y: 30, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.85, y: 30, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            className="rb-modal"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="rb-modal-glow" style={{ background: confirm.action === 'restore' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)' }} />

                            <motion.div
                                className="rb-modal-icon"
                                style={{ background: confirm.action === 'restore' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', color: confirm.action === 'restore' ? '#10b981' : '#f43f5e' }}
                                animate={{ scale: [1, 1.08, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                {confirm.action === 'restore' ? <RotateCcw size={32} /> : <AlertTriangle size={32} />}
                            </motion.div>

                            <h2 className="rb-modal-title">
                                {confirm.action === 'restore' ? '✦ Restore Item?' : '⚠ Delete Permanently?'}
                            </h2>
                            <p className="rb-modal-sub">
                                {confirm.action === 'restore'
                                    ? `"${confirm.label}" will be returned to its original location.`
                                    : `This is irreversible. "${confirm.label}" will be gone forever.`}
                            </p>

                            <div className="rb-modal-actions">
                                <motion.button
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    className="rb-modal-cancel"
                                    onClick={() => setConfirm(null)}
                                >
                                    Cancel
                                </motion.button>
                                {confirm.action === 'restore' ? (
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        className="rb-modal-confirm rb-confirm-restore"
                                        onClick={handleRestore}
                                    >
                                        <RotateCcw size={16} /> Restore Now
                                    </motion.button>
                                ) : (
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        className="rb-modal-confirm rb-confirm-delete"
                                        onClick={handleDeletePermanent}
                                    >
                                        <Trash2 size={16} /> Delete Forever
                                    </motion.button>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── TOAST ── */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, x: 60, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 60, scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className={`rb-toast rb-toast-${toast.type}`}
                    >
                        {toast.type === 'success'
                            ? <CheckCircle2 size={18} />
                            : <XCircle size={18} />}
                        <span>{toast.message}</span>
                    </motion.div>
                )}
            </AnimatePresence>
            </div>
        </DashboardLayout>
    );
};

export default RecycleBin;
