import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import { Search, Users, Award, BookOpen, Star, ArrowRight, Code, Globe, Shield, Terminal, Zap, CheckCircle, Database, X, Mail, Linkedin, Github, BarChart2, GraduationCap, Clock } from 'lucide-react';
import { instructorsAPI } from '../../services/api';
import FacultyApplicationModal from '../../components/common/FacultyApplicationModal';
import { PremiumParticles } from '../../components/common/PremiumParticles';
import './Instructors.css';

/* ── Hero Background Animation ───────────────────────────────── */
const InstructorsHeroBG = () => (
    <div className="inst-hero-bg">
        <PremiumParticles particleCount={85} colors={["#3b82f6", "#8b5cf6", "#06b6d4", "#ec4899"]} />
        {/* Floating code snippets */}
        <div className="inst-float-el inst-fe-1">const skills = [...]</div>
        <div className="inst-float-el inst-fe-2">{'{ mentor: "expert" }'}</div>
        <div className="inst-float-el inst-fe-3">async teach() {'{}'}</div>
        <div className="inst-float-el inst-fe-4">npm install knowledge</div>
        <div className="inst-float-el inst-fe-5">git commit -m "teach"</div>
        {/* Orbiting rings */}
        <div className="inst-orbit inst-orbit-1" />
        <div className="inst-orbit inst-orbit-2" />
        <div className="inst-orbit inst-orbit-3" />
        {/* Dots grid */}
        <div className="inst-dots-grid" />
        {/* Glow orbs */}
        <div className="inst-bg-orb inst-orb-blue" />
        <div className="inst-bg-orb inst-orb-purple" />
        <div className="inst-bg-orb inst-orb-cyan" />
    </div>
);

/* ── Instructor Profile Modal ─────────────────────────────────── */
const DEPT_COLORS = {
    'Software Engineering': { color: '#3b82f6', gradient: 'linear-gradient(135deg,#1d4ed8,#7c3aed)', bg: 'rgba(59,130,246,0.08)' },
    'Data & AI':            { color: '#a855f7', gradient: 'linear-gradient(135deg,#7c3aed,#ec4899)', bg: 'rgba(168,85,247,0.08)' },
    'Cybersecurity':        { color: '#ef4444', gradient: 'linear-gradient(135deg,#dc2626,#f97316)', bg: 'rgba(239,68,68,0.08)' },
    'Cloud Computing':      { color: '#06b6d4', gradient: 'linear-gradient(135deg,#0284c7,#10b981)', bg: 'rgba(6,182,212,0.08)' },
    'Design & UI':          { color: '#ec4899', gradient: 'linear-gradient(135deg,#db2777,#f97316)', bg: 'rgba(236,72,153,0.08)' },
    'Mobile Dev':           { color: '#f97316', gradient: 'linear-gradient(135deg,#ea580c,#eab308)', bg: 'rgba(249,115,22,0.08)' },
};
const getDeptStyle = (dept) => DEPT_COLORS[dept] || { color: '#3b82f6', gradient: 'linear-gradient(135deg,#1d4ed8,#7c3aed)', bg: 'rgba(59,130,246,0.08)' };

const PROFILE_TABS = ['Profile', 'Courses', 'Achievements'];

