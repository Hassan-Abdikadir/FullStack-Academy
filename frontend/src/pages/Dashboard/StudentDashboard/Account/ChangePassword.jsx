import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { usersAPI } from '../../../../services/api';
import { Lock, Eye, EyeOff, CheckCircle, XCircle, ShieldCheck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const strengthConfig = [
    { label: 'Very Weak', color: '#ef4444', width: '15%' },
    { label: 'Weak',      color: '#f97316', width: '30%' },
    { label: 'Fair',      color: '#f59e0b', width: '55%' },
    { label: 'Good',      color: '#10b981', width: '75%' },
    { label: 'Strong',    color: '#22c55e', width: '100%' },
];

const getStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8)  score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return Math.min(score, 4);
};

/* ─── Premium Password Field ─── */
const PasswordField = ({ label, name, value, onChange, show, onToggle, placeholder }) => (
    <div className="dash-form-group">
        <label className="dash-label">{label}</label>
        <div style={{ position: 'relative', width: '100%' }}>
            <ValidatedInput
                type={show ? 'text' : 'password'}
                name={name} value={value} onChange={onChange}
                className="dash-input premium-focus" placeholder={placeholder || '••••••••'}
                validationType="password"
                style={{ width: '100%', boxSizing: 'border-box', paddingRight: 48, fontSize: show ? '0.85rem' : '1.2rem', letterSpacing: show ? 'normal' : '2px', transition: 'all 0.2s' }} required
            />
            <motion.button 
                whileHover={{ scale: 1.1, color: '#fff' }} whileTap={{ scale: 0.9 }}
                type="button" onClick={onToggle}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: 0, boxShadow: 'none', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </motion.button>
        </div>
    </div>
);

/* ─── Animated Rule Indicator ─── */
const Rule = ({ met, text }) => (
    <motion.div 
        animate={{ color: met ? '#10b981' : 'rgba(255,255,255,0.3)' }}
        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}
    >
        <motion.div animate={{ scale: met ? [1, 1.3, 1] : 1 }}>
            {met ? <CheckCircle size={13} style={{ color: '#10b981' }} /> : <XCircle size={13} style={{ opacity: 0.4 }} />}
        </motion.div>
        {text}
    </motion.div>
);

