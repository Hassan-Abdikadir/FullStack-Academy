import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../../context/AuthContext';
import { usersAPI, enrollmentsAPI, certificatesAPI, applicationsAPI } from '../../../../services/api';
import { useNavigate, Link } from 'react-router-dom';
import InstructorApplicationModal from '../../../../components/dashboard/InstructorApplicationModal';
import ProfileDataExportModal from '../../../../components/dashboard/ProfileDataExportModal';
import toast from 'react-hot-toast';
import {
    User, Mail, Phone, MapPin, Calendar, Edit2, BookOpen,
    Award, TrendingUp, Star, Shield, Globe, Zap, Camera,
    CheckCircle, Clock, ExternalLink, Github, Linkedin,
    Twitter, Flame, Target, ChevronRight, Sparkles, GraduationCap,
    BarChart2, Lock, Youtube, Instagram, Briefcase, FileText, Download,
    Layers, Cpu, Activity, Share2, Printer, Check
} from 'lucide-react';

/* ─── Animated Count-up Hook ────────────────────────────── */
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
const StatCard = ({ icon, label, value, color, delay = 0, suffix = '' }) => {
    const { val, ref } = useCountUp(typeof value === 'number' ? value : 0);
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            style={{
                padding: '20px 18px', borderRadius: 20,
                background: 'rgba(255,255,255,0.025)',
                border: `1px solid rgba(255,255,255,0.07)`,
                display: 'flex', alignItems: 'center', gap: 14,
                cursor: 'default', position: 'relative', overflow: 'hidden',
                backdropFilter: 'blur(12px)', minWidth: 0,
                transition: 'all 0.25s ease'
            }}
            onMouseEnter={e => {
                e.currentTarget.style.borderColor = color + '55';
                e.currentTarget.style.boxShadow = `0 16px 36px ${color}18`;
            }}
            onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            <div style={{ position: 'absolute', top: -30, right: -30, width: 80, height: 80, background: `radial-gradient(circle, ${color}25 0%, transparent 70%)`, pointerEvents: 'none' }} />
            <div style={{ width: 46, height: 46, borderRadius: 14, background: color + '15', border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0, boxShadow: `0 8px 20px ${color}20` }}>
                {icon}
            </div>
            <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', lineHeight: 1, letterSpacing: '-0.8px' }}>
                    {typeof value === 'number' ? val : value}{suffix}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, marginTop: 5, textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</div>
            </div>
        </motion.div>
    );
};

/* ─── Info Row Component ────────────────────────────────── */
const InfoRow = ({ icon, label, value, accent = '#0563f3' }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', flexWrap: 'wrap' }}>
        <span style={{ color: accent, opacity: 0.8, flexShrink: 0 }}>{icon}</span>
        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: 110, flexShrink: 0 }}>{label}</span>
        <span style={{ fontSize: '0.88rem', color: value ? '#f1f5f9' : 'rgba(255,255,255,0.2)', fontWeight: 600, wordBreak: 'break-word', flex: 1 }}>{value || 'Not set'}</span>
    </div>
);