const InstructorProfileModal = ({ instructor, onClose }) => {
    const [activeTab, setActiveTab] = useState('Profile');
    if (!instructor) return null;
    const ds = getDeptStyle(instructor.department);

    return (
        <AnimatePresence>
            <motion.div
                className="ipm-backdrop"
                onClick={onClose}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
            >
                <motion.div
                    className="ipm-card"
                    onClick={e => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.88, y: 40 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                    {/* Accent bar */}
                    <div className="ipm-accent" style={{ background: ds.gradient }} />

                    {/* Close */}
                    <button className="ipm-close" onClick={onClose}><X size={16} /></button>

                    {/* Hero Header */}
                    <div className="ipm-hero" style={{ background: `${ds.bg}` }}>
                        <div className="ipm-hero-glow" style={{ background: ds.gradient }} />
                        <div className="ipm-avatar-wrap" style={{ background: ds.gradient }}>
                            <div className="ipm-avatar-inner">
                                {instructor.name?.[0] || 'I'}
                            </div>
                        </div>
                        <div className="ipm-hero-info">
                            <div className="ipm-dept-tag" style={{ color: ds.color, background: `${ds.color}15`, borderColor: `${ds.color}30` }}>
                                {instructor.department}
                            </div>
                            <h2 className="ipm-name">{instructor.name}</h2>
                            <p className="ipm-title-text" style={{ color: ds.color }}>{instructor.title}</p>
                            <div className="ipm-quick-stats">
                                <div className="ipm-qstat">
                                    <Star size={13} fill="#f59e0b" color="#f59e0b" />
                                    <span>{instructor.rating}</span>
                                </div>
                                <div className="ipm-qstat-sep" />
                                <div className="ipm-qstat">
                                    <Users size={13} />
                                    <span>{instructor.students} Students</span>
                                </div>
                                <div className="ipm-qstat-sep" />
                                <div className="ipm-qstat">
                                    <BookOpen size={13} />
                                    <span>{instructor.coursesCount} Courses</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="ipm-tabs">
                        {PROFILE_TABS.map(tab => (
                            <button
                                key={tab}
                                className={`ipm-tab ${activeTab === tab ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab)}
                                style={activeTab === tab ? { color: ds.color, borderColor: ds.color, background: `${ds.color}10` } : {}}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="ipm-content">
                        {activeTab === 'Profile' && (
                            <div className="ipm-profile-tab">
                                <div className="ipm-bio-section">
                                    <h4 className="ipm-section-title">About</h4>
                                    <p className="ipm-bio-text">{instructor.bio}</p>
                                </div>
                                <div className="ipm-skills-section">
                                    <h4 className="ipm-section-title">Expertise & Skills</h4>
                                    <div className="ipm-skills-grid">
                                        {(instructor.skills || []).map(skill => (
                                            <div key={skill} className="ipm-skill-chip" style={{ borderColor: `${ds.color}30`, color: ds.color, background: `${ds.color}08` }}>
                                                {skill}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="ipm-stats-grid">
                                    {[
                                        { icon: <Star size={18} fill="#f59e0b" color="#f59e0b" />, val: instructor.rating, lbl: 'Avg Rating' },
                                        { icon: <Users size={18} style={{ color: ds.color }} />, val: instructor.students, lbl: 'Students' },
                                        { icon: <BookOpen size={18} style={{ color: '#22c55e' }} />, val: instructor.coursesCount, lbl: 'Courses' },
                                        { icon: <Award size={18} style={{ color: '#f97316' }} />, val: '4.9', lbl: 'Reputation' },
                                    ].map((s, i) => (
                                        <div key={i} className="ipm-stat-card">
                                            {s.icon}
                                            <div className="ipm-stat-val">{s.val}</div>
                                            <div className="ipm-stat-lbl">{s.lbl}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Courses' && (
                            <div className="ipm-courses-tab">
                                <p className="ipm-empty-note">📚 All courses by {instructor.name?.split(' ')[0]} are available in the Courses section.</p>
                                <div className="ipm-course-preview-list">
                                    {[
                                        { title: `Advanced ${instructor.department || 'Programming'} Masterclass`, level: 'Advanced', lessons: 42 },
                                        { title: `${instructor.department || 'Web'} Fundamentals Bootcamp`, level: 'Beginner', lessons: 28 },
                                        { title: `${instructor.department || 'Tech'} Project Workshop`, level: 'Intermediate', lessons: 18 },
                                    ].map((c, i) => (
                                        <div key={i} className="ipm-course-item">
                                            <div className="ipm-course-icon" style={{ background: `${ds.color}15`, color: ds.color }}>
                                                <BookOpen size={16} />
                                            </div>
                                            <div className="ipm-course-info">
                                                <div className="ipm-course-title">{c.title}</div>
                                                <div className="ipm-course-meta">
                                                    <span>{c.level}</span>
                                                    <span>•</span>
                                                    <span>{c.lessons} lessons</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'Achievements' && (
                            <div className="ipm-achievements-tab">
                                {[
                                    { icon: '🏆', title: 'Top Instructor 2025', desc: 'Ranked in top 5% of instructors globally on the platform.' },
                                    { icon: '⭐', title: 'Excellence Award', desc: 'Maintained a 4.8+ rating across all published courses.' },
                                    { icon: '🎓', title: 'Certified Expert', desc: `Recognized ${instructor.department} specialist with verified credentials.` },
                                    { icon: '🚀', title: 'Community Leader', desc: 'Helped over 500 students in community discussions.' },
                                ].map((a, i) => (
                                    <div key={i} className="ipm-achievement-card">
                                        <div className="ipm-ach-emoji">{a.icon}</div>
                                        <div>
                                            <div className="ipm-ach-title">{a.title}</div>
                                            <div className="ipm-ach-desc">{a.desc}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="ipm-footer">
                        <div className="ipm-social-row">
                            {[
                                { icon: <Github size={16} />, label: 'GitHub' },
                                { icon: <Linkedin size={16} />, label: 'LinkedIn' },
                                { icon: <Mail size={16} />, label: 'Email' },
                            ].map(s => (
                                <button key={s.label} className="ipm-social-btn" title={s.label}
                                    style={{ '--scolor': ds.color }}>
                                    {s.icon}
                                </button>
                            ))}
                        </div>
                        <button className="ipm-contact-btn" style={{ background: ds.gradient }}>
                            Contact {instructor.name?.split(' ')[0]} <ArrowRight size={15} />
                        </button>
                    </div>

                    {/* Glow */}
                    <div className="ipm-glow" style={{ background: ds.gradient }} />
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

/* ── Icon helpers ──────────────────────────────────────────────── */
const getIcon = (name, size = 13) => {
    const props = { size };
    switch (name) {
        case 'Code':     return <Code {...props} />;
        case 'Terminal': return <Terminal {...props} />;
        case 'Shield':   return <Shield {...props} />;
        case 'Globe':    return <Globe {...props} />;
        case 'Zap':      return <Zap {...props} />;
        case 'Award':    return <Award {...props} />;
        case 'Database': return <Database {...props} />;
        default:         return <Star {...props} />;
    }
};
const getLargeIcon = (name) => getIcon(name, 36);

/* ── Main Component ─────────────────────────────────────────────── */
const Instructors = ({ user, onLogout }) => {
    const [searchTerm, setSearchTerm]         = useState('');
    const [activeFilter, setActiveFilter]     = useState('All');
    const [scrollProgress, setScrollProgress] = useState(0);
    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [selectedInstructor, setSelectedInstructor] = useState(null);

    const [instructors, setInstructors]       = useState([]);
    const [loading, setLoading]               = useState(true);

    useEffect(() => {
        window.scrollTo(0, 0);
        const handleScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
        };
        window.addEventListener('scroll', handleScroll);
        const fetchInstructors = async () => {
            try {
                const res = await instructorsAPI.getAll();
                setInstructors(res.data.data);
            } catch (err) {
                console.error('Failed to load instructors', err);
            } finally {
                setLoading(false);
            }
        };
        fetchInstructors();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const filters = ['All', 'Software Engineering', 'Data & AI', 'Cybersecurity', 'Cloud Computing', 'Design & UI', 'Mobile Dev'];

    const filteredInstructors = instructors.filter(inst => {
        const matchesSearch = inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              inst.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = activeFilter === 'All' || inst.department === activeFilter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="instructors-page">
            <div className="prem-scroll-progress">
                <div className="prem-scroll-bar" style={{ width: `${scrollProgress}%` }} />
            </div>

            <Navbar user={user} onLogout={onLogout} />

            <main className="instructors-main">
                {/* ── HERO ────────────────────────── */}
                <section className="instructors-hero container">
                    <InstructorsHeroBG />
                    <div className="inst-hero-content">
                        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="hero-badge-global">
                            <span className="hero-badge-dot" />
                            Elite Faculty
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1, duration: 0.8 }}
                        >
                            Learn from Industry <br/>
                            <span className="text-gradient">
                                <Typewriter words={['Legends.', 'Pioneers.', 'Visionaries.', 'Leaders.']} typingSpeed={80} deletingSpeed={50} pauseDelay={2200} />
                            </span>
                        </motion.h1>
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}>
                            Meet your mentors: the top 1% of global engineers, architects, and scientists who are actively building the future of technology today.
                        </motion.p>
                        <motion.div className="inst-hero-stats" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
                            <div className="inst-stat"><span>15+</span><p>Expert Instructors</p></div>
                            <div className="inst-stat-dot" />
                            <div className="inst-stat"><span>25K+</span><p>Students Taught</p></div>
                            <div className="inst-stat-dot" />
                            <div className="inst-stat"><span>4.9★</span><p>Average Rating</p></div>
                        </motion.div>
                    </div>
                </section>

                {/* ── SEARCH & FILTER ─────────────── */}
                <section className="search-filter-section container">
                    <div className="search-input-wrapper">
                        <Search className="search-icon-abs" size={22} />
                        <input
                            type="text"
                            className="inst-search-input"
                            placeholder="Search by name, title, or expertise..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="filter-tabs">
                        {filters.map(f => (
                            <button
                                key={f}
                                className={`filter-tab ${activeFilter === f ? 'active' : ''}`}
                                onClick={() => setActiveFilter(f)}
                            >{f}</button>
                        ))}
                    </div>
                </section>

                {/* ── INSTRUCTORS GRID ─────────────── */}
                <section className="instructors-grid container">
                    {loading ? (
                        <div className="loading-state">
                            <div className="inst-loading-ring" />
                            Loading elite faculty...
                        </div>
                    ) : filteredInstructors.length === 0 ? (
                        <div className="loading-state">No instructors found matching your criteria.</div>
                    ) : (
                        <AnimatePresence mode="popLayout">
                            {filteredInstructors.map((inst, index) => {
                                const ds = getDeptStyle(inst.department);
                                return (
                                    <motion.div
                                        key={inst._id || index}
                                        className="instructor-card"
                                        initial={{ opacity: 0, y: 30 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.6, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                                    >
                                        <div className="inst-card-spotlight" />
                                        <div className="inst-card-accent" style={{ background: ds.gradient }} />

                                        <div className="inst-card-topbar">
                                            <div className="inst-avatar-icon-box" style={{ background: `${ds.color}15`, borderColor: `${ds.color}30` }}>
                                                <div className="avatar-icon-glow" style={{ background: ds.gradient }} />
                                                <div style={{ color: ds.color }}>{getLargeIcon(inst.specialtyIcon)}</div>
                                            </div>
                                            <div className="inst-dept-badge" style={{ color: ds.color, background: `${ds.color}12`, borderColor: `${ds.color}30` }}>
                                                {inst.department}
                                            </div>
                                        </div>

                                        <div className="inst-body">
                                            <div className="inst-name-row">
                                                <h3 className="inst-name">{inst.name}</h3>
                                                <CheckCircle size={16} color={ds.color} fill={`${ds.color}20`} />
                                            </div>
                                            <h4 className="inst-title" style={{ color: ds.color }}>{inst.title}</h4>
                                            <p className="inst-bio">{inst.bio}</p>

                                            <div className="inst-skills">
                                                {(inst.skills || []).slice(0, 4).map(s => (
                                                    <span key={s} className="inst-skill-pill">{s}</span>
                                                ))}
                                            </div>

                                            <div className="inst-metrics">
                                                <div className="inst-metric">
                                                    <Star className="text-yellow-400" size={14} fill="#facc15" />
                                                    <span>{inst.rating}</span>
                                                </div>
                                                <div className="inst-metric-dot" />
                                                <div className="inst-metric">
                                                    <Users size={14} />
                                                    <span>{inst.students} Students</span>
                                                </div>
                                                <div className="inst-metric-dot" />
                                                <div className="inst-metric">
                                                    <BookOpen size={14} />
                                                    <span>{inst.coursesCount} Courses</span>
                                                </div>
                                            </div>

                                            <button
                                                className="inst-cta-btn"
                                                onClick={() => setSelectedInstructor(inst)}
                                                style={{ background: ds.gradient }}
                                            >
                                                View Full Profile <ArrowRight size={15} className="inst-cta-arrow" />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    )}
                </section>

                {/* ── CTA ──────────────────────────── */}
                <section className="premium-cta container">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="inst-cta-card"
                    >
                        <div className="cta-glow-bg" />
                        <div className="cta-content">
                            <h2 className="cta-title">Become an Instructor</h2>
                            <p className="cta-text">
                                We're always looking for industry practitioners who want to give back. Share your production experience, shape the next generation of engineers, and earn globally.
                            </p>
                            <div className="cta-actions">
                                <motion.button
                                    className="fac-apply-btn no-gradient"
                                    onClick={() => setApplyModalOpen(true)}
                                    whileHover={{ scale: 1.03, y: -3 }}
                                    whileTap={{ scale: 0.97 }}
                                >
                                    <span className="fac-apply-btn-inner">
                                        Apply for Faculty Position
                                        <CheckCircle size={20} />
                                    </span>
                                    <span className="fac-apply-shimmer" />
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                </section>
            </main>

            <Footer />

            <FacultyApplicationModal
                isOpen={applyModalOpen}
                onClose={() => setApplyModalOpen(false)}
            />

            <InstructorProfileModal
                instructor={selectedInstructor}
                onClose={() => setSelectedInstructor(null)}
            />
        </div>
    );
};

export default Instructors;
