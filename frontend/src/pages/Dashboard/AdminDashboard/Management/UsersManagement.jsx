import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    Users, Search, MoreVertical, Edit2, Shield, Ban,
    ShieldAlert, CheckCircle, Mail, Download, Filter, UserCheck, UserX, Trash2, Loader2, X, Settings, RefreshCw, RotateCcw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const AVATAR_COLORS = ['#0563f3', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#dc2626'];

const ROLE_CFG = {
    admin: { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
    instructor: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
    student: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
};

export default function UsersManagement({ title = "Users Management", roleFilter = "all" }) {
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [actionMenu, setActionMenu] = useState(null);
    const [viewUser, setViewUser] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    // Filters
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedRoleFilter, setSelectedRoleFilter] = useState(roleFilter);

    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (selectedRoleFilter !== 'all' && roleFilter === 'all') count++;
        if (statusFilter !== 'all') count++;
        return count;
    }, [selectedRoleFilter, roleFilter, statusFilter]);

    const resetAllUserFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setSelectedRoleFilter(roleFilter);
    };

    useEffect(() => {
        setSelectedRoleFilter(roleFilter);
    }, [roleFilter]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getUsers();
            if (res.data?.success) {
                setUsersList(res.data.data);
            }
        } catch (error) {
            console.error("fetchUsers error:", error.response || error);
            toast.error(error.response?.data?.message || error.message || "Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = useMemo(() => {
        const safeList = usersList || [];
        return safeList.filter(u => {
            const matchesPropRole = roleFilter === 'all' || u.role === roleFilter;
            const matchesSelectedRole = selectedRoleFilter === 'all' || u.role === selectedRoleFilter;
            const matchesSearch = u.fullName?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
            const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? u.isActive !== false : u.isActive === false);
            return matchesPropRole && matchesSelectedRole && matchesSearch && matchesStatus;
        });
    }, [usersList, search, roleFilter, selectedRoleFilter, statusFilter]);

    const stats = useMemo(() => {
        const safeList = usersList || [];
        return {
            total: safeList.length,
            active: safeList.filter(u => u.isActive !== false).length,
            banned: safeList.filter(u => u.isActive === false).length,
            admins: safeList.filter(u => u.role === 'admin').length,
        };
    }, [usersList]);

    const toggleStatus = async (user) => {
        try {
            const newStatus = user.isActive === false ? true : false;
            const res = await adminAPI.updateUser(user._id, { isActive: newStatus });
            if (res.data?.success) {
                setUsersList(usersList.map(u => u._id === user._id ? { ...u, isActive: newStatus } : u));
                toast.success(`${user.fullName || 'User'} is now ${newStatus ? 'active' : 'suspended'}!`);
            }
        } catch (error) {
            toast.error("Failed to update user status");
        }
        setActionMenu(null);
    };

    const changeRole = async (user, newRole) => {
        try {
            const res = await adminAPI.updateUser(user._id, { role: newRole });
            if (res.data?.success) {
                setUsersList(usersList.map(u => u._id === user._id ? { ...u, role: newRole } : u));
                toast.success(`${user.fullName || 'User'} role altered to ${newRole}!`);
            }
        } catch (error) {
            toast.error("Failed to update user role");
        }
        setActionMenu(null);
    };

    const deleteUser = async (user) => {
        try {
            const res = await adminAPI.deleteUser(user._id);
            if (res.data?.success) {
                setUsersList(usersList.filter(u => u._id !== user._id));
                toast.success(`User "${user.fullName}" deleted successfully!`);
                setConfirmDelete(null);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete user");
        }
        setActionMenu(null);
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        const parts = name.split(' ');
        if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.substring(0, 2).toUpperCase();
    };

    const exportColumns = [
        { header: 'Full Name', key: 'fullName' },
        { header: 'Email Address', key: 'email' },
        { header: 'Role', key: 'role' },
        { header: 'Status', key: u => u.isActive !== false ? 'Active' : 'Suspended' },
        { header: 'Join Date', key: u => new Date(u.createdAt).toLocaleDateString() }
    ];

    return (
        <DashboardLayout title={title} fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge"><Users size={14} /> Administration</span>
                            <h1 className="ad-hero-title">{title}</h1>
                            <p className="ad-hero-sub">Manage accounts, assign roles, and resolve access issues.</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24 }}>
                                <button className="dash-btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 8, background: filterMenuOpen || statusFilter !== 'all' || selectedRoleFilter !== roleFilter ? 'rgba(5,99,243,0.1)' : 'rgba(255,255,255,0.05)', borderColor: filterMenuOpen || statusFilter !== 'all' || selectedRoleFilter !== roleFilter ? 'rgba(5,99,243,0.3)' : 'rgba(255,255,255,0.1)', color: filterMenuOpen || statusFilter !== 'all' || selectedRoleFilter !== roleFilter ? '#0563f3' : '#fff' }} onClick={() => setFilterMenuOpen(!filterMenuOpen)}>
                                    <Filter size={14} /> Filter {(statusFilter !== 'all' || selectedRoleFilter !== roleFilter) && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#0563f3' }} />}
                                </button>

                                <AnimatePresence>
                                    {filterMenuOpen && (
                                        <>
                                            <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setFilterMenuOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.92, y: -8 }}
                                                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                                                style={{
                                                    position: 'absolute', top: 54, left: 0,
                                                    background: 'rgba(7, 13, 38, 0.97)',
                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                    borderRadius: 22, padding: 14,
                                                    zIndex: 100, backdropFilter: 'blur(28px)',
                                                    WebkitBackdropFilter: 'blur(28px)',
                                                    boxShadow: '0 28px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.06)',
                                                    width: 264,
                                                    display: 'flex', flexDirection: 'column', gap: 4,
                                                }}
                                            >
                                                {/* Header */}
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px 12px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(5,99,243,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                                                            <Filter size={13} />
                                                        </div>
                                                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Filters</span>
                                                    </div>
                                                    {(statusFilter !== 'all' || selectedRoleFilter !== roleFilter) && (
                                                        <motion.button
                                                            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                                                            className="no-gradient"
                                                            onClick={() => { setStatusFilter('all'); setSelectedRoleFilter(roleFilter); }}
                                                            style={{ fontSize: '0.68rem', fontWeight: 800, color: '#f43f5e', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 8, padding: '4px 9px', cursor: 'pointer' }}
                                                        >
                                                            Clear
                                                        </motion.button>
                                                    )}
                                                </div>

                                                {/* Divider */}
                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '0 4px 6px' }} />

                                                {/* Account Role Section */}
                                                {roleFilter === 'all' && (() => {
                                                    const roles = [
                                                        { id: 'all', label: 'All Roles', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', icon: <Users size={13} /> },
                                                        { id: 'admin', label: 'Admins', color: '#f43f5e', bg: 'rgba(244,63,94,0.12)', icon: <ShieldAlert size={13} /> },
                                                        { id: 'instructor', label: 'Instructors', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: <Shield size={13} /> },
                                                        { id: 'student', label: 'Students', color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: <UserCheck size={13} /> },
                                                    ];
                                                    return (
                                                        <div style={{ padding: '0 4px', marginBottom: 6 }}>
                                                            <div style={{ fontSize: '0.62rem', fontWeight: 900, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1.5px', padding: '0 8px', marginBottom: 8 }}>Account Role</div>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                                                {roles.map(r => {
                                                                    const isActive = selectedRoleFilter === r.id;
                                                                    return (
                                                                        <button key={r.id} className="no-gradient" onClick={() => setSelectedRoleFilter(r.id)}
                                                                            style={{
                                                                                width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                                                                                padding: '10px 12px', borderRadius: 13, cursor: 'pointer', textAlign: 'left',
                                                                                border: isActive ? `1px solid ${r.color}35` : '1px solid transparent',
                                                                                background: isActive ? r.bg : 'transparent',
                                                                                transition: 'all 0.18s ease',
                                                                            }}
                                                                            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                                                                            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                                                                        >
                                                                            <div style={{
                                                                                width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                                                                                background: isActive ? r.bg : 'rgba(255,255,255,0.05)',
                                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                                color: isActive ? r.color : 'rgba(255,255,255,0.35)',
                                                                                boxShadow: isActive ? `0 0 12px ${r.color}30` : 'none',
                                                                                transition: 'all 0.18s ease',
                                                                            }}>
                                                                                {r.icon}
                                                                            </div>
                                                                            <span style={{ fontSize: '0.84rem', fontWeight: isActive ? 800 : 600, color: isActive ? '#fff' : 'rgba(255,255,255,0.55)', transition: 'all 0.15s' }}>
                                                                                {r.label}
                                                                            </span>
                                                                            {isActive && (
                                                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                                                                                    style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: '50%', background: r.color, boxShadow: `0 0 8px ${r.color}` }}
                                                                                />
                                                                            )}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                })()}

                                                {/* Divider */}
                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '2px 4px 6px' }} />

                                                {/* Account Status Section */}
                                                <div style={{ padding: '0 4px', marginBottom: 8 }}>
                                                    <div style={{ fontSize: '0.62rem', fontWeight: 900, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1.5px', padding: '0 8px', marginBottom: 8 }}>Account Status</div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                                        {[
                                                            { id: 'all', label: 'All Statuses', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', icon: <Users size={13} /> },
                                                            { id: 'active', label: 'Active Only', color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: <UserCheck size={13} /> },
                                                            { id: 'suspended', label: 'Suspended', color: '#f43f5e', bg: 'rgba(244,63,94,0.12)', icon: <UserX size={13} /> },
                                                        ].map(s => {
                                                            const isActive = statusFilter === s.id;
                                                            return (
                                                                <button key={s.id} className="no-gradient" onClick={() => setStatusFilter(s.id)}
                                                                    style={{
                                                                        width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                                                                        padding: '10px 12px', borderRadius: 13, cursor: 'pointer', textAlign: 'left',
                                                                        border: isActive ? `1px solid ${s.color}35` : '1px solid transparent',
                                                                        background: isActive ? s.bg : 'transparent',
                                                                        transition: 'all 0.18s ease',
                                                                    }}
                                                                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                                                                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                                                                >
                                                                    <div style={{
                                                                        width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                                                                        background: isActive ? s.bg : 'rgba(255,255,255,0.05)',
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                        color: isActive ? s.color : 'rgba(255,255,255,0.35)',
                                                                        boxShadow: isActive ? `0 0 12px ${s.color}30` : 'none',
                                                                        transition: 'all 0.18s ease',
                                                                    }}>
                                                                        {s.icon}
                                                                    </div>
                                                                    <span style={{ fontSize: '0.84rem', fontWeight: isActive ? 800 : 600, color: isActive ? '#fff' : 'rgba(255,255,255,0.55)', transition: 'all 0.15s' }}>
                                                                        {s.label}
                                                                    </span>
                                                                    {isActive && (
                                                                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                                                                            style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: '50%', background: s.color, boxShadow: `0 0 8px ${s.color}` }}
                                                                        />
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Premium Reset Button */}
                                                <motion.button
                                                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
                                                    className="no-gradient"
                                                    onClick={() => { setStatusFilter('all'); setSelectedRoleFilter(roleFilter); setFilterMenuOpen(false); }}
                                                    style={{
                                                        width: '100%', padding: '11px', borderRadius: 13, cursor: 'pointer',
                                                        border: '1px solid rgba(255,255,255,0.08)',
                                                        background: 'rgba(255,255,255,0.04)',
                                                        color: 'rgba(255,255,255,0.6)', fontSize: '0.84rem', fontWeight: 800,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                                        transition: 'all 0.18s ease',
                                                        marginTop: 2,
                                                    }}
                                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
                                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
                                                >
                                                    <RefreshCw size={13} /> Reset All Filters
                                                </motion.button>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>

                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filteredUsers, exportColumns, 'Users_Directory')}
                                    onExportPDF={() => exportToPDF(filteredUsers, exportColumns, 'Users_Directory', 'Users Directory Report')}
                                    onExportExcel={() => exportToExcel(filteredUsers, exportColumns, 'Users_Directory')}
                                    onExportJSON={() => exportToJSON(filteredUsers, exportColumns, 'Users_Directory')}
                                    onExportPrint={() => exportToPrint(filteredUsers, exportColumns, 'Users Directory Report')}
                                    disabled={!filteredUsers.length}
                                />
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 340 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Platform Users</div>
                                <Users size={16} color="#0563f3" />
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                                <div style={{ fontSize: '3rem', fontWeight: 950, color: '#fff', lineHeight: 1, letterSpacing: '-2px' }}>{stats.total}</div>
                                <div style={{ paddingBottom: 6 }}>
                                    <div style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><UserCheck size={14} /> {stats.active} Active</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Admins</div>
                                    <div style={{ fontSize: '1.2rem', color: '#8b5cf6', fontWeight: 900, margin: 0 }}>{stats.admins}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Suspended</div>
                                    <div style={{ fontSize: '1.2rem', color: '#f43f5e', fontWeight: 900, margin: 0 }}>{stats.banned}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Insane Glassmorphic Filters & Search Control Bar for Users */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: 'linear-gradient(135deg, rgba(16, 26, 62, 0.75), rgba(9, 15, 38, 0.85))',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: 22,
                        padding: '18px 24px',
                        backdropFilter: 'blur(20px)',
                        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                        margin: '10px 0 14px 0'
                    }}
                >
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        {/* Search Input Box */}
                        <div style={{ position: 'relative', flex: 1, minWidth: 280, maxWidth: 440 }}>
                            <Search size={15} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(99, 102, 241, 0.8)' }} />
                            <ValidatedInput
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder={`Search ${roleFilter === 'all' ? 'users' : roleFilter + 's'} by name or email...`}
                                className="dash-input"
                                style={{
                                    paddingLeft: 44,
                                    paddingRight: search ? 38 : 16,
                                    height: 44,
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    borderColor: 'rgba(255, 255, 255, 0.12)',
                                    borderRadius: 14,
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: '#fff',
                                    transition: 'all 0.2s ease'
                                }}
                                validationType="name"
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch('')}
                                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'flex', padding: 4 }}
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        {/* Quick Role & Status Filter Controls */}
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                            {/* Quick Status Segmented Pills */}
                            <div style={{
                                display: 'flex',
                                gap: 5,
                                background: 'rgba(5, 12, 32, 0.6)',
                                padding: 4,
                                borderRadius: 16,
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
                            }}>
                                {[
                                    { id: 'all', label: 'All Users', icon: <Users size={13} />, grad: 'linear-gradient(135deg, #0563f3, #4f46e5)', shadow: '0 4px 14px rgba(5,99,243,0.4)' },
                                    { id: 'active', label: 'Active', icon: <UserCheck size={13} />, grad: 'linear-gradient(135deg, #10b981, #059669)', shadow: '0 4px 14px rgba(16,185,129,0.4)' },
                                    { id: 'suspended', label: 'Suspended', icon: <UserX size={13} />, grad: 'linear-gradient(135deg, #f43f5e, #be123c)', shadow: '0 4px 14px rgba(244,63,94,0.4)' }
                                ].map(s => {
                                    const isSelected = statusFilter === s.id;
                                    return (
                                        <motion.button
                                            key={s.id}
                                            className="no-gradient"
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                            onClick={() => setStatusFilter(s.id)}
                                            style={{
                                                padding: '8px 14px',
                                                borderRadius: 12,
                                                fontSize: '0.78rem',
                                                fontWeight: 800,
                                                border: 'none',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                background: isSelected ? s.grad : 'transparent',
                                                color: isSelected ? '#fff' : 'rgba(255,255,255,0.5)',
                                                boxShadow: isSelected ? s.shadow : 'none',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 6
                                            }}
                                        >
                                            <span style={{ display: 'flex', opacity: isSelected ? 1 : 0.6 }}>{s.icon}</span>
                                            <span>{s.label}</span>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Quick Role Segmented Pills (only if roleFilter === 'all') */}
                            {roleFilter === 'all' && (
                                <div style={{
                                    display: 'flex',
                                    gap: 5,
                                    background: 'rgba(5, 12, 32, 0.6)',
                                    padding: 4,
                                    borderRadius: 16,
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
                                }}>
                                    {[
                                        { id: 'all', label: 'All Roles', color: '#94a3b8' },
                                        { id: 'admin', label: 'Admins', color: '#f43f5e' },
                                        { id: 'instructor', label: 'Instructors', color: '#f59e0b' },
                                        { id: 'student', label: 'Students', color: '#10b981' }
                                    ].map(r => {
                                        const isSelected = selectedRoleFilter === r.id;
                                        return (
                                            <button
                                                key={r.id}
                                                className="no-gradient"
                                                onClick={() => setSelectedRoleFilter(r.id)}
                                                style={{
                                                    padding: '8px 12px',
                                                    borderRadius: 12,
                                                    fontSize: '0.78rem',
                                                    fontWeight: 800,
                                                    border: isSelected ? `1px solid ${r.color}50` : '1px solid transparent',
                                                    background: isSelected ? `${r.color}20` : 'transparent',
                                                    color: isSelected ? '#fff' : 'rgba(255,255,255,0.5)',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 6
                                                }}
                                            >
                                                {isSelected && <div style={{ width: 6, height: 6, borderRadius: '50%', background: r.color, boxShadow: `0 0 8px ${r.color}` }} />}
                                                <span>{r.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Active Filter Chips Row */}
                    {(activeFilterCount > 0 || search) && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                paddingTop: 10,
                                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                                flexWrap: 'wrap'
                            }}
                        >
                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginRight: 4 }}>
                                Active Filters:
                            </span>

                            {search && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(5,99,243,0.15)', color: '#60a5fa', border: '1px solid rgba(5,99,243,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Query: "{search}"
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />
                                </span>
                            )}

                            {selectedRoleFilter !== 'all' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(139,92,246,0.15)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Role: {selectedRoleFilter}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSelectedRoleFilter('all')} />
                                </span>
                            )}

                            {statusFilter !== 'all' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: statusFilter === 'active' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', color: statusFilter === 'active' ? '#6ee7b7' : '#f87171', border: `1px solid ${statusFilter === 'active' ? 'rgba(16,185,129,0.3)' : 'rgba(244,63,94,0.3)'}`, fontSize: '0.72rem', fontWeight: 800 }}>
                                    Status: {statusFilter}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setStatusFilter('all')} />
                                </span>
                            )}

                            <button
                                onClick={resetAllUserFilters}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    padding: '4px 10px',
                                    borderRadius: 20,
                                    background: 'rgba(244,63,94,0.15)',
                                    color: '#f43f5e',
                                    border: '1px solid rgba(244,63,94,0.3)',
                                    fontSize: '0.72rem',
                                    fontWeight: 900,
                                    cursor: 'pointer',
                                    marginLeft: 'auto',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <RotateCcw size={11} /> Reset All
                            </button>
                        </motion.div>
                    )}
                </motion.div>

                {/* Premium DataGrid */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 400 }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, color: 'rgba(255,255,255,0.5)' }}>
                            <Loader2 size={32} style={{ animation: 'spin-slow 1s linear infinite' }} />
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, background: 'rgba(255,255,255,0.02)', borderRadius: 24, border: '1px dashed rgba(255,255,255,0.1)' }}>
                            <Users size={48} style={{ color: 'rgba(255,255,255,0.1)', marginBottom: 16 }} />
                            <div style={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>No users found matching your criteria.</div>
                        </div>
                    ) : (
                        <>
                            {/* Grid Header */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 2fr) 1fr 1fr 1.5fr 80px', gap: 16, padding: '0 24px', fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>
                                <div>User Profile</div>
                                <div>Access Level</div>
                                <div>Account Status</div>
                                <div>Onboarding Date</div>
                                <div style={{ textAlign: 'center' }}>Actions</div>
                            </div>

                            {/* Grid Rows */}
                            <AnimatePresence>
                                {filteredUsers.map((u, i) => {
                                    const rcfg = ROLE_CFG[u.role] || ROLE_CFG.student;
                                    const isActive = u.isActive !== false;
                                    const avatarUrl = u.avatar ? (u.avatar.startsWith('http') ? u.avatar : `http://localhost:5000/${u.avatar.replace(/\\/g, '/').replace(/^\//, '')}`) : null;

                                    return (
                                        <motion.div key={u._id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.04 }}
                                            style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 2fr) 1fr 1fr 1.5fr 80px', gap: 16, alignItems: 'center', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20, padding: '16px 24px', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
                                            whileHover={{ background: 'rgba(255,255,255,0.045)', borderColor: 'rgba(255,255,255,0.12)', y: -3, boxShadow: '0 12px 30px rgba(0,0,0,0.2)' }}>

                                            {/* Profile */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, cursor: 'pointer' }} onClick={() => setViewUser(u)}>
                                                <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
                                                    {avatarUrl && (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={u.fullName}
                                                            onError={(e) => { e.target.style.display = 'none'; if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'flex'; }}
                                                            style={{ width: '100%', height: '100%', borderRadius: '14px', objectFit: 'cover', border: '1px solid rgba(255,255,255,0.1)' }}
                                                        />
                                                    )}
                                                    <div style={{ display: avatarUrl ? 'none' : 'flex', width: '100%', height: '100%', borderRadius: '14px', background: `linear-gradient(135deg, ${AVATAR_COLORS[i % AVATAR_COLORS.length]}, ${AVATAR_COLORS[(i + 2) % AVATAR_COLORS.length]})`, color: '#fff', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', border: '1px solid rgba(255,255,255,0.1)', boxShadow: `0 4px 12px ${AVATAR_COLORS[i % AVATAR_COLORS.length]}40` }}>
                                                        {getInitials(u.fullName)}
                                                    </div>
                                                    {/* Status Dot */}
                                                    <div style={{ position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, background: isActive ? '#10b981' : '#f43f5e', border: '2px solid #0f172a', borderRadius: '50%', boxShadow: isActive ? '0 0 8px rgba(16,185,129,0.6)' : '0 0 8px rgba(244,63,94,0.6)' }} />
                                                </div>
                                                <div style={{ minWidth: 0, overflow: 'hidden' }}>
                                                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.2px', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#0563f3'} onMouseLeave={e => e.target.style.color = '#fff'}>{u.fullName || 'Unknown User'}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        <Mail size={12} style={{ flexShrink: 0 }} />
                                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Role */}
                                            <div>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 12, background: rcfg.bg, color: rcfg.color, fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', border: `1px solid ${rcfg.color}30` }}>
                                                    {u.role === 'admin' ? <ShieldAlert size={12} /> : u.role === 'instructor' ? <Shield size={12} /> : <Users size={12} />}
                                                    {u.role || 'student'}
                                                </span>
                                            </div>

                                            {/* Status */}
                                            <div>
                                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 12, background: isActive ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)', color: isActive ? '#10b981' : '#f43f5e', fontSize: '0.8rem', fontWeight: 800, border: `1px solid ${isActive ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}` }}>
                                                    {isActive ? <CheckCircle size={14} /> : <Ban size={14} />}
                                                    {isActive ? 'Active' : 'Suspended'}
                                                </div>
                                            </div>

                                            {/* Joined Date */}
                                            <div>
                                                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', fontWeight: 600 }}>{new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', fontWeight: 500, marginTop: 2 }}>{new Date(u.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>

                                            {/* Actions */}
                                            <div style={{ textAlign: 'center', position: 'relative' }}>
                                                <button className="table-action-btn no-gradient" style={{ width: 40, height: 40, borderRadius: 12 }} onClick={() => setActionMenu(actionMenu === u._id ? null : u._id)}>
                                                    <MoreVertical size={18} />
                                                </button>

                                                <AnimatePresence>
                                                    {actionMenu === u._id && (
                                                            <>
                                                            <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setActionMenu(null)} />
                                                            <motion.div
                                                                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                                exit={{ opacity: 0, scale: 0.92, y: -8 }}
                                                                transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                                                                style={{
                                                                    position: 'absolute', right: 48, top: 0,
                                                                    background: 'rgba(8, 14, 40, 0.98)',
                                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                                    borderRadius: 20, padding: '10px',
                                                                    zIndex: 100, backdropFilter: 'blur(24px)',
                                                                    WebkitBackdropFilter: 'blur(24px)',
                                                                    boxShadow: '0 24px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)',
                                                                    width: 240,
                                                                    display: 'flex', flexDirection: 'column', gap: 2,
                                                                }}
                                                            >
                                                                {/* Header Label */}
                                                                <div style={{ padding: '6px 12px 10px', fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
                                                                    Actions for {u.fullName?.split(' ')[0] || 'User'}
                                                                </div>

                                                                {/* View Profile */}
                                                                <button className="no-gradient" onClick={() => { setViewUser(u); setActionMenu(null); }}
                                                                    style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: 'none', background: 'rgba(5,99,243,0.08)', color: '#60a5fa', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                                                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(5,99,243,0.18)'}
                                                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(5,99,243,0.08)'}
                                                                >
                                                                    <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(5,99,243,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', flexShrink: 0 }}>
                                                                        <UserCheck size={15} />
                                                                    </div>
                                                                    View Profile
                                                                </button>

                                                                {/* Divider */}
                                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '6px 4px' }} />

                                                                {/* Suspend / Activate */}
                                                                <button className="no-gradient" onClick={() => toggleStatus(u)}
                                                                    style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: 'none', background: isActive ? 'rgba(244,63,94,0.07)' : 'rgba(16,185,129,0.07)', color: isActive ? '#f87171' : '#34d399', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                                                                    onMouseEnter={e => e.currentTarget.style.background = isActive ? 'rgba(244,63,94,0.18)' : 'rgba(16,185,129,0.18)'}
                                                                    onMouseLeave={e => e.currentTarget.style.background = isActive ? 'rgba(244,63,94,0.07)' : 'rgba(16,185,129,0.07)'}
                                                                >
                                                                    <div style={{ width: 32, height: 32, borderRadius: 9, background: isActive ? 'rgba(244,63,94,0.15)' : 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isActive ? '#f87171' : '#34d399', flexShrink: 0 }}>
                                                                        {isActive ? <Ban size={15} /> : <CheckCircle size={15} />}
                                                                    </div>
                                                                    {isActive ? 'Suspend User' : 'Activate User'}
                                                                </button>

                                                                {/* Divider */}
                                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '6px 4px' }} />

                                                                {/* Role change label */}
                                                                <div style={{ padding: '4px 12px 6px', fontSize: '0.62rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Change Role</div>

                                                                {u.role !== 'admin' && (
                                                                    <button className="no-gradient" onClick={() => changeRole(u, 'admin')}
                                                                        style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.75)', fontSize: '0.84rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                                                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.12)'; e.currentTarget.style.color = '#f87171'; }}
                                                                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; }}
                                                                    >
                                                                        <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(244,63,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171', flexShrink: 0 }}>
                                                                            <ShieldAlert size={15} />
                                                                        </div>
                                                                        Make Admin
                                                                    </button>
                                                                )}
                                                                {u.role !== 'instructor' && (
                                                                    <button className="no-gradient" onClick={() => changeRole(u, 'instructor')}
                                                                        style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.75)', fontSize: '0.84rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                                                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(245,158,11,0.12)'; e.currentTarget.style.color = '#fbbf24'; }}
                                                                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; }}
                                                                    >
                                                                        <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', flexShrink: 0 }}>
                                                                            <Shield size={15} />
                                                                        </div>
                                                                        Make Instructor
                                                                    </button>
                                                                )}
                                                                {u.role !== 'student' && (
                                                                    <button className="no-gradient" onClick={() => changeRole(u, 'student')}
                                                                        style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.75)', fontSize: '0.84rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                                                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(16,185,129,0.12)'; e.currentTarget.style.color = '#34d399'; }}
                                                                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; }}
                                                                    >
                                                                        <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399', flexShrink: 0 }}>
                                                                            <Edit2 size={15} />
                                                                        </div>
                                                                        Make Student
                                                                    </button>
                                                                )}

                                                                {/* Divider */}
                                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '6px 4px' }} />

                                                                {/* Delete */}
                                                                <button className="no-gradient" onClick={() => { setConfirmDelete(u); setActionMenu(null); }}
                                                                    style={{ width: '100%', padding: '11px 14px', borderRadius: 12, border: 'none', background: 'rgba(244,63,94,0.07)', color: '#f87171', fontSize: '0.84rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                                                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.18)'}
                                                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(244,63,94,0.07)'}
                                                                >
                                                                    <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(244,63,94,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171', flexShrink: 0 }}>
                                                                        <Trash2 size={15} />
                                                                    </div>
                                                                    Delete User
                                                                </button>
                                                            </motion.div>
                                                            </>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </>
                    )}
                </motion.div>
            </motion.div>

            {/* View User Modal */}
            <AnimatePresence>
                {viewUser && (
                    <div className="dash-modal-overlay" onClick={() => setViewUser(null)} style={{ zIndex: 9999 }}>
                        <motion.div
                            className="dash-modal"
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={e => e.stopPropagation()}
                            style={{ padding: 0, overflow: 'hidden', maxWidth: 480 }}
                        >
                            <div style={{ position: 'relative', height: 120, background: `linear-gradient(135deg, ${ROLE_CFG[viewUser.role]?.color || '#0563f3'}, #0f172a)` }}>
                                <button className="dash-modal-close" onClick={() => setViewUser(null)} style={{ background: 'rgba(0,0,0,0.3) !important', border: 'none', color: '#fff' }}>
                                    <X size={18} />
                                </button>
                            </div>

                            <div style={{ padding: '0 32px 32px', marginTop: -40, position: 'relative' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, marginBottom: 24 }}>
                                    <div style={{ width: 80, height: 80, borderRadius: 24, border: '4px solid #080e2c', background: '#0f172a', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {viewUser.avatar && (
                                            <img
                                                src={viewUser.avatar.startsWith('http') ? viewUser.avatar : `http://localhost:5000/${viewUser.avatar.replace(/\\/g, '/').replace(/^\//, '')}`}
                                                alt={viewUser.fullName}
                                                onError={(e) => { e.target.style.display = 'none'; if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = 'flex'; }}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        )}
                                        <div style={{ display: viewUser.avatar ? 'none' : 'flex', width: '100%', height: '100%', background: `linear-gradient(135deg, ${AVATAR_COLORS[0]}, ${AVATAR_COLORS[1]})`, color: '#fff', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.8rem' }}>
                                            {getInitials(viewUser.fullName)}
                                        </div>
                                    </div>
                                    <div style={{ paddingBottom: 4 }}>
                                        <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>{viewUser.fullName}</h2>
                                        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                            <Mail size={12} /> {viewUser.email}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 16 }}>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, marginBottom: 8, letterSpacing: '0.5px' }}>Access Role</div>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, background: ROLE_CFG[viewUser.role]?.bg || ROLE_CFG.student.bg, color: ROLE_CFG[viewUser.role]?.color || ROLE_CFG.student.color, fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                            {viewUser.role === 'admin' ? <ShieldAlert size={12} /> : viewUser.role === 'instructor' ? <Shield size={12} /> : <Users size={12} />}
                                            {viewUser.role || 'student'}
                                        </span>
                                    </div>
                                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 16 }}>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, marginBottom: 8, letterSpacing: '0.5px' }}>Account Status</div>
                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: viewUser.isActive !== false ? '#10b981' : '#f43f5e', fontSize: '0.85rem', fontWeight: 800 }}>
                                            {viewUser.isActive !== false ? <CheckCircle size={14} /> : <Ban size={14} />}
                                            {viewUser.isActive !== false ? 'Active Account' : 'Suspended'}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 16, padding: 20 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>User ID</span>
                                        <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 700, fontFamily: 'monospace' }}>{viewUser._id}</span>
                                    </div>
                                    <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '12px 0' }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>Member Since</span>
                                        <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 700 }}>{new Date(viewUser.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                    </div>
                                    <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '12px 0' }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>Last Login</span>
                                        <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 700 }}>{viewUser.lastLogin ? new Date(viewUser.lastLogin).toLocaleString() : 'Not recorded'}</span>
                                    </div>
                                </div>

                                <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
                                    <button className="dash-btn-outline" style={{ flex: 1, padding: '12px', fontSize: '0.85rem' }} onClick={() => { setViewUser(null); window.location.href = `mailto:${viewUser.email}`; }}>
                                        <Mail size={14} style={{ marginRight: 6 }} /> Email User
                                    </button>
                                    <button className="dash-btn-primary" style={{ flex: 1, padding: '12px', fontSize: '0.85rem' }} onClick={() => { setActionMenu(viewUser._id); setViewUser(null); }}>
                                        <Settings size={14} style={{ marginRight: 6 }} /> Manage User
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Custom Premium Delete Confirmation */}
            <AnimatePresence>
                {confirmDelete && (
                    <div className="dash-modal-overlay" onClick={() => setConfirmDelete(null)} style={{ zIndex: 10000, background: 'rgba(0,0,0,0.85)' }}>
                        <motion.div
                            className="dash-modal"
                            initial={{ scale: 0.9, opacity: 0, rotateX: 20 }}
                            animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                            exit={{ scale: 0.9, opacity: 0, rotateX: 20 }}
                            onClick={e => e.stopPropagation()}
                            style={{
                                maxWidth: 400,
                                textAlign: 'center',
                                padding: '40px 32px',
                                border: '1px solid rgba(244,63,94,0.3)',
                                boxShadow: '0 0 50px rgba(244,63,94,0.15)'
                            }}
                        >
                            <div style={{
                                width: 80,
                                height: 80,
                                borderRadius: '50%',
                                background: 'rgba(244,63,94,0.1)',
                                color: '#f43f5e',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px',
                                border: '2px solid rgba(244,63,94,0.2)'
                            }}>
                                <Trash2 size={36} />
                            </div>

                            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', marginBottom: 12 }}>Move to Recycle Bin?</h3>
                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 32 }}>
                                Are you sure you want to move the account for <strong style={{ color: '#fff' }}>"{confirmDelete.fullName}"</strong> to the Recycle Bin? You can restore it later if needed.
                            </p>

                            <div style={{ display: 'flex', gap: 12 }}>
                                <button
                                    className="dash-btn-outline"
                                    onClick={() => setConfirmDelete(null)}
                                    style={{ flex: 1, padding: '14px', fontSize: '0.9rem', fontWeight: 800 }}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="dash-btn-primary"
                                    onClick={() => deleteUser(confirmDelete)}
                                    style={{
                                        flex: 1,
                                        padding: '14px',
                                        fontSize: '0.9rem',
                                        fontWeight: 800,
                                        background: 'linear-gradient(135deg, #f43f5e, #be123c)',
                                        boxShadow: '0 8px 20px rgba(244,63,94,0.3)'
                                    }}
                                >
                                    Move to Trash
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
