import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { usersAPI, gamificationAPI, aiAPI, recycleBinAPI } from '../../../services/api';
import toast from 'react-hot-toast';
import {
    BookOpen, CheckCircle, Award, Play,
    TrendingUp, Zap, ArrowRight, User,
    Clock, Shield, Settings, ChevronRight,
    Star, Flame, Target, BarChart2, Quote,
    Brain, Send, Loader2, Sparkles, MessageSquare, RefreshCw, Trash2, ShoppingBag
} from 'lucide-react';

import PomodoroTimer from './components/PomodoroTimer';
import DailyQuestsWidget from './components/DailyQuestsWidget';
import AIFlashcardsWidget from './components/AIFlashcardsWidget';
import AIMockExamWidget from './components/AIMockExamWidget';
import SkillRadarWidget from './components/SkillRadarWidget';
import PeerStudyHub from './components/PeerStudyHub';
import XpMarketplaceModal from './components/XpMarketplaceModal';
import StudentProjectsWidget from './components/StudentProjectsWidget';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        if (!inView || target === 0) return;
        let start = 0;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setVal(target); clearInterval(timer); }
            else setVal(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);
    return { val, ref };
}

/* ─── Stat Card ─────────────────────────────────────────── */
const StatCard = ({ icon, label, sublabel, value, color, delay = 0, suffix = '' }) => {
    const { val, ref } = useCountUp(typeof value === 'number' ? value : 0);
    const displayVal = typeof value === 'number' ? val : value;
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay, type: 'spring', stiffness: 240, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            style={{
                padding: '24px 20px', borderRadius: 24, flex: '1 1 160px', minWidth: 160,
                background: `linear-gradient(145deg, ${color}12 0%, rgba(2,6,23,0.55) 100%)`,
                border: `1px solid ${color}28`,
                boxShadow: `0 12px 40px ${color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                backdropFilter: 'blur(14px)',
                position: 'relative', overflow: 'hidden',
                cursor: 'default', transition: 'all 0.25s ease'
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
            />
            <div style={{ color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>
                {icon}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                {displayVal}{suffix}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{label}</div>
            {sublabel && <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{sublabel}</div>}
        </motion.div>
    );
};

/* ─── Animated Progress Bar ─────────────────────────────── */
const GlowProgressBar = ({ value, color = '#0563f3', label, sub }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    return (
        <div ref={ref}>
            {label && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{label}</span>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color }}>{value}%</span>
                </div>
            )}
            <div style={{ height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'visible', position: 'relative' }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: inView ? `${Math.min(value, 100)}%` : 0 }}
                    transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
                    style={{
                        height: '100%', borderRadius: 999,
                        background: `linear-gradient(90deg, ${color}aa, ${color})`,
                        boxShadow: `0 0 12px ${color}80, 0 0 4px ${color}`,
                        position: 'relative',
                    }}
                >
                    <div style={{ position: 'absolute', right: -2, top: '50%', transform: 'translateY(-50%)', width: 12, height: 12, borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}, 0 0 16px ${color}80` }} />
                </motion.div>
            </div>
            {sub && <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)', marginTop: 6 }}>{sub}</div>}
        </div>
    );
};

/* ─── Course Thumb ──────────────────────────────────────── */
const CourseThumb = ({ src, alt }) => {
    const fallback = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80';
    return (
        <img src={src || fallback} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy"
            onError={(e) => { e.target.src = fallback; }} />
    );
};

/* ─── Live Clock ─────────────────────────────────────────── */
const LiveClock = () => {
    const [time, setTime] = useState(new Date());
    useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);
    return (
        <div style={{ fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.3)', letterSpacing: '1.5px', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Clock size={11}/> {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
    );
};

/* ─── Daily Quote ────────────────────────────────────────── */
const QUOTES = [
    { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
    { text: 'Learning is not attained by chance; it must be sought with ardor.', author: 'Abigail Adams' },
    { text: 'Education is the most powerful weapon to change the world.', author: 'Nelson Mandela' },
    { text: 'The beautiful thing about learning is nobody can take it from you.', author: 'B.B. King' },
    { text: 'An investment in knowledge pays the best interest.', author: 'Benjamin Franklin' },
    { text: 'The more that you read, the more things you will know.', author: 'Dr. Seuss' },
    { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi' },
];
const DailyQuote = () => {
    const q = QUOTES[new Date().getDay() % QUOTES.length];
    return (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            whileHover={{ y: -4 }}
            style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(5,99,243,0.04))', borderRadius: 20, border: '1px solid rgba(139,92,246,0.15)', position: 'relative', overflow: 'hidden', transition: 'all 0.3s' }}>
            <motion.div animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 4, repeat: Infinity }}
                style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)', pointerEvents: 'none' }}/>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}><Quote size={13}/></div>
                <span style={{ fontSize: '0.67rem', fontWeight: 900, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Daily Motivation</span>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: '0.87rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.65, fontWeight: 600, fontStyle: 'italic' }}>&#8220;{q.text}&#8221;</p>
            <div style={{ fontSize: '0.7rem', color: '#8b5cf6', fontWeight: 800 }}>&#8212; {q.author}</div>
        </motion.div>
    );
};

