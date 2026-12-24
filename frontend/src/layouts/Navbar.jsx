import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Sun, Moon, LogOut, Settings, User,
    LayoutDashboard, Bell, X,
    Shield, Globe, Zap, ChevronRight, ChevronDown,
    TrendingUp, Code, Cpu, Lock, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import logoImg from '../assets/digital-image.png';
import './Navbar.css';

/* ── Nav link definitions ─────────────────────── */
const NAV_LINKS = [
    { key: 'home', path: '/', label: 'Home' },
    { key: 'courses', path: '/courses', label: 'Courses', hasMega: true },
    { key: 'learning-paths', path: '/learning-paths', label: 'Learning Paths' },
    { key: 'instructors', path: '/instructors', label: 'Instructors' },
    { key: 'pricing', path: '/pricing', label: 'Pricing' },
    { key: 'blog', path: '/blog', label: 'Blog' },
    { key: 'contact', path: '/contact', label: 'Contact' },
];

const MEGA_ITEMS = [
    { icon: Code, color: '#0563f3', label: 'Web Development', path: '/courses?dep=web', desc: 'HTML, CSS, React, Node.js' },
    { icon: Shield, color: '#22c55e', label: 'Cybersecurity', path: '/courses?dep=security', desc: 'Ethical Hacking, CTF, Crypto' },
    { icon: Cpu, color: '#a855f7', label: 'Data & AI', path: '/courses?dep=ai', desc: 'ML, Deep Learning, NLP' },
    { icon: Globe, color: '#06b6d4', label: 'Networking', path: '/courses?dep=net', desc: 'Protocols, Routing, Cloud' },
    { icon: TrendingUp, color: '#f97316', label: 'Programming', path: '/courses?dep=prog', desc: 'Python, JS, Java, C++' },
    { icon: Lock, color: '#ec4899', label: 'Database Systems', path: '/courses?dep=db', desc: 'SQL, NoSQL, Optimisation' },
];

/* ── Dropdown item helper ─────────────────────── */
const DDItem = ({ icon: Icon, iconClass, label, hint, badge, onClick, to, danger }) => {
    const Tag = to ? Link : 'button';
    const props = to ? { to } : { onClick };
    return (
        <Tag
            {...props}
            className={`dd-item${danger ? ' dd-item--logout' : ''}`}
            onClick={() => { if (onClick) onClick(); }}
        >
            <span className={`dd-item-icon ${iconClass || ''}`}>
                <Icon size={14} />
            </span>
            <span className="dd-item-label">{label}</span>
            {hint && <span className="dd-logout-hint">{hint}</span>}
            {badge != null && <span className="dd-notif-badge">{badge}</span>}
        </Tag>
    );
};

/* ── Cinematic entrance — fires once per browser session ── */
const INTRO_KEY = 'nb_intro_done';

