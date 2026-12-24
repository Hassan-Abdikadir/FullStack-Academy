import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import {
    Code, Terminal, Layers, Globe, Zap, Cpu, Shield, Database, Cloud,
    ArrowRight, Star, Clock, BookOpen, Target, Award,
    CheckCircle, TrendingUp, Users, Lock, Play, Sparkles, X
} from 'lucide-react';
import { PremiumParticles } from '../../components/common/PremiumParticles';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './LearningPaths.css';

gsap.registerPlugin(ScrollTrigger);

/* ── Animated Counter ──────────────────────────────── */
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
            const eased = 1 - Math.pow(1 - prog, 3);
            setCount(Math.floor(eased * numEnd));
            if (prog < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [inView, numEnd, duration]);
    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

/* ── Path Data ────────────────────────────────────── */
const paths = [
    {
        id: 1, title: 'Frontend Architect', icon: <Layers size={28} />, color: '#3b82f6',
        gradient: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
        desc: 'Master modern UI development from core React patterns to advanced performance optimization and complex design systems.',
        level: 'Intermediate', levelColor: '#f97316', modules: 12, duration: '8 Weeks',
        enrolled: 3420, rating: 4.8,
        skills: ['React', 'TypeScript', 'Next.js', 'Animations', 'Design Systems'],
        milestones: ['React Fundamentals', 'State Management', 'Advanced Patterns', 'Performance']
    },
    {
        id: 2, title: 'Fullstack Ninja', icon: <Zap size={28} />, color: '#8b5cf6',
        gradient: 'linear-gradient(135deg, #5b21b6, #8b5cf6)',
        desc: 'The complete journey from frontend to backend. Build, deploy and scale production-ready applications end-to-end.',
        level: 'Professional', levelColor: '#8b5cf6', modules: 24, duration: '16 Weeks',
        enrolled: 5680, rating: 4.9,
        skills: ['Node.js', 'PostgreSQL', 'Docker', 'DevOps', 'Redis'],
        milestones: ['Backend APIs', 'Databases', 'Auth & Security', 'Deployment']
    },
    {
        id: 3, title: 'Cybersecurity Expert', icon: <Shield size={28} />, color: '#10b981',
        gradient: 'linear-gradient(135deg, #059669, #10b981)',
        desc: 'Deep dive into ethical hacking, network security, and defense strategies for modern cloud infrastructures.',
        level: 'Advanced', levelColor: '#06b6d4', modules: 18, duration: '12 Weeks',
        enrolled: 2190, rating: 4.8,
        skills: ['Pen Testing', 'Linux', 'Networking', 'Forensics', 'Cryptography'],
        milestones: ['Network Security', 'Exploitation', 'Defense', 'Certifications']
    },
    {
        id: 4, title: 'AI Engineer', icon: <Terminal size={28} />, color: '#f59e0b',
        gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
        desc: 'From basic Python to advanced Large Language Models. Integrate AI into your software and production ecosystem.',
        level: 'Elite', levelColor: '#f43f5e', modules: 15, duration: '10 Weeks',
        enrolled: 4210, rating: 4.9,
        skills: ['Python', 'MLOps', 'NLP', 'PyTorch', 'LLMs'],
        milestones: ['ML Fundamentals', 'Deep Learning', 'LLM Integration', 'MLOps']
    },
    {
        id: 5, title: 'Cloud & DevOps Pro', icon: <Cloud size={28} />, color: '#06b6d4',
        gradient: 'linear-gradient(135deg, #0e7490, #06b6d4)',
        desc: 'Master cloud platforms, containerization, CI/CD pipelines, and infrastructure as code for scalable deployments.',
        level: 'Advanced', levelColor: '#06b6d4', modules: 16, duration: '10 Weeks',
        enrolled: 2870, rating: 4.7,
        skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD'],
        milestones: ['Cloud Basics', 'Containers', 'Orchestration', 'IaC']
    },
    {
        id: 6, title: 'Backend API Master', icon: <Code size={28} />, color: '#ec4899',
        gradient: 'linear-gradient(135deg, #be185d, #ec4899)',
        desc: 'Build high-performance REST and GraphQL APIs with Node.js, authentication, caching, and microservices patterns.',
        level: 'Intermediate', levelColor: '#f97316', modules: 14, duration: '9 Weeks',
        enrolled: 1960, rating: 4.8,
        skills: ['Node.js', 'GraphQL', 'Redis', 'MongoDB', 'Auth'],
        milestones: ['REST APIs', 'GraphQL', 'Caching', 'Microservices']
    },
];

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const itemVariants = { hidden: { y: 28, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } } };

