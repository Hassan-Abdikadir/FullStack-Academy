import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { calendarAPI } from '../../../../services/api';
import { 
    Calendar as CalendarIcon, Clock, Radio, FileText, CheckCircle2, 
    Plus, ChevronLeft, ChevronRight, Video, MapPin, Sparkles, Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudyCalendar() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const res = await calendarAPI.getEvents();
            const data = res.data?.data || res.data || [];
            setEvents(data);
        } catch (err) {
            toast.error('Failed to load study calendar');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const typeBadges = {
        live: { label: 'Live Session', color: '#f43f5e', icon: <Radio size={14} /> },
        assignment: { label: 'Assignment', color: '#f59e0b', icon: <FileText size={14} /> },
        quiz: { label: 'Quiz / Exam', color: '#10b981', icon: <CheckCircle2 size={14} /> },
        custom: { label: 'Reminder', color: '#0563f3', icon: <Sparkles size={14} /> }
    };

    const handleDelete = async (id) => {
        try {
            await calendarAPI.deleteEvent(id);
            setEvents(prev => prev.filter(e => e._id !== id));
            toast.success('Event removed');
        } catch (err) {
            toast.error('Failed to delete event');
        }
    };

    return (
        <DashboardLayout title="Study Calendar">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(139,92,246,0.1) 50%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(5,99,243,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(5,99,243,0.15)', border: '1px solid rgba(5,99,243,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0563f3' }}>
                                <CalendarIcon size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '2px' }}>Schedule Hub</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Study &amp; Event Calendar
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Never miss a live session, assignment deadline, or quiz milestone across your enrolled courses. Saved in MongoDB!
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                        <button onClick={() => toast.success('Event synced with Google Calendar! 📅')} className="dash-btn-primary" style={{ padding: '14px 24px' }}>
                            <Sparkles size={18} /> Sync Calendar
                        </button>
                    </div>
                </motion.div>

                {/* ══ UPCOMING EVENTS LIST ══ */}
                <div className="dashboard-card-premium">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <div className="dash-section-title">Upcoming Academic Schedule</div>
                        <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>August 2026</span>
                    </div>

                    {loading ? (
                        <div className="premium-spinner-container">
                            <div className="premium-spinner" />
                            <p className="premium-spinner-text">Loading academic calendar events…</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {events.length === 0 ? (
                                <div style={{ textTransform: 'none', textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '30px' }}>
                                    No calendar events found.
                                </div>
                            ) : events.map(ev => {
                                const badge = typeBadges[ev.type] || typeBadges.custom;
                                return (
                                    <motion.div
                                        key={ev._id}
                                        whileHover={{ x: 4 }}
                                        style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                            padding: '20px 24px', borderRadius: 20,
                                            background: 'rgba(255,255,255,0.02)', border: `1px solid ${badge.color}25`,
                                            flexWrap: 'wrap', gap: 16
                                        }}
                                    >
                                        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1, minWidth: 260 }}>
                                            <div style={{ width: 50, height: 50, borderRadius: 16, background: badge.color + '15', border: `1px solid ${badge.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: badge.color, flexShrink: 0 }}>
                                                {badge.icon}
                                            </div>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                                                    <span style={{ padding: '3px 10px', borderRadius: 8, background: badge.color + '20', color: badge.color, fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase' }}>
                                                        {badge.label}
                                                    </span>
                                                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{ev.course}</span>
                                                </div>
                                                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', margin: 0 }}>{ev.title}</h3>
                                                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>Host: {ev.instructor}</div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff' }}>{ev.date}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', marginTop: 2 }}>
                                                    <Clock size={12} /> {ev.time}
                                                </div>
                                            </div>

                                            <button onClick={() => toast.success(`Reminder set for ${ev.title}`)} className="dash-btn-outline" style={{ padding: '10px 18px', fontSize: '0.82rem' }}>
                                                Set Reminder
                                            </button>
                                            <button onClick={() => handleDelete(ev._id)} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: 4 }}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