export default function ChangePassword() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '', logoutOtherDevices: true });
    const [show, setShow]   = useState({ current: false, new: false, confirm: false });
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    const toggleShow   = (key) => setShow(prev => ({ ...prev, [key]: !prev[key] }));

    const strength = getStrength(form.newPassword);
    const sc = strengthConfig[strength];

    const rules = [
        { met: form.newPassword.length >= 8, text: 'At least 8 characters' },
        { met: /[A-Z]/.test(form.newPassword), text: 'One uppercase letter' },
        { met: /[0-9]/.test(form.newPassword), text: 'One number' },
        { met: /[^A-Za-z0-9]/.test(form.newPassword), text: 'One special character' },
        { met: form.newPassword === form.confirmPassword && form.confirmPassword.length > 0, text: 'Passwords match perfectly' },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!rules.every(r => r.met)) { toast.error('Please meet all password requirements first'); return; }
        setSaving(true);
        try {
            await usersAPI.changePassword({ 
                currentPassword: form.currentPassword, 
                newPassword: form.newPassword,
                logoutOtherDevices: form.logoutOtherDevices
            });
            toast.success('Access keys updated successfully! 🔐');
            setForm({ currentPassword: '', newPassword: '', confirmPassword: '', logoutOtherDevices: true });
            setTimeout(() => navigate('/dashboard/student/security'), 1200);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to change password');
        } finally { setSaving(false); }
    };
    
    const itemVariants = {
        hidden: { opacity: 0, y: 16 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.08 } })
    };

    return (
        <DashboardLayout title="Change Password">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ ULTRA-PREMIUM HERO BANNER — CHANGE PASSWORD ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{
                        borderRadius:32, padding:'28px 32px', marginBottom:32,
                        background:'linear-gradient(135deg, rgba(139,92,246,0.14) 0%, rgba(236,72,153,0.09) 50%, rgba(5,99,243,0.08) 100%)',
                        border:'1px solid rgba(139,92,246,0.18)',
                        position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
                    }}
                >
                    {/* depth orbs */}
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:7, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:420, height:420, background:'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ scale:[1,1.2,1], x:[0,20,0] }} transition={{ duration:11, repeat:Infinity, ease:'easeInOut', delay:2 }}
                        style={{ position:'absolute', bottom:-80, left:-80, width:340, height:340, background:'radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ y:[0,-25,0], opacity:[0.06,0.14,0.06] }} transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:4 }}
                        style={{ position:'absolute', top:'25%', left:'40%', width:180, height:180, background:'radial-gradient(circle, rgba(5,99,243,0.14) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />

                    {/* grid */}
                    <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'48px 48px', pointerEvents:'none' }} />

                    {/* rotating shield rings */}
                    <motion.div animate={{ rotate:[0,360] }} transition={{ duration:22, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-60, right:130, width:140, height:140, borderRadius:'50%', border:'1px dashed rgba(139,92,246,0.2)', pointerEvents:'none' }} />
                    <motion.div animate={{ rotate:[360,0] }} transition={{ duration:32, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-80, right:100, width:200, height:200, borderRadius:'50%', border:'1px dashed rgba(236,72,153,0.12)', pointerEvents:'none' }} />

                    {/* particles */}
                    {[...Array(8)].map((_,i) => (
                        <motion.div key={i}
                            animate={{ y:[0,-22-(i*4),0], x:[0,(i%2===0?10:-10),0], opacity:[0.2,0.6,0.2] }}
                            transition={{ duration:4+i*0.9, repeat:Infinity, ease:'easeInOut', delay:i*0.55 }}
                            style={{
                                position:'absolute', pointerEvents:'none',
                                left:`${8+(i*11)}%`, top:`${18+(i%3)*26}%`,
                                width:3+(i%3)*2, height:3+(i%3)*2, borderRadius:'50%',
                                background:i%3===0?'rgba(139,92,246,0.7)':i%3===1?'rgba(236,72,153,0.6)':'rgba(5,99,243,0.6)',
                                boxShadow:i%3===0?'0 0 10px rgba(139,92,246,0.5)':i%3===1?'0 0 10px rgba(236,72,153,0.5)':'0 0 10px rgba(5,99,243,0.4)',
                            }} />
                    ))}

                    {/* LEFT */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}
                        >
                            {/* Animated shield icon */}
                            <div style={{ position:'relative' }}>
                                <motion.div
                                    animate={{ rotate:[0,360] }} transition={{ duration:6, repeat:Infinity, ease:'linear' }}
                                    style={{ position:'absolute', inset:-3, borderRadius:20,
                                        background:'conic-gradient(from 0deg, #8b5cf6, #ec4899, #0563f3, #8b5cf6)',
                                        opacity:0.6 }} />
                                <div style={{
                                    width:50, height:50, borderRadius:16, position:'relative', zIndex:1,
                                    background:'#0a0f1d',
                                    display:'flex', alignItems:'center', justifyContent:'center',
                                    boxShadow:'0 8px 24px rgba(139,92,246,0.35)',
                                }}>
                                    <Lock size={22} color="#a78bfa" />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#a78bfa', textTransform:'uppercase', letterSpacing:'2.5px' }}>Vault Access</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Protect your digital identity</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            Encryption Key
                            <span style={{ background:'linear-gradient(135deg, #a78bfa, #f472b6, #60a5fa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:12, display:'block', fontSize:'2.2rem' }}>Update</span>
                        </motion.h1>

                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:'0 0 20px', fontSize:'0.95rem', lineHeight:1.7, maxWidth:480 }}
                        >
                            Secure your digital campus by frequently rotating your credentials. Practice strict cyber hygiene.
                        </motion.p>

                        {/* Rules quick peek */}
                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
                            style={{ display:'flex', gap:8, flexWrap:'wrap' }}
                        >
                            {[{label:'8+ chars', met: rules[0].met},{label:'Uppercase', met: rules[1].met},{label:'Number', met: rules[2].met},{label:'Special', met: rules[3].met}].map((r,i) => (
                                <motion.span key={i}
                                    animate={{ borderColor: r.met?'rgba(16,185,129,0.4)':'rgba(255,255,255,0.1)' }}
                                    style={{
                                        padding:'4px 12px', borderRadius:999, fontSize:'0.7rem', fontWeight:700,
                                        background:r.met?'rgba(16,185,129,0.1)':'rgba(255,255,255,0.04)',
                                        border:`1px solid ${r.met?'rgba(16,185,129,0.35)':'rgba(255,255,255,0.08)'}`,
                                        color:r.met?'#34d399':'rgba(255,255,255,0.3)',
                                        transition:'all 0.3s',
                                    }}
                                >{r.label}</motion.span>
                            ))}
                        </motion.div>
                    </div>

                    {/* RIGHT */}
                    <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:16, position:'relative', zIndex:2, padding: '20px 30px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
                    >
                        <motion.button
                            onClick={() => navigate('/dashboard/student/security')}
                            whileHover={{ scale:1.05, backgroundColor:'rgba(255,255,255,0.06)' }}
                            whileTap={{ scale:0.95 }}
                            style={{
                                display:'flex', alignItems:'center', gap:8,
                                padding:'14px 28px', borderRadius:16,
                                background:'rgba(255,255,255,0.04)',
                                border:'1px solid rgba(255,255,255,0.1)',
                                color:'rgba(255,255,255,0.6)', fontSize:'0.88rem',
                                fontWeight:700, cursor:'pointer', transition:'all 0.2s',
                            }}
                        >
                            <ArrowLeft size={16} /> Back to Security
                        </motion.button>

                        {/* Strength ring */}
                        <div style={{ position:'relative', width:90, height:90 }}>
                            <svg width="90" height="90" style={{ transform:'rotate(-90deg)' }}>
                                <circle cx="45" cy="45" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7" />
                                <motion.circle cx="45" cy="45" r="36" fill="none"
                                    stroke={strength>=3?'#10b981':strength>=2?'#f59e0b':'#8b5cf6'}
                                    strokeWidth="7" strokeLinecap="round"
                                    strokeDasharray={226}
                                    animate={{ strokeDashoffset: 226 - (strength/4)*226 }}
                                    transition={{ type:'spring', bounce:0.15, duration:0.8 }}
                                    style={{ filter:`drop-shadow(0 0 8px ${strength>=3?'#10b981':strength>=2?'#f59e0b':'#8b5cf6'})` }} />
                            </svg>
                            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                                <div style={{ fontSize:'0.7rem', fontWeight:900, color: strength>=3?'#10b981':strength>=2?'#f59e0b':'#a78bfa' }}>{sc.label||'—'}</div>
                                <div style={{ fontSize:'0.45rem', color:'rgba(255,255,255,0.35)', fontWeight:700, letterSpacing:'0.5px' }}>STRENGTH</div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
                    
                    {/* ══ LEFT: FORM AREA ══ */}
                    <motion.form custom={0} variants={itemVariants} initial="hidden" animate="visible" onSubmit={handleSubmit} className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <ShieldCheck size={16} color="#8b5cf6" /> Set New Master Password
                        </div>
                        
                        <PasswordField label="Current Authentication Key" name="currentPassword" value={form.currentPassword} onChange={handleChange} show={show.current} onToggle={() => toggleShow('current')} placeholder="Enter your current password" />
                        
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '4px 0' }} />
                        
                        <PasswordField label="New Authentication Key" name="newPassword" value={form.newPassword} onChange={handleChange} show={show.new} onToggle={() => toggleShow('new')} placeholder="Create a formidable new password" />

                        {/* Interactive Strength Meter */}
                        {form.newPassword && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: -8, marginBottom: 8 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cryptographic Strength</span>
                                    <motion.span animate={{ color: sc.color }} style={{ fontSize: '0.72rem', fontWeight: 900 }}>{sc.label}</motion.span>
                                </div>
                                <div style={{ height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 999, overflow: 'hidden' }}>
                                    <motion.div animate={{ width: sc.width, background: sc.color, boxShadow: `0 0 12px ${sc.color}80` }} transition={{ type: 'spring', bounce: 0.2 }} style={{ height: '100%', borderRadius: 999 }} />
                                </div>
                            </motion.div>
                        )}

                        <PasswordField label="Verify New Key" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} show={show.confirm} onToggle={() => toggleShow('confirm')} placeholder="Echo your new password exactly" />

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)' }}>
                            <input 
                                type="checkbox" 
                                id="logoutOtherDevices" 
                                name="logoutOtherDevices" 
                                checked={form.logoutOtherDevices} 
                                onChange={handleChange}
                                style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#8b5cf6' }}
                            />
                            <label htmlFor="logoutOtherDevices" style={{ fontSize: '0.8rem', color: '#fff', cursor: 'pointer', flex: 1 }}>
                                Log out of all other devices
                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>This will revoke all active sessions except your current one.</div>
                            </label>
                        </div>

                        <div className="dash-form-footer" style={{ marginTop: 12 }}>
                            <button type="button" className="dash-btn-outline" onClick={() => navigate('/dashboard/student/security')}>Cancel Operation</button>
                            <motion.button type="submit" className="dash-btn-primary" disabled={saving || !rules.every(r => r.met)}
                                whileHover={rules.every(r => r.met) ? { scale: 1.02 } : {}} whileTap={rules.every(r => r.met) ? { scale: 0.98 } : {}}
                                style={{ opacity: saving || !rules.every(r => r.met) ? 0.6 : 1 }}
                            >
                                {saving ? <><div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Processing...</> : <><Lock size={15} /> Confirm Key Update</>}
                            </motion.button>
                        </div>
                    </motion.form>

                    {/* ══ RIGHT: RULES & TIPS ══ */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 90 }}>
                        <motion.div custom={1} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <ShieldCheck size={14} /> Password Protocol Matrix
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {rules.map((r, i) => <Rule key={i} met={r.met} text={r.text} />)}
                            </div>
                        </motion.div>
                        
                        <motion.div custom={2} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ background: 'rgba(139,92,246,0.05)', borderColor: 'rgba(139,92,246,0.1)' }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 16 }}>💡 Cyber Hygiene Tips</div>
                            {["Never recycle previous passwords.", "Utilize a reputable password manager.", "Exclude personal data (Birthdays, Names).", "Rotate access keys semi-annually."].map((tip, i) => (
                                <div key={i} style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: 12, paddingLeft: 12, borderLeft: '2px solid rgba(139,92,246,0.3)', lineHeight: 1.5 }}>
                                    {tip}
                                </div>
                            ))}
                        </motion.div>
                    </div>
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
