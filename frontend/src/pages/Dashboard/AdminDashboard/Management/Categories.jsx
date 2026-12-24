import React, { useState, useMemo, useEffect } from 'react';
import { adminAPI, categoriesAPI } from '../../../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Tag, Plus, Search, Edit2, Trash2, BookOpen, TrendingUp, Eye, MoreVertical, CheckCircle, XCircle, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showAdd, setShowAdd] = useState(false);
    const [newName, setNewName] = useState('');
    const [newIcon, setNewIcon] = useState('📚');
    const [editId, setEditId] = useState(null);
    const [editName, setEditName] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await categoriesAPI.getAll();
            if (res.data?.success) {
                setCategories(res.data.data.map(c => ({
                    id: c._id || c.id,
                    _id: c._id || c.id,
                    name: c.name,
                    icon: c.icon || '📚',
                    courses: c.courses || 0,
                    students: c.students || 0,
                    revenue: c.revenue || 0,
                    color: c.color || '#0563f3',
                    status: c.status || 'active'
                })));
            }
        } catch (error) {
            toast.error("Failed to fetch categories");
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase())), [categories, search]);

    const addCategory = async () => {
        if (!newName.trim()) return toast.error('Category name is required!');
        try {
            const res = await categoriesAPI.create({ name: newName, icon: newIcon, color: '#6366f1' });
            if (res.data?.success) {
                fetchData();
                setNewName(''); setShowAdd(false);
                toast.success(`Category "${newName}" created successfully!`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create category");
        }
    };

    const toggleStatus = async (cat) => {
        try {
            const newStatus = cat.status === 'active' ? 'inactive' : 'active';
            const res = await categoriesAPI.update(cat.id, { status: newStatus });
            if (res.data?.success) {
                setCategories(prev => prev.map(c => c.id === cat.id ? { ...c, status: newStatus } : c));
                toast.success('Category status updated!');
            }
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const deleteCategory = async (id, name) => {
        try {
            const res = await categoriesAPI.delete(id);
            if (res.data?.success) {
                setCategories(prev => prev.filter(c => c.id !== id));
                toast.success(`Category "${name}" deleted.`);
            }
        } catch (error) {
            toast.error("Failed to delete category");
        }
    };

    const saveEdit = async (id) => {
        if (!editName.trim()) return;
        try {
            const res = await categoriesAPI.update(id, { name: editName });
            if (res.data?.success) {
                setCategories(prev => prev.map(c => c.id === id ? { ...c, name: editName } : c));
                setEditId(null); toast.success('Category updated!');
            }
        } catch (error) {
            toast.error("Failed to edit category");
        }
    };

    return (
        <DashboardLayout title="Categories Management" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#93c5fd', borderColor: 'rgba(5,99,243,0.3)', background: 'rgba(5,99,243,0.15)' }}><Tag size={14} /> Taxonomy</span>
                            <h1 className="ad-hero-title">Taxonomy & Content</h1>
                            <p className="ad-hero-sub">Structure your course catalog with high-performance categories</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center' }}>
                                <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} className="dash-btn-primary" onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 44, padding: '0 20px', fontSize: '0.88rem', fontWeight: 900 }}>
                                    <Plus size={18} /> Add New Realm
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 340 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Metrics</div>
                                <Tag size={16} color="#0563f3" />
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                                <div style={{ fontSize: '3rem', fontWeight: 950, color: '#fff', lineHeight: 1, letterSpacing: '-2px' }}>{categories.length}</div>
                                <div style={{ paddingBottom: 6 }}>
                                    <div style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><TrendingUp size={14} /> {categories.filter(c => c.status === 'active').length} Operational</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Total Courses</div>
                                    <div style={{ fontSize: '1.2rem', color: '#8b5cf6', fontWeight: 900, margin: 0 }}>{categories.reduce((a, c) => a + c.courses, 0)}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Active Students</div>
                                    <div style={{ fontSize: '1.2rem', color: '#f59e0b', fontWeight: 900, margin: 0 }}>{categories.reduce((a, c) => a + c.students, 0).toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Management Utilities */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24 }}>
                    <div style={{ position: 'relative', width: '100%', maxWidth: 450 }}>
                        <Search size={18} style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <ValidatedInput
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Find realms by name or property..."
                            className="dash-input"
                            style={{ paddingLeft: 54, height: 48, fontSize: '0.95rem', background: 'rgba(255,255,255,0.03)' }}
                            validationType="name"
                        />
                    </div>
                </div>

                {/* Add Modal Layer */}
                <AnimatePresence>
                    {showAdd && (
                        <motion.div initial={{ opacity: 0, y: -20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.98 }} className="dashboard-card-premium" style={{ background: 'rgba(5,99,243,0.08)', borderColor: 'rgba(5,99,243,0.3)', padding: 24, borderRadius: 24 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <h3 style={{ margin: 0, color: '#fff', fontWeight: 900, fontSize: '1.2rem', letterSpacing: '-0.5px' }}>Initialize New Realm</h3>
                                <button onClick={() => setShowAdd(false)} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}>Cancel</button>
                            </div>
                            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                                <div style={{ position: 'relative' }}>
                                    <input value={newIcon} onChange={e => setNewIcon(e.target.value)} placeholder="📚" className="dash-input" style={{ width: 70, height: 52, textAlign: 'center', fontSize: '1.8rem', background: 'rgba(0,0,0,0.2)' }} maxLength={2} />
                                    <div style={{ position: 'absolute', top: -8, right: -8, width: 18, height: 18, borderRadius: '50%', background: '#0563f3', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem' }}><Tag size={8} /></div>
                                </div>
                                <ValidatedInput value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g., Quantum Computing" className="dash-input" style={{ flex: 1, minWidth: 280, height: 52 }} onKeyDown={e => e.key === 'Enter' && addCategory()}
                                    validationType="name" />
                                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="dash-btn-primary" onClick={addCategory} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 52, padding: '0 24px', fontWeight: 900 }}>
                                    <Plus size={18} /> Initialize Realm
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Realm Grid */}
                {loading ? (
                    <div style={{ padding: 120, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontWeight: 800, letterSpacing: '2px' }}>
                        <div className="loader-ring" style={{ margin: '0 auto 24px' }} />
                        SYNCHRONIZING CONTENT REALMS...
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 24 }}>
                        <AnimatePresence>
                            {filtered.map((c, i) => (
                                <motion.div key={c.id} className="dashboard-card-premium" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }}
                                    whileHover={{ y: -8, borderColor: c.color + '40', boxShadow: `0 20px 40px -10px ${c.color}15` }} style={{ borderColor: 'rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden' }}>

                                    {/* Subtle Realm Glow */}
                                    <div style={{ position: 'absolute', top: -40, right: -40, width: 140, height: 140, borderRadius: '50%', background: c.color, opacity: 0.04, filter: 'blur(50px)', pointerEvents: 'none' }} />

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                            <div style={{ width: 64, height: 64, borderRadius: 20, background: c.color + '18', border: `1px solid ${c.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', boxShadow: `0 8px 20px ${c.color}20` }}>{c.icon}</div>
                                            <div>
                                                {editId === c.id ? (
                                                    <div style={{ display: 'flex', gap: 8 }}>
                                                        <ValidatedInput value={editName} onChange={e => setEditName(e.target.value)} className="dash-input" style={{ padding: '6px 14px', fontSize: '0.95rem', height: 38, width: 180 }} onKeyDown={e => e.key === 'Enter' && saveEdit(c.id)} autoFocus
                                                            validationType="name" />
                                                        <button className="dash-btn-primary" style={{ width: 40, height: 38, padding: 0 }} onClick={() => saveEdit(c.id)}><CheckCircle size={16} /></button>
                                                    </div>
                                                ) : (
                                                    <div style={{ fontWeight: 950, color: '#fff', fontSize: '1.25rem', letterSpacing: '-0.5px' }}>{c.name}</div>
                                                )}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                                                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: c.status === 'active' ? '#10b981' : 'rgba(255,255,255,0.2)' }} />
                                                    <span style={{ fontSize: '0.7rem', fontWeight: 900, color: c.status === 'active' ? '#10b981' : 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px' }}>{c.status} realm</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className="table-action-btn no-gradient" style={{ width: 36, height: 36, borderRadius: 10 }} onClick={() => { setEditId(c.id); setEditName(c.name); }}><Edit2 size={14} /></button>
                                            {c.name !== 'Uncategorized' && (
                                                <button className="table-action-btn no-gradient" style={{ width: 36, height: 36, borderRadius: 10, color: '#f43f5e', background: 'rgba(244,63,94,0.05)' }} onClick={() => deleteCategory(c.id, c.name)}><Trash2 size={14} /></button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Realm Stats Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 20 }}>
                                        {[
                                            { l: 'Courses', v: c.courses, c: '#8b5cf6', i: <BookOpen size={12} /> },
                                            { l: 'Enrolled', v: (c.students || 0).toLocaleString(), c: '#0563f3', i: <Users size={12} /> },
                                            { l: 'Value', v: `$${(c.revenue || 0).toLocaleString()}`, c: '#10b981', i: <TrendingUp size={12} /> },
                                        ].map((s, si) => (
                                            <div key={si} style={{ textAlign: 'center', padding: '14px 8px', background: 'rgba(255,255,255,0.03)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                                                <div style={{ fontSize: '1rem', fontWeight: 950, color: '#fff', marginBottom: 4 }}>{s.v}</div>
                                                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                                                    {s.i} {s.l}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Command */}
                                    <motion.button whileHover={{ y: -2, background: c.status === 'active' ? 'rgba(244,63,94,0.12)' : 'rgba(16,185,129,0.12)' }} onClick={() => toggleStatus(c)} style={{ width: '100%', height: 46, borderRadius: 16, background: c.status === 'active' ? 'rgba(244,63,94,0.06)' : 'rgba(16,185,129,0.06)', border: `1px solid ${c.status === 'active' ? 'rgba(244,63,94,0.15)' : 'rgba(16,185,129,0.15)'}`, color: c.status === 'active' ? '#f43f5e' : '#10b981', fontSize: '0.85rem', fontWeight: 900, cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                                        {c.status === 'active' ? <XCircle size={16} /> : <CheckCircle size={16} />}
                                        {c.status === 'active' ? 'Deactivate Content Realm' : 'Authorize Content Realm'}
                                    </motion.button>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {!loading && filtered.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: 120, textAlign: 'center', background: 'rgba(255,255,255,0.01)', borderRadius: 32, border: '1px dashed rgba(255,255,255,0.08)' }}>
                        <Tag size={64} style={{ opacity: 0.05, margin: '0 auto 24px', display: 'block' }} />
                        <p style={{ margin: 0, fontWeight: 950, color: 'rgba(255,255,255,0.3)', fontSize: '1.2rem', letterSpacing: '1px' }}>NO CONTENT REALMS DETECTED</p>
                        <p style={{ margin: '12px 0 0', color: 'rgba(255,255,255,0.15)', fontSize: '0.9rem' }}>Initialize your first category realm to organize your curriculum.</p>
                    </motion.div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
