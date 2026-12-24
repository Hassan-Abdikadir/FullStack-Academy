import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../../context/AuthContext';
import { usersAPI } from '../../../../services/api';
import { useNavigate } from 'react-router-dom';
import {
    User, Mail, Phone, MapPin, Globe, FileText, Camera, Save, ArrowLeft,
    CheckCircle, AlertCircle, Edit2, Sparkles, Plus, Trash2, Github, Linkedin,
    Twitter, Youtube, Instagram, Briefcase, Calendar, Building, Award, Code2, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';

/* ─── Form Field Helper ────────────────────────────── */
const FormField = ({ label, icon, children, hint, required }) => (
    <div className="dash-form-group" style={{ position: 'relative' }}>
        <label className="dash-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {icon && <span style={{ opacity: 0.8, color: '#60a5fa' }}>{icon}</span>}
            {label} {required && <span style={{ color: '#f43f5e' }}>*</span>}
        </label>
        {children}
        {hint && <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: 6, marginBottom: 0 }}>{hint}</p>}
    </div>
);

/* ─── Completeness Helper ──────────────────────────── */
const calculateCompleteness = (f) => {
    const fields = [
        { key: 'Full Name', done: !!f.fullName?.trim() },
        { key: 'Phone Number', done: !!f.phone?.trim() },
        { key: 'Location', done: !!f.location?.trim() },
        { key: 'Bio Story', done: !!(f.bio && f.bio.trim().length >= 30) },
        { key: 'Avatar Image', done: !!f.avatar },
        { key: 'Job Role', done: !!f.roleTitle?.trim() },
        { key: 'Company/Uni', done: !!f.company?.trim() },
        { key: 'Home Address', done: !!f.address?.trim() },
        { key: 'Date of Birth', done: !!f.dob },
        { key: 'Portfolio Site', done: !!f.website?.trim() },
        { key: 'Social Links', done: !!(f.github?.trim() || f.linkedin?.trim() || f.twitter?.trim() || f.youtube?.trim() || f.instagram?.trim()) },
        { key: 'Tech Skills', done: !!(f.skills && f.skills.length >= 3) }
    ];
    const doneCount = fields.filter(obj => obj.done).length;
    return { pct: Math.round((doneCount / fields.length) * 100), fields };
};

/* ── PRESET SKILL SUGGESTIONS ── */
const PRESET_SKILLS = [
    'React.js', 'Node.js', 'TypeScript', 'Python', 'Tailwind CSS',
    'MongoDB', 'Docker', 'GraphQL', 'Next.js', 'System Architecture',
    'PostgreSQL', 'Redux', 'REST API', 'Figma', 'Git & GitHub'
];

/* ── SAMPLE BIO SUGGESTIONS ── */
const BIO_SAMPLES = [
    "Full-stack software developer passionate about building modern web applications, scalable APIs, and intuitive user experiences with MERN stack.",
    "Computer Science student dedicated to mastering software engineering, cloud architecture, and modern JavaScript frameworks.",
    "Creative UI/UX designer and frontend engineer crafting seamless digital interfaces with React, Tailwind CSS, and Framer Motion."
];

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
class ErrorBoundary extends React.Component {
    constructor() { super(); this.state = { error: null }; }
    static getDerivedStateFromError(error) { return { error }; }
    render() {
        if (this.state.error) {
            return (
                <div style={{ padding: 40, background: '#020617', color: '#f87171', minHeight: '100vh' }}>
                    <h2>Profile Studio Crash</h2>
                    <pre style={{ whiteSpace: 'pre-wrap', fontSize: '13px', background: '#0f172a', padding: 20, borderRadius: 12 }}>
                        {this.state.error.toString()}
                    </pre>
                </div>
            );
        }
        return this.props.children;
    }
}

export default function EditProfile() {
    return <ErrorBoundary><EditProfileContent /></ErrorBoundary>;
}

