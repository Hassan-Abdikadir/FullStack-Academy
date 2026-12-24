import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGithub, FaLinkedin, FaTwitter, FaYoutube, FaDiscord } from 'react-icons/fa';
import {
    Mail, ArrowRight, Zap, Shield, Award, BookOpen,
    Users, Star, Heart, Globe, Code, CheckCircle,
    GraduationCap, TrendingUp, Cpu
} from 'lucide-react';
import './Footer.css';
import ValidatedInput from '../components/common/ValidatedInput';
import CompanyModal from '../components/common/CompanyModal';

const Footer = () => {
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [activeModal, setActiveModal] = useState(null);

    const MODAL_ITEMS = ['About Us', 'Careers', 'Help Center', 'Community', 'Privacy Policy', 'Terms of Use', 'Cookie Policy'];

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!email) return;
        setSubscribed(true);
        setEmail('');
    };

    const year = new Date().getFullYear();

    const socials = [
        { icon: <FaGithub />, href: '#', label: 'GitHub',  color: '#e2e8f0' },
        { icon: <FaLinkedin />, href: '#', label: 'LinkedIn', color: '#38bdf8' },
        { icon: <FaTwitter />, href: '#', label: 'Twitter',  color: '#60a5fa' },
        { icon: <FaYoutube />, href: '#', label: 'YouTube',  color: '#f43f5e' },
        { icon: <FaDiscord />, href: '#', label: 'Discord',  color: '#818cf8' },
    ];

    const stats = [
        { icon: <Users size={14} />,        value: '15K+',  label: 'Students'     },
        { icon: <BookOpen size={14} />,     value: '120+',  label: 'Courses'      },
        { icon: <Award size={14} />,        value: '8.5K+', label: 'Certificates' },
        { icon: <Star size={14} />,         value: '4.9★',  label: 'Rating'       },
        { icon: <Code size={14} />,         value: '45+',   label: 'Instructors'  },
        { icon: <Globe size={14} />,        value: '50+',   label: 'Countries'    },
    ];

    return (
        <>
            <footer className="pf-root">
            {/* Decorative background */}
            <div className="pf-bg">
                <div className="pf-glow-1" />
                <div className="pf-glow-2" />
                <div className="pf-grid" />
                <div className="pf-top-beam" />
            </div>

            <div className="pf-container">

                {/* ── STATS BAR ─────────────────────────────────── */}
                <div className="pf-stats-bar">
                    {stats.map(({ icon, value, label }) => (
                        <div key={label} className="pf-stat-item">
                            <span className="pf-stat-icon">{icon}</span>
                            <span className="pf-stat-val">{value}</span>
                            <span className="pf-stat-lbl">{label}</span>
                        </div>
                    ))}
                </div>

                {/* ── MAIN GRID ─────────────────────────────────── */}
                <div className="pf-main-grid">

                    {/* Brand Column */}
                    <div className="pf-brand-col">
                        <Link to="/" className="pf-logo">
                            <div className="pf-logo-ring">
                                <img src="/src/assets/digital-image.png" alt="Logo" className="pf-logo-img" />
                            </div>
                            <div className="pf-logo-text">
                                <span className="pf-logo-name">FullStack</span>
                                <span className="pf-logo-sub">Academy</span>
                            </div>
                        </Link>

                        <p className="pf-brand-desc">
                            The most advanced digital learning platform for tech professionals.
                            Master programming, cybersecurity, AI, and cloud through structured,
                            hands-on courses taught by industry experts.
                        </p>

                        {/* Trust badges */}
                        <div className="pf-trust-row">
                            <div className="pf-trust-badge"><Shield size={11} /> SSL Secured</div>
                            <div className="pf-trust-badge"><Award size={11} /> Certified</div>
                            <div className="pf-trust-badge"><CheckCircle size={11} /> Verified</div>
                        </div>

                        {/* Social links */}
                        <div className="pf-socials">
                            {socials.map(({ icon, href, label, color }) => (
                                <motion.a
                                    key={label}
                                    href={href}
                                    className="pf-social"
                                    title={label}
                                    style={{ '--sc': color }}
                                    whileHover={{ y: -4, scale: 1.12 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    {icon}
                                </motion.a>
                            ))}
                        </div>
                    </div>

                    {/* Platform Links */}
                    <div className="pf-link-col">
                        <h5 className="pf-col-title">
                            <Zap size={13} /> Platform
                        </h5>
                        <ul className="pf-links">
                            {[
                                { label: 'Home',            to: '/' },
                                { label: 'Courses',         to: '/courses' },
                                { label: 'Learning Paths',  to: '/learning-paths' },
                                { label: 'Instructors',     to: '/instructors' },
                                { label: 'Pricing',         to: '/pricing' },
                                { label: 'Blog',            to: '/blog' },
                                { label: 'Contact',         to: '/contact' },
                            ].map(({ label, to }) => (
                                <li key={label}>
                                    <Link to={to} className="pf-link">
                                        <ArrowRight size={11} className="pf-link-arrow" />
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Learning Links */}
                    <div className="pf-link-col">
                        <h5 className="pf-col-title">
                            <BookOpen size={13} /> Learning
                        </h5>
                        <ul className="pf-links">
                            {[
                                { label: 'Web Development',   to: '/courses?dep=web' },
                                { label: 'Cybersecurity',     to: '/courses?dep=security' },
                                { label: 'Data & AI',         to: '/courses?dep=ai' },
                                { label: 'Cloud & DevOps',    to: '/courses?dep=cloud' },
                                { label: 'Backend APIs',      to: '/courses?dep=backend' },
                                { label: 'Mobile Dev',        to: '/courses?dep=mobile' },
                                { label: 'Database Systems',  to: '/courses?dep=db' },
                            ].map(({ label, to }) => (
                                <li key={label}>
                                    <Link to={to} className="pf-link">
                                        <ArrowRight size={11} className="pf-link-arrow" />
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company Links */}
                    <div className="pf-link-col">
                        <h5 className="pf-col-title">
                            <Globe size={13} /> Company
                        </h5>
                        <ul className="pf-links">
                            {MODAL_ITEMS.map((label) => (
                                <li key={label}>
                                    <motion.button
                                        className="pf-link pf-link-btn"
                                        onClick={() => setActiveModal(label)}
                                        whileHover={{ x: 3 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    >
                                        <ArrowRight size={11} className="pf-link-arrow" />
                                        {label}
                                    </motion.button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter + Stack */}
                    <div className="pf-nl-col">
                        <h5 className="pf-col-title">
                            <Mail size={13} /> Stay Updated
                        </h5>
                        <p className="pf-nl-desc">
                            Weekly tech tutorials, platform updates, and exclusive learning resources delivered to your inbox.
                        </p>

                        {!subscribed ? (
                            <form className="pf-nl-form" onSubmit={handleSubscribe}>
                                <ValidatedInput
                                    type="email"
                                    placeholder="your@email.com"
                                    className="pf-nl-input"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    validationType="email"
                                />
                                <button type="submit" className="pf-nl-btn" data-no-gradient>
                                    <ArrowRight size={16} />
                                </button>
                            </form>
                        ) : (
                            <div className="pf-nl-success">
                                <CheckCircle size={15} /> Subscribed successfully!
                            </div>
                        )}

                        <p className="pf-nl-note">🔒 50,000+ developers. No spam.</p>

                        {/* Tech stack tags */}
                        <div className="pf-stack">
                            {['React 19', 'Node.js', 'Python', 'AWS', 'Docker', 'MongoDB'].map(t => (
                                <span key={t} className="pf-stack-tag">{t}</span>
                            ))}
                        </div>

                        {/* Feature highlights */}
                        <div className="pf-features-mini">
                            {[
                                { icon: <GraduationCap size={12} />, text: 'Verified Certificates' },
                                { icon: <TrendingUp size={12} />,    text: 'Progress Tracking' },
                                { icon: <Cpu size={12} />,           text: 'AI-Powered Learning' },
                            ].map(({ icon, text }) => (
                                <div key={text} className="pf-feat-mini">
                                    {icon} {text}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── BOTTOM BAR ────────────────────────────────── */}
                <div className="pf-bottom">
                    <div className="pf-bottom-left">
                        <span>© {year} <strong style={{ color: '#60a5fa' }}>FullStack Academy</strong>. All rights reserved.</span>
                        <span className="pf-sep">·</span>
                        <span className="pf-made-with" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            Designed &amp; Developed by{' '}
                            <strong style={{
                                background: 'linear-gradient(135deg, #a78bfa 0%, #38bdf8 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                fontWeight: 900
                            }}>
                                Hassan Abdikadir
                            </strong>
                            <span style={{
                                fontSize: '0.68rem',
                                color: '#a78bfa',
                                background: 'rgba(167, 139, 250, 0.12)',
                                border: '1px solid rgba(167, 139, 250, 0.25)',
                                padding: '1px 7px',
                                borderRadius: '99px',
                                fontWeight: 800
                            }}>
                                Lead Developer
                            </span>
                        </span>
                        <span className="pf-sep">·</span>
                        <span>Hargeisa, Somaliland</span>
                    </div>
                    <div className="pf-bottom-right">
                        <div className="pf-status">
                            <span className="pf-status-dot" />
                            All systems operational
                        </div>
                        <span className="pf-version">v2.1.0</span>
                    </div>
                </div>
            </div>
        </footer>

        {/* Company Modal Portal */}
        <AnimatePresence>
            {activeModal && (
                <CompanyModal
                    type={activeModal}
                    onClose={() => setActiveModal(null)}
                />
            )}
        </AnimatePresence>
        </>
    );
};

export default Footer;
