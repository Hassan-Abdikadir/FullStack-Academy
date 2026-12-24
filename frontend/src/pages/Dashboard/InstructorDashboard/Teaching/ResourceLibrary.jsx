import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { instructorAPI } from '../../../../services/api';
import { 
    FolderOpen, FileText, Download, Plus, Trash2, 
    Code, Archive, FileSpreadsheet, Sparkles, Search, HardDrive
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResourceLibrary() {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchResources = async () => {
        try {
            setLoading(true);
            const res = await instructorAPI.getResources();
            const data = res.data?.data || res.data || [];
            setResources(data);
        } catch (err) {
            toast.error('Failed to load resources');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, []);

    const handleUploadMock = async () => {
        try {
            const payload = {
                name: `Supplemental_Guide_v${resources.length + 1}.pdf`,
                course: 'Full-Stack MERN Architecture',
                size: '3.2 MB',
                type: 'PDF'
            };
            const res = await instructorAPI.createResource(payload);
            const created = res.data?.data || res.data;
            setResources([created, ...resources]);
            toast.success('Resource file uploaded! 📁');
        } catch (err) {
            toast.error('Failed to upload resource');
        }
    };

    const deleteResource = async (id) => {
        try {
            await instructorAPI.deleteResource(id);
            setResources(prev => prev.filter(r => r._id !== id));
            toast.success('Resource deleted');
        } catch (err) {
            toast.error('Failed to delete resource');
        }
    };

    return (
        <DashboardLayout title="Resource Library">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(139,92,246,0.1) 50%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(5,99,243,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(5,99,243,0.15)', border: '1px solid rgba(5,99,243,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0563f3' }}>
                                <FolderOpen size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '2px' }}>Course Assets</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Resource &amp; Attachment Library
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Upload and manage downloadable assets, code repositories, cheat sheets, and PDFs for your students. Saved in MongoDB!
                        </p>
                    </div>

                    <button onClick={handleUploadMock} className="dash-btn-primary" style={{ padding: '14px 24px' }}>
                        <Plus size={18} /> Upload Resource
                    </button>
                </motion.div>

                {/* ══ RESOURCES TABLE ══ */}
                <div className="dashboard-card-premium">
                    {loading ? (
                        <div className="premium-spinner-container">
                            <div className="premium-spinner" />
                            <p className="premium-spinner-text">Loading resource library…</p>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                        <th style={{ padding: '14px 16px', fontWeight: 700 }}>Resource Name</th>
                                        <th style={{ padding: '14px 16px', fontWeight: 700 }}>Course</th>
                                        <th style={{ padding: '14px 16px', fontWeight: 700 }}>Size</th>
                                        <th style={{ padding: '14px 16px', fontWeight: 700 }}>Downloads</th>
                                        <th style={{ padding: '14px 16px', fontWeight: 700 }}>Uploaded</th>
                                        <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {resources.map(r => {
                                        const dateStr = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Today';
                                        return (
                                            <tr key={r._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                                <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <FileText size={18} color="#60a5fa" />
                                                    {r.name}
                                                </td>
                                                <td style={{ padding: '16px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)' }}>{r.course}</td>
                                                <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{r.size}</td>
                                                <td style={{ padding: '16px', fontSize: '0.85rem', fontWeight: 800, color: '#10b981' }}>{r.downloadsCount}</td>
                                                <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{dateStr}</td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <button onClick={() => deleteResource(r._id)} className="dash-btn-danger" style={{ padding: '6px 12px' }}>
                                                        <Trash2 size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
