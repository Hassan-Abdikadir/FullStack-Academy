import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Settings, User, Camera, Mail, Globe, Youtube, Linkedin, Github, Shield, Save, CheckCircle, Lock, X } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { authAPI } from '../../../../services/api';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';

export default function InstructorSettings() {
    const { user, login } = useAuth(); // Assuming login updates context
    const [loading, setLoading] = useState(false);
    
    const [form, setForm] = useState({
        fullName: '',
        email: '',
        title: '',
        bio: '',
        website: '',
        linkedin: '',
        youtube: '',
        github: ''
    });

    useEffect(() => {
        if (user) {
            setForm({
                fullName: user.fullName || '',
                email: user.email || '',
                title: user.title || '',
                bio: user.bio || '',
                website: user.socials?.website || '',
                linkedin: user.socials?.linkedin || '',
                youtube: user.socials?.youtube || '',
                github: user.socials?.github || ''
            });
        }
    }, [user]);

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = {
                fullName: form.fullName,
                title: form.title,
                bio: form.bio,
                socials: {
                    website: form.website,
                    linkedin: form.linkedin,
                    youtube: form.youtube,
                    github: form.github
                }
            };
            const res = await authAPI.updateProfile(payload);
            // Updating auth context state if method exists or relying on refresh
            if (res.data?.data?.user) {
                // If context exposes a way to manual set:
                localStorage.setItem('user', JSON.stringify(res.data.data.user));
                window.dispatchEvent(new Event('storage')); 
            }
            toast.success('Instructor profile updated successfully!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error updating profile');
        } finally {
            setLoading(false);
        }
    };

    // Password Update Logic
    const [showPwdModal, setShowPwdModal] = useState(false);
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', password: '', passwordConfirm: '' });
    const [pwdLoading, setPwdLoading] = useState(false);

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (pwdForm.password !== pwdForm.passwordConfirm) return toast.error("Passwords don't match");
        try {
            setPwdLoading(true);
            const res = await authAPI.updatePassword({
                passwordCurrent: pwdForm.currentPassword,
                password: pwdForm.password,
                passwordConfirm: pwdForm.passwordConfirm
            });
            localStorage.setItem('token', res.data.token);
            toast.success("Password changed successfully!");
            setShowPwdModal(false);
            setPwdForm({ currentPassword: '', password: '', passwordConfirm: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update password");
        } finally {
            setPwdLoading(false);
        }
    };

    return (
        <DashboardLayout title="Instructor Settings">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(5,99,243,0.07) 60%, rgba(99,102,241,0.04) 100%)', borderColor: 'rgba(16,185,129,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(5,99,243,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -25, 0], y: [0, 18, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(16,185,129,0.18)', borderColor: 'rgba(16,185,129,0.35)', color: '#34d399' }}>
                                <Settings size={12} />
                                <span>Preferences</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Account <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #10b981, #0563f3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Settings</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Manage your <strong>public profile</strong>, security preferences, and payout methods.
                            </p>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(16,185,129,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Profile Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Profile', value: user?.fullName ? '✓ Set' : 'Empty', icon: <User size={20} />, color: user?.fullName ? '#10b981' : '#f59e0b' },
                                    { label: 'Socials', value: [form.website, form.linkedin, form.youtube, form.github].filter(Boolean).length, icon: <Globe size={20} />, color: '#818cf8' },
                                    { label: 'Security', value: '2FA', icon: <Shield size={20} />, color: '#10b981' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color, fontSize: typeof s.value === 'string' ? '1.3rem' : '1.9rem' }}>{s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>PROFILE COMPLETION</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#10b981' }}>
                                        {Math.round(([form.fullName, form.title, form.bio, form.website, form.linkedin].filter(Boolean).length / 5) * 100)}%
                                    </span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.round(([form.fullName, form.title, form.bio, form.website, form.linkedin].filter(Boolean).length / 5) * 100)}%` }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #10b981, #34d399)', boxShadow: '0 0 8px rgba(16,185,129,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(300px, 350px)', gap: 24 }}>
                    {/* Main Settings Form */}
                    <div className="dashboard-card-premium" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)', display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,99,243,0.15))', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <User size={20} />
                            </div>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>Public Profile</h1>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>This information will be displayed on your instructor page.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSave} style={{ padding: '30px' }}>
                        <div style={{ display: 'flex', gap: 30, alignItems: 'flex-start', marginBottom: 40 }}>
                            <div style={{ position: 'relative' }}>
                                <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'linear-gradient(135deg, #0563f3, #7c3aed)', border: '4px solid #081028', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '3rem' }}>
                                    {(form.fullName || 'I').charAt(0)}
                                </div>
                                <button type="button" className="dash-btn-primary" style={{ position: 'absolute', bottom: 0, right: 0, width: 36, height: 36, borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', color: '#000', border: '2px solid #081028' }}>
                                    <Camera size={16} />
                                </button>
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: '0 0 10px' }}>Profile Avatar</h3>
                                <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5, margin: '0 0 16px', maxWidth: 400 }}>Upload a professional headshot. JPEG, PNG no larger than 2MB.</p>
                            </div>
                        </div>

                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 10, margin: '0 0 20px', color: '#fff' }}>Basic Information</h3>

                        <div className="dash-form-row">
                            <div className="dash-form-group">
                                <label className="dash-label">Full Name</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }}/>
                                    <ValidatedInput type="text" className="dash-input" 
                                        validationType="name"
                                        style={{ paddingLeft: 42 }} value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required />
                                </div>
                            </div>
                            <div className="dash-form-group">
                                <label className="dash-label">Professional Title</label>
                                <ValidatedInput type="text" className="dash-input" placeholder="e.g. Senior Backend Developer" value={form.title} onChange={e => setForm({...form, title: e.target.value})} 
                                    validationType="name" />
                            </div>
                        </div>

                        <div className="dash-form-group">
                            <label className="dash-label">Instructor Biography</label>
                            <ValidatedInput textarea className="dash-textarea" style={{ minHeight: 120 }} value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} placeholder="Tell students about your experience..." 
                                validationType="name" />
                        </div>

                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 10, margin: '40px 0 20px', color: '#fff' }}>Links & Social Media</h3>

                        <div className="dash-form-row">
                            <div className="dash-form-group">
                                <label className="dash-label">Personal Website</label>
                                <div style={{ position: 'relative' }}>
                                    <Globe size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', zIndex: 1 }}/>
                                    <ValidatedInput type="url" className="dash-input" style={{ paddingLeft: 42 }} placeholder="https://..." value={form.website} onChange={e => setForm({...form, website: e.target.value})} 
                                        validationType="name" />
                                </div>
                            </div>
                            <div className="dash-form-group">
                                <label className="dash-label">LinkedIn Profile</label>
                                <div style={{ position: 'relative' }}>
                                    <Linkedin size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', zIndex: 1 }}/>
                                    <ValidatedInput type="text" className="dash-input" style={{ paddingLeft: 42 }} placeholder="url" value={form.linkedin} onChange={e => setForm({...form, linkedin: e.target.value})} 
                                        validationType="name" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="dash-form-row">
                            <div className="dash-form-group">
                                <label className="dash-label">YouTube Channel</label>
                                <div style={{ position: 'relative' }}>
                                    <Youtube size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', zIndex: 1 }}/>
                                    <ValidatedInput type="text" className="dash-input" style={{ paddingLeft: 42 }} placeholder="url" value={form.youtube} onChange={e => setForm({...form, youtube: e.target.value})} 
                                        validationType="name" />
                                </div>
                            </div>
                            <div className="dash-form-group">
                                <label className="dash-label">GitHub Username</label>
                                <div style={{ position: 'relative' }}>
                                    <Github size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', zIndex: 1 }}/>
                                    <ValidatedInput type="text" className="dash-input" style={{ paddingLeft: 42 }} placeholder="username" value={form.github} onChange={e => setForm({...form, github: e.target.value})} 
                                        validationType="name" />
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'flex-end' }}>
                            <button type="submit" disabled={loading} className="dash-btn-primary" style={{ background: 'var(--accent-instructor)', padding: '14px 28px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Save size={18}/> {loading ? 'Saving...' : 'Save Profile Changes'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div className="dashboard-card-premium" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.05), rgba(8,16,48,0.8))', borderColor: 'rgba(16,185,129,0.2)' }}>
                        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}><Shield size={24}/></div>
                        <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>Trust & Verification</h3>
                        <p style={{ margin: '0 0 20px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                            Complete your identity verification to officially unlock payouts.
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, padding: '12px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.8rem', fontWeight: 800 }}>
                            <CheckCircle size={16}/> Email Verified
                        </div>
                        <button className="dash-btn-primary" style={{ width: '100%', padding: 12, background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}>Verify ID Documents</button>
                    </div>

                    <div className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>Login Settings</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                            <Mail size={16} color="rgba(255,255,255,0.4)"/>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>{form.email}</div>
                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>Cannot change email directly</div>
                            </div>
                        </div>
                        <div style={{ paddingTop: 16 }}>
                            <button className="dash-btn-outline" style={{ width: '100%', padding: '10px' }} onClick={() => setShowPwdModal(true)}>
                                Change Password
                            </button>
                        </div>
                    </div>
                </div>
                </div>

                {/* Password Modal */}
                {showPwdModal && document.body && createPortal(
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.92)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                        <div className="dashboard-card-premium" style={{ maxWidth: 450, width: '100%', padding: 0 }}>
                            <div style={{ padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}><Lock size={18} color="#f43f5e"/> Update Password</h2>
                                <button onClick={() => setShowPwdModal(false)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={18}/></button>
                            </div>
                            <form onSubmit={handlePasswordUpdate} style={{ padding: 30 }}>
                                <div className="dash-form-group">
                                    <label className="dash-label">Current Password</label>
                                    <ValidatedInput type="password" required className="dash-input" value={pwdForm.currentPassword} onChange={e => setPwdForm({...pwdForm, currentPassword: e.target.value})} 
                                        validationType="password" />
                                </div>
                                <div className="dash-form-group">
                                    <label className="dash-label">New Password</label>
                                    <ValidatedInput type="password" required className="dash-input" minLength="8" value={pwdForm.password} onChange={e => setPwdForm({...pwdForm, password: e.target.value})} 
                                        validationType="password" />
                                </div>
                                <div className="dash-form-group" style={{ marginBottom: 30 }}>
                                    <label className="dash-label">Confirm New Password</label>
                                    <ValidatedInput type="password" required className="dash-input" minLength="8" value={pwdForm.passwordConfirm} onChange={e => setPwdForm({...pwdForm, passwordConfirm: e.target.value})} 
                                        validationType="password" />
                                </div>
                                <button type="submit" disabled={pwdLoading} className="dash-btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, #f43f5e, #be123c)', border: 'none' }}>
                                    {pwdLoading ? 'Updating...' : 'Update Password'}
                                </button>
                            </form>
                        </div>
                    </div>, document.body
                )}

            </motion.div>
        </DashboardLayout>
    );
}
