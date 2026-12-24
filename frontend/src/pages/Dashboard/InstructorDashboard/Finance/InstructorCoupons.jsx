import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    Tag, Plus, Trash2, CheckCircle, Percent, Clock, 
    Copy, ToggleLeft, ToggleRight, Sparkles, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function InstructorCoupons() {
    const [coupons, setCoupons] = useState([
        {
            id: 1,
            code: 'FULLSTACK2026',
            discountPercent: 25,
            maxUses: 100,
            usedCount: 42,
            expiryDate: '2026-12-31',
            isActive: true,
            course: 'Full-Stack MERN Architecture'
        },
        {
            id: 2,
            code: 'AISUMMER20',
            discountPercent: 20,
            maxUses: 50,
            usedCount: 50,
            expiryDate: '2026-08-30',
            isActive: false,
            course: 'AI & Neural Networks'
        }
    ]);

    const [showModal, setShowModal] = useState(false);
    const [newCoupon, setNewCoupon] = useState({ code: '', discountPercent: 20, maxUses: 100, expiryDate: '2026-12-31', course: 'All Courses' });

    const handleCreate = (e) => {
        e.preventDefault();
        if (!newCoupon.code) { toast.error('Code is required'); return; }
        const created = {
            id: Date.now(),
            ...newCoupon,
            code: newCoupon.code.toUpperCase().replace(/\s+/g, ''),
            usedCount: 0,
            isActive: true
        };
        setCoupons([created, ...coupons]);
        setShowModal(false);
        setNewCoupon({ code: '', discountPercent: 20, maxUses: 100, expiryDate: '2026-12-31', course: 'All Courses' });
        toast.success('Promo Coupon created! 🏷️');
    };

    const toggleStatus = (id) => {
        setCoupons(prev => prev.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c));
        toast.success('Coupon status updated');
    };

    const copyCode = (code) => {
        navigator.clipboard.writeText(code);
        toast.success(`Copied code: ${code}`);
    };

    return (
        <DashboardLayout title="Coupons & Discounts">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.14) 0%, rgba(99,102,241,0.1) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(16,185,129,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                <Tag size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#10b981', textTransform: 'uppercase', letterSpacing: '2px' }}>Promotions Engine</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Course Coupon Generator
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Generate promotional discount codes, manage redemption limits, and boost student enrollments.
                        </p>
                    </div>

                    <button onClick={() => setShowModal(true)} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #10b981, #6366f1)', border: 'none' }}>
                        <Plus size={18} /> Create Coupon
                    </button>
                </motion.div>

                {/* ══ COUPONS LIST ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                    {coupons.map(c => (
                        <div key={c.id} className="dashboard-card-premium" style={{ border: `1px solid ${c.isActive ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#10b981', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    {c.code}
                                    <button onClick={() => copyCode(c.code)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: 2 }}>
                                        <Copy size={14} />
                                    </button>
                                </div>
                                <span style={{ padding: '4px 10px', borderRadius: 8, background: c.isActive ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)', color: c.isActive ? '#10b981' : 'rgba(255,255,255,0.4)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    {c.isActive ? 'ACTIVE' : 'INACTIVE'}
                                </span>
                            </div>

                            <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', marginBottom: 12 }}>
                                Discount: <strong style={{ color: '#fff' }}>{c.discountPercent}% OFF</strong>
                            </div>

                            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: 16 }}>
                                Course: {c.course}<br />
                                Redeemed: {c.usedCount} / {c.maxUses} times<br />
                                Expires: {c.expiryDate}
                            </div>

                            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <button onClick={() => toggleStatus(c.id)} className="dash-btn-outline" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
                                    Toggle {c.isActive ? 'Disable' : 'Enable'}
                                </button>
                                <button onClick={() => setCoupons(coupons.filter(item => item.id !== c.id))} className="dash-btn-danger" style={{ padding: '6px 12px' }}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ══ MODAL ══ */}
                <AnimatePresence>
                    {showModal && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div onClick={() => setShowModal(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }} />
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                style={{ width: '100%', maxWidth: 480, background: '#0a0f1d', borderRadius: 28, border: '1px solid rgba(255,255,255,0.1)', padding: 32, position: 'relative', zIndex: 1 }}
                            >
                                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: 16 }}>Create Promo Coupon</h2>
                                <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    <div className="dash-form-group">
                                        <label className="dash-label">Coupon Code (Uppercase)</label>
                                        <input type="text" className="dash-input" placeholder="e.g. SUMMER50" value={newCoupon.code} onChange={e => setNewCoupon({ ...newCoupon, code: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                        <div className="dash-form-group">
                                            <label className="dash-label">Discount (%)</label>
                                            <input type="number" className="dash-input" min={5} max={90} value={newCoupon.discountPercent} onChange={e => setNewCoupon({ ...newCoupon, discountPercent: parseInt(e.target.value) })} />
                                        </div>
                                        <div className="dash-form-group">
                                            <label className="dash-label">Max Redemptions</label>
                                            <input type="number" className="dash-input" value={newCoupon.maxUses} onChange={e => setNewCoupon({ ...newCoupon, maxUses: parseInt(e.target.value) })} />
                                        </div>
                                    </div>
                                    <div className="dash-form-group">
                                        <label className="dash-label">Expiry Date</label>
                                        <input type="date" className="dash-input" value={newCoupon.expiryDate} onChange={e => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 10 }}>
                                        <button type="button" onClick={() => setShowModal(false)} className="dash-btn-outline">Cancel</button>
                                        <button type="submit" className="dash-btn-primary">Generate Code</button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </motion.div>
        </DashboardLayout>
    );
}
