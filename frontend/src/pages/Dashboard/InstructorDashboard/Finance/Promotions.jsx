import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Tag, Plus, Link as LinkIcon, Edit2, Trash2, Clock, CheckCircle, X, Percent, DollarSign, Copy, AlertTriangle, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import { promotionsAPI, courseAPI } from '../../../../services/api';

const EMPTY_FORM = { code: '', courseId: '', type: 'percentage', discount: '', maxUses: '100', expires: '' };

const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.09 } } };
const item    = { hidden: { opacity: 0, y: 20, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4 } } };

export default function Promotions() {
    const [coupons, setCoupons] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editCoupon, setEditCoupon] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [deleteTarget, setDeleteTarget] = useState(null);

    useEffect(() => {
        fetchPromotions();
        fetchCourses();
    }, []);

    const fetchPromotions = async () => {
        try {
            setLoading(true);
            const res = await promotionsAPI.getMy();
            if (res.data?.success) {
                setCoupons(res.data.data.map(p => ({
                    id: p._id,
                    code: p.code,
                    course: p.courseId?.title || 'All Courses',
                    courseId: p.courseId?._id || p.courseId,
                    type: p.discountType || 'percentage',
                    discount: p.discountValue,
                    uses: p.usageCount || 0,
                    maxUses: p.usageLimit || 100,
                    expires: p.expiryDate ? p.expiryDate.split('T')[0] : '',
                    status: p.isActive ? 'active' : 'expired'
                })));
            }
        } catch (error) {
            toast.error("Failed to fetch promotions");
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const res = await courseAPI.getInstructorCourses();
            if (res.data?.success) {
                setCourses(res.data.data);
            }
        } catch (error) {
            // fallback
        }
    };

    // ── Open Create
    const openCreate = () => { setEditCoupon(null); setForm(EMPTY_FORM); setShowModal(true); };

    // ── Open Edit
    const openEdit = (coupon) => {
        setEditCoupon(coupon);
        setForm({ code: coupon.code, courseId: coupon.courseId, type: coupon.type, discount: coupon.discount, maxUses: coupon.maxUses, expires: coupon.expires });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (!form.courseId && courses.length > 0) {
                form.courseId = courses[0]._id;
            }
            const payload = {
                code: form.code,
                courseId: form.courseId || courses[0]?._id,
                discountType: form.type,
                discountValue: Number(form.discount),
                expiryDate: new Date(form.expires).toISOString(),
                usageLimit: Number(form.maxUses)
            };
            const res = await promotionsAPI.create(payload);
            if (res.data?.success) {
                toast.success(`Coupon "${form.code}" created! 🎉`);
                fetchPromotions();
                setShowModal(false);
                setEditCoupon(null);
                setForm(EMPTY_FORM);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save coupon");
        }
    };

    const deleteCoupon = async (id) => {
        const c = coupons.find(c => c.id === id);
        try {
            const res = await promotionsAPI.delete(id);
            if (res.data?.success) {
                setCoupons(prev => prev.filter(c => c.id !== id));
                toast.success(`Coupon "${c?.code}" deleted!`);
                setDeleteTarget(null);
            }
        } catch (error) {
            toast.error("Failed to delete coupon");
        }
    };

    const copyLink = (code) => {
        navigator.clipboard.writeText(`https://fullstackacademy.com/checkout?code=${code}`);
        toast.success(`Promo link for ${code} copied!`);
    };

    const generateCode = () => {
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        setForm(f => ({ ...f, code: random }));
    };

    // Summary stats
    const active  = coupons.filter(c => c.status === 'active').length;
    const expired = coupons.filter(c => c.status === 'expired').length;
    const totalUses = coupons.reduce((s, c) => s + c.uses, 0);

    return (
        <DashboardLayout title="Promotions & Coupons" fullHeight>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(236,72,153,0.12) 0%, rgba(139,92,246,0.08) 60%, rgba(99,102,241,0.04) 100%)', borderColor: 'rgba(236,72,153,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, 20, 0], y: [0, -15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(236,72,153,0.18)', borderColor: 'rgba(236,72,153,0.35)', color: '#f472b6' }}>
                                <Tag size={12} />
                                <span>Marketing</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Promotions & <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #f472b6, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Coupons</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Create <strong>discount codes</strong> to drive enrollments and boost revenue.
                            </p>
                            <div className="id2-hero-actions">
                                <motion.button whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(236,72,153,0.5)' }} whileTap={{ scale: 0.95 }}
                                    className="dash-btn-primary" onClick={openCreate}
                                    style={{ background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', border: 'none' }}>
                                    <Plus size={16} strokeWidth={3} /> Create Coupon
                                </motion.button>
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(236,72,153,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Coupon Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Active Coupons', value: active, icon: <CheckCircle size={20} />, color: '#10b981' },
                                    { label: 'Expired', value: expired, icon: <Clock size={20} />, color: '#f43f5e' },
                                    { label: 'Redemptions', value: totalUses, icon: <Tag size={20} />, color: '#818cf8' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(236,72,153,0.06)', border: '1px solid rgba(236,72,153,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>AVG USAGE RATE</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#f472b6' }}>{coupons.length > 0 ? Math.round(coupons.reduce((s, c) => s + Math.min(100, (c.uses / c.maxUses) * 100), 0) / coupons.length) : 0}%</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: coupons.length > 0 ? `${Math.round(coupons.reduce((s, c) => s + Math.min(100, (c.uses / c.maxUses) * 100), 0) / coupons.length)}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #ec4899, #c084fc)', boxShadow: '0 0 8px rgba(236,72,153,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Coupon Cards ── */}
                <motion.div variants={stagger} initial="hidden" animate="visible" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px,1fr))', gap: 22 }}>
                    <AnimatePresence mode="popLayout">
                        {coupons.map(coupon => {
                            const pct = Math.min(100, Math.round((coupon.uses / coupon.maxUses) * 100));
                            const isExpired = coupon.status === 'expired' || new Date(coupon.expires) < new Date();
                            return (
                                <motion.div key={coupon.id} variants={item} layout exit={{ opacity: 0, scale: 0.92 }}
                                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                    className="dashboard-card-premium"
                                    style={{ borderColor: isExpired ? 'rgba(244,63,94,0.15)' : 'rgba(236,72,153,0.15)', position: 'relative', overflow: 'hidden' }}>

                                    {/* Grad stripe */}
                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: isExpired ? 'linear-gradient(90deg, #f43f5e, #64748b)' : 'linear-gradient(90deg, #ec4899, #8b5cf6)' }} />

                                    {/* Top Row */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                                <span style={{ fontFamily: 'monospace', fontSize: '1.4rem', fontWeight: 900, color: '#fff', letterSpacing: 2, background: 'rgba(255,255,255,0.04)', padding: '2px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)' }}>
                                                    {coupon.code}
                                                </span>
                                            </div>
                                            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>{coupon.course}</div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <motion.button whileHover={{ scale: 1.15 }} className="table-action-btn no-gradient" style={{ color: '#818cf8' }} onClick={() => openEdit(coupon)} title="Edit Coupon">
                                                <Edit2 size={13} />
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.15 }} className="table-action-btn no-gradient" style={{ color: '#f43f5e' }} onClick={() => setDeleteTarget(coupon)} title="Delete Coupon">
                                                <Trash2 size={13} />
                                            </motion.button>
                                        </div>
                                    </div>

                                    {/* Discount Badge */}
                                    <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                                        <span style={{ padding: '6px 14px', borderRadius: 10, border: '1px solid', fontWeight: 900, fontSize: '1rem', background: isExpired ? 'rgba(100,116,139,0.1)' : 'rgba(236,72,153,0.1)', borderColor: isExpired ? 'rgba(100,116,139,0.2)' : 'rgba(236,72,153,0.25)', color: isExpired ? '#64748b' : '#f472b6' }}>
                                            {coupon.type === 'percentage' ? <Percent size={13} style={{ display: 'inline', marginRight: 3 }} /> : <DollarSign size={13} style={{ display: 'inline', marginRight: 3 }} />}
                                            {coupon.type === 'percentage' ? `${coupon.discount}% OFF` : `$${coupon.discount} OFF`}
                                        </span>
                                        <span style={{ padding: '6px 14px', borderRadius: 10, background: isExpired ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.08)', border: `1px solid ${isExpired ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.15)'}`, color: isExpired ? '#f43f5e' : '#10b981', fontWeight: 800, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                                            {isExpired ? <><Clock size={11} /> Expired</> : <><CheckCircle size={11} /> Active</>}
                                        </span>
                                    </div>

                                    {/* Usage Bar */}
                                    <div style={{ marginBottom: 6 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 7 }}>
                                            <span style={{ color: 'rgba(255,255,255,0.45)', fontWeight: 700 }}>Usage</span>
                                            <span style={{ fontWeight: 900, color: '#fff' }}>{coupon.uses} / {coupon.maxUses}</span>
                                        </div>
                                        <div style={{ height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 10, overflow: 'hidden' }}>
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                                                style={{ height: '100%', background: pct >= 100 ? 'linear-gradient(90deg,#f43f5e,#e11d48)' : 'linear-gradient(90deg,#ec4899,#8b5cf6)', borderRadius: 10 }} />
                                        </div>
                                    </div>

                                    {/* Expires */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 18, fontSize: '0.76rem', color: 'rgba(255,255,255,0.35)', fontWeight: 700 }}>
                                        <Clock size={12} /> Expires: {new Date(coupon.expires).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </div>

                                    {/* Copy Link */}
                                    <motion.button whileHover={{ scale: 1.02 }} className="dash-btn-outline" style={{ width: '100%', borderRadius: 14, fontSize: '0.82rem', gap: 8, opacity: isExpired ? 0.5 : 1 }}
                                        disabled={isExpired} onClick={() => copyLink(coupon.code)}>
                                        <Copy size={14} /> Copy Promo Link
                                    </motion.button>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </motion.div>
            </motion.div>

            {/* ── Create / Edit Modal ── */}
            {document.body && createPortal(
                <AnimatePresence>
                    {showModal && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.92)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
                            onClick={() => setShowModal(false)}>
                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 16 }}
                                transition={{ type: 'spring', damping: 26, stiffness: 300 }}
                                className="dashboard-card-premium" style={{ maxWidth: 560, width: '100%', padding: 0, overflow: 'hidden', border: '1px solid rgba(236,72,153,0.2)' }}
                                onClick={e => e.stopPropagation()}>
                                <div style={{ height: 4, background: 'linear-gradient(90deg,#ec4899,#8b5cf6)' }} />
                                <div style={{ padding: '32px 36px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                                        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ background: 'rgba(236,72,153,0.12)', padding: 8, borderRadius: 11, border: '1px solid rgba(236,72,153,0.2)' }}>
                                                <Tag size={18} style={{ color: '#ec4899' }} />
                                            </div>
                                            {editCoupon ? 'Edit Coupon' : 'Create Coupon'}
                                        </h2>
                                        <button onClick={() => setShowModal(false)} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '50%', width: 32, height: 32, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <X size={15} />
                                        </button>
                                    </div>

                                    <form onSubmit={handleSave}>
                                        {/* Code */}
                                        <div className="dash-form-group" style={{ marginBottom: 16 }}>
                                            <label className="dash-label">Coupon Code</label>
                                            <div style={{ position: 'relative' }}>
                                                <ValidatedInput type="text" className="dash-input" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. SUMMER25" style={{ paddingRight: 110, fontFamily: 'monospace', fontWeight: 900, letterSpacing: 2, fontSize: '1rem' }} 
                                                    validationType="name" />
                                                <motion.button whileHover={{ scale: 1.04 }} type="button" onClick={generateCode}
                                                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', padding: '6px 12px', background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 9, color: '#ec4899', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, zIndex: 10 }}>
                                                    <Sparkles size={12} /> Generate
                                                </motion.button>
                                            </div>
                                        </div>

                                        {/* Course */}
                                        <div className="dash-form-group" style={{ marginBottom: 16 }}>
                                            <label className="dash-label">Target Course</label>
                                            <select className="dash-select" value={form.courseId} onChange={e => setForm({ ...form, courseId: e.target.value })}>
                                                {courses.map(c => (
                                                    <option key={c._id} value={c._id}>{c.title}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Type + Discount */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                            <div className="dash-form-group" style={{ margin: 0 }}>
                                                <label className="dash-label">Discount Type</label>
                                                <select className="dash-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                                                    <option value="percentage">Percentage (%)</option>
                                                    <option value="fixed">Fixed Amount ($)</option>
                                                </select>
                                            </div>
                                            <div className="dash-form-group" style={{ margin: 0 }}>
                                                <label className="dash-label">Discount Value</label>
                                                <div style={{ position: 'relative' }}>
                                                    <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', fontWeight: 900 }}>{form.type === 'percentage' ? '%' : '$'}</span>
                                                    <ValidatedInput type="text" className="dash-input" required 
                                                        validationType={form.type === 'percentage' ? 'number' : 'decimal'}
                                                        value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} style={{ paddingLeft: 32 }} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* maxUses + expires */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 28 }}>
                                            <div className="dash-form-group" style={{ margin: 0 }}>
                                                <label className="dash-label">Max Uses</label>
                                                <ValidatedInput type="text" className="dash-input" required 
                                                    validationType="number"
                                                    value={form.maxUses} onChange={e => setForm({ ...form, maxUses: e.target.value })} placeholder="e.g. 100" />
                                            </div>
                                            <div className="dash-form-group" style={{ margin: 0 }}>
                                                <label className="dash-label">Expiry Date</label>
                                                <input type="date" className="dash-input" required value={form.expires} onChange={e => setForm({ ...form, expires: e.target.value })} />
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: 12 }}>
                                            <button type="button" className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Discard</button>
                                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} type="submit" className="dash-btn-primary"
                                                style={{ flex: 1, background: 'linear-gradient(135deg,#ec4899,#8b5cf6)', border: 'none', boxShadow: '0 8px 24px rgba(236,72,153,0.3)' }}>
                                                <CheckCircle size={15} /> {editCoupon ? 'Save Changes' : 'Publish Coupon'}
                                            </motion.button>
                                        </div>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {/* ── Delete Confirm ── */}
            {document.body && createPortal(
                <AnimatePresence>
                    {deleteTarget && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.9)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                                className="dashboard-card-premium" style={{ maxWidth: 400, width: '100%', padding: 36, textAlign: 'center', border: '1px solid rgba(244,63,94,0.2)' }}>
                                <div style={{ width: 60, height: 60, borderRadius: 18, background: 'rgba(244,63,94,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', color: '#f43f5e' }}>
                                    <AlertTriangle size={26} />
                                </div>
                                <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 900, color: '#fff' }}>Delete Coupon?</h2>
                                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', marginBottom: 20 }}>Are you sure you want to delete <strong style={{ color: '#f472b6', fontFamily: 'monospace', fontSize: '1rem' }}>{deleteTarget.code}</strong>?</p>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <button className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setDeleteTarget(null)}>Cancel</button>
                                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => deleteCoupon(deleteTarget.id)}
                                        style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg,#f43f5e,#e11d48)', border: 'none', borderRadius: 14, color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                                        <Trash2 size={14} style={{ display: 'inline', marginRight: 6 }} /> Delete
                                    </motion.button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </DashboardLayout>
    );
}
