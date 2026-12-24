import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
    Bell, LogOut, Check, Clock, User as UserIcon, Settings, Shield,
    Sun, Moon, ChevronRight, Search, X, Menu, Plus, BookOpen,
    Home, ChevronDown, Zap, GraduationCap, LayoutDashboard,
    ArrowLeft, Command, Mic, QrCode
} from 'lucide-react';
import { notificationsAPI } from '../../services/api';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';
import CommandPalette from './CommandPalette';
import VoiceSearchModal from './VoiceSearchModal';
import QRScannerModal from './QRScannerModal';
import NetworkSpeedBadge from './NetworkSpeedBadge';
import LogoutModal from './LogoutModal';

/* ── Live Clock Component ───────────────────────────────── */
function LiveClock() {
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(t);
    }, []);
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return (
        <div className="ld-live-clock">
            <span className="ld-clock-time">{time}</span>
            <span className="ld-clock-date">{date}</span>
        </div>
    );
}

/* ── Page Progress Bar ──────────────────────────────────── */
function PageProgress() {
    const location = useLocation();
    const [progress, setProgress] = useState(0);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        setVisible(true);
        setProgress(30);
        const t1 = setTimeout(() => setProgress(70), 150);
        const t2 = setTimeout(() => setProgress(100), 400);
        const t3 = setTimeout(() => setVisible(false), 700);
        return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }, [location.pathname]);
    if (!visible) return null;
    return <div className="ld-page-progress" style={{ width: `${progress}%`, opacity: progress === 100 ? 0 : 1 }} />;
}

/* ── Helpers ────────────────────────────────── */
const timeAgo = (date) => {
    const s = Math.floor((new Date() - new Date(date)) / 1000);
    if (s < 60) return 'Just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
};

const NOTIF_ICON_COLORS = {
    course: '#0563f3', achievement: '#f59e0b', message: '#10b981',
    payment: '#8b5cf6', system: '#f97316', default: '#6366f1',
};

/* ── Breadcrumb builder ─────────────────────── */
const BREADCRUMB_MAP = {
    // Student
    '/dashboard/student': [{ label: 'Student Dashboard', icon: <LayoutDashboard size={12} /> }],
    '/dashboard/student/profile': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'My Profile' }],
    '/dashboard/student/profile/edit': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Edit Profile' }],
    '/dashboard/student/settings': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Settings' }],
    '/dashboard/student/security': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Security' }],
    '/dashboard/student/password': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Change Password' }],
    '/dashboard/student/my-courses': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'My Courses' }],
    '/dashboard/student/certificates': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Certificates' }],
    '/dashboard/student/scores': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Quiz Scores' }],
    '/dashboard/student/analytics': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'My Progress' }],
    '/dashboard/student/goals': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Learning Goals' }],
    '/dashboard/student/achievements': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Achievements' }],
    '/dashboard/student/billing': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Billing' }],
    '/dashboard/student/language': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Language' }],
    '/dashboard/student/notifications': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Notifications' }],
    '/dashboard/student/messages': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Messages' }],
    '/dashboard/student/help': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Help Center' }],
    '/dashboard/student/contact': [{ label: 'Dashboard', to: '/dashboard/student' }, { label: 'Contact Support' }],
    // Instructor
    '/dashboard/instructor': [{ label: 'Instructor Dashboard', icon: <GraduationCap size={12} /> }],
    '/dashboard/instructor/courses': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'My Courses' }],
    '/dashboard/instructor/create': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Create Course' }],
    '/dashboard/instructor/live': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Live Sessions' }],
    '/dashboard/instructor/assignments': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Assignments' }],
    '/dashboard/instructor/quizzes': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Quizzes' }],
    '/dashboard/instructor/students': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Students' }],
    '/dashboard/instructor/analytics': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Analytics' }],
    '/dashboard/instructor/earnings': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Earnings' }],
    '/dashboard/instructor/payouts': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Payouts' }],
    '/dashboard/instructor/promotions': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Promotions' }],
    '/dashboard/instructor/reviews': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Reviews' }],
    '/dashboard/instructor/messages': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Messages' }],
    '/dashboard/instructor/notifications': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Notifications' }],
    '/dashboard/instructor/settings': [{ label: 'Dashboard', to: '/dashboard/instructor' }, { label: 'Settings' }],
    // Admin
    '/dashboard/admin': [{ label: 'Admin Panel', icon: <Shield size={12} /> }],
    '/dashboard/admin/users': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Users' }],
    '/dashboard/admin/courses': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Courses' }],
    '/dashboard/admin/analytics': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Analytics' }],
    '/dashboard/admin/payments': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Payments' }],
    '/dashboard/admin/notifications': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Notifications' }],
    '/dashboard/admin/settings': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'System Settings' }],
    '/dashboard/admin/logs': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Activity Logs' }],
    '/dashboard/admin/tickets': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Support Tickets' }],
    '/dashboard/admin/instructor-applications': [{ label: 'Admin', to: '/dashboard/admin' }, { label: 'Instructor Applications' }],
};