const Navbar = ({ user, onLogout }) => {
    const [introPlayed, setIntroPlayed] = useState(
        () => sessionStorage.getItem(INTRO_KEY) === '1'
    );
    const [scrolled, setScrolled] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isMegaOpen, setIsMegaOpen] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [showBeam, setShowBeam] = useState(false);

    const dropdownRef = useRef(null);
    const megaRef = useRef(null);
    const navbarRef = useRef(null);
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const prefersReduced = useReducedMotion();

    /* ── First-load intro ───────────────────── */
    useEffect(() => {
        if (!introPlayed) {
            const introTimer = setTimeout(() => {
                sessionStorage.setItem(INTRO_KEY, '1');
                setIntroPlayed(true);
            }, 200);
            // Trigger beam flash
            const beamOn  = setTimeout(() => setShowBeam(true),  1400);
            const beamOff = setTimeout(() => setShowBeam(false), 2200);
            return () => { clearTimeout(introTimer); clearTimeout(beamOn); clearTimeout(beamOff); };
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* ── Theme ───────────────────────────────── */
    useEffect(() => {
        document.documentElement.classList.toggle('light-theme', theme === 'light');
        localStorage.setItem('theme', theme);
    }, [theme]);

    /* ── Scroll ──────────────────────── */
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    /* ── Mouse glow on navbar ────────────────── */
    useEffect(() => {
        const onMove = (e) => {
            if (!navbarRef.current) return;
            const r = navbarRef.current.getBoundingClientRect();
            setMousePos({ x: e.clientX - r.left, y: e.clientY - r.top });
        };
        window.addEventListener('mousemove', onMove);
        return () => window.removeEventListener('mousemove', onMove);
    }, []);

    /* ── Outside clicks ──────────────────────── */
    useEffect(() => {
        const onClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target))
                setIsDropdownOpen(false);
            if (megaRef.current && !megaRef.current.contains(e.target))
                setIsMegaOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, []);

    /* ── Close mobile on route change ───────── */
    useEffect(() => {
        setIsMobileOpen(false);
        setIsMegaOpen(false);
        setIsDropdownOpen(false);
    }, [location.pathname]);

    /* ── Role-aware dashboard path ───────────── */
    const dashboardPath =
        user?.role === 'admin' ? '/dashboard/admin' :
            user?.role === 'instructor' ? '/dashboard/instructor' :
                '/dashboard/student';

    /* ── Logout ──────────────────────────────── */
    const handleLogout = () => {
        setIsDropdownOpen(false);
        setIsMobileOpen(false);
        onLogout();
        navigate('/');
    };

    /* ── Role label ──────────────────────────── */
    const roleLabel =
        user?.role === 'admin' ? 'Administrator' :
            user?.role === 'instructor' ? 'Instructor' :
                'Student';

    /* ── Avatar initials ─────────────────────── */
    const initials = user?.fullName
        ? user.fullName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
        : 'U';

    /* Stagger variants for nav links */
    const navVariants = {
        hidden: {},
        visible: { transition: { staggerChildren: 0.06, delayChildren: 0.7 } },
    };
    const linkVariant = {
        hidden: { opacity: 0, y: -14 },
        visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } },
    };

    const navbarContent = (
        <>
            {/* ══ NAVBAR WRAPPER ══════════════════════════ */}
            <motion.nav
                ref={navbarRef}
                className={`nb-wrapper ${scrolled ? 'nb-scrolled' : 'nb-top'}`}
                initial={prefersReduced ? false : { y: -110, opacity: 0, scale: 0.96, rotateX: -20, filter: 'blur(15px)' }}
                animate={{ y: 0, opacity: 1, scale: 1, rotateX: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                style={{ transformOrigin: 'top center', transformPerspective: '1200px' }}
            >
                {/* Mouse glow */}
                <div
                    className="nb-mouse-glow"
                    style={{ left: mousePos.x, top: mousePos.y }}
                />

                {/* ── INNER CONTAINER ──────────────────── */}
                <div className={`nb-inner ${scrolled ? 'nb-inner-scrolled' : ''}`}>

                    {/* ── LEFT: Logo ───────────────────── */}
                    <Link to="/" className="nb-logo-wrap">
                        <div className="nb-logo-ring">
                            <img
                                src={logoImg}
                                alt="Fullstack Academy Logo"
                                className="nb-logo-img"
                            />
                        </div>
                        <div className="nb-logo-text">
                            <span className="nb-logo-brand">Fullstack</span>
                            <span className="nb-logo-sub">Academy</span>
                        </div>
                    </Link>

                    {/* ── CENTER: Nav links ─────────────── */}
                    <motion.div
                        className="nb-links"
                        variants={navVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {NAV_LINKS.map((link) => {
                            const isActive = location.pathname === link.path ||
                                (link.path !== '/' && location.pathname.startsWith(link.path));

                            if (link.hasMega) {
                                return (
                                    <motion.div key={link.key} className="nb-mega-wrap" ref={megaRef} variants={linkVariant}>
                                        <button
                                            className={`nb-link ${isActive ? 'nb-link-active' : ''} ${isMegaOpen ? 'nb-link-mega-open' : ''}`}
                                            onClick={() => setIsMegaOpen(p => !p)}
                                            data-no-gradient
                                        >
                                            {link.label}
                                            <ChevronDown
                                                size={13}
                                                className={`nb-chevron ${isMegaOpen ? 'nb-chevron-open' : ''}`}
                                            />
                                            {isActive && (
                                                <motion.span
                                                    layoutId="nb-underline"
                                                    className="nb-active-line"
                                                />
                                            )}
                                        </button>

                                        {/* Mega dropdown */}
                                        <AnimatePresence>
                                            {isMegaOpen && (
                                                <motion.div
                                                    className="nb-mega-panel"
                                                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                                                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                >
                                                    <div className="nb-mega-header">
                                                        <span className="nb-mega-title">
                                                            <Zap size={14} /> Explore Departments
                                                        </span>
                                                        <Link to="/courses" className="nb-mega-all" onClick={() => setIsMegaOpen(false)}>
                                                            All Courses <ChevronRight size={12} />
                                                        </Link>
                                                    </div>
                                                    <div className="nb-mega-grid">
                                                        {MEGA_ITEMS.map(({ icon: Icon, color, label, path, desc }) => (
                                                            <Link
                                                                key={label}
                                                                to={path}
                                                                className="nb-mega-item"
                                                                onClick={() => setIsMegaOpen(false)}
                                                            >
                                                                <span className="nb-mega-icon" style={{ color, background: `${color}18`, borderColor: `${color}30` }}>
                                                                    <Icon size={17} />
                                                                </span>
                                                                <span className="nb-mega-info">
                                                                    <span className="nb-mega-label" style={{ color }}>{label}</span>
                                                                    <span className="nb-mega-desc">{desc}</span>
                                                                </span>
                                                                <ChevronRight size={13} className="nb-mega-arrow" />
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            }

                            return (
                                <motion.div key={link.key} variants={linkVariant}>
                                    <Link
                                        to={link.path}
                                        className={`nb-link ${isActive ? 'nb-link-active' : ''}`}
                                    >
                                        {link.label}
                                        {isActive && (
                                            <motion.span
                                                layoutId="nb-underline"
                                                className="nb-active-line"
                                            />
                                        )}
                                    </Link>
                                </motion.div>
                            );
                        })}

                        {/* Learnings — only when logged in */}
                        {user && (
                            <motion.div variants={linkVariant}>
                                <Link
                                    to={dashboardPath}
                                    className={`nb-link ${location.pathname.startsWith('/dashboard') ? 'nb-link-active' : ''}`}
                                >
                                    Learnings
                                    {location.pathname.startsWith('/dashboard') && (
                                        <motion.span layoutId="nb-underline" className="nb-active-line" />
                                    )}
                                </Link>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* ── RIGHT: Actions ────────────────── */}
                    <div className="nb-actions">

                        {/* Crazy Theme Toggle */}
                        <button
                            className={`nb-theme-crazy ${theme === 'light' ? 'nb-theme-crazy--light' : ''}`}
                            onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                            data-no-gradient
                        >
                            <div className="nb-tc-bg"></div>
                            <span className="nb-tc-track">
                                <motion.span
                                    className="nb-tc-orb"
                                    animate={{ x: theme === 'light' ? 38 : 0, rotate: theme === 'light' ? 180 : 0 }}
                                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                                >
                                    {theme === 'dark' ? (
                                        <Moon size={13} style={{ color: '#fff', filter: 'drop-shadow(0 0 4px #a855f7)' }} />
                                    ) : (
                                        <Sun size={13} style={{ color: '#fff', filter: 'drop-shadow(0 0 4px #fef08a)' }} />
                                    )}
                                    <div className="nb-tc-ring ring-1"></div>
                                    <div className="nb-tc-ring ring-2"></div>
                                </motion.span>
                            </span>
                            <span className="nb-tc-icon nb-tc-moon"><Moon size={14} /></span>
                            <span className="nb-tc-icon nb-tc-sun"><Sun size={14} /></span>
                        </button>

                        {/* Auth: profile or get-started */}
                        {user ? (
                            <div className="nb-profile-wrap" ref={dropdownRef}>
                                <button
                                    className={`nb-profile-trigger ${isDropdownOpen ? 'nb-profile-open' : ''}`}
                                    onClick={() => setIsDropdownOpen(p => !p)}
                                    data-no-gradient
                                    title={user.fullName}
                                >
                                    {/* Spinning glow ring — visible on hover/open */}
                                    <span className="nb-avatar-ring" />
                                    {/* Avatar circle with initials or photo */}
                                    <div className="nb-avatar">
                                        {user.avatar
                                            ? <img src={user.avatar} alt={initials} />
                                            : <span>{initials}</span>
                                        }
                                        <span className="nb-avatar-online" />
                                    </div>
                                </button>

                                {/* Profile Dropdown */}
                                <AnimatePresence>
                                    {isDropdownOpen && (
                                        <motion.div
                                            className="nb-dropdown"
                                            initial={{ opacity: 0, y: 14, scale: 0.94 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.94 }}
                                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                        >
                                            {/* ══ HEADER — name, email, role ══ */}
                                            <div className="nb-dd-header">
                                                <div className="nb-dd-avatar-wrap">
                                                    <div className="nb-dd-avatar">
                                                        {user.avatar
                                                            ? <img src={user.avatar} alt={initials} />
                                                            : <span>{initials}</span>
                                                        }
                                                        <span className="nb-dd-avatar-glow" />
                                                    </div>
                                                    <span className="nb-dd-online" />
                                                </div>
                                                <div className="nb-dd-user-info">
                                                    <p className="nb-dd-name">{user.fullName}</p>
                                                    <p className="nb-dd-email">{user.email}</p>
                                                    <span className="nb-dd-role-badge">
                                                        <span className="nb-dd-role-dot" />
                                                        {roleLabel}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* ══ ESSENTIAL LINKS ══ */}
                                            <div className="nb-dd-body">
                                                <DDItem
                                                    icon={LayoutDashboard}
                                                    iconClass="ddi-blue"
                                                    label="Dashboard"
                                                    to={dashboardPath}
                                                    onClick={() => setIsDropdownOpen(false)}
                                                />
                                                <DDItem
                                                    icon={User}
                                                    iconClass="ddi-purple"
                                                    label="My Profile"
                                                    to={
                                                        user.role === 'student' ? '/dashboard/student/profile'
                                                            : user.role === 'instructor' ? '/dashboard/instructor/settings'
                                                                : '/dashboard/admin'
                                                    }
                                                    onClick={() => setIsDropdownOpen(false)}
                                                />
                                                <DDItem
                                                    icon={Settings}
                                                    iconClass="ddi-slate"
                                                    label="Settings"
                                                    to={
                                                        user.role === 'student' ? '/dashboard/student/settings'
                                                            : user.role === 'instructor' ? '/dashboard/instructor/settings'
                                                                : '/dashboard/admin/settings'
                                                    }
                                                    onClick={() => setIsDropdownOpen(false)}
                                                />
                                                <DDItem
                                                    icon={Bell}
                                                    iconClass="ddi-orange"
                                                    label="Notifications"
                                                    to={`/dashboard/${user.role || 'student'}/notifications`}
                                                    onClick={() => setIsDropdownOpen(false)}
                                                />
                                            </div>

                                            <div className="nb-dd-divider" />

                                            {/* ══ LOGOUT ══ */}
                                            <div className="nb-dd-footer">
                                                <DDItem
                                                    icon={LogOut}
                                                    label="Sign Out"
                                                    hint="See you soon"
                                                    danger
                                                    onClick={handleLogout}
                                                />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="nb-auth-group">
                                <Link to="/login" className="nb-login-btn">
                                    Log In
                                </Link>
                                <Link to="/signup" className="nb-signup-btn">
                                    <span className="nb-signup-shine" />
                                    Get Started
                                    <Zap size={14} />
                                </Link>
                            </div>
                        )}

                        {/* Mobile hamburger */}
                        <button
                            className="nb-hamburger"
                            onClick={() => setIsMobileOpen(p => !p)}
                            data-no-gradient
                            aria-label="Toggle menu"
                        >
                            <motion.span
                                className="nb-ham-line"
                                animate={isMobileOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                                transition={{ duration: 0.22 }}
                            />
                            <motion.span
                                className="nb-ham-line"
                                animate={isMobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                                transition={{ duration: 0.18 }}
                            />
                            <motion.span
                                className="nb-ham-line"
                                animate={isMobileOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                                transition={{ duration: 0.22 }}
                            />
                        </button>
                    </div>
                </div>
                {/* Beam flash on intro */}
                <AnimatePresence>
                    {showBeam && (
                        <motion.div
                            className="nb-intro-beam"
                            initial={{ scaleX: 0, opacity: 1 }}
                            animate={{ scaleX: 1, opacity: [1, 1, 0] }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        />
                    )}
                </AnimatePresence>
            </motion.nav>

            {/* ══ MOBILE DRAWER ═══════════════════════════ */}
            <AnimatePresence>
                {isMobileOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            className="nb-mobile-backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileOpen(false)}
                        />

                        {/* Drawer */}
                        <motion.div
                            className="nb-mobile-drawer"
                            initial={{ x: '100%', opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '100%', opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                        >
                            {/* Drawer header */}
                            <div className="nb-mob-header">
                                <Link to="/" className="nb-mob-logo" onClick={() => setIsMobileOpen(false)}>
                                    <img src={logoImg} alt="Fullstack Academy Logo" className="nb-mob-logo-img" />
                                    <span className="nb-mob-brand">Fullstack Academy</span>
                                </Link>
                                <button
                                    className="nb-mob-close"
                                    onClick={() => setIsMobileOpen(false)}
                                    data-no-gradient
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Links */}
                            <nav className="nb-mob-nav">
                                {NAV_LINKS.map(({ key, path, label }) => (
                                    <Link
                                        key={key}
                                        to={path}
                                        className={`nb-mob-link ${location.pathname === path || (path !== '/' && location.pathname.startsWith(path)) ? 'nb-mob-link-active' : ''}`}
                                        onClick={() => setIsMobileOpen(false)}
                                    >
                                        {label}
                                        <ChevronRight size={15} className="nb-mob-arrow" />
                                    </Link>
                                ))}
                                {user && (
                                    <Link
                                        to={dashboardPath}
                                        className={`nb-mob-link ${location.pathname.startsWith('/dashboard') ? 'nb-mob-link-active' : ''}`}
                                        onClick={() => setIsMobileOpen(false)}
                                    >
                                        Dashboard
                                        <ChevronRight size={15} className="nb-mob-arrow" />
                                    </Link>
                                )}
                            </nav>

                            {/* Footer */}
                            <div className="nb-mob-footer">
                                {user ? (
                                    <>
                                        <div className="nb-mob-user">
                                            <div className="nb-mob-avatar">
                                                {user.avatar ? <img src={user.avatar} alt={initials} /> : <span>{initials}</span>}
                                            </div>
                                            <div>
                                                <p className="nb-mob-user-name">{user.fullName}</p>
                                                <p className="nb-mob-user-role">{roleLabel}</p>
                                            </div>
                                        </div>
                                        <button className="nb-mob-logout" onClick={handleLogout} data-no-gradient>
                                            <LogOut size={15} /> Sign Out
                                        </button>
                                    </>
                                ) : (
                                    <div className="nb-mob-auth">
                                        <Link to="/login" className="nb-mob-login" onClick={() => setIsMobileOpen(false)}>Log In</Link>
                                        <Link to="/signup" className="nb-mob-signup" onClick={() => setIsMobileOpen(false)}>
                                            Get Started <Zap size={14} />
                                        </Link>
                                    </div>
                                )}

                                {/* Theme toggle */}
                                <div className="nb-mob-theme">
                                    <button
                                        className={`nb-mob-theme-btn ${theme === 'dark' ? 'active' : ''}`}
                                        onClick={() => setTheme('dark')}
                                        data-no-gradient
                                    >
                                        <Moon size={14} /> Dark
                                    </button>
                                    <button
                                        className={`nb-mob-theme-btn ${theme === 'light' ? 'active' : ''}`}
                                        onClick={() => setTheme('light')}
                                        data-no-gradient
                                    >
                                        <Sun size={14} /> Light
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );

    return navbarContent;
};

export default Navbar;
