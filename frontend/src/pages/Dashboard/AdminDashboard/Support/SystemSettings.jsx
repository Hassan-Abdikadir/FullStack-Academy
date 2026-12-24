import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    Settings, Shield, Database, Bell, CreditCard, Mail, AppWindow,
    Save, Key, Server, Webhook, RefreshCw, Smartphone, CheckCircle, Globe
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const SETTING_TABS = [
    { id: 'general', label: 'General', icon: <AppWindow size={18} />, color: '#0563f3' },
    { id: 'security', label: 'Security', icon: <Shield size={18} />, color: '#dc2626' },
    { id: 'payment', label: 'Payments', icon: <CreditCard size={18} />, color: '#10b981' },
    { id: 'social', label: 'Social Media', icon: <Smartphone size={18} />, color: '#ec4899' },
    { id: 'seo', label: 'SEO & Metadata', icon: <Globe size={18} />, color: '#8b5cf6' },
    { id: 'system', label: 'System & Theme', icon: <Server size={18} />, color: '#06b6d4' },
];

export default function SystemSettings() {
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [settings, setSettings] = useState({
        platformName: 'Fullstack Academy',
        contactEmail: 'support@fullstack.ac',
        defaultCurrency: 'USD',
        allowRegistrations: true,
        requireEmailVerification: true,
        stripePublishableKey: '',
        stripeSecretKey: '',
        aiModel: 'gemini-1.5-pro',
        aiSystemPrompt: 'You are a professional educational assistant for Fullstack Academy.',
        themePrimaryColor: '#0563f3',
        isMaintenanceMode: false,
        maintenanceMessage: 'The platform is currently undergoing scheduled maintenance. Please check back soon.',
        facebookUrl: '',
        twitterUrl: '',
        linkedinUrl: '',
        instagramUrl: '',
        metaTitle: 'FullStack Academy | God-Level Learning',
        metaDescription: 'The ultimate platform for digital education and professional growth.',
        googleAnalyticsId: ''
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getSettings();
            if (res.data?.success && res.data.data) {
                const fetched = res.data.data;
                setSettings(prev => ({
                    ...prev,
                    ...fetched,
                    // Force the new branding if old values are returned
                    platformName: (fetched.platformName === 'Digital Education System' || !fetched.platformName) ? 'FullStack Academy' : fetched.platformName,
                    contactEmail: (fetched.contactEmail === 'support@digitaledu.com' || fetched.contactEmail === 'support@fullstack.ac' || !fetched.contactEmail) ? 'hasanabdikadir15@gmail.com' : fetched.contactEmail,
                    aiSystemPrompt: fetched.aiSystemPrompt || prev.aiSystemPrompt,
                    maintenanceMessage: fetched.maintenanceMessage || prev.maintenanceMessage,
                    facebookUrl: fetched.facebookUrl || '',
                    twitterUrl: fetched.twitterUrl || '',
                    linkedinUrl: fetched.linkedinUrl || '',
                    instagramUrl: fetched.instagramUrl || '',
                    metaTitle: fetched.metaTitle || prev.metaTitle,
                    metaDescription: fetched.metaDescription || prev.metaDescription,
                    googleAnalyticsId: fetched.googleAnalyticsId || ''
                }));
            }
        } catch (error) {
            toast.error("Failed to load settings");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const res = await adminAPI.updateSettings(settings);
            if (res.data?.success) {
                toast.success('Settings saved successfully!');
            }
        } catch (error) {
            toast.error("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setSettings(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const TabContent = () => {
        if (loading) {
            return (
                <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)' }}>
                    Loading settings...
                </div>
            );
        }

        switch (activeTab) {
            case 'general':
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 20px', color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>Platform Preferences</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Platform Name</label>
                                <ValidatedInput name="platformName" value={settings.platformName || ''} onChange={handleChange} className="dash-input" placeholder="e.g. Fullstack Academy" 
                                    validationType="name" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Support Email</label>
                                <ValidatedInput name="contactEmail" value={settings.contactEmail || ''} onChange={handleChange} className="dash-input" type="email" placeholder="support@fullstack.ac" 
                                    validationType="email" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Default Currency</label>
                                <select 
                                    name="defaultCurrency" 
                                    value={settings.defaultCurrency || 'USD'} 
                                    onChange={handleChange} 
                                    className="dash-input"
                                    style={{
                                        background: 'rgba(255,255,255,0.03)',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        WebkitAppearance: 'none',
                                        MozAppearance: 'none',
                                        appearance: 'none',
                                        backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E")',
                                        backgroundRepeat: 'no-repeat',
                                        backgroundPosition: 'right 12px center',
                                        backgroundSize: '16px',
                                        paddingRight: '40px'
                                    }}
                                >
                                    <option value="USD" style={{ background: '#0a122d', color: '#fff' }}>USD ($)</option>
                                    <option value="EUR" style={{ background: '#0a122d', color: '#fff' }}>EUR (€)</option>
                                    <option value="GBP" style={{ background: '#0a122d', color: '#fff' }}>GBP (£)</option>
                                    <option value="SOM" style={{ background: '#0a122d', color: '#fff' }}>SOM (Somali Shilling)</option>
                                </select>
                            </div>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Maintenance Mode</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: '16px', background: settings.isMaintenanceMode ? 'rgba(220,38,38,0.1)' : 'rgba(255,255,255,0.02)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 12 }}>
                                    <input type="checkbox" name="isMaintenanceMode" checked={settings.isMaintenanceMode || false} onChange={handleChange} style={{ width: 18, height: 18, accentColor: '#dc2626' }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem' }}>Enable Maintenance Mode</div>
                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Platform will be offline for all non-admin users.</div>
                                    </div>
                                    {settings.isMaintenanceMode && (
                                        <div style={{ width: '100%', marginTop: 10 }}>
                                            <ValidatedInput name="maintenanceMessage" value={settings.maintenanceMessage || ''} onChange={handleChange} className="dash-input" placeholder="Maintenance message" 
                                                validationType="name" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            case 'security':
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 20px', color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>Security & Authentication</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Shield size={18} /></div>
                                    <div>
                                        <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem' }}>Allow New Registrations</div>
                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Allow new students and instructors to sign up</div>
                                    </div>
                                </div>
                                <input type="checkbox" name="allowRegistrations" checked={settings.allowRegistrations || false} onChange={handleChange} style={{ width: 20, height: 20, accentColor: '#10b981' }} />
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mail size={18} /></div>
                                    <div>
                                        <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem' }}>Require Email Verification</div>
                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Users must verify their email before accessing platform</div>
                                    </div>
                                </div>
                                <input type="checkbox" name="requireEmailVerification" checked={settings.requireEmailVerification || false} onChange={handleChange} style={{ width: 20, height: 20, accentColor: '#0563f3' }} />
                            </div>
                        </div>
                    </motion.div>
                );
            case 'payment':
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 8px', color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>Payment Gateways</h3>
                        <p style={{ margin: '0 0 24px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)' }}>Configure Stripe & PayPal integration keys</p>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                            {/* Stripe */}
                            <div style={{ padding: '20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 14 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <CreditCard size={20} color="#6366f1" />
                                        <span style={{ fontWeight: 900, color: '#fff', fontSize: '1.05rem' }}>Stripe Configuration</span>
                                    </div>
                                    <span style={{ padding: '4px 10px', background: 'rgba(16,185,129,0.15)', color: '#10b981', borderRadius: 20, fontSize: '0.7rem', fontWeight: 800 }}>LIVE MODE</span>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <div><label style={{ display: 'block', marginBottom: 6, fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>Publishable Key</label><ValidatedInput type="password" name="stripePublishableKey" value={settings.stripePublishableKey || ''} onChange={handleChange} className="dash-input" placeholder="pk_live_..." validationType="name" /></div>
                                    <div><label style={{ display: 'block', marginBottom: 6, fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>Secret Key</label><ValidatedInput type="password" name="stripeSecretKey" value={settings.stripeSecretKey || ''} onChange={handleChange} className="dash-input" placeholder="sk_live_..." validationType="name" /></div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            case 'social':
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 20px', color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>Social Media Connectivity</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                            {[
                                { name: 'facebookUrl', label: 'Facebook URL', placeholder: 'https://facebook.com/...' },
                                { name: 'twitterUrl', label: 'Twitter (X) URL', placeholder: 'https://twitter.com/...' },
                                { name: 'linkedinUrl', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/...' },
                                { name: 'instagramUrl', label: 'Instagram URL', placeholder: 'https://instagram.com/...' },
                            ].map(f => (
                                <div key={f.name}>
                                    <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{f.label}</label>
                                    <ValidatedInput name={f.name} value={settings[f.name] || ''} onChange={handleChange} className="dash-input" placeholder={f.placeholder} validationType="name" />
                                </div>
                            ))}
                        </div>
                    </motion.div>
                );
            case 'seo':
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 20px', color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>SEO & Global Metadata</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Global Page Title</label>
                                <ValidatedInput name="metaTitle" value={settings.metaTitle || ''} onChange={handleChange} className="dash-input" placeholder="e.g. Fullstack Academy | Digital Learning" validationType="name" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Meta Description</label>
                                <ValidatedInput name="metaDescription" value={settings.metaDescription || ''} onChange={handleChange} className="dash-input" rows="3" placeholder="Enter SEO description..." style={{ resize: 'vertical' }} validationType="bio" />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Google Analytics ID</label>
                                <ValidatedInput name="googleAnalyticsId" value={settings.googleAnalyticsId || ''} onChange={handleChange} className="dash-input" placeholder="G-XXXXXXXXXX" validationType="name" />
                            </div>
                        </div>
                    </motion.div>
                );
            case 'system':
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="dashboard-card-premium">
                        <h3 style={{ margin: '0 0 20px', color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>System Optimization & Theme</h3>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Theme Primary Color</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <input type="color" name="themePrimaryColor" value={settings.themePrimaryColor || '#0563f3'} onChange={handleChange} style={{ width: 40, height: 40, padding: 0, border: 'none', borderRadius: 8, cursor: 'pointer', background: 'transparent' }} />
                                    <ValidatedInput type="text" name="themePrimaryColor" value={settings.themePrimaryColor || '#0563f3'} onChange={handleChange} className="dash-input" style={{ width: 120 }} 
                                        validationType="name" />
                                </div>
                            </div>
                            
                            <div>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>AI Model Setup</label>
                                <select 
                                    name="aiModel" 
                                    value={settings.aiModel || 'gemini-1.5-pro'} 
                                    onChange={handleChange} 
                                    className="dash-input"
                                    style={{
                                        background: 'rgba(255,255,255,0.03)',
                                        color: '#fff',
                                        cursor: 'pointer',
                                        WebkitAppearance: 'none',
                                        MozAppearance: 'none',
                                        appearance: 'none',
                                        backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E")',
                                        backgroundRepeat: 'no-repeat',
                                        backgroundPosition: 'right 12px center',
                                        backgroundSize: '16px',
                                        paddingRight: '40px'
                                    }}
                                >
                                    <option value="gemini-1.5-pro" style={{ background: '#0a122d', color: '#fff' }}>Gemini 1.5 Pro</option>
                                    <option value="gpt-4" style={{ background: '#0a122d', color: '#fff' }}>GPT-4</option>
                                    <option value="claude-3" style={{ background: '#0a122d', color: '#fff' }}>Claude 3</option>
                                </select>
                            </div>
                            
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label style={{ display: 'block', marginBottom: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>AI System Prompt</label>
                                <ValidatedInput name="aiSystemPrompt" value={settings.aiSystemPrompt || ''} onChange={handleChange} className="dash-input" rows="3" placeholder="You are a professional educational assistant..." style={{ resize: 'vertical' }} 
                                    validationType="bio" />
                            </div>
                        </div>

                        <h4 style={{ margin: '0 0 12px', color: '#fff', fontSize: '0.95rem' }}>Cache Management</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 12 }}>
                            <div>
                                <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem' }}>Clear System Cache</div>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>Frees up system resources and clears stale data.</div>
                            </div>
                            <button className="dash-btn-primary" style={{ background: '#f43f5e', border: 'none', boxShadow: '0 4px 12px rgba(244,63,94,0.4)' }} onClick={() => toast.success('Cache cleared successfully')}>Purge Cache</button>
                        </div>
                    </motion.div>
                );
            default:
                return (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1 }} className="dashboard-card-premium" style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                            <Settings size={40} style={{ opacity: 0.3, margin: '0 auto 12px' }} />
                            <p>Configuration panel for <strong>{SETTING_TABS.find(t=>t.id===activeTab)?.label}</strong> coming soon.</p>
                        </div>
                    </motion.div>
                );
        }
    };

    return (
        <DashboardLayout title="System Settings" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(5,99,243,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#06b6d4', borderColor: 'rgba(6,182,212,0.3)', background: 'rgba(6,182,212,0.15)' }}><Settings size={14} /> Core Engine</span>
                            <h1 className="ad-hero-title">Global Settings</h1>
                            <p className="ad-hero-sub">Configure core platform parameters, integrations, and branding.</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="dash-btn-primary" onClick={handleSave} disabled={saving || loading} style={{ padding: '10px 18px', background: 'linear-gradient(135deg, #0563f3, #06b6d4)', border: 'none', color: '#fff', fontSize: '0.82rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 15px rgba(5,99,243,0.3)' }}>
                                    {saving ? <RefreshCw size={14} className="spin" /> : <><Save size={14} /> Save Changes</>}
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 380 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Platform State</div>
                                <Server size={16} color="#06b6d4" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', gridColumn: '1 / -1' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Current Application</div>
                                            <div style={{ fontSize: '1rem', color: '#fff', fontWeight: 900 }}>{loading ? '...' : settings.platformName}</div>
                                        </div>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(6,182,212,0.1)', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <AppWindow size={16} />
                                        </div>
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>AI Engine</div>
                                    <div style={{ fontSize: '0.9rem', color: '#8b5cf6', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : settings.aiModel}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#8b5cf6' }}>
                                        Active
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>System Status</div>
                                    <div style={{ fontSize: '1rem', color: settings.isMaintenanceMode ? '#dc2626' : '#10b981', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>
                                        {loading ? '-' : (settings.isMaintenanceMode ? 'Maintenance' : 'Online')}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: settings.isMaintenanceMode ? '#dc2626' : '#10b981' }}>
                                        <CheckCircle size={12} /> {loading ? '-' : (settings.isMaintenanceMode ? 'Locked' : 'Global')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Content Area */}
                <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                    
                    {/* Sidebar Nav */}
                    <div className="dashboard-card-premium" style={{ width: 280, flexShrink: 0, padding: '22px 16px', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 480 }}>
                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', padding: '0 8px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 4 }}>Configuration Area</div>
                        {SETTING_TABS.map(tab => {
                            const isActive = activeTab === tab.id;
                            return (
                                <button key={tab.id} className="no-gradient" onClick={() => setActiveTab(tab.id)}
                                    style={{ 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        gap: 14, 
                                        padding: '14px 16px', 
                                        borderRadius: 14, 
                                        border: isActive ? `1px solid ${tab.color}40` : '1px solid rgba(255,255,255,0.04)', 
                                        background: isActive ? `${tab.color}18` : 'rgba(255,255,255,0.02)', 
                                        color: isActive ? '#fff' : 'rgba(255,255,255,0.6)', 
                                        cursor: 'pointer', 
                                        transition: 'all 0.25s ease', 
                                        textAlign: 'left', 
                                        fontWeight: isActive ? 800 : 600,
                                        fontSize: '0.92rem' 
                                    }}>
                                    <div style={{ 
                                        color: isActive ? tab.color : 'rgba(255,255,255,0.5)', 
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 32,
                                        height: 32,
                                        borderRadius: 10,
                                        background: isActive ? `${tab.color}25` : 'rgba(255,255,255,0.04)',
                                        flexShrink: 0
                                    }}>
                                        {tab.icon}
                                    </div>
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Active Tab Panel */}
                    <div style={{ flex: 1 }}>
                        <AnimatePresence mode="wait">
                            <TabContent key={activeTab} />
                        </AnimatePresence>
                    </div>

                </div>
            </motion.div>
        </DashboardLayout>
    );
}