/* ── Quick Actions per role ─────────────────── */
const QUICK_ACTIONS = {
    student: [{ label: 'Browse Courses', to: '/courses', icon: <BookOpen size={13} /> }],
    instructor: [{ label: 'Create Course', to: '/dashboard/instructor/create', icon: <Plus size={13} /> }],
    admin: [{ label: 'Manage Users', to: '/dashboard/admin/users', icon: <UserIcon size={13} /> }],
};

/* ── Dropdown animation variants ───────────── */
const dropdownVariant = {
    hidden: { opacity: 0, y: -8, scale: 0.96 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 28 } },
    exit: { opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.15 } },
};

/* ═══════════════════════════════════════════
   TOPBAR COMPONENT
═══════════════════════════════════════════ */
const Topbar = ({ title, onMenuToggle }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    /* -- theme (from context) -- */
    const { theme, setTheme, isDark, isLight } = useTheme();

    /* -- state -- */
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [showNotif, setShowNotif] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [loadingNotif, setLoadingNotif] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [showVoiceSearch, setShowVoiceSearch] = useState(false);
    const [showQRScanner, setShowQRScanner] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [scrolled, setScrolled] = useState(false);

    const notifRef = useRef(null);
    const profileRef = useRef(null);
    const searchRef = useRef(null);
    const voiceRef = useRef(null);
    const qrRef = useRef(null);

    /* -- scroll detection -- */
    useEffect(() => {
        const el = document.querySelector('.dashboard-content');
        if (!el) return;
        const onScroll = () => setScrolled(el.scrollTop > 10);
        el.addEventListener('scroll', onScroll);
        return () => el.removeEventListener('scroll', onScroll);
    }, []);

    /* -- theme is now entirely managed by ThemeContext / ThemeProvider -- */

    /* -- notifications -- */
    const fetchUnread = useCallback(async () => {
        try { const r = await notificationsAPI.getUnread(); setUnreadCount(r.data.unreadCount || 0); } catch { }
    }, []);

    const fetchNotifications = useCallback(async () => {
        setLoadingNotif(true);
        try { const r = await notificationsAPI.getMy(); setNotifications(r.data.data || []); } catch { }
        finally { setLoadingNotif(false); }
    }, []);

    useEffect(() => { if (user) fetchUnread(); }, [user, fetchUnread]);

    /* -- real-time polling every 30s -- */
    useEffect(() => {
        if (!user) return;
        const interval = setInterval(() => fetchUnread(), 30000);
        return () => clearInterval(interval);
    }, [user, fetchUnread]);

    /* -- real-time socket events -- */
    const { socket } = useSocket() || {};
    useEffect(() => {
        if (socket) {
            const handleNewNotification = (notification) => {
                setNotifications(prev => [notification, ...prev]);
                setUnreadCount(prev => prev + 1);
                toast.success(notification.title || 'New Notification!', {
                    icon: '🔔',
                    duration: 5000
                });
            };

            const handleNewDirectMessage = (data) => {
                setUnreadCount(prev => prev + 1);
                const senderName = data.message?.sender?.fullName || 'Someone';
                toast.success(`Message from ${senderName}: ${data.message?.content?.substring(0, 30)}...`, {
                    icon: '💬',
                    duration: 5000
                });
            };

            socket.on('new_notification', handleNewNotification);
            socket.on('new_direct_message', handleNewDirectMessage);
            return () => {
                socket.off('new_notification', handleNewNotification);
                socket.off('new_direct_message', handleNewDirectMessage);
            };
        }
    }, [socket]);

    /* -- Ctrl+K / Cmd+K global shortcut -- */
    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setShowSearch(p => !p);
                setShowNotif(false);
                setShowProfile(false);
                setShowVoiceSearch(false);
                setShowQRScanner(false);
            }
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, []);

    /* -- close on outside click -- */
    useEffect(() => {
        const handler = (e) => {
            if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
            if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
            if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
            if (voiceRef.current && !voiceRef.current.contains(e.target)) setShowVoiceSearch(false);
            if (qrRef.current && !qrRef.current.contains(e.target)) setShowQRScanner(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    /* -- close on route change -- */
    useEffect(() => { setShowNotif(false); setShowProfile(false); setShowSearch(false); }, [location.pathname]);

    /* -- mark read -- */
    const markRead = async (id) => {
        try {
            await notificationsAPI.markRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(c => Math.max(0, c - 1));
        } catch { }
    };
    const markAllRead = async () => {
        try {
            await notificationsAPI.markAllRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch { }
    };

    const toggleNotif = () => { if (!showNotif) fetchNotifications(); setShowNotif(p => !p); setShowProfile(false); setShowSearch(false); };
    const toggleProfile = () => { setShowProfile(p => !p); setShowNotif(false); setShowSearch(false); };
    const toggleSearch = () => { setShowSearch(p => !p); setShowNotif(false); setShowProfile(false); };

    const handleLogout = () => { logout(); navigate('/login'); };

    /* -- derived -- */
    const initials = user?.fullName
        ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    const profilePath = user?.role === 'instructor' ? '/dashboard/instructor/settings'
        : user?.role === 'admin' ? '/dashboard/admin/settings'
            : '/dashboard/student/profile';

    const settingsPath = user?.role === 'instructor' ? '/dashboard/instructor/settings'
        : user?.role === 'admin' ? '/dashboard/admin/settings'
            : '/dashboard/student/settings';

    const breadcrumbs = BREADCRUMB_MAP[location.pathname] || null;
    const quickActions = QUICK_ACTIONS[user?.role] || [];

    /* accentColor per role */
    const accent = location.pathname.startsWith('/dashboard/admin') ? '#f97316'
        : location.pathname.startsWith('/dashboard/instructor') ? '#6366f1'
            : '#0563f3';

    /* role label + emoji for pill */
    const roleMeta = location.pathname.startsWith('/dashboard/admin')
        ? { label: 'Admin Panel', emoji: '🛡️' }
        : location.pathname.startsWith('/dashboard/instructor')
        ? { label: 'Instructor', emoji: '🎓' }
        : { label: 'Student', emoji: '📚' };

    /* ── JSX ──────────────────────────────────── */
    return (
        <>
        <PageProgress />
        <CommandPalette isOpen={showSearch} onClose={() => setShowSearch(false)} initialQuery={searchQuery} />
        <motion.div
            className={`ld-topbar${scrolled ? ' ld-topbar--scrolled' : ''}`}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{ borderBottomColor: scrolled ? `${accent}20` : 'rgba(255,255,255,0.05)', position: 'relative' }}
        >
            {/* ── Role Accent Stripe ── */}
            <div className="ld-topbar-stripe" style={{
                background: `linear-gradient(90deg, transparent, ${accent} 25%, #7c3aed 65%, transparent)`
            }} />
            {/* ══ LEFT ══════════════════════════════════ */}
            <div className="ld-topbar-left">
                {/* Mobile hamburger */}
                <button
                    className="ld-icon-btn no-gradient ld-hamburger"
                    onClick={onMenuToggle}
                    title="Toggle Sidebar"
                    style={{ flexShrink: 0 }}
                >
                    <Menu size={18} />
                </button>

                {/* Title + Breadcrumb */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {breadcrumbs && breadcrumbs.length > 1 ? (
                        <nav className="ld-topbar-breadcrumb" aria-label="breadcrumb">
                            <Home size={12} style={{ opacity: 0.5 }} />
                            {breadcrumbs.map((crumb, i) => (
                                <React.Fragment key={i}>
                                    <ChevronRight size={11} style={{ opacity: 0.3 }} />
                                    {crumb.to ? (
                                        <Link
                                            to={crumb.to}
                                            style={{ color: 'rgba(255,255,255,0.45)', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 600, transition: 'color 0.2s' }}
                                            onMouseEnter={e => e.target.style.color = accent}
                                            onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.45)'}
                                        >
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 800, letterSpacing: '-0.3px' }}>{crumb.label}</span>
                                    )}
                                </React.Fragment>
                            ))}
                        </nav>
                    ) : (
                        <h1 className="ld-topbar-title" style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.5px', margin: 0, color: '#fff' }}>
                            {title || 'Dashboard'}
                        </h1>
                    )}
                </div>
            </div>

            {/* ══ RIGHT ═════════════════════════════════ */}
            <div className="ld-topbar-right">

                {/* ── Global Search + Ctrl+K badge ── */}
                <div ref={searchRef} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AnimatePresence>
                        {showSearch ? (
                            <motion.div
                                key="search-open"
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: 220, opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 8,
                                    background: 'rgba(255,255,255,0.04)',
                                    border: `1px solid ${accent}40`,
                                    borderRadius: 12, padding: '0 12px',
                                    height: 42, overflow: 'hidden',
                                    boxShadow: `0 0 0 3px ${accent}12`,
                                }}
                            >
                                <Search size={14} style={{ color: accent, flexShrink: 0 }} />
                                <input
                                    autoFocus
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    placeholder="Quick search…"
                                    style={{
                                        border: 'none', background: 'transparent',
                                        outline: 'none', color: '#fff', fontSize: '0.85rem',
                                        fontFamily: 'Outfit, sans-serif', flex: 1, minWidth: 0,
                                    }}
                                    onKeyDown={e => { if (e.key === 'Escape') { setShowSearch(false); setSearchQuery(''); } }}
                                />
                                {searchQuery && (
                                    <button className="no-gradient" onClick={() => setSearchQuery('')}
                                        style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', padding: 0, display: 'flex', boxShadow: 'none' }}>
                                        <X size={13} />
                                    </button>
                                )}
                            </motion.div>
                        ) : (
                            <motion.button
                                key="search-closed"
                                className="no-gradient"
                                onClick={toggleSearch}
                                title="Search (Ctrl+K)"
                                whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.06)' }}
                                whileTap={{ scale: 0.98 }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 10,
                                    height: 40, padding: '0 8px 0 16px',
                                    borderRadius: 20, background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem',
                                    fontWeight: 500, fontFamily: 'Outfit, sans-serif',
                                    cursor: 'pointer', boxShadow: 'none', transition: 'all 0.2s'
                                }}
                            >
                                <Search size={14} style={{ opacity: 0.8 }} />
                                <span style={{ marginRight: 16 }}>Search...</span>
                                <span style={{ padding: '4px 8px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: '0.65rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)' }}>⌘K</span>
                            </motion.button>
                        )}
                    </AnimatePresence>
                </div>

                {/* ── Quick Action ── */}
                {quickActions.map(action => (
                    <motion.button
                        key={action.to}
                        className="no-gradient ld-quick-action-btn"
                        onClick={() => navigate(action.to)}
                        title={action.label}
                        whileHover={{ scale: 1.04, y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: '0 14px', height: 38, borderRadius: 11,
                            background: `${accent}18`,
                            border: `1px solid ${accent}30`,
                            color: accent, fontSize: '0.78rem', fontWeight: 700,
                            cursor: 'pointer', boxShadow: `0 4px 14px ${accent}15`,
                            fontFamily: 'Outfit, sans-serif', whiteSpace: 'nowrap',
                            transition: 'all 0.2s',
                        }}
                    >
                        {action.icon}
                        <span className="ld-qa-label">{action.label}</span>
                    </motion.button>
                ))}



                {/* 📶 Network Speed Badge */}
                <NetworkSpeedBadge />

                {/* 🎙️ Voice Search Button */}
                <div ref={voiceRef} style={{ position: 'relative' }}>
                    <button
                        className="no-gradient"
                        onClick={() => {
                            setShowVoiceSearch(p => !p);
                            setShowQRScanner(false);
                            setShowNotif(false);
                            setShowProfile(false);
                        }}
                        title="AI Voice Command"
                        style={{
                            width: 36, height: 36, borderRadius: 12,
                            background: showVoiceSearch ? 'rgba(5,99,243,0.25)' : 'rgba(5,99,243,0.12)',
                            border: '1px solid rgba(5,99,243,0.25)',
                            color: '#60a5fa', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}
                    >
                        <Mic size={16} />
                    </button>
                    <VoiceSearchModal
                        isOpen={showVoiceSearch}
                        onClose={() => setShowVoiceSearch(false)}
                        onSearch={(query) => {
                            setSearchQuery(query);
                            setShowSearch(true);
                        }}
                    />
                </div>

                {/* 📷 QR Code Scanner Button */}
                <div ref={qrRef} style={{ position: 'relative' }}>
                    <button
                        className="no-gradient"
                        onClick={() => {
                            setShowQRScanner(p => !p);
                            setShowVoiceSearch(false);
                            setShowNotif(false);
                            setShowProfile(false);
                        }}
                        title="Scan QR Code"
                        style={{
                            width: 36, height: 36, borderRadius: 12,
                            background: showQRScanner ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}
                    >
                        <QrCode size={16} />
                    </button>
                    <QRScannerModal
                        isOpen={showQRScanner}
                        onClose={() => setShowQRScanner(false)}
                    />
                </div>

                {/* ══ Crazy Cyber Theme Toggle ══ */}
                <motion.div
                    className="topbar-theme-pill-crazy"
                    onClick={() => setTheme(isDark ? 'light' : 'dark')}
                    title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <div className="tpp-track-bg"></div>
                    <div className="tpp-icons">
                        <Moon size={14} style={{ color: isDark ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.15)', filter: isDark ? 'drop-shadow(0 0 4px rgba(255,255,255,0.4))' : 'none' }} />
                        <Sun size={14} style={{ color: !isDark ? 'rgba(245,158,11,0.8)' : 'rgba(255,255,255,0.15)', filter: !isDark ? 'drop-shadow(0 0 4px rgba(245,158,11,0.5))' : 'none' }} />
                    </div>

                    <motion.div
                        className={`tpp-orb-crazy ${isDark ? 'orb-dark' : 'orb-light'}`}
                        animate={{ x: isDark ? 0 : 36, rotate: isDark ? -180 : 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    >
                        {isDark ? (
                            <Moon size={13} style={{ color: '#fff', filter: 'drop-shadow(0 0 4px #a855f7)' }} />
                        ) : (
                            <Sun size={13} style={{ color: '#fff', filter: 'drop-shadow(0 0 4px #fef08a)' }} />
                        )}
                        {/* Glowing rings */}
                        <div className="orb-ring ring-1"></div>
                        <div className="orb-ring ring-2"></div>
                    </motion.div>
                </motion.div>

                {/* ── Notifications ── */}
                <div className="ld-notif-wrapper" ref={notifRef}>
                    <motion.button
                        className={`ld-icon-btn no-gradient ${showNotif ? 'active' : ''}`}
                        onClick={toggleNotif}
                        title="Notifications"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.92 }}
                        style={{ position: 'relative' }}
                    >
                        <Bell size={18} />
                        <AnimatePresence>
                            {unreadCount > 0 && (
                                <motion.span
                                    key="badge"
                                    className="ld-notif-badge"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                                >
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </motion.span>
                            )}
                        </AnimatePresence>
                        {/* pulse ring when unread */}
                        {unreadCount > 0 && (
                            <span style={{
                                position: 'absolute', inset: -3,
                                borderRadius: '50%', border: `2px solid rgba(244,63,94,0.4)`,
                                animation: 'bell-pulse-ring 2s ease-out infinite',
                                pointerEvents: 'none',
                            }} />
                        )}
                    </motion.button>

                    <AnimatePresence>
                        {showNotif && (
                            <motion.div
                                className="ld-notif-dropdown"
                                variants={dropdownVariant}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                            >
                                <div className="ld-notif-header">
                                    <div>
                                        <h3>Notifications</h3>
                                        {unreadCount > 0 && (
                                            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                                {unreadCount} unread
                                            </span>
                                        )}
                                    </div>
                                    {unreadCount > 0 && (
                                        <button className="no-gradient" onClick={markAllRead}
                                            style={{ background: 'transparent', border: 'none', color: accent, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', padding: 0, boxShadow: 'none' }}>
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className="ld-notif-list custom-scrollbar">
                                    {loadingNotif ? (
                                        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                                            <div className="premium-spinner" style={{ width: 32, height: 32, margin: '0 auto' }} />
                                        </div>
                                    ) : notifications.length > 0 ? (
                                        notifications.slice(0, 8).map((n, i) => (
                                            <motion.div
                                                key={n._id}
                                                className={`ld-notif-item ${!n.isRead ? 'unread' : ''}`}
                                                initial={{ opacity: 0, x: -8 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                            >
                                                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                                    <div style={{
                                                        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                                                        background: `${NOTIF_ICON_COLORS[n.type] || NOTIF_ICON_COLORS.default}18`,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        color: NOTIF_ICON_COLORS[n.type] || NOTIF_ICON_COLORS.default,
                                                        border: `1px solid ${NOTIF_ICON_COLORS[n.type] || NOTIF_ICON_COLORS.default}25`,
                                                    }}>
                                                        <Bell size={14} />
                                                    </div>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div className="ld-notif-item-title">{n.title}</div>
                                                        <p className="ld-notif-message">{n.message}</p>
                                                        <div className="ld-notif-time" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                            <Clock size={10} /> {timeAgo(n.createdAt)}
                                                        </div>
                                                    </div>
                                                    {!n.isRead && (
                                                        <motion.button
                                                            className="no-gradient"
                                                            onClick={() => markRead(n._id)}
                                                            title="Mark as read"
                                                            whileHover={{ scale: 1.1 }}
                                                            style={{ width: 26, height: 26, borderRadius: 8, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, padding: 0, boxShadow: 'none' }}
                                                        >
                                                            <Check size={12} />
                                                        </motion.button>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))
                                    ) : (
                                        <div className="ld-notif-empty">
                                            <motion.div
                                                initial={{ scale: 0.8, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ delay: 0.1 }}
                                            >
                                                <Bell size={32} style={{ opacity: 0.15, marginBottom: 10, display: 'block', margin: '0 auto 10px' }} />
                                                <p style={{ margin: 0, fontSize: '0.85rem' }}>You're all caught up! 🎉</p>
                                            </motion.div>
                                        </div>
                                    )}
                                </div>
                                <div className="ld-notif-footer">
                                    <Link
                                        to={user?.role === 'admin' ? '/dashboard/admin/notifications' : user?.role === 'instructor' ? '/dashboard/instructor/notifications' : '/dashboard/student/notifications'}
                                        onClick={() => setShowNotif(false)}
                                        style={{ fontSize: '0.8rem', color: accent, fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                                    >
                                        View all notifications <ChevronRight size={13} />
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ── Live Clock (Removed for sleekness) ── */}

                {/* ── Profile ── */}
                <div ref={profileRef} style={{ position: 'relative' }}>
                    <motion.button
                        className="no-gradient ld-profile-trigger"
                        onClick={toggleProfile}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            padding: '5px 12px 5px 5px',
                            background: showProfile ? `${accent}10` : 'rgba(255,255,255,0.04)',
                            border: `1px solid ${showProfile ? accent + '30' : 'rgba(255,255,255,0.07)'}`,
                            borderRadius: 14, cursor: 'pointer', color: '#fff',
                            transition: 'all 0.25s', boxShadow: showProfile ? `0 0 0 3px ${accent}10` : 'none',
                        }}
                    >
                        {/* Avatar */}
                        <div style={{
                            width: 36, height: 36, borderRadius: 11, overflow: 'hidden',
                            background: `linear-gradient(135deg, ${accent}, #7c3aed)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 800, fontSize: '0.85rem', color: '#fff', flexShrink: 0,
                            boxShadow: `0 4px 12px ${accent}35`,
                        }}>
                            {user?.avatar
                                ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                : initials
                            }
                        </div>
                        <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                                {user?.fullName?.split(' ')[0] || 'User'}
                            </div>
                            <div style={{ fontSize: '0.6rem', color: accent, textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px' }}>
                                {user?.role}
                            </div>
                        </div>
                        <motion.div animate={{ rotate: showProfile ? 180 : 0 }} transition={{ duration: 0.25 }}>
                            <ChevronDown size={13} style={{ color: 'rgba(255,255,255,0.35)' }} />
                        </motion.div>
                    </motion.button>

                    <AnimatePresence>
                        {showProfile && (
                            <motion.div
                                variants={dropdownVariant}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                style={{
                                    position: 'absolute', top: 52, right: 0, width: 280,
                                    background: 'rgba(7,11,36,0.98)', backdropFilter: 'blur(40px)',
                                    border: '1px solid rgba(255,255,255,0.09)', borderRadius: 24,
                                    boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), 0 0 60px rgba(5,99,243,0.08)',
                                    overflow: 'hidden', zIndex: 200,
                                }}
                            >
                                {/* ── Hero Banner ── */}
                                <div style={{
                                    position: 'relative',
                                    background: `linear-gradient(135deg, ${accent}22 0%, rgba(124,58,237,0.18) 60%, rgba(5,99,243,0.06) 100%)`,
                                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                                    padding: '22px 18px 16px',
                                    overflow: 'hidden',
                                }}>
                                    {/* Background orb */}
                                    <div style={{
                                        position: 'absolute', top: -30, right: -30, width: 120, height: 120,
                                        borderRadius: '50%', background: `radial-gradient(circle, ${accent}30, transparent 70%)`,
                                        pointerEvents: 'none',
                                    }} />

                                    <div style={{ display: 'flex', gap: 14, alignItems: 'center', position: 'relative' }}>
                                        {/* Large Avatar */}
                                        <div style={{
                                            width: 54, height: 54, borderRadius: 16, overflow: 'hidden', flexShrink: 0,
                                            background: `linear-gradient(135deg, ${accent}, #7c3aed)`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 900, color: '#fff', fontSize: '1.25rem',
                                            boxShadow: `0 8px 24px ${accent}45, 0 0 0 3px ${accent}20`,
                                            border: '2px solid rgba(255,255,255,0.15)',
                                        }}>
                                            {user?.avatar
                                                ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                : initials}
                                        </div>

                                        <div style={{ minWidth: 0, flex: 1 }}>
                                            <div style={{ fontSize: '1rem', fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.2px' }}>
                                                {user?.fullName}
                                            </div>
                                            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {user?.email}
                                            </div>
                                            {/* Role badge */}
                                            <div style={{ marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 999, background: `${accent}18`, border: `1px solid ${accent}30`, color: accent, fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.9px' }}>
                                                <Zap size={9} /> {user?.role} Portal
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* ── Navigation Links ── */}
                                <div style={{ padding: '10px 10px 6px' }}>
                                    {[
                                        { icon: <UserIcon size={15} />, label: 'My Profile', desc: 'View & edit your dossier', to: profilePath, color: accent },
                                        { icon: <Settings size={15} />, label: 'Account Settings', desc: 'Preferences & display', to: settingsPath, color: '#8b5cf6' },
                                        { icon: <Shield size={15} />, label: 'Security & 2FA', desc: 'Password, sessions & auth', to: user?.role === 'student' ? '/dashboard/student/security' : settingsPath, color: '#10b981' },
                                    ].map((item, i) => (
                                        <motion.div key={item.to} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.055 }}>
                                            <Link
                                                to={item.to}
                                                onClick={() => setShowProfile(false)}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: 12, padding: '9px 10px',
                                                    borderRadius: 12, color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
                                                    transition: 'all 0.18s', marginBottom: 2,
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.background = `rgba(255,255,255,0.05)`;
                                                    e.currentTarget.style.color = '#fff';
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.background = 'transparent';
                                                    e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                                                }}
                                            >
                                                <div style={{
                                                    width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                                                    background: `${item.color}12`, border: `1px solid ${item.color}20`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: item.color,
                                                }}>
                                                    {item.icon}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, lineHeight: 1.1 }}>{item.label}</div>
                                                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{item.desc}</div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* ── Divider ── */}
                                <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '2px 14px 8px' }} />

                                {/* ── Log Out ── */}
                                <div style={{ padding: '0 10px 10px' }}>
                                    <motion.button
                                        className="no-gradient"
                                        onClick={() => { setShowLogoutConfirm(true); setShowProfile(false); }}
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.98 }}
                                        style={{
                                            width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                                            padding: '9px 10px', borderRadius: 12, color: '#f43f5e',
                                            background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.1)',
                                            fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.18s',
                                            boxShadow: 'none', justifyContent: 'flex-start', fontFamily: 'Outfit, sans-serif'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.14)'; e.currentTarget.style.borderColor = 'rgba(244,63,94,0.25)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.06)'; e.currentTarget.style.borderColor = 'rgba(244,63,94,0.1)'; }}
                                    >
                                        <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <LogOut size={15} color="#f43f5e" />
                                        </div>
                                        <div>
                                            <div style={{ lineHeight: 1.1 }}>Sign Out</div>
                                            <div style={{ fontSize: '0.68rem', color: 'rgba(244,63,94,0.55)', fontWeight: 500, marginTop: 2 }}>End your active session</div>
                                        </div>
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* ── Logout Confirmation Modal ── */}
            <LogoutModal
                isOpen={showLogoutConfirm}
                onClose={() => setShowLogoutConfirm(false)}
                onConfirm={handleLogout}
                user={user}
            />

            {/* ── Global styles injected ── */}
            <style>{`
                .ld-topbar--scrolled {
                    background: rgba(2,6,23,0.75) !important;
                    backdrop-filter: blur(32px) !important;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.25) !important;
                }
                .ld-hamburger { display: none !important; }
                @media (max-width: 1024px) {
                    .ld-hamburger { display: flex !important; }
                }
                .dashboard-main {
                    transition: margin-left 0.38s cubic-bezier(0.16,1,0.3,1);
                }

                /* ══ Crazy Cyber Theme Toggle ══ */
                .topbar-theme-pill-crazy {
                    width: 72px; height: 36px;
                    border-radius: 20px;
                    position: relative;
                    cursor: pointer;
                    display: flex; align-items: center;
                    padding: 0 4px;
                    background: rgba(5, 10, 25, 0.6);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.02);
                    overflow: visible;
                }
                .topbar-theme-pill-crazy:hover .tpp-track-bg {
                    opacity: 1;
                }
                .tpp-track-bg {
                    position: absolute; inset: 0; border-radius: 20px;
                    background: linear-gradient(90deg, rgba(124, 58, 237, 0.15), rgba(245, 158, 11, 0.15));
                    opacity: 0.5; transition: opacity 0.3s;
                    pointer-events: none;
                }
                .tpp-icons {
                    position: absolute; width: 100%; left: 0;
                    display: flex; justify-content: space-between;
                    padding: 0 12px; box-sizing: border-box;
                    pointer-events: none; z-index: 1;
                }
                .tpp-orb-crazy {
                    width: 28px; height: 28px; border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                    z-index: 2; position: relative;
                }
                .orb-dark {
                    background: linear-gradient(135deg, #1e1b4b, #4f46e5);
                    box-shadow: 0 0 20px rgba(99, 102, 241, 0.8), inset 0 2px 5px rgba(255,255,255,0.4);
                    border: 1px solid #818cf8;
                }
                .orb-light {
                    background: linear-gradient(135deg, #f59e0b, #ea580c);
                    box-shadow: 0 0 20px rgba(245, 158, 11, 0.8), inset 0 2px 5px rgba(255,255,255,0.6);
                    border: 1px solid #fde047;
                }
                .orb-ring {
                    position: absolute; border-radius: 50%;
                    pointer-events: none;
                }
                .orb-dark .ring-1 {
                    inset: -5px; border: 1px solid rgba(129, 140, 248, 0.5);
                    animation: spin-pulse 3s linear infinite;
                }
                .orb-dark .ring-2 {
                    inset: -10px; border: 1px dashed rgba(99, 102, 241, 0.3);
                    animation: spin-pulse-reverse 5s linear infinite;
                }
                .orb-light .ring-1 {
                    inset: -5px; border: 1px solid rgba(253, 224, 71, 0.5);
                    animation: spin-pulse 3s linear infinite;
                }
                .orb-light .ring-2 {
                    inset: -10px; border: 1px dashed rgba(245, 158, 11, 0.3);
                    animation: spin-pulse-reverse 5s linear infinite;
                }
                @keyframes spin-pulse {
                    0% { transform: rotate(0deg) scale(1); opacity: 0.5; }
                    50% { transform: rotate(180deg) scale(1.1); opacity: 1; }
                    100% { transform: rotate(360deg) scale(1); opacity: 0.5; }
                }
                @keyframes spin-pulse-reverse {
                    0% { transform: rotate(360deg) scale(1); opacity: 0.3; }
                    50% { transform: rotate(180deg) scale(1.05); opacity: 0.8; }
                    100% { transform: rotate(0deg) scale(1); opacity: 0.3; }
                }

                /* Bell pulse ring */
                @keyframes bell-pulse-ring {
                    0%   { opacity: 0.7; transform: scale(1); }
                    70%  { opacity: 0;   transform: scale(1.5); }
                    100% { opacity: 0;   transform: scale(1.5); }
                }

                /* Quick action label hide on small screens */
                @media (max-width: 768px) {
                    .ld-qa-label { display: none; }
                    .ld-hamburger { display: flex !important; }
                }
                @media (max-width: 480px) {
                    .topbar-theme-pill-crazy { display: none; }
                    .ld-topbar-title { font-size: 1rem !important; }
                }
            `}</style>
        </motion.div>
        </>
    );
};

export default Topbar;