function EditProfileContent() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const fileRef = useRef(null);

    /* ── State ── */
    const [form, setForm] = useState({
        fullName: '', bio: '', phone: '', location: '', website: '', avatar: '',
        company: '', roleTitle: '', address: '', dob: '',
        github: '', linkedin: '', twitter: '', youtube: '', instagram: '',
        language: '', skills: []
    });
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [charCount, setCharCount] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [skillInput, setSkillInput] = useState('');
    const [activeTab, setActiveTab] = useState('basic'); // 'basic', 'bio', 'socials', 'skills'
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [initialFormState, setInitialFormState] = useState(null);

    /* ── Data Load ── */
    useEffect(() => {
        usersAPI.getProfile().then(res => {
            const p = res.data.data || res.data;
            const initialSkills = p.preferences?.skills || p.skills || [];
            const skillsArray = Array.isArray(initialSkills) ? initialSkills 
                : typeof initialSkills === 'string' ? initialSkills.split(',').map(s => s.trim()).filter(Boolean) : [];

            const data = {
                fullName: p.fullName || '',
                bio: p.bio || '',
                phone: p.phone || '',
                location: p.location || '',
                website: p.website || '',
                avatar: p.avatar || '',
                company: p.company || '',
                roleTitle: p.roleTitle || '',
                address: p.address || '',
                dob: p.dob ? new Date(p.dob).toISOString().split('T')[0] : '',
                github: p.social?.github || p.github || '',
                linkedin: p.social?.linkedin || p.linkedin || '',
                twitter: p.social?.twitter || p.twitter || '',
                youtube: p.social?.youtube || '',
                instagram: p.social?.instagram || '',
                language: p.preferences?.language || p.language || '',
                skills: skillsArray
            };
            setForm(data);
            setInitialFormState(JSON.stringify(data));
            setPreview(p.avatar || '');
            setCharCount((p.bio || '').length);
        }).catch(() => { }).finally(() => setLoading(false));
    }, []);

    /* ── Unsaved Changes Checker ── */
    useEffect(() => {
        if (initialFormState) {
            setHasUnsavedChanges(JSON.stringify(form) !== initialFormState);
        }
    }, [form, initialFormState]);

    /* Prevent navigating away if unsaved */
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [hasUnsavedChanges]);

    /* ── Handlers ── */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (name === 'bio') setCharCount(value.length);
    };

    const handleFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) { toast.error('Please upload a valid image file'); return; }
        if (file.size > 2 * 1024 * 1024) { toast.error('Image size must be under 2MB'); return; }
        
        const reader = new FileReader();
        reader.onload = (ev) => {
            setPreview(ev.target.result);
            setForm(prev => ({ ...prev, avatar: ev.target.result }));
        };
        reader.readAsDataURL(file);
    };

    const handleAvatarChange = (e) => handleFile(e.target.files[0]);
    const removeAvatar = () => { setPreview(''); setForm(prev => ({ ...prev, avatar: '' })); };

    /* Drag & Drop */
    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files[0]);
    };

    /* Skills Handlers */
    const addSkill = (skillToAdd) => {
        const s = typeof skillToAdd === 'string' ? skillToAdd.trim() : skillInput.trim();
        if (!s) return;
        if (form.skills.includes(s)) { toast.error('Skill already added'); return; }
        if (form.skills.length >= 12) { toast.error('Maximum 12 skills allowed'); return; }
        setForm(prev => ({ ...prev, skills: [...prev.skills, s] }));
        if (typeof skillToAdd !== 'string') setSkillInput('');
    };
    
    const removeSkill = (skillToRemove) => {
        setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));
    };

    const handleInjectBioSample = () => {
        const randomBio = BIO_SAMPLES[Math.floor(Math.random() * BIO_SAMPLES.length)];
        setForm(prev => ({ ...prev, bio: randomBio }));
        setCharCount(randomBio.length);
        toast.success('Sample bio applied! Feel free to edit.', { icon: '✨' });
    };

    /* Submit */
    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!form.fullName.trim()) { toast.error('Full name is required'); return; }
        setSaving(true);
        try {
            const payload = {
                ...form,
                social: { github: form.github, linkedin: form.linkedin, twitter: form.twitter, youtube: form.youtube, instagram: form.instagram },
                preferences: { language: form.language, skills: form.skills }
            };
            
            const res = await usersAPI.updateProfile(payload);
            const updated = res.data?.data || res.data || payload;
            login({ ...user, ...updated });
            toast.success('Profile updated successfully! 🚀', { icon: '✨' });
            setHasUnsavedChanges(false);
            setInitialFormState(JSON.stringify(form));
            setTimeout(() => navigate('/dashboard/student/profile'), 600);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (hasUnsavedChanges) {
            if (!window.confirm('You have unsaved changes. Are you sure you want to discard them?')) return;
        }
        navigate('/dashboard/student/profile');
    };

    if (loading) return (
        <DashboardLayout title="Edit Profile">
             <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Loading profile studio…</p>
            </div>
        </DashboardLayout>
    );

    const initials = form.fullName ? form.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'FS';
    const { pct, fields } = calculateCompleteness(form);
    
    /* Animation variants */
    const itemVariants = {
        hidden: { opacity: 0, y: 16 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.08 } })
    };

    return (
        <DashboardLayout title="Edit Profile">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER — PROFILE STUDIO ══ */}
                <motion.div
                    initial={{ opacity: 0, y: -24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(139,92,246,0.11) 45%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        flexWrap: 'nowrap', gap: 32, marginBottom: 24,
                        boxShadow: '0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
                    }}
                >
                    {/* Layered glows */}
                    <motion.div animate={{ scale: [1,1.25,1], opacity:[0.25,0.5,0.25] }} transition={{ duration:7, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:420, height:420, background:'radial-gradient(circle, rgba(5,99,243,0.22) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />

                    {/* Left title */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div
                            initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}
                        >
                            <div style={{
                                width:48, height:48, borderRadius:16,
                                background:'linear-gradient(135deg, rgba(5,99,243,0.25), rgba(139,92,246,0.2))',
                                border:'1px solid rgba(5,99,243,0.3)',
                                display:'flex', alignItems:'center', justifyContent:'center',
                                boxShadow:'0 8px 24px rgba(5,99,243,0.25)',
                            }}>
                                <Edit2 size={22} color="#60a5fa" />
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>FullStack Profile Studio</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.4)', fontWeight:500 }}>Personalize your professional identity</div>
                            </div>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 10px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            Edit
                            <span style={{ background:'linear-gradient(135deg, #60a5fa, #a78bfa, #34d399)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:10 }}>Profile</span>
                        </motion.h1>

                        {/* Completeness progress */}
                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
                            style={{ display:'flex', alignItems:'center', gap:14 }}
                        >
                            <div style={{ flex:1, maxWidth:220, height:7, background:'rgba(255,255,255,0.06)', borderRadius:999, overflow:'hidden' }}>
                                <motion.div
                                    animate={{ width:`${pct}%` }} transition={{ type:'spring', bounce:0.2, duration:1.2 }}
                                    style={{ height:'100%', borderRadius:999, background:'linear-gradient(90deg, #0563f3, #8b5cf6, #34d399)', boxShadow:'0 0 12px rgba(5,99,243,0.6)' }} />
                            </div>
                            <span style={{ fontSize:'0.82rem', fontWeight:900, color: pct===100?'#34d399':'#60a5fa' }}>{pct}% Complete</span>
                        </motion.div>
                    </div>

                    {/* Right Action buttons */}
                    <motion.div
                        initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:12, position:'relative', zIndex:2, padding: '16px 20px', background: 'rgba(2,6,23,0.45)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(12px)' }}
                    >
                        <AnimatePresence>
                        {hasUnsavedChanges && (
                            <motion.div
                                initial={{ opacity:0, scale:0.85 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.85 }}
                                style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 14px', borderRadius:12, background:'rgba(245,158,11,0.15)', border:'1px solid rgba(245,158,11,0.3)' }}
                            >
                                <AlertCircle size={14} color="#f59e0b" />
                                <span style={{ fontSize:'0.75rem', fontWeight:700, color:'#f59e0b' }}>Unsaved Changes</span>
                            </motion.div>
                        )}
                        </AnimatePresence>

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button type="button" onClick={handleCancel} className="dash-btn-outline" style={{ padding: '10px 18px', fontSize: '0.82rem', gap: 6 }}>
                                <ArrowLeft size={14} /> Back
                            </button>
                            <motion.button
                                onClick={handleSubmit} disabled={saving || !hasUnsavedChanges}
                                whileHover={hasUnsavedChanges?{scale:1.03}:{}}
                                whileTap={hasUnsavedChanges?{scale:0.97}:{}}
                                className="dash-btn-primary"
                                style={{
                                    padding:'10px 22px', fontSize:'0.88rem',
                                    background:hasUnsavedChanges?'linear-gradient(135deg, #0563f3, #7c3aed)':'rgba(255,255,255,0.06)',
                                    color:hasUnsavedChanges?'#fff':'rgba(255,255,255,0.3)',
                                    boxShadow:hasUnsavedChanges?'0 8px 24px rgba(5,99,243,0.35)':'none',
                                    cursor:hasUnsavedChanges?'pointer':'default', gap: 8
                                }}
                            >
                                {saving ? <div style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.9s linear infinite' }}/> : <Save size={16}/>}
                                {saving ? 'Saving...' : 'Save Profile'}
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>

                {/* ══ CATEGORY TABS BAR ══ */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
                    {[
                        { id: 'basic', label: 'Basic Info', icon: <User size={15} /> },
                        { id: 'bio', label: 'Bio & Professional', icon: <Briefcase size={15} /> },
                        { id: 'socials', label: 'Online & Socials', icon: <Globe size={15} /> },
                        { id: 'skills', label: 'Skills Studio', icon: <Code2 size={15} /> },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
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

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>

                        {/* ══ LEFT: MAIN FORM ══ */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            
                            {/* Basic Info Card */}
                            {(activeTab === 'basic' || activeTab === 'bio') && (
                                <motion.div custom={0} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <User size={18} color="#60a5fa" /> Personal & Contact Information
                                    </div>
                                    <div className="dash-form-row">
                                        <FormField label="Full Name" icon={<User size={13} />} required>
                                            <ValidatedInput name="fullName" value={form.fullName} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="Your full name" maxLength={60} required />
                                        </FormField>
                                        <FormField label="Phone Number" icon={<Phone size={13} />}>
                                            <ValidatedInput name="phone" value={form.phone} onChange={handleChange}
                                                validationType="phone"
                                                className="dash-input premium-focus" placeholder="+252 61 XXX XXXX" type="tel" />
                                        </FormField>
                                    </div>
                                    <div className="dash-form-row">
                                        <FormField label="City & Location" icon={<MapPin size={13} />}>
                                            <ValidatedInput name="location" value={form.location} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="Mogadishu, Somalia" />
                                        </FormField>
                                        <FormField label="Primary Language" icon={<Globe size={13} />}>
                                            <select name="language" value={form.language} onChange={handleChange} className="dash-input premium-focus" style={{ appearance: 'none', cursor: 'pointer' }}>
                                                <option value="" disabled>Select primary language</option>
                                                <option value="English">English</option>
                                                <option value="Somali">Somali</option>
                                                <option value="Arabic">Arabic</option>
                                            </select>
                                        </FormField>
                                    </div>
                                    <div className="dash-form-row">
                                        <FormField label="Date of Birth" icon={<Calendar size={13} />}>
                                            <ValidatedInput type="date" name="dob" value={form.dob} onChange={handleChange}
                                                className="dash-input premium-focus" />
                                        </FormField>
                                        <FormField label="Physical Address" icon={<MapPin size={13} />}>
                                            <ValidatedInput name="address" value={form.address} onChange={handleChange}
                                                className="dash-input premium-focus" placeholder="Street / District..." />
                                        </FormField>
                                    </div>
                                </motion.div>
                            )}

                            {/* Bio & Professional Card */}
                            {(activeTab === 'basic' || activeTab === 'bio') && (
                                <motion.div custom={1} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                                        <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <Briefcase size={18} color="#c084fc" /> Bio & Career Summary
                                        </div>
                                        <button type="button" onClick={handleInjectBioSample} className="no-gradient" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#c084fc', background: 'rgba(192,132,252,0.1)', border: '1px solid rgba(192,132,252,0.2)', padding: '5px 12px', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Sparkles size={13} /> Auto-fill Sample Bio
                                        </button>
                                    </div>

                                    <div className="dash-form-row">
                                        <FormField label="Job Title / Specialization" icon={<Award size={13} />}>
                                            <ValidatedInput name="roleTitle" value={form.roleTitle} onChange={handleChange}
                                                className="dash-input premium-focus" placeholder="e.g. Full-Stack Software Developer" />
                                        </FormField>
                                        <FormField label="Company or University" icon={<Building size={13} />}>
                                            <ValidatedInput name="company" value={form.company} onChange={handleChange}
                                                className="dash-input premium-focus" placeholder="e.g. FullStack Academy Somalia" />
                                        </FormField>
                                    </div>

                                    <FormField label="About You (Bio)" icon={<FileText size={13} />} hint="Write a clear professional summary for instructors and employers">
                                        <ValidatedInput textarea name="bio" value={form.bio} onChange={handleChange}
                                            validationType="name"
                                            className="dash-textarea premium-focus" placeholder="Describe your background, goals, and technical passions..."
                                            maxLength={500} style={{ minHeight: 120 }} />
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: 6, fontWeight: 600 }}>
                                            <span>{charCount < 30 ? '⚠️ Aim for at least 30 characters' : '✅ Good bio length'}</span>
                                            <span style={{ color: charCount > 450 ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}>{charCount}/500</span>
                                        </div>
                                    </FormField>
                                </motion.div>
                            )}

                            {/* Links & Socials Card */}
                            {(activeTab === 'basic' || activeTab === 'socials') && (
                                <motion.div custom={2} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Globe size={18} color="#38bdf8" /> Social Profiles & Web Presence
                                    </div>
                                    <div className="dash-form-row">
                                        <FormField label="Personal Website / Portfolio" icon={<Globe size={13} />}>
                                            <ValidatedInput name="website" value={form.website} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="https://yourportfolio.com" type="url" />
                                        </FormField>
                                        <FormField label="GitHub URL" icon={<Github size={13} />}>
                                            <ValidatedInput name="github" value={form.github} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="https://github.com/username" type="url" />
                                        </FormField>
                                    </div>
                                    <div className="dash-form-row">
                                        <FormField label="LinkedIn URL" icon={<Linkedin size={13} />}>
                                            <ValidatedInput name="linkedin" value={form.linkedin} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="https://linkedin.com/in/username" type="url" />
                                        </FormField>
                                        <FormField label="Twitter / X URL" icon={<Twitter size={13} />}>
                                            <ValidatedInput name="twitter" value={form.twitter} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="https://x.com/username" type="url" />
                                        </FormField>
                                    </div>
                                    <div className="dash-form-row">
                                        <FormField label="YouTube Channel" icon={<Youtube size={13} />}>
                                            <ValidatedInput name="youtube" value={form.youtube} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="https://youtube.com/@channel" type="url" />
                                        </FormField>
                                        <FormField label="Instagram URL" icon={<Instagram size={13} />}>
                                            <ValidatedInput name="instagram" value={form.instagram} onChange={handleChange}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="https://instagram.com/username" type="url" />
                                        </FormField>
                                    </div>
                                </motion.div>
                            )}

                            {/* Skills Studio Card */}
                            {(activeTab === 'basic' || activeTab === 'skills') && (
                                <motion.div custom={3} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Code2 size={18} color="#34d399" /> Skills & Technical Expertise
                                    </div>
                                    
                                    <FormField label="Add Custom Skill" icon={<Plus size={13} />} hint="Type skill name and click Add or press Enter">
                                        <div style={{ display: 'flex', gap: 10 }}>
                                            <ValidatedInput value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                                                validationType="name"
                                                className="dash-input premium-focus" placeholder="e.g. Next.js, Docker, Cybersecurity" />
                                            <button type="button" onClick={() => addSkill()} className="dash-btn-outline" style={{ padding: '0 20px', fontWeight: 700 }}>
                                                Add Skill
                                            </button>
                                        </div>
                                    </FormField>

                                    {/* Preset Skill Badges */}
                                    <div style={{ marginTop: 14 }}>
                                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>Popular Tech Suggestions (Click to add):</div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                            {PRESET_SKILLS.filter(s => !form.skills.includes(s)).slice(0, 10).map(s => (
                                                <button key={s} type="button" onClick={() => addSkill(s)} className="no-gradient"
                                                    style={{ padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                    <Plus size={10} /> {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    {/* Added Skills List */}
                                    {form.skills.length > 0 && (
                                        <div style={{ marginTop: 16, padding: '16px', background: 'rgba(16,185,129,0.04)', borderRadius: 14, border: '1px solid rgba(16,185,129,0.15)' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#34d399', marginBottom: 10 }}>Selected Profile Skills ({form.skills.length}/12):</div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                                <AnimatePresence>
                                                    {form.skills.map((skill) => (
                                                        <motion.div key={skill} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                                                            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 999, color: '#34d399', fontSize: '0.78rem', fontWeight: 700 }}
                                                        >
                                                            {skill}
                                                            <button type="button" onClick={() => removeSkill(skill)} className="no-gradient" style={{ border: 'none', background: 'transparent', color: '#f43f5e', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}>
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                        </div>

                        {/* ══ RIGHT: SIDEBAR ══ */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 90 }}>
                            
                            {/* Avatar Studio Card */}
                            <motion.div custom={4} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff', marginBottom: 20 }}>Profile Avatar Studio</div>
                                
                                <div style={{ position: 'relative', display: 'inline-block', marginBottom: 20 }}>
                                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                                        style={{ position: 'absolute', inset: -6, borderRadius: 40, background: 'conic-gradient(from 0deg, #0563f3, #8b5cf6, #34d399, #0563f3)', zIndex: 0, padding: 2 }} />
                                    <div style={{ position: 'absolute', inset: -4, borderRadius: 38, background: 'rgba(2,6,23,0.9)', zIndex: 1 }} />
                                    
                                    <div style={{
                                        width: 124, height: 124, borderRadius: 34, overflow: 'hidden',
                                        background: 'linear-gradient(135deg, #0563f3, #7c3aed)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '2.5rem', fontWeight: 900, color: '#fff',
                                        position: 'relative', zIndex: 2, boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
                                    }}>
                                        {preview ? <img src={preview} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                                    </div>
                                    
                                    {preview && (
                                        <button type="button" onClick={removeAvatar} title="Remove image" className="no-gradient"
                                            style={{ position: 'absolute', top: -6, right: -6, width: 30, height: 30, borderRadius: '50%', background: '#f43f5e', border: '3px solid #020617', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 3, padding: 0 }}>
                                            <Trash2 size={13} />
                                        </button>
                                    )}
                                </div>

                                {/* Drag & Drop Zone */}
                                <div 
                                    onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                                    onClick={() => fileRef.current?.click()}
                                    style={{
                                        border: `2px dashed ${isDragging ? '#0563f3' : 'rgba(255,255,255,0.12)'}`,
                                        background: isDragging ? 'rgba(5,99,243,0.08)' : 'rgba(255,255,255,0.02)',
                                        borderRadius: 18, padding: '20px 16px', cursor: 'pointer',
                                        transition: 'all 0.25s ease', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8
                                    }}
                                >
                                    <Camera size={24} style={{ color: isDragging ? '#0563f3' : 'rgba(255,255,255,0.4)' }} />
                                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>
                                        {isDragging ? 'Drop picture now' : 'Upload Profile Picture'}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>JPG, PNG or WEBP (Max 2MB)</div>
                                </div>
                                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
                            </motion.div>

                            {/* Profile Score Checklist */}
                            <motion.div custom={5} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Profile Score</div>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 900, color: pct === 100 ? '#34d399' : '#60a5fa' }}>{pct}%</span>
                                </div>
                                <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
                                    <motion.div animate={{ width: `${pct}%` }} transition={{ type: 'spring', bounce: 0.2 }}
                                        style={{ height: '100%', background: pct === 100 ? '#34d399' : 'linear-gradient(90deg, #0563f3, #7c3aed)', borderRadius: 999 }} />
                                </div>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                    {fields.map((f, i) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: f.done ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.25)' }}>
                                            {f.done ? <CheckCircle size={13} color="#34d399" /> : <div style={{ width: 13, height: 13, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)' }} />}
                                            {f.key}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                        </div>
                    </div>
                </form>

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
