import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X, Gift, Sparkles, Award, Shield, Check, Flame } from 'lucide-react';
import toast from 'react-hot-toast';
import { gamificationAPI } from '../../../../services/api';

const STORE_ITEMS = [
    { id: 'discount_10', title: '10% Off Any Paid Course', cost: 500, category: 'Discount', icon: '🎟️', desc: 'Apply 10% coupon on your next course purchase.' },
    { id: 'mentorship_session', title: '1-on-1 Mentorship Call (30m)', cost: 1200, category: 'Mentorship', icon: '🎓', desc: 'Direct 30-minute private advice session with senior instructor.' },
    { id: 'streak_freeze', title: 'Streak Freeze Shield', cost: 250, category: 'Power-up', icon: '🛡️', desc: 'Protects your learning streak if you miss 1 study day.' },
    { id: 'gold_badge', title: 'Gold Master Profile Ring', cost: 400, category: 'Avatar Cosmetic', icon: '👑', desc: 'Exclusive glowing gold border around your profile photo.' },
    { id: 'pro_certificate', title: 'Verified Certificate Printing', cost: 850, category: 'Certificates', icon: '📜', desc: 'Free physical copy certificate request with hologram seal.' },
];

const XpMarketplaceModal = ({ isOpen, onClose, userXp = 0, onXpSpent }) => {
    const [redeemedIds, setRedeemedIds] = useState([]);

    if (!isOpen) return null;

    const handleRedeem = async (item) => {
        if (userXp < item.cost) {
            toast.error(`You need ${item.cost - userXp} more XP to redeem this item!`, { icon: '🔒' });
            return;
        }

        try {
            setRedeemedIds(prev => [...prev, item.id]);
            toast.success(`🎉 Successfully redeemed: ${item.title}!`, { icon: '🎁', duration: 5000 });
            await gamificationAPI.addXP({ amount: -item.cost, reason: `Redeemed ${item.title}` });
            if (onXpSpent) onXpSpent(item.cost);
        } catch (e) {
            console.error(e);
            toast.error('Failed to redeem item.');
        }
    };

    return (
        <AnimatePresence>
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(2,6,23,0.85)', backdropFilter: 'blur(16px)' }}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    style={{
                        width: '100%', maxWidth: 640, background: '#090d16', border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 24, padding: '28px', position: 'relative', boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
                        maxHeight: '90vh', overflowY: 'auto'
                    }}
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        style={{
                            position: 'absolute', top: 20, right: 20, width: 34, height: 34, borderRadius: '50%',
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                        }}
                    >
                        <X size={16} />
                    </button>

                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 16, background: 'linear-gradient(135deg, #f59e0b, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 6px 20px rgba(245,158,11,0.3)' }}>
                            <ShoppingBag size={24} />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 900, color: '#fff' }}>Gamified XP Reward Store</h2>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Redeem your hard-earned XP for exclusive perks</p>
                        </div>
                    </div>

                    {/* User XP Balance Pill */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 16, padding: '14px 18px', marginBottom: 24 }}>
                        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Your Available XP Balance:</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Sparkles size={20} /> {userXp} XP
                        </div>
                    </div>

                    {/* Store Items Grid */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {STORE_ITEMS.map(item => {
                            const isRedeemed = redeemedIds.includes(item.id);
                            const canAfford = userXp >= item.cost;

                            return (
                                <div
                                    key={item.id}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
                                        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
                                        borderRadius: 16, padding: 16
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                                            {item.icon}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff' }}>{item.title}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{item.desc}</div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#f59e0b' }}>
                                            {item.cost} XP
                                        </div>
                                        <button
                                            onClick={() => handleRedeem(item)}
                                            disabled={isRedeemed}
                                            style={{
                                                padding: '6px 16px', borderRadius: 10, border: 'none',
                                                background: isRedeemed ? 'rgba(16,185,129,0.2)' : canAfford ? 'linear-gradient(135deg, #f59e0b, #ec4899)' : 'rgba(255,255,255,0.05)',
                                                color: isRedeemed ? '#10b981' : canAfford ? '#fff' : 'rgba(255,255,255,0.3)',
                                                fontSize: '0.78rem', fontWeight: 800, cursor: isRedeemed ? 'default' : 'pointer'
                                            }}
                                        >
                                            {isRedeemed ? '✓ Claimed' : 'Redeem'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default XpMarketplaceModal;
