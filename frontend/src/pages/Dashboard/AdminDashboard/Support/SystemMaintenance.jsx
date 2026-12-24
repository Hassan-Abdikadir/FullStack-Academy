import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    Wrench, Database, Trash2, RefreshCw, Power, 
    ShieldCheck, HardDrive, Download, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function SystemMaintenance() {
    const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
    const [isPurging, setIsPurging] = useState(false);

    const toggleMaintenanceMode = () => {
        setIsMaintenanceMode(!isMaintenanceMode);
        toast.success(!isMaintenanceMode ? 'Platform set to Maintenance Mode 🚨' : 'Maintenance Mode Disabled (Platform Live) ✅');
    };

    const handlePurgeCache = () => {
        setIsPurging(true);
        setTimeout(() => {
            setIsPurging(false);
            toast.success('Redis Cache & Temp Static Files Purged Successfully! ⚡');
        }, 1200);
    };

    return (
        <DashboardLayout title="System Maintenance & Database Utilities">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(239,68,68,0.18) 0%, rgba(245,158,11,0.12) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(239,68,68,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171' }}>
                                <Wrench size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#fca5a5', textTransform: 'uppercase', letterSpacing: '2px' }}>DevOps Maintenance &amp; Database Ops</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            System Maintenance &amp; Cache
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Execute database re-indexing, flush application caches, manage static media cleanup, and toggle system-wide maintenance mode.
                        </p>
                    </div>

                    <button 
                        onClick={toggleMaintenanceMode}
                        className="dash-btn-primary"
                        style={{
                            padding: '14px 24px',
                            background: isMaintenanceMode ? 'linear-gradient(135deg, #10b981, #0563f3)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                            border: 'none'
                        }}
                    >
                        <Power size={18} /> {isMaintenanceMode ? 'Disable Maintenance' : 'Enable Maintenance'}
                    </button>
                </motion.div>

                {/* ══ MAINTENANCE ACTIONS GRID ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    
                    <div className="dashboard-card-premium">
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Trash2 size={20} color="#f59e0b" /> Cache &amp; Storage Utilities
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 20 }}>
                            Purge outdated Redis key-value caches and remove orphaned video/thumbnail uploads from system storage.
                        </p>
                        <button onClick={handlePurgeCache} disabled={isPurging} className="dash-btn-primary" style={{ padding: '12px 20px' }}>
                            <RefreshCw size={16} className={isPurging ? 'animate-spin' : ''} /> Flush Application Cache
                        </button>
                    </div>

                    <div className="dashboard-card-premium">
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Database size={20} color="#60a5fa" /> Database Indexing &amp; Diagnostics
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 20 }}>
                            Run database table VACUUM and rebuild full-text search indexes for optimal query speed.
                        </p>
                        <button onClick={() => toast.success('Database indexes re-built! ⚡')} className="dash-btn-outline" style={{ padding: '12px 20px' }}>
                            <HardDrive size={16} /> Rebuild Database Indexes
                        </button>
                    </div>

                </div>
            </motion.div>
        </DashboardLayout>
    );
}
