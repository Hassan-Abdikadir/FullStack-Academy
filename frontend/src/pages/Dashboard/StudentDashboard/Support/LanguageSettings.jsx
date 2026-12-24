import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Globe, Check, Info, Languages, Sparkles, Clock, Calendar, DollarSign, Save, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usersAPI } from '../../../../services/api';
import toast from 'react-hot-toast';

const LanguageSettings = () => {
    const { i18n } = useTranslation();
    
    /* Current language matching */
    const getInitialLangName = (code) => {
        switch(code) {
            case 'so': return 'Somali';
            case 'ar': return 'Arabic';
            case 'fr': return 'French';
            case 'tr': return 'Turkish';
            default: return 'English';
        }
    };

    const [selected, setSelected] = useState(getInitialLangName(i18n.language));
    const [timezone, setTimezone] = useState('Africa/Mogadishu');
    const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
    const [firstDay, setFirstDay] = useState('Saturday');
    const [currency, setCurrency] = useState('USD');
    const [saving, setSaving] = useState(false);

    const languages = [
        { name: 'Somali', native: 'Af-Soomaali', code: 'so', flag: '🇸🇴', desc: 'Lughadda rasmiga ah ee Soomaaliya' },
        { name: 'English', native: 'English (US)', code: 'en', flag: '🇺🇸', desc: 'Global platform default language' },
        { name: 'Arabic', native: 'العربية', code: 'ar', flag: '🇸🇦', desc: 'اللغة العربية الرسمية' },
        { name: 'French', native: 'Français', code: 'fr', flag: '🇫🇷', desc: 'Langue officielle française' },
        { name: 'Turkish', native: 'Türkçe', code: 'tr', flag: '🇹🇷', desc: 'Türkçe dil desteği' }
    ];

    const currentLangObj = languages.find(l => l.name === selected) || languages[0];

    const handleSave = async () => {
        setSaving(true);
        const lang = languages.find(l => l.name === selected);
        if (lang) {
            i18n.changeLanguage(lang.code);
            try {
                await usersAPI.updatePreferences({ 
                    preferences: { 
                        language: lang.name, 
                        languageCode: lang.code,
                        timezone, 
                        dateFormat, 
                        firstDay,
                        currency 
                    } 
                });
                toast.success(`Language updated to ${lang.name}! 🌍`, {
                    icon: '✨',
                    style: { background: '#020617', color: '#fff', border: '1px solid rgba(5,99,243,0.3)' }
                });
            } catch (err) {
                toast.error('Language set locally, profile sync delayed.');
            } finally {
                setSaving(false);
            }
        }
    };

    /* Live Preview Samples according to selected language */
    const previewTranslations = {
        Somali: { welcome: "Ku soo dhawaaw FullStack Academy", dashboard: "Boodhka Maamulka", courses: "Koorsooyinkaaga", security: "Badbaadada Koontada" },
        English: { welcome: "Welcome to FullStack Academy", dashboard: "Dashboard", courses: "My Courses", security: "Account Security" },
        Arabic: { welcome: "مرحباً بك في أكاديمية فول ستاك", dashboard: "لوحة التحكم", courses: "دوراتي التعليمية", security: "أمان الحساب" },
        French: { welcome: "Bienvenue sur FullStack Academy", dashboard: "Tableau de bord", courses: "Mes cours", security: "Sécurité du compte" },
        Turkish: { welcome: "FullStack Academy'ye Hoş Geldiniz", dashboard: "Kullanıcı Paneli", courses: "Kurslarım", security: "Hesap Güvenliği" }
    };

    const activePreview = previewTranslations[selected] || previewTranslations.English;

    return (
        <DashboardLayout title="Language & Regional Preferences">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} 
                className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }} animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{ borderRadius:32, padding:'28px 32px', marginBottom:32,
                        background:'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(16,185,129,0.10) 55%, rgba(139,92,246,0.07) 100%)',
                        border:'1px solid rgba(5,99,243,0.18)', position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)' }}
                >
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-90, right:-90, width:420, height:420, background:'radial-gradient(circle, rgba(5,99,243,0.22) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />

                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                            <div style={{ width:48, height:48, borderRadius:16, background:'linear-gradient(135deg, rgba(5,99,243,0.25), rgba(16,185,129,0.2))', border:'1px solid rgba(5,99,243,0.3)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(5,99,243,0.35)' }}>
                                <Globe size={22} color="#60a5fa" />
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>Localization Center</div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.35)', fontWeight:500 }}>Language, Timezone & Regional Formats</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}>
                            Language
                            <span style={{ background:'linear-gradient(135deg, #60a5fa, #34d399, #a78bfa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginLeft:12 }}>&amp; Region</span>
                        </motion.h1>

                        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
                            style={{ display:'flex', gap:10, alignItems:'center' }}>
                            <div style={{ padding:'8px 16px', borderRadius:12, background:'rgba(5,99,243,0.12)', border:'1px solid rgba(5,99,243,0.25)', display:'flex', alignItems:'center', gap:8 }}>
                                <span style={{ fontSize:'1.2rem' }}>{currentLangObj.flag}</span>
                                <div>
                                    <div style={{ fontSize:'0.82rem', fontWeight:900, color:'#60a5fa', lineHeight:1 }}>{currentLangObj.name} ({currentLangObj.native})</div>
                                    <div style={{ fontSize:'0.58rem', color:'rgba(255,255,255,0.35)', letterSpacing:'0.5px', marginTop:2 }}>ACTIVE SYSTEM LANGUAGE</div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    <motion.div initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.25 }}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, position: 'relative', zIndex: 2 }}>
                        <button
                            onClick={handleSave} disabled={saving}
                            className="dash-btn-primary"
                            style={{
                                padding:'14px 28px', fontSize:'0.95rem', fontWeight:800,
                                background:'linear-gradient(135deg, #0563f3, #7c3aed)',
                                boxShadow:'0 10px 30px rgba(5,99,243,0.35)', gap: 8
                            }}
                        >
                            {saving ? <><div style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.9s linear infinite' }}/> Syncing...</> : <><Save size={16}/> Save Preferences</>}
                        </button>
                    </motion.div>
                </motion.div>
                
                {/* ══ MAIN GRID ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28, alignItems: 'start' }}>
                    
                    {/* LEFT COLUMN: LANGUAGES SELECTOR */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Languages size={18} color="#60a5fa" /> Choose Display Language
                        </div>

                        {languages.map((lang, i) => (
                            <motion.div
                                key={lang.code}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 + i * 0.05 }}
                                whileHover={{ x: 6, background: 'rgba(255,255,255,0.04)' }}
                                onClick={() => setSelected(lang.name)}
                                className={`dashboard-card-premium ${selected === lang.name ? 'active-lang' : ''}`}
                                style={{ 
                                    padding: '20px 24px', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    border: selected === lang.name ? '1px solid #0563f3' : '1px solid rgba(255,255,255,0.06)',
                                    background: selected === lang.name ? 'linear-gradient(135deg, rgba(5,99,243,0.12), rgba(124,58,237,0.05))' : 'rgba(255,255,255,0.02)',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: selected === lang.name ? '0 10px 30px rgba(5,99,243,0.15)' : 'none'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                                    <div style={{ width: 50, height: 50, borderRadius: 16, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                                        {lang.flag}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#fff', letterSpacing: '-0.3px' }}>{lang.name}</div>
                                        <div style={{ fontSize: '0.82rem', color: selected === lang.name ? '#60a5fa' : 'rgba(255,255,255,0.4)', fontWeight: 600, marginTop: 2 }}>{lang.native}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{lang.desc}</div>
                                    </div>
                                </div>
                                
                                <div style={{ width: 32, height: 32, borderRadius: 10, background: selected === lang.name ? '#0563f3' : 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', boxShadow: selected === lang.name ? '0 0 15px rgba(5,99,243,0.5)' : 'none' }}>
                                    <Check size={18} color={selected === lang.name ? '#fff' : 'rgba(255,255,255,0.1)'} strokeWidth={selected === lang.name ? 4 : 2} />
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* RIGHT COLUMN: REGIONAL PREFERENCES & PREVIEW */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        
                        {/* Live Translation Preview Card */}
                        <div className="dashboard-card-premium" style={{ background: 'linear-gradient(135deg, rgba(8,16,48,0.8), rgba(5,99,243,0.04))', border: '1px solid rgba(5,99,243,0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                                <Sparkles size={18} color="#60a5fa" />
                                <div className="dash-section-title" style={{ margin: 0 }}>Live Interface Preview</div>
                            </div>
                            <div style={{ padding: '16px', background: 'rgba(0,0,0,0.3)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', fontWeight: 800 }}>Sample UI Elements ({selected}):</div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>"{activePreview.welcome}"</div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                                    <span style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(5,99,243,0.15)', color: '#60a5fa', fontSize: '0.75rem', fontWeight: 700 }}>{activePreview.dashboard}</span>
                                    <span style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(16,185,129,0.15)', color: '#34d399', fontSize: '0.75rem', fontWeight: 700 }}>{activePreview.courses}</span>
                                    <span style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(139,92,246,0.15)', color: '#c084fc', fontSize: '0.75rem', fontWeight: 700 }}>{activePreview.security}</span>
                                </div>
                            </div>
                        </div>

                        {/* Timezone & Date Formatting */}
                        <div className="dashboard-card-premium">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                                <Clock size={18} color="#34d399" />
                                <div className="dash-section-title" style={{ margin: 0 }}>Timezone & Date Formats</div>
                            </div>

                            <div className="dash-form-group" style={{ marginBottom: 16 }}>
                                <label className="dash-label">Regional Timezone</label>
                                <select 
                                    value={timezone} 
                                    onChange={e => setTimezone(e.target.value)}
                                    className="dash-input premium-focus"
                                    style={{ appearance: 'none', cursor: 'pointer' }}
                                >
                                    <option value="Africa/Mogadishu">East Africa Time (EAT - Mogadishu, UTC+3)</option>
                                    <option value="UTC">UTC (Universal Coordinated Time)</option>
                                    <option value="Europe/London">Greenwich Mean Time (GMT - London)</option>
                                    <option value="America/New_York">Eastern Standard Time (EST - New York)</option>
                                    <option value="Asia/Dubai">Gulf Standard Time (GST - Dubai, UTC+4)</option>
                                </select>
                            </div>

                            <div className="dash-form-row">
                                <div className="dash-form-group" style={{ marginBottom: 0 }}>
                                    <label className="dash-label">Date Format</label>
                                    <select value={dateFormat} onChange={e => setDateFormat(e.target.value)} className="dash-input premium-focus" style={{ appearance: 'none', cursor: 'pointer' }}>
                                        <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2026)</option>
                                        <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</option>
                                        <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</option>
                                    </select>
                                </div>
                                <div className="dash-form-group" style={{ marginBottom: 0 }}>
                                    <label className="dash-label">First Day of Week</label>
                                    <select value={firstDay} onChange={e => setFirstDay(e.target.value)} className="dash-input premium-focus" style={{ appearance: 'none', cursor: 'pointer' }}>
                                        <option value="Saturday">Saturday (Sabti)</option>
                                        <option value="Sunday">Sunday (Axaad)</option>
                                        <option value="Monday">Monday (Isniin)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Note Card */}
                        <div className="dashboard-card-premium" style={{ background: 'rgba(255,255,255,0.01)', borderStyle: 'dashed', padding: 20 }}>
                            <div style={{ display: 'flex', gap: 14 }}>
                                <div style={{ color: '#f59e0b', flexShrink: 0 }}>
                                    <Info size={18} />
                                </div>
                                <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6, fontWeight: 500 }}>
                                    Note: Changing language will dynamically translate platform menus, system alerts, and navigation buttons. Course video content is served in the instructor's recorded language.
                                </p>
                            </div>
                        </div>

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
};

export default LanguageSettings;
