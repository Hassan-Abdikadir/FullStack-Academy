import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import {
    Code, Globe, Shield, Cpu, Network, Database,
    ArrowRight, CheckCircle, BookOpen, Award, Users, BarChart, Terminal,
    Cloud, Smartphone, ChevronDown, Mail, Star, Quote,
    ChevronLeft, ChevronRight, X, Play, Zap, Lock, TrendingUp,
    GraduationCap, Loader2
} from 'lucide-react';
import { adminAPI, coursesAPI, newsletterAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import './Home.css';
import digitalImage from '../../assets/digital-image.png';
import { PremiumParticles } from '../../components/common/PremiumParticles';
import { PlatformPreviewSection, LiveActivitySection, TechStackSection } from './WowSections';

/* ================================================================
   UTILITY COMPONENTS (Inline)
   ================================================================ */

/* ScrollReveal — Intersection Observer based */
const ScrollReveal = ({ children, delay = 0, className = '' }) => {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`scroll-reveal ${visible ? 'revealed' : ''} ${className}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
};

/* AnimatedCounter — counts up when visible */
const AnimatedCounter = ({ end, suffix = '', duration = 2000 }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const numEnd = parseInt(String(end).replace(/\D/g, ''), 10);

    useEffect(() => {
        if (!inView) return;
        let startTime = null;
        const step = (ts) => {
            if (!startTime) startTime = ts;
            const prog = Math.min((ts - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - prog, 3); // cubic ease-out
            setCount(Math.floor(eased * numEnd));
            if (prog < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [inView, numEnd, duration]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

/* ================================================================
   SECTION 1 — HERO
   ================================================================ */

/* Module-level constant — avoids stale closure & StrictMode issues */
const TERMINAL_LINES = [
    { type: 'comment', text: '# Fullstack Academy — 2026' },
    { type: 'cmd', text: '$ npm install fullstack-mastery' },
    { type: 'success', text: '✓ React 19 installed' },
    { type: 'success', text: '✓ Node.js API ready' },
    { type: 'success', text: '✓ MongoDB connected' },
    { type: 'cmd', text: '$ start learning --mode=elite' },
    { type: 'output', text: '→ Loading 120+ courses...' },
    { type: 'highlight', text: '🚀 Your journey begins now!' },
];

/* ── Premium Right-Side Visual Card ──────────────────────────── */
const HeroRightVisual = ({ mousePos }) => {
    const [terminalLines, setTerminalLines] = useState([]);
    const idxRef = useRef(0);

    useEffect(() => {
        idxRef.current = 0;
        setTerminalLines([]);
        const timer = setInterval(() => {
            if (idxRef.current < TERMINAL_LINES.length) {
                const line = TERMINAL_LINES[idxRef.current];
                idxRef.current += 1;
                setTerminalLines(prev => [...prev, line]);
            } else {
                clearInterval(timer);
            }
        }, 500);
        return () => clearInterval(timer);
    }, []);

    return (
        <div
            className="hero-right-visual"
            style={{
                transform: `perspective(1200px) rotateX(${(mousePos.y - 0.5) * -8}deg) rotateY(${(mousePos.x - 0.5) * 10}deg)`
            }}
        >
            {/* Outer glow rings */}
            <div className="hrv-ring hrv-ring-1" />
            <div className="hrv-ring hrv-ring-2" />
            <div className="hrv-ring hrv-ring-3" />

            {/* Main Terminal Card */}
            <div className="hrv-terminal-card">
                {/* Terminal Header */}
                <div className="hrv-terminal-header">
                    <div className="hrv-terminal-dots">
                        <span className="hrv-dot hrv-dot-red" />
                        <span className="hrv-dot hrv-dot-yellow" />
                        <span className="hrv-dot hrv-dot-green" />
                    </div>
                    <div className="hrv-terminal-title">
                        <Terminal size={12} />
                        <span>fullstack-academy ~ bash</span>
                    </div>
                    <div className="hrv-terminal-badge">LIVE</div>
                </div>

                {/* Terminal Body */}
                <div className="hrv-terminal-body">
                    {terminalLines.map((line, i) => (
                        <div key={i} className={`hrv-line hrv-line-${line.type}`}>
                            {line.text}
                        </div>
                    ))}
                    <div className="hrv-cursor" />
                </div>
            </div>

            {/* Floating Tech Badges — CONTAINED within right visual */}
            <div className="hrv-badge hrv-badge-1">
                <Code size={14} />
                <span>React 19</span>
            </div>
            <div className="hrv-badge hrv-badge-2">
                <Shield size={14} />
                <span>Security</span>
            </div>
            <div className="hrv-badge hrv-badge-3">
                <Database size={14} />
                <span>MongoDB</span>
            </div>
            <div className="hrv-badge hrv-badge-4">
                <Cpu size={14} />
                <span>AI/ML</span>
            </div>
            <div className="hrv-badge hrv-badge-5">
                <Globe size={14} />
                <span>Fullstack</span>
            </div>

            {/* Live Students Badge */}
            <div className="hrv-students-badge">
                <div className="hrv-avatars">
                    <div className="hrv-avatar">H</div>
                    <div className="hrv-avatar">M</div>
                    <div className="hrv-avatar">F</div>
                    <div className="hrv-avatar">+</div>
                </div>
                <div className="hrv-students-info">
                    <strong>400+ Active</strong>
                    <span>Learning Now</span>
                </div>
                <div className="hrv-live-dot" />
            </div>

            {/* Achievement Card */}
            <div className="hrv-achievement">
                <div className="hrv-achievement-icon">🏆</div>
                <div className="hrv-achievement-text">
                    <strong>8,500+</strong>
                    <span>Certificates Issued</span>
                </div>
            </div>
        </div>
    );
};

const HeroSection = () => {
    const heroRef = useRef(null);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const spotlightRef = useRef(null);

    useEffect(() => {
        const handleMove = (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;
            setMousePos({ x: clientX / innerWidth, y: clientY / innerHeight });

            if (spotlightRef.current) {
                spotlightRef.current.style.left = `${clientX}px`;
                spotlightRef.current.style.top = `${clientY}px`;
            }
        };
        window.addEventListener('mousemove', handleMove);
        return () => window.removeEventListener('mousemove', handleMove);
    }, []);

    return (
        <section ref={heroRef} className="hero-section-premium">
            {/* Background Layers */}
            <PremiumParticles particleCount={80} />
            <div className="hero-aurora-bg" />
            <div className="hero-grid-bg" />
            <div className="hero-glow-1" />
            <div className="hero-glow-2" />
            <div className="hero-glow-3" />
            <div className="hero-glow-4" />
            <div ref={spotlightRef} className="hero-spotlight" />

            {/* Floating geometric shapes — background only */}
            <div className="hero-shape hero-shape-1" />
            <div className="hero-shape hero-shape-2" />
            <div className="hero-shape hero-shape-3" />
            <div className="hero-shape hero-shape-4" />

            {/* ── FLOATING DECORATIONS (LEFT & RIGHT) ── */}
            <div className="hero-floating-elements">
                {/* 1. Top Left: Certificates Achievement Badge */}
                <motion.div
                    className="hrv-achievement float-left-1"
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.8 }}
                >
                    <div className="hrv-achievement-icon">🏆</div>
                    <div className="hrv-achievement-text">
                        <strong>8,500+</strong>
                        <span>Certificates</span>
                    </div>
                </motion.div>

                {/* 2. Top Right: Active Students Badge */}
                <motion.div
                    className="hrv-students-badge float-right-1"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8, duration: 0.8 }}
                >
                    <div className="hrv-avatars">
                        <div className="hrv-avatar">H</div>
                        <div className="hrv-avatar">M</div>
                        <div className="hrv-avatar">+</div>
                    </div>
                    <div className="hrv-students-info">
                        <strong>400+ Active</strong>
                        <span>Learning Now</span>
                    </div>
                    <div className="hrv-live-dot" />
                </motion.div>

                {/* 3. Middle Left: React 19 Badge */}
                <motion.div
                    className="hrv-badge float-left-2"
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.8 }}
                >
                    <Code size={16} /> React 19
                </motion.div>

                {/* 4. Middle Right: Security Badge */}
                <motion.div
                    className="hrv-badge float-right-2"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.0, duration: 0.8 }}
                >
                    <Shield size={16} /> Security
                </motion.div>
            </div>

            {/* ── CENTERED SINGLE-COLUMN CONTENT ── */}
            <div className="hero-center-col">

                {/* 1. Announce Badge */}
                <motion.div
                    className="hero-announce-badge"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <span className="badge-dot-live" />
                    NEXT-GEN LEARNING PLATFORM · 2026
                </motion.div>

                {/* 2. Hero Title */}
                <motion.h1
                    className="hero-title-premium"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="title-left-align-wrapper">
                        <span className="hero-title-row">
                            <span className="hero-constant-master">Master</span>{' '}
                            <span className="hero-typewriter-wrap">
                                <Typewriter
                                    words={[
                                        'Development',
                                        'Cybersecurity',
                                        'Intelligence',
                                        'Technology',
                                        'Programming',
                                        'Engineering',
                                    ]}
                                    typingSpeed={70}
                                    deletingSpeed={40}
                                    pauseDelay={2000}
                                />
                            </span>
                        </span>
                        <span className="hero-title-row bottom-row">
                            <span className="hero-constant-master">with</span>{' '}
                            <span className="hero-gradient-word">Excellence</span>
                        </span>
                    </div>
                </motion.h1>

                {/* 3. Description */}
                <motion.p
                    className="hero-desc-premium"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                    Experience a complete Fullstack Academy journey. Master modern development,
                    security, and AI through premium, hands-on learning experiences designed
                    for the next generation of tech innovators.
                </motion.p>

                {/* 4. CTA Buttons */}
                <motion.div
                    className="hero-cta-group"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                    <Link to="/learning-paths" className="hero-btn-primary">
                        Start Learning Free <ArrowRight size={18} />
                    </Link>
                    <Link to="/courses" className="hero-btn-secondary">
                        <BookOpen size={18} /> Explore Courses
                    </Link>
                </motion.div>

                {/* 5. Trust Bar */}
                <motion.div
                    className="hero-trust-bar"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="trust-item-premium">
                        <Users size={15} className="trust-icon-premium" />
                        Thousands of students
                    </div>
                    <div className="trust-divider" />
                    <div className="trust-item-premium">
                        <Code size={15} className="trust-icon-premium" />
                        Hands-on coding
                    </div>
                    <div className="trust-divider" />
                    <div className="trust-item-premium">
                        <Award size={15} className="trust-icon-premium" />
                        Verified certificates
                    </div>
                    <div className="trust-divider" />
                    <div className="trust-item-premium">
                        <Star size={15} className="trust-icon-premium" />
                        Expert instructors
                    </div>
                </motion.div>

                {/* 6. Stats Row */}
                <motion.div
                    className="hero-stats-row"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
                >
                    {[
                        { value: 15, suffix: 'K+', label: 'TOTAL STUDENTS', icon: Users, color: '#3b82f6' },
                        { value: 120, suffix: '+', label: 'PREMIUM COURSES', icon: BookOpen, color: '#a855f7' },
                        { value: 45, suffix: '+', label: 'EXPERT INSTRUCTORS', icon: Award, color: '#f59e0b' },
                        { value: 99, suffix: '%', label: 'SATISFACTION RATE', icon: Star, color: '#10b981' },
                    ].map((s) => {
                        const Icon = s.icon;
                        return (
                            <div key={s.label} className="hero-stat-card premium-waali-card group">
                                <div className="stat-card-glow" style={{ background: s.color }} />
                                <div className="stat-icon-wrap" style={{ color: s.color, background: `${s.color}15`, borderColor: `${s.color}30` }}>
                                    <Icon size={22} />
                                </div>
                                <div className="stat-content-wrap">
                                    <div className="hero-stat-value">
                                        <AnimatedCounter end={s.value} suffix={s.suffix} />
                                    </div>
                                    <div className="hero-stat-label">{s.label}</div>
                                </div>
                            </div>
                        );
                    })}
                </motion.div>

                {/* 7. Scroll Cue */}
                <motion.div
                    className="scroll-cue"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.7, delay: 1.2 }}
                >
                    <span className="scroll-cue-text">Scroll to explore</span>
                    <div className="scroll-cue-mouse">
                        <div className="scroll-cue-dot" />
                    </div>
                </motion.div>
            </div>
        </section>
    );
};


/* ================================================================
   SECTION 2 — TRUSTED BY (DUAL MARQUEE)
   ================================================================ */
const companies = [
    { name: 'Telesom', logo: '/src/assets/digital-image.png' },
    { name: 'Hormuud', logo: '/src/assets/digital-image.png' },
    { name: 'Somnet', logo: '/src/assets/digital-image.png' },
    { name: 'Dahabshiil', logo: '/src/assets/digital-image.png' },
    { name: 'IBS Bank', logo: '/src/assets/digital-image.png' },
    { name: 'Premier Bank', logo: '/src/assets/digital-image.png' },
    { name: 'Salaam Bank', logo: '/src/assets/digital-image.png' },
    { name: 'Somcable', logo: '/src/assets/digital-image.png' },
    { name: 'Golis', logo: '/src/assets/digital-image.png' },
    { name: 'Amal Express', logo: '/src/assets/digital-image.png' },
];

const MarqueeRow = ({ items, reverse = false }) => {
    const repeated = [...items, ...items, ...items];
    return (
        <div className="marquee-track" style={{ overflow: 'hidden' }}>
            <div className={reverse ? 'marquee-track-row2' : 'marquee-track-row1'}
                style={{ display: 'flex', width: 'max-content' }}>
                {repeated.map((c, i) => (
                    <div key={`${c.name}-${i}`} className="marquee-logo-card">
                        <img src={c.logo} alt={c.name} className="marquee-logo-img" />
                        <span className="marquee-logo-name">{c.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TrustedBy = () => (
    <div className="trusted-section">
        <div className="trusted-header">
            <p className="trusted-label">Trusted by students from global innovators</p>
        </div>
        <MarqueeRow items={companies} />
        <div style={{ marginTop: 14 }}>
            <MarqueeRow items={[...companies].reverse()} reverse />
        </div>
    </div>
);

/* ================================================================
   SECTION 3 — DEPARTMENTS
   ================================================================ */
const departments = [
    { color: 'c-blue', Icon: Terminal, title: 'Programming', desc: 'Master core languages and CS fundamentals with structured courses.', topics: ['JavaScript & Python', 'Java, C# & C++', 'Data Structures & Algorithms'] },
    { color: 'c-purple', Icon: Globe, title: 'Web Development', desc: 'Build modern full-stack web applications with the latest tech.', topics: ['HTML, CSS & JavaScript', 'React.js & Node.js', 'REST APIs & GraphQL'] },
    { color: 'c-green', Icon: Shield, title: 'Cybersecurity', desc: 'Learn to protect systems, networks and applications from attacks.', topics: ['Network Security', 'Ethical Hacking', 'Cryptography & CTF'] },
    { color: 'c-pink', Icon: Cpu, title: 'Data & AI', desc: 'Unlock the power of data through machine learning and AI tools.', topics: ['Data Analysis', 'Machine Learning', 'Deep Learning & NLP'] },
    { color: 'c-cyan', Icon: Network, title: 'Networking', desc: 'Understand computer networks, protocols and infrastructure design.', topics: ['Network Protocols', 'Routing & Switching', 'Cloud Architecture'] },
    { color: 'c-orange', Icon: Database, title: 'Database Systems', desc: 'Master database design, optimisation and modern data management.', topics: ['SQL & NoSQL', 'Database Design', 'Query Optimisation'] },
    { color: 'c-indigo', Icon: Cloud, title: 'Cloud Computing', desc: 'Master cloud infrastructure, deployments and serverless architectures.', topics: ['AWS & Azure & GCP', 'Docker & Kubernetes', 'CI/CD & DevOps'] },
    { color: 'c-rose', Icon: Smartphone, title: 'Mobile Development', desc: 'Build premium mobile apps for iOS and Android platforms.', topics: ['React Native & Flutter', 'Swift & Kotlin', 'App Store Deployment'] },
];

const DepartmentsSection = () => (
    <section className="home-section departments-section">
        <div className="section-container">
            <ScrollReveal>
                <div className="section-header">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        Premium Educational Ecosystem
                        <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h2 className="section-title-xl">
                        Choose Your{' '}
                        <span className="gradient-text">Tech Department</span>
                    </h2>
                    <p className="section-subtitle">
                        Master real-world programming skills through structured courses designed
                        for developers, engineers, and future tech leaders.
                    </p>
                </div>
            </ScrollReveal>

            <div className="dept-grid-premium">
                {departments.map(({ color, Icon, title, desc, topics }, i) => (
                    <ScrollReveal key={title} delay={i * 60}>
                        <Link to="/courses" className={`dept-card-premium ${color}`}>
                            <div className="dept-icon-premium" style={{ color: iconColor(color), borderColor: `${iconColor(color)}33` }}>
                                <Icon size={24} />
                            </div>
                            <h3 className="dept-card-title">{title}</h3>
                            <p className="dept-card-desc">{desc}</p>
                            <ul className="dept-topics-list">
                                {topics.map(t => <li key={t}>{t}</li>)}
                            </ul>
                            <span className="dept-explore-btn" style={{ color: iconColor(color), borderColor: `${iconColor(color)}33` }}>
                                Explore Department <ArrowRight size={14} />
                            </span>
                        </Link>
                    </ScrollReveal>
                ))}
            </div>
        </div>
    </section>
);

/* helper — colour token → hex */
function iconColor(c) {
    const map = {
        'c-blue': '#0563f3', 'c-purple': '#a855f7', 'c-green': '#22c55e',
        'c-pink': '#ec4899', 'c-cyan': '#06b6d4', 'c-orange': '#f97316',
        'c-indigo': '#6366f1', 'c-rose': '#f43f5e',
    };
    return map[c] || '#0563f3';
}

/* ================================================================
   SECTION 4 — PLATFORM FEATURES
   ================================================================ */
const features = [
    { color: '#0563f3', Icon: BookOpen, title: 'Structured Learning Paths', desc: 'Progress from beginner to advanced through carefully organised lesson sequences.' },
    { color: '#f97316', Icon: Code, title: 'Hands-on Coding Tasks', desc: 'Real coding assignments and exercises that build genuine development skills.' },
    { color: '#22c55e', Icon: BarChart, title: 'Progress Tracking', desc: 'Visual progress bars, completion percentages, and milestone celebrations.' },
    { color: '#a855f7', Icon: CheckCircle, title: 'Interactive Quizzes', desc: 'Multiple-choice and coding challenges to solidify your knowledge instantly.' },
    { color: '#06b6d4', Icon: Award, title: 'Verified Certificates', desc: 'Automatic digital certificates with unique IDs verifiable by employers.' },
    { color: '#ec4899', Icon: Users, title: 'Role-Based Dashboards', desc: 'Custom experiences for Admins, Instructors, and Students — all in one platform.' },
];

const FeaturesSection = () => (
    <section className="home-section features-section">
        <div className="section-container">
            <ScrollReveal>
                <div className="section-header">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        Advanced Platform Features
                        <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h2 className="section-title-xl">
                        Everything You Need to{' '}
                        <span className="gradient-text">Succeed</span>
                    </h2>
                    <p className="section-subtitle">
                        Purpose-built tools that keep you motivated, on track, and
                        moving toward your tech career goals.
                    </p>
                </div>
            </ScrollReveal>

            <div className="features-grid-premium">
                {features.map(({ color, Icon, title, desc }, i) => (
                    <ScrollReveal key={title} delay={i * 80}>
                        <div className="feature-card-premium">
                            <div
                                className="feature-icon-ring"
                                style={{ color, borderColor: `${color}33`, background: `${color}0f` }}
                            >
                                <Icon size={24} />
                            </div>
                            <h3 className="feature-title-premium">{title}</h3>
                            <p className="feature-desc-premium">{desc}</p>
                            <div className="feature-corner-glow" style={{ background: color }} />
                        </div>
                    </ScrollReveal>
                ))}
            </div>
        </div>
    </section>
);

/* ================================================================
   SECTION 5 — POPULAR COURSES (API + fallback + modal)
   ================================================================ */
const fallbackCourses = [
    { _id: 'f1', thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80', department: 'Programming', title: 'JavaScript Mastery', description: 'Master JS from basics to advanced asynchronous concepts, closures, and ES2024 features.', instructorId: { fullName: 'Hassan Abdikadir' }, totalLessons: 45, rating: 4.8 },
    { _id: 'f2', thumbnail: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&h=400&fit=crop&auto=format', department: 'Programming', title: 'Python for Developers', description: 'Start your coding journey with Python — syntax, OOP, data structures and real projects.', instructorId: { fullName: 'Ahmed Abdullahi' }, totalLessons: 38, rating: 4.9 },
    { _id: 'f3', thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=400&fit=crop&auto=format', department: 'Web Dev', title: 'React.js Frontend Pro', description: 'Build real-world front-end applications with React 19, hooks, Redux, and Context API.', instructorId: { fullName: 'Mohamed Yusuf' }, totalLessons: 52, rating: 4.9 },
    { _id: 'f4', thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=400&fit=crop&auto=format', department: 'Web Dev', title: 'Node.js API Development', description: 'Create scalable REST APIs with Node.js, Express, MongoDB and industry best practices.', instructorId: { fullName: 'Cabdiraxmaan Cali' }, totalLessons: 40, rating: 4.7 },
    { _id: 'f5', thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&h=400&fit=crop&auto=format', department: 'Security', title: 'Ethical Hacking Bootcamp', description: 'Learn vulnerability discovery and exploitation to secure modern systems and networks.', instructorId: { fullName: 'Mustafa Ahmed' }, totalLessons: 30, rating: 4.8 },
    { _id: 'f6', thumbnail: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop&auto=format', department: 'Data & AI', title: 'Machine Learning A–Z', description: 'Understand core ML algorithms, data preprocessing, feature engineering and model evaluation.', instructorId: { fullName: 'Sahra Jaamac' }, totalLessons: 60, rating: 4.9 },
];

/* Course Modal — Premium Design */
const DEPT_GRADIENTS = {
    'Programming': 'linear-gradient(135deg,#3b82f6,#06b6d4)',
    'Web Dev': 'linear-gradient(135deg,#8b5cf6,#3b82f6)',
    'Security': 'linear-gradient(135deg,#ef4444,#f97316)',
    'Data & AI': 'linear-gradient(135deg,#a855f7,#ec4899)',
    'Networking': 'linear-gradient(135deg,#06b6d4,#0563f3)',
    'Database': 'linear-gradient(135deg,#f59e0b,#ef4444)',
    'Cloud': 'linear-gradient(135deg,#22c55e,#06b6d4)',
    'Mobile': 'linear-gradient(135deg,#ec4899,#f97316)',
};

const COURSE_FEATURES = [
    'Hands-on coding projects',
    'Completion certificate',
    'Lifetime access',
    'Expert instructor support',
];

const CourseModal = ({ course, onClose }) => {
    if (!course) return null;
    const deptGrad = DEPT_GRADIENTS[course.department] || 'linear-gradient(135deg,#3b82f6,#8b5cf6)';
    const ratingNum = (course.rating || 4.8).toFixed(1);

    return (
        <AnimatePresence>
            <motion.div
                className="prem-modal-backdrop"
                onClick={onClose}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
            >
                <motion.div
                    className="prem-modal-card"
                    onClick={e => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.88, y: 32, rotateX: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                    exit={{ opacity: 0, scale: 0.88, y: 32 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                    {/* Accent top border */}
                    <div className="prem-modal-accent" style={{ background: deptGrad }} />

                    {/* Close */}
                    <button className="prem-modal-close" onClick={onClose}>
                        <X size={15} />
                    </button>

                    {/* Thumbnail */}
                    <div className="prem-modal-thumb">
                        <img
                            src={course.thumbnail || 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&q=80&w=800'}
                            alt={course.title}
                            className="prem-modal-thumb-img"
                        />
                        <div className="prem-modal-thumb-overlay" style={{ background: `linear-gradient(to top, rgba(5,10,28,0.95) 0%, rgba(5,10,28,0.4) 60%, transparent 100%)` }} />
                        {/* Dept badge on thumb */}
                        <div className="prem-modal-dept-badge" style={{ background: deptGrad }}>
                            {course.department?.toUpperCase() || 'COURSE'}
                        </div>
                        {/* Rating on thumb */}
                        <div className="prem-modal-rating-badge">
                            <Star size={12} fill="#f59e0b" color="#f59e0b" /> {ratingNum}
                        </div>
                    </div>

                    {/* Body */}
                    <div className="prem-modal-body">
                        <h2 className="prem-modal-title">{course.title}</h2>
                        <p className="prem-modal-desc">{course.description}</p>

                        {/* Stats Row */}
                        <div className="prem-modal-stats">
                            {[
                                { val: ratingNum, lbl: 'Rating', icon: <Star size={14} fill="#f59e0b" color="#f59e0b" /> },
                                { val: course.totalLessons || 0, lbl: 'Lessons', icon: <BookOpen size={14} /> },
                                { val: course.instructorId?.fullName || 'Expert', lbl: 'Instructor', icon: <GraduationCap size={14} /> },
                            ].map((s, i) => (
                                <div key={i} className="prem-modal-stat">
                                    <div className="prem-modal-stat-icon">{s.icon}</div>
                                    <div className="prem-modal-stat-val">{s.val}</div>
                                    <div className="prem-modal-stat-lbl">{s.lbl}</div>
                                </div>
                            ))}
                        </div>

                        {/* Features */}
                        <div className="prem-modal-features">
                            {COURSE_FEATURES.map((f, i) => (
                                <div key={i} className="prem-modal-feature-item">
                                    <CheckCircle size={14} style={{ color: '#22c55e', flexShrink: 0 }} />
                                    <span>{f}</span>
                                </div>
                            ))}
                        </div>

                        {/* CTA */}
                        <Link
                            to={`/courses/${course._id}`}
                            className="prem-modal-cta"
                            onClick={onClose}
                            style={{ background: deptGrad }}
                        >
                            Enroll Now — Start Learning <ArrowRight size={17} />
                        </Link>
                        <button className="prem-modal-secondary" onClick={onClose}>
                            Maybe Later
                        </button>
                    </div>

                    {/* Glow */}
                    <div className="prem-modal-glow" style={{ background: deptGrad }} />
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

const PopularCourses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState(null);

    useEffect(() => {
        coursesAPI.getAll({ limit: 6, sort: '-rating' })
            .then(res => {
                if (res.data.success && res.data.data.length > 0) {
                    setCourses(res.data.data);
                } else {
                    setCourses(fallbackCourses);
                }
            })
            .catch(() => setCourses(fallbackCourses))
            .finally(() => setLoading(false));
    }, []);

    return (
        <section className="home-section courses-section">
            <div className="section-container">
                <ScrollReveal>
                    <div className="section-header">
                        <div className="section-eyebrow">
                            <span className="eyebrow-line" />
                            Trending Knowledge · 2026
                            <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                        </div>
                        <h2 className="section-title-xl">
                            Most{' '}
                            <span className="gradient-text">Popular Courses</span>
                        </h2>
                        <p className="section-subtitle">
                            Join thousands of students learning these highly-rated technology courses
                            taught by world-class instructors.
                        </p>
                    </div>
                </ScrollReveal>

                <div className="courses-grid-premium">
                    {loading ? (
                        <div className="courses-loading">
                            <div className="spin-ring" />
                        </div>
                    ) : (
                        courses.map((course, i) => (
                            <ScrollReveal key={course._id} delay={i * 80}>
                                <div
                                    className="course-card-premium"
                                    onClick={() => setSelectedCourse(course)}
                                >
                                    <div className="course-card-img-wrap">
                                        <img
                                            src={course.thumbnail || 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&q=80&w=600'}
                                            alt={course.title}
                                            className="course-card-img"
                                        />
                                        <div className="course-card-img-overlay" />
                                        <span className="course-cat-chip">
                                            {course.department?.toUpperCase() || 'GENERAL'}
                                        </span>
                                        <div className="course-play-btn">
                                            <Play size={18} fill="currentColor" />
                                        </div>
                                    </div>
                                    <div className="course-card-body">
                                        <div className="course-rating-row">
                                            <span className="course-stars">★★★★★</span>
                                            <span className="course-rating-num">{(course.rating || 4.8).toFixed(1)}</span>
                                        </div>
                                        <h3 className="course-title-premium">{course.title}</h3>
                                        <p className="course-desc-premium">{course.description}</p>
                                        <div className="course-meta-row">
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <span className="course-meta-tag">
                                                    <BookOpen size={11} /> {course.instructorId?.fullName || 'Expert'}
                                                </span>
                                                <span className="course-meta-tag">
                                                    <Zap size={11} /> {course.totalLessons || 0} Lessons
                                                </span>
                                            </div>
                                            <span className="course-enroll-btn">
                                                View <ArrowRight size={12} />
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </ScrollReveal>
                        ))
                    )}
                </div>

                <ScrollReveal delay={200}>
                    <div className="view-all-wrap">
                        <Link to="/courses" className="view-all-btn">
                            Explore All Courses <ArrowRight size={18} />
                        </Link>
                    </div>
                </ScrollReveal>
            </div>
            <CourseModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
        </section>
    );
};

/* ================================================================
   SECTION 6 — HOW IT WORKS
   ================================================================ */
const steps = [
    { n: '01', Icon: Users, title: 'Create an Account', desc: 'Sign up in seconds using your email, Google, or Microsoft account securely.' },
    { n: '02', Icon: BookOpen, title: 'Enroll in a Course', desc: 'Browse our tech catalogue and pick the topics you want to master.' },
    { n: '03', Icon: Code, title: 'Learn with Lessons', desc: 'Watch video lessons, read materials, and complete hands-on coding tasks.' },
    { n: '04', Icon: GraduationCap, title: 'Earn Your Certificate', desc: 'Finish lessons, pass assessments and receive a verifiable digital certificate.' },
];

const HowItWorks = () => (
    <section className="home-section howitworks-section">
        <div className="section-container">
            <ScrollReveal>
                <div className="section-header">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        Simplified Roadmap
                        <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h2 className="section-title-xl">
                        Start Learning in{' '}
                        <span className="gradient-text">Four Simple Steps</span>
                    </h2>
                    <p className="section-subtitle">
                        From zero to certified — your complete journey in four straightforward stages.
                    </p>
                </div>
            </ScrollReveal>
            <div className="steps-grid">
                {steps.map(({ n, Icon, title, desc }, i) => (
                    <ScrollReveal key={n} delay={i * 100}>
                        <div className="step-item-premium">
                            <div className="step-number-wrap">
                                {n}
                            </div>
                            <h3 className="step-title-premium">{title}</h3>
                            <p className="step-desc-premium">{desc}</p>
                        </div>
                    </ScrollReveal>
                ))}
            </div>
        </div>
    </section>
);

/* ================================================================
   SECTION 7 — INSTRUCTOR TYPES
   ================================================================ */
const InstructorTypes = () => (
    <section className="home-section instructors-section">
        <div className="section-container">
            <ScrollReveal>
                <div className="section-header">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        Expert Mentorship
                        <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h2 className="section-title-xl">
                        Learn from the{' '}
                        <span className="gradient-text">Best Instructors</span>
                    </h2>
                    <p className="section-subtitle">
                        Our instructors are seasoned developers and industry experts, bringing
                        real-world experience to every lesson.
                    </p>
                </div>
            </ScrollReveal>
            <div className="instructor-types-grid">
                <ScrollReveal delay={0}>
                    <div className="instructor-type-card subscription">
                        <div className="instructor-type-icon instructor-subscription-icon">
                            <TrendingUp size={22} />
                        </div>
                        <span className="instructor-type-badge badge-premium">
                            <Lock size={10} /> Premium Tier
                        </span>
                        <h3 className="instructor-type-title">Subscription Instructors</h3>
                        <p className="instructor-type-desc">
                            Elite experts who create deep-dive, premium courses. Subscription instructors
                            can build paid course collections, monitor student progress in real time, and
                            monetise their expertise through our transparent revenue-sharing model.
                        </p>
                    </div>
                </ScrollReveal>
                <ScrollReveal delay={100}>
                    <div className="instructor-type-card community">
                        <div className="instructor-type-icon instructor-community-icon">
                            <Globe size={22} />
                        </div>
                        <span className="instructor-type-badge badge-free">
                            <Users size={10} /> Open Community
                        </span>
                        <h3 className="instructor-type-title">Community Instructors</h3>
                        <p className="instructor-type-desc">
                            Passionate developers who share open-source knowledge freely. Community
                            instructors publish free courses, upload structured lessons, and build their
                            reputation within our growing global tech learning community.
                        </p>
                    </div>
                </ScrollReveal>
            </div>
        </div>
    </section>
);

/* ================================================================
   SECTION 8 — STATS
   ================================================================ */
const StatsSection = ({ stats }) => (
    <section className="stats-section">
        <div className="section-container">
            <ScrollReveal>
                <div className="stats-glass-card">
                    {[
                        { Icon: Users, value: Math.round((stats.totalStudents || 15000) / 1000), suffix: 'K+', label: 'Total Students' },
                        { Icon: BookOpen, value: stats.totalCourses || 120, suffix: '+', label: 'Active Courses' },
                        { Icon: GraduationCap, value: stats.totalInstructors || 45, suffix: '+', label: 'Expert Instructors' },
                        { Icon: Award, value: Math.round((stats.totalCertificates || 8500) / 1000), suffix: 'K+', label: 'Certificates Issued' },
                    ].map(({ Icon, value, suffix, label }) => (
                        <div key={label} className="stat-item-premium">
                            <div className="stat-icon-bg"><Icon size={20} /></div>
                            <div className="stat-value-premium">
                                <AnimatedCounter end={value} suffix={suffix} />
                            </div>
                            <div className="stat-label-premium">{label}</div>
                        </div>
                    ))}
                </div>
            </ScrollReveal>
        </div>
    </section>
);

/* ================================================================
   SECTION 9 — TESTIMONIALS CAROUSEL
   ================================================================ */
const testimonials = [
    { quote: 'The React.js course was incredible. It took me from a complete beginner to landing my first frontend developer job in under three months. The structure is world-class.', name: 'Mohamoud Ahmed', role: 'Frontend Developer', company: 'Startup Mogadishu', initial: 'M', gradient: 'linear-gradient(135deg, #0563f3, #8b5cf6)', rating: 5 },
    { quote: 'The cybersecurity track provided exactly the hands-on practice I needed to get certified. Every concept was explained clearly and the labs were genuinely challenging.', name: 'Hassan Abdikadir', role: 'Security Analyst', company: 'TechSomalia', initial: 'H', gradient: 'linear-gradient(135deg, #22c55e, #06b6d4)', rating: 5 },
    { quote: 'I went through the Node.js API course and got my first backend job within six weeks. The curriculum is current, practical, and taught by real industry professionals.', name: 'Faadumo Ali', role: 'Backend Engineer', company: 'Hormuud Tech', initial: 'F', gradient: 'linear-gradient(135deg, #f97316, #ec4899)', rating: 5 },
    { quote: 'Best learning platform I have used. The certificates actually helped me get interviews. My Data & AI completion badge was specifically mentioned by my interviewer.', name: 'Abdi Yusuf', role: 'Data Scientist', company: 'Global Analytics', initial: 'A', gradient: 'linear-gradient(135deg, #a855f7, #3b82f6)', rating: 5 },
];

const TestimonialsSection = () => {
    const [current, setCurrent] = useState(0);
    const [isAuto, setIsAuto] = useState(true);
    const intervalRef = useRef(null);

    const next = useCallback(() => setCurrent(p => (p + 1) % testimonials.length), []);
    const prev = useCallback(() => setCurrent(p => (p - 1 + testimonials.length) % testimonials.length), []);

    useEffect(() => {
        if (!isAuto) return;
        intervalRef.current = setInterval(next, 7000);
        return () => clearInterval(intervalRef.current);
    }, [isAuto, next]);

    const t = testimonials[current];

    return (
        <section className="home-section testimonials-section">
            <div className="section-container">
                <ScrollReveal>
                    <div className="section-header">
                        <div className="section-eyebrow">
                            <span className="eyebrow-line" />
                            Community Success Stories
                            <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                        </div>
                        <h2 className="section-title-xl">
                            Real{' '}
                            <span className="gradient-text">Student Results</span>
                        </h2>
                        <p className="section-subtitle">
                            Hear from our learners who turned structured knowledge into real careers.
                        </p>
                    </div>
                </ScrollReveal>

                <ScrollReveal delay={100}>
                    <div className="testimonial-carousel-wrap"
                        onMouseEnter={() => setIsAuto(false)}
                        onMouseLeave={() => setIsAuto(true)}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={current}
                                className="testimonial-card-premium"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.4 }}
                            >
                                <span className="testimonial-quote-icon">"</span>

                                <div className="testimonial-stars-premium">
                                    {Array.from({ length: t.rating }).map((_, i) => (
                                        <Star key={i} size={16} className="star-filled" fill="#f59e0b" />
                                    ))}
                                </div>

                                <p className="testimonial-quote-text">"{t.quote}"</p>

                                <div className="testimonial-author-row">
                                    <div className="testimonial-avatar-wrap">
                                        <div className="testimonial-avatar-ring" style={{ background: t.gradient }}>
                                            <div className="testimonial-avatar-inner">
                                                <span className="testimonial-avatar-letter">{t.initial}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="testimonial-author-name">{t.name}</div>
                                        <div className="testimonial-author-role">{t.role}</div>
                                    </div>
                                    <div className="testimonial-company-pill">{t.company}</div>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Navigation */}
                        <div className="testimonial-nav">
                            <button className="testimonial-nav-btn" onClick={prev}><ChevronLeft size={20} /></button>
                            <button className="testimonial-nav-btn" onClick={next}><ChevronRight size={20} /></button>
                        </div>

                        {/* Dots */}
                        <div className="testimonial-dots">
                            {testimonials.map((_, i) => (
                                <button
                                    key={i}
                                    className={`testimonial-dot ${i === current ? 'active' : ''}`}
                                    onClick={() => { setCurrent(i); setIsAuto(false); }}
                                />
                            ))}
                        </div>
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
};

/* ================================================================
   SECTION 10 — FAQ
   ================================================================ */
const faqs = [
    { q: 'Do I get a certificate after completing a course?', a: 'Yes! Once you complete all lessons and pass the final assessment, an automatic digital certificate with a unique verification ID is generated instantly.' },
    { q: 'Can I access the courses on my mobile device?', a: 'Absolutely. Our platform is fully responsive and optimised for smartphones and tablets — learn anywhere, any time.' },
    { q: 'Is there support if I get stuck on a coding lesson?', a: 'Yes, we have a dedicated community forum and expert mentors available to help you through any technical challenges you encounter.' },
    { q: 'Are the certificates verifiable by employers?', a: 'Every certificate has a unique ID and a direct verification link that employers can use to confirm its authenticity with one click.' },
    { q: 'Can I become an instructor on the platform?', a: 'Yes! Apply through your profile to become a community or subscription instructor. Our team reviews applications and onboards approved creators.' },
];

const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState(null);
    return (
        <section className="home-section faq-section">
            <div className="section-container">
                <ScrollReveal>
                    <div className="section-header">
                        <div className="section-eyebrow">
                            <span className="eyebrow-line" />
                            Support & Clarity
                            <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                        </div>
                        <h2 className="section-title-xl">
                            Frequently Asked{' '}
                            <span className="gradient-text">Questions</span>
                        </h2>
                    </div>
                </ScrollReveal>
                <div className="faq-list">
                    {faqs.map(({ q, a }, i) => (
                        <ScrollReveal key={i} delay={i * 60}>
                            <div className={`faq-item-premium ${openIndex === i ? 'open' : ''}`}>
                                <button
                                    className="faq-question-btn"
                                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                                >
                                    {q}
                                    <ChevronDown size={18} className="faq-chevron" />
                                </button>
                                <AnimatePresence>
                                    {openIndex === i && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.28 }}
                                            style={{ overflow: 'hidden' }}
                                        >
                                            <p className="faq-answer-text">{a}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </ScrollReveal>
                    ))}
                </div>
            </div>
        </section>
    );
};

/* ================================================================
   SECTION 11 — NEWSLETTER
   ================================================================ */
const NewsletterSection = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) return toast.error('Please enter your email');
        setLoading(true);
        try {
            const res = await newsletterAPI.subscribe({ email });
            if (res.data.success) { toast.success('Subscribed successfully! 🎉'); setEmail(''); }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Subscription failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="newsletter-section">
            <div className="section-container">
                <ScrollReveal>
                    <div className="newsletter-premium-card">
                        <div className="newsletter-corner-glow" />
                        <div className="newsletter-text-col">
                            <h2 className="newsletter-title-premium">
                                Stay Ahead of the<br />
                                <span style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                    Tech Curve
                                </span>
                            </h2>
                            <p className="newsletter-desc-premium">
                                Get the latest course updates, tech news, and exclusive learning
                                resources delivered to your inbox every week.
                            </p>
                            <form className="newsletter-form-premium" onSubmit={handleSubmit}>
                                <input
                                    type="email"
                                    placeholder="Enter your email address"
                                    className="newsletter-input-premium"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    disabled={loading}
                                    required
                                />
                                <button type="submit" className="newsletter-submit-btn" disabled={loading}>
                                    {loading ? <Loader2 size={18} className="animate-spin" /> : <><Mail size={16} /> Subscribe</>}
                                </button>
                            </form>
                            <p className="newsletter-note-premium">
                                🔒 Join 50,000+ developers. No spam, unsubscribe any time.
                            </p>
                        </div>
                        <div className="newsletter-visual-col">
                            <div className="newsletter-icon-glow" />
                            <div className="newsletter-icon-wrap">
                                <Mail size={60} color="#0563f3" strokeWidth={1.2} />
                            </div>
                        </div>
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
};

/* ================================================================
   SECTION 12 — CTA
   ================================================================ */
const CTASection = () => {
    const sectionRef = useRef(null);
    const glowRef = useRef(null);

    useEffect(() => {
        const el = sectionRef.current;
        const glow = glowRef.current;
        if (!el || !glow) return;
        const handleMove = (e) => {
            const rect = el.getBoundingClientRect();
            glow.style.left = `${e.clientX - rect.left}px`;
            glow.style.top = `${e.clientY - rect.top}px`;
        };
        el.addEventListener('mousemove', handleMove);
        return () => el.removeEventListener('mousemove', handleMove);
    }, []);

    return (
        <section ref={sectionRef} className="cta-section">
            <div ref={glowRef} className="cta-mouse-glow" />
            <div className="cta-outer-glow1" />
            <div className="cta-outer-glow2" />
            <div className="section-container">
                <ScrollReveal>
                    <div className="cta-glass-card">
                        <div className="cta-live-badge">
                            <span className="cta-pulse-dot" />
                            Accepting New Students Now
                        </div>
                        <h2 className="cta-title-premium">
                            Ready to Start Your{' '}
                            <span style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                Tech Career?
                            </span>
                        </h2>
                        <p className="cta-description">
                            Join thousands of learners mastering web development, AI, cybersecurity,
                            and more through structured, hands-on courses.
                        </p>
                        <div className="cta-btn-group">
                            <Link to="/learning-paths" className="cta-btn-primary">
                                Start Learning Free <ArrowRight size={20} />
                            </Link>
                            <Link to="/courses" className="cta-btn-secondary-link">
                                Browse All Courses
                            </Link>
                        </div>
                        <div className="cta-trust-row">
                            <div className="cta-trust-item">
                                <div className="cta-avatars">
                                    {['A', 'B', 'C', 'D'].map(l => (
                                        <div key={l} className="cta-avatar">{l}</div>
                                    ))}
                                </div>
                                <span><strong style={{ color: 'var(--text-primary)' }}>15,000+</strong> Students Enrolled</span>
                            </div>
                            <div className="cta-trust-divider" />
                            <div className="cta-trust-item">
                                <span className="cta-rating-stars">★★★★★</span>
                                <span><strong style={{ color: 'var(--text-primary)' }}>4.9/5</strong> Average Rating</span>
                            </div>
                            <div className="cta-trust-divider" />
                            <div className="cta-trust-item">
                                <Award size={16} style={{ color: '#0563f3' }} />
                                <span><strong style={{ color: 'var(--text-primary)' }}>8,500+</strong> Certificates Issued</span>
                            </div>
                        </div>
                    </div>
                </ScrollReveal>
            </div>
        </section>
    );
};

/* ================================================================
   MAIN HOME PAGE COMPONENT
   ================================================================ */
const Home = ({ user, onLogout }) => {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [globalStats, setGlobalStats] = useState({
        totalStudents: 15000,
        totalCourses: 120,
        totalInstructors: 45,
        totalCertificates: 8500,
    });

    // Fetch global stats
    useEffect(() => {
        adminAPI.getGlobalStats()
            .then(res => {
                if (res.data.success) {
                    setGlobalStats({
                        totalStudents: res.data.data.totalStudents || 15000,
                        totalCourses: res.data.data.totalCourses || 120,
                        totalInstructors: res.data.data.totalInstructors || 45,
                        totalCertificates: res.data.data.totalCertificates || 8500,
                    });
                }
            })
            .catch(() => { }); // use defaults silently
    }, []);

    // Scroll progress bar
    useEffect(() => {
        const onScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div className="home-page">
            <Navbar user={user} onLogout={onLogout} />

            {/* Scroll Progress */}
            <div className="prem-scroll-progress">
                <div className="prem-scroll-bar" style={{ width: `${scrollProgress}%` }} />
            </div>

            <div className="home-main">
                <HeroSection />
                <TrustedBy />
                <DepartmentsSection />
                <FeaturesSection />
                <PlatformPreviewSection />
                <PopularCourses />
                <HowItWorks />
                <LiveActivitySection />
                <InstructorTypes />
                <TechStackSection />
                <StatsSection stats={globalStats} />
                <TestimonialsSection />
                <FAQSection />
                <NewsletterSection />
                <CTASection />
            </div>

            <Footer />
        </div>
    );
};

export default Home;
