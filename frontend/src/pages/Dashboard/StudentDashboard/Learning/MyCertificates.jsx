import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { certificatesAPI } from '../../../../services/api';
import { Award, Download, Share2, Search, Calendar, CheckCircle, Shield, Sparkles, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const SkeletonCertCard = () => (
    <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 24, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.04)', height: 300, position: 'relative' }}>
        <div className="skeleton-wave" style={{ position: 'absolute', inset: 0 }} />
        <div style={{ height: 180, background: 'rgba(255,255,255,0.04)', zIndex: 1, position: 'relative' }} />
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 12, zIndex: 1, position: 'relative' }}>
            <div style={{ height: 12, width: '60%', background: 'rgba(255,255,255,0.04)', borderRadius: 4 }} />
            <div style={{ height: 40, background: 'rgba(255,255,255,0.04)', borderRadius: 12 }} />
        </div>
    </div>
);

const CertCard = ({ cert, index, onDownload, downloading }) => {
    const course = cert.courseId || {};
    const date = cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';
    const isDownloading = downloading === cert._id;
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: index * 0.08, type: 'spring', stiffness: 260, damping: 22 }}
            whileHover={{ y: -12, scale: 1.03 }}
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            style={{
                background: 'linear-gradient(170deg, rgba(245,158,11,0.08) 0%, rgba(139,92,246,0.06) 50%, rgba(5,99,243,0.04) 100%)',
                border: `1px solid ${hovered ? 'rgba(245,158,11,0.45)' : 'rgba(245,158,11,0.15)'}`,
                borderRadius: 28, overflow: 'hidden', cursor: 'default', position: 'relative',
                boxShadow: hovered ? '0 28px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(245,158,11,0.2), 0 0 40px rgba(245,158,11,0.12)' : '0 8px 24px rgba(0,0,0,0.2)',
                transition: 'all 0.4s cubic-bezier(0.22, 1, 0.36, 1)'
            }}>

            {/* Holographic shimmer */}
            <motion.div
                animate={{ x: hovered ? ['-100%', '200%'] : '-100%' }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
                style={{ position: 'absolute', inset: 0, background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%)', zIndex: 10, pointerEvents: 'none' }}/>

            {/* Certificate Visual Area */}
            <div style={{ position: 'relative', padding: '36px 28px 28px', background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(139,92,246,0.1) 60%, rgba(5,99,243,0.08) 100%)', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                {/* Corner ornaments */}
                <div style={{ position: 'absolute', top: 10, left: 12, width: 20, height: 20, borderTop: '2px solid rgba(245,158,11,0.4)', borderLeft: '2px solid rgba(245,158,11,0.4)', borderRadius: '3px 0 0 0' }}/>
                <div style={{ position: 'absolute', top: 10, right: 12, width: 20, height: 20, borderTop: '2px solid rgba(245,158,11,0.4)', borderRight: '2px solid rgba(245,158,11,0.4)', borderRadius: '0 3px 0 0' }}/>
                <div style={{ position: 'absolute', bottom: 10, left: 12, width: 20, height: 20, borderBottom: '2px solid rgba(245,158,11,0.4)', borderLeft: '2px solid rgba(245,158,11,0.4)', borderRadius: '0 0 0 3px' }}/>
                <div style={{ position: 'absolute', bottom: 10, right: 12, width: 20, height: 20, borderBottom: '2px solid rgba(245,158,11,0.4)', borderRight: '2px solid rgba(245,158,11,0.4)', borderRadius: '0 0 3px 0' }}/>

                <motion.div
                    animate={{ scale: hovered ? [1, 1.1, 1] : 1 }}
                    transition={{ duration: 0.6 }}
                    style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b, #d97706, #b45309)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', boxShadow: '0 12px 32px rgba(245,158,11,0.5), inset 0 2px 6px rgba(255,255,255,0.3)', border: '3px solid rgba(255,255,255,0.15)', position: 'relative' }}>
                    <Award size={36} style={{ color: '#fff', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' }}/>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                        style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '1px dashed rgba(245,158,11,0.3)' }}/>
                </motion.div>

                <div style={{ fontSize: '0.6rem', fontWeight: 900, color: '#fcd34d', textTransform: 'uppercase', letterSpacing: '3px', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Sparkles size={10}/> Certificate of Completion <Sparkles size={10}/>
                </div>
                <h3 style={{ fontWeight: 900, color: '#fff', fontSize: '1.1rem', margin: 0, lineHeight: 1.35, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                    {course.title || 'Course Certificate'}
                </h3>
            </div>

            {/* Meta & Actions */}
            <div style={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>
                        <Calendar size={13}/> {date}
                    </div>
                    <motion.div whileHover={{ scale: 1.05 }}
                        style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#10b981', fontWeight: 800, fontSize: '0.7rem', background: 'rgba(16,185,129,0.12)', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(16,185,129,0.25)', boxShadow: '0 0 12px rgba(16,185,129,0.15)' }}>
                        <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }}
                            style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }}/>
                        <Shield size={10}/> Verified
                    </motion.div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                    <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                        className="dash-btn-primary" disabled={isDownloading} onClick={() => onDownload(cert._id)}
                        style={{ flex: 1, padding: '12px 16px', fontSize: '0.85rem', fontWeight: 800, opacity: isDownloading ? 0.7 : 1, background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 8px 20px rgba(245,158,11,0.3)' }}>
                        {isDownloading ? <div className="premium-spinner" style={{ width: 14, height: 14, borderWidth: 2 }}/> : <Download size={15}/>}
                        {isDownloading ? 'Downloading...' : 'Download PDF'}
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1, background: 'rgba(5,99,243,0.1)' }} whileTap={{ scale: 0.9 }}
                        className="dash-btn-outline" title="Copy shareable link"
                        onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/certificates/${cert._id}`); toast.success('Public link copied!', { icon: '🔗' }); }}
                        style={{ padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48 }}>
                        <Share2 size={15}/>
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1, background: 'rgba(139,92,246,0.1)' }} whileTap={{ scale: 0.9 }}
                        className="dash-btn-outline" title="View certificate"
                        onClick={() => window.open(`/certificates/verify/${cert._id}`, '_blank')}
                        style={{ padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48 }}>
                        <ExternalLink size={15}/>
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1, background: 'rgba(10,102,194,0.15)' }} whileTap={{ scale: 0.9 }}
                        className="dash-btn-outline" title="Add to LinkedIn"
                        onClick={() => window.open(`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(course.title)}&issueYear=${new Date(cert.issuedAt).getFullYear()}&issueMonth=${new Date(cert.issuedAt).getMonth() + 1}&certUrl=${window.location.origin}/certificates/verify/${cert._id}`, '_blank')}
                        style={{ padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, borderColor: 'rgba(10,102,194,0.3)', color: '#0a66c2' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
};

export default function MyCertificates() {
    const [certs, setCerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [downloading, setDownloading] = useState(null);
    const [sortBy, setSortBy] = useState('newest');

    useEffect(() => {
        certificatesAPI.getMy().then(res => {
            setCerts(res.data?.data || res.data || []);
        }).catch(() => {}).finally(() => setLoading(false));
    }, []);

    const handleDownload = async (id) => {
        setDownloading(id);
        try {
            const res = await certificatesAPI.download(id);
            const url = URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url; a.download = `certificate-${id}.pdf`;
            a.click(); URL.revokeObjectURL(url);
            toast.success('Certificate downloaded!', { icon: '🏆' });
        } catch {
            toast.error('Failed to download certificate.');
        } finally { setDownloading(null); }
    };

    const filtered = certs.filter(c => !search || (c.courseId?.title || '').toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.issuedAt) - new Date(a.issuedAt);
            if (sortBy === 'oldest') return new Date(a.issuedAt) - new Date(b.issuedAt);
            if (sortBy === 'az') return (a.courseId?.title || '').localeCompare(b.courseId?.title || '');
            return 0;
        });
    const exportColumns = [
        { header: 'Certificate ID', key: '_id' },
        { header: 'Course Name', key: c => c.courseId?.title || 'Unknown Course' },
        { header: 'Date Issued', key: c => c.issuedAt ? new Date(c.issuedAt).toLocaleDateString() : 'N/A' },
        { header: 'Status', key: () => 'Verified' }
    ];

    return (
        <DashboardLayout title="My Certificates">
            <style>{`
                .skeleton-wave { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
                @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
            `}</style>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* Hero Banner */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{ borderRadius: 28, padding: '28px 32px', background: 'linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(139,92,246,0.08) 50%, rgba(5,99,243,0.06) 100%)', border: '1px solid rgba(245,158,11,0.15)', position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)' }}>
                    <motion.div animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }} transition={{ duration: 5, repeat: Infinity }}
                        style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, background: 'radial-gradient(circle, rgba(245,158,11,0.2) 0%, transparent 70%)', pointerEvents: 'none' }}/>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fcd34d', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2.5px', marginBottom: 14 }}>
                            <Award size={14} fill="currentColor"/> Credential Vault
                        </div>
                        <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 12px', letterSpacing: '-1px' }}>My Certificates</h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', margin: 0, lineHeight: 1.6, maxWidth: 480 }}>
                            You have earned <strong style={{ color: '#f59e0b' }}>{certs.length}</strong> verified {certs.length === 1 ? 'certificate' : 'certificates'}.
                            Each credential is secured and shareable worldwide.
                        </p>
                    </div>

                    <div className="sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ display: 'flex', gap: 16, alignItems: 'center', flexShrink: 0, position: 'relative', zIndex: 1, padding: '16px', background: 'rgba(2,6,23,0.4)', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                        <div style={{ position: 'relative', flex: 1, minWidth: 280 }}>
                            <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', pointerEvents: 'none' }}/>
                            <ValidatedInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Search certificates..."
                                validationType="name"
                                style={{ width: '100%', padding: '14px 16px 14px 44px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, color: '#fff', fontSize: '0.9rem', outline: 'none', backdropFilter: 'blur(10px)' }}
                                onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.5)'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}/>
                        </div>
                        <div style={{ position: 'relative', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '0 12px', display: 'flex', alignItems: 'center', backdropFilter: 'blur(10px)' }}>
                            <select 
                                value={sortBy} 
                                onChange={e => setSortBy(e.target.value)}
                                style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '0.85rem', fontWeight: 600, outline: 'none', cursor: 'pointer', appearance: 'none', padding: '14px 24px 14px 4px' }}
                            >
                                <option value="newest" style={{ background: '#0f172a' }}>Newest First</option>
                                <option value="oldest" style={{ background: '#0f172a' }}>Oldest First</option>
                                <option value="az" style={{ background: '#0f172a' }}>Course: A-Z</option>
                            </select>
                            <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'rgba(255,255,255,0.4)' }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </div>
                        </div>
                        <ExportMenu
                            onExportCSV={() => exportToCSV(filtered, exportColumns, 'My_Certificates')}
                            onExportPDF={() => exportToPDF(filtered, exportColumns, 'My_Certificates', 'Student Certificates Report', {
                                stats: { enrolled: certs.length, avgScore: 100, completed: certs.length },
                                stats2: { highest: 100, totalXP: certs.length * 500, streak: 0 },
                                skillRings: [
                                    { label: 'Certificates', pct: Math.min((certs.length / 5) * 100, 100), value: String(certs.length) },
                                    { label: 'Verification', pct: 100, value: '100%' },
                                ],
                                certificates: certs,
                            })}
                            onExportExcel={() => exportToExcel(filtered, exportColumns, 'My_Certificates')}
                            onExportJSON={() => exportToJSON(filtered, exportColumns, 'My_Certificates')}
                            onExportPrint={() => exportToPrint(filtered, exportColumns, 'Student Certificates Report')}
                            disabled={!filtered.length}
                        />
                    </div>
                </motion.div>

                {/* Content */}
                {!loading && certs.length > 0 && (
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '28px' }}>
                        {[
                            { icon: <Award size={24}/>, label: 'Total Earned', sublabel: 'Completed credentials', value: certs.length, color: '#f59e0b', delay: 0.1 },
                            { icon: <Shield size={24}/>, label: 'Verified', sublabel: 'Officially authenticated', value: certs.length, color: '#10b981', delay: 0.18 },
                            { icon: <CheckCircle size={24}/>, label: 'Shareable', sublabel: 'LinkedIn ready', value: certs.length, color: '#3b82f6', delay: 0.26 },
                            { icon: <Calendar size={24}/>, label: 'This Year', sublabel: 'Recent achievements', value: certs.filter(c => new Date(c.issuedAt).getFullYear() === new Date().getFullYear()).length, color: '#8b5cf6', delay: 0.34 },
                        ].map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 24, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: s.delay, type: 'spring', stiffness: 240, damping: 22 }}
                                whileHover={{ y: -6, scale: 1.03 }}
                                style={{
                                    padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 160,
                                    background: `linear-gradient(145deg, ${s.color}12 0%, rgba(2,6,23,0.55) 100%)`,
                                    border: `1px solid ${s.color}28`,
                                    boxShadow: `0 12px 40px ${s.color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                                    backdropFilter: 'blur(14px)',
                                    position: 'relative', overflow: 'hidden',
                                    cursor: 'default', transition: 'all 0.25s ease'
                                }}
                            >
                                <motion.div
                                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                    style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${s.color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
                                />
                                <div style={{ color: s.color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>
                                    {s.icon}
                                </div>
                                <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${s.color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                                    {s.value}
                                </div>
                                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{s.label}</div>
                                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{s.sublabel}</div>
                            </motion.div>
                        ))}
                    </div>
                )}
                
                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 28 }}>
                        {[...Array(4)].map((_, i) => <SkeletonCertCard key={i}/>)}
                    </div>
                ) : filtered.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="dashboard-card-premium"
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '100px 20px', background: 'rgba(255,255,255,0.01)', border: '2px dashed rgba(245,158,11,0.1)' }}>
                        <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 3.5, repeat: Infinity }}
                            style={{ width: 88, height: 88, borderRadius: 28, background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(245,158,11,0.04))', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28, border: '1px solid rgba(245,158,11,0.2)', boxShadow: '0 0 40px rgba(245,158,11,0.1)' }}>
                            <Award size={44}/>
                        </motion.div>
                        <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.5px' }}>
                            {search ? 'No certificates match' : 'No Certificates Yet'}
                        </h3>
                        <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.45)', maxWidth: 400, margin: '0 0 32px', lineHeight: 1.7 }}>
                            {search ? 'Try different keywords to find your certificate.' : 'Complete a course to earn your first internationally recognized certificate!'}
                        </p>
                        {!search && (
                            <motion.a href="/dashboard/student/my-courses" style={{ textDecoration: 'none' }}>
                                <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                                    className="dash-btn-primary" style={{ padding: '16px 40px', fontSize: '1rem', fontWeight: 800, background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 12px 30px rgba(245,158,11,0.35)' }}>
                                    <Award size={18}/> Go to My Courses
                                </motion.button>
                            </motion.a>
                        )}
                    </motion.div>
                ) : (
                    <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 28 }}>
                        <AnimatePresence>
                            {filtered.map((cert, i) => (
                                <CertCard key={cert._id} cert={cert} index={i} onDownload={handleDownload} downloading={downloading}/>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
