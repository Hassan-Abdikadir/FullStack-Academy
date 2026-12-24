import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { usersAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import { 
    Settings, Bell, Globe, Save, Mail, Smartphone, 
    Volume2, Shield, Laptop, AlertCircle, Lock, CheckCircle, Key,
    SlidersHorizontal, Download, RefreshCw, Eye, EyeOff, Trash2,
    Database, UserCheck, Activity, Cpu, Moon, Zap, ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import PersonalDataExporter from '../../../../components/dashboard/PersonalDataExporter';

/* ─── Premium Framer Motion Toggle ────────────────────────────── */
const Toggle = ({ checked, onChange }) => (
    <div 
        onClick={onChange}
        style={{ 
            width: 44, height: 24, borderRadius: 12, 
            background: checked ? 'linear-gradient(135deg, #0563f3, #7c3aed)' : 'rgba(255,255,255,0.08)',
            border: `1px solid ${checked ? 'rgba(5,99,243,0.4)' : 'rgba(255,255,255,0.1)'}`,
            display: 'flex', alignItems: 'center', cursor: 'pointer',
            padding: 2, transition: 'all 0.3s ease', flexShrink: 0,
            boxShadow: checked ? '0 0 12px rgba(5,99,243,0.3)' : 'none'
        }}
    >
        <motion.div 
            layout
            initial={false}
            animate={{ x: checked ? 20 : 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 30 }}
            style={{
                width: 18, height: 18, borderRadius: '50%', background: '#fff',
                boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
            }}
        />
    </div>
);

/* ─── Setting Row Component ────────────────────────────── */
const SettingRow = ({ icon, title, desc, control, color = '#0563f3' }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.03)', gap: 16 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: color + '15', border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
                {icon}
            </div>
            <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>{title}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{desc}</div>
            </div>
        </div>
        {control}
    </div>
);

/* ─── Password Change Card ─────────────────────────────── */
const PasswordCard = () => {
    const [form, setForm] = useState({ current: '', next: '', confirm: '' });
    const [saving, setSaving] = useState(false);
    const [show, setShow] = useState(false);

    const strength = (() => {
        const p = form.next;
        if (!p) return 0;
        let s = 0;
        if (p.length >= 8) s++;
        if (/[A-Z]/.test(p)) s++;
        if (/[0-9]/.test(p)) s++;
        if (/[^A-Za-z0-9]/.test(p)) s++;
        return s;
    })();
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
    const strengthColor = ['', '#f43f5e', '#f59e0b', '#0563f3', '#10b981'][strength];

    const handleChange = async (e) => {
        e.preventDefault();
        if (!form.current || !form.next || !form.confirm) { toast.error('All password fields are required'); return; }
        if (form.next !== form.confirm) { toast.error('New passwords do not match'); return; }
        if (strength < 2) { toast.error('Please choose a stronger password'); return; }
        setSaving(true);
        try {
            await usersAPI.updateProfile({ password: form.next, currentPassword: form.current });
            toast.success('Password updated successfully! 🔒', { icon: '🔑' });
            setForm({ current: '', next: '', confirm: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update password');
        } finally { setSaving(false); }
    };

    return (
        <div className="dashboard-card-premium" style={{ border: '1px solid rgba(139,92,246,0.2)', background: 'linear-gradient(135deg, rgba(139,92,246,0.03), rgba(5,99,243,0.02))' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc' }}>
                        <Key size={18}/>
                    </div>
                    <div>
                        <div className="dash-section-title" style={{ margin: 0 }}>Password & Credentials</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Update your master password regularly</div>
                    </div>
                </div>
                <button type="button" onClick={() => setShow(!show)} style={{ background: 'transparent', border: 'none', color: '#c084fc', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {show ? <EyeOff size={14} /> : <Eye size={14} />} {show ? 'Hide' : 'Show'}
                </button>
            </div>

            <form onSubmit={handleChange} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[['current','Current Password'],['next','New Password'],['confirm','Confirm New Password']].map(([key, lbl]) => (
                    <div key={key} className="dash-form-group" style={{ marginBottom: 0 }}>
                        <label className="dash-label">{lbl}</label>
                        <ValidatedInput type={show ? 'text' : 'password'} className="dash-input premium-focus"
                            value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                            placeholder={lbl} autoComplete="new-password"
                            validationType={key === 'current' ? 'name' : 'password'}
                        />
                    </div>
                ))}

                {/* Strength meter */}
                {form.next && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                            <motion.div animate={{ width: `${(strength / 4) * 100}%` }} transition={{ duration: 0.4 }}
                                style={{ height: '100%', background: strengthColor, borderRadius: 999, boxShadow: `0 0 10px ${strengthColor}60` }}/>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: '0.72rem', fontWeight: 700 }}>
                            <span style={{ color: 'rgba(255,255,255,0.4)' }}>Password Strength</span>
                            <span style={{ color: strengthColor }}>{strengthLabel}</span>
                        </div>
                    </motion.div>
                )}

                <motion.button type="submit" className="dash-btn-primary" disabled={saving}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    style={{ marginTop: 6, background: 'linear-gradient(135deg, #8b5cf6, #5b21b6)', boxShadow: '0 8px 24px rgba(139,92,246,0.3)', padding: '14px' }}>
                    {saving ? <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}/> Updating...</> : <><Lock size={15}/> Update Password</>}
                </motion.button>
            </form>
        </div>
    );
};

/* ─── Security Health Score Card ─────────────────────────── */
const SecurityScore = ({ prefs }) => {
    const checks = [
        { label: 'Email alerts enabled', done: prefs.emailNotifications },
        { label: 'Push alerts enabled', done: prefs.pushNotifications },
        { label: 'Profile visibility configured', done: prefs.profileVisibility !== 'public' },
        { label: 'Display language set', done: !!prefs.language },
        { label: 'Local timezone set', done: !!prefs.timezone },
    ];
    const score = Math.round((checks.filter(c => c.done).length / checks.length) * 100);
    const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#f43f5e';

    return (
        <div className="dashboard-card-premium" style={{ border: `1px solid ${color}25`, background: `linear-gradient(135deg, ${color}05, rgba(2,6,23,0.8))` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 12, background: color + '15', border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}><ShieldCheck size={18}/></div>
                    <div>
                        <div className="dash-section-title" style={{ margin: 0 }}>Account Protection Score</div>
                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Privacy & Alert Compliance</div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.8rem', fontWeight: 900, color, lineHeight: 1 }}>{score}%</span>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: 1 }}>{score >= 80 ? 'Optimal' : 'Needs Review'}</div>
                </div>
            </div>
            <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
                <motion.div animate={{ width: `${score}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                    style={{ height: '100%', background: color, borderRadius: 999, boxShadow: `0 0 12px ${color}60` }}/>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {checks.map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', fontWeight: 600, color: c.done ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.3)' }}>
                        {c.done
                            ? <CheckCircle size={14} color="#10b981"/>
                            : <div style={{ width: 14, height: 14, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.2)', flexShrink: 0 }}/>}
                        {c.label}
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT — ACCOUNT SETTINGS
═══════════════════════════════════════════════════════════ */
export default function AccountSettings() {
    const { user, login } = useAuth();
    
    const [prefs, setPrefs] = useState({
        emailNotifications: true, pushNotifications: true,
        courseUpdates: true, newsletterSubscribed: false,
        language: 'en', timezone: 'EAT', profileVisibility: 'public',
        soundEffects: true, autoSaveDrafts: true, compactView: false,
    });
    
    const [initialState, setInitialState] = useState(null);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'prefs', 'security', 'privacy'
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [sessions, setSessions] = useState([]);
    
    /* ── Data Load ── */
    useEffect(() => {
        Promise.all([
            usersAPI.getProfile().catch(() => ({ data: {} })),
            usersAPI.getSecurity().catch(() => ({ data: { data: { sessions: [] } } }))
        ]).then(([pRes, sRes]) => {
            const p = pRes.data.data || pRes.data || {};
            if (p.preferences) {
                const loadedPrefs = { ...prefs, ...p.preferences };
                setPrefs(loadedPrefs);
                setInitialState(JSON.stringify(loadedPrefs));
            } else {
                setInitialState(JSON.stringify(prefs));
            }
            
            const sData = sRes.data.data || sRes.data;
            if (sData?.sessions) setSessions(sData.sessions);
        }).finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const hasUnsavedChanges = initialState && JSON.stringify(prefs) !== initialState;

    /* Prevent navigating away if unsaved */
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasUnsavedChanges) { e.preventDefault(); e.returnValue = ''; }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [hasUnsavedChanges]);

    /* ── Handlers ── */
    const toggle = (key) => setPrefs(prev => ({ ...prev, [key]: !prev[key] }));
    const set = (key, val) => setPrefs(prev => ({ ...prev, [key]: val }));

    const handleResetDefaults = () => {
        const defaults = {
            emailNotifications: true, pushNotifications: true,
            courseUpdates: true, newsletterSubscribed: false,
            language: 'en', timezone: 'EAT', profileVisibility: 'public',
            soundEffects: true, autoSaveDrafts: true, compactView: false,
        };
        setPrefs(defaults);
        toast.success('Reset preferences to recommended defaults!');
    };

    const handleSave = async () => {
        if (!hasUnsavedChanges) return;
        setSaving(true);
        try {
            await usersAPI.updatePreferences(prefs);
            setInitialState(JSON.stringify(prefs));
            toast.success('Account settings saved successfully! ✨', { icon: '⚙️' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save settings');
        } finally { setSaving(false); }
    };

    const handleRevoke = async (id) => {
        try {
            await usersAPI.revokeSession(id);
            setSessions(prev => prev.filter(s => s._id !== id));
            toast.success('Session revoked successfully.');
        } catch (err) {
            toast.error('Failed to revoke session');
        }
    };

    const handleRevokeAll = async () => {
        try {
            const res = await usersAPI.revokeAllSessions();
            setSessions(res.data.sessions || []);
            toast.success('All remote active sessions terminated! 🔪');
        } catch (err) {
            toast.error('Failed to revoke all sessions');
        }
    };

    const handleDeleteAccount = async () => {
        try {
            await usersAPI.deleteAccount();
            toast.success('Account permanently erased.');
            localStorage.clear();
            window.location.href = '/login';
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete account');
        }
    };

    if (loading) return (
        <DashboardLayout title="Account Settings">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Loading account settings & preferences…</p>
            </div>
        </DashboardLayout>
    );

    /* Animation variants */
    const itemVariants = {
        hidden: { opacity: 0, y: 16 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.08 } })
    };

    return (
        <DashboardLayout title="Account Settings">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{
                        borderRadius:32, padding:'28px 32px',
                        background:'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(124,58,237,0.11) 45%, rgba(16,185,129,0.08) 100%)',
                        border:'1px solid rgba(255,255,255,0.08)',
                        position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32, marginBottom:24,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
                    }}
                >
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.45,0.2] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:440, height:440, background:'radial-gradient(circle, rgba(5,99,243,0.2) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}
                        >
                            <div style={{
                                width:48, height:48, borderRadius:16,
                                background:'linear-gradient(135deg, rgba(5,99,243,0.25), rgba(124,58,237,0.2))',
                                border:'1px solid rgba(5,99,243,0.3)',
                                display:'flex', alignItems:'center', justifyContent:'center',
                                boxShadow:'0 8px 24px rgba(5,99,243,0.3)',
                            }}>
                                <Settings size={22} color="#60a5fa" />
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>FullStack Settings Hub</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.4)', fontWeight:500 }}>Personalize notification, privacy & security settings</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 10px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            Account
                            <span style={{ background:'linear-gradient(135deg, #60a5fa, #c084fc, #34d399)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:10 }}>Preferences</span>
                        </motion.h1>

                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:0, fontSize:'0.9rem', lineHeight:1.6, maxWidth:500 }}
                        >
                            Configure real-time alerts, localization, active browser sessions, and personal data backups.
                        </motion.p>
                    </div>

                    {/* RIGHT ACTIONS */}
                    <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:12, position:'relative', zIndex:2, padding: '16px 20px', background: 'rgba(2,6,23,0.45)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}
                    >
                        <AnimatePresence>
                        {hasUnsavedChanges && (
                            <motion.div
                                initial={{ opacity:0, scale:0.85 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.85 }}
                                style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 14px', borderRadius:12,
                                    background:'rgba(245,158,11,0.15)', border:'1px solid rgba(245,158,11,0.3)' }}
                            >
                                <motion.div animate={{ opacity:[1,0.3,1] }} transition={{ duration:1.5, repeat:Infinity }}>
                                    <AlertCircle size={14} color="#f59e0b" />
                                </motion.div>
                                <span style={{ fontSize:'0.75rem', fontWeight:700, color:'#f59e0b' }}>Unsaved Changes</span>
                            </motion.div>
                        )}
                        </AnimatePresence>

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={handleResetDefaults} className="dash-btn-outline" style={{ padding: '12px 18px', fontSize: '0.82rem', gap: 6 }}>
                                <RefreshCw size={14} /> Reset Defaults
                            </button>
                            <motion.button
                                onClick={handleSave} disabled={saving || !hasUnsavedChanges}
                                whileHover={hasUnsavedChanges?{scale:1.03}:{}}
                                whileTap={hasUnsavedChanges?{scale:0.97}:{}}
                                className="dash-btn-primary"
                                style={{
                                    padding:'12px 24px', fontSize:'0.88rem',
                                    background:hasUnsavedChanges?'linear-gradient(135deg, #0563f3, #7c3aed)':'rgba(255,255,255,0.06)',
                                    color:hasUnsavedChanges?'#fff':'rgba(255,255,255,0.3)',
                                    boxShadow:hasUnsavedChanges?'0 8px 24px rgba(5,99,243,0.35)':'none',
                                    cursor:hasUnsavedChanges?'pointer':'default', gap: 8
                                }}
                            >
                                {saving ? <div style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.9s linear infinite' }}/> : <Save size={16}/>}
                                {saving ? 'Syncing...' : 'Save Settings'}
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>

                {/* ══ CATEGORY TABS BAR ══ */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
                    {[
                        { id: 'all', label: 'All Settings', icon: <SlidersHorizontal size={15} /> },
                        { id: 'prefs', label: 'Notifications & Alerts', icon: <Bell size={15} /> },
                        { id: 'security', label: 'Security & Sessions', icon: <Lock size={15} /> },
                        { id: 'privacy', label: 'Privacy & Personal Data', icon: <Database size={15} /> },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 14,
                                background: activeTab === tab.id ? 'linear-gradient(135deg, #0563f3, #7c3aed)' : 'rgba(255,255,255,0.03)',
                                border: `1px solid ${activeTab === tab.id ? 'rgba(5,99,243,0.4)' : 'rgba(255,255,255,0.06)'}`,
                                color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,0.6)',
                                fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', transition: '0.3s'
                            }}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* ══ MAIN GRID LAYOUT ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'start' }}>

                    {/* ══ LEFT COLUMN ══ */}
                    {(activeTab === 'all' || activeTab === 'prefs' || activeTab === 'privacy') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            
                            {/* Notifications Card */}
                            {(activeTab === 'all' || activeTab === 'prefs') && (
                                <motion.div custom={0} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                                        <Bell size={18} style={{ color: '#0563f3' }} />
                                        <div className="dash-section-title">Notification Channels</div>
                                    </div>
                                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: 16 }}>Configure how and when you receive platform events.</p>

                                    <SettingRow icon={<Mail size={16} />} title="Email Digest Notifications" desc="Weekly summaries, course progress, and announcements" color="#0563f3" 
                                        control={<Toggle checked={prefs.emailNotifications} onChange={() => toggle('emailNotifications')} />} />
                                    <SettingRow icon={<Smartphone size={16} />} title="Real-Time Push Alerts" desc="Instant notifications in browser when active" color="#8b5cf6" 
                                        control={<Toggle checked={prefs.pushNotifications} onChange={() => toggle('pushNotifications')} />} />
                                    <SettingRow icon={<Settings size={16} />} title="Course Announcements" desc="Direct updates from instructors of enrolled courses" color="#10b981" 
                                        control={<Toggle checked={prefs.courseUpdates} onChange={() => toggle('courseUpdates')} />} />
                                    <SettingRow icon={<Volume2 size={16} />} title="Platform Newsletter" desc="Feature releases, technology news, and tips" color="#f59e0b" 
                                        control={<Toggle checked={prefs.newsletterSubscribed} onChange={() => toggle('newsletterSubscribed')} />} />
                                    <SettingRow icon={<Zap size={16} />} title="Sound Effects" desc="Play subtle sound cues on quiz completions and alerts" color="#ec4899" 
                                        control={<Toggle checked={prefs.soundEffects} onChange={() => toggle('soundEffects')} />} />
                                </motion.div>
                            )}

                            {/* Privacy & Locale Card */}
                            {(activeTab === 'all' || activeTab === 'privacy') && (
                                <motion.div custom={1} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                                        <Globe size={18} style={{ color: '#10b981' }} />
                                        <div className="dash-section-title">Localization & Privacy Controls</div>
                                    </div>
                                    
                                    <div className="dash-form-row">
                                        <div className="dash-form-group">
                                            <label className="dash-label">Display Language</label>
                                            <select className="dash-input premium-focus" value={prefs.language} onChange={e => set('language', e.target.value)} style={{ appearance: 'none', cursor: 'pointer' }}>
                                                <option value="en">English (US)</option>
                                                <option value="so">Somali (Somalia)</option>
                                                <option value="ar">Arabic (Standard)</option>
                                            </select>
                                        </div>
                                        <div className="dash-form-group">
                                            <label className="dash-label">Timezone</label>
                                            <select className="dash-input premium-focus" value={prefs.timezone} onChange={e => set('timezone', e.target.value)} style={{ appearance: 'none', cursor: 'pointer' }}>
                                                <option value="EAT">East Africa Time (EAT - UTC+3)</option>
                                                <option value="UTC">UTC (Universal Coordinated Time)</option>
                                                <option value="EST">Eastern Standard Time (EST)</option>
                                                <option value="PST">Pacific Time (PST)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="dash-form-group" style={{ marginTop: 16 }}>
                                        <label className="dash-label">Profile Visibility Shield</label>
                                        <select className="dash-input premium-focus" value={prefs.profileVisibility} onChange={e => set('profileVisibility', e.target.value)} style={{ appearance: 'none', cursor: 'pointer' }}>
                                            <option value="public">🌎 Public — Searchable by recruiters and students</option>
                                            <option value="students">🎓 Platform Members — Visible to instructors & peers</option>
                                            <option value="private">🔒 Confidential — Visible strictly to you & admins</option>
                                        </select>
                                    </div>

                                    <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                        <button onClick={() => setShowExportModal(true)} className="dash-btn-outline" style={{ width: '100%', borderColor: 'rgba(16,185,129,0.3)', color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px' }}>
                                            <Download size={15} /> Export Personal Data Archive (GDPR JSON)
                                        </button>
                                    </div>
                                    <PersonalDataExporter isOpen={showExportModal} onClose={() => setShowExportModal(false)} />
                                </motion.div>
                            )}

                        </div>
                    )}

                    {/* ══ RIGHT COLUMN ══ */}
                    {(activeTab === 'all' || activeTab === 'security' || activeTab === 'privacy') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            
                            {(activeTab === 'all' || activeTab === 'security') && (
                                <>
                                    <SecurityScore prefs={prefs}/>
                                    <PasswordCard/>

                                    {/* Active Sessions Card */}
                                    <motion.div custom={2} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <Shield size={18} style={{ color: '#06b6d4' }} />
                                                <div className="dash-section-title">Active Devices & Sessions</div>
                                            </div>
                                            {sessions.length > 1 && (
                                                <button onClick={handleRevokeAll} className="no-gradient" style={{ fontSize: '0.72rem', fontWeight: 800, color: '#f59e0b', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', padding: '4px 10px', borderRadius: 8, cursor: 'pointer' }}>
                                                    Sign Out All Others
                                                </button>
                                            )}
                                        </div>
                                        <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: 20 }}>Devices currently accessing your FullStack Academy account.</p>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                            {sessions.length === 0 ? (
                                                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '12px 0' }}>1 Active Browser Session (Current Device)</div>
                                            ) : sessions.map((sess, i) => (
                                                <div key={sess._id || i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', background: i === 0 ? 'rgba(6,182,212,0.06)' : 'rgba(255,255,255,0.02)', border: `1px solid ${i === 0 ? 'rgba(6,182,212,0.25)' : 'rgba(255,255,255,0.05)'}`, borderRadius: 14 }}>
                                                    <div style={{ width: 38, height: 38, borderRadius: 12, background: i === 0 ? 'rgba(6,182,212,0.12)' : 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 0 ? '#06b6d4' : 'rgba(255,255,255,0.5)' }}>
                                                        {(sess.device || '').toLowerCase().includes('mobile') || (sess.device || '').toLowerCase().includes('iphone') ? <Smartphone size={16} /> : <Laptop size={16} />}
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontSize: '0.85rem', fontWeight: i === 0 ? 700 : 600, color: i === 0 ? '#fff' : 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            {sess.device || 'Web Browser Session'}
                                                            {i === 0 && <span style={{ fontSize: '0.62rem', padding: '2px 8px', background: '#06b6d4', color: '#fff', borderRadius: 999, fontWeight: 900 }}>CURRENT SESSION</span>}
                                                        </div>
                                                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{sess.location || 'Somalia'} · {i === 0 ? `IP: ${sess.ip || '197.220.X.X'}` : `Last active: ${new Date(sess.lastActive).toLocaleDateString()}`}</div>
                                                    </div>
                                                    {i !== 0 && (
                                                        <button onClick={() => handleRevoke(sess._id)} className="no-gradient" style={{ fontSize: '0.75rem', fontWeight: 600, color: '#f59e0b', background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px 10px', boxShadow: 'none' }} title="Log out device">
                                                            Revoke
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                </>
                            )}

                            {/* Danger Zone */}
                            {(activeTab === 'all' || activeTab === 'privacy') && (
                                <motion.div custom={3} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ borderColor: 'rgba(244,63,94,0.2)', background: 'linear-gradient(135deg, rgba(244,63,94,0.03), rgba(2,6,23,0.8))' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(244,63,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e' }}>
                                            <Trash2 size={16} />
                                        </div>
                                        <div className="dash-section-title" style={{ color: '#f43f5e', margin: 0 }}>Danger Zone</div>
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, marginBottom: 20 }}>
                                        Permanently delete your account, course certificates, score history, and personal data. This action cannot be undone.
                                    </p>
                                    
                                    {!showDeleteConfirm ? (
                                        <button className="dash-btn-outline" onClick={() => setShowDeleteConfirm(true)} style={{ color: '#f43f5e', borderColor: 'rgba(244,63,94,0.4)', padding: '12px 20px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                            <Trash2 size={15} /> Delete Account
                                        </button>
                                    ) : (
                                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ background: 'rgba(244,63,94,0.08)', border: '1px dashed #f43f5e', borderRadius: 14, padding: 18 }}>
                                            <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <AlertCircle size={16} color="#f43f5e" /> Are you absolutely sure?
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginBottom: 16 }}>
                                                All course progress and certificates will be erased permanently.
                                            </div>
                                            <div style={{ display: 'flex', gap: 12 }}>
                                                <button className="dash-btn-danger" onClick={handleDeleteAccount} style={{ flex: 1, padding: '10px' }}>
                                                    Yes, Delete Forever
                                                </button>
                                                <button className="dash-btn-outline" onClick={() => setShowDeleteConfirm(false)} style={{ flex: 1, padding: '10px' }}>
                                                    Cancel
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            )}
                            
                        </div>
                    )}
                </div>

                <style>{`
                    @keyframes spin { to { transform: rotate(360deg); } }
                    .premium-focus { transition: all 0.25s ease; }
                    .premium-focus:focus { 
                        background: rgba(255,255,255,0.04); 
                        border-color: var(--accent-primary);
                        box-shadow: 0 0 0 3px rgba(5,99,243,0.15), 0 4px 12px rgba(0,0,0,0.1); 
                        transform: translateY(-1px);
                    }
                `}</style>
            </motion.div>
        </DashboardLayout>
    );
}
