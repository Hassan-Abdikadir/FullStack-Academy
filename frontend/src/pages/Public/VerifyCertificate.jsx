import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Award, Calendar, User, BookOpen, ExternalLink, Download } from 'lucide-react';
import axios from 'axios';
import Navbar from '../../layouts/Navbar';
import Footer from '../../layouts/Footer';

export default function VerifyCertificate({ user, onLogout }) {
    const { id } = useParams();
    const [certificate, setCertificate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const fetchCertificate = async () => {
            try {
                // Adjust the URL based on your backend configuration
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                const response = await axios.get(`${API_URL}/certificates/verify/${id}`);
                setCertificate(response.data.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Certificate not found or invalid.');
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchCertificate();
    }, [id]);

    const handleDownload = async () => {
        if (!certificate) return;
        setDownloading(true);
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            // We can reuse the download endpoint. We might need to ensure the download endpoint is also public or authenticated?
            // Actually, wait, the download endpoint in backend is protected. We might need a public download endpoint or just let users know they need to log in to download their own.
            // Let's create a public download endpoint as well in the backend, or just not have download here.
            // For now, let's keep it simple. If it's a public verify page, we can let them download it.
            const response = await axios.get(`${API_URL}/certificates/${id}/download`, {
                responseType: 'blob', // Important
                // Add Authorization header if needed, but we should make a public download route for verify
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Certificate-${id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Download failed', err);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div className="min-h-screen" style={{ background: '#0f172a', display: 'flex', flexDirection: 'column' }}>
            <Navbar user={user} onLogout={onLogout} />
            
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', position: 'relative' }}>
                {/* Background Details */}
                <div style={{ position: 'absolute', top: '20%', left: '10%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(5,99,243,0.15) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: 0 }} />
                <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />
                
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ 
                        background: 'rgba(255,255,255,0.02)', 
                        border: '1px solid rgba(255,255,255,0.05)', 
                        borderRadius: 24, 
                        padding: 40, 
                        maxWidth: 600, 
                        width: '100%',
                        position: 'relative',
                        zIndex: 1,
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                            <div style={{ 
                                width: 80, height: 80, 
                                borderRadius: '50%', 
                                background: loading ? 'rgba(255,255,255,0.05)' : error ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', 
                                border: `2px solid ${loading ? 'rgba(255,255,255,0.1)' : error ? '#ef4444' : '#10b981'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: loading ? '#94a3b8' : error ? '#ef4444' : '#10b981',
                                boxShadow: !loading && !error ? '0 0 30px rgba(16,185,129,0.2)' : 'none'
                            }}>
                                {loading ? <span className="premium-spinner" style={{ width: 30, height: 30 }} /> : 
                                 error ? <XCircle size={40} /> : <CheckCircle size={40} />}
                            </div>
                        </div>
                        
                        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: 8 }}>
                            {loading ? 'Verifying...' : error ? 'Verification Failed' : 'Certificate Valid'}
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>
                            {loading ? 'Please wait while we check our secure database.' : 
                             error ? error : 'This is a genuine FullStack Academy certificate.'}
                        </p>
                    </div>

                    {!loading && certificate && (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                            <div style={{ 
                                background: 'rgba(0,0,0,0.3)', 
                                borderRadius: 16, 
                                padding: 24,
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}>
                                <div style={{ display: 'grid', gap: 20 }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><User size={14} /> Recipient Name</div>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>{certificate.studentId?.fullName}</div>
                                    </div>
                                    
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><BookOpen size={14} /> Course Completed</div>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#f59e0b' }}>{certificate.courseId?.title}</div>
                                        {certificate.courseId?.department && <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{certificate.courseId.department} Department</div>}
                                    </div>
                                    
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} /> Issue Date</div>
                                            <div style={{ fontSize: '1rem', fontWeight: 500, color: '#fff' }}>
                                                {new Date(certificate.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                            </div>
                                        </div>
                                        
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Award size={14} /> Certificate ID</div>
                                            <div style={{ fontSize: '1rem', fontWeight: 500, color: '#fff', fontFamily: 'monospace' }}>
                                                {certificate._id.toString().toUpperCase()}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                                <Link to="/" style={{ flex: 1, textDecoration: 'none' }}>
                                    <button className="dash-btn-outline" style={{ width: '100%', padding: '14px', display: 'flex', justifyContent: 'center', gap: 8, fontSize: '1rem' }}>
                                        <ExternalLink size={18} /> Visit Academy
                                    </button>
                                </Link>
                                {/* Only show download if user is logged in, or if we make a public download route */}
                                {user && (
                                    <button onClick={handleDownload} disabled={downloading} className="dash-btn-primary" style={{ flex: 1, padding: '14px', display: 'flex', justifyContent: 'center', gap: 8, fontSize: '1rem', background: 'linear-gradient(135deg, #0563f3, #8b5cf6)' }}>
                                        {downloading ? <span className="premium-spinner" style={{ width: 18, height: 18 }} /> : <Download size={18} />} 
                                        {downloading ? 'Downloading...' : 'Download PDF'}
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {!loading && error && (
                        <div style={{ textAlign: 'center', marginTop: 24 }}>
                            <Link to="/contact" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: 600 }}>
                                Contact Support for Help
                            </Link>
                        </div>
                    )}
                </motion.div>
            </div>
            
            <Footer />
        </div>
    );
}