/* ─── Recycle Bin Widget ────────────────────────────────── */
const RecycleBinWidget = ({ count, onClick }) => {
    const hasItems = count > 0;
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.4,0,0.2,1] }}
            whileHover={{ y: -6, scale: 1.015, transition: { duration: 0.25 } }}
            onClick={onClick}
            style={{
                background: 'rgba(255,255,255,0.025)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: 28,
                padding: '22px 24px',
                border: hasItems ? '1px solid rgba(244,63,94,0.3)' : '1px solid rgba(255,255,255,0.07)',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: hasItems ? '0 8px 32px rgba(244,63,94,0.12)' : '0 4px 20px rgba(0,0,0,0.15)',
                transition: 'border-color 0.3s, box-shadow 0.3s'
            }}
        >
            {/* Top shine */}
            <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'linear-gradient(90deg, transparent, rgba(244,63,94,0.5), rgba(99,102,241,0.4), transparent)', pointerEvents:'none' }} />
            {/* Ambient glow */}
            <div style={{ position:'absolute', top:-50, right:-50, width:180, height:180, borderRadius:'50%', background:'radial-gradient(circle, rgba(244,63,94,0.12) 0%, transparent 70%)', pointerEvents:'none' }} />

            <div style={{ display:'flex', alignItems:'center', gap:18 }}>
                {/* Icon with spinning ring */}
                <div style={{ position:'relative', flexShrink:0 }}>
                    <div style={{ width:60, height:60, borderRadius:18, background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.25)', display:'flex', alignItems:'center', justifyContent:'center', color:'#f43f5e', boxShadow:'0 8px 24px rgba(244,63,94,0.2)', position:'relative', zIndex:1 }}>
                        <motion.div animate={hasItems ? { rotate: 360 } : {}} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}>
                            <Trash2 size={26} />
                        </motion.div>
                    </div>
                    {hasItems && (
                        <motion.div
                            animate={{ scale: [1, 1.3, 1], opacity: [0.7, 0, 0.7] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            style={{ position:'absolute', inset:-6, borderRadius:22, border:'2px solid rgba(244,63,94,0.5)', zIndex:0 }}
                        />
                    )}
                </div>

                {/* Text */}
                <div style={{ flex:1 }}>
                    <div style={{ fontSize:'0.68rem', fontWeight:800, textTransform:'uppercase', letterSpacing:'1.5px', color:'rgba(255,255,255,0.35)', marginBottom:5 }}>Recycle Bin</div>
                    <div style={{ display:'flex', alignItems:'baseline', gap:6 }}>
                        <motion.span
                            key={count}
                            initial={{ scale:1.4, opacity:0 }}
                            animate={{ scale:1, opacity:1 }}
                            style={{ fontSize:'2rem', fontWeight:900, color: hasItems ? '#f43f5e' : 'rgba(255,255,255,0.5)', letterSpacing:'-1px', lineHeight:1 }}
                        >
                            {count}
                        </motion.span>
                        <span style={{ fontSize:'0.85rem', color:'rgba(255,255,255,0.4)', fontWeight:600 }}>
                            {count === 1 ? 'deleted item' : 'deleted items'}
                        </span>
                    </div>
                    <div style={{ marginTop:8, fontSize:'0.72rem', color: hasItems ? 'rgba(244,63,94,0.7)' : 'rgba(255,255,255,0.25)', fontWeight:600 }}>
                        {hasItems ? '⚠ Items will be purged after 30 days' : '✓ Your trash is clean'}
                    </div>
                </div>

                {/* Arrow with badge */}
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0 }}>
                    {hasItems && (
                        <motion.div
                            animate={{ scale: [1, 1.15, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            style={{ background:'#f43f5e', color:'#fff', fontSize:'0.65rem', fontWeight:900, padding:'3px 9px', borderRadius:20, boxShadow:'0 4px 12px rgba(244,63,94,0.4)' }}
                        >
                            {count}
                        </motion.div>
                    )}
                    <ChevronRight size={18} color="rgba(255,255,255,0.3)" />
                </div>
            </div>

            {hasItems && (
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1, delay: 0.3 }}
                    style={{ height:2, background:'linear-gradient(90deg, rgba(244,63,94,0.8), rgba(99,102,241,0.5), transparent)', borderRadius:2, marginTop:16 }}
                />
            )}
        </motion.div>
    );
};

