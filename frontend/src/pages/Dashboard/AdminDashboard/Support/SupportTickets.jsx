import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    LifeBuoy, Search, Filter, MessageSquare, Clock, CheckCircle,
    AlertCircle, ChevronRight, Send, User
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import { useSocket } from '../../../../context/SocketContext';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const PRIORITY_CFG = {
    high: { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
    medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
    low: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
};

const STATUS_CFG = {
    open: { color: '#dc2626', icon: <AlertCircle size={14} /> },
    pending: { color: '#f59e0b', icon: <Clock size={14} /> },
    closed: { color: '#10b981', icon: <CheckCircle size={14} /> },
};

export default function SupportTickets() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [replying, setReplying] = useState(false);

    useEffect(() => {
        fetchTickets();
    }, []);

    const { socket } = useSocket();
    useEffect(() => {
        if (!socket) return;
        socket.on('new_ticket', (t) => {
            const mapped = {
                id: t._id,
                displayId: `TKT-${t._id.substring(t._id.length - 4).toUpperCase()}`,
                subject: t.subject || "No Subject",
                user: t.name || t.email || "Unknown User",
                email: t.email,
                priority: t.priority || 'medium',
                status: t.status === "pending" ? "open" : (t.status === "resolved" ? "closed" : "pending"),
                time: new Date(t.createdAt).toLocaleString(),
                message: t.message || "",
                reply: t.reply,
                messages: 1
            };
            setTickets(prev => [mapped, ...prev]);
            toast.success(`New Ticket: ${t.subject}`, { icon: '🎫' });
        });
        return () => socket.off('new_ticket');
    }, [socket]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getContacts();
            if (res.data?.success) {
                setTickets(res.data.data.map(t => ({
                    id: t._id,
                    displayId: `TKT-${t._id.substring(t._id.length - 4).toUpperCase()}`,
                    subject: t.subject || "No Subject",
                    user: t.name || t.email || "Unknown User",
                    email: t.email,
                    priority: t.priority || 'medium',
                    status: t.status === "pending" ? "open" : (t.status === "resolved" ? "closed" : "pending"),
                    time: new Date(t.createdAt).toLocaleString(),
                    message: t.message || "",
                    reply: t.reply,
                    repliedAt: t.repliedAt ? new Date(t.repliedAt).toLocaleString() : null,
                    messages: t.reply ? 2 : 1
                })));
            }
        } catch (error) {
            toast.error("Failed to load support tickets");
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => tickets.filter(t => {
        const mStatus = statusFilter === 'all' || t.status === statusFilter;
        const mSearch = t.subject.toLowerCase().includes(search.toLowerCase()) || t.user.toLowerCase().includes(search.toLowerCase()) || t.displayId.toLowerCase().includes(search.toLowerCase());
        return mStatus && mSearch;
    }), [tickets, search, statusFilter]);

    const stats = {
        total: tickets.length,
        open: tickets.filter(t => t.status === 'open').length,
        pending: tickets.filter(t => t.status === 'pending').length,
    };

    const handleReply = async () => {
        if (!replyText.trim() || !selectedTicket) return;
        try {
            setReplying(true);
            const res = await adminAPI.replyTicket(selectedTicket.id, { replyMessage: replyText });
            if (res.data?.success) {
                toast.success(`Reply sent to ${selectedTicket.user}`);
                setTickets(prev => prev.map(t => t.id === selectedTicket.id ? { ...t, status: 'closed', reply: replyText, repliedAt: new Date().toLocaleString() } : t));
                setSelectedTicket(prev => ({ ...prev, status: 'closed', reply: replyText, repliedAt: new Date().toLocaleString() }));
                setReplyText('');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send reply");
        } finally {
            setReplying(false);
        }
    };

    const resolveTicket = () => {
        if (selectedTicket.reply) return;
        toast("Please write a reply to resolve this ticket natively.", { icon: "ℹ️" });
    };

    return (
        <DashboardLayout title="Support Tickets" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28, height: '100%' }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#ec4899', borderColor: 'rgba(236,72,153,0.3)', background: 'rgba(236,72,153,0.15)' }}><LifeBuoy size={14} /> Helpdesk</span>
                            <h1 className="ad-hero-title">Support Tickets</h1>
                            <p className="ad-hero-sub">Manage and resolve student and instructor inquiries in real-time.</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, [
                                        { header: 'Ticket ID', key: 'displayId' },
                                        { header: 'Subject', key: 'subject' },
                                        { header: 'User', key: 'user' },
                                        { header: 'Email', key: 'email' },
                                        { header: 'Priority', key: 'priority' },
                                        { header: 'Status', key: 'status' },
                                        { header: 'Submitted', key: 'time' },
                                    ], 'Support_Tickets')}
                                    onExportPDF={() => exportToPDF(filtered, [
                                        { header: 'Ticket ID', key: 'displayId' },
                                        { header: 'Subject', key: 'subject' },
                                        { header: 'User', key: 'user' },
                                        { header: 'Priority', key: 'priority' },
                                        { header: 'Status', key: 'status' },
                                        { header: 'Submitted', key: 'time' },
                                    ], 'Support_Tickets', 'Support Tickets Report')}
                                    onExportExcel={() => exportToExcel(filtered, [
                                        { header: 'Ticket ID', key: 'displayId' },
                                        { header: 'Subject', key: 'subject' },
                                        { header: 'User', key: 'user' },
                                        { header: 'Email', key: 'email' },
                                        { header: 'Priority', key: 'priority' },
                                        { header: 'Status', key: 'status' },
                                        { header: 'Submitted', key: 'time' },
                                    ], 'Support_Tickets')}
                                    onExportJSON={() => exportToJSON(filtered, [
                                        { header: 'Ticket ID', key: 'displayId' },
                                        { header: 'Subject', key: 'subject' },
                                        { header: 'User', key: 'user' },
                                        { header: 'Email', key: 'email' },
                                        { header: 'Priority', key: 'priority' },
                                        { header: 'Status', key: 'status' },
                                        { header: 'Submitted', key: 'time' },
                                    ], 'Support_Tickets')}
                                    onExportPrint={() => exportToPrint(filtered, [
                                        { header: 'Ticket ID', key: 'displayId' },
                                        { header: 'Subject', key: 'subject' },
                                        { header: 'User', key: 'user' },
                                        { header: 'Priority', key: 'priority' },
                                        { header: 'Status', key: 'status' },
                                        { header: 'Submitted', key: 'time' },
                                    ], 'Support Tickets Report')}
                                    disabled={!filtered.length}
                                    label="Export Tickets"
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="dash-btn-outline"
                                    onClick={fetchTickets}
                                    style={{ padding: '10px 18px', background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.82rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}
                                >
                                    <Clock size={14} /> Refresh
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 400 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Inquiry Analytics</div>
                                <MessageSquare size={16} color="#ec4899" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Open Tickets</div>
                                    <div style={{ fontSize: '1.4rem', color: '#dc2626', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : stats.open}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#dc2626' }}>
                                        <AlertCircle size={12} /> Priority
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Pending Response</div>
                                    <div style={{ fontSize: '1.4rem', color: '#f59e0b', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : stats.pending}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b' }}>
                                        <Clock size={12} /> Waiting
                                    </div>
                                </div>
                                
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', gridColumn: '1 / -1' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Total Inquiries</div>
                                            <div style={{ fontSize: '1.4rem', color: '#0563f3', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : stats.total}</div>
                                        </div>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <MessageSquare size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Main View */}
                <div style={{ display: 'grid', gridTemplateColumns: selectedTicket ? '1fr 1fr' : '1fr', gap: 24, flex: 1, minHeight: 500 }}>

                    {/* Tickets List */}
                    <motion.div layout className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', padding: '20px 0' }}>
                        <div style={{ padding: '0 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={14} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                                <ValidatedInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tickets..." className="dash-input" style={{ paddingLeft: 42, background: 'rgba(255,255,255,0.02)', height: 42 }}
                                    validationType="name" />
                            </div>
                            {/* Pill Filters */}
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {[
                                    { id: 'all', label: 'All', color: '#fff', count: stats.total },
                                    { id: 'open', label: 'Open', color: '#dc2626', count: stats.open },
                                    { id: 'pending', label: 'Pending', color: '#f59e0b', count: stats.pending },
                                    { id: 'closed', label: 'Closed', color: '#10b981', count: tickets.filter(t => t.status === 'closed').length },
                                ].map(f => (
                                    <motion.button key={f.id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                                        className="no-gradient"
                                        onClick={() => setStatusFilter(f.id)}
                                        style={{
                                            padding: '6px 12px', borderRadius: 10, fontSize: '0.75rem', fontWeight: 800,
                                            background: statusFilter === f.id ? `${f.color}18` : 'rgba(255,255,255,0.03)',
                                            border: `1.5px solid ${statusFilter === f.id ? f.color : 'rgba(255,255,255,0.07)'}`,
                                            color: statusFilter === f.id ? f.color : 'rgba(255,255,255,0.5)',
                                            cursor: 'pointer', transition: 'all 0.2s',
                                            display: 'flex', alignItems: 'center', gap: 6
                                        }}>
                                        {f.label}
                                        <span style={{ background: statusFilter === f.id ? f.color : 'rgba(255,255,255,0.1)', color: statusFilter === f.id ? '#fff' : 'rgba(255,255,255,0.5)', borderRadius: 20, padding: '1px 6px', fontSize: '0.65rem', fontWeight: 900 }}>
                                            {f.count}
                                        </span>
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            {loading ? (
                                <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>Loading tickets...</div>
                            ) : filtered.length === 0 ? (
                                <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>No tickets found matching filters.</div>
                            ) : filtered.map(t => {
                                const pCfg = PRIORITY_CFG[t.priority];
                                const sCfg = STATUS_CFG[t.status];
                                const isActive = selectedTicket?.id === t.id;
                                return (
                                    <div key={t.id} onClick={() => setSelectedTicket(t)}
                                        style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer', background: isActive ? 'rgba(255,255,255,0.04)' : 'transparent', transition: 'background 0.2s' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>{t.displayId}</span>
                                                <span style={{ padding: '2px 8px', borderRadius: 6, background: pCfg.bg, color: pCfg.color, fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>{t.priority}</span>
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{t.time}</span>
                                        </div>
                                        <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem', marginBottom: 6 }}>{t.subject}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{t.user}</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <span style={{ fontSize: '0.8rem', color: sCfg.color, display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>{sCfg.icon} {t.status}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* Chat Panel */}
                    <AnimatePresence>
                        {selectedTicket && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>

                                <div style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', marginBottom: 4 }}>{selectedTicket.subject}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: 6 }}><User size={12} /> {selectedTicket.user} ({selectedTicket.email}) • {selectedTicket.displayId}</div>
                                    </div>
                                    {selectedTicket.status !== 'closed' && (
                                        <button className="dash-btn-outline" style={{ color: '#10b981', borderColor: 'rgba(16,185,129,0.3)', padding: '6px 12px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }} onClick={resolveTicket}>
                                            <CheckCircle size={14} /> Mark Resolved
                                        </button>
                                    )}
                                </div>

                                <div style={{ flex: 1, padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    <div style={{ alignSelf: 'flex-start', maxWidth: '80%' }}>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>{selectedTicket.user} • {selectedTicket.time}</div>
                                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px 16px', borderRadius: '0 12px 12px 12px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.5 }}>
                                            {selectedTicket.message}
                                        </div>
                                    </div>
                                    {selectedTicket.reply && (
                                        <div style={{ alignSelf: 'flex-end', maxWidth: '80%' }}>
                                            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: 4, textAlign: 'right' }}>You Support Admin • {selectedTicket.repliedAt}</div>
                                            <div style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(236,72,153,0.3)', padding: '12px 16px', borderRadius: '12px 0 12px 12px', fontSize: '0.85rem', color: '#fff', lineHeight: 1.5 }}>
                                                {selectedTicket.reply}
                                            </div>
                                        </div>
                                    )}
                                    {selectedTicket.status === 'closed' && (
                                        <div style={{ margin: '20px auto', padding: '6px 12px', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.75rem', fontWeight: 800, borderRadius: 20 }}>Ticket Closed</div>
                                    )}
                                </div>

                                {/* Reply Box */}
                                {selectedTicket.status !== 'closed' && (
                                    <div style={{ padding: 20, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ position: 'relative' }}>
                                            <ValidatedInput
                                                value={replyText}
                                                onChange={e => setReplyText(e.target.value)}
                                                placeholder="Type your reply here..."
                                                className="dash-input"
                                                style={{ minHeight: 80, paddingRight: 50, resize: 'none' }}
                                                disabled={replying}
                                                validationType="bio"
                                            />
                                            <button className="dash-btn-primary" onClick={handleReply} disabled={replying || !replyText.trim()} style={{ position: 'absolute', right: 10, bottom: 10, width: 34, height: 34, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                                                {replying ? <CheckCircle size={14} className="spin" /> : <Send size={14} />}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