/* ── Path Recommender Quiz Modal ──────────────────── */
const PathRecommenderModal = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(0);
    const [isCalculating, setIsCalculating] = useState(false);
    const [result, setResult] = useState(null);

    const questions = [
        {
            title: "What excites you the most?",
            options: [
                { label: "Designing beautiful User Interfaces", value: 1 },
                { label: "Building complex Logic & Databases", value: 2 },
                { label: "Hacking, Security & Networks", value: 3 },
                { label: "Artificial Intelligence & Models", value: 4 },
            ]
        },
        {
            title: "What's your ultimate goal?",
            options: [
                { label: "Land a high-paying corporate job", value: 'job' },
                { label: "Build my own startup", value: 'startup' },
                { label: "Become a top-rated freelancer", value: 'freelance' }
            ]
        },
        {
            title: "How much time can you commit?",
            options: [
                { label: "1-2 hours a day", value: 'slow' },
                { label: "3-5 hours a day", value: 'medium' },
                { label: "Full-time (8+ hours)", value: 'fast' }
            ]
        }
    ];

    const handleSelect = (val) => {
        if (step < 2) {
            setStep(s => s + 1);
        } else {
            setIsCalculating(true);
            setTimeout(() => {
                setIsCalculating(false);
                setResult(paths[Math.floor(Math.random() * paths.length)]);
            }, 2500);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div 
                className="quiz-overlay"
                initial={{ opacity: 0, backdropFilter: 'blur(0px)' }} 
                animate={{ opacity: 1, backdropFilter: 'blur(20px)' }} 
                exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            >
                <div className="quiz-backdrop" onClick={onClose} />
                <motion.div 
                    className="quiz-modal"
                    initial={{ scale: 0.85, opacity: 0, y: 30, rotateX: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
                    exit={{ scale: 0.85, opacity: 0, y: 30, rotateX: -10 }}
                    style={{ perspective: 1000 }}
                >
                    <button className="quiz-close" onClick={onClose}><X size={20}/></button>
                    
                    {!isCalculating && !result && (
                        <div className="quiz-step-container">
                            <div className="quiz-progress">
                                <div className="quiz-progress-bar" style={{ width: `${((step)/3)*100}%`}} />
                            </div>
                            <span className="quiz-step-count">Question {step + 1} of 3</span>
                            <h2 className="quiz-question">{questions[step].title}</h2>
                            <div className="quiz-options">
                                {questions[step].options.map((opt, i) => (
                                    <motion.button 
                                        key={i} 
                                        className="quiz-option-btn"
                                        whileHover={{ scale: 1.02, x: 5 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => handleSelect(opt.value)}
                                    >
                                        <span className="quiz-opt-dot" /> {opt.label}
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    )}

                    {isCalculating && (
                        <div className="quiz-calculating">
                            <div className="quiz-spinner-wrap">
                                <div className="quiz-spinner" />
                                <Cpu size={32} className="quiz-calc-icon" />
                            </div>
                            <h3>AI is analyzing your profile...</h3>
                            <p>Matching your goals with the perfect curriculum</p>
                        </div>
                    )}

                    {result && (
                        <div className="quiz-result">
                            <div className="result-badge"><Sparkles size={14}/> Perfect Match Found</div>
                            <h2 className="result-title" style={{ background: result.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                {result.title}
                            </h2>
                            <p className="result-desc">{result.desc}</p>
                            <div className="result-stats">
                                <div><BookOpen size={16}/> {result.modules} Modules</div>
                                <div><Clock size={16}/> {result.duration}</div>
                            </div>
                            <Link to="/signup" className="quiz-start-btn" style={{ background: result.gradient }}>
                                Start This Path <ArrowRight size={16}/>
                            </Link>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

/* ── Interactive Timeline Node ──────────────────────── */
const InteractiveTimelineNode = ({ step, idx }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    
    return (
        <motion.div 
            className={`lp-timeline-item ${idx % 2 === 0 ? 'left' : 'right'}`} 
            variants={itemVariants}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div 
                className="lp-timeline-dot interactive-dot" 
                style={{ borderColor: step.color, cursor: 'pointer' }}
                onClick={() => setShowDetails(!showDetails)}
            >
                <motion.div 
                    className="lp-timeline-dot-inner" 
                    style={{ background: step.color }} 
                    animate={{ scale: isHovered ? 1.5 : 1 }}
                />
                
                {/* Particle Explosion */}
                <AnimatePresence>
                    {isHovered && (
                        <div className="particle-explosion-container">
                            {[...Array(8)].map((_, i) => {
                                const angle = (i / 8) * Math.PI * 2;
                                const distance = 50;
                                return (
                                    <motion.div
                                        key={i}
                                        className="node-particle"
                                        style={{ background: step.color }}
                                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                                        animate={{ 
                                            x: Math.cos(angle) * distance, 
                                            y: Math.sin(angle) * distance, 
                                            scale: 0, opacity: 0 
                                        }}
                                        transition={{ duration: 0.6, ease: "easeOut" }}
                                    />
                                );
                            })}
                        </div>
                    )}
                </AnimatePresence>
            </div>
            
            <div 
                className="lp-timeline-content interactive-content" 
                style={{ '--accent': step.color, cursor: 'pointer', border: isHovered ? `1px solid ${step.color}50` : '1px solid rgba(255,255,255,0.05)' }}
                onClick={() => setShowDetails(!showDetails)}
            >
                <div className="lp-timeline-icon" style={{ color: step.color, background: `${step.color}15` }}>
                    <motion.div animate={{ rotate: isHovered ? 15 : 0 }}>{step.icon}</motion.div>
                </div>
                <div className="lp-timeline-text">
                    <div className="lp-timeline-stage" style={{ color: step.color }}>{step.stage}</div>
                    <h4 className="lp-timeline-title">{step.title}</h4>
                    <p className="lp-timeline-desc">{step.desc}</p>
                    
                    <AnimatePresence>
                        {showDetails && (
                            <motion.div 
                                className="node-details"
                                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                style={{ overflow: 'hidden' }}
                            >
                                <div className="node-details-inner" style={{ borderLeft: `2px solid ${step.color}` }}>
                                    <h5>Key Outcomes:</h5>
                                    <ul>
                                        <li>Understand core architecture</li>
                                        <li>Build 2 real-world projects</li>
                                        <li>Pass certification exam</li>
                                    </ul>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

const LearningPaths = ({ user, onLogout }) => {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [activeFilter, setActiveFilter] = useState('All');
    const [hoveredPath, setHoveredPath] = useState(null);
    const [showQuiz, setShowQuiz] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        const handleScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
        };
        window.addEventListener('scroll', handleScroll);

        const ctx = gsap.context(() => {
            gsap.fromTo('.lp-timeline-line', 
                { scaleY: 0, transformOrigin: 'top center' },
                { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.lp-timeline-container', start: 'top center', end: 'bottom center', scrub: true } }
            );
        });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            ctx.revert();
        };
    }, []);

    const filters = ['All', 'Intermediate', 'Advanced', 'Professional', 'Elite'];
    const filteredPaths = activeFilter === 'All' ? paths : paths.filter(p => p.level === activeFilter);

    const whyFeatures = [
        { color: '#3b82f6', icon: <Target size={24} />, title: 'Goal-Oriented Curriculum', desc: 'Every module mapped to a career milestone so you always know what to build next and why.' },
        { color: '#8b5cf6', icon: <Code size={24} />, title: 'Project-Based Learning', desc: 'Build real portfolio projects that prove your skills to future employers and clients.' },
        { color: '#22c55e', icon: <TrendingUp size={24} />, title: 'Live Progress Tracking', desc: 'Visual dashboards show your path progress, completed modules, time spent, and streaks.' },
        { color: '#06b6d4', icon: <Award size={24} />, title: 'Verified Certificates', desc: 'Earn industry-recognized credentials upon finishing each learning path — shareable on LinkedIn.' },
    ];

    return (
        <div className="learning-paths-page">
            {/* Scroll Progress */}
            <div className="prem-scroll-progress">
                <div className="prem-scroll-bar" style={{ width: `${scrollProgress}%` }} />
            </div>

            <Navbar user={user} onLogout={onLogout} />

            {/* Background & 3D Tunnel */}
            <div className="bg-glows">
                <PremiumParticles particleCount={150} colors={["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#06b6d4"]} />
                <div className="lp-glow-1" /><div className="lp-glow-2" />
            </div>

            <div className="lp-wrapper">

                {/* ── HERO ──────────────────────────────────────────── */}
                <motion.header className="lp-hero" initial="hidden" animate="visible" variants={containerVariants}>
                    <motion.div variants={itemVariants} className="hero-badge-global">
                        <span className="hero-badge-dot" />
                        <span>Structured Career Paths · 2026</span>
                    </motion.div>
                    <motion.h1 className="lp-hero-title" variants={itemVariants}>
                        Structured Paths for<br />
                        <span className="lp-hero-gradient">
                            <Typewriter
                                words={['Future Architects', 'Fullstack Experts', 'Security Leaders', 'AI Engineers', 'Cloud Pros']}
                                typingSpeed={80} deletingSpeed={50} pauseDelay={2200}
                            />
                        </span>
                    </motion.h1>
                    <motion.p className="lp-hero-desc" variants={itemVariants}>
                        Stop guessing what to learn next. Our curated paths guide you from zero to industry titan with a logical, project-based curriculum designed with real hiring managers.
                    </motion.p>
                    <motion.div className="lp-hero-stats" variants={itemVariants}>
                        {[
                            ['6', 'Career Paths'],
                            ['85+', 'Total Modules'],
                            ['15K+', 'Enrolled Learners'],
                            ['4.9★', 'Avg Rating'],
                        ].map(([v, l]) => (
                            <div key={l} className="lp-stat">
                                <div className="lp-stat-value">{v}</div>
                                <div className="lp-stat-label">{l}</div>
                            </div>
                        ))}
                    </motion.div>
                    <motion.div className="lp-hero-actions" variants={itemVariants}>
                        <Link to="/courses" className="lp-btn-primary">
                            Explore All Courses <ArrowRight size={18} />
                        </Link>
                        <button onClick={() => setShowQuiz(true)} className="lp-btn-secondary quiz-trigger-btn">
                            <Sparkles size={16} /> Find Your Path
                        </button>
                    </motion.div>
                </motion.header>

                {/* ── WHY CHOOSE ────────────────────────────────────── */}
                <section className="lp-why-section">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}>
                        <motion.div variants={itemVariants} className="lp-section-header">
                            <div className="lp-section-eyebrow">
                                <span className="lp-eyebrow-line" />
                                Why Choose Our Paths
                                <span className="lp-eyebrow-line" />
                            </div>
                            <h2 className="lp-section-title">Built for Real Careers</h2>
                            <p className="lp-section-desc">Every path designed with hiring managers and industry experts. No fluff — only the exact skills employers actually want.</p>
                        </motion.div>
                        <motion.div className="lp-features-grid" variants={containerVariants}>
                            {whyFeatures.map(({ color, icon, title, desc }, i) => (
                                <motion.div key={title} className="lp-feature-card" variants={itemVariants} whileHover={{ y: -6 }}
                                    style={{ '--card-color': color }}>
                                    <div className="lp-feature-icon" style={{ background: `${color}18`, border: `1px solid ${color}30`, color }}>
                                        {icon}
                                    </div>
                                    <div className="lp-feature-title">{title}</div>
                                    <div className="lp-feature-desc">{desc}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                </section>

                {/* ── PATHS SECTION ─────────────────────────────────── */}
                <section className="paths-section">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}>
                        <motion.div variants={itemVariants} className="lp-section-header">
                            <div className="lp-section-eyebrow">
                                <span className="lp-eyebrow-line" />
                                Choose Your Path
                                <span className="lp-eyebrow-line" />
                            </div>
                            <h2 className="lp-section-title">Tech Career Learning Paths</h2>
                            <p className="lp-section-desc">Pick a structured roadmap and follow a proven curriculum from beginner to production-ready professional.</p>
                        </motion.div>
                    </motion.div>

                    {/* Filter Tabs */}
                    <div className="lp-filter-tabs">
                        {filters.map(f => (
                            <button
                                key={f}
                                className={`lp-filter-btn ${activeFilter === f ? 'active' : ''}`}
                                onClick={() => setActiveFilter(f)}
                                data-no-gradient="true"
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    <motion.div className="paths-grid" variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                        <AnimatePresence mode="popLayout">
                            {filteredPaths.map((path, idx) => (
                                <motion.div
                                    key={path.id}
                                    variants={itemVariants}
                                    className="path-card"
                                    layout
                                    whileHover={{ y: -8 }}
                                    onHoverStart={() => setHoveredPath(path.id)}
                                    onHoverEnd={() => setHoveredPath(null)}
                                >
                                    {/* Top Accent Bar */}
                                    <div className="path-accent-bar" style={{ background: path.gradient }} />

                                    {/* Header */}
                                    <div className="path-card-header">
                                        <div className="path-icon-container" style={{ background: `${path.color}18`, border: `1px solid ${path.color}30` }}>
                                            <div style={{ color: path.color }}>
                                                {path.icon}
                                            </div>
                                        </div>
                                        <div className="path-level-badge" style={{ background: `${path.levelColor}18`, border: `1px solid ${path.levelColor}30`, color: path.levelColor }}>
                                            {path.level}
                                        </div>
                                    </div>

                                    <h3 className="path-title">{path.title}</h3>
                                    <p className="path-description">{path.desc}</p>

                                    {/* Skills */}
                                    <div className="path-skills">
                                        {path.skills.map(s => (
                                            <span key={s} className="path-skill-tag">{s}</span>
                                        ))}
                                    </div>

                                    {/* Milestones */}
                                    <div className="path-milestones">
                                        {path.milestones.map((m, i) => (
                                            <div key={i} className="milestone-item">
                                                <CheckCircle size={13} style={{ color: path.color }} />
                                                <span>{m}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Stats Row */}
                                    <div className="path-info-row">
                                        <div className="path-info-item">
                                            <BookOpen size={14} style={{ color: path.color }} />
                                            <span className="info-val">{path.modules}</span>
                                            <span className="info-lab">Modules</span>
                                        </div>
                                        <div className="path-info-item">
                                            <Clock size={14} style={{ color: path.color }} />
                                            <span className="info-val">{path.duration}</span>
                                        </div>
                                        <div className="path-info-item">
                                            <Star size={14} style={{ color: '#facc15' }} />
                                            <span className="info-val">{path.rating}</span>
                                            <span className="info-lab">Rating</span>
                                        </div>
                                        <div className="path-info-item">
                                            <Users size={14} style={{ color: path.color }} />
                                            <span className="info-val">{path.enrolled.toLocaleString()}</span>
                                        </div>
                                    </div>

                                    {/* CTA */}
                                    <Link to="/signup" className="path-cta-btn" style={{ background: path.gradient }}>
                                        Start Your Journey <ArrowRight size={16} className="path-arrow" />
                                    </Link>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                </section>

                {/* ── HOW IT WORKS ──────────────────────────────────── */}
                <section className="lp-how-section">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}>
                        <motion.div variants={itemVariants} className="lp-section-header">
                            <div className="lp-section-eyebrow">
                                <span className="lp-eyebrow-line" />
                                Simple 4-Step Process
                                <span className="lp-eyebrow-line" />
                            </div>
                            <h2 className="lp-section-title">How Learning Paths Work</h2>
                            <p className="lp-section-desc">A structured, step-by-step process — from signing up to landing your dream tech job.</p>
                        </motion.div>
                        <motion.div className="lp-steps-grid" variants={containerVariants}>
                            {[
                                { n: '01', color: '#3b82f6', icon: <Target size={22} />, title: 'Choose Your Path', desc: 'Pick a career track that matches your goals and current skill level from our curated catalogue.' },
                                { n: '02', color: '#8b5cf6', icon: <BookOpen size={22} />, title: 'Follow the Roadmap', desc: 'Work through structured modules in a logical, progressive order with clear milestones.' },
                                { n: '03', color: '#22c55e', icon: <Code size={22} />, title: 'Build Real Projects', desc: 'Apply your skills with hands-on projects that go directly into your professional portfolio.' },
                                { n: '04', color: '#f59e0b', icon: <Award size={22} />, title: 'Earn Certifications', desc: 'Complete the path and receive verified credentials to share on LinkedIn and resumes.' },
                            ].map(({ n, color, icon, title, desc }, i) => (
                                <motion.div key={n} className="lp-step-card" variants={itemVariants} whileHover={{ y: -6 }}
                                    style={{ '--step-color': color }}>
                                    <div className="lp-step-number" style={{ background: `${color}15`, border: `1px solid ${color}30`, color }}>{n}</div>
                                    <div className="lp-step-icon" style={{ color }}>{icon}</div>
                                    <div className="lp-step-title">{title}</div>
                                    <div className="lp-step-desc">{desc}</div>
                                    {i < 3 && <div className="step-connector" />}
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                </section>

                {/* ── STATS ─────────────────────────────────────────── */}
                <motion.div
                    className="lp-stats-section"
                    initial="hidden" whileInView="visible" viewport={{ once: true }} variants={itemVariants}
                >
                    <div className="lp-stats-glow" />
                    <div className="lp-stats-grid">
                        {[
                            { n: 15000, suffix: '+', label: 'Total Learners', icon: <Users size={20} /> },
                            { n: 6, suffix: '', label: 'Career Paths', icon: <Target size={20} /> },
                            { n: 98, suffix: '%', label: 'Satisfaction Rate', icon: <Star size={20} /> },
                            { n: 85, suffix: '+', label: 'Modules Available', icon: <BookOpen size={20} /> },
                        ].map(({ n, suffix, label, icon }) => (
                            <div key={label} className="lp-stat-item">
                                <div className="lp-stat-icon-wrap">{icon}</div>
                                <div className="lp-stat-num">
                                    <AnimatedCounter end={n} suffix={suffix} />
                                </div>
                                <div className="lp-stat-lbl">{label}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* ── VISUAL ROADMAP TIMELINE ───────────────────────── */}
                <section className="lp-roadmap-section">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={containerVariants}>
                        <motion.div variants={itemVariants} className="lp-section-header">
                            <div className="lp-section-eyebrow">
                                <span className="lp-eyebrow-line" />
                                Your Learning Journey
                                <span className="lp-eyebrow-line" />
                            </div>
                            <h2 className="lp-section-title">The Path to Mastery</h2>
                            <p className="lp-section-desc">A structured progression that ensures you build the foundational knowledge before moving to advanced architecture.</p>
                        </motion.div>
                        
                        <motion.div className="lp-timeline-container" variants={containerVariants}>
                            <div className="lp-timeline-line" />
                            {[
                                { stage: 'Phase 1', title: 'Foundations & Core Syntax', desc: 'Master the fundamental building blocks of the language and environment.', icon: <Code size={20} />, color: '#3b82f6' },
                                { stage: 'Phase 2', title: 'State & Data Flow', desc: 'Learn how to manage complex applications and async architectures.', icon: <Database size={20} />, color: '#10b981' },
                                { stage: 'Phase 3', title: 'Architecture & Design Patterns', desc: 'Build scalable systems that can handle real-world load and edge cases.', icon: <Layers size={20} />, color: '#f59e0b' },
                                { stage: 'Phase 4', title: 'Security & DevOps', desc: 'Secure your app and deploy it using automated CI/CD pipelines.', icon: <Shield size={20} />, color: '#8b5cf6' },
                                { stage: 'Phase 5', title: 'Production-Ready Masterpiece', desc: 'Combine everything into a massive capstone portfolio project.', icon: <Target size={20} />, color: '#ec4899' },
                            ].map((step, idx) => (
                                <InteractiveTimelineNode key={idx} step={step} idx={idx} />
                            ))}
                        </motion.div>
                    </motion.div>
                </section>

                {/* ── TESTIMONIALS ──────────────────────────────────── */}
                <section className="lp-testimonials-section">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}>
                        <motion.div variants={itemVariants} className="lp-section-header">
                            <div className="lp-section-eyebrow">
                                <span className="lp-eyebrow-line" />
                                Student Success Stories
                                <span className="lp-eyebrow-line" />
                            </div>
                            <h2 className="lp-section-title">Real Learner Results</h2>
                        </motion.div>
                        <motion.div className="lp-testimonials-grid" variants={containerVariants}>
                            {[
                                { name: 'Mohamoud A.', role: 'Frontend Developer', gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', quote: 'The Frontend Architect path completely transformed my career. I went from a complete beginner to landing my first frontend job in 3 months. The structure is world-class.' },
                                { name: 'Hassan K.', role: 'DevOps Engineer', gradient: 'linear-gradient(135deg, #06b6d4, #22c55e)', quote: 'The Cloud & DevOps Pro path is incredibly comprehensive. Every concept is explained with real examples. I passed my AWS certification on the first attempt!' },
                                { name: 'Faadumo A.', role: 'AI Engineer', gradient: 'linear-gradient(135deg, #f59e0b, #f97316)', quote: 'After completing the AI Engineer path, I secured a position at a top tech company. The LLM integration modules were particularly groundbreaking.' },
                            ].map((t, i) => (
                                <motion.div key={i} className="lp-testimonial-card" variants={itemVariants} whileHover={{ y: -6 }}>
                                    <div className="lp-testimonial-quote">"</div>
                                    <p className="lp-testimonial-text">{t.quote}</p>
                                    <div className="lp-testimonial-author">
                                        <div className="lp-author-avatar" style={{ background: t.gradient }}>
                                            {t.name[0]}
                                        </div>
                                        <div>
                                            <div className="lp-author-name">{t.name}</div>
                                            <div className="lp-author-role">{t.role}</div>
                                        </div>
                                        <div className="lp-testimonial-stars">★★★★★</div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>
                </section>

                {/* ── FINAL CTA ─────────────────────────────────────── */}
                <motion.div
                    className="lp-cta-section"
                    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                >
                    <div className="lp-cta-glow" />
                    <h2>Start Your Journey Today</h2>
                    <p>Join thousands of developers on structured learning paths designed to get you hired in the tech industry.</p>
                    <div className="lp-cta-buttons">
                        <Link to="/learning-paths" className="lp-btn-primary">
                            View All Paths <ArrowRight size={18} />
                        </Link>
                        <Link to="/signup" className="lp-btn-secondary">
                            Get Started Free
                        </Link>
                    </div>
                </motion.div>
            </div>

            <PathRecommenderModal isOpen={showQuiz} onClose={() => setShowQuiz(false)} />

            <Footer />
        </div>
    );
};

export default LearningPaths;
