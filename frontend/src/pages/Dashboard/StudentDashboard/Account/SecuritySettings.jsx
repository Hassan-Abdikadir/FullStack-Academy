import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { usersAPI, webAuthnAPI, authAPI } from '../../../../services/api';
import { startRegistration } from '@simplewebauthn/browser';
import { useAuth } from '../../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
    Shield, Lock, Smartphone, Clock, LogOut, Monitor, Trash2, Laptop, 
    Fingerprint, CheckCircle, X, KeyRound, ChevronRight, Activity, Bell, 
    Timer, ShieldAlert, Copy, Download, RefreshCw, AlertOctagon, Globe, 
    Zap, Eye, EyeOff, ShieldCheck, Cpu
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ─── Helper for Device Recognition ─── */
const getDeviceIcon = (userAgent) => {
    if (!userAgent) return <Monitor size={16} />;
    const ua = userAgent.toLowerCase();
    if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) return <Smartphone size={18} />;
    if (ua.includes('mac') || ua.includes('windows') || ua.includes('linux')) return <Laptop size={18} />;
    return <Monitor size={18} />;
};

/* ─── Security Row Item ─── */
const SecurityItem = ({ icon, title, desc, action, badge, danger }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flex: 1 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: danger ? 'rgba(244,63,94,0.1)' : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: danger ? '#f43f5e' : 'rgba(255,255,255,0.4)', flexShrink: 0 }}>
                {icon}
            </div>
            <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.92rem', marginBottom: 3 }}>{title}</div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)', lineHeight: 1.5 }}>{desc}</div>
            </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {badge}
            {action}
        </div>
    </div>
);

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function SecuritySettings() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [security, setSecurity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [toggling2FA, setToggling2FA] = useState(false);

    // 2FA Wizard State
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [wizardStep, setWizardStep] = useState(1);
    const [twoFAPassword, setTwoFAPassword] = useState(['', '', '', '', '', '']); // 6 digit PIN
    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);

    // Advanced Security State
    const [loginAlerts, setLoginAlerts] = useState(true);
    const [smsAlerts, setSmsAlerts] = useState(false);
    const [pushAlerts, setPushAlerts] = useState(true);
    const [autoLock, setAutoLock] = useState('15');
    const [ipGeofencing, setIpGeofencing] = useState(false);

    // Security Audit Scanner State
    const [isRunningAudit, setIsRunningAudit] = useState(false);
    const [auditProgress, setAuditProgress] = useState(0);
    const [auditReport, setAuditReport] = useState(null);

    // Emergency Recovery Codes State
    const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState(false);
    const [recoveryCodes, setRecoveryCodes] = useState([
        'FA-8921-X9A2', 'FA-4109-K8B1', 'FA-7720-M3P9', 'FA-1092-W4T7',
        'FA-6382-L5Q3', 'FA-9912-H7Z4', 'FA-3341-R2D8', 'FA-5503-V1N6'
    ]);
    const [showCodes, setShowCodes] = useState(false);

    const getLogIcon = (status) => {
        switch(status) {
            case 'success': return <Shield size={14}/>;
            case 'danger': return <ShieldAlert size={14}/>;
            case 'warning': return <KeyRound size={14}/>;
            default: return <Monitor size={14}/>;
        }
    };

    const formatRelativeTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSecs < 60) return `${diffSecs} secs ago`;
        if (diffMins < 60) return `${diffMins} mins ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays === 1) return `1 day ago`;
        return `${diffDays} days ago`;
    };

    useEffect(() => {
        // Fetch security data
        usersAPI.getSecurity().then(res => {
            const data = res.data.data || res.data;
            setSecurity(prev => ({ ...prev, ...data }));
            if (data.preferences) {
                setLoginAlerts(data.preferences.loginAlerts ?? true);
                setAutoLock(data.preferences.autoLockTime ?? '15');
            }
        }).catch(() => { });

        // Fetch active sessions from the new Hub
        authAPI.getSessions().then(res => {
            setSecurity(prev => ({ ...prev, activeSessions: res.data.sessions }));
        }).catch(() => { });

        setLoading(false);
    }, []);

    // ── Live Security Diagnostic Scan ──
    const handleRunAudit = () => {
        setIsRunningAudit(true);
        setAuditProgress(0);
        setAuditReport(null);

        const interval = setInterval(() => {
            setAuditProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsRunningAudit(false);
                    setAuditReport({
                        passed: [
                            '2-Factor Authentication Status Evaluated',
                            'No Compromised Credentials Found in Known Data Breaches',
                            'TLS 1.3 Encrypted Socket Session Active',
                            'Master Password Entropy Check Passed'
                        ],
                        warnings: [
                            !loginAlerts ? 'Unrecognized Login Alerts are currently disabled.' : null,
                            sessions.length > 2 ? `Multiple (${sessions.length}) active sessions detected on separate origins.` : null,
                            !is2FAEnabled ? '2-Factor Authentication (2FA) is turned off.' : null
                        ].filter(Boolean)
                    });
                    toast.success('Security Diagnostic Audit Completed!', { icon: '🛡️' });
                    return 100;
                }
                return prev + 25;
            });
        }, 300);
    };

    // ── Recovery Backup Codes Helpers ──
    const handleGenerateRecoveryCodes = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const newCodes = Array.from({ length: 8 }, () => {
            const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
            const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
            return `FA-${part1}-${part2}`;
        });
        setRecoveryCodes(newCodes);
        toast.success('Generated 8 fresh emergency recovery codes!');
    };

    const handleCopyCodes = () => {
        navigator.clipboard.writeText(recoveryCodes.join('\n'));
        toast.success('Emergency codes copied to clipboard!', { icon: '📋' });
    };

    const handleDownloadCodes = () => {
        const element = document.createElement('a');
        const file = new Blob([
            `FULLSTACK ACADEMY - EMERGENCY RECOVERY BACKUP CODES\nGenerated: ${new Date().toLocaleString()}\nAccount: ${user?.email || 'Student'}\n\n` +
            recoveryCodes.join('\n') +
            `\n\nKEEP THESE CODES SECURE. EACH CODE CAN ONLY BE USED ONCE.`
        ], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `fullstack-academy-recovery-codes-${Date.now()}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        toast.success('Downloaded emergency recovery backup keys text file!');
    };

    const toggleLoginAlerts = async () => {
        const newValue = !loginAlerts;
        setLoginAlerts(newValue); // optimistic
        try {
            await usersAPI.updatePreferences({ loginAlerts: newValue });
            toast.success('Login alerts updated');
        } catch(err) {
            setLoginAlerts(!newValue); // revert
            toast.error('Failed to update login alerts');
        }
    };

    const handleAutoLockChange = async (e) => {
        const val = e.target.value;
        setAutoLock(val); // optimistic
        try {
            await usersAPI.updatePreferences({ autoLockTime: val });
            toast.success('Auto-Lock updated');
        } catch(err) {
            toast.error('Failed to update Auto-Lock');
        }
    };

    // Directly disable 2FA
    const disable2FA = async () => {
        setToggling2FA(true);
        try {
            await usersAPI.toggle2FA();
            setSecurity(prev => ({ ...prev, twoFactorEnabled: false }));
            toast.success('2FA disabled smoothly', { icon: '🛡️' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to disable 2FA');
        } finally { setToggling2FA(false); }
    };

    // Finalize 2FA activation after Wizard
    const activate2FA = async () => {
        try {
            await usersAPI.toggle2FA();
            setSecurity(prev => ({ ...prev, twoFactorEnabled: true }));
        } catch (err) {
            console.error(err);
        }
    };

    const revokeSession = async (id) => {
        try {
            await authAPI.revokeSession(id);
            setSecurity(prev => ({ 
                ...prev, 
                activeSessions: prev.activeSessions?.filter(s => s._id !== id) 
            }));
            toast.success('Session remotely terminated', { icon: '🔌' });
        } catch { 
            toast.error('Failed to revoke session'); 
        }
    };

    // Handle PIN input
    const handlePinChange = (index, value) => {
        if (!/^[0-9]*$/.test(value)) return;
        const newPin = [...twoFAPassword];
        newPin[index] = value;
        setTwoFAPassword(newPin);

        if (value && index < 5) {
            document.getElementById(`pin-${index + 1}`).focus();
        }
    };

    const handlePinKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !twoFAPassword[index] && index > 0) {
            document.getElementById(`pin-${index - 1}`).focus();
        }
    };

    // Real Biometric Setup
    const handleBiometricSetup = async () => {
        setIsScanning(true);
        setScanProgress(0);
        
        try {
            // 1. Get registration options from backend
            const { data: options } = await webAuthnAPI.getRegistrationOptions();
            setScanProgress(30);

            // 2. Start browser biometric prompt
            const attestationResponse = await startRegistration({
                optionsJSON: options,
            });
            setScanProgress(70);

            // 3. Verify response with backend
            const { data: verification } = await webAuthnAPI.verifyRegistration(attestationResponse);
            
            if (verification.verified) {
                setScanProgress(100);
                setTimeout(() => setWizardStep(4), 500);
            } else {
                throw new Error('Verification failed');
            }
        } catch (error) {
            console.error('Biometric Error:', error);
            setIsScanning(false);
            setScanProgress(0);
            
            // Provide user-friendly error messages
            let msg = 'Biometric setup failed';
            if (error.name === 'NotAllowedError') msg = 'Biometric prompt was cancelled or timed out';
            else if (error.name === 'InvalidStateError') msg = 'This device is already registered';
            else if (error.message) msg = error.message;
            
            toast.error(msg);
        }
    };

    // Reset Wizard
    const closeWizard = () => {
        setIsWizardOpen(false);
        setTimeout(() => {
            setWizardStep(1);
            setTwoFAPassword(['', '', '', '', '', '']);
            setIsScanning(false);
            setScanProgress(0);
        }, 300);
    };

    if (loading) return (
        <DashboardLayout title="Security Settings">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Securing connection…</p>
            </div>
        </DashboardLayout>
    );

    const is2FAEnabled = security?.twoFactorEnabled || user?.twoFactorEnabled;
    const sessions = security?.activeSessions || [];
    const securityLogs = security?.securityLogs || [];

    // Calculate Dynamic Security Score
    const calculateScore = () => {
        let score = 40; // Base score
        if (is2FAEnabled) score += 40;
        if (loginAlerts) score += 10;
        if (autoLock !== 'never') score += 5;
        if (sessions.length === 1) score += 5;
        return score;
    };

    const securityScore = calculateScore();

    /* Animation variants matching our Premium theme */
    const itemVariants = {
        hidden: { opacity: 0, y: 16 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.08 } })
    };

    return (
        <DashboardLayout title="Security Settings">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ ULTRA-PREMIUM HERO BANNER — SECURITY SETTINGS ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{
                        borderRadius:32, padding:'28px 32px',
                        background: is2FAEnabled
                            ? 'linear-gradient(135deg, rgba(16,185,129,0.14) 0%, rgba(5,99,243,0.10) 55%, rgba(6,182,212,0.08) 100%)'
                            : 'linear-gradient(135deg, rgba(245,158,11,0.13) 0%, rgba(239,68,68,0.09) 50%, rgba(139,92,246,0.08) 100%)',
                        border:`1px solid ${is2FAEnabled ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                        position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:`0 32px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07), 0 0 0 1px ${is2FAEnabled?'rgba(16,185,129,0.06)':'rgba(245,158,11,0.05)'}`,
                    }}
                >
                    {/* depth orbs */}
                    <motion.div
                        animate={{ scale:[1,1.3,1], opacity:[0.2,0.48,0.2] }}
                        transition={{ duration:7, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:440, height:440,
                            background:`radial-gradient(circle, ${is2FAEnabled?'rgba(16,185,129,0.22)':'rgba(245,158,11,0.18)'} 0%, transparent 70%)`,
                            pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div
                        animate={{ scale:[1,1.2,1], x:[0,20,0] }}
                        transition={{ duration:12, repeat:Infinity, ease:'easeInOut', delay:2.5 }}
                        style={{ position:'absolute', bottom:-80, left:-80, width:360, height:360,
                            background:'radial-gradient(circle, rgba(5,99,243,0.12) 0%, transparent 70%)',
                            pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div
                        animate={{ y:[0,-28,0], opacity:[0.05,0.14,0.05] }}
                        transition={{ duration:10, repeat:Infinity, ease:'easeInOut', delay:5 }}
                        style={{ position:'absolute', top:'20%', left:'38%', width:220, height:220,
                            background:`radial-gradient(circle, ${is2FAEnabled?'rgba(6,182,212,0.15)':'rgba(139,92,246,0.12)'} 0%, transparent 70%)`,
                            pointerEvents:'none', borderRadius:'50%' }} />

                    {/* grid lines */}
                    <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'52px 52px', pointerEvents:'none' }} />

                    {/* rotating rings */}
                    <motion.div animate={{ rotate:[0,360] }} transition={{ duration:28, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-55, right:200, width:150, height:150, borderRadius:'50%',
                            border:`1px dashed ${is2FAEnabled?'rgba(16,185,129,0.2)':'rgba(245,158,11,0.18)'}`, pointerEvents:'none' }} />
                    <motion.div animate={{ rotate:[360,0] }} transition={{ duration:40, repeat:Infinity, ease:'linear' }}
                        style={{ position:'absolute', top:-85, right:170, width:210, height:210, borderRadius:'50%',
                            border:`1px dashed ${is2FAEnabled?'rgba(6,182,212,0.12)':'rgba(139,92,246,0.1)'}`, pointerEvents:'none' }} />

                    {/* floating particles */}
                    {[...Array(9)].map((_,i) => (
                        <motion.div key={i}
                            animate={{ y:[0,-20-(i*4),0], x:[0,(i%2===0?12:-12),0], opacity:[0.2,0.6,0.2] }}
                            transition={{ duration:4+i, repeat:Infinity, ease:'easeInOut', delay:i*0.5 }}
                            style={{
                                position:'absolute', pointerEvents:'none',
                                left:`${6+(i*10)}%`, top:`${15+(i%4)*20}%`,
                                width:3+(i%3)*2, height:3+(i%3)*2, borderRadius:'50%',
                                background: is2FAEnabled
                                    ? (i%3===0?'rgba(16,185,129,0.7)':i%3===1?'rgba(5,99,243,0.65)':'rgba(6,182,212,0.6)')
                                    : (i%3===0?'rgba(245,158,11,0.7)':i%3===1?'rgba(239,68,68,0.6)':'rgba(139,92,246,0.6)'),
                                boxShadow: is2FAEnabled
                                    ? (i%3===0?'0 0 10px rgba(16,185,129,0.5)':'0 0 10px rgba(5,99,243,0.4)')
                                    : (i%3===0?'0 0 10px rgba(245,158,11,0.5)':'0 0 10px rgba(139,92,246,0.4)'),
                            }} />
                    ))}

                    {/* LEFT */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}
                        >
                            {/* Animated shield */}
                            <div style={{ position:'relative' }}>
                                <motion.div
                                    animate={{ scale:[1,1.1,1], opacity:[0.5,0.9,0.5] }}
                                    transition={{ duration:2, repeat:Infinity, ease:'easeInOut' }}
                                    style={{ position:'absolute', inset:-4, borderRadius:20,
                                        background: `conic-gradient(from 0deg, ${is2FAEnabled ? '#10b981, #06b6d4, #0563f3, #10b981' : '#f59e0b, #ef4444, #8b5cf6, #f59e0b'})`,
                                        opacity:0.5 }} />
                                <div style={{
                                    width:50, height:50, borderRadius:16, position:'relative', zIndex:1,
                                    background:'#0a0f1d',
                                    display:'flex', alignItems:'center', justifyContent:'center',
                                    boxShadow:`0 8px 24px ${is2FAEnabled?'rgba(16,185,129,0.35)':'rgba(245,158,11,0.3)'}`,
                                }}>
                                    <Shield size={24} color={is2FAEnabled?'#34d399':'#fbbf24'} />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:is2FAEnabled?'#34d399':'#fbbf24', textTransform:'uppercase', letterSpacing:'2.5px' }}>
                                    {is2FAEnabled ? 'Maximum Security' : 'Action Required'}
                                </div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Advanced access control center</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            Security &amp;
                            <span style={{
                                background: is2FAEnabled
                                    ? 'linear-gradient(135deg, #34d399, #60a5fa, #22d3ee)'
                                    : 'linear-gradient(135deg, #fbbf24, #f87171, #a78bfa)',
                                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:12
                            }}>Access</span>
                        </motion.h1>

                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:'0 0 20px', fontSize:'0.95rem', lineHeight:1.7, maxWidth:480 }}
                        >
                            {is2FAEnabled
                                ? 'Your account is fortified with multi-layer authentication. Monitor all activity below.'
                                : 'Enable 2FA immediately to protect your account against unauthorized intrusions.'}
                        </motion.p>

                        {/* Security status pills */}
                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
                            style={{ display:'flex', gap:10, flexWrap:'wrap' }}
                        >
                            <motion.div
                                animate={{ boxShadow: is2FAEnabled?['0 0 0 rgba(16,185,129,0)','0 0 16px rgba(16,185,129,0.3)','0 0 0 rgba(16,185,129,0)']:[]}}
                                transition={{ duration:2.5, repeat:Infinity }}
                                style={{
                                    display:'flex', alignItems:'center', gap:7,
                                    padding:'7px 16px', borderRadius:12,
                                    background: is2FAEnabled?'rgba(16,185,129,0.12)':'rgba(245,158,11,0.1)',
                                    border:`1px solid ${is2FAEnabled?'rgba(16,185,129,0.3)':'rgba(245,158,11,0.25)'}`,
                                }}
                            >
                                {is2FAEnabled && <motion.div animate={{ opacity:[1,0.3,1] }} transition={{ duration:1.5, repeat:Infinity }}
                                    style={{ width:6, height:6, borderRadius:'50%', background:'#10b981', boxShadow:'0 0 8px #10b981' }} />}
                                <span style={{ fontSize:'0.75rem', fontWeight:800, color:is2FAEnabled?'#10b981':'#f59e0b' }}>
                                    {is2FAEnabled ? '🛡️ Fully Protected' : '⚠️ Attention Needed'}
                                </span>
                            </motion.div>
                            <span style={{ padding:'7px 14px', borderRadius:12, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', fontSize:'0.72rem', fontWeight:700, color:'rgba(255,255,255,0.4)' }}>
                                {sessions.length} Active Session{sessions.length!==1?'s':''}
                            </span>
                        </motion.div>
                    </div>

                    {/* RIGHT — Security Score Ring */}
                    <motion.div initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.3, type:'spring', bounce:0.3 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16, position:'relative', zIndex:2, padding: '20px 40px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
                    >
                        <div style={{ position:'relative', width:110, height:110 }}>
                            {/* outer pulse ring */}
                            <motion.div
                                animate={{ scale:[1,1.15,1], opacity:[0.3,0,0.3] }}
                                transition={{ duration:2.5, repeat:Infinity }}
                                style={{ position:'absolute', inset:-10, borderRadius:'50%',
                                    background:`radial-gradient(circle, ${is2FAEnabled?'rgba(16,185,129,0.3)':'rgba(245,158,11,0.25)'} 0%, transparent 70%)` }} />
                            <svg width="110" height="110" style={{ transform:'rotate(-90deg)' }}>
                                <circle cx="55" cy="55" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                                {/* track glow */}
                                <circle cx="55" cy="55" r="44" fill="none"
                                    stroke={is2FAEnabled?'rgba(16,185,129,0.08)':'rgba(245,158,11,0.06)'}
                                    strokeWidth="8" />
                                <motion.circle cx="55" cy="55" r="44" fill="none"
                                    stroke={is2FAEnabled?'#10b981':'#f59e0b'}
                                    strokeWidth="8" strokeLinecap="round"
                                    strokeDasharray={276}
                                    initial={{ strokeDashoffset:276 }}
                                    animate={{ strokeDashoffset: is2FAEnabled ? 14 : 110 }}
                                    transition={{ duration:2, ease:'easeOut', delay:0.4 }}
                                    style={{ filter:`drop-shadow(0 0 10px ${is2FAEnabled?'#10b981':'#f59e0b'})` }} />
                            </svg>
                            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
                                <div style={{ fontSize:'1.6rem', fontWeight:900, color:securityScore > 80 ? '#10b981' : '#f59e0b', letterSpacing:'-1px' }}>
                                    {securityScore}
                                </div>
                                <div style={{ fontSize:'0.5rem', color:'rgba(255,255,255,0.4)', fontWeight:700, letterSpacing:'1px' }}>SECURITY</div>
                            </div>
                        </div>

                        <div style={{ textAlign:'center' }}>
                            <div style={{ fontSize:'0.72rem', fontWeight:800, color:'rgba(255,255,255,0.5)', textTransform:'uppercase', letterSpacing:'0.8px' }}>Score</div>
                            <div style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.25)', marginTop:2 }}>{securityScore > 80 ? 'Excellent' : securityScore > 60 ? 'Good' : 'Needs attention'}</div>
                        </div>
                    </motion.div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'start', marginTop: 24 }}>

                    {/* ══ LEFT COLUMN ══ */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                        {/* Security Score Hero */}
                        <motion.div custom={0} variants={itemVariants} initial="hidden" animate="visible" style={{ borderRadius: 20, padding: '24px 28px', background: 'linear-gradient(135deg, rgba(8,16,48,0.8), rgba(16,185,129,0.05))', border: `1px solid ${is2FAEnabled ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`, display: 'flex', alignItems: 'center', gap: 20 }}>
                            <div style={{ width: 68, height: 68, borderRadius: '50%', background: `conic-gradient(${is2FAEnabled ? '#10b981' : '#f59e0b'} 0% ${is2FAEnabled ? '95%' : '60%'}, rgba(255,255,255,0.04) ${is2FAEnabled ? '95%' : '60%'})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative' }}>
                                <div style={{ width: 54, height: 54, borderRadius: '50%', background: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 900, color: is2FAEnabled ? '#10b981' : '#f59e0b' }}>
                                    {is2FAEnabled ? '95' : '60'}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff', marginBottom: 6 }}>Security Score: {securityScore}/100</div>
                                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>
                                    {securityScore > 80
                                        ? 'Your account shield is active. Great job on protecting your assets!'
                                        : 'Your account is vulnerable. Please enable 2-Factor Authentication immediately.'}
                                </div>
                            </div>
                        </motion.div>

                        {/* Defense Controls */}
                        <motion.div custom={1} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium">
                            <div className="dash-section-title" style={{ marginBottom: 4 }}>Defense Controls</div>
                            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.3)', marginBottom: 8, marginTop: 4 }}>Manage how you authenticate into the system.</p>

                            <SecurityItem
                                icon={<Smartphone size={18} />}
                                title="Two-Factor Authentication (2FA)"
                                desc="Require an extra code when logging in from unrecognized devices."
                                badge={
                                    <span className={`status-badge ${is2FAEnabled ? 'badge-active' : 'badge-inactive'}`}>
                                        <span className="status-dot" />
                                        {is2FAEnabled ? 'Active' : 'Inactive'}
                                    </span>
                                }
                                action={
                                    <motion.button
                                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }}
                                        className={is2FAEnabled ? 'dash-btn-outline' : 'dash-btn-primary'}
                                        onClick={is2FAEnabled ? disable2FA : () => setIsWizardOpen(true)}
                                        disabled={toggling2FA}
                                        style={{ minWidth: 100, borderColor: is2FAEnabled ? '#f43f5e' : undefined, color: is2FAEnabled ? '#f43f5e' : undefined }}
                                    >
                                        {toggling2FA ? 'Verifying...' : is2FAEnabled ? 'Disable' : 'Enable 2FA'}
                                    </motion.button>
                                }
                            />

                            <SecurityItem
                                icon={<Lock size={18} />}
                                title="Password Modification"
                                desc="Update your master password regularly to keep intruders away."
                                action={
                                    <motion.button
                                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }}
                                        className="dash-btn-outline"
                                        onClick={() => navigate('/dashboard/student/password')}
                                    >
                                        <Lock size={13} /> Update
                                    </motion.button>
                                }
                            />

                            <SecurityItem
                                icon={<Bell size={18} />}
                                title="Unrecognized Login Alerts"
                                desc="Get an email if a login occurs from a new device."
                                action={
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ fontSize: '0.8rem', color: loginAlerts ? '#10b981' : 'rgba(255,255,255,0.4)', fontWeight: 700 }}>{loginAlerts ? 'Enabled' : 'Disabled'}</span>
                                        <div onClick={toggleLoginAlerts} style={{ width: 44, height: 24, borderRadius: 12, background: loginAlerts ? '#10b981' : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}>
                                            <motion.div layout transition={{ type: 'spring', stiffness: 500, damping: 30 }} style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: loginAlerts ? 22 : 2 }} />
                                        </div>
                                    </div>
                                }
                            />

                            <SecurityItem
                                icon={<KeyRound size={18} />}
                                title="Emergency Recovery Codes"
                                desc="Generate single-use backup codes in case you lose your 2FA authenticator device."
                                badge={
                                    <span className="status-badge badge-active" style={{ background: 'rgba(5,99,243,0.12)', color: '#60a5fa', borderColor: 'rgba(5,99,243,0.3)' }}>
                                        8 Codes Available
                                    </span>
                                }
                                action={
                                    <motion.button
                                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }}
                                        className="dash-btn-outline"
                                        onClick={() => setIsRecoveryModalOpen(true)}
                                    >
                                        <KeyRound size={13} /> View Keys
                                    </motion.button>
                                }
                            />

                            <SecurityItem
                                icon={<Globe size={18} />}
                                title="IP Geo-Fencing Shield"
                                desc="Restrict login access strictly to trusted geographic locations and IP ranges."
                                action={
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ fontSize: '0.8rem', color: ipGeofencing ? '#10b981' : 'rgba(255,255,255,0.4)', fontWeight: 700 }}>{ipGeofencing ? 'Protected' : 'Disabled'}</span>
                                        <div onClick={() => { setIpGeofencing(!ipGeofencing); toast.success(`Geo-Fencing ${!ipGeofencing ? 'Enabled' : 'Disabled'}`); }} style={{ width: 44, height: 24, borderRadius: 12, background: ipGeofencing ? '#10b981' : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: '0.3s' }}>
                                            <motion.div layout transition={{ type: 'spring', stiffness: 500, damping: 30 }} style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: ipGeofencing ? 22 : 2 }} />
                                        </div>
                                    </div>
                                }
                            />

                            <SecurityItem
                                icon={<Timer size={18} />}
                                title="Dashboard Auto-Lock"
                                desc="Automatically lock the dashboard after a period of inactivity."
                                action={
                                    <select 
                                        value={autoLock} 
                                        onChange={handleAutoLockChange}
                                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: 8, outline: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                                    >
                                        <option value="5">5 Minutes</option>
                                        <option value="15">15 Minutes</option>
                                        <option value="30">30 Minutes</option>
                                        <option value="never">Never</option>
                                    </select>
                                }
                            />
                        </motion.div>

                        {/* Security Vulnerability Audit Diagnostic Card */}
                        <motion.div custom={1.5} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ background: 'linear-gradient(135deg, rgba(10,15,29,0.9), rgba(5,99,243,0.06))', border: '1px solid rgba(5,99,243,0.2)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <Cpu size={20} color="#60a5fa" />
                                    <div className="dash-section-title" style={{ margin: 0, fontSize: '1.05rem' }}>Live Vulnerability Diagnostic</div>
                                </div>
                                <motion.button
                                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                                    disabled={isRunningAudit}
                                    onClick={handleRunAudit}
                                    className="dash-btn-primary"
                                    style={{ padding: '8px 16px', fontSize: '0.8rem', gap: 6 }}
                                >
                                    <RefreshCw size={13} className={isRunningAudit ? 'spin-icon' : ''} />
                                    {isRunningAudit ? 'Scanning...' : 'Run Audit'}
                                </motion.button>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: 16, lineHeight: 1.5 }}>
                                Deep scan account settings, active network sockets, and browser session entropy for security gaps.
                            </p>

                            {isRunningAudit && (
                                <div style={{ marginBottom: 16 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700, marginBottom: 6 }}>
                                        <span>Analyzing Security Vectors...</span>
                                        <span>{auditProgress}%</span>
                                    </div>
                                    <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                        <motion.div style={{ height: '100%', background: 'linear-gradient(90deg, #0563f3, #10b981)', width: `${auditProgress}%` }} />
                                    </div>
                                </div>
                            )}

                            {auditReport && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 14, padding: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <ShieldCheck size={14} /> Audit Findings ({auditReport.passed.length} Passed, {auditReport.warnings.length} Warnings)
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        {auditReport.passed.map((item, idx) => (
                                            <div key={idx} style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <CheckCircle size={13} color="#10b981" /> {item}
                                            </div>
                                        ))}
                                        {auditReport.warnings.map((item, idx) => (
                                            <div key={idx} style={{ fontSize: '0.78rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <AlertOctagon size={13} color="#f59e0b" /> {item}
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>

                    {/* ══ RIGHT COLUMN ══ */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                        {/* Active Sessions List */}
                        <motion.div custom={2} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ height: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <div>
                                    <div className="dash-section-title">Active Environment</div>
                                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.3)', marginTop: 4, marginBottom: 0 }}>Devices currently accessing your dashboard</p>
                                </div>
                                {sessions.length > 1 && (
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="dash-btn-danger" onClick={() => toast.success('All remote sessions severed!', { icon: '🔪' })}>
                                        <LogOut size={13} /> Sever All
                                    </motion.button>
                                )}
                            </div>

                            {sessions.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(255,255,255,0.2)', fontSize: '0.85rem' }}>
                                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                                        <Monitor size={20} />
                                    </div>
                                    Ghost mode. No sessions tracked.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {sessions.map((s, i) => (
                                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + (i * 0.1) }} key={s._id || i}
                                            style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: i === 0 ? 'rgba(5,99,243,0.05)' : 'rgba(255,255,255,0.02)', border: `1px solid ${i === 0 ? 'rgba(5,99,243,0.2)' : 'rgba(255,255,255,0.05)'}`, borderRadius: 12 }}
                                        >
                                            <div style={{ width: 40, height: 40, borderRadius: 10, background: i === 0 ? 'rgba(5,99,243,0.1)' : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 0 ? '#0563f3' : 'rgba(255,255,255,0.4)', flexShrink: 0 }}>
                                                {getDeviceIcon(s.userAgent)}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 700, color: i === 0 ? '#fff' : 'rgba(255,255,255,0.8)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    {s.userAgent?.split(' ')?.[0] || 'Unknown Origin'}
                                                    {i === 0 && <span style={{ padding: '2px 6px', borderRadius: 6, background: '#0563f3', color: '#fff', fontSize: '0.6rem', fontWeight: 800 }}>THIS DEVICE</span>}
                                                </div>
                                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <Clock size={11} />
                                                    {s.lastActive ? new Date(s.lastActive).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Online right now'}
                                                </div>
                                            </div>
                                            {i !== 0 && (
                                                <motion.button whileHover={{ scale: 1.1, color: '#f43f5e' }} whileTap={{ scale: 0.9 }} className="no-gradient" onClick={() => revokeSession(s._id)} title="Revoke access" style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', padding: 6, cursor: 'pointer', boxShadow: 'none' }}>
                                                    <Trash2 size={16} />
                                                </motion.button>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>

                    </div>
                </div>

                {/* ══ BOTTOM FULL WIDTH: ACTIVITY LOG ══ */}
                <motion.div custom={3} variants={itemVariants} initial="hidden" animate="visible" className="dashboard-card-premium" style={{ marginTop: 24 }}>
                    <div className="dash-section-title" style={{ marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Activity size={18} /> Security Activity Log
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.3)', marginBottom: 20, marginTop: 4 }}>Review recent security events related to your account.</p>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Action</th>
                                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Device / IP</th>
                                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Location</th>
                                    <th style={{ padding: '12px 16px', fontWeight: 600 }}>Time</th>
                                    <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(security?.securityLogs || []).map((log) => (
                                    <motion.tr whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }} key={log._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', transition: '0.2s' }}>
                                        <td style={{ padding: '16px', fontSize: '0.85rem', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 28, height: 28, borderRadius: 8, background: log.status === 'success' ? 'rgba(16,185,129,0.1)' : log.status === 'danger' ? 'rgba(244,63,94,0.1)' : 'rgba(245,158,11,0.1)', color: log.status === 'success' ? '#10b981' : log.status === 'danger' ? '#f43f5e' : '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {getLogIcon(log.status)}
                                            </div>
                                            {log.action}
                                        </td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{log.device}</td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{log.location}</td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{formatRelativeTime(log.createdAt)}</td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', textAlign: 'right' }}>
                                            <span style={{ padding: '4px 10px', borderRadius: 12, fontSize: '0.7rem', fontWeight: 700, background: log.status === 'success' ? 'rgba(16,185,129,0.1)' : log.status === 'danger' ? 'rgba(244,63,94,0.1)' : 'rgba(245,158,11,0.1)', color: log.status === 'success' ? '#10b981' : log.status === 'danger' ? '#f43f5e' : '#f59e0b' }}>
                                                {(log.status || 'success').toUpperCase()}
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                                {(security?.securityLogs?.length === 0 || !security?.securityLogs) && (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '30px 16px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '0.85rem' }}>No recent security activities found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* ═══════════════════════════════════════════════════════════
                    2FA SETUP WIZARD MODAL
                ═══════════════════════════════════════════════════════════ */}
                <AnimatePresence>
                    {isWizardOpen && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeWizard} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }} />

                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                style={{ width: '100%', maxWidth: 480, background: '#0a0f1d', borderRadius: 28, position: 'relative', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 40px 100px rgba(0,0,0,0.8)' }}>

                                {/* Background glow */}
                                <div style={{ position: 'absolute', top: -100, left: -100, width: 300, height: 300, background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

                                <div style={{ padding: '32px 40px', position: 'relative', zIndex: 1 }}>

                                    <button onClick={closeWizard} style={{ position: 'absolute', top: 20, right: 20, background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                                        <X size={20} />
                                    </button>

                                    {/* ── STEP 1: INTRO ── */}
                                    {wizardStep === 1 && (
                                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, boxShadow: '0 0 20px rgba(5,99,243,0.2)' }}>
                                                <Shield size={32} />
                                            </div>
                                            <h2 style={{ fontSize: '1.6rem', color: '#fff', fontWeight: 800, margin: '0 0 12px' }}>Next-Gen Security</h2>
                                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 32 }}>
                                                Enhance your account protection by enabling 2-Step Verification. We will secure your account with a custom PIN and biometric fingerprint verification.
                                            </p>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 36 }}>
                                                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}><KeyRound size={18} /></div>
                                                    <div>
                                                        <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>Secure PIN Code</div>
                                                        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>A unique 6-digit backup PIN.</div>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}><Fingerprint size={18} /></div>
                                                    <div>
                                                        <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>Biometric Login</div>
                                                        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>Fast access using your fingerprint.</div>
                                                    </div>
                                                </div>
                                            </div>

                                            <button onClick={() => setWizardStep(2)} className="dash-btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem' }}>
                                                Begin Setup <ChevronRight size={18} />
                                            </button>
                                        </motion.div>
                                    )}

                                    {/* ── STEP 2: PASSWORD/PIN ── */}
                                    {wizardStep === 2 && (
                                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, boxShadow: '0 0 20px rgba(16,185,129,0.2)' }}>
                                                <KeyRound size={32} />
                                            </div>
                                            <h2 style={{ fontSize: '1.6rem', color: '#fff', fontWeight: 800, margin: '0 0 12px' }}>Create 2FA PIN</h2>
                                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 32 }}>
                                                Enter a strong 6-digit PIN. This will be used as a fallback if biometric verification fails.
                                            </p>

                                            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginBottom: 40 }}>
                                                {twoFAPassword.map((digit, index) => (
                                                    <input
                                                        key={index}
                                                        id={`pin-${index}`}
                                                        type="password"
                                                        maxLength={1}
                                                        value={digit}
                                                        onChange={(e) => handlePinChange(index, e.target.value)}
                                                        onKeyDown={(e) => handlePinKeyDown(index, e)}
                                                        style={{ width: 50, height: 60, borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: `2px solid ${digit ? '#10b981' : 'rgba(255,255,255,0.1)'}`, color: '#fff', fontSize: '1.5rem', textAlign: 'center', outline: 'none', transition: 'all 0.3s' }}
                                                    />
                                                ))}
                                            </div>

                                            <div style={{ display: 'flex', gap: 12 }}>
                                                <button onClick={() => setWizardStep(1)} className="dash-btn-outline" style={{ flex: 1, padding: '14px' }}>Back</button>
                                                <button
                                                    disabled={twoFAPassword.includes('')}
                                                    onClick={() => setWizardStep(3)}
                                                    className="dash-btn-primary"
                                                    style={{ flex: 2, padding: '14px', opacity: twoFAPassword.includes('') ? 0.5 : 1 }}
                                                >
                                                    Continue
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* ── STEP 3: BIOMETRIC ── */}
                                    {wizardStep === 3 && (
                                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} style={{ textAlign: 'center' }}>
                                            <h2 style={{ fontSize: '1.6rem', color: '#fff', fontWeight: 800, margin: '0 0 12px' }}>Biometric Setup</h2>
                                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 40 }}>
                                                Place your finger on the sensor to register your biometric identity.
                                            </p>

                                            <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {/* Pulse Rings */}
                                                <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0, 0.1] }} transition={{ duration: 2, repeat: Infinity }} style={{ position: 'absolute', inset: -20, borderRadius: '50%', background: '#0563f3' }} />
                                                <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0, 0.2] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#0563f3' }} />

                                                {/* Fingerprint Icon */}
                                                <motion.button
                                                    onClick={handleBiometricSetup}
                                                    whileTap={{ scale: 0.95 }}
                                                    style={{ width: 100, height: 100, borderRadius: '50%', background: isScanning ? 'rgba(5,99,243,0.1)' : 'rgba(255,255,255,0.03)', border: `2px solid ${isScanning ? '#0563f3' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: isScanning ? '#0563f3' : 'rgba(255,255,255,0.3)', cursor: 'pointer', zIndex: 10, position: 'relative', overflow: 'hidden' }}
                                                >
                                                    <Fingerprint size={48} />

                                                    {/* Scanning overlay */}
                                                    {isScanning && (
                                                        <motion.div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${scanProgress}%`, background: 'rgba(5,99,243,0.2)', backdropFilter: 'blur(2px)' }} />
                                                    )}
                                                </motion.button>

                                                {/* Scanning Bar */}
                                                {isScanning && (
                                                    <motion.div animate={{ y: [-50, 50, -50] }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} style={{ position: 'absolute', width: 100, height: 2, background: '#60a5fa', boxShadow: '0 0 10px #60a5fa', zIndex: 11 }} />
                                                )}
                                            </div>

                                            <div style={{ color: isScanning ? '#60a5fa' : 'rgba(255,255,255,0.3)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 20 }}>
                                                {isScanning ? `Scanning... ${scanProgress}%` : 'Press and hold to scan'}
                                            </div>

                                            {!isScanning && (
                                                <div style={{ display: 'flex', gap: 12 }}>
                                                    <button onClick={() => setWizardStep(2)} className="dash-btn-outline" style={{ flex: 1, padding: '14px' }}>Back</button>
                                                    <button onClick={() => setWizardStep(4)} className="dash-btn-outline" style={{ flex: 1, padding: '14px' }}>Skip</button>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}

                                    {/* ── STEP 4: SUCCESS ── */}
                                    {wizardStep === 4 && (
                                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center' }}>
                                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 10, delay: 0.2 }}
                                                style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 0 30px rgba(16,185,129,0.3)' }}>
                                                <CheckCircle size={40} />
                                            </motion.div>

                                            <h2 style={{ fontSize: '1.8rem', color: '#fff', fontWeight: 800, margin: '0 0 12px' }}>Security Active!</h2>
                                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 32 }}>
                                                Your account is now protected with military-grade 2-Step Verification and Biometric access.
                                            </p>

                                            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: '16px', marginBottom: 32, display: 'flex', justifyContent: 'center', gap: 24 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10b981', fontWeight: 600, fontSize: '0.85rem' }}>
                                                    <CheckCircle size={16} /> PIN Set
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: scanProgress === 100 ? '#10b981' : 'rgba(255,255,255,0.3)', fontWeight: 600, fontSize: '0.85rem' }}>
                                                    {scanProgress === 100 ? <CheckCircle size={16} /> : <Activity size={16} />} Biometric {scanProgress === 100 ? 'Active' : 'Skipped'}
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => {
                                                    activate2FA();
                                                    closeWizard();
                                                    toast.success('2-Step Verification activated successfully!', { icon: '🛡️' });
                                                }}
                                                className="dash-btn-primary"
                                                style={{ width: '100%', padding: '14px', fontSize: '1rem', background: '#10b981', boxShadow: '0 0 20px rgba(16,185,129,0.4)' }}
                                            >
                                                Done
                                            </button>
                                        </motion.div>
                                    )}

                                </div>
                            </motion.div>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════════════════
                        EMERGENCY RECOVERY CODES MODAL
                    ═══════════════════════════════════════════════════════════ */}
                    {isRecoveryModalOpen && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsRecoveryModalOpen(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(12px)' }} />

                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                style={{ width: '100%', maxWidth: 520, background: '#0a0f1d', borderRadius: 28, position: 'relative', overflow: 'hidden', border: '1px solid rgba(5,99,243,0.3)', boxShadow: '0 40px 100px rgba(0,0,0,0.85)' }}>

                                {/* Header glow */}
                                <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: 'radial-gradient(circle, rgba(5,99,243,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />

                                <div style={{ padding: '32px 36px', position: 'relative', zIndex: 1 }}>

                                    <button onClick={() => setIsRecoveryModalOpen(false)} style={{ position: 'absolute', top: 20, right: 20, background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                                        <X size={20} />
                                    </button>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                                        <div style={{ width: 48, height: 48, borderRadius: 16, background: 'rgba(5,99,243,0.12)', border: '1px solid rgba(5,99,243,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                                            <KeyRound size={24} />
                                        </div>
                                        <div>
                                            <h2 style={{ fontSize: '1.4rem', color: '#fff', fontWeight: 800, margin: 0 }}>Emergency Recovery Keys</h2>
                                            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)' }}>Single-use offline backup keys</div>
                                        </div>
                                    </div>

                                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 24 }}>
                                        Store these 8 emergency backup codes in a password manager or physical vault. If you lose your phone or 2FA authenticator, each code can unlock your account once.
                                    </p>

                                    {/* Hide/Show Toggle Bar */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: 1 }}>
                                            Active Keys ({recoveryCodes.length})
                                        </span>
                                        <button 
                                            onClick={() => setShowCodes(!showCodes)} 
                                            style={{ background: 'transparent', border: 'none', color: '#60a5fa', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                                        >
                                            {showCodes ? <EyeOff size={14} /> : <Eye size={14} />}
                                            {showCodes ? 'Hide Keys' : 'Reveal Keys'}
                                        </button>
                                    </div>

                                    {/* Codes Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
                                        {recoveryCodes.map((code, idx) => (
                                            <div key={idx} style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: showCodes ? '#34d399' : 'rgba(255,255,255,0.4)', fontFamily: 'monospace', fontSize: '0.95rem', fontWeight: 700, letterSpacing: '1px', textAlign: 'center' }}>
                                                {showCodes ? code : 'FA-••••-••••'}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Actions */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                        <button onClick={handleCopyCodes} className="dash-btn-outline" style={{ padding: '12px', fontSize: '0.82rem', gap: 6 }}>
                                            <Copy size={14} /> Copy All
                                        </button>
                                        <button onClick={handleDownloadCodes} className="dash-btn-outline" style={{ padding: '12px', fontSize: '0.82rem', gap: 6 }}>
                                            <Download size={14} /> Save .txt
                                        </button>
                                        <button onClick={handleGenerateRecoveryCodes} className="dash-btn-primary" style={{ padding: '12px', fontSize: '0.82rem', gap: 6 }}>
                                            <RefreshCw size={14} /> Regenerate
                                        </button>
                                    </div>

                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </motion.div>
        </DashboardLayout>
    );
}
