import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    Activity, Cpu, HardDrive, Database, Wifi, ShieldAlert, 
    RefreshCw, CheckCircle2, AlertTriangle, Zap, Server, Clock, Terminal, Globe
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';

export default function ServerHealth() {
    const [metrics, setMetrics] = useState({
        cpuUsage: '16%',
        cpuLoadText: 'Normal Load',
        memoryUsage: '3.8 GB / 16.0 GB',
        ramPercent: '24%',
        memorySubtitle: '24% Allocated',
        dbLatency: '4 ms',
        dbStatusText: 'MongoDB Operational (4ms latency)',
        activeSockets: 1,
        socketSubtitle: '1 Active Real-time Connection',
        uptime: '1.2 hrs',
        platform: 'win32',
        arch: 'x64',
        nodeVersion: 'v20.x',
        serverStatus: 'Healthy (All Services Online)'
    });

    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    const fetchTelemetry = useCallback(async (isManual = false) => {
        try {
            if (isManual) setLoading(true);
            const res = await adminAPI.getTelemetry();
            if (res.data?.success && res.data?.data) {
                setMetrics(res.data.data);
                setLastUpdated(new Date());
                if (isManual) {
                    toast.success('Live server telemetry updated!');
                }
            }
        } catch (error) {
            console.error('Failed to fetch server health telemetry:', error);
            if (isManual) {
                toast.error('Failed to refresh telemetry metrics.');
            }
        } finally {
            if (isManual) setLoading(false);
        }
    }, []);

    // Initial fetch & 4-second live interval polling
    useEffect(() => {
        fetchTelemetry();
        const interval = setInterval(() => {
            fetchTelemetry(false);
        }, 4000);
        return () => clearInterval(interval);
    }, [fetchTelemetry]);

    const getCpuColor = (cpuStr) => {
        const val = parseInt(cpuStr) || 0;
        if (val > 80) return '#f43f5e';
        if (val > 50) return '#f59e0b';
        return '#10b981';
    };

    return (
        <DashboardLayout title="System & Server Telemetry">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(5,99,243,0.12) 50%, rgba(245,158,11,0.1) 100%)',
                        border: '1px solid rgba(16,185,129,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                <Server size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#34d399', textTransform: 'uppercase', letterSpacing: '2px' }}>Real-time Infrastructure Telemetry</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Server Telemetry &amp; System Health
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 540, lineHeight: 1.6 }}>
                            Live monitoring for MongoDB response latency, CPU consumption, RAM allocation, and active WebSocket connections.
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                        <button 
                            onClick={() => fetchTelemetry(true)} 
                            disabled={loading}
                            className="dash-btn-primary" 
                            style={{ 
                                padding: '14px 24px', 
                                background: 'linear-gradient(135deg, #10b981, #0563f3)', 
                                border: 'none',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10
                            }}
                        >
                            <RefreshCw size={18} className={loading ? 'spin-icon' : ''} /> 
                            {loading ? 'Updating...' : 'Refresh Metrics'}
                        </button>
                        <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 5 }}>
                            <Clock size={12} /> Auto-updating every 4s (Last: {lastUpdated.toLocaleTimeString()})
                        </span>
                    </div>
                </motion.div>

                {/* ══ METRICS CARDS ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
                    
                    {/* CPU LOAD CARD */}
                    <div className="dashboard-card-premium">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', fontWeight: 700 }}>CPU Load</span>
                            <Cpu size={20} color="#60a5fa" />
                        </div>
                        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff' }}>{metrics.cpuUsage}</div>
                        <div style={{ fontSize: '0.75rem', color: getCpuColor(metrics.cpuUsage), marginTop: 6, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: getCpuColor(metrics.cpuUsage), boxShadow: `0 0 8px ${getCpuColor(metrics.cpuUsage)}` }} />
                            {metrics.cpuLoadText}
                        </div>
                    </div>

                    {/* RAM MEMORY CARD */}
                    <div className="dashboard-card-premium">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', fontWeight: 700 }}>RAM Memory</span>
                            <HardDrive size={20} color="#a78bfa" />
                        </div>
                        <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#fff' }}>{metrics.memoryUsage}</div>
                        <div style={{ fontSize: '0.75rem', color: '#a78bfa', marginTop: 6, fontWeight: 700 }}>
                            {metrics.memorySubtitle || `${metrics.ramPercent} Allocated`}
                        </div>
                    </div>

                    {/* DB LATENCY CARD */}
                    <div className="dashboard-card-premium">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', fontWeight: 700 }}>MongoDB Latency</span>
                            <Database size={20} color="#10b981" />
                        </div>
                        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff' }}>{metrics.dbLatency}</div>
                        <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: 6, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                            {metrics.dbStatusText}
                        </div>
                    </div>

                    {/* LIVE WEBSOCKETS CARD */}
                    <div className="dashboard-card-premium">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', fontWeight: 700 }}>Live WebSockets</span>
                            <Wifi size={20} color="#f59e0b" />
                        </div>
                        <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff' }}>{metrics.activeSockets}</div>
                        <div style={{ fontSize: '0.75rem', color: '#60a5fa', marginTop: 6, fontWeight: 700 }}>
                            {metrics.socketSubtitle || 'Active Real-time Connections'}
                        </div>
                    </div>
                </div>

                {/* ══ CLUSTER STATUS & NODES ══ */}
                <div className="dashboard-card-premium">
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CheckCircle2 size={22} color="#10b981" /> System Services &amp; Cluster Health
                    </h2>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {/* API GATEWAY NODE */}
                        <div style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Globe size={18} color="#60a5fa" />
                                <div>
                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>Node Primary API Gateway</div>
                                    <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Uptime: {metrics.uptime} · Express 5.x Server</div>
                                </div>
                            </div>
                            <span style={{ padding: '5px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.5px' }}>OPERATIONAL</span>
                        </div>

                        {/* MONGODB DATABASE NODE */}
                        <div style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Database size={18} color="#10b981" />
                                <div>
                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>MongoDB Replica Set Database</div>
                                    <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Ping Latency: {metrics.dbLatency} · Primary Connection Active</div>
                                </div>
                            </div>
                            <span style={{ padding: '5px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.5px' }}>OPERATIONAL</span>
                        </div>

                        {/* SOCKET.IO WEBSOCKET ENGINE */}
                        <div style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Wifi size={18} color="#f59e0b" />
                                <div>
                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>Socket.io Realtime Broadcast Service</div>
                                    <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Active Clients: {metrics.activeSockets} Connected Socket(s)</div>
                                </div>
                            </div>
                            <span style={{ padding: '5px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.5px' }}>OPERATIONAL</span>
                        </div>

                        {/* RUNTIME ENVIRONMENT NODE */}
                        <div style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Terminal size={18} color="#a78bfa" />
                                <div>
                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem' }}>System Runtime Environment</div>
                                    <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>Node.js {metrics.nodeVersion} on {metrics.platform} ({metrics.arch})</div>
                                </div>
                            </div>
                            <span style={{ padding: '5px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.5px' }}>OPERATIONAL</span>
                        </div>

                    </div>
                </div>

                <style>{`
                    .spin-icon {
                        animation: spin 1s linear infinite;
                    }
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}</style>

            </motion.div>
        </DashboardLayout>
    );
}
