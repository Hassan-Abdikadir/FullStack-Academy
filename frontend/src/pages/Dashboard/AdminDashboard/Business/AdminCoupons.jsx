import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    Ticket, Plus, Trash2, CheckCircle, Percent, 
    Copy, Sparkles, ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import { promotionsAPI } from '../../../../services/api';

export default function AdminCoupons() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCoupons();
    }, []);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const res = await promotionsAPI.getAll();
            if (res.data?.success) {
                setCoupons(res.data.data.map(p => ({
                    id: p._id,
                    code: p.code,
                    discountPercent: p.discountValue,
                    maxUses: p.usageLimit || 100,
                    usedCount: p.usageCount || 0,
                    expiryDate: new Date(p.expiryDate).toLocaleDateString(),
                    status: p.isActive ? 'Active' : 'Expired'
                })));
            }
        } catch (error) {
            toast.error("Failed to fetch promotions");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, code) => {
        try {
            const res = await promotionsAPI.delete(id);
            if (res.data?.success) {
                setCoupons(prev => prev.filter(c => c.id !== id));
                toast.success(`Deleted coupon ${code}`);
            }
        } catch (error) {
            toast.error("Failed to delete coupon");
        }
    };

    const handleCreateCoupon = async () => {
        const code = `GLOBAL${Math.floor(1000 + Math.random() * 9000)}`;
        try {
            const expiry = new Date();
            expiry.setMonth(expiry.getMonth() + 6);
            const res = await promotionsAPI.create({
                code,
                discountType: 'percentage',
                discountValue: 30,
                expiryDate: expiry.toISOString(),
                usageLimit: 500
            });
            if (res.data?.success) {
                toast.success(`Generated global admin coupon: ${code}`, { icon: '🎟️' });
                fetchCoupons();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create coupon");
        }
    };

    return (
        <DashboardLayout title="System Coupons">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(236,72,153,0.14) 0%, rgba(139,92,246,0.1) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(236,72,153,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(236,72,153,0.15)', border: '1px solid rgba(236,72,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899' }}>
                                <Ticket size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#f472b6', textTransform: 'uppercase', letterSpacing: '2px' }}>Platform Promotions</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Global Coupons &amp; Discounts
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Create and manage platform-wide discount codes applied across all courses and categories.
                        </p>
                    </div>

                    <button onClick={handleCreateCoupon} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none' }}>
                        <Plus size={18} /> Add Global Coupon
                    </button>
                </motion.div>

                {/* ══ COUPONS TABLE ══ */}
                <div className="dashboard-card-premium">
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Code</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Discount</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Uses</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Expires</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700 }}>Status</th>
                                    <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {coupons.map(c => (
                                    <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                        <td style={{ padding: '16px', fontSize: '0.95rem', fontWeight: 900, color: '#ec4899' }}>{c.code}</td>
                                        <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 800, color: '#10b981' }}>{c.discountPercent}% OFF</td>
                                        <td style={{ padding: '16px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)' }}>{c.usedCount} / {c.maxUses}</td>
                                        <td style={{ padding: '16px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{c.expiryDate}</td>
                                        <td style={{ padding: '16px' }}>
                                            <span style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontSize: '0.72rem', fontWeight: 800 }}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px', textAlign: 'right' }}>
                                            <button onClick={() => handleDelete(c.id, c.code)} className="dash-btn-danger" style={{ padding: '6px 12px' }}>
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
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
