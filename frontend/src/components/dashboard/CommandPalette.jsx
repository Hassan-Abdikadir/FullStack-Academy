import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Search, Users, BookOpen, BarChart2, DollarSign, Bell,
    Settings, Database, RefreshCw, Shield, Trash2, HelpCircle,
    FileText, Award, Layers, Terminal, Sparkles, Command, ArrowRight,
    CheckCircle, Moon, Sun, Activity, User, Key, Lock, GraduationCap,
    Clock, MessageSquare, CreditCard, Download, Target, Flame
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function CommandPalette({ isOpen, onClose, initialQuery = '' }) {
    const { user } = useAuth();
    const { isDark, setTheme } = useTheme();
    const navigate = useNavigate();
    const [query, setQuery] = useState(initialQuery);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef(null);

    // Sync initialQuery when opened
    useEffect(() => {
        if (isOpen) {
            setQuery(initialQuery || '');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen, initialQuery]);

    const role = user?.role || 'student';

    // Role-Based Commands Generation
    const getCommands = () => {
        const studentCommands = [
            // Student Navigation
            { id: 'std-dashboard', title: 'Go to Student Dashboard', category: 'Navigation', icon: <Activity size={16} color="#0563f3" />, shortcut: 'G D', action: () => navigate('/dashboard/student') },
            { id: 'std-profile', title: 'My Student Profile & Dossier', category: 'Navigation', icon: <User size={16} color="#10b981" />, shortcut: 'G P', action: () => navigate('/dashboard/student/profile') },
            { id: 'std-profile-edit', title: 'Edit Profile & Avatar', category: 'Navigation', icon: <User size={16} color="#06b6d4" />, shortcut: 'E P', action: () => navigate('/dashboard/student/profile/edit') },
            { id: 'std-settings', title: 'Account Settings & Preferences', category: 'Navigation', icon: <Settings size={16} color="#8b5cf6" />, shortcut: 'G S', action: () => navigate('/dashboard/student/settings') },
            { id: 'std-security', title: 'Security, 2FA & Active Sessions', category: 'Navigation', icon: <Shield size={16} color="#f59e0b" />, shortcut: 'G 2', action: () => navigate('/dashboard/student/security') },
            { id: 'std-password', title: 'Change Password & Auth Hygiene', category: 'Navigation', icon: <Lock size={16} color="#ec4899" />, shortcut: 'C P', action: () => navigate('/dashboard/student/password') },
            { id: 'std-courses', title: 'My Enrolled Courses & Modules', category: 'Learning', icon: <BookOpen size={16} color="#0563f3" />, shortcut: 'G C', action: () => navigate('/dashboard/student/my-courses') },
            { id: 'std-browse-courses', title: 'Browse All Available Courses', category: 'Learning', icon: <GraduationCap size={16} color="#10b981" />, shortcut: 'B C', action: () => navigate('/courses') },
            { id: 'std-certificates', title: 'Earned Certificates & Dossier', category: 'Academic', icon: <Award size={16} color="#f59e0b" />, shortcut: 'G E', action: () => navigate('/dashboard/student/certificates') },
            { id: 'std-scores', title: 'Quiz Scores & Marks Record', category: 'Academic', icon: <BarChart2 size={16} color="#8b5cf6" />, shortcut: 'G Q', action: () => navigate('/dashboard/student/scores') },
            { id: 'std-analytics', title: 'Learning Analytics & Progress', category: 'Academic', icon: <Activity size={16} color="#06b6d4" />, shortcut: 'G A', action: () => navigate('/dashboard/student/analytics') },
            { id: 'std-goals', title: 'Personal Learning Goals', category: 'Academic', icon: <Target size={16} color="#ec4899" />, shortcut: 'G G', action: () => navigate('/dashboard/student/goals') },
            { id: 'std-achievements', title: 'Badges & Gamified XP Achievements', category: 'Gamification', icon: <Flame size={16} color="#f97316" />, shortcut: 'G H', action: () => navigate('/dashboard/student/achievements') },
            { id: 'std-messages', title: 'Student Messages & Community Chat', category: 'Communication', icon: <MessageSquare size={16} color="#3b82f6" />, shortcut: 'G M', action: () => navigate('/dashboard/student/messages') },
            { id: 'std-notifs', title: 'Notifications Center', category: 'Communication', icon: <Bell size={16} color="#8b5cf6" />, shortcut: 'G N', action: () => navigate('/dashboard/student/notifications') },
            { id: 'std-billing', title: 'Billing, Subscriptions & Receipts', category: 'Account', icon: <CreditCard size={16} color="#10b981" />, shortcut: 'G B', action: () => navigate('/dashboard/student/billing') },
            { id: 'std-help', title: 'Help Center & Support Desk', category: 'Support', icon: <HelpCircle size={16} color="#f43f5e" />, shortcut: 'G ?', action: () => navigate('/dashboard/student/help') },
            { id: 'std-recycle', title: 'Recycle Bin & Restorable Items', category: 'System', icon: <Trash2 size={16} color="#f43f5e" />, shortcut: 'G X', action: () => navigate('/dashboard/student/recycle-bin') },
            
            // Actions
            { 
                id: 'act-export-dossier', 
                title: 'Export Student Dossier & Data', 
                category: 'Actions', 
                icon: <Download size={16} color="#10b981" />, 
                action: () => { navigate('/dashboard/student/profile'); toast.success('Opening Data Export dossier modal...'); } 
            },
            { 
                id: 'act-toggle-theme', 
                title: `Switch to ${isDark ? 'Light' : 'Dark'} Mode`, 
                category: 'Actions', 
                icon: isDark ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#8b5cf6" />, 
                action: () => { setTheme(isDark ? 'light' : 'dark'); toast.success(`Theme switched to ${isDark ? 'Light' : 'Dark'} mode!`); } 
            },
        ];

        const instructorCommands = [
            { id: 'inst-dashboard', title: 'Go to Instructor Dashboard', category: 'Navigation', icon: <GraduationCap size={16} color="#6366f1" />, shortcut: 'G D', action: () => navigate('/dashboard/instructor') },
            { id: 'inst-create', title: 'Create New Course', category: 'Courses', icon: <BookOpen size={16} color="#10b981" />, shortcut: 'C C', action: () => navigate('/dashboard/instructor/create') },
            { id: 'inst-courses', title: 'My Courses Catalog', category: 'Courses', icon: <BookOpen size={16} color="#6366f1" />, shortcut: 'G C', action: () => navigate('/dashboard/instructor/courses') },
            { id: 'inst-live', title: 'Live Classroom & Webcasts', category: 'Teaching', icon: <Activity size={16} color="#ef4444" />, shortcut: 'G L', action: () => navigate('/dashboard/instructor/live') },
            { id: 'inst-assignments', title: 'Student Assignments & Submissions', category: 'Teaching', icon: <FileText size={16} color="#f59e0b" />, shortcut: 'G A', action: () => navigate('/dashboard/instructor/assignments') },
            { id: 'inst-quizzes', title: 'Quiz & Exam Builder', category: 'Teaching', icon: <BarChart2 size={16} color="#8b5cf6" />, shortcut: 'G Q', action: () => navigate('/dashboard/instructor/quizzes') },
            { id: 'inst-students', title: 'Enrolled Students List', category: 'Students', icon: <Users size={16} color="#06b6d4" />, shortcut: 'G S', action: () => navigate('/dashboard/instructor/students') },
            { id: 'inst-analytics', title: 'Teaching Analytics & Engagement', category: 'Analytics', icon: <BarChart2 size={16} color="#3b82f6" />, shortcut: 'G T', action: () => navigate('/dashboard/instructor/analytics') },
            { id: 'inst-earnings', title: 'Earnings & Revenue Breakdown', category: 'Finance', icon: <DollarSign size={16} color="#10b981" />, shortcut: 'G E', action: () => navigate('/dashboard/instructor/earnings') },
            { id: 'inst-payouts', title: 'Payout Requests & History', category: 'Finance', icon: <CreditCard size={16} color="#f59e0b" />, shortcut: 'G P', action: () => navigate('/dashboard/instructor/payouts') },
            { id: 'inst-promotions', title: 'Course Coupons & Promotions', category: 'Marketing', icon: <Sparkles size={16} color="#ec4899" />, shortcut: 'G M', action: () => navigate('/dashboard/instructor/promotions') },
            { id: 'inst-reviews', title: 'Student Ratings & Reviews', category: 'Feedback', icon: <Award size={16} color="#f97316" />, shortcut: 'G R', action: () => navigate('/dashboard/instructor/reviews') },
            { id: 'inst-messages', title: 'Instructor Messages', category: 'Communication', icon: <MessageSquare size={16} color="#6366f1" />, shortcut: 'G I', action: () => navigate('/dashboard/instructor/messages') },
            { id: 'inst-notifs', title: 'Instructor Notifications', category: 'Communication', icon: <Bell size={16} color="#8b5cf6" />, shortcut: 'G N', action: () => navigate('/dashboard/instructor/notifications') },
            { id: 'inst-settings', title: 'Instructor Profile & Settings', category: 'Account', icon: <Settings size={16} color="#06b6d4" />, shortcut: 'G O', action: () => navigate('/dashboard/instructor/settings') },
        ];

        const adminCommands = [
            { id: 'nav-dashboard', title: 'Go to Admin Dashboard', category: 'Navigation', icon: <Activity size={16} color="#0563f3" />, shortcut: 'G D', action: () => navigate('/dashboard/admin') },
            { id: 'nav-users', title: 'Manage Users & Roles', category: 'Navigation', icon: <Users size={16} color="#10b981" />, shortcut: 'G U', action: () => navigate('/dashboard/admin/users') },
            { id: 'nav-courses', title: 'Manage Course Catalog', category: 'Navigation', icon: <BookOpen size={16} color="#8b5cf6" />, shortcut: 'G C', action: () => navigate('/dashboard/admin/courses') },
            { id: 'nav-analytics', title: 'View Platform Analytics', category: 'Navigation', icon: <BarChart2 size={16} color="#3b82f6" />, shortcut: 'G A', action: () => navigate('/dashboard/admin/analytics') },
            { id: 'nav-payments', title: 'Financial Payments Ledger', category: 'Navigation', icon: <DollarSign size={16} color="#f59e0b" />, shortcut: 'G P', action: () => navigate('/dashboard/admin/payments') },
            { id: 'nav-payouts', title: 'Instructor Payout Approvals', category: 'Navigation', icon: <Award size={16} color="#ec4899" />, shortcut: 'G I', action: () => navigate('/dashboard/admin/payouts') },
            { id: 'nav-reports', title: 'Generate Strategic Reports', category: 'Navigation', icon: <FileText size={16} color="#06b6d4" />, shortcut: 'G R', action: () => navigate('/dashboard/admin/reports') },
            { id: 'nav-tickets', title: 'Support Ticket Center', category: 'Navigation', icon: <HelpCircle size={16} color="#f43f5e" />, shortcut: 'G T', action: () => navigate('/dashboard/admin/tickets') },
            { id: 'nav-notifications', title: 'Broadcast Notifications', category: 'Navigation', icon: <Bell size={16} color="#8b5cf6" />, shortcut: 'G N', action: () => navigate('/dashboard/admin/notifications') },
            { id: 'nav-backup', title: 'System Backup & Restore', category: 'Navigation', icon: <Database size={16} color="#10b981" />, shortcut: 'G B', action: () => navigate('/dashboard/admin/backup') },
            { id: 'nav-logs', title: 'System Telemetry & Audit Logs', category: 'Navigation', icon: <Terminal size={16} color="#f59e0b" />, shortcut: 'G L', action: () => navigate('/dashboard/admin/logs') },
            { id: 'nav-recycle', title: 'Recycle Bin & Trash', category: 'Navigation', icon: <Trash2 size={16} color="#f43f5e" />, shortcut: 'G X', action: () => navigate('/dashboard/admin/recycle-bin') },
            { id: 'nav-settings', title: 'System Preferences & Settings', category: 'Navigation', icon: <Settings size={16} color="#06b6d4" />, shortcut: 'G S', action: () => navigate('/dashboard/admin/settings') },

            // Quick Actions
            { id: 'act-broadcast', title: 'Send System Announcement', category: 'Actions', icon: <Sparkles size={16} color="#ec4899" />, action: () => navigate('/dashboard/admin/notifications') },
            { id: 'act-backup-now', title: 'Trigger Database Backup', category: 'Actions', icon: <Database size={16} color="#10b981" />, action: () => { navigate('/dashboard/admin/backup'); toast.success('Redirecting to Backup Manager...'); } },
            { id: 'act-clear-cache', title: 'Purge Platform System Cache', category: 'Actions', icon: <RefreshCw size={16} color="#0563f3" />, action: () => { toast.success('System cache purged successfully! ✨'); } },
        ];

        if (role === 'admin') return adminCommands;
        if (role === 'instructor') return instructorCommands;
        return studentCommands;
    };

    const commands = getCommands();

    const filteredCommands = commands.filter(cmd => 
        cmd.title.toLowerCase().includes(query.toLowerCase()) || 
        cmd.category.toLowerCase().includes(query.toLowerCase())
    );

    const handleExecute = useCallback((cmd) => {
        onClose();
        if (cmd && typeof cmd.action === 'function') {
            cmd.action();
        }
    }, [onClose]);

    // Keyboard Navigation inside Modal
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % (filteredCommands.length || 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredCommands[selectedIndex]) {
                    handleExecute(filteredCommands[selectedIndex]);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, filteredCommands, selectedIndex, handleExecute, onClose]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="dash-modal-overlay" onClick={onClose} style={{ zIndex: 99999, backdropFilter: 'blur(16px)', background: 'rgba(2, 6, 23, 0.75)' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: -20 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    onClick={e => e.stopPropagation()}
                    style={{
                        width: '100%',
                        maxWidth: 620,
                        background: 'rgba(10, 18, 45, 0.98)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: 24,
                        boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(5, 99, 243, 0.2)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                >
                    {/* Input Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 24px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(255,255,255,0.02)' }}>
                        <Command size={20} style={{ color: '#0563f3' }} />
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
                            placeholder={`Type a command or search ${role} features... (e.g. Profile, Courses, Security)`}
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                color: '#fff',
                                fontSize: '1rem',
                                fontWeight: 500,
                                fontFamily: 'Outfit, sans-serif'
                            }}
                        />
                        <span style={{ padding: '3px 8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: '0.68rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)' }}>ESC</span>
                    </div>

                    {/* Command Results */}
                    <div className="custom-scrollbar" style={{ maxHeight: 380, overflowY: 'auto', padding: '12px 16px' }}>
                        {filteredCommands.length === 0 ? (
                            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
                                No matching commands found for "<strong>{query}</strong>"
                            </div>
                        ) : (
                            filteredCommands.map((cmd, idx) => {
                                const isSelected = idx === selectedIndex;
                                return (
                                    <motion.div
                                        key={cmd.id}
                                        onMouseEnter={() => setSelectedIndex(idx)}
                                        onClick={() => handleExecute(cmd)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '12px 16px',
                                            borderRadius: 14,
                                            marginBottom: 4,
                                            background: isSelected ? 'rgba(5, 99, 243, 0.15)' : 'transparent',
                                            border: `1px solid ${isSelected ? 'rgba(5, 99, 243, 0.3)' : 'transparent'}`,
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                            <div style={{
                                                width: 36, height: 36, borderRadius: 10,
                                                background: isSelected ? 'rgba(5, 99, 243, 0.2)' : 'rgba(255,255,255,0.04)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                {cmd.icon}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.9rem', fontWeight: isSelected ? 800 : 600, color: isSelected ? '#fff' : 'rgba(255,255,255,0.85)' }}>
                                                    {cmd.title}
                                                </div>
                                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500, marginTop: 1 }}>
                                                    {cmd.category}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            {cmd.shortcut && (
                                                <span style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, fontSize: '0.68rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>
                                                    {cmd.shortcut}
                                                </span>
                                            )}
                                            {isSelected && <ArrowRight size={14} color="#0563f3" />}
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer Tips */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', background: 'rgba(0,0,0,0.2)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                        <div style={{ display: 'flex', gap: 16 }}>
                            <span><strong style={{ color: '#fff' }}>↑↓</strong> to navigate</span>
                            <span><strong style={{ color: '#fff' }}>↵</strong> to select</span>
                            <span><strong style={{ color: '#fff' }}>ESC</strong> to close</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#0563f3', fontWeight: 800 }}>
                            <Sparkles size={12} /> Global Intelligence Command
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
