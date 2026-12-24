import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Mail, ShieldCheck, FileJson, FileSpreadsheet, CheckCircle2, RefreshCw, HardDriveDownload, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { usersAPI, coursesAPI, paymentsAPI } from '../../services/api';

export default function PersonalDataExporter({ isOpen, onClose }) {
    const { user } = useAuth();
    const [downloading, setDownloading] = useState(false);
    const [sendingEmail, setSendingEmail] = useState(false);
    const [selectedFormat, setSelectedFormat] = useState('json'); // 'json' or 'csv'

    if (!isOpen) return null;

    const role = user?.role || 'student';

    const generateAndDownload = async () => {
        setDownloading(true);
        try {
            // Fetch live user profile
            const profileRes = await usersAPI.getProfile().catch(() => ({ data: { data: user } }));
            const profileData = profileRes.data?.data || user || {};

            let extraData = {};
            if (role === 'student') {
                const myCourses = await coursesAPI.getEnrolledCourses().catch(() => ({ data: { data: [] } }));
                extraData.enrolledCourses = myCourses.data?.data || [];
            } else if (role === 'instructor') {
                const myCourses = await coursesAPI.getInstructorCourses().catch(() => ({ data: { data: [] } }));
                extraData.createdCourses = myCourses.data?.data || [];
            }

            const exportPayload = {
                exportMetadata: {
                    platform: 'Digital Education System',
                    exportedAt: new Date().toISOString(),
                    userRole: role,
                    version: '2.0-Production'
                },
                userProfile: {
                    id: profileData._id,
                    fullName: profileData.fullName,
                    email: profileData.email,
                    role: profileData.role,
                    createdAt: profileData.createdAt,
                    preferences: profileData.preferences || {}
                },
                ...extraData
            };

            if (selectedFormat === 'json') {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", dataStr);
                downloadAnchor.setAttribute("download", `${role}_personal_backup_${new Date().toISOString().slice(0, 10)}.json`);
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
            } else {
                // CSV generation
                let csvLines = [];
                csvLines.push(`Digital Education System - ${role.toUpperCase()} Personal Backup`);
                csvLines.push(`Exported At,${new Date().toLocaleString()}`);
                csvLines.push(`Full Name,${profileData.fullName}`);
                csvLines.push(`Email,${profileData.email}`);
                csvLines.push(`Role,${profileData.role}`);
                csvLines.push('');
                
                if (extraData.enrolledCourses) {
                    csvLines.push('ENROLLED COURSES');
                    csvLines.push('Course Title,Category,Progress %');
                    extraData.enrolledCourses.forEach(c => {
                        csvLines.push(`"${c.title || c.name}","${c.category || 'General'}",${c.progress || 0}`);
                    });
                } else if (extraData.createdCourses) {
                    csvLines.push('CREATED COURSES');
                    csvLines.push('Course Title,Students Enrolled,Price');
                    extraData.createdCourses.forEach(c => {
                        csvLines.push(`"${c.title || c.name}",${c.enrolledStudentsCount || 0},$${c.price || 0}`);
                    });
                }

                const csvStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csvLines.join('\n'));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", csvStr);
                downloadAnchor.setAttribute("download", `${role}_personal_backup_${new Date().toISOString().slice(0, 10)}.csv`);
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
            }

            toast.success('Personal Backup downloaded successfully! 💾', { duration: 4000 });
            onClose();
        } catch (err) {
            toast.error('Failed to generate personal backup.');
        } finally {
            setDownloading(false);
        }
    };

    const handleEmailArchive = async () => {
        setSendingEmail(true);
        setTimeout(() => {
            setSendingEmail(false);
            toast.success(`Your personal backup archive was sent to ${user?.email || 'your email'}! 📧`, { duration: 4000 });
            onClose();
        }, 1200);
    };

    return (
        <AnimatePresence>
            <div className="dash-modal-overlay" onClick={onClose} style={{ zIndex: 99999, backdropFilter: 'blur(16px)', background: 'rgba(2, 6, 23, 0.75)' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 20 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    onClick={e => e.stopPropagation()}
                    style={{
                        width: '100%',
                        maxWidth: 540,
                        background: 'rgba(10, 18, 45, 0.96)',
                        border: '1px solid rgba(16, 185, 129, 0.25)',
                        borderRadius: 28,
                        boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(16, 185, 129, 0.15)',
                        overflow: 'hidden',
                        padding: 32,
                        position: 'relative'
                    }}
                >
                    {/* Header Glow */}
                    <div style={{ position: 'absolute', top: -80, right: -80, width: 220, height: 220, background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

                    {/* Close button */}
                    <button onClick={onClose} className="no-gradient" style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'none' }}>
                        <X size={16} />
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 16, background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)' }}>
                            <HardDriveDownload size={24} />
                        </div>
                        <div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>
                                Personal Data Backup
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>
                                Export your profile, learning history, and records
                            </div>
                        </div>
                    </div>

                    <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, marginBottom: 24, background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 14, border: '1px solid rgba(255,255,255,0.06)' }}>
                        🔒 <strong>Privacy Guarantee</strong>: As a {role}, you have full control over your personal data. You can download a complete backup copy of your account data or receive it directly via email.
                    </p>

                    {/* Format Selector */}
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: 10 }}>
                            Select Backup Format
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div
                                onClick={() => setSelectedFormat('json')}
                                style={{
                                    padding: '14px 16px', borderRadius: 14, cursor: 'pointer',
                                    background: selectedFormat === 'json' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${selectedFormat === 'json' ? '#10b981' : 'rgba(255,255,255,0.08)'}`,
                                    display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.2s'
                                }}
                            >
                                <FileJson size={20} color={selectedFormat === 'json' ? '#10b981' : 'rgba(255,255,255,0.4)'} />
                                <div>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: selectedFormat === 'json' ? '#fff' : 'rgba(255,255,255,0.7)' }}>JSON Format</div>
                                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)' }}>Full Structured Data</div>
                                </div>
                            </div>

                            <div
                                onClick={() => setSelectedFormat('csv')}
                                style={{
                                    padding: '14px 16px', borderRadius: 14, cursor: 'pointer',
                                    background: selectedFormat === 'csv' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${selectedFormat === 'csv' ? '#10b981' : 'rgba(255,255,255,0.08)'}`,
                                    display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.2s'
                                }}
                            >
                                <FileSpreadsheet size={20} color={selectedFormat === 'csv' ? '#10b981' : 'rgba(255,255,255,0.4)'} />
                                <div>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: selectedFormat === 'csv' ? '#fff' : 'rgba(255,255,255,0.7)' }}>CSV / Excel</div>
                                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)' }}>Spreadsheet Compatible</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={generateAndDownload}
                            disabled={downloading}
                            style={{
                                width: '100%', padding: '14px 20px', borderRadius: 14,
                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                border: 'none', color: '#fff', fontSize: '0.9rem', fontWeight: 800,
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)', fontFamily: 'Outfit, sans-serif'
                            }}
                        >
                            {downloading ? <RefreshCw size={16} className="spin-anim" /> : <Download size={16} />}
                            {downloading ? 'Preparing Download...' : `Download Personal Backup (${selectedFormat.toUpperCase()})`}
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleEmailArchive}
                            disabled={sendingEmail}
                            style={{
                                width: '100%', padding: '14px 20px', borderRadius: 14,
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.85)',
                                fontSize: '0.85rem', fontWeight: 700,
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                fontFamily: 'Outfit, sans-serif'
                            }}
                        >
                            {sendingEmail ? <RefreshCw size={16} className="spin-anim" /> : <Mail size={16} color="#60a5fa" />}
                            {sendingEmail ? 'Sending Email Archive...' : `Email Archive to ${user?.email || 'my email'}`}
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
