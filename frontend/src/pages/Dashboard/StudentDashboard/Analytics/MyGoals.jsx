import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { usersAPI } from '../../../../services/api';
import { Target, Plus, CheckCircle, Trash2, Edit2, Calendar, Clock, Crosshair, TrendingUp, Sparkles, Zap, X } from 'lucide-react';
import toast from 'react-hot-toast';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    useEffect(() => {
        const numTarget = typeof target === 'string' ? parseInt(target.replace(/[^0-9]/g, '')) || 0 : target;
        const suffix = typeof target === 'string' && target.includes('%') ? '%' : '';
        if (!inView || numTarget === 0) {
            setVal(target === 0 ? 0 : numTarget + suffix);
            return;
        }
        let start = 0;
        const step = numTarget / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= numTarget) { setVal(numTarget + suffix); clearInterval(timer); }
            else setVal(Math.floor(start) + suffix);
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);

    return { val, ref };
}

/* ─── Premium Stat Card ─────────────────────────────────── */
const StatCard = ({ icon, label, sublabel, value, color, delay = 0, suffix = '' }) => {
    const { val, ref } = useCountUp(value);
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay, type: 'spring', stiffness: 240, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            style={{
                padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 160,
                background: `linear-gradient(145deg, ${color}12 0%, rgba(2,6,23,0.55) 100%)`,
                border: `1px solid ${color}28`,
                boxShadow: `0 12px 40px ${color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                backdropFilter: 'blur(14px)',
                position: 'relative', overflow: 'hidden',
                cursor: 'default', transition: 'all 0.25s ease'
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
            />
            <div style={{ color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>
                {icon}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                {val}{suffix}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{label}</div>
            {sublabel && <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{sublabel}</div>}
        </motion.div>
    );
};

const GoalModal = ({ isOpen, onClose, onSave, mode, initialData }) => {
    const [form, setForm] = useState({ title: '', deadline: '', done: false, progress: 0 });

    useEffect(() => {
        if (isOpen && initialData) setForm(initialData);
        else if (isOpen) setForm({ title: '', deadline: '', done: false, progress: 0 });
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.title || !form.deadline) { toast.error('Title and Target Date are required!'); return; }
        onSave(form);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="dash-modal-overlay" style={{ backdropFilter: 'blur(15px)', background: 'rgba(2, 6, 23, 0.75)' }}>
                    <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 10 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} className="dash-modal" style={{ background: 'rgba(10, 15, 35, 0.6)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.08)', borderTop: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 40px 80px rgba(0, 0, 0, 0.8), inset 0 2px 20px rgba(255,255,255,0.05)', borderRadius: 28, padding: '36px 40px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: -100, left: -100, width: 300, height: 300, background: 'radial-gradient(circle, rgba(5,99,243,0.2) 0%, transparent 70%)', pointerEvents: 'none', mixBlendMode: 'screen' }} />
                        <div style={{ position: 'absolute', bottom: -100, right: -100, width: 300, height: 300, background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)', pointerEvents: 'none', mixBlendMode: 'screen' }} />

                        <button className="dash-modal-close" onClick={onClose} style={{ position: 'absolute', top: 24, right: 24, width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', transition: 'all 0.2s', boxShadow: 'none' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.15)'; e.currentTarget.style.color = '#f43f5e'; e.currentTarget.style.borderColor = 'rgba(244,63,94,0.3)' }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}>
                            <span>✕</span>
                        </button>
                        <div className="dash-modal-title" style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: 8, background: 'linear-gradient(to right, #fff, rgba(255,255,255,0.6))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.5px' }}>{mode === 'add' ? 'Create New Goal' : 'Edit Learning Goal'}</div>
                        <div className="dash-modal-sub" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', marginBottom: 30, maxWidth: '85%' }}>Set a clear, actionable target for your learning journey and track your success.</div>

                        <form onSubmit={handleSubmit} style={{ position: 'relative', zIndex: 1 }}>
                            <div className="dash-form-group">
                                <label className="dash-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>Goal Title</label>
                                <ValidatedInput
                                    className="dash-input premium-focus"
                                    value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })}
                                    placeholder="e.g. Complete Advanced React Course"
                                    autoFocus
                                    validationType="name"
                                    style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '16px 20px', fontSize: '1rem', color: '#fff' }}
                                />
                            </div>
                            <div className="dash-form-group" style={{ marginTop: 20 }}>
                                <label className="dash-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px' }}>Target Date</label>
                                <input className="dash-input premium-focus" type="date" value={form.deadline ? form.deadline.split('T')[0] : ''} onChange={e => setForm({ ...form, deadline: e.target.value })} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '16px 20px', fontSize: '1rem', color: '#fff', colorScheme: 'dark' }} />
                            </div>
                            {mode === 'edit' && (
                                <div className="dash-form-group" style={{ marginTop: 20, padding: 20, background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px dashed rgba(255,255,255,0.1)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <label className="dash-label" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '1px', margin: 0 }}>Progress</label>
                                        <span style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--accent-primary)', textShadow: '0 0 10px rgba(5,99,243,0.5)' }}>{form.progress}%</span>
                                    </div>
                                    <input type="range" min="0" max="100" value={form.progress} onChange={e => setForm({ ...form, progress: parseInt(e.target.value) })} style={{ width: '100%', accentColor: 'var(--accent-primary)', cursor: 'ew-resize', height: 6, borderRadius: 3, outline: 'none' }} className="premium-range" />
                                    <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
                                        <label className="dash-label" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', margin: 0, padding: '8px 12px', borderRadius: 10, background: !form.done ? 'rgba(5,99,243,0.15)' : 'transparent', border: `1px solid ${!form.done ? 'rgba(5,99,243,0.3)' : 'transparent'}`, transition: 'all 0.2s' }}>
                                            <input type="radio" name="done" checked={!form.done} onChange={() => setForm({ ...form, done: false })} style={{ accentColor: '#0563f3' }} />
                                            <span style={{ color: !form.done ? '#60a5fa' : 'rgba(255,255,255,0.5)' }}>In Progress</span>
                                        </label>
                                        <label className="dash-label" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', margin: 0, padding: '8px 12px', borderRadius: 10, background: form.done ? 'rgba(16,185,129,0.15)' : 'transparent', border: `1px solid ${form.done ? 'rgba(16,185,129,0.3)' : 'transparent'}`, transition: 'all 0.2s' }}>
                                            <input type="radio" name="done" checked={form.done} onChange={() => setForm({ ...form, done: true })} style={{ accentColor: '#10b981' }} />
                                            <span style={{ color: form.done ? '#34d399' : 'rgba(255,255,255,0.5)' }}>Completed</span>
                                        </label>
                                    </div>
                                </div>
                            )}
                            <div className="dash-form-footer" style={{ marginTop: 30, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 14 }}>
                                <button type="button" className="dash-btn-outline" onClick={onClose} style={{ flex: 1, padding: '16px', borderRadius: 14, fontSize: '0.95rem', background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)' }}>Cancel</button>
                                <button type="submit" className="dash-btn-primary" style={{ flex: 1, padding: '16px', borderRadius: 14, fontSize: '0.95rem', fontWeight: 800, background: 'linear-gradient(135deg, #0563f3, #7c3aed)', boxShadow: '0 10px 25px rgba(5,99,243,0.4), inset 0 2px 10px rgba(255,255,255,0.3)' }}>{mode === 'add' ? 'Create Goal ✨' : 'Save Changes'}</button>
                            </div>
                        </form>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default function MyGoals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ isOpen: false, mode: 'add', data: null });
    const [filterBy, setFilterBy] = useState('all');

    const fetchGoals = async () => {
        try {
            const res = await usersAPI.getGoals();
            setGoals(res.data.data || res.data || []);
        } catch (err) { }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchGoals(); }, []);

    const handleSave = async (data) => {
        try {
            if (modal.mode === 'add') {
                await usersAPI.addGoal(data);
                toast.success('Goal created successfully!');
            } else {
                await usersAPI.updateGoal(data._id, data);
                toast.success('Goal updated successfully!');
            }
            fetchGoals();
            setModal({ isOpen: false, mode: 'add', data: null });
        } catch (err) { toast.error('Failed to save goal'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this goal?')) return;
        try {
            await usersAPI.deleteGoal(id);
            setGoals(goals.filter(g => g._id !== id));
            toast.success('Goal deleted');
        } catch { toast.error('Failed to delete goal'); }
    };

    const toggleComplete = async (goal) => {
        const isCompleted = goal.done;
        const updated = { ...goal, done: !isCompleted, progress: isCompleted ? (goal.progress === 100 ? 50 : goal.progress) : 100 };
        try {
            await usersAPI.updateGoal(goal._id, updated);
            setGoals(goals.map(g => g._id === goal._id ? updated : g));
            if (!isCompleted) toast.success('🎉 Goal completed! Great job!');
        } catch { toast.error('Update failed'); }
    };

    if (loading) return <DashboardLayout title="Learning Goals"><div className="premium-spinner-container"><div className="premium-spinner" /></div></DashboardLayout>;

    const completed = goals.filter(g => g.done).length;
    const active = goals.length - completed;
    const progressAvg = goals.length ? Math.round(goals.reduce((s, g) => s + (g.progress || 0), 0) / goals.length) : 0;

    const exportColumns = [
        { header: 'Goal Title', key: 'title' },
        { header: 'Type', key: (row) => row.type.charAt(0).toUpperCase() + row.type.slice(1) },
        { header: 'Status', key: (row) => row.done ? 'Completed' : 'In Progress' },
        { header: 'Progress', key: (row) => `${row.progress}%` },
        { header: 'Target Date', key: (row) => row.targetDate ? new Date(row.targetDate).toLocaleDateString() : 'N/A' },
        { header: 'Created On', key: (row) => new Date(row.createdAt).toLocaleDateString() }
    ];

    return (
        <DashboardLayout title="Learning Goals">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══ ULTRA-PREMIUM HERO BANNER — LEARNING GOALS ══ */}
                <motion.div
                    initial={{ opacity: 0, y: -24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.14) 0%, rgba(5,99,243,0.10) 55%, rgba(16,185,129,0.07) 100%)',
                        border: '1px solid rgba(245,158,11,0.18)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        flexWrap: 'nowrap', gap: 32,
                        boxShadow: '0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)',
                    }}
                >
                    {/* depth orbs */}
                    <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ position: 'absolute', top: -100, right: -100, width: 440, height: 440, background: 'radial-gradient(circle, rgba(245,158,11,0.22) 0%, transparent 70%)', pointerEvents: 'none', borderRadius: '50%' }} />
                    <motion.div animate={{ scale: [1, 1.2, 1], x: [0, -20, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
                        style={{ position: 'absolute', bottom: -80, left: -80, width: 360, height: 360, background: 'radial-gradient(circle, rgba(5,99,243,0.14) 0%, transparent 70%)', pointerEvents: 'none', borderRadius: '50%' }} />
                    <motion.div animate={{ y: [0, -25, 0], opacity: [0.06, 0.14, 0.06] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
                        style={{ position: 'absolute', top: '25%', left: '40%', width: 200, height: 200, background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', pointerEvents: 'none', borderRadius: '50%' }} />

                    {/* grid */}
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '52px 52px', pointerEvents: 'none' }} />

                    {/* rotating rings */}
                    <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                        style={{ position: 'absolute', top: -55, right: 200, width: 150, height: 150, borderRadius: '50%', border: '1px dashed rgba(245,158,11,0.2)', pointerEvents: 'none' }} />
                    <motion.div animate={{ rotate: [360, 0] }} transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
                        style={{ position: 'absolute', top: -85, right: 160, width: 220, height: 220, borderRadius: '50%', border: '1px dashed rgba(5,99,243,0.1)', pointerEvents: 'none' }} />

                    {/* particles */}
                    {[...Array(9)].map((_, i) => (
                        <motion.div key={i}
                            animate={{ y: [0, -22 - (i * 4), 0], x: [0, (i % 2 === 0 ? 11 : -11), 0], opacity: [0.2, 0.65, 0.2] }}
                            transition={{ duration: 4 + i * 0.9, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
                            style={{
                                position: 'absolute', pointerEvents: 'none',
                                left: `${7 + (i * 10)}%`, top: `${14 + (i % 4) * 20}%`,
                                width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, borderRadius: '50%',
                                background: i % 3 === 0 ? 'rgba(245,158,11,0.7)' : i % 3 === 1 ? 'rgba(5,99,243,0.6)' : 'rgba(16,185,129,0.6)',
                                boxShadow: i % 3 === 0 ? '0 0 10px rgba(245,158,11,0.5)' : i % 3 === 1 ? '0 0 10px rgba(5,99,243,0.4)' : '0 0 10px rgba(16,185,129,0.4)',
                            }} />
                    ))}

                    {/* LEFT */}
                    <div style={{ position: 'relative', zIndex: 2, flex: 1, minWidth: 260 }}>
                        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                            style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}
                        >
                            {/* Animated target icon */}
                            <div style={{ position: 'relative' }}>
                                <motion.div
                                    animate={{ rotate: [0, 360] }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                                    style={{
                                        position: 'absolute', inset: -3, borderRadius: 20,
                                        background: 'conic-gradient(from 0deg, #f59e0b, #d97706, #f59e0b)',
                                        opacity: 0.5
                                    }} />
                                <div style={{
                                    width: 50, height: 50, borderRadius: 16, position: 'relative', zIndex: 1,
                                    background: '#0a0f1d',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 8px 24px rgba(245,158,11,0.35)',
                                }}>
                                    <Target size={24} color="#fbbf24" />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '2.5px' }}>Goal Tracker</div>
                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>Set targets, crush milestones</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 12px', letterSpacing: '-1.5px', lineHeight: 1.1 }}
                        >
                            Learning
                            <span style={{ background: 'linear-gradient(135deg, #fbbf24, #60a5fa, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginLeft: 12 }}>Goals</span>
                        </motion.h1>

                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                            style={{ color: 'rgba(255,255,255,0.45)', margin: '0 0 22px', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 460 }}
                        >
                            Define clear objectives, track your daily progress, and celebrate every milestone you conquer.
                        </motion.p>

                        {/* Goal stats pills */}
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                            style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
                        >
                            {[
                                { label: 'Total Goals', value: goals.length, color: '#f59e0b' },
                                { label: 'Completed', value: completed, color: '#10b981' },
                                { label: 'Active', value: active, color: '#0563f3' },
                                { label: 'Avg Progress', value: `${progressAvg}%`, color: '#8b5cf6' },
                            ].map((s, i) => (
                                <motion.div key={i} whileHover={{ scale: 1.05, y: -2 }}
                                    style={{
                                        padding: '8px 16px', borderRadius: 12,
                                        background: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(12px)',
                                        border: `1px solid ${s.color}25`, textAlign: 'center',
                                    }}
                                >
                                    <div style={{ fontSize: '1.1rem', fontWeight: 900, color: s.color, lineHeight: 1, textShadow: `0 0 16px ${s.color}50` }}>{s.value}</div>
                                    <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: 3 }}>{s.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* RIGHT */}
                    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14, position: 'relative', zIndex: 2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
                    >
                        <div style={{ display: 'flex', gap: 10 }}>
                            <ExportMenu
                                onExportCSV={() => exportToCSV(goals, exportColumns, 'My_Learning_Goals')}
                                onExportPDF={() => exportToPDF(goals, exportColumns, 'My_Learning_Goals', 'Learning Goals & Progress Report', {
                                    stats: { enrolled: goals.length, avgScore: progressAvg, completed },
                                    stats2: { highest: goals.length ? Math.max(...goals.map(g => g.progress || 0)) : 0, totalXP: completed * 200, streak: 0 },
                                    skillRings: [
                                        { label: 'Total Goals', pct: Math.min((goals.length / 10) * 100, 100), value: String(goals.length) },
                                        { label: 'Completed', pct: goals.length ? Math.round((completed / goals.length) * 100) : 0, value: String(completed) },
                                        { label: 'Avg Progress', pct: progressAvg, value: `${progressAvg}%` },
                                    ],
                                })}
                                onExportExcel={() => exportToExcel(goals, exportColumns, 'My_Learning_Goals')}
                                onExportJSON={() => exportToJSON(goals, exportColumns, 'My_Learning_Goals')}
                                onExportPrint={() => exportToPrint(goals, exportColumns, 'Learning Goals & Progress Report')}
                                disabled={!goals.length}
                            />
                            <div style={{ position: 'relative', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '0 12px', display: 'flex', alignItems: 'center', backdropFilter: 'blur(10px)' }}>
                                <select value={filterBy} onChange={e => setFilterBy(e.target.value)}
                                    style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '0.85rem', fontWeight: 700, outline: 'none', cursor: 'pointer', appearance: 'none', padding: '14px 28px 14px 4px' }}>
                                    <option value="all" style={{ background: '#0f172a' }}>All Goals</option>
                                    <option value="active" style={{ background: '#0f172a' }}>Active Only</option>
                                    <option value="completed" style={{ background: '#0f172a' }}>Completed</option>
                                </select>
                                <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'rgba(255,255,255,0.4)' }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                </div>
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.06, boxShadow: '0 20px 50px rgba(245,158,11,0.5)', y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setModal({ isOpen: true, mode: 'add', data: null })}
                            style={{
                                padding: '16px 36px', borderRadius: 18,
                                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                border: 'none', color: '#fff', fontSize: '0.95rem', fontWeight: 900,
                                display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                                boxShadow: '0 12px 32px rgba(245,158,11,0.4)',
                                letterSpacing: '-0.2px',
                            }}
                        >
                            <motion.div animate={{ rotate: [0, 180, 360] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
                                <Plus size={18} />
                            </motion.div>
                            New Goal
                        </motion.button>

                        {/* Progress ring */}
                        <div style={{ position: 'relative', width: 72, height: 72 }}>
                            <svg width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
                                <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                                <motion.circle cx="36" cy="36" r="28" fill="none"
                                    stroke="#f59e0b" strokeWidth="6" strokeLinecap="round"
                                    strokeDasharray={176}
                                    initial={{ strokeDashoffset: 176 }}
                                    animate={{ strokeDashoffset: 176 - (progressAvg / 100) * 176 }}
                                    transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
                                    style={{ filter: 'drop-shadow(0 0 8px rgba(245,158,11,0.6))' }} />
                            </svg>
                            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#fbbf24' }}>{progressAvg}%</div>
                                <div style={{ fontSize: '0.38rem', color: 'rgba(255,255,255,0.35)', fontWeight: 700, letterSpacing: '0.5px' }}>AVG</div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Stats */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: 28 }}>
                    <StatCard icon={<Target size={24} />} label="Total Goals" sublabel="Created targets" value={goals.length} color="#f59e0b" delay={0.1} />
                    <StatCard icon={<Crosshair size={24} />} label="Active" sublabel="In progress" value={active} color="#3b82f6" delay={0.18} />
                    <StatCard icon={<CheckCircle size={24} />} label="Completed" sublabel="Achieved objectives" value={completed} color="#10b981" delay={0.26} />
                    <StatCard icon={<TrendingUp size={24} />} label="Avg Progress" sublabel="Overall completion" value={progressAvg} suffix="%" color="#8b5cf6" delay={0.34} />
                </div>

                {/* Grid */}
                {goals.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '100px 20px', background: 'rgba(255,255,255,0.01)', border: '2px dashed rgba(245,158,11,0.1)' }}>
                        <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 3, repeat: Infinity }}
                            style={{ width: 88, height: 88, borderRadius: 28, background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(245,158,11,0.03))', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28, border: '1px solid rgba(245,158,11,0.2)', boxShadow: '0 0 40px rgba(245,158,11,0.1)' }}>
                            <Target size={44} />
                        </motion.div>
                        <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.5px' }}>No Goals Yet</h3>
                        <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.45)', maxWidth: 420, margin: '0 0 32px', lineHeight: 1.7 }}>Setting clear goals keeps you focused and motivated. Start by creating your first learning objective!</p>
                        <motion.button whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}
                            className="dash-btn-primary" style={{ padding: '16px 40px', fontSize: '1rem', fontWeight: 800, background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 12px 30px rgba(245,158,11,0.35)' }}
                            onClick={() => setModal({ isOpen: true, mode: 'add', data: null })}>
                            <Zap size={18} /> Create Your First Goal
                        </motion.button>
                    </motion.div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                        <AnimatePresence>
                            {goals.filter(g => filterBy === 'all' ? true : filterBy === 'active' ? !g.done : g.done).sort((a, b) => (a.done ? 1 : -1)).map((goal, gIdx) => {
                                const isDone = goal.done;
                                const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24)) : 0;
                                const overdue = !isDone && daysLeft < 0;
                                const progressColor = isDone ? '#10b981' : overdue ? '#f43f5e' : daysLeft < 7 ? '#f59e0b' : '#0563f3';

                                return (
                                    <motion.div key={goal._id} layout
                                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                                        transition={{ delay: gIdx * 0.05, type: 'spring', stiffness: 260, damping: 22 }}
                                        whileHover={{ y: -8, boxShadow: `0 24px 48px ${progressColor}18, 0 0 0 1px ${progressColor}30` }}
                                        className="dashboard-card-premium"
                                        style={{
                                            opacity: isDone ? 0.65 : 1, transition: 'all 0.4s cubic-bezier(0.22,1,0.36,1)', padding: 28, position: 'relative', overflow: 'hidden',
                                            background: isDone ? 'rgba(16,185,129,0.03)' : `linear-gradient(135deg, ${progressColor}06 0%, rgba(255,255,255,0.01) 100%)`,
                                            borderColor: isDone ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)'
                                        }}>

                                        {/* Top accent line */}
                                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${progressColor}, ${progressColor}00)`, opacity: isDone ? 0.6 : 1 }} />

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                                            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                                                <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                                                    onClick={() => toggleComplete(goal)}
                                                    style={{ width: 28, height: 28, borderRadius: '50%', background: isDone ? '#10b981' : 'rgba(255,255,255,0.04)', border: `2px solid ${isDone ? '#10b981' : 'rgba(255,255,255,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer', flexShrink: 0, padding: 0, transition: 'all 0.25s', boxShadow: isDone ? '0 0 14px rgba(16,185,129,0.6)' : 'none' }}>
                                                    {isDone && <CheckCircle size={16} />}
                                                </motion.button>
                                                <div>
                                                    <div style={{ textDecoration: isDone ? 'line-through' : 'none', color: isDone ? 'rgba(255,255,255,0.4)' : '#fff', fontWeight: 800, fontSize: '1rem', lineHeight: 1.3, letterSpacing: '-0.2px' }}>{goal.title}</div>
                                                    {isDone && <div style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircle size={10} /> Goal Achieved!</div>}
                                                </div>
                                            </div>
                                            {!isDone && (
                                                <div style={{ display: 'flex', gap: 8 }}>
                                                    <motion.button whileHover={{ scale: 1.1, background: 'rgba(5,99,243,0.15)' }} className="table-action-btn" onClick={() => setModal({ isOpen: true, mode: 'edit', data: goal })}><Edit2 size={13} /></motion.button>
                                                    <motion.button whileHover={{ scale: 1.1, background: 'rgba(244,63,94,0.15)' }} className="table-action-btn" onClick={() => handleDelete(goal._id)}><Trash2 size={13} style={{ color: '#f43f5e' }} /></motion.button>
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.75rem', marginBottom: 24, flexWrap: 'wrap' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                                                <Calendar size={13} /> {new Date(goal.deadline || goal.createdAt).toLocaleDateString()}
                                            </div>
                                            {!isDone && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: overdue ? '#f43f5e' : daysLeft < 7 ? '#f59e0b' : 'rgba(255,255,255,0.4)', fontWeight: 700, background: overdue ? 'rgba(244,63,94,0.1)' : daysLeft < 7 ? 'rgba(245,158,11,0.1)' : 'transparent', padding: overdue || daysLeft < 7 ? '2px 8px' : 0, borderRadius: 6 }}>
                                                    <Clock size={13} /> {overdue ? 'Overdue!' : `${daysLeft}d left`}
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                            <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.8px' }}>Progress</span>
                                            <span style={{ fontSize: '0.85rem', fontWeight: 900, color: progressColor, textShadow: `0 0 12px ${progressColor}60` }}>{goal.progress || 0}%</span>
                                        </div>
                                        <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${goal.progress || 0}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}
                                                style={{ height: '100%', background: `linear-gradient(90deg, ${progressColor}cc, ${progressColor})`, borderRadius: 999, boxShadow: `0 0 10px ${progressColor}60` }} />
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}

                <GoalModal {...modal} onClose={() => setModal({ ...modal, isOpen: false })} onSave={handleSave} />
            </motion.div>
        </DashboardLayout>
    );
}
