import React, { useState, useMemo, useEffect, useRef, useLayoutEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from './LogoutModal';
import {
    LayoutDashboard, BookOpen, Award, Settings, LogOut, Users, FileText,
    CreditCard, PlusSquare, BarChart3, ShieldCheck, Lock, Edit, HelpCircle,
    MessageSquare, Bell, Globe, ChevronDown, User, Zap, GraduationCap,
    Search, TrendingUp, Star, Target, Headphones, Languages, FolderOpen,
    DollarSign, Megaphone, Radio, Briefcase, Activity, X, ChevronLeft,
    Dot, Circle, Trash2, Database, Heart, Calendar as CalendarIcon, Ticket, Tag,
    Bot, Trophy, Video, Server, Layers, Wrench, AlertTriangle, Shield
} from 'lucide-react';

let sidebarScrollPos = 0;

/* ──────────────── NAV CONFIGS ──────────────── */
const STUDENT_NAV = [
    {
        category: 'ACCOUNT', icon: <User size={15} />, color: '#0563f3',
        links: [
            { to: '/dashboard/student/profile',      icon: <User size={16} />,        label: 'My Profile' },
            { to: '/dashboard/student/profile/edit', icon: <Edit size={16} />,        label: 'Edit Profile' },
            { to: '/dashboard/student/settings',     icon: <Settings size={16} />,    label: 'Account Settings' },
            { to: '/dashboard/student/security',     icon: <ShieldCheck size={16} />, label: 'Security Settings' },
            { to: '/dashboard/student/password',     icon: <Lock size={16} />,        label: 'Change Password' },
        ],
    },
    {
        category: 'LEARNING', icon: <GraduationCap size={15} />, color: '#10b981',
        links: [
            { to: '/dashboard/student',              icon: <LayoutDashboard size={16} />, label: 'My Dashboard', exact: true },
            { to: '/dashboard/student/ai-tutor',     icon: <Bot size={16} />,             label: 'AI Code Tutor' },
            { to: '/dashboard/student/flashcards',   icon: <Layers size={16} />,          label: 'Study Flashcards', isNew: true },
            { to: '/dashboard/student/my-courses',   icon: <BookOpen size={16} />,        label: 'My Courses' },
            { to: '/dashboard/student/wishlist',     icon: <Heart size={16} />,           label: 'My Wishlist' },
            { to: '/dashboard/student/notes',        icon: <FileText size={16} />,        label: 'Study Notes' },
            { to: '/dashboard/student/calendar',     icon: <CalendarIcon size={16} />,    label: 'Study Calendar' },
            { to: '/dashboard/student/certificates', icon: <Award size={16} />,           label: 'Certificates' },
            { to: '/dashboard/student/scores',       icon: <FileText size={16} />,        label: 'Quiz Scores' },
        ],
    },
    {
        category: 'ANALYTICS', icon: <BarChart3 size={15} />, color: '#f59e0b',
        links: [
            { to: '/dashboard/student/leaderboard',  icon: <Trophy size={16} />,      label: 'XP Leaderboard' },
            { to: '/dashboard/student/analytics',    icon: <TrendingUp size={16} />,  label: 'My Progress' },
            { to: '/dashboard/student/goals',        icon: <Target size={16} />,      label: 'Learning Goals' },
            { to: '/dashboard/student/achievements', icon: <Star size={16} />,        label: 'Achievements' },
        ],
    },
    {
        category: 'SETTINGS', icon: <Settings size={15} />, color: '#8b5cf6',
        links: [
            { to: '/dashboard/student/billing',       icon: <CreditCard size={16} />, label: 'Billing' },
            { to: '/dashboard/student/invoices',      icon: <FileText size={16} />,   label: 'Payment Receipts' },
            { to: '/dashboard/student/language',      icon: <Languages size={16} />,  label: 'Language' },
            { to: '/dashboard/student/notifications', icon: <Bell size={16} />,       label: 'Notifications' },
        ],
    },
    {
        category: 'SUPPORT', icon: <Headphones size={15} />, color: '#f43f5e',
        links: [
            { to: '/dashboard/student/mock-interview', icon: <Bot size={16} />,       label: 'AI Mock Interview', isNew: true },
            { to: '/dashboard/student/careers',        icon: <Briefcase size={16} />,   label: 'Tech Job Board' },
            { to: '/dashboard/student/community',      icon: <MessageSquare size={16} />, label: 'Discussion Forum' },
            { to: '/dashboard/student/messages',       icon: <MessageSquare size={16} />, label: 'Messages' },
            { to: '/dashboard/student/help',           icon: <HelpCircle size={16} />,  label: 'Help Center' },
            { to: '/dashboard/student/contact',        icon: <Globe size={16} />,       label: 'Contact Support' },
            { to: '/dashboard/student/recycle-bin',    icon: <Trash2 size={16} />,      label: 'Recycle Bin' },
        ],
    },
];

const INSTRUCTOR_NAV = [
    {
        category: 'TEACHING', icon: <GraduationCap size={15} />, color: '#6366f1',
        links: [
            { to: '/dashboard/instructor',              icon: <LayoutDashboard size={16} />, label: 'Overview', exact: true },
            { to: '/dashboard/instructor/classroom',     icon: <Video size={16} />,           label: 'Virtual Classroom' },
            { to: '/dashboard/instructor/office-hours',  icon: <CalendarIcon size={16} />,    label: '1-on-1 Mentorship', isNew: true },
            { to: '/dashboard/instructor/courses',      icon: <BookOpen size={16} />,        label: 'My Courses' },
            { to: '/dashboard/instructor/live',         icon: <Radio size={16} />,           label: 'Live Sessions' },
            { to: '/dashboard/instructor/create',       icon: <PlusSquare size={16} />,      label: 'Create Course' },
            { to: '/dashboard/instructor/content',      icon: <FolderOpen size={16} />,      label: 'Course Content' },
            { to: '/dashboard/instructor/resources',    icon: <FolderOpen size={16} />,      label: 'Resource Library' },
        ],
    },
    {
        category: 'ASSESSMENTS', icon: <Target size={15} />, color: '#f59e0b',
        links: [
            { to: '/dashboard/instructor/assignments',  icon: <FileText size={16} />,   label: 'Assignments' },
            { to: '/dashboard/instructor/quizzes',      icon: <HelpCircle size={16} />, label: 'Quizzes' },
            { to: '/dashboard/instructor/question-bank',icon: <HelpCircle size={16} />, label: 'Question Bank' },
            { to: '/dashboard/instructor/students',     icon: <Users size={16} />,      label: 'Students' },
        ],
    },
    {
        category: 'FINANCE', icon: <TrendingUp size={15} />, color: '#10b981',
        links: [
            { to: '/dashboard/instructor/analytics',  icon: <BarChart3 size={16} />,    label: 'Analytics' },
            { to: '/dashboard/instructor/earnings',   icon: <DollarSign size={16} />,   label: 'Earnings' },
            { to: '/dashboard/instructor/payouts',    icon: <CreditCard size={16} />,   label: 'Payouts' },
            { to: '/dashboard/instructor/coupons',    icon: <Tag size={16} />,          label: 'Coupons & Discounts' },
            { to: '/dashboard/instructor/promotions', icon: <Megaphone size={16} />,    label: 'Promotions' },
        ],
    },
    {
        category: 'COMMUNITY', icon: <Settings size={15} />, color: '#8b5cf6',
        links: [
            { to: '/dashboard/instructor/reviews',       icon: <Star size={16} />,           label: 'Reviews' },
            { to: '/dashboard/instructor/messages',      icon: <MessageSquare size={16} />,   label: 'Messages' },
            { to: '/dashboard/instructor/notifications', icon: <Bell size={16} />,            label: 'Notifications' },
            { to: '/dashboard/instructor/settings',      icon: <Settings size={16} />,        label: 'Settings' },
            { to: '/dashboard/instructor/recycle-bin',   icon: <Trash2 size={16} />,          label: 'Recycle Bin' },
        ],
    },
];

const ADMIN_NAV = [
    {
        category: 'MAIN', icon: <LayoutDashboard size={15} />, color: '#f97316',
        links: [
            { to: '/dashboard/admin',             icon: <LayoutDashboard size={16} />, label: 'Dashboard', exact: true },
            { to: '/dashboard/admin/users',       icon: <Users size={16} />,           label: 'Users' },
            { to: '/dashboard/admin/courses',     icon: <BookOpen size={16} />,        label: 'Courses' },
            { to: '/dashboard/admin/instructors', icon: <GraduationCap size={16} />,   label: 'Instructors' },
            { to: '/dashboard/admin/students',    icon: <User size={16} />,            label: 'Students' },
            { to: '/dashboard/admin/instructor-applications', icon: <Briefcase size={16} />, label: 'Instructor Apps' },
            { to: '/dashboard/admin/roles',        icon: <ShieldCheck size={16} />,     label: 'Roles & Permissions' },
            { to: '/dashboard/admin/categories',  icon: <FolderOpen size={16} />,      label: 'Categories' },
        ],
    },
    {
        category: 'BUSINESS', icon: <Briefcase size={15} />, color: '#0563f3',
        links: [
            { to: '/dashboard/admin/analytics',   icon: <BarChart3 size={16} />,      label: 'Analytics' },
            { to: '/dashboard/admin/payments',    icon: <CreditCard size={16} />,     label: 'Payments' },
            { to: '/dashboard/admin/payouts',     icon: <DollarSign size={16} />,     label: 'Payouts' },
            { to: '/dashboard/admin/coupons',     icon: <Ticket size={16} />,         label: 'System Coupons' },
            { to: '/dashboard/admin/reports',     icon: <FileText size={16} />,       label: 'Reports' },
            { to: '/dashboard/admin/reviews',     icon: <Star size={16} />,           label: 'Reviews' },
            { to: '/dashboard/admin/certificates',icon: <Award size={16} />,          label: 'Certificates' },
        ],
    },
    {
        category: 'SUPPORT', icon: <Headphones size={15} />, color: '#8b5cf6',
        links: [
            { to: '/dashboard/admin/server-health', icon: <Server size={16} />,          label: 'Server Telemetry' },
            { to: '/dashboard/admin/maintenance',   icon: <Wrench size={16} />,          label: 'System Maintenance', isNew: true },
            { to: '/dashboard/admin/broadcasts',    icon: <Megaphone size={16} />,       label: 'Broadcast System' },
            { to: '/dashboard/admin/notifications', icon: <Bell size={16} />,            label: 'Notifications' },
            { to: '/dashboard/admin/settings',      icon: <Settings size={16} />,        label: 'System Settings' },
            { to: '/dashboard/admin/logs',          icon: <Activity size={16} />,        label: 'Activity Logs' },
            { to: '/dashboard/admin/tickets',       icon: <MessageSquare size={16} />,   label: 'Support Tickets' },
            { to: '/dashboard/admin/backup',        icon: <Database size={16} />,        label: 'System Backup' },
            { to: '/dashboard/admin/recycle-bin',   icon: <Trash2 size={16} />,          label: 'Recycle Bin' },
        ],
    },
];

/* ──────────────── NavCategory Component ──────────────── */
function NavCategory({ cat, isExpanded, onToggle, searchQuery, collapsed }) {
    const location = useLocation();

    const filteredLinks = useMemo(() => {
        if (!searchQuery) return cat.links;
        return cat.links.filter(l =>
            l.label.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [cat.links, searchQuery]);

    if (searchQuery && filteredLinks.length === 0) return null;

    const isAnyActive = cat.links.some(l =>
        location.pathname === l.to || location.pathname.startsWith(l.to + '/')
    );
    const forceOpen = searchQuery ? true : isExpanded;

    // In collapsed mode, render icon-only category items
    if (collapsed) {
        return (
            <div className="sb-category" style={{ marginBottom: 2 }}>
                <div
                    className="sb-cat-header no-gradient"
                    style={{ '--cat-color': cat.color, padding: '8px 0', justifyContent: 'center' }}
                >
                    <span className="sb-cat-icon" style={{ color: cat.color, width: 36, height: 36, borderRadius: 10, background: isAnyActive ? `${cat.color}18` : 'rgba(255,255,255,0.03)' }}>
                        {cat.icon}
                    </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
                    {cat.links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={!!link.exact}
                            data-label={link.label}
                            className={({ isActive }) =>
                                `sb-nav-item transition-all duration-200 ${isActive ? 'sb-nav-item--active' : ''}`
                            }
                            style={{ '--item-color': cat.color, width: 42, height: 42, padding: 0 }}
                            title={link.label}
                        >
                            <span className="sb-nav-icon" style={{ margin: 0 }}>{link.icon}</span>
                            <span className="sb-nav-indicator" />
                        </NavLink>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className={`sb-category ${forceOpen ? 'sb-cat--open' : ''}`}>
            <button
                className={`sb-cat-header no-gradient ${isAnyActive && !forceOpen ? 'sb-cat-header--has-active' : ''}`}
                onClick={onToggle}
                style={{ '--cat-color': cat.color }}
            >
                <span className="sb-cat-left">
                    <span className="sb-cat-icon" style={{ color: cat.color }}>
                        {cat.icon}
                    </span>
                    <span className="sb-cat-label">{cat.category}</span>
                    {isAnyActive && !forceOpen && (
                        <span className="sb-cat-active-dot" style={{ background: cat.color, boxShadow: `0 0 6px ${cat.color}` }} />
                    )}
                </span>
                <ChevronDown size={13} className="sb-cat-chevron" />
            </button>

            <div className="sb-cat-links">
                {filteredLinks.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={!!link.exact}
                        className={({ isActive }) =>
                            `sb-nav-item transition-all duration-200 ${isActive ? 'sb-nav-item--active' : ''}`
                        }
                        style={{ '--item-color': cat.color }}
                    >
                        <span className="sb-nav-icon">{link.icon}</span>
                        <span className="sb-nav-label">{link.label}</span>
                        {link.isNew && <span className="sb-nav-new-badge">NEW</span>}
                        <span className="sb-nav-indicator" />
                    </NavLink>
                ))}
            </div>
        </div>
    );
}

/* ──────────────── Main Sidebar ──────────────── */
const Sidebar = ({ collapsed, onToggleCollapse, mobileOpen }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState('');
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const navRef = useRef(null);

    useLayoutEffect(() => {
        if (navRef.current) {
            navRef.current.scrollTop = sidebarScrollPos;
        }
    }, []);

    const handleScroll = (e) => {
        sidebarScrollPos = e.target.scrollTop;
    };

    const navConfig = useMemo(() => {
        if (location.pathname.startsWith('/dashboard/admin')) return ADMIN_NAV;
        if (location.pathname.startsWith('/dashboard/instructor')) return INSTRUCTOR_NAV;
        if (user?.role === 'admin') return ADMIN_NAV;
        if (user?.role === 'instructor') return INSTRUCTOR_NAV;
        return STUDENT_NAV;
    }, [location.pathname, user?.role]);

    const getDefaultExpanded = () => {
        const result = {};
        navConfig.forEach((cat, idx) => {
            result[idx] = cat.links.some(l =>
                location.pathname === l.to || location.pathname.startsWith(l.to + '/')
            );
        });
        if (!Object.values(result).some(Boolean)) result[0] = true;
        return result;
    };

    const [expanded, setExpanded] = useState(getDefaultExpanded);
    const toggle = (idx) => setExpanded(prev => ({ ...prev, [idx]: !prev[idx] }));

    const handleLogout = () => { logout(); navigate('/login'); };

    const initials = user?.fullName
        ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    const roleLabel = { admin: 'Admin Portal', instructor: 'Instructor Portal', student: 'Student Portal' };
    const roleColors = { admin: '#f97316', instructor: '#6366f1', student: '#0563f3' };

    const currentRole = useMemo(() => {
        if (location.pathname.startsWith('/dashboard/admin')) return 'admin';
        if (location.pathname.startsWith('/dashboard/instructor')) return 'instructor';
        if (location.pathname.startsWith('/dashboard/student')) return 'student';
        return user?.role || 'student';
    }, [location.pathname, user?.role]);

    const accentColor = roleColors[currentRole];

    return (
        <>
        <aside className={`sidebar ${collapsed ? 'sb-collapsed' : ''} ${mobileOpen ? 'sb-mobile-open' : ''}`}>

            {/* ── Collapse Toggle Button ── */}
            <button
                className="sb-collapse-btn no-gradient"
                onClick={onToggleCollapse}
                title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                style={{ boxShadow: 'none' }}
            >
                <ChevronLeft size={14} />
            </button>

            {/* ── Logo ── */}
            <div className="sb-logo">
                <div className="sb-logo-anim-wrap">
                    <img src="/src/assets/digital-image.png" alt="Logo" className="sb-logo-crazy-img" />
                    <div className="sb-logo-glow" style={{ background: accentColor }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, marginTop: 2 }}>
                    <span className="sb-logo-text">FullStack Academy</span>
                    <span className="sb-role-pill" style={{ background: `rgba(${accentColor === '#f97316' ? '249,115,22' : accentColor === '#6366f1' ? '99,102,241' : '5,99,243'},0.15)`, color: accentColor }}>
                        {roleLabel[currentRole]}
                    </span>
                </div>
            </div>

            {/* ── Search ── */}
            {!collapsed && (
                <div className="sb-search">
                    <Search size={14} className="sb-search-icon" />
                    <input
                        type="text"
                        placeholder="Search menu..."
                        className="sb-search-input"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button
                            className="no-gradient"
                            onClick={() => setSearchQuery('')}
                            style={{
                                position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                                background: 'transparent', border: 'none', padding: 2,
                                color: 'rgba(255,255,255,0.3)', cursor: 'pointer',
                                width: 20, height: 20, borderRadius: '50%', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                                boxShadow: 'none'
                            }}
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>
            )}

            {/* ── Navigation wrapped in fade-mask container ── */}
            <div className="sb-nav-fade-mask">
                <nav className="sb-nav" ref={navRef} onScroll={handleScroll}>
                    {navConfig.map((cat, idx) => (
                        <NavCategory
                            key={idx}
                            cat={cat}
                            isExpanded={!!expanded[idx]}
                            onToggle={() => toggle(idx)}
                            searchQuery={searchQuery}
                            collapsed={collapsed}
                        />
                    ))}
                    {!collapsed && searchQuery && navConfig.every(cat =>
                        !cat.links.some(l => l.label.toLowerCase().includes(searchQuery.toLowerCase()))
                    ) && (
                        <div style={{ padding: '30px 12px', textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.8rem' }}>
                            No results for "{searchQuery}"
                        </div>
                    )}
                </nav>
            </div>

            {/* ── User + Logout ── */}
            <div className="sb-footer">
                <div className="sb-user-card">
                    <div className="sb-user-avatar" style={{ '--avatar-color': accentColor }}>
                        {user?.avatar
                            ? <img src={user.avatar} alt={user?.fullName || 'User'} />
                            : <span>{initials}</span>
                        }
                        <span className="sb-user-online" />
                    </div>
                    {!collapsed && (
                        <>
                            <div className="sb-user-info">
                                <span className="sb-user-name" title={user?.fullName}>{user?.fullName || 'User'}</span>
                                <span className="sb-user-role" style={{ color: accentColor, textTransform: 'capitalize' }}>{user?.role || 'Student'}</span>
                            </div>
                            <button
                                className="sb-logout-btn no-gradient"
                                onClick={() => setShowLogoutConfirm(true)}
                                title="Sign Out"
                                data-tooltip="Sign Out"
                            >
                                <LogOut size={15} />
                            </button>
                        </>
                    )}
                </div>

                {/* ── Version Tag ── */}
                <div className="sb-version-tag">
                    <Circle size={5} fill="currentColor" />
                    <span>v2.1.0 · 2026</span>
                    <Circle size={5} fill="currentColor" />
                </div>
            </div>
        </aside>

        {/* ═══════════ LOGOUT CONFIRMATION MODAL ═══════════ */}
        <LogoutModal
            isOpen={showLogoutConfirm}
            onClose={() => setShowLogoutConfirm(false)}
            onConfirm={handleLogout}
            user={user}
        />
        </>
    );
};

export default Sidebar;
