import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { liveSessionsAPI, coursesAPI } from '../../../../services/api';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import {
    Video, Plus, Search, Calendar, Clock, Users, Link as LinkIcon,
    Trash2, Edit2, PlayCircle, X, CheckCircle, Radio, ExternalLink,
    BookOpen, Timer, Zap, TrendingUp, Copy, AlertCircle
} from 'lucide-react';
import './LiveSessions.css';

const EMPTY_FORM = { title: '', courseId: '', date: '', time: '', duration: 60, meetingLink: '', description: '' };

/** Safely parse a session's scheduled date/time from multiple possible field shapes */
function parseSessionDate(s) {
    // Backend stores scheduledAt; frontend form sends date+time
    if (s.scheduledAt) return new Date(s.scheduledAt);
    if (s.date) {
        if (s.time) {
            const combined = new Date(`${s.date.split('T')[0]}T${s.time}`);
            if (!isNaN(combined)) return combined;
        }
        const d = new Date(s.date);
        if (!isNaN(d)) return d;
    }
    return null;
}

/** Format a date nicely → "Mon, Jul 30 2026" */
function fmtDate(d) {
    if (!d || isNaN(d)) return 'TBD';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

/** Format time → "09:00 PM" */
function fmtTime(s) {
    const d = parseSessionDate(s);
    if (!d) return s.time || '—';
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

/** Compute human-readable countdown */
function getCountdown(d) {
    if (!d) return null;
    const diff = d - Date.now();
    if (diff <= 0) return null;
    const days = Math.floor(diff / 86400000);
    const hrs  = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    if (days > 0) return `In ${days}d ${hrs}h`;
    if (hrs > 0)  return `In ${hrs}h ${mins}m`;
    return `In ${mins}m`;
}

/** Get status from session */
function getStatus(s) {
    if (s.status && s.status !== 'upcoming') {
        if (s.status === 'live') return 'Live';
        if (s.status === 'ended' || s.status === 'cancelled') return 'Completed';
    }
    const d = parseSessionDate(s);
    if (!d) return 'Upcoming';
    return d < new Date() ? 'Completed' : 'Upcoming';
}

/** Get course name from session */
function getCourseName(s, courses) {
    if (s.courseName) return s.courseName;
    if (s.courseId && typeof s.courseId === 'object') return s.courseId.title || '';
    if (s.courseId && courses.length) {
        const found = courses.find(c => c._id === s.courseId);
        return found ? found.title : '';
    }
    return '';
}

export default function LiveSessions() {
    const [sessions, setSessions] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [deleteId, setDeleteId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [now, setNow] = useState(Date.now());

    // Live clock for countdowns
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(t);
    }, []);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [crsRes, sRes] = await Promise.all([
                coursesAPI.getMyCourses().catch(() => ({ data: { data: [] } })),
                liveSessionsAPI.getMy().catch(() => ({ data: { data: [] } }))
            ]);
            setCourses(crsRes.data?.data || crsRes.data || []);
            setSessions(sRes.data?.data || sRes.data || []);
        } catch {
            toast.error('Failed to fetch sessions');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const filtered = useMemo(() => sessions.filter(s => {
        const cName = getCourseName(s, courses);
        const matchSearch = s.title.toLowerCase().includes(search.toLowerCase())
            || cName.toLowerCase().includes(search.toLowerCase());
        const status = getStatus(s);
        const matchStatus = filterStatus === 'All' || status === filterStatus;
        return matchSearch && matchStatus;
    }), [sessions, search, filterStatus, courses, now]);

    const upcomingCount  = useMemo(() => sessions.filter(s => getStatus(s) === 'Upcoming').length, [sessions, now]);
    const liveCount      = useMemo(() => sessions.filter(s => getStatus(s) === 'Live').length, [sessions, now]);
    const completedCount = useMemo(() => sessions.filter(s => getStatus(s) === 'Completed').length, [sessions, now]);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const scheduledAt = form.date && form.time
                ? new Date(`${form.date}T${form.time}`).toISOString()
                : form.date
                    ? new Date(form.date).toISOString()
                    : new Date().toISOString();

            const payload = { ...form, scheduledAt };
            if (isEditing) {
                await liveSessionsAPI.update(editId, payload);
                toast.success('Live session updated!');
            } else {
                await liveSessionsAPI.create(payload);
                toast.success('Live session scheduled!');
            }
            setShowCreateModal(false);
            setIsEditing(false);
            setEditId(null);
            setForm(EMPTY_FORM);
            fetchData();
        } catch (err) {
            console.error('Schedule session error:', err);
            toast.error(err.response?.data?.message || (isEditing ? 'Failed to update' : 'Failed to schedule'));
        } finally {
            setSaving(false);
        }
    };

    const handleEditClick = (session) => {
        const d = parseSessionDate(session);
        setForm({
            title: session.title || '',
            courseId: (typeof session.courseId === 'object' ? session.courseId?._id : session.courseId) || courses[0]?._id || '',
            date: d && !isNaN(d) ? d.toISOString().split('T')[0] : '',
            time: d && !isNaN(d) ? d.toTimeString().slice(0, 5) : (session.time || ''),
            duration: session.duration || 60,
            meetingLink: session.meetingLink || '',
            description: session.description || ''
        });
        setEditId(session._id);
        setIsEditing(true);
        setShowCreateModal(true);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        try {
            await liveSessionsAPI.delete(deleteId);
            setSessions(prev => prev.filter(s => s._id !== deleteId));
            toast.success('Session cancelled');
        } catch {
            toast.error('Failed to cancel session');
        }
        setDeleteId(null);
    };

    const openSchedule = () => {
        setIsEditing(false);
        setEditId(null);
        setForm({ ...EMPTY_FORM, courseId: courses[0]?._id || '' });
        setShowCreateModal(true);
    };

    const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };
    const cardAnim = { hidden: { opacity: 0, y: 20, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35 } } };

    return (
        <DashboardLayout title="Live Sessions">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">

                {/* ══ HERO ══ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                    className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(236,72,153,0.12) 0%, rgba(219,39,119,0.07) 60%, rgba(168,85,247,0.04) 100%)', borderColor: 'rgba(236,72,153,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0,30,0], y: [0,-20,0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1,1.2,1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0,-20,0], y: [0,18,0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(236,72,153,0.18)', borderColor: 'rgba(236,72,153,0.35)', color: '#f472b6' }}>
                                <Radio size={12} /><span>Live Interactions</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Live <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #f472b6, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Sessions</span>
                            </h1>
                            <p className="id2-hero-sub">Schedule, manage, and host <strong>live interactions</strong> with your students in real-time.</p>
                            <div className="id2-hero-actions">
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}
                                    className="dash-btn-primary" onClick={openSchedule}
                                    style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)', border: 'none', boxShadow: '0 8px 24px rgba(236,72,153,0.35)' }}>
                                    <Plus size={15} /> Schedule Session
                                </motion.button>
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(236,72,153,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Session Overview</div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {[
                                    { label: 'Total', value: sessions.length, icon: <Video size={18} />, color: '#f472b6' },
                                    { label: 'Upcoming', value: upcomingCount, icon: <Clock size={18} />, color: '#10b981' },
                                    { label: 'Live Now', value: liveCount, icon: <Zap size={18} />, color: '#ef4444' },
                                    { label: 'Done', value: completedCount, icon: <CheckCircle size={18} />, color: '#818cf8' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <div className="id2-hp-stat" style={{ padding: '10px 12px' }}>
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 3 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(236,72,153,0.06)', border: '1px solid rgba(236,72,153,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>COMPLETION RATE</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#f472b6' }}>{sessions.length > 0 ? Math.round((completedCount / sessions.length) * 100) : 0}%</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: sessions.length > 0 ? `${(completedCount / sessions.length) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }}
                                        style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #ec4899, #f472b6)', boxShadow: '0 0 8px rgba(236,72,153,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ══ FILTERS ══ */}
                <div style={{ display: 'flex', gap: 14, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: 400 }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sessions or courses..." className="dash-input" style={{ paddingLeft: 46 }} />
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        {['All', 'Upcoming', 'Live', 'Completed'].map(f => (
                            <button key={f} onClick={() => setFilterStatus(f)} style={{
                                padding: '9px 18px', borderRadius: 12, border: '1px solid',
                                borderColor: filterStatus === f ? '#ec4899' : 'rgba(255,255,255,0.08)',
                                background: filterStatus === f ? 'rgba(236,72,153,0.12)' : 'rgba(255,255,255,0.02)',
                                color: filterStatus === f ? '#ec4899' : 'rgba(255,255,255,0.5)',
                                fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}>{f}</button>
                        ))}
                    </div>
                </div>

                {/* ══ SESSIONS GRID ══ */}
                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 22 }}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{ height: 280, borderRadius: 22, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', animation: 'pulse 1.5s ease-in-out infinite', opacity: 0.6 }} />
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="dash-empty"
                        style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(236,72,153,0.2)', borderRadius: 24, padding: 60 }}>
                        <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(236,72,153,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <Video size={32} style={{ color: '#ec4899' }} />
                        </div>
                        <h3 style={{ color: '#fff', marginBottom: 8 }}>No Sessions Found</h3>
                        <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: 24 }}>
                            {search ? `No sessions match "${search}"` : "You haven't scheduled any live sessions yet."}
                        </p>
                        {!search && (
                            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={openSchedule}
                                className="dash-btn-primary" style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)', border: 'none', margin: '0 auto' }}>
                                <Plus size={15} /> Schedule Your First Session
                            </motion.button>
                        )}
                    </motion.div>
                ) : (
                    <motion.div variants={stagger} initial="hidden" animate="visible"
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 22 }}>
                        <AnimatePresence mode="popLayout">
                            {filtered.map(s => {
                                const status = getStatus(s);
                                const schedDate = parseSessionDate(s);
                                const countdown = status === 'Upcoming' ? getCountdown(schedDate) : null;
                                const courseName = getCourseName(s, courses);
                                const isLive = status === 'Live';
                                const isDone = status === 'Completed';

                                return (
                                    <motion.div key={s._id} variants={cardAnim} layout exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                        className={`ls-session-card${isLive ? ' ls-session-card--live' : isDone ? ' ls-session-card--done' : ''}`}
                                        whileHover={{ y: -6, transition: { duration: 0.2 } }}>
                                        {isLive && <div className="ls-live-ring" />}

                                        {/* Gradient top accent */}
                                        <div className="ls-card-accent" style={{
                                            background: isLive
                                                ? 'linear-gradient(90deg, #ef4444, #f97316)'
                                                : isDone
                                                    ? 'linear-gradient(90deg, #475569, #64748b)'
                                                    : 'linear-gradient(90deg, #ec4899, #8b5cf6)'
                                        }} />

                                        {/* Card Header */}
                                        <div className="ls-card-header">
                                            <div className={`ls-badge ${isLive ? 'ls-badge--live' : isDone ? 'ls-badge--done' : 'ls-badge--upcoming'}`}>
                                                {isLive && <span className="ls-live-dot" />}
                                                {isLive ? 'LIVE NOW' : isDone ? 'Completed' : 'Upcoming'}
                                            </div>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                {!isDone && (
                                                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                        className="ls-icon-btn ls-icon-btn--edit" title="Edit" onClick={() => handleEditClick(s)}>
                                                        <Edit2 size={13} />
                                                    </motion.button>
                                                )}
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                    className="ls-icon-btn ls-icon-btn--del" title="Cancel" onClick={() => setDeleteId(s._id)}>
                                                    <Trash2 size={13} />
                                                </motion.button>
                                            </div>
                                        </div>

                                        {/* Title & Course */}
                                        <div style={{ flex: 1 }}>
                                            <h3 className="ls-card-title">{s.title}</h3>
                                            {courseName && (
                                                <div className="ls-card-course">
                                                    <BookOpen size={12} style={{ color: '#ec4899', flexShrink: 0 }} />
                                                    <span>{courseName}</span>
                                                </div>
                                            )}
                                            {countdown && (
                                                <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="ls-countdown-pill">
                                                    <Timer size={11} />
                                                    {countdown}
                                                </motion.div>
                                            )}
                                        </div>

                                        {/* Info Grid */}
                                        <div className="ls-info-grid">
                                            <div className="ls-info-cell">
                                                <Calendar size={14} style={{ color: '#ec4899', flexShrink: 0 }} />
                                                <div>
                                                    <div className="ls-info-val">{fmtDate(schedDate)}</div>
                                                    <div className="ls-info-lbl">Date</div>
                                                </div>
                                            </div>
                                            <div className="ls-info-cell">
                                                <Clock size={14} style={{ color: '#818cf8', flexShrink: 0 }} />
                                                <div>
                                                    <div className="ls-info-val">{fmtTime(s)}</div>
                                                    <div className="ls-info-lbl">Time</div>
                                                </div>
                                            </div>
                                            <div className="ls-info-cell">
                                                <Timer size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                                                <div>
                                                    <div className="ls-info-val">{s.duration || 60} min</div>
                                                    <div className="ls-info-lbl">Duration</div>
                                                </div>
                                            </div>
                                            <div className="ls-info-cell">
                                                <Users size={14} style={{ color: '#f59e0b', flexShrink: 0 }} />
                                                <div>
                                                    <div className="ls-info-val">{s.attendees?.length || 0}</div>
                                                    <div className="ls-info-lbl">Attendees</div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Meeting link preview */}
                                        {s.meetingLink && (
                                            <div className="ls-link-preview">
                                                <LinkIcon size={12} style={{ color: '#60a5fa', flexShrink: 0 }} />
                                                <span className="ls-link-text">{s.meetingLink}</span>
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="ls-actions">
                                            {isDone ? (
                                                <div className="ls-done-pill">
                                                    <CheckCircle size={14} />
                                                    Session Ended
                                                </div>
                                            ) : s.meetingLink ? (
                                                <motion.a whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                                    href={s.meetingLink.startsWith('http') ? s.meetingLink : `https://${s.meetingLink}`}
                                                    target="_blank" rel="noopener noreferrer"
                                                    className={`ls-start-btn${isLive ? ' ls-start-btn--live' : ''}`}>
                                                    {isLive ? <><Radio size={15} /> Join Live</> : <><PlayCircle size={15} /> Start Session</>}
                                                </motion.a>
                                            ) : (
                                                <button disabled className="ls-start-btn ls-start-btn--disabled">
                                                    <AlertCircle size={14} /> No Link Set
                                                </button>
                                            )}
                                            <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }}
                                                className="ls-copy-btn" title="Copy meeting link"
                                                onClick={() => {
                                                    if (!s.meetingLink) { toast.error('No meeting link set'); return; }
                                                    navigator.clipboard.writeText(s.meetingLink);
                                                    toast.success('Link copied!');
                                                }}>
                                                <Copy size={15} />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}

                {/* ══ CREATE / EDIT MODAL ══ */}
                {showCreateModal && document.body && createPortal(
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.4)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                        <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="dashboard-card-premium" style={{ width: '100%', maxWidth: 480, padding: 0, overflow: 'hidden', background: '#0b1120' }}>
                            {/* Modal Header */}
                            <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'linear-gradient(135deg, rgba(236,72,153,0.08), rgba(168,85,247,0.04))', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Video size={18} color="#fff" />
                                    </div>
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, color: '#fff' }}>
                                            {isEditing ? 'Edit Live Session' : 'Schedule Live Session'}
                                        </h2>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Fill in session details below</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowCreateModal(false)} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', borderRadius: 10, width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Modal Form */}
                            <form onSubmit={handleSave} style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <div className="dash-form-group" style={{ margin: 0 }}>
                                    <label className="dash-label">Session Title *</label>
                                    <input className="dash-input" required value={form.title}
                                        onChange={e => setForm({ ...form, title: e.target.value })}
                                        placeholder="e.g. Q&A and Project Review" />
                                </div>

                                <div className="dash-form-group" style={{ margin: 0 }}>
                                    <label className="dash-label">Related Course *</label>
                                    <select className="dash-select" required value={form.courseId}
                                        onChange={e => setForm({ ...form, courseId: e.target.value })}>
                                        <option value="" disabled>Select a course</option>
                                        {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                                    </select>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                                    <div className="dash-form-group" style={{ margin: 0 }}>
                                        <label className="dash-label">Date *</label>
                                        <input type="date" className="dash-input" required value={form.date}
                                            onChange={e => setForm({ ...form, date: e.target.value })} />
                                    </div>
                                    <div className="dash-form-group" style={{ margin: 0 }}>
                                        <label className="dash-label">Time *</label>
                                        <input type="time" className="dash-input" required value={form.time}
                                            onChange={e => setForm({ ...form, time: e.target.value })} />
                                    </div>
                                    <div className="dash-form-group" style={{ margin: 0 }}>
                                        <label className="dash-label">Duration (Mins)</label>
                                        <ValidatedInput type="text" className="dash-input" required
                                            validationType="number"
                                            value={form.duration}
                                            onChange={e => setForm({ ...form, duration: e.target.value })} />
                                    </div>
                                </div>

                                <div className="dash-form-group" style={{ margin: 0 }}>
                                    <label className="dash-label">Meeting Link (Zoom / Google Meet)</label>
                                    <input type="text" className="dash-input" value={form.meetingLink}
                                        onChange={e => setForm({ ...form, meetingLink: e.target.value })}
                                        placeholder="https://meet.google.com/... or any link/text" />
                                </div>

                                <div className="dash-form-group" style={{ margin: 0 }}>
                                    <label className="dash-label">Description (Optional)</label>
                                    <textarea className="dash-input" rows={2} value={form.description}
                                        onChange={e => setForm({ ...form, description: e.target.value })}
                                        placeholder="What will you cover in this session?"
                                        style={{ resize: 'vertical', minHeight: 60, fontFamily: 'inherit' }} />
                                </div>

                                <div style={{ paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                    <button type="button" className="dash-btn-outline" onClick={() => setShowCreateModal(false)}>Cancel</button>
                                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                        type="submit" className="dash-btn-primary"
                                        disabled={saving}
                                        style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)', border: 'none', minWidth: 110, opacity: saving ? 0.7 : 1 }}>
                                        {saving
                                            ? <><div className="ls-spinner" />Saving...</>
                                            : isEditing ? <><CheckCircle size={15} />Update Session</> : <><Plus size={15} />Schedule</>
                                        }
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>,
                    document.body
                )}

                {/* ══ DELETE MODAL ══ */}
                {deleteId && document.body && createPortal(
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.4)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                        <motion.div initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="dashboard-card-premium" style={{ maxWidth: 440, width: '100%', textAlign: 'center', padding: '48px 40px', border: '1px solid rgba(244,63,94,0.2)', background: '#0b1120' }}>
                            <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                <Trash2 size={32} style={{ color: '#f43f5e' }} />
                            </div>
                            <h2 style={{ fontSize: '1.3rem', color: '#fff', marginBottom: 10 }}>Cancel Session?</h2>
                            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 32, lineHeight: 1.7 }}>
                                This action cannot be undone.<br />Enrolled students will be notified automatically.
                            </p>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>Keep It</button>
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    className="dash-btn-primary" style={{ flex: 1, background: 'linear-gradient(135deg, #f43f5e, #be123c)', border: 'none' }}
                                    onClick={confirmDelete}>
                                    <Trash2 size={14} /> Cancel Session
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>,
                    document.body
                )}
            </motion.div>
        </DashboardLayout>
    );
}
