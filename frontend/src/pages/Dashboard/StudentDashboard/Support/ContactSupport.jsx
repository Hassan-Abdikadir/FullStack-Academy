import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { contactAPI } from '../../../../services/api';
import { 
    Send, MessageSquare, HelpCircle, Phone, Mail, 
    MapPin, CheckCircle, Sparkles, Clock, ShieldCheck, 
    Zap, Headphones, Globe, ArrowRight, Smartphone
} from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';

export default function ContactSupport() {
    const [form, setForm] = useState({ subject: '', category: 'general', message: '' });
    const [attachment, setAttachment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.subject || !form.message) { toast.error('Please fill in all fields'); return; }
        
        setLoading(true);
        try {
            await contactAPI.submitForm(form);
            setSuccess(true);
            setForm({ subject: '', category: 'general', message: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send message');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <DashboardLayout title="Human Support Sync">
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="dashboard-card-premium" style={{ maxWidth: 650, margin: '80px auto', textAlign: 'center', padding: '80px 40px', background: 'linear-gradient(135deg, rgba(8,16,48,0.9), rgba(16,185,129,0.05))', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 32, boxShadow: '0 40px 100px rgba(0,0,0,0.5), inset 0 0 60px rgba(16,185,129,0.05)' }}>
                    
                    <motion.div initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.2 }}
                        style={{ width: 120, height: 120, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px', position: 'relative' }}>
                        <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }} transition={{ duration: 3, repeat: Infinity }} style={{ position: 'absolute', inset: -20, border: '2px solid rgba(16,185,129,0.2)', borderRadius: '50%' }} />
                        <CheckCircle size={60} strokeWidth={1.5} />
                    </motion.div>

                    <h2 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fff', marginBottom: 16, letterSpacing: '-1.2px' }}>Request Transmitted</h2>
                    <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.5)', maxWidth: 450, margin: '0 auto 48px', lineHeight: 1.7, fontWeight: 500 }}>
                        Your support ticket has been encrypted and successfully routed to our primary response core. An expert advisor will synchronize with you shortly.
                    </p>
                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="dash-btn-outline" style={{ padding: '16px 32px', borderRadius: 16, fontWeight: 800 }} onClick={() => setSuccess(false)}>Draft Another</motion.button>
                        <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }} className="dash-btn-primary" style={{ padding: '16px 32px', borderRadius: 16, background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', fontWeight: 800, boxShadow: '0 10px 30px rgba(16,185,129,0.3)' }} onClick={() => window.location.href = '/dashboard/student'}>Back to Console</motion.button>
                    </div>
                </motion.div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Human Support System">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ── Support Protocol Hero ── */}
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ 
                        padding: '28px 32px', borderRadius: 32, marginBottom: 32,
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(5,99,243,0.1) 100%)',
                        border: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: 40
                    }}
                >
                    <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
                    
                    <div style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 320 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#10b981', fontSize: '0.8rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2.5px', marginBottom: 16 }}>
                            <Headphones size={14} fill="currentColor" /> Strategic Support
                        </div>
                        <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 20px', letterSpacing: '-1.5px', lineHeight: 1.1 }}>Experience <span style={{ color: '#10b981' }}>Premium</span> Assistance</h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.1rem', lineHeight: 1.7, margin: 0, maxWidth: 500 }}>
                            Direct access to our elite support core. Whether it's technical synchronization or complex inquiries, we're here to optimize your trajectory.
                        </p>
                    </div>

                    <div className="sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 20, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '24px', background: 'rgba(2,6,23,0.4)', backdropFilter: 'blur(12px)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)', minWidth: 140 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 12px #10b981', animation: 'pulse 2s infinite' }} />
                            <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Live Status</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff' }}>Online</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '24px', background: 'rgba(2,6,23,0.4)', backdropFilter: 'blur(12px)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)', minWidth: 140 }}>
                            <Clock size={20} color="#f59e0b" />
                            <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>Wait Time</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff' }}>~5 min</div>
                        </div>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) 1fr', gap: 32, alignItems: 'start' }}>
                    
                    {/* ══ High-Performance Form ══ */}
                    <motion.form 
                        initial={{ opacity: 0, x: -30 }} 
                        animate={{ opacity: 1, x: 0 }} 
                        transition={{ delay: 0.2 }}
                        className="dashboard-card-premium" 
                        onSubmit={handleSubmit} 
                        style={{ padding: '48px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 32, position: 'relative', overflow: 'hidden' }}
                    >
                        <div style={{ position: 'absolute', top: -150, left: -150, width: 400, height: 400, background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
                        
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
                                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                    <Send size={18} />
                                </div>
                                <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '-0.5px' }}>Transmit Intelligence</h2>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24, marginBottom: 32 }}>
                                <div className="dash-form-group">
                                    <label className="dash-label" style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 12 }}>Sector</label>
                                    <div style={{ position: 'relative' }}>
                                        <select 
                                            className="dash-input" 
                                            value={form.category} 
                                            onChange={e => setForm({ ...form, category: e.target.value })} 
                                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, color: '#fff', padding: '16px 20px', appearance: 'none', cursor: 'pointer', width: '100%', outline: 'none' }}
                                        >
                                            <option value="general">Global Query</option>
                                            <option value="technical">System Interface</option>
                                            <option value="billing">Financial Ledger</option>
                                            <option value="course">Content Core</option>
                                            <option value="feedback">Strategic Feedback</option>
                                        </select>
                                        <div style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', opacity: 0.4 }}><ArrowRight size={14} style={{ rotate: '90deg' }} /></div>
                                    </div>
                                </div>
                                <div className="dash-form-group">
                                    <label className="dash-label" style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 12 }}>Subject Vector</label>
                                    <ValidatedInput 
                                        type="text" 
                                        className="dash-input" 
                                        placeholder="Identify your inquiry trajectory" 
                                        value={form.subject} 
                                        onChange={e => setForm({ ...form, subject: e.target.value })} 
                                        required 
                                        validationType="name"
                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px', width: '100%', color: '#fff', outline: 'none' }} 
                                    />
                                </div>
                            </div>

                            <div className="dash-form-group" style={{ marginBottom: 24 }}>
                                <label className="dash-label" style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 12 }}>Transmission Data</label>
                                <ValidatedInput 
                                    textarea
                                    className="dash-textarea" 
                                    placeholder="Provide comprehensive details regarding your current status..." 
                                    style={{ minHeight: 240, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 24, color: '#fff', padding: '24px', lineHeight: 1.7, outline: 'none' }} 
                                    value={form.message} 
                                    onChange={e => setForm({ ...form, message: e.target.value })} 
                                    required 
                                    validationType="name"
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <input type="file" id="attachment" style={{ display: 'none' }} onChange={e => setAttachment(e.target.files[0])} />
                                    <label htmlFor="attachment" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, cursor: 'pointer', color: '#fff', fontSize: '0.85rem', fontWeight: 700, transition: 'all 0.3s' }}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                                        {attachment ? 'Change Attachment' : 'Attach File'}
                                    </label>
                                    {attachment && <span style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 600 }}>{attachment.name}</span>}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>Max size: 5MB (PDF, PNG, JPG)</div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <motion.button 
                                    type="submit" 
                                    className="dash-btn-primary" 
                                    disabled={loading} 
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    style={{ 
                                        padding: '18px 48px', borderRadius: 18, fontSize: '1rem', fontWeight: 900, 
                                        background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none',
                                        boxShadow: '0 15px 40px rgba(16,185,129,0.4), inset 0 2px 10px rgba(255,255,255,0.2)',
                                        color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12
                                    }}
                                >
                                    {loading ? (
                                        <>
                                            <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> 
                                            Syncing...
                                        </>
                                    ) : (
                                        <>
                                            <Zap size={18} fill="currentColor" /> Initiate Transmission
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </div>
                    </motion.form>

                    {/* ══ Elite Contact Grids ══ */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        <motion.div 
                            initial={{ opacity: 0, x: 30 }} 
                            animate={{ opacity: 1, x: 0 }} 
                            transition={{ delay: 0.3 }}
                            className="dashboard-card-premium" 
                            style={{ background: 'rgba(2,6,23,0.4)', backdropFilter: 'blur(30px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 32, padding: 40 }}
                        >
                            <h3 style={{ margin: '0 0 32px', fontSize: '1.3rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Globe size={20} color="#10b981" /> Connection Hub
                            </h3>
                            
                            {[
                                { icon: <Mail size={20}/>, label: 'Secure Email', val: 'core@fullstackacademy.io', color: '#0563f3' },
                                { icon: <Smartphone size={20}/>, label: 'Direct Sync', val: '+44 (0) 20 7946 0123', color: '#10b981' },
                                { icon: <ArrowRight size={20}/>, label: 'Discord Core', val: 'discord.gg/academy-elite', color: '#5865F2' },
                            ].map((info, i) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, y: 15 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    transition={{ delay: 0.4 + i * 0.1 }}
                                    whileHover={{ x: 8 }}
                                    style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: i === 2 ? 0 : 32, cursor: 'pointer' }}
                                >
                                    <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: info.color, flexShrink: 0, transition: 'all 0.3s' }}>
                                        {info.icon}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 900, letterSpacing: '1.5px', marginBottom: 6 }}>{info.label}</div>
                                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{info.val}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ delay: 0.5 }} 
                            whileHover={{ y: -8, background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.3)' }}
                            className="dashboard-card-premium" 
                            style={{ display: 'flex', alignItems: 'center', gap: 24, cursor: 'pointer', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.1)', borderRadius: 24, padding: 28, transition: 'all 0.4s ease' }} 
                            onClick={() => window.location.href = '/dashboard/student/help'}
                        >
                            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(16,185,129,0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 0 25px rgba(16,185,129,0.2)' }}>
                                <Sparkles size={32} />
                            </div>
                            <div>
                                <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>Instant Knowledge</h3>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5, fontWeight: 600 }}>Browse our neural help database for immediate solutions.</p>
                            </div>
                        </motion.div>

                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ delay: 0.6 }}
                            className="dashboard-card-premium" 
                            style={{ display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 24, padding: 24 }}
                        >
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <ShieldCheck size={22} />
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600, lineHeight: 1.5 }}>
                                End-to-end encrypted communication protocol active.
                            </div>
                        </motion.div>
                    </div>
                </div>

                <style>{`
                    @keyframes spin { to { transform: rotate(360deg); } }
                    @keyframes pulse {
                        0% { box-shadow: 0 0 0 0 rgba(16,185,129, 0.4); }
                        70% { box-shadow: 0 0 0 10px rgba(16,185,129, 0); }
                        100% { box-shadow: 0 0 0 0 rgba(16,185,129, 0); }
                    }
                `}</style>

            </motion.div>
        </DashboardLayout>
    );
}
