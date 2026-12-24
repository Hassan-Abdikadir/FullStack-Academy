import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { notificationsAPI } from '../../../../services/api';
import { 
    Send, Megaphone, Users, Mail, Bell, 
    Sparkles, CheckCircle2, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function BroadcastSystem() {
    const [targetAudience, setTargetAudience] = useState('all');
    const [channel, setChannel] = useState('both');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const handleSendBroadcast = async (e) => {
        e.preventDefault();
        if (!subject || !message) {
            toast.error('Please enter subject and message body');
            return;
        }

        try {
            setSending(true);
            const res = await notificationsAPI.sendBroadcast({
                targetAudience,
                channel,
                title: subject,
                message
            });
            const msg = res.data?.message || 'Broadcast dispatched successfully!';
            toast.success(msg, { duration: 4000 });
            setSubject('');
            setMessage('');
        } catch (err) {
            toast.error('Failed to dispatch broadcast');
        } finally {
            setSending(false);
        }
    };

    return (
        <DashboardLayout title="Broadcast System">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.14) 0%, rgba(139,92,246,0.1) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(245,158,11,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                                <Megaphone size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '2px' }}>System Announcements</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Email &amp; Broadcast System
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Send targeted email updates, platform banner announcements, and push notifications to all users. Saved in MongoDB!
                        </p>
                    </div>
                </motion.div>

                {/* ══ BROADCAST FORM ══ */}
                <div className="dashboard-card-premium" style={{ maxWidth: 720 }}>
                    <form onSubmit={handleSendBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="dash-form-group">
                                <label className="dash-label">Target Audience</label>
                                <select className="dash-input" value={targetAudience} onChange={e => setTargetAudience(e.target.value)}>
                                    <option value="all">All Platform Users (Ardayda &amp; Macallimiinta)</option>
                                    <option value="students">Enrolled Students Only</option>
                                    <option value="instructors">Verified Instructors Only</option>
                                </select>
                            </div>

                            <div className="dash-form-group">
                                <label className="dash-label">Delivery Channel</label>
                                <select className="dash-input" value={channel} onChange={e => setChannel(e.target.value)}>
                                    <option value="both">Email &amp; In-App Banner (Recommended)</option>
                                    <option value="email">Email Broadcast Only</option>
                                    <option value="banner">In-App Notification Only</option>
                                </select>
                            </div>
                        </div>

                        <div className="dash-form-group">
                            <label className="dash-label">Subject / Announcement Title</label>
                            <input type="text" className="dash-input" placeholder="e.g. Platform Maintenance Notice or New Feature Launch" value={subject} onChange={e => setSubject(e.target.value)} />
                        </div>

                        <div className="dash-form-group">
                            <label className="dash-label">Message Content</label>
                            <textarea className="dash-input" rows={8} placeholder="Write your broadcast message here..." value={message} onChange={e => setMessage(e.target.value)} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button type="submit" disabled={sending} className="dash-btn-primary" style={{ padding: '14px 32px', background: 'linear-gradient(135deg, #f59e0b, #ec4899)', border: 'none' }}>
                                <Send size={18} /> {sending ? 'Dispatching…' : 'Dispatch Broadcast'}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
