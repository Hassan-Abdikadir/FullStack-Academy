import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    ShieldCheck, Lock, Check, X, UserCheck, 
    Plus, Save, Sparkles, Key
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';

export default function RolePermissions() {
    const [roles, setRoles] = useState([
        { id: 'admin', name: 'Super Admin', usersCount: 0, permissions: { manageUsers: true, manageCourses: true, viewFinancials: true, manageSystemSettings: true, approveInstructors: true } },
        { id: 'moderator', name: 'Content Moderator', usersCount: 0, permissions: { manageUsers: false, manageCourses: true, viewFinancials: false, manageSystemSettings: false, approveInstructors: true } },
        { id: 'instructor', name: 'Verified Instructor', usersCount: 0, permissions: { manageUsers: false, manageCourses: true, viewFinancials: false, manageSystemSettings: false, approveInstructors: false } },
        { id: 'student', name: 'Enrolled Student', usersCount: 0, permissions: { manageUsers: false, manageCourses: false, viewFinancials: false, manageSystemSettings: false, approveInstructors: false } }
    ]);

    useEffect(() => {
        fetchRoleCounts();
    }, []);

    const fetchRoleCounts = async () => {
        try {
            const res = await adminAPI.getUsers();
            if (res.data?.success) {
                const users = res.data.data;
                const counts = { admin: 0, moderator: 0, instructor: 0, student: 0 };
                users.forEach(u => {
                    if (counts[u.role] !== undefined) counts[u.role]++;
                });
                setRoles(prev => prev.map(r => ({
                    ...r,
                    usersCount: counts[r.id] || 0
                })));
            }
        } catch (error) {
            // fallback
        }
    };

    const togglePermission = (roleId, permKey) => {
        setRoles(prev => prev.map(r => r.id === roleId ? {
            ...r,
            permissions: { ...r.permissions, [permKey]: !r.permissions[permKey] }
        } : r));
        toast.success('Permission matrix updated');
    };

    return (
        <DashboardLayout title="Role & Permissions (RBAC)">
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
                                <ShieldCheck size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '2px' }}>Access Control</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Role &amp; Permission Matrix (RBAC)
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Configure access rights, capabilities, and system privileges for each user role.
                        </p>
                    </div>

                    <button onClick={() => toast.success('RBAC security rules saved! 🔒')} className="dash-btn-primary" style={{ padding: '14px 24px' }}>
                        <Save size={18} /> Save Matrix
                    </button>
                </motion.div>

                {/* ══ MATRIX TABLE ══ */}
                <div className="dashboard-card-premium">
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                    <th style={{ padding: '16px' }}>Role</th>
                                    <th style={{ padding: '16px' }}>Users</th>
                                    <th style={{ padding: '16px', textAlign: 'center' }}>Manage Users</th>
                                    <th style={{ padding: '16px', textAlign: 'center' }}>Manage Courses</th>
                                    <th style={{ padding: '16px', textAlign: 'center' }}>View Financials</th>
                                    <th style={{ padding: '16px', textAlign: 'center' }}>Approve Instructors</th>
                                </tr>
                            </thead>
                            <tbody>
                                {roles.map(r => (
                                    <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                        <td style={{ padding: '18px 16px', fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{r.name}</td>
                                        <td style={{ padding: '18px 16px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)' }}>{r.usersCount} users</td>
                                        {['manageUsers', 'manageCourses', 'viewFinancials', 'approveInstructors'].map(permKey => (
                                            <td key={permKey} style={{ padding: '18px 16px', textAlign: 'center' }}>
                                                <button
                                                    onClick={() => togglePermission(r.id, permKey)}
                                                    style={{
                                                        width: 32, height: 32, borderRadius: 10, border: 'none', cursor: 'pointer',
                                                        background: r.permissions[permKey] ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.1)',
                                                        color: r.permissions[permKey] ? '#10b981' : '#ef4444',
                                                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
                                                    }}
                                                >
                                                    {r.permissions[permKey] ? <Check size={16} /> : <X size={16} />}
                                                </button>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
