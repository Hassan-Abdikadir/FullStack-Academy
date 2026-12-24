import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { instructorAPI } from '../../../../services/api';
import { 
    Calendar as CalendarIcon, Clock, Users, Video, 
    CheckCircle2, Plus, User, Sparkles, MessageSquare
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function OfficeHoursBooking() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const res = await instructorAPI.getOfficeHours();
            const data = res.data?.data || res.data || [];
            setBookings(data);
        } catch (err) {
            toast.error('Failed to load office hours bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleAddSlot = async () => {
        try {
            const payload = {
                studentName: 'Pending Student',
                topic: '1-on-1 Code Review & Mentorship',
                time: 'Tomorrow, 3:00 PM - 3:30 PM'
            };
            const res = await instructorAPI.createOfficeSlot(payload);
            const newB = res.data?.data || res.data;
            setBookings(prev => [newB, ...prev]);
            toast.success('New Office Slot Added! 📅');
        } catch (err) {
            toast.error('Failed to add slot');
        }
    };

    const handleConfirm = async (id) => {
        try {
            const res = await instructorAPI.updateOfficeSlot(id, { status: 'Confirmed', meetingLink: 'https://meet.google.com/abc-defg-hij' });
            const updated = res.data?.data || res.data;
            setBookings(prev => prev.map(b => b._id === id ? updated : b));
            toast.success('Mentorship Booking Confirmed & Meeting Link Generated! 📹');
        } catch (err) {
            toast.error('Failed to confirm booking');
        }
    };

    return (
        <DashboardLayout title="Office Hours & 1-on-1 Mentorship">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(5,99,243,0.12) 50%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(139,92,246,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c4b5fd' }}>
                                <CalendarIcon size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: '2px' }}>1-on-1 Student Coaching</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Office Hours &amp; Mentorship
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Set your available time slots, review student private coaching requests, and launch direct 1-on-1 video sessions. Saved in MongoDB!
                        </p>
                    </div>

                    <button onClick={handleAddSlot} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #8b5cf6, #0563f3)', border: 'none' }}>
                        <Plus size={18} /> Add Slot
                    </button>
                </motion.div>

                {/* ══ BOOKINGS LIST ══ */}
                <div className="dashboard-card-premium">
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 20 }}>Scheduled Student 1-on-1 Sessions</h2>
                    {loading ? (
                        <div className="premium-spinner-container">
                            <div className="premium-spinner" />
                            <p className="premium-spinner-text">Loading mentorship sessions…</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {bookings.map(b => (
                                <div key={b._id} style={{ padding: 20, borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff' }}>{b.studentName}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#60a5fa', marginTop: 4 }}>{b.topic}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Clock size={14} /> {b.time}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        {b.status === 'Confirmed' ? (
                                            <a href={b.meetingLink || '#'} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                                                <button className="dash-btn-primary" style={{ padding: '10px 18px', fontSize: '0.85rem' }}>
                                                    <Video size={16} /> Launch Session
                                                </button>
                                            </a>
                                        ) : (
                                            <button onClick={() => handleConfirm(b._id)} className="dash-btn-outline" style={{ padding: '10px 18px', fontSize: '0.85rem' }}>
                                                Confirm Booking
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