/* ─── Glow Progress Bar ─────────────────────────────────── */
const GlowProgressBar = ({ value, color = '#0563f3', label, sub }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    return (
        <div ref={ref}>
            {label && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{label}</span>
                    <span style={{ fontSize: '1rem', fontWeight: 900, color }}>{value}%</span>
                </div>
            )}
            <div style={{ height: 10, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'visible', position: 'relative' }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: inView ? `${value}%` : 0 }}
                    transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
                    style={{
                        height: '100%', borderRadius: 999,
                        background: `linear-gradient(90deg, ${color}aa, ${color})`,
                        boxShadow: `0 0 14px ${color}90, 0 0 4px ${color}`,
                        position: 'relative',
                    }}
                >
                    <div style={{ position: 'absolute', right: -3, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}, 0 0 20px ${color}` }} />
                </motion.div>
            </div>
            {sub && <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: 8 }}>{sub}</div>}
        </div>
    );
};

/* ─── Skill Tag ─────────────────────────────────────────── */
const SkillTag = ({ label, color = '#0563f3', level = 'Advanced' }) => (
    <motion.div
        whileHover={{ scale: 1.06, y: -2 }}
        style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 14px', borderRadius: 999,
            background: color + '15', border: `1px solid ${color}35`,
            color, fontSize: '0.78rem', fontWeight: 700,
            cursor: 'default', boxShadow: `0 4px 14px ${color}10`
        }}
    >
        <span>{label}</span>
        <span style={{ fontSize: '0.62rem', background: color + '25', padding: '2px 7px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{level}</span>
    </motion.div>
);

/* ─── Completeness Data Helper ──────────────────────────── */
const getCompleteness = (p) => {
    const fields = [
        { key: 'fullName',  done: !!p?.fullName },
        { key: 'email',     done: !!p?.email },
        { key: 'phone',     done: !!p?.phone },
        { key: 'location',  done: !!p?.location },
        { key: 'bio',       done: !!(p?.bio?.length >= 30) },
        { key: 'avatar',    done: !!p?.avatar },
        { key: 'roleTitle', done: !!p?.roleTitle },
        { key: 'company',   done: !!p?.company },
        { key: 'website',   done: !!p?.website },
    ];
    const done = fields.filter(f => f.done).length;
    return { pct: Math.round((done / fields.length) * 100), done, total: fields.length, fields };
};

/* ═══════════════════════════════════════════════════════════
   MAIN STUDENT PROFILE PAGE
═══════════════════════════════════════════════════════════ */
export default function Profile() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAppModalOpen, setIsAppModalOpen] = useState(false);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [appStatus, setAppStatus] = useState(null);
    const [activityLogs, setActivityLogs] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [pRes, eRes, cRes, aRes, sRes] = await Promise.all([
                    usersAPI.getProfile(),
                    enrollmentsAPI.getMy().catch(() => ({ data: [] })),
                    certificatesAPI.getMy().catch(() => ({ data: [] })),
                    applicationsAPI.getMyStatus().catch(() => ({ data: { application: null } })),
                    usersAPI.getSecurity().catch(() => ({ data: { data: { securityLogs: [] } } }))
                ]);
                setProfile(pRes.data?.data || pRes.data || user);
                setEnrollments(eRes.data?.data || eRes.data || []);
                setCertificates(cRes.data?.data || cRes.data || []);
                setAppStatus(aRes.data?.application || null);
                setActivityLogs((sRes.data?.data || sRes.data)?.securityLogs || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return (
        <DashboardLayout title="My Profile">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Loading student profile…</p>
            </div>
        </DashboardLayout>
    );

    const p = profile || user || {};
    const completed = enrollments.filter(e => (e.progressPercentage || 0) >= 100).length;
    const inProgress = enrollments.filter(e => (e.progressPercentage || 0) < 100 && (e.progressPercentage || 0) > 0).length;
    const avgProgress = enrollments.length
        ? Math.round(enrollments.reduce((s, e) => s + (e.progressPercentage || 0), 0) / enrollments.length)
        : 0;

    const initials = p.fullName
        ? p.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'ST';

    const { pct: completePct, fields: completeFields } = getCompleteness(p);
    const canApply = p.bio?.length >= 50 && p.avatar && p.phone;

    const handleApplyClick = () => {
        if (!canApply) {
            toast.error('Please complete your profile (Bio ≥ 50 chars, Avatar, and Phone) before applying.');
            return;
        }
        setIsAppModalOpen(true);
    };

    const handleAppSuccess = async () => {
        const aRes = await applicationsAPI.getMyStatus();
        setAppStatus(aRes.data.application);
        setProfile(prev => ({ ...prev, instructorStatus: 'pending' }));
    };

    const skills = p.preferences?.skills || ['Software Engineering', 'React', 'Node.js', 'UI/UX Design', 'Cloud Systems'];
    const skillColors = ['#0563f3', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

    const cardVariants = {
        hidden: { opacity: 0, y: 24 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07, ease: [0.4, 0, 0.2, 1] } })
    };

    return (
        <DashboardLayout title="My Profile">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="dash-root"
                style={{ width: '100%', minWidth: 0 }}
            >
                {/* ═══════════════════════════════════════════════════════════
                    ULTRA-PREMIUM HERO BANNER
                ═══════════════════════════════════════════════════════════ */}
                <motion.div
                    custom={0} variants={cardVariants} initial="hidden" animate="visible"
                    style={{
                        borderRadius: 28, overflow: 'hidden', position: 'relative',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.16) 0%, rgba(124,58,237,0.12) 40%, rgba(6,182,212,0.09) 100%)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        boxShadow: '0 32px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.1)',
                        marginBottom: 24, width: '100%', boxSizing: 'border-box'
                    }}
                >
                    {/* Background Depth Orbs */}
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                        <motion.div animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.2, 1] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                            style={{ position: 'absolute', top: -80, right: -80, width: 380, height: 380, background: 'radial-gradient(circle, rgba(5,99,243,0.25) 0%, transparent 70%)', borderRadius: '50%' }} />
                        <motion.div animate={{ x: [0, -20, 0], y: [0, 30, 0], scale: [1, 1.15, 1] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
                            style={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', borderRadius: '50%' }} />
                        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
                    </div>

                    <div style={{ padding: '28px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>

                        {/* Left: Avatar + Identity */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flex: '1 1 300px', minWidth: 260 }}>
                            {/* Animated Avatar Container */}
                            <div style={{ position: 'relative', flexShrink: 0 }}>
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                                    style={{
                                        position: 'absolute', inset: -5, borderRadius: 34,
                                        background: 'conic-gradient(from 0deg, #0563f3, #8b5cf6, #06b6d4, #10b981, #0563f3)',
                                        zIndex: 0, padding: 2,
                                    }}
                                />
                                <div style={{ position: 'absolute', inset: -3, borderRadius: 32, background: 'rgba(2,6,23,0.92)', zIndex: 1 }} />
                                <div style={{
                                    width: 100, height: 100, borderRadius: 28,
                                    background: 'linear-gradient(135deg, #0563f3, #7c3aed)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '2.2rem', fontWeight: 900, color: '#fff',
                                    boxShadow: '0 12px 36px rgba(5,99,243,0.45)',
                                    overflow: 'hidden', position: 'relative', zIndex: 2,
                                }}>
                                    {p.avatar && !imgError
                                        ? <img src={p.avatar} alt="" onError={() => setImgError(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : initials}
                                </div>
                                <div style={{ position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, background: '#10b981', border: '3px solid #020617', borderRadius: '50%', boxShadow: '0 0 14px rgba(16,185,129,0.8)', zIndex: 3 }} />
                                
                                <Link to="/dashboard/student/profile/edit" title="Change avatar"
                                    style={{ position: 'absolute', bottom: -2, left: -2, width: 28, height: 28, background: 'rgba(5,99,243,0.9)', backdropFilter: 'blur(6px)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', zIndex: 3, textDecoration: 'none', border: '2px solid rgba(255,255,255,0.2)', transition: 'transform 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                >
                                    <Camera size={13} />
                                </Link>
                            </div>

                            {/* Student Details */}
                            <div style={{ flex: 1, minWidth: 200 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '0.62rem', fontWeight: 900, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '2px', background: 'rgba(5,99,243,0.12)', padding: '4px 10px', borderRadius: 999, border: '1px solid rgba(5,99,243,0.25)' }}>
                                        Verified Student Profile
                                    </span>
                                    <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#a78bfa', background: 'rgba(124,58,237,0.12)', padding: '4px 10px', borderRadius: 999, border: '1px solid rgba(124,58,237,0.25)' }}>
                                        ID: #{p._id ? p._id.toString().slice(-8).toUpperCase() : 'DES-8842'}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                                    <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '-0.8px', wordBreak: 'break-word' }}>
                                        {p.fullName || 'Student Name'}
                                    </h1>
                                    {p.isVerified !== false && (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', fontWeight: 800, color: '#10b981', background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 999, padding: '3px 10px' }}>
                                            <CheckCircle size={11} /> Verified
                                        </span>
                                    )}
                                </div>

                                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: 12, fontWeight: 500, wordBreak: 'break-all' }}>
                                    {p.email} {p.roleTitle && `• ${p.roleTitle}`} {p.company && `at ${p.company}`}
                                </div>

                                {/* Tags */}
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                                    <span style={{ padding: '4px 12px', borderRadius: 999, background: 'rgba(5,99,243,0.15)', border: '1px solid rgba(5,99,243,0.3)', fontSize: '0.72rem', fontWeight: 800, color: '#60a5fa', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                        <GraduationCap size={12} /> {p.role ? p.role.toUpperCase() : 'STUDENT'}
                                    </span>
                                    {p.location && (
                                        <span style={{ padding: '4px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                            <MapPin size={12} /> {p.location}
                                        </span>
                                    )}
                                    {p.preferences?.language && (
                                        <span style={{ padding: '4px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.5)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                            <Globe size={12} /> {p.preferences.language}
                                        </span>
                                    )}
                                </div>

                                {/* Social Icons */}
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {[
                                        { icon: <Github size={14} />, href: p.social?.github || p.github, color: '#e2e8f0', title: 'GitHub' },
                                        { icon: <Linkedin size={14} />, href: p.social?.linkedin || p.linkedin, color: '#0a66c2', title: 'LinkedIn' },
                                        { icon: <Twitter size={14} />, href: p.social?.twitter || p.twitter, color: '#1da1f2', title: 'Twitter' },
                                        { icon: <Youtube size={14} />, href: p.social?.youtube, color: '#ff0000', title: 'YouTube' },
                                        { icon: <Globe size={14} />, href: p.website, color: '#10b981', title: 'Website' },
                                    ].map((s, i) => (
                                        <motion.a
                                            key={i} href={s.href || '#'} target="_blank" rel="noopener noreferrer" title={s.title}
                                            whileHover={{ scale: 1.15, y: -2 }}
                                            style={{
                                                width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                background: s.href ? `${s.color}15` : 'rgba(255,255,255,0.03)',
                                                border: `1px solid ${s.href ? s.color + '35' : 'rgba(255,255,255,0.06)'}`,
                                                color: s.href ? s.color : 'rgba(255,255,255,0.2)',
                                                textDecoration: 'none', transition: 'all 0.2s',
                                                cursor: s.href ? 'pointer' : 'default',
                                            }}
                                            onClick={e => { if (!s.href) e.preventDefault(); }}
                                        >
                                            {s.icon}
                                        </motion.a>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Hero Right Actions Box */}
                        <div style={{
                            padding: '16px 20px', background: 'rgba(2,6,23,0.5)', borderRadius: '20px',
                            border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)',
                            display: 'flex', flexDirection: 'column', gap: 10, flex: '0 1 230px', minWidth: 200
                        }}>
                            <motion.button
                                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                onClick={() => setIsExportModalOpen(true)}
                                style={{
                                    width: '100%', padding: '11px 18px', borderRadius: 12,
                                    background: 'linear-gradient(135deg, #0563f3, #0284c7)',
                                    border: 'none', color: '#fff', fontSize: '0.85rem', fontWeight: 800,
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                    boxShadow: '0 8px 24px rgba(5,99,243,0.4)', fontFamily: 'Outfit, sans-serif'
                                }}
                            >
                                <Download size={15} /> Download Profile PDF
                            </motion.button>

                            <Link to="/dashboard/student/profile/edit" style={{ textDecoration: 'none' }}>
                                <motion.button
                                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                    style={{
                                        width: '100%', padding: '10px 18px', borderRadius: 12,
                                        background: 'rgba(255,255,255,0.05)',
                                        border: '1px solid rgba(255,255,255,0.12)', color: '#fff', fontSize: '0.82rem', fontWeight: 700,
                                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                        fontFamily: 'Outfit, sans-serif'
                                    }}
                                >
                                    <Edit2 size={13} /> Edit Profile Studio
                                </motion.button>
                            </Link>
                        </div>
                    </div>
                </motion.div>

                {/* ═══════════════════════════════════════════════════════════
                    METRICS STATS ROW
                ═══════════════════════════════════════════════════════════ */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 16, marginBottom: 24, width: '100%'
                }}>
                    <StatCard icon={<BookOpen size={20} />} label="Enrolled Courses" value={enrollments.length} color="#0563f3" delay={0.1} />
                    <StatCard icon={<CheckCircle size={20} />} label="Completed Courses" value={completed} color="#10b981" delay={0.18} />
                    <StatCard icon={<Clock size={20} />} label="In Progress" value={inProgress} color="#f59e0b" delay={0.26} />
                    <StatCard icon={<Award size={20} />} label="Earned Certs" value={certificates.length} color="#8b5cf6" delay={0.34} />
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    TAB NAVIGATION SWITCHER (RESPONSIVE WRAP)
                ═══════════════════════════════════════════════════════════ */}
                <div style={{
                    display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap',
                    borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 10, width: '100%'
                }}>
                    {[
                        { id: 'overview', label: 'Overview & Identity', icon: <User size={15} /> },
                        { id: 'transcripts', label: 'Academic Transcript', icon: <BookOpen size={15} /> },
                        { id: 'certificates', label: 'Certificates & Credentials', icon: <Award size={15} /> },
                        { id: 'security', label: 'Security & Activity', icon: <Shield size={15} /> },
                        { id: 'export', label: 'Data & PDF Exports', icon: <Download size={15} /> },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                padding: '10px 18px', borderRadius: 12,
                                background: activeTab === tab.id ? 'rgba(5,99,243,0.18)' : 'rgba(255,255,255,0.02)',
                                border: `1px solid ${activeTab === tab.id ? '#0563f3' : 'rgba(255,255,255,0.06)'}`,
                                color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.48)',
                                fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            <span style={{ color: activeTab === tab.id ? '#60a5fa' : 'inherit' }}>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* ═══════════════════════════════════════════════════════════
                    TAB 1: OVERVIEW & IDENTITY
                ═══════════════════════════════════════════════════════════ */}
                {activeTab === 'overview' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, width: '100%' }}>
                        {/* LEFT COLUMN */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {/* Personal Info Card */}
                            <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                <div className="dash-section-header">
                                    <div className="dash-section-title-group">
                                        <div className="dash-section-icon" style={{ background: 'rgba(5,99,243,0.12)', color: '#0563f3' }}><User size={16} /></div>
                                        <div>
                                            <h2 className="dash-section-title">Personal Identity Details</h2>
                                            <p className="dash-section-subtitle">Account attributes and verification records</p>
                                        </div>
                                    </div>
                                    <Link to="/dashboard/student/profile/edit">
                                        <button className="dash-btn-outline"><Edit2 size={13} /> Edit</button>
                                    </Link>
                                </div>
                                <div style={{ marginTop: 12 }}>
                                    <InfoRow icon={<Mail size={15} />} label="Email Address" value={p.email} />
                                    <InfoRow icon={<Phone size={15} />} label="Phone" value={p.phone} />
                                    <InfoRow icon={<MapPin size={15} />} label="Location" value={p.location} />
                                    <InfoRow icon={<Briefcase size={15} />} label="Occupation" value={p.roleTitle ? `${p.roleTitle} ${p.company ? `at ${p.company}` : ''}` : null} />
                                    <InfoRow icon={<Globe size={15} />} label="Website" value={p.website} />
                                    <InfoRow icon={<Calendar size={15} />} label="Joined Date" value={p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : null} />
                                    <InfoRow icon={<Lock size={15} />} label="2FA Auth" value={p.twoFactorEnabled ? '✅ Active & Encrypted' : '⚠️ Not Enabled'} />
                                </div>

                                {/* Biography */}
                                {p.bio && (
                                    <div style={{ marginTop: 24, padding: '20px', background: 'rgba(5,99,243,0.04)', borderRadius: 16, border: '1px solid rgba(5,99,243,0.12)' }}>
                                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0563f3', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>About Student</div>
                                        <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.92rem', lineHeight: 1.8, margin: 0 }}>{p.bio}</p>
                                    </div>
                                )}

                                {/* Skills */}
                                {skills.length > 0 && (
                                    <div style={{ marginTop: 24 }}>
                                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>Skills & Competencies Matrix</div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                            {skills.map((s, i) => (
                                                <SkillTag key={i} label={s} color={skillColors[i % skillColors.length]} />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </div>

                        {/* RIGHT COLUMN */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {/* Profile Completeness */}
                            <motion.div custom={4} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Sparkles size={16} color={completePct === 100 ? '#10b981' : '#f59e0b'} />
                                        Profile Score
                                    </div>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 900, color: completePct === 100 ? '#10b981' : '#f59e0b' }}>
                                        {completePct}%
                                    </span>
                                </div>
                                <GlowProgressBar value={completePct} color={completePct === 100 ? '#10b981' : '#f59e0b'} />
                                <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {completeFields.map((f, i) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem', color: f.done ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.25)' }}>
                                            <div style={{ width: 18, height: 18, borderRadius: '50%', background: f.done ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${f.done ? '#10b981' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                {f.done && <Check size={10} color="#10b981" />}
                                            </div>
                                            <span style={{ textTransform: 'capitalize' }}>{f.key.replace(/([A-Z])/g, ' $1')}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Learning Completion Gauge */}
                            <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                                    <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(5,99,243,0.14)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><BarChart2 size={16} /></div>
                                    <div className="dash-section-title">Academic Progress</div>
                                </div>
                                <GlowProgressBar value={avgProgress} color="#0563f3" label="Overall Curriculum Progress" />
                            </motion.div>
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════════════════════
                    TAB 2: ACADEMIC TRANSCRIPT & COURSES
                ═══════════════════════════════════════════════════════════ */}
                {activeTab === 'transcripts' && (
                    <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                            <div>
                                <h2 className="dash-section-title">Official Enrolled Courses & Progress</h2>
                                <p className="dash-section-subtitle">Detailed breakdown of active and completed educational courses</p>
                            </div>
                            <button
                                onClick={() => setIsExportModalOpen(true)}
                                className="dash-btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                            >
                                <Download size={14} /> Export Transcript PDF
                            </button>
                        </div>

                        {enrollments.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.3)' }}>
                                <BookOpen size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
                                <p>No course enrollments found yet.</p>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)', textAlign: 'left' }}>
                                            <th style={{ padding: '12px' }}>Course Title</th>
                                            <th style={{ padding: '12px' }}>Category</th>
                                            <th style={{ padding: '12px' }}>Progress</th>
                                            <th style={{ padding: '12px' }}>Status</th>
                                            <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {enrollments.map((e, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#fff' }}>
                                                <td style={{ padding: '14px 12px', fontWeight: 700 }}>
                                                    {e.courseId?.title || e.courseTitle || 'Enrolled Course Module'}
                                                </td>
                                                <td style={{ padding: '14px 12px', color: 'rgba(255,255,255,0.5)' }}>
                                                    {e.courseId?.category || 'Software Engineering'}
                                                </td>
                                                <td style={{ padding: '14px 12px', width: 180 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                        <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                                                            <div style={{ width: `${e.progressPercentage || 0}%`, height: '100%', background: '#0563f3', borderRadius: 999 }} />
                                                        </div>
                                                        <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>{e.progressPercentage || 0}%</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '14px 12px' }}>
                                                    <span style={{
                                                        padding: '4px 10px', borderRadius: 999, fontSize: '0.72rem', fontWeight: 800,
                                                        background: (e.progressPercentage || 0) >= 100 ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                                                        color: (e.progressPercentage || 0) >= 100 ? '#10b981' : '#f59e0b'
                                                    }}>
                                                        {(e.progressPercentage || 0) >= 100 ? 'COMPLETED' : 'IN PROGRESS'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                                                    <Link to={`/dashboard/student/play/${e.courseId?._id || e.courseId || ''}`}>
                                                        <button className="dash-btn-outline" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                                                            Resume Course <ChevronRight size={12} />
                                                        </button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ═══════════════════════════════════════════════════════════
                    TAB 3: CERTIFICATES & CREDENTIALS
                ═══════════════════════════════════════════════════════════ */}
                {activeTab === 'certificates' && (
                    <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                            <div>
                                <h2 className="dash-section-title">Verified Educational Certificates</h2>
                                <p className="dash-section-subtitle">Earned credentials authenticated with unique security hashes</p>
                            </div>
                            <Link to="/dashboard/student/certificates" style={{ textDecoration: 'none' }}>
                                <button className="dash-btn-outline" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>View All Certificates</button>
                            </Link>
                        </div>

                        {certificates.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '50px 0', color: 'rgba(255,255,255,0.3)' }}>
                                <Award size={48} style={{ opacity: 0.15, marginBottom: 12 }} />
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>No certificates earned yet.</p>
                                <p style={{ margin: '6px 0 0', fontSize: '0.78rem', color: 'rgba(255,255,255,0.2)' }}>Complete 100% of a course curriculum to unlock your verified credential.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                                {certificates.map((cert) => (
                                    <div key={cert._id} style={{
                                        padding: '20px', borderRadius: 18,
                                        background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(251,191,36,0.02))',
                                        border: '1px solid rgba(245,158,11,0.2)', position: 'relative'
                                    }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                                            <Award size={22} />
                                        </div>
                                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', marginBottom: 6 }}>
                                            {cert.courseId?.title || 'Professional Course Certificate'}
                                        </div>
                                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginBottom: 14 }}>
                                            Issued: {cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : 'Active'} • ID: {cert.credentialId || 'DES-CERT-8841'}
                                        </div>
                                        <Link to={`/verify-certificate/${cert._id}`} style={{ textDecoration: 'none' }}>
                                            <span style={{ fontSize: '0.78rem', color: '#f59e0b', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                                Verify Credential <ExternalLink size={12} />
                                            </span>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ═══════════════════════════════════════════════════════════
                    TAB 4: SECURITY & ACTIVITY LOGS
                ═══════════════════════════════════════════════════════════ */}
                {activeTab === 'security' && (
                    <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                            <div>
                                <h2 className="dash-section-title">Security & Device Sessions</h2>
                                <p className="dash-section-subtitle">Audit trail of authenticated sessions and login activity</p>
                            </div>
                            <Link to="/dashboard/student/security">
                                <button className="dash-btn-outline" style={{ padding: '8px 16px', fontSize: '0.8rem' }}><Shield size={14} /> Security Settings</button>
                            </Link>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {!activityLogs || activityLogs.length === 0 ? (
                                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '30px 0' }}>No recent security logs</div>
                            ) : activityLogs.slice(0, 8).map((log, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px', borderRadius: 14, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', flexWrap: 'wrap' }}>
                                    <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(16,185,129,0.12)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Zap size={16} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 200 }}>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>{log.action || 'Account Security Event'}</div>
                                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{log.device || 'Web Browser'} • {new Date(log.createdAt || Date.now()).toLocaleString()}</div>
                                    </div>
                                    <span style={{ fontSize: '0.72rem', color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>
                                        AUTHENTICATED
                                    </span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ═══════════════════════════════════════════════════════════
                    TAB 5: EXPORT & PDF DOWNLOAD CENTER
                ═══════════════════════════════════════════════════════════ */}
                {activeTab === 'export' && (
                    <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                        <div style={{ marginBottom: 24 }}>
                            <h2 className="dash-section-title">Enterprise Profile Data & Document Export Center</h2>
                            <p className="dash-section-subtitle">Download official vector PDF transcripts, structured JSON backups, and Excel CSV records</p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                            <div style={{ padding: '24px', borderRadius: 20, background: 'rgba(5,99,243,0.08)', border: '1px solid rgba(5,99,243,0.25)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <div>
                                    <FileText size={32} color="#0563f3" style={{ marginBottom: 14 }} />
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>Official PDF Dossier</h3>
                                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>High-resolution vector PDF transcript containing student metrics, enrolled courses, and verification hashes.</p>
                                </div>
                                <button onClick={() => setIsExportModalOpen(true)} className="dash-btn-primary" style={{ marginTop: 20, width: '100%' }}>
                                    <Download size={14} /> Download PDF Dossier
                                </button>
                            </div>

                            <div style={{ padding: '24px', borderRadius: 20, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <div>
                                    <Download size={32} color="#10b981" style={{ marginBottom: 14 }} />
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>JSON Data Backup</h3>
                                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>Full structured JSON payload of account records for developer portability and system backups.</p>
                                </div>
                                <button onClick={() => setIsExportModalOpen(true)} className="dash-btn-outline" style={{ marginTop: 20, width: '100%', borderColor: '#10b981', color: '#10b981' }}>
                                    Export JSON Backup
                                </button>
                            </div>

                            <div style={{ padding: '24px', borderRadius: 20, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <div>
                                    <BarChart2 size={32} color="#f59e0b" style={{ marginBottom: 14 }} />
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>CSV / Excel Sheet</h3>
                                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>Spreadsheet compatible export of course enrollments, completion rates, and certs.</p>
                                </div>
                                <button onClick={() => setIsExportModalOpen(true)} className="dash-btn-outline" style={{ marginTop: 20, width: '100%', borderColor: '#f59e0b', color: '#f59e0b' }}>
                                    Export CSV Sheet
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* ═══════════════════════════════════════════════════════════
                    EXPORT MODAL & INSTRUCTOR MODAL
                ═══════════════════════════════════════════════════════════ */}
                <ProfileDataExportModal
                    isOpen={isExportModalOpen}
                    onClose={() => setIsExportModalOpen(false)}
                    profile={p}
                    enrollments={enrollments}
                    certificates={certificates}
                />

                <InstructorApplicationModal
                    isOpen={isAppModalOpen}
                    onClose={() => setIsAppModalOpen(false)}
                    onSuccess={handleAppSuccess}
                />
            </motion.div>
        </DashboardLayout>
    );
}