/* ─────────────────── CONFIG ─────────────────── */
const LEVEL_CONFIG = {
    beginner: { label: 'Beginner', color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)' },
    intermediate: { label: 'Intermediate', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)' },
    advanced: { label: 'Advanced', color: '#f43f5e', bg: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.25)' },
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
const StudentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [xpData, setXpData] = useState(null);
    const [loading, setLoading] = useState(true);

    // NeuroLearn AI States
    const [aiTab, setAiTab] = useState('path'); // 'path' or 'socratic'
    const [studyPlan, setStudyPlan] = useState('');
    const [generatingPlan, setGeneratingPlan] = useState(false);
    const [socraticQuery, setSocraticQuery] = useState('');
    const [socraticChat, setSocraticChat] = useState([]);
    const [generatingSocratic, setGeneratingSocratic] = useState(false);
    const [deletedCount, setDeletedCount] = useState(0);
    const [isStoreOpen, setIsStoreOpen] = useState(false);

    const handleXpEarned = (amount) => {
        setXpData(prev => {
            const currentTotal = prev?.totalXP || 0;
            const currentLevelXP = (prev?.currentLevelXP || 0) + amount;
            return {
                ...(prev || {}),
                totalXP: Math.max(0, currentTotal + amount),
                currentLevelXP: Math.max(0, currentLevelXP),
            };
        });
    };

    // Markdown Parser Helpers
    const parseInlineMarkdown = (text) => {
        if (!text) return '';
        const boldRegex = /\*\*(.*?)\*\*/g;
        let parts = [];
        let lastIndex = 0;
        let match;
        
        while ((match = boldRegex.exec(text)) !== null) {
            if (match.index > lastIndex) {
                parts.push(text.substring(lastIndex, match.index));
            }
            parts.push(<strong key={match.index} style={{ color: '#fff', fontWeight: 800 }}>{match[1]}</strong>);
            lastIndex = boldRegex.lastIndex;
        }
        if (lastIndex < text.length) {
            parts.push(text.substring(lastIndex));
        }
        
        const codeRegex = /`(.*?)`/g;
        let parsedText = parts.map((part, i) => {
            if (typeof part !== 'string') return part;
            let subParts = [];
            let subLast = 0;
            let subMatch;
            while ((subMatch = codeRegex.exec(part)) !== null) {
                if (subMatch.index > subLast) {
                    subParts.push(part.substring(subLast, subMatch.index));
                }
                subParts.push(<code key={subMatch.index} style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: 4, fontFamily: 'monospace', color: '#60a5fa', fontSize: '0.82rem' }}>{subMatch[1]}</code>);
                subLast = codeRegex.lastIndex;
            }
            if (subLast < part.length) {
                subParts.push(part.substring(subLast));
            }
            return subParts.length > 0 ? subParts : part;
        });

        return parsedText.length > 0 ? parsedText : text;
    };

    const renderMarkdown = (text) => {
        if (!text) return null;
        const lines = text.split('\n');
        return lines.map((line, idx) => {
            let trimmed = line.trim();
            if (trimmed.startsWith('###')) {
                return <h4 key={idx} style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 800, marginTop: 16, marginBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 6 }}>{trimmed.replace('###', '').trim()}</h4>;
            }
            if (trimmed.startsWith('##')) {
                return <h3 key={idx} style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 800, marginTop: 20, marginBottom: 10 }}>{trimmed.replace('##', '').trim()}</h3>;
            }
            if (trimmed.startsWith('#')) {
                return <h2 key={idx} style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 900, marginTop: 24, marginBottom: 12 }}>{trimmed.replace('#', '').trim()}</h2>;
            }
            if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
                return <li key={idx} style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem', marginLeft: 16, marginBottom: 6, lineHeight: 1.5 }}>{parseInlineMarkdown(trimmed.substring(1).trim())}</li>;
            }
            if (trimmed === '') {
                return <div key={idx} style={{ height: 8 }} />;
            }
            return <p key={idx} style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.88rem', lineHeight: 1.6, margin: '0 0 10px' }}>{parseInlineMarkdown(trimmed)}</p>;
        });
    };

    const handleGenerateStudyPlan = async () => {
        try {
            setGeneratingPlan(true);
            const res = await aiAPI.getWeeklyStudyPlan({
                enrollments,
                weeklyActivity,
                focusAreas: stats?.focusAreas
            });
            if (res.data?.success) {
                setStudyPlan(res.data.plan);
                toast.success('Your weekly study plan is ready!', { icon: '🎯' });
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate study plan');
        } finally {
            setGeneratingPlan(false);
        }
    };

    const handleSocraticQuerySubmit = async (e) => {
        e.preventDefault();
        if (!socraticQuery.trim()) return;

        const userMsg = socraticQuery;
        setSocraticChat(prev => [...prev, { role: 'user', content: userMsg }]);
        setSocraticQuery('');
        setGeneratingSocratic(true);

        try {
            const res = await aiAPI.explainQuizQuestion({
                questionText: userMsg,
                selectedAnswer: 'User request clarification',
                correctAnswer: 'Socratic discussion topic'
            });
            if (res.data?.success) {
                setSocraticChat(prev => [...prev, { role: 'ai', content: res.data.explanation }]);
            }
        } catch (error) {
            console.error(error);
            setSocraticChat(prev => [...prev, { role: 'ai', content: 'Apologies, I encountered an issue connecting to Gemini. Please try again.' }]);
        } finally {
            setGeneratingSocratic(false);
        }
    };

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [statsRes, xpRes, countsRes] = await Promise.all([
                    usersAPI.getDashboardStats().catch(() => ({ data: { success: false, data: {} } })),
                    gamificationAPI.getMyXP().catch(() => ({ data: { success: false, data: null } })),
                    recycleBinAPI.getDeletedCounts().catch(() => ({ data: { count: 0 } }))
                ]);
                
                if (statsRes.data?.success) setStats(statsRes.data.data);
                if (xpRes.data?.success) setXpData(xpRes.data.data);
                if (countsRes.data?.success) setDeletedCount(countsRes.data.count);
            } catch (err) {
                console.error("Dashboard fetch error:", err);
                const msg = err.response?.data?.message || err.response?.data?.error || "Failed to load dashboard data.";
                toast.error(msg, { duration: 5000 });
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, []);

    // ── GREETING LOGIC ──
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return { text: 'Good Morning', icon: '🌅' };
        if (hour < 18) return { text: 'Good Afternoon', icon: '☀️' };
        return { text: 'Good Evening', icon: '🌙' };
    };
    const greeting = getGreeting();

    if (loading) return (
        <DashboardLayout title="My Dashboard">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Loading your dashboard…</p>
            </div>
        </DashboardLayout>
    );

    const { enrollments = [], certificates = [], weeklyActivity = [], recommendations = [], liveActivities = [] } = stats || {};
    
    // Fallback XP Data config in case API fails or returns no xp array.
    const xp = xpData || { totalXP: 0, level: 1, currentLevelXP: 0, nextLevelXP: 1000, currentStreak: 0, bestStreak: 0 };
    const xpPercent = Math.min((xp.currentLevelXP / xp.nextLevelXP) * 100, 100) || 0;

    const inProgress = enrollments.filter(e => (e.progressPercentage || 0) < 100);
    const completed = enrollments.filter(e => (e.progressPercentage || 0) >= 100);
    const overallProgress = enrollments.length > 0
        ? Math.round(enrollments.reduce((sum, e) => sum + (e.progressPercentage || 0), 0) / enrollments.length)
        : 0;

    const currentCourse = inProgress[0] || enrollments[0];
    const totalLessonsDone = weeklyActivity.reduce((sum, day) => sum + day.count, 0);

    const tickerItems = (liveActivities && liveActivities.length > 0)
        ? (liveActivities.length < 4 ? [...liveActivities, ...liveActivities, ...liveActivities] : [...liveActivities, ...liveActivities])
        : [
            `${user?.fullName?.split(' ')[0] || 'Learner'} is currently enrolled in ${enrollments.length} course(s)! 🚀`,
            `${completed.length} course(s) completed with full mastery! 🎓`,
            `Current Learning Streak: ${xp.currentStreak || 0} day(s) active! 🔥`,
            `Certificates earned so far: ${certificates.length} credential(s)! 🏆`,
            `${user?.fullName?.split(' ')[0] || 'Learner'} is currently enrolled in ${enrollments.length} course(s)! 🚀`,
            `${completed.length} course(s) completed with full mastery! 🎓`,
            `Current Learning Streak: ${xp.currentStreak || 0} day(s) active! 🔥`,
            `Certificates earned so far: ${certificates.length} credential(s)! 🏆`
        ];

    const cardVariants = {
        hidden: { opacity: 0, y: 24 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] } })
    };

    return (
        <DashboardLayout title="My Dashboard">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="dash-root">
                
                {/* ── LIVE ACTIVITY TICKER ── */}
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    style={{ marginBottom: 24, overflow: 'hidden', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', fontWeight: 900, color: '#10b981', textTransform: 'uppercase', letterSpacing: '1px', flexShrink: 0 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981', animation: 'pulse-dot 1.5s infinite' }} /> LIVE
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden', position: 'relative', height: 20 }}>
                        <motion.div
                            animate={{ x: [0, -1200] }}
                            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                            style={{ display: 'flex', gap: 40, position: 'absolute', whiteSpace: 'nowrap', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}
                        >
                            {tickerItems.map((item, idx) => (
                                <span key={idx}>{item}</span>
                            ))}
                        </motion.div>
                    </div>
                </motion.div>

                {/* ══════════════════════════════════════════
                    HERO BANNER
                ══════════════════════════════════════════ */}
                <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible"
                    style={{
                        borderRadius: 24, overflow: 'hidden', position: 'relative',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.12) 0%, rgba(124,58,237,0.1) 50%, rgba(6,182,212,0.08) 100%)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        display: 'flex', flexDirection: 'column', gap: 20,
                        marginBottom: 28
                    }}
                >

                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                        <motion.div animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                            style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, background: 'radial-gradient(circle, rgba(5,99,243,0.18) 0%, transparent 70%)', borderRadius: '50%' }} />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                            style={{ position: 'absolute', bottom: -100, left: '20%', width: 280, height: 280, background: 'radial-gradient(circle, rgba(124,58,237,0.14) 0%, transparent 70%)', borderRadius: '50%' }} />
                    </div>

                    <div style={{ padding: '28px 32px', position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: 30 }}>
                        <div style={{ flex: 1, minWidth: 280 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                                <div style={{ fontSize: '0.9rem', color: '#60a5fa', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    {greeting.text} {greeting.icon}
                                </div>
                                <LiveClock/>
                            </div>
                            <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
                                Welcome, {user?.fullName?.split(' ')[0] || 'Learner'}!
                            </h1>
                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem', margin: '0 0 24px', lineHeight: 1.6 }}>
                                You've completed <strong style={{ color: '#fff' }}>{overallProgress}%</strong> of your active modules. Keep the momentum going!
                            </p>
                            
                            {currentCourse && (
                                <motion.button whileHover={{ scale: 1.04, y: -2, boxShadow: '0 10px 30px rgba(5,99,243,0.5)' }} whileTap={{ scale: 0.96 }}
                                    className="dash-btn-primary" 
                                    onClick={() => {
                                        toast('Loading module... Get ready!', { icon: '🚀' });
                                        setTimeout(() => navigate(`/dashboard/student/play/${currentCourse.courseId?._id}`), 1000);
                                    }}
                                >
                                    <Play size={14} fill="currentColor" /> Resume: {currentCourse.courseId?.title?.substring(0, 25)}...
                                </motion.button>
                            )}
                        </div>

                        {/* Gamification / XP Widget inside Hero */}
                        <motion.div className="sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{
                            background: 'rgba(2,6,23,0.4)', backdropFilter: 'blur(12px)',
                            border: '1px solid rgba(255,255,255,0.1)', borderRadius: 18, 
                            padding: '20px 24px', minWidth: 260, flexShrink: 0,
                            boxShadow: '0 12px 40px rgba(0,0,0,0.2)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Level</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                                        <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '1.1rem', boxShadow: '0 4px 12px rgba(245,158,11,0.3)' }}>
                                            {xp.level}
                                        </div>
                                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff' }}>Level {xp.level}</div>
                                    </div>
                                </div>
                                <div title={`Current Streak: ${xp.currentStreak} days`} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', padding: '6px 12px', borderRadius: 999, color: '#f97316', fontSize: '0.85rem', fontWeight: 800 }}>
                                    <Flame size={14} fill="currentColor" /> {xp.currentStreak}
                                </div>
                            </div>
                            <GlowProgressBar value={xpPercent} color="#f59e0b" />
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: '0.75rem', fontWeight: 700 }}>
                                <span style={{ color: '#f59e0b' }}>{xp.currentLevelXP} XP</span>
                                <span style={{ color: 'rgba(255,255,255,0.4)' }}>{xp.nextLevelXP} XP</span>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                onClick={() => setIsStoreOpen(true)}
                                style={{
                                    marginTop: 14, width: '100%', padding: '8px 12px', borderRadius: 10,
                                    border: '1px solid rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.12)',
                                    color: '#f59e0b', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                    transition: 'all 0.2s'
                                }}
                            >
                                <ShoppingBag size={14} /> Open XP Reward Store
                            </motion.button>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ══════════════════════════════════════════
                    STATS ROW
                ══════════════════════════════════════════ */}
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '32px' }}>
                    <StatCard icon={<BookOpen size={24} />}    label="Total Enrollments" sublabel="Enrolled modules" value={enrollments.length} color="#3b82f6" delay={0.1} />
                    <StatCard icon={<Clock size={24} />}       label="In Progress"       sublabel="Active learning" value={inProgress.length} color="#f59e0b" delay={0.18} />
                    <StatCard icon={<CheckCircle size={24} />} label="Completed"         sublabel="Finished modules" value={completed.length} color="#10b981" delay={0.26} />
                    <StatCard icon={<Award size={24} />}       label="Certificates"      sublabel="Earned credentials" value={certificates.length} color="#8b5cf6" delay={0.34} />
                    <StatCard icon={<Star size={24} />}        label="Total XP"          sublabel="Accumulated points" value={xp.totalXP} color="#ec4899" delay={0.42} />
                    <StatCard icon={<Flame size={24} />}       label="Best Streak"       sublabel="Consecutive days" value={xp.bestStreak} suffix="d" color="#f97316" delay={0.50} />
                </div>

                {/* ══════════════════════════════════════════
                    MAIN GRID
                ══════════════════════════════════════════ */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28 }}>

                    {/* ── LEFT COLUMN ── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                        {/* 🧠 NEUROLEARN COGNITIVE AI SPACE */}
                        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ position: 'relative', overflow: 'hidden' }}>
                            <div className="id2-mc-glow" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(139,92,246,0.1) 0%, transparent 60%)', pointerEvents: 'none' }} />
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 4px 12px rgba(139,92,246,0.3)' }}>
                                        <Brain size={18} />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
                                            NeuroLearn AI Coach <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: 99, background: 'linear-gradient(90deg, #8b5cf6, #ec4899)', color: '#fff', fontWeight: 800 }}>PRO</span>
                                        </h2>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Hyper-personalized cognitive strategist</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 3 }}>
                                    <button 
                                        onClick={() => setAiTab('path')} 
                                        style={{ 
                                            padding: '6px 12px', fontSize: '0.75rem', fontWeight: 800, borderRadius: 9, border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                            background: aiTab === 'path' ? 'rgba(139,92,246,0.15)' : 'transparent',
                                            color: aiTab === 'path' ? '#fff' : 'rgba(255,255,255,0.5)'
                                        }}
                                    >
                                        Weekly Path
                                    </button>
                                    <button 
                                        onClick={() => setAiTab('socratic')} 
                                        style={{ 
                                            padding: '6px 12px', fontSize: '0.75rem', fontWeight: 800, borderRadius: 9, border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                                            background: aiTab === 'socratic' ? 'rgba(139,92,246,0.15)' : 'transparent',
                                            color: aiTab === 'socratic' ? '#fff' : 'rgba(255,255,255,0.5)'
                                        }}
                                    >
                                        Socratic Mentor
                                    </button>
                                </div>
                            </div>

                            {aiTab === 'path' ? (
                                <div style={{ minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    {studyPlan ? (
                                        <div style={{ background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 16, padding: 20, maxHeight: 300, overflowY: 'auto' }}>
                                            {renderMarkdown(studyPlan)}
                                            <button 
                                                onClick={handleGenerateStudyPlan} 
                                                disabled={generatingPlan}
                                                style={{ 
                                                    marginTop: 16, width: '100%', padding: '10px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, color: '#fff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                            >
                                                {generatingPlan ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={13} />} Regenerate Weekly Path
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '30px 10px' }}>
                                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                                <Sparkles size={22} style={{ animation: 'pulse-dot 2s infinite' }} />
                                            </div>
                                            <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>Generate Personalized NeuroPath</h3>
                                            <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', maxWidth: 440, margin: '0 0 20px', lineHeight: 1.5 }}>
                                                Analyze your weekly study statistics, XP level, and active courses to generate a personalized day-by-day learning roadmap using Gemini.
                                            </p>
                                            <motion.button 
                                                whileHover={{ scale: 1.03, y: -1 }} 
                                                whileTap={{ scale: 0.98 }}
                                                onClick={handleGenerateStudyPlan}
                                                disabled={generatingPlan}
                                                style={{ 
                                                    padding: '10px 24px', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 15px rgba(139,92,246,0.3)' 
                                                }}
                                            >
                                                {generatingPlan ? (
                                                    <>
                                                        <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Customizing roadmap...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Sparkles size={14} /> Generate Weekly NeuroPath
                                                    </>
                                                )}
                                            </motion.button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div style={{ minHeight: 180, display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ flex: 1, background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 16, padding: '16px 20px', maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 12 }}>
                                        {socraticChat.length === 0 ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '24px 0', color: 'rgba(255,255,255,0.35)' }}>
                                                <MessageSquare size={24} style={{ marginBottom: 8, opacity: 0.5 }} />
                                                <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Ask anything related to your syllabus</div>
                                                <div style={{ fontSize: '0.72rem', marginTop: 4 }}>Our Socratic Mentor will guide your thinking.</div>
                                            </div>
                                        ) : (
                                            socraticChat.map((msg, i) => (
                                                <div key={i} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                                                    <div style={{ 
                                                        padding: '10px 14px', borderRadius: 14, fontSize: '0.82rem', lineHeight: 1.45,
                                                        background: msg.role === 'user' ? '#8b5cf6' : 'rgba(255,255,255,0.04)',
                                                        color: '#fff',
                                                        border: msg.role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.05)',
                                                    }}>
                                                        {msg.role === 'user' ? msg.content : renderMarkdown(msg.content)}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                        {generatingSocratic && (
                                            <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                                                <Loader2 size={13} style={{ animation: 'spin 1s linear infinite', color: '#8b5cf6' }} />
                                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>AI is reflecting...</span>
                                            </div>
                                        )}
                                    </div>
                                    <form onSubmit={handleSocraticQuerySubmit} style={{ display: 'flex', gap: 8 }}>
                                        <input 
                                            type="text" 
                                            value={socraticQuery}
                                            onChange={e => setSocraticQuery(e.target.value)}
                                            placeholder="Ask about closure, state, database relationships..."
                                            disabled={generatingSocratic}
                                            style={{ 
                                                flex: 1, padding: '10px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, color: '#fff', fontSize: '0.82rem', outline: 'none', transition: 'border-color 0.2s' 
                                            }}
                                            onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.4)'}
                                            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
                                        />
                                        <button 
                                            type="submit" 
                                            disabled={generatingSocratic || !socraticQuery.trim()}
                                            style={{ 
                                                width: 38, height: 38, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' 
                                            }}
                                        >
                                            <Send size={14} />
                                        </button>
                                    </form>
                                </div>
                            )}
                        </motion.div>

                        {/* 🎯 DAILY QUESTS & GAMIFIED MISSIONS */}
                        <DailyQuestsWidget onXpEarned={handleXpEarned} />

                        {/* 🎴 AI FLASHCARDS (ACTIVE RECALL) */}
                        <AIFlashcardsWidget onXpEarned={handleXpEarned} />

                        {/* 🎯 AI PRACTICE QUIZ & MOCK EXAM */}
                        <AIMockExamWidget onXpEarned={handleXpEarned} />

                        {/* Recent / Featured Course Card */}
                        {currentCourse ? (
                            <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ padding: 0, overflow: 'hidden' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 28px 20px' }}>
                                    <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Clock size={16} color="#0563f3" /> Continue Learning
                                    </h2>
                                    <Link to="/dashboard/student/my-courses" style={{ fontSize: '0.8rem', color: '#0563f3', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                                        My Courses <ChevronRight size={12} />
                                    </Link>
                                </div>
                                
                                <div style={{ padding: '0 28px 28px' }}>
                                    <motion.div
                                        whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(0,0,0,0.2)' }}
                                        onClick={() => navigate(`/dashboard/student/play/${currentCourse.courseId?._id}`)}
                                        style={{
                                            display: 'grid', gridTemplateColumns: 'minmax(200px, 240px) 1fr', gap: 0,
                                            background: 'rgba(255,255,255,0.02)', borderRadius: 20, 
                                            border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(5,99,243,0.3)'}
                                        onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}
                                    >
                                        <div style={{ position: 'relative', height: '100%', minHeight: 180 }}>
                                            <CourseThumb src={currentCourse.courseId?.thumbnail} />
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }} />
                                            <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(5,99,243,0.95)', padding: '4px 10px', borderRadius: 8, fontSize: '0.7rem', fontWeight: 800, color: '#fff', backdropFilter: 'blur(4px)' }}>
                                                {currentCourse.courseId?.department || 'Course'}
                                            </div>
                                        </div>
                                        <div style={{ padding: 26, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                            <h3 style={{ margin: '0 0 12px', fontSize: '1.25rem', fontWeight: 800, color: '#fff', lineHeight: 1.3 }}>{currentCourse.courseId?.title}</h3>
                                            <GlowProgressBar value={currentCourse.progressPercentage || 0} color="#0563f3" />
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                                                <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{currentCourse.completedLessons?.length || 0} / {currentCourse.courseId?.totalLessons || 0} Lessons</span>
                                                <span style={{ fontSize: '0.82rem', color: '#0563f3', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>Resume <ArrowRight size={14} /></span>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '60px 20px' }}>
                                <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                                    <Target size={32} />
                                </div>
                                <h3 style={{ fontSize: '1.3rem', fontWeight: 900, color: '#fff', margin: '0 0 10px' }}>Start Your Journey</h3>
                                <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', maxWidth: 400, margin: '0 0 24px', lineHeight: 1.6 }}>You aren't enrolled in any courses yet. Discover our top-rated programs and begin learning.</p>
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="dash-btn-primary" onClick={() => navigate('/courses')}>
                                    Browse Courses
                                </motion.button>
                            </motion.div>
                        )}

                        {/* Recent Achievements Panel (Expand content density) */}
                        <motion.div custom={3} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Star size={16} color="#ec4899" />
                                    <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fff' }}>Recent Achievements</h2>
                                </div>
                                <Link to="/dashboard/student/achievements" style={{ fontSize: '0.8rem', color: '#0563f3', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    View All <ChevronRight size={12} />
                                </Link>
                            </div>
                            
                            {xp.recentAchievements && xp.recentAchievements.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
                                    {xp.recentAchievements.slice(0, 3).map((ach, i) => (
                                        <motion.div key={ach._id || i} whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(236,72,153,0.15)' }}
                                            style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.06), rgba(255,255,255,0.01))', borderRadius: 16, border: '1px solid rgba(236,72,153,0.15)', padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
                                        >
                                            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(236,72,153,0.15)', color: '#ec4899', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, border: '1px solid rgba(236,72,153,0.3)', boxShadow: '0 4px 10px rgba(236,72,153,0.2)' }}>
                                                {/* Render emoji if available OR generic icon */}
                                                {ach.emoji ? <span style={{ fontSize: '1.4rem' }}>{ach.emoji}</span> : <Star size={20} />}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>{ach.title}</div>
                                            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.4 }}>+{ach.xpReward} XP</div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px dashed rgba(255,255,255,0.1)' }}>
                                    <Star size={24} style={{ color: 'rgba(255,255,255,0.1)', marginBottom: 8 }} />
                                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>No achievements yet</div>
                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)' }}>Complete lessons to unlock badges!</div>
                                </div>
                            )}
                        </motion.div>

                        {/* Recommendations */}
                        {recommendations.length > 0 && (
                            <motion.div custom={4} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                                    <Zap size={16} color="#f59e0b" />
                                    <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fff' }}>Recommended for You</h2>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
                                    {recommendations.map((c, i) => {
                                        const lvl = LEVEL_CONFIG[c.level?.toLowerCase()] || LEVEL_CONFIG.beginner;
                                        return (
                                            <motion.div key={c._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }}
                                                whileHover={{ y: -6, boxShadow: '0 10px 25px rgba(0,0,0,0.2)', borderColor: 'rgba(5,99,243,0.3)' }}
                                                onClick={() => navigate(`/courses/${c._id}`)}
                                                style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column', transition: 'border-color 0.3s' }}
                                            >
                                                <div style={{ height: 110, position: 'relative' }}>
                                                    <CourseThumb src={c.thumbnail} />
                                                </div>
                                                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                                                    <h4 style={{ margin: '0 0 12px', fontSize: '0.9rem', fontWeight: 700, color: '#fff', lineHeight: 1.4, height: '2.8em', overflow: 'hidden' }}>{c.title}</h4>
                                                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', padding: '3px 8px', borderRadius: 6, background: lvl.bg, border: `1px solid ${lvl.border}`, color: lvl.color }}>
                                                            {c.level}
                                                        </span>
                                                        <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#10b981' }}>
                                                            {c.price === 0 ? 'FREE' : `$${c.price}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}

                        {/* 💼 STUDENT PROJECTS SHOWCASE */}
                        <StudentProjectsWidget />

                        {/* Learning Path (New Section for density) */}
                        <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                                <Target size={16} color="#10b981" />
                                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#fff' }}>My Learning Path</h2>
                            </div>
                            <div style={{ position: 'relative', paddingLeft: 10 }}>
                                {/* Timeline line */}
                                <div style={{ position: 'absolute', top: 10, bottom: 10, left: 16, width: 2, background: 'rgba(255,255,255,0.05)' }} />
                                
                                {stats?.learningPath?.map((step, i) => (
                                    <div key={i} style={{ display: 'flex', gap: 16, marginBottom: i === (stats?.learningPath?.length - 1) ? 0 : 20, position: 'relative', zIndex: 1 }}>
                                        <div style={{ padding: 4, background: '#020617' }}>
                                            <div style={{ 
                                                width: 14, height: 14, borderRadius: '50%', 
                                                background: step.status === 'completed' ? '#10b981' : step.status === 'current' ? '#0563f3' : 'transparent',
                                                border: `2px solid ${step.status === 'locked' ? 'rgba(255,255,255,0.2)' : 'transparent'}`,
                                                boxShadow: step.status === 'current' ? '0 0 10px rgba(5,99,243,0.5)' : 'none'
                                            }} />
                                        </div>
                                        <div style={{ flex: 1, marginTop: -4 }}>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: step.status === 'locked' ? 'rgba(255,255,255,0.4)' : '#fff' }}>{step.title}</div>
                                            <div style={{ fontSize: '0.75rem', color: step.status === 'current' ? '#0563f3' : 'rgba(255,255,255,0.3)', fontWeight: step.status === 'current' ? 600 : 400, marginTop: 4 }}>{step.date}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* ── RIGHT COLUMN ── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                        <RecycleBinWidget count={deletedCount} onClick={() => navigate('/dashboard/student/recycle-bin')} />
                        
                        {/* ⏱️ POMODORO FOCUS TIMER */}
                        <PomodoroTimer onXpEarned={handleXpEarned} />

                        {/* 🎯 SKILL RADAR MATRIX */}
                        <SkillRadarWidget />

                        {/* 👥 PEER STUDY ROOMS */}
                        <PeerStudyHub />
                        
                        {/* Weekly Activity Widget */}
                        <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 style={{ margin: '0 0 20px', fontSize: '1rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <BarChart2 size={16} color="#0563f3" /> Weekly Activity
                            </h3>
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#0563f3', lineHeight: 1, letterSpacing: '-1px' }}>{totalLessonsDone}</div>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Lessons completed this week</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 120, gap: 10 }}>
                                {weeklyActivity.map((day, i) => (
                                    <div key={i} title={`${day.count} lessons`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, height: '100%' }}>
                                        <div style={{ flex: 1, width: '100%', background: 'rgba(255,255,255,0.03)', borderRadius: 6, display: 'flex', alignItems: 'flex-end', overflow: 'hidden', position: 'relative' }}>
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${Math.min((day.count / 5) * 100, 100)}%` }}
                                                transition={{ duration: 1, delay: 0.2 + i * 0.05 }}
                                                style={{ width: '100%', borderRadius: 6, background: day.count > 0 ? 'var(--primary)' : 'transparent', boxShadow: day.count > 0 ? '0 0 10px rgba(5,99,243,0.5)' : 'none' }}
                                            />
                                        </div>
                                        <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>{day.day}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Quick Actions */}
                        <motion.div custom={6} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Zap size={16} color="#0563f3" /> Quick Actions
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {[
                                    { label: 'Edit Profile',       to: '/dashboard/student/profile/edit', icon: <User size={14} />,     color: '#0563f3', bg: 'rgba(5,99,243,0.1)' },
                                    { label: 'My Certificates',    to: '/dashboard/student/certificates', icon: <Award size={14} />,    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
                                    { label: 'Account Settings',   to: '/dashboard/student/settings',     icon: <Settings size={14} />, color: '#a855f7', bg: 'rgba(168,85,247,0.1)' },
                                    { label: 'Security',           to: '/dashboard/student/security',     icon: <Shield size={14} />,   color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
                                    { label: 'Recycle Bin',       to: '/dashboard/student/recycle-bin', icon: <RefreshCw size={14} />, color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', badge: deletedCount > 0 ? deletedCount : null },
                                ].map((lnk, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.05 }} style={{ position: 'relative' }}>
                                        <Link to={lnk.to} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px', borderRadius: 12, color: 'rgba(255,255,255,0.6)', textDecoration: 'none', transition: 'all 0.2s' }}
                                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#fff'; }}
                                            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
                                        >
                                            <div style={{ width: 34, height: 34, borderRadius: 10, background: lnk.bg, color: lnk.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {lnk.icon}
                                            </div>
                                            <span style={{ fontSize: '0.88rem', fontWeight: 600, flex: 1 }}>{lnk.label}</span>
                                            {lnk.badge && (
                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ background: '#f43f5e', color: '#fff', fontSize: '0.65rem', fontWeight: 900, padding: '2px 8px', borderRadius: 20, marginRight: 8, boxShadow: '0 4px 10px rgba(244,63,94,0.4)' }}>
                                                    {lnk.badge}
                                                </motion.div>
                                            )}
                                            <ChevronRight size={14} style={{ opacity: 0.4 }} />
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Upcoming Deadlines Widget */}
                        <motion.div custom={6} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Clock size={16} color="#f43f5e" /> Upcoming Deadlines
                                </h3>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {[
                                    { title: 'Final Project Submission', course: 'Advanced React Patterns', due: 'Tomorrow, 11:59 PM', color: '#f43f5e' },
                                    { title: 'Midterm Quiz', course: 'Data Structures', due: 'In 3 days', color: '#f59e0b' },
                                    { title: 'Module 4 Assignment', course: 'UI/UX Masterclass', due: 'Next Week', color: '#10b981' },
                                ].map((task, i) => (
                                    <motion.div key={i} whileHover={{ y: -2, background: 'rgba(255,255,255,0.03)' }} style={{ padding: '14px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff' }}>{task.title}</div>
                                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: task.color, background: `${task.color}15`, border: `1px solid ${task.color}30`, padding: '2px 8px', borderRadius: 6, whiteSpace: 'nowrap' }}>{task.due}</div>
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{task.course}</div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                        <DailyQuote/>

                        {/* Pro Widget */}
                        <motion.div custom={7} variants={cardVariants} initial="hidden" animate="visible"
                            style={{ padding: '30px', background: 'linear-gradient(135deg, rgba(5,99,243,0.15) 0%, rgba(139,92,246,0.15) 100%)', borderRadius: 24, border: '1px solid rgba(5,99,243,0.25)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}
                        >
                            <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(5,99,243,0.15) 0%, transparent 60%)', pointerEvents: 'none' }} />
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <motion.div whileHover={{ scale: 1.1, rotate: 5 }} style={{ display: 'inline-flex', marginBottom: 16, color: '#f59e0b', filter: 'drop-shadow(0 0 15px rgba(245,158,11,0.5))' }}>
                                    <TrendingUp size={36} />
                                </motion.div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-0.5px' }}>Upgrade to Pro</h3>
                                <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', margin: '0 0 24px', lineHeight: 1.6 }}>Unlock premium courses, 1-on-1 mentorship, and exclusive certificates.</p>
                                <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                                    style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #0563f3, #8b5cf6)', border: 'none', borderRadius: 12, color: '#fff', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 8px 25px rgba(5,99,243,0.4)', transition: 'box-shadow 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 12px 35px rgba(5,99,243,0.6)'}
                                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 8px 25px rgba(5,99,243,0.4)'}
                                    onClick={() => navigate('/pricing')}
                                >
                                    Go Premium
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Learning Distribution (New Section for density) */}
                        <motion.div custom={8} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <BookOpen size={16} color="#8b5cf6" /> Focus Areas
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {stats?.focusAreas?.map((topic, i) => (
                                    <div key={i}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>{topic.subject}</span>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: topic.color }}>{topic.percent}%</span>
                                        </div>
                                        <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 10, overflow: 'hidden' }}>
                                            <motion.div 
                                                initial={{ width: 0 }} animate={{ width: `${topic.percent}%` }} transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                                                style={{ height: '100%', background: topic.color, borderRadius: 10 }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            {/* 🎁 GAMIFIED XP REWARD STORE MODAL */}
            <XpMarketplaceModal 
                isOpen={isStoreOpen} 
                onClose={() => setIsStoreOpen(false)} 
                userXp={xp.totalXP} 
                onXpSpent={(cost) => handleXpEarned(-cost)} 
            />
        </DashboardLayout>
    );
};

export default StudentDashboard;
