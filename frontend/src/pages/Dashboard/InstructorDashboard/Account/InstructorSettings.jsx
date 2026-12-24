import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Shield, Bell, CreditCard, Settings as SettingsIcon,
    Key, Trash2, Camera, Check, Mail, Globe, Linkedin, Twitter,
    Eye, EyeOff, Save, AlertTriangle, CheckCircle, X, HardDriveDownload, Download
} from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { usersAPI } from '../../../../services/api';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import PersonalDataExporter from '../../../../components/dashboard/PersonalDataExporter';
import toast from 'react-hot-toast';

const TABS = [
    { id: 'profile',      label: 'Edit Profile',     icon: <User size={17} /> },
    { id: 'security',     label: 'Security',          icon: <Shield size={17} /> },
    { id: 'notifications',label: 'Notifications',     icon: <Bell size={17} /> },
    { id: 'billing',      label: 'Billing',           icon: <CreditCard size={17} /> },
    { id: 'backup',       label: 'Personal Backup',   icon: <HardDriveDownload size={17} /> },
];

const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? 30 : -30, opacity: 0 }),
    center: { x: 0, opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } },
    exit: (dir) => ({ x: dir < 0 ? 30 : -30, opacity: 0, transition: { duration: 0.25 } }),
};

export default function InstructorSettings() {
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState('profile');
    const [prevIdx,   setPrevIdx]   = useState(0);
    const [loading,   setLoading]   = useState(false);
    const [showBackupModal, setShowBackupModal] = useState(false);

    const tabIdx = TABS.findIndex(t => t.id === activeTab);
    const direction = tabIdx >= prevIdx ? 1 : -1;

    const switchTab = (id) => {
        setPrevIdx(tabIdx);
        setActiveTab(id);
    };

    // Profile state
    const [profile, setProfile] = useState({
        fullName: user?.fullName || '',
        email:    user?.email    || '',
        avatar:   user?.avatar   || '',
        headline: user?.headline || '',
        bio:      user?.bio      || '',
        website:  user?.website  || '',
        linkedin: user?.linkedin || '',
        twitter:  user?.twitter  || '',
    });

    useEffect(() => {
        if (user) setProfile(p => ({ ...p, fullName: user.fullName || '', email: user.email || '', avatar: user.avatar || '', headline: user.headline || '', bio: user.bio || '' }));
    }, [user]);

    // Password state
    const [pwForm, setPw] = useState({ current: '', newPw: '', confirm: '' });
    const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });

    // Notifications state
    const [notifPrefs, setNotifPrefs] = useState({
        newEnrollment:  true,
        newReview:      true,
        newMessage:     true,
        weeklyReport:   false,
        promotions:     false,
        platformNews:   true,
    });

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await usersAPI.updateProfile(profile);
            toast.success('Profile updated successfully!');
        } catch {
            toast.error('Failed to update profile.');
        } finally { setLoading(false); }
    };

    const handlePasswordSave = async (e) => {
        e.preventDefault();
        if (pwForm.newPw !== pwForm.confirm) return toast.error('New passwords do not match!');
        if (pwForm.newPw.length < 6) return toast.error('Password must be at least 6 characters.');
        setLoading(true);
        try {
            await usersAPI.changePassword({ currentPassword: pwForm.current, newPassword: pwForm.newPw });
            toast.success('Password changed successfully!');
            setPw({ current: '', newPw: '', confirm: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Incorrect current password.');
        } finally { setLoading(false); }
    };

    const togglePwShow = (field) => setShowPw(p => ({ ...p, [field]: !p[field] }));

    const PwInput = ({ label, field }) => (
        <div className="dash-form-group">
            <label className="dash-label">{label}</label>
            <div style={{ position: 'relative' }}>
                <ValidatedInput type={showPw[field] ? 'text' : 'password'} className="dash-input" required value={pwForm[field]}
                    onChange={e => setPw(p => ({ ...p, [field]: e.target.value }))} style={{ paddingRight: 48 }} 
                    validationType="password" />
                <button type="button" onClick={() => togglePwShow(field)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', padding: 0, zIndex: 10 }}>
                    {showPw[field] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>
        </div>
    );

    return (
        <DashboardLayout title="Account Settings">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ── Header ── */}
                <div className="dash-section-header" style={{ marginBottom: 28 }}>
                    <div className="dash-section-title-group">
                        <div className="dash-section-icon" style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.1))', color: '#818cf8', borderRadius: 16, border: '1px solid rgba(99,102,241,0.2)' }}>
                            <SettingsIcon size={22} />
                        </div>
                        <div>
                            <h1 className="dash-section-title" style={{ background: 'linear-gradient(90deg,#fff 55%,#818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                Account Settings
                            </h1>
                            <p className="dash-section-subtitle">Manage your profile, security, and preferences.</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 28 }}>

                    {/* ── Sidebar Tabs ── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {/* Avatar card */}
                        <div className="dashboard-card-premium" style={{ textAlign: 'center', padding: '28px 20px', marginBottom: 8 }}>
                            <div style={{ position: 'relative', display: 'inline-block', marginBottom: 14 }}>
                                <img src={profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.fullName || 'Instructor')}&background=6366f1&color=fff&size=80`}
                                    alt="" style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', display: 'block', border: '3px solid rgba(99,102,241,0.4)', boxShadow: '0 0 24px rgba(99,102,241,0.25)' }} />
                                <div style={{ position: 'absolute', bottom: -2, right: -2, background: 'linear-gradient(135deg,#6366f1,#4f46e5)', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid rgba(8,12,32,0.9)' }}>
                                    <Camera size={12} style={{ color: '#fff' }} />
                                </div>
                            </div>
                            <div style={{ fontWeight: 900, color: '#fff', fontSize: '1rem', marginBottom: 4 }}>{profile.fullName || 'Instructor'}</div>
                            <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>{profile.email}</div>
                        </div>

                        {/* Tabs */}
                        {TABS.map(tab => (
                            <motion.button key={tab.id} whileHover={{ x: 3 }} onClick={() => switchTab(tab.id)}
                                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px', borderRadius: 16, border: '1px solid', transition: 'all 0.2s', cursor: 'pointer', textAlign: 'left', fontWeight: 800, fontSize: '0.88rem',
                                    background: activeTab === tab.id ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.01)',
                                    borderColor: activeTab === tab.id ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.05)',
                                    color: activeTab === tab.id ? '#818cf8' : 'rgba(255,255,255,0.5)',
                                    boxShadow: activeTab === tab.id ? '0 4px 20px rgba(99,102,241,0.12)' : 'none' }}>
                                <span style={{ color: activeTab === tab.id ? '#818cf8' : 'rgba(255,255,255,0.3)' }}>{tab.icon}</span>
                                {tab.label}
                                {activeTab === tab.id && <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#818cf8', boxShadow: '0 0 8px #818cf8' }} />}
                            </motion.button>
                        ))}
                    </div>

                    {/* ── Content Panel ── */}
                    <div className="dashboard-card-premium" style={{ overflow: 'hidden' }}>
                        <AnimatePresence custom={direction} mode="wait">
                            <motion.div key={activeTab} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit"
                                style={{ padding: '36px 40px' }}>

                                {/* ── PROFILE ── */}
                                {activeTab === 'profile' && (
                                    <form onSubmit={handleProfileSave}>
                                        <h2 style={{ margin: '0 0 28px', fontSize: '1.35rem', fontWeight: 900, color: '#fff' }}>Edit Profile</h2>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                                            <div className="dash-form-group" style={{ margin: 0 }}>
                                                <label className="dash-label">Full Name</label>
                                                <ValidatedInput type="text" className="dash-input" value={profile.fullName} onChange={e => setProfile({ ...profile, fullName: e.target.value })} 
                                                    validationType="name" />
                                            </div>
                                            <div className="dash-form-group" style={{ margin: 0 }}>
                                                <label className="dash-label">Email Address</label>
                                                <input type="email" className="dash-input" value={profile.email} disabled style={{ opacity: 0.4, cursor: 'not-allowed' }} />
                                            </div>
                                        </div>

                                        <div className="dash-form-group" style={{ marginBottom: 20 }}>
                                            <label className="dash-label">Professional Headline</label>
                                            <ValidatedInput type="text" className="dash-input" placeholder="e.g. Senior React Engineer & Educator" value={profile.headline} onChange={e => setProfile({ ...profile, headline: e.target.value })} 
                                                validationType="name" />
                                        </div>

                                        <div className="dash-form-group" style={{ marginBottom: 20 }}>
                                            <label className="dash-label">Bio</label>
                                            <ValidatedInput textarea className="dash-textarea" rows={4} placeholder="Tell students about yourself, your experience, and your teaching style..." value={profile.bio} onChange={e => setProfile({ ...profile, bio: e.target.value })} style={{ minHeight: 110 }} 
                                                validationType="name" />
                                        </div>

                                        <div className="dash-form-group" style={{ marginBottom: 20 }}>
                                            <label className="dash-label">Avatar URL</label>
                                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                                <ValidatedInput type="url" className="dash-input" style={{ flex: 1 }} placeholder="https://your-photo-url.com/photo.jpg" value={profile.avatar} onChange={e => setProfile({ ...profile, avatar: e.target.value })} 
                                                    validationType="name" />
                                                {profile.avatar && <img src={profile.avatar} alt="" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(99,102,241,0.4)', flexShrink: 0 }} onError={e => { e.target.style.display = 'none'; }} />}
                                            </div>
                                        </div>

                                        {/* Social Links */}
                                        <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, padding: 20, marginBottom: 28 }}>
                                            <h3 style={{ margin: '0 0 16px', fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Social Links</h3>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                                {[
                                                    { icon: <Globe size={15} style={{ color: '#60a5fa' }} />, key: 'website',  placeholder: 'https://yourwebsite.com' },
                                                    { icon: <Linkedin size={15} style={{ color: '#0ea5e9' }} />, key: 'linkedin', placeholder: 'https://linkedin.com/in/you' },
                                                    { icon: <Twitter size={15} style={{ color: '#818cf8' }} />, key: 'twitter',  placeholder: 'https://twitter.com/you' },
                                                ].map(s => (
                                                    <div key={s.key} style={{ position: 'relative' }}>
                                                        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>{s.icon}</span>
                                                        <ValidatedInput type="url" className="dash-input" placeholder={s.placeholder} value={profile[s.key] || ''} onChange={e => setProfile({ ...profile, [s.key]: e.target.value })} style={{ paddingLeft: 42 }} 
                                                            validationType="name" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} type="submit" disabled={loading}
                                            className="dash-btn-primary" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none', padding: '13px 32px', boxShadow: '0 8px 24px rgba(99,102,241,0.3)' }}>
                                            {loading ? <span className="premium-spinner" style={{ width: 16, height: 16 }} /> : <><Save size={15} /> Save Changes</>}
                                        </motion.button>
                                    </form>
                                )}

                                {/* ── SECURITY ── */}
                                {activeTab === 'security' && (
                                    <div>
                                        <h2 style={{ margin: '0 0 28px', fontSize: '1.35rem', fontWeight: 900, color: '#fff' }}>Security Settings</h2>

                                        {/* Change Password */}
                                        <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: 28, marginBottom: 28 }}>
                                            <h3 style={{ margin: '0 0 20px', fontSize: '1.05rem', fontWeight: 800, color: '#fff', display: 'flex', gap: 10, alignItems: 'center' }}>
                                                <Key size={18} style={{ color: '#818cf8' }} /> Change Password
                                            </h3>
                                            <form onSubmit={handlePasswordSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                                <PwInput label="Current Password" field="current" />
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                                    <PwInput label="New Password" field="newPw" />
                                                    <PwInput label="Confirm New Password" field="confirm" />
                                                </div>
                                                {/* Strength indicator */}
                                                {pwForm.newPw && (
                                                    <div>
                                                        <div style={{ display: 'flex', gap: 6 }}>
                                                            {[1,2,3,4].map(i => (
                                                                <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: pwForm.newPw.length >= i * 2 ? (pwForm.newPw.length >= 8 ? '#10b981' : '#f59e0b') : 'rgba(255,255,255,0.06)', transition: 'background 0.3s' }} />
                                                            ))}
                                                        </div>
                                                        <p style={{ margin: '6px 0 0', fontSize: '0.72rem', color: pwForm.newPw.length >= 8 ? '#10b981' : '#f59e0b', fontWeight: 700 }}>
                                                            {pwForm.newPw.length < 4 ? 'Too short' : pwForm.newPw.length < 8 ? 'Fair — use 8+ characters' : 'Strong password ✓'}
                                                        </p>
                                                    </div>
                                                )}
                                                <motion.button whileHover={{ scale: 1.03 }} type="submit" disabled={loading} className="dash-btn-primary"
                                                    style={{ width: 'fit-content', background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none' }}>
                                                    {loading ? <span className="premium-spinner" style={{ width: 14, height: 14 }} /> : <><Key size={14} /> Update Password</>}
                                                </motion.button>
                                            </form>
                                        </div>

                                        {/* Danger Zone */}
                                        <div style={{ background: 'rgba(244,63,94,0.03)', border: '1px solid rgba(244,63,94,0.15)', borderRadius: 20, padding: 28, position: 'relative', overflow: 'hidden' }}>
                                            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: 'linear-gradient(to bottom,#f43f5e,#e11d48)' }} />
                                            <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem', fontWeight: 900, color: '#f43f5e', display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <AlertTriangle size={20} /> Danger Zone
                                            </h3>
                                            <p style={{ margin: '0 0 20px', color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                                Permanently delete your account and all associated data including courses, earnings, and student records. This action cannot be undone.
                                            </p>
                                            <button style={{ padding: '10px 22px', background: 'transparent', border: '1px solid rgba(244,63,94,0.35)', borderRadius: 12, color: '#f43f5e', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}
                                                onClick={() => toast.error('Contact support to delete your account.')}>
                                                Delete Account
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* ── NOTIFICATIONS ── */}
                                {activeTab === 'notifications' && (
                                    <div>
                                        <h2 style={{ margin: '0 0 28px', fontSize: '1.35rem', fontWeight: 900, color: '#fff' }}>Notification Preferences</h2>
                                        {[
                                            { key: 'newEnrollment',  label: 'New Student Enrollment',  sub: 'Get notified when a student enrolls in your course.' },
                                            { key: 'newReview',      label: 'New Review Received',      sub: 'Receive alerts when students leave reviews.' },
                                            { key: 'newMessage',     label: 'New Message',              sub: 'Email notification when a student sends you a message.' },
                                            { key: 'weeklyReport',   label: 'Weekly Performance Report',sub: 'Summary email with your stats each Monday.' },
                                            { key: 'promotions',     label: 'Promotions & Offers',      sub: 'Platform deals, featured instructor opportunities.' },
                                            { key: 'platformNews',   label: 'Platform Updates',         sub: 'Important product updates and new features.' },
                                        ].map((n, i) => (
                                            <div key={n.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', borderBottom: i < 5 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                                                <div>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem', marginBottom: 3 }}>{n.label}</div>
                                                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{n.sub}</div>
                                                </div>
                                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }} onClick={() => setNotifPrefs(p => ({ ...p, [n.key]: !p[n.key] }))}
                                                    style={{ width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer', transition: 'background 0.25s', flexShrink: 0, position: 'relative', background: notifPrefs[n.key] ? 'linear-gradient(135deg,#6366f1,#4f46e5)' : 'rgba(255,255,255,0.06)' }}>
                                                    <motion.div layout style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 4 }} animate={{ left: notifPrefs[n.key] ? 'calc(100% - 24px)' : 4 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
                                                </motion.button>
                                            </div>
                                        ))}
                                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="dash-btn-primary"
                                            style={{ marginTop: 28, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none' }}
                                            onClick={() => toast.success('Notification preferences saved!')}>
                                            <Save size={14} /> Save Preferences
                                        </motion.button>
                                    </div>
                                )}

                                {/* ── BILLING ── */}
                                {activeTab === 'billing' && (
                                    <div>
                                        <h2 style={{ margin: '0 0 28px', fontSize: '1.35rem', fontWeight: 900, color: '#fff' }}>Billing & Plan</h2>
                                        {/* Current Plan */}
                                        <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(139,92,246,0.05))', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 20, padding: 28, marginBottom: 24 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <div>
                                                    <div style={{ fontSize: '0.72rem', color: '#818cf8', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>Current Plan</div>
                                                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>Instructor Pro</div>
                                                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', marginTop: 6 }}>Billed monthly · Next renewal Nov 15, 2026</div>
                                                </div>
                                                <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', padding: '8px 16px', borderRadius: 12, color: '#10b981', fontWeight: 800, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <CheckCircle size={14} /> Active
                                                </div>
                                            </div>
                                        </div>

                                        {/* Features */}
                                        <div style={{ background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, padding: 22, marginBottom: 24 }}>
                                            <h3 style={{ margin: '0 0 16px', fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Plan Includes</h3>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                                {['Unlimited Courses', 'Live Session Hosting', 'Advanced Analytics', 'Custom Promotions', 'Priority Support', 'Revenue Dashboard'].map(f => (
                                                    <div key={f} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                                        <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                            <Check size={12} />
                                                        </div>
                                                        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: 600 }}>{f}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <button className="dash-btn-outline" style={{ fontSize: '0.85rem', borderColor: 'rgba(255,255,255,0.1)' }}
                                            onClick={() => toast.success('Redirecting to billing portal...')}>
                                            <CreditCard size={14} /> Manage Billing
                                        </button>
                                    </div>
                                )}

                                {/* ── PERSONAL BACKUP ── */}
                                {activeTab === 'backup' && (
                                    <div>
                                        <h2 style={{ margin: '0 0 12px', fontSize: '1.35rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <HardDriveDownload size={22} color="#10b981" /> Personal Data Export & Backup
                                        </h2>
                                        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 24 }}>
                                            As an Instructor, you can download a full archive copy of your created courses, student enrollment totals, revenue history, and personal account settings at any time.
                                        </p>

                                        <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(5,99,243,0.05))', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 20, padding: 28, marginBottom: 24 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div>
                                                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                                                        Instructor Data Archive (JSON / CSV)
                                                    </div>
                                                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}>
                                                        Includes: Profile Info, Created Courses, Enrollment Stats, and Preferences
                                                    </div>
                                                </div>
                                                <motion.button
                                                    whileHover={{ scale: 1.04 }}
                                                    whileTap={{ scale: 0.96 }}
                                                    onClick={() => setShowBackupModal(true)}
                                                    style={{
                                                        padding: '12px 24px', borderRadius: 14,
                                                        background: 'linear-gradient(135deg, #10b981, #059669)',
                                                        border: 'none', color: '#fff', fontWeight: 800, fontSize: '0.85rem',
                                                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                                                        boxShadow: '0 8px 24px rgba(16,185,129,0.3)', fontFamily: 'Outfit, sans-serif'
                                                    }}
                                                >
                                                    <Download size={16} /> Export Personal Data
                                                </motion.button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                        <PersonalDataExporter isOpen={showBackupModal} onClose={() => setShowBackupModal(false)} />
                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
