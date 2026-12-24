import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { MonitorPlay, Activity, Cpu, Code, Shield, Cloud, Terminal, CheckCircle, BookOpen, Award, TrendingUp, Users, Star, Zap, BarChart2 } from 'lucide-react';
import './WowSections.css';

/* ── Typing text hook ── */
const useTypewriter = (texts, speed = 60, pause = 2000) => {
    const [display, setDisplay] = useState('');
    const [idx, setIdx] = useState(0);
    const [charIdx, setCharIdx] = useState(0);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const current = texts[idx];
        let timeout;
        if (!deleting && charIdx < current.length) {
            timeout = setTimeout(() => setCharIdx(c => c + 1), speed);
        } else if (!deleting && charIdx === current.length) {
            timeout = setTimeout(() => setDeleting(true), pause);
        } else if (deleting && charIdx > 0) {
            timeout = setTimeout(() => setCharIdx(c => c - 1), speed / 2);
        } else if (deleting && charIdx === 0) {
            setDeleting(false);
            setIdx(i => (i + 1) % texts.length);
        }
        setDisplay(current.slice(0, charIdx));
        return () => clearTimeout(timeout);
    }, [charIdx, deleting, idx, texts, speed, pause]);

    return display;
};

/* SECTION: Platform Preview (Glassmorphic Dashboard Mock) */
export const PlatformPreviewSection = () => {
    const [progress, setProgress] = useState(0);
    const [activeLesson, setActiveLesson] = useState(0);
    const typedCode = useTypewriter([
        'const app = express();',
        'app.use(cors());',
        'app.listen(3000);',
        'const db = mongoose.connect();',
    ], 55, 1800);

    useEffect(() => {
        // Animate progress bar
        const timer = setInterval(() => {
            setProgress(p => {
                if (p >= 78) return 78;
                return p + 1;
            });
        }, 20);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveLesson(l => (l + 1) % 4);
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    const lessons = [
        { title: 'Introduction to Node.js', done: true, duration: '12m' },
        { title: 'Express Routing & Middleware', done: true, duration: '18m' },
        { title: 'REST API Design Patterns', done: false, duration: '24m' },
        { title: 'MongoDB Integration', done: false, duration: '20m' },
    ];

    const stats = [
        { label: 'Lessons Done', value: '24/45', icon: <BookOpen size={14}/>, color: '#3b82f6' },
        { label: 'Quiz Score', value: '94%', icon: <Award size={14}/>, color: '#22c55e' },
        { label: 'Streak', value: '12 Days', icon: <Zap size={14}/>, color: '#f59e0b' },
    ];

    return (
        <section className="wow-platform-preview">
            <div className="section-container">
                <div className="section-header">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        Next-Gen Interface
                        <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h2 className="section-title-xl">Experience the <span className="gradient-text">Future</span></h2>
                    <p className="section-subtitle">A state-of-the-art learning environment designed for maximum focus and flow.</p>
                </div>
                <div className="preview-mockup-wrapper">
                    <motion.div
                        className="preview-mockup-glass"
                        initial={{ opacity: 0, y: 40, rotateX: 12 }}
                        whileInView={{ opacity: 1, y: 0, rotateX: 8 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {/* Browser Chrome */}
                        <div className="preview-mockup-header">
                            <div className="mock-dots"><span/><span/><span/></div>
                            <div className="mock-url">learn.fullstackacademy.com/courses/node-js-api-development</div>
                            <div className="mock-header-actions">
                                <div className="mock-wifi-dot" />
                                <div className="mock-signal-bars"><span/><span/><span/></div>
                            </div>
                        </div>

                        {/* Dashboard Body */}
                        <div className="preview-mockup-body">
                            {/* Sidebar */}
                            <div className="mock-sidebar">
                                <div className="mock-sidebar-logo">
                                    <div className="mock-logo-dot" />
                                    <span>FullStack</span>
                                </div>
                                <div className="mock-sidebar-divider" />
                                {['Dashboard', 'My Courses', 'Certificates', 'Progress', 'Community'].map((item, i) => (
                                    <div key={item} className={`mock-nav-item-rich ${i === 1 ? 'active' : ''}`}>
                                        <div className="mock-nav-icon" />
                                        <span>{item}</span>
                                    </div>
                                ))}
                                <div className="mock-sidebar-spacer" />
                                <div className="mock-user-avatar-mini">
                                    <div className="mock-avatar-circle">M</div>
                                    <div className="mock-user-info">
                                        <div className="mock-user-name-line" />
                                        <div className="mock-user-role-line" />
                                    </div>
                                </div>
                            </div>

                            {/* Main Content */}
                            <div className="mock-content">
                                {/* Top Bar */}
                                <div className="mock-topbar">
                                    <div className="mock-breadcrumb">
                                        <span className="mock-bc-dim">My Courses</span>
                                        <span className="mock-bc-sep">›</span>
                                        <span className="mock-bc-active">Node.js API Development</span>
                                    </div>
                                    <div className="mock-topbar-right">
                                        <div className="mock-notif-dot" />
                                        <div className="mock-avatar-sm">M</div>
                                    </div>
                                </div>

                                {/* Content Grid */}
                                <div className="mock-content-grid">
                                    {/* Video Player */}
                                    <div className="mock-video-player">
                                        <div className="mock-video-bg">
                                            <div className="mock-code-overlay">
                                                <div className="mock-code-line"><span className="mc-kw">const</span> <span className="mc-var">app</span> = <span className="mc-fn">express</span>()</div>
                                                <div className="mock-code-line"><span className="mc-kw">app</span>.<span className="mc-fn">use</span>(<span className="mc-str">cors</span>())</div>
                                                <div className="mock-code-line mc-typing"><span className="mc-kw">{typedCode}</span><span className="mock-cursor">|</span></div>
                                                <div className="mock-code-line"><span className="mc-cm">// REST API ready</span></div>
                                            </div>
                                        </div>
                                        <div className="mock-play-overlay">
                                            <div className="mock-play-btn">
                                                <MonitorPlay size={22} />
                                            </div>
                                            <div className="mock-video-info">
                                                <span className="mock-video-title">Lesson 3: REST API Patterns</span>
                                                <span className="mock-video-dur">24:00</span>
                                            </div>
                                        </div>
                                        <div className="mock-progress-bar-wrap">
                                            <div className="mock-video-progress" style={{ width: '42%' }} />
                                        </div>
                                    </div>

                                    {/* Right Panel */}
                                    <div className="mock-right-panel">
                                        {/* Progress Ring */}
                                        <div className="mock-progress-card">
                                            <div className="mock-progress-ring">
                                                <svg width="64" height="64" viewBox="0 0 64 64">
                                                    <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5"/>
                                                    <circle cx="32" cy="32" r="26" fill="none" stroke="url(#pg)" strokeWidth="5"
                                                        strokeDasharray={`${2 * Math.PI * 26}`}
                                                        strokeDashoffset={`${2 * Math.PI * 26 * (1 - progress / 100)}`}
                                                        strokeLinecap="round"
                                                        transform="rotate(-90 32 32)"
                                                        style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                                                    />
                                                    <defs>
                                                        <linearGradient id="pg" x1="0" y1="0" x2="1" y2="0">
                                                            <stop offset="0%" stopColor="#3b82f6"/>
                                                            <stop offset="100%" stopColor="#8b5cf6"/>
                                                        </linearGradient>
                                                    </defs>
                                                </svg>
                                                <div className="mock-ring-pct">{progress}%</div>
                                            </div>
                                            <div className="mock-progress-info">
                                                <div className="mock-prog-title">Course Progress</div>
                                                <div className="mock-prog-sub">24 of 45 lessons</div>
                                            </div>
                                        </div>

                                        {/* Stats */}
                                        <div className="mock-stats-mini">
                                            {stats.map((s, i) => (
                                                <div key={i} className="mock-stat-mini" style={{ '--sc': s.color }}>
                                                    <span className="mock-stat-icon" style={{ color: s.color }}>{s.icon}</span>
                                                    <div>
                                                        <div className="mock-stat-val">{s.value}</div>
                                                        <div className="mock-stat-lbl">{s.label}</div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Lesson List */}
                                        <div className="mock-lessons-card">
                                            <div className="mock-lessons-title">Course Lessons</div>
                                            {lessons.map((l, i) => (
                                                <div key={i} className={`mock-lesson-item ${activeLesson === i ? 'active-lesson' : ''}`}>
                                                    <div className={`mock-lesson-check ${l.done ? 'done' : ''}`}>
                                                        {l.done ? <CheckCircle size={12}/> : <span>{i + 1}</span>}
                                                    </div>
                                                    <div className="mock-lesson-text">{l.title}</div>
                                                    <div className="mock-lesson-dur">{l.duration}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mock-glow-orb orb-1"></div>
                        <div className="mock-glow-orb orb-2"></div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

/* SECTION: Live Activity Feed */
export const LiveActivitySection = () => {
    const activities = [
        { user: 'Ahmed M.', action: 'enrolled in', course: 'React Pro', time: 'Just now', color: '#3b82f6' },
        { user: 'Sarah K.', action: 'completed', course: 'Ethical Hacking', time: '2 mins ago', color: '#22c55e' },
        { user: 'John D.', action: 'earned certificate in', course: 'Node.js APIs', time: '5 mins ago', color: '#f59e0b' },
        { user: 'Fatima A.', action: 'enrolled in', course: 'Python for Data Science', time: '12 mins ago', color: '#a855f7' },
        { user: 'Ali Y.', action: 'completed lesson in', course: 'AWS Cloud', time: '15 mins ago', color: '#06b6d4' },
    ];
    
    return (
        <section className="wow-live-activity">
            <div className="section-container">
                <div className="activity-grid">
                    <div className="activity-text">
                        <div className="live-badge-wrap">
                            <span className="live-dot"></span>
                            Live Platform Activity
                        </div>
                        <h2 className="section-title-xl">A Thriving <span className="gradient-text">Global Community</span></h2>
                        <p className="section-subtitle">Thousands of students are learning, building, and advancing their careers right now.</p>
                    </div>
                    <div className="activity-feed">
                        {activities.map((act, i) => (
                            <motion.div 
                                key={i}
                                className="activity-item"
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15, duration: 0.5 }}
                            >
                                <div className="activity-icon" style={{ background: `${act.color}18`, borderColor: `${act.color}30`, color: act.color }}><Activity size={16} /></div>
                                <div className="activity-content">
                                    <span className="act-user">{act.user}</span> {act.action} <span className="act-course" style={{ color: act.color }}>{act.course}</span>
                                </div>
                                <div className="activity-time">{act.time}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

/* SECTION: Tech Stack (GSAP Marquee / Floating) */
export const TechStackSection = () => {
    const stackRef = useRef(null);
    const icons = [
        { icon: Code, name: 'React', color: '#61dafb' },
        { icon: Terminal, name: 'Node.js', color: '#68a063' },
        { icon: Cpu, name: 'Python', color: '#3776ab' },
        { icon: Shield, name: 'CyberSec', color: '#ef4444' },
        { icon: Cloud, name: 'AWS', color: '#ff9900' },
        { icon: Terminal, name: 'Docker', color: '#2496ed' },
        { icon: Code, name: 'MongoDB', color: '#47a248' },
        { icon: CheckCircle, name: 'PostgreSQL', color: '#336791' },
    ];

    useEffect(() => {
        if (!stackRef.current) return;
        const ctx = gsap.context(() => {
            gsap.to('.tech-icon-card', {
                y: -15,
                stagger: { each: 0.2, yoyo: true, repeat: -1 },
                ease: "sine.inOut",
                duration: 2
            });
        }, stackRef);
        return () => ctx.revert();
    }, []);

    return (
        <section className="wow-tech-stack" ref={stackRef}>
            <div className="section-container">
                <div className="section-header">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        Industry Standards
                        <span className="eyebrow-line" style={{ transform: 'rotate(180deg)' }} />
                    </div>
                    <h2 className="section-title-xl">Master the <span className="gradient-text">Modern Stack</span></h2>
                    <p className="section-subtitle" style={{ textAlign: 'center' }}>Learn the exact technologies used by top tech companies worldwide.</p>
                </div>
                <div className="tech-stack-flex">
                    {icons.map((item, i) => (
                        <div key={i} className="tech-icon-card">
                            <div className="tech-icon-inner" style={{ '--tech-color': item.color }}>
                                <item.icon size={32} style={{ color: item.color }} />
                            </div>
                            <span>{item.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
