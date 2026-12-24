import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Smartphone, CheckCircle, ShieldCheck, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { paymentsAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function PaymentModal({ course, onClose, onSuccess }) {
    const [selectedMethod, setSelectedMethod] = useState('evc_plus');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState('checkout'); // 'checkout' | 'processing' | 'success'
    const [txnId, setTxnId] = useState('');

    const handlePayment = async () => {
        setLoading(true);

        if (selectedMethod === 'stripe') {
            try {
                const res = await paymentsAPI.createCheckoutSession(course._id);
                if (res.data?.url) {
                    window.location.href = res.data.url;
                } else {
                    toast.error('Could not initialize Stripe Checkout');
                    setLoading(false);
                }
            } catch (err) {
                toast.error(err.response?.data?.message || 'Stripe error');
                setLoading(false);
            }
            return;
        }

        // Mobile Money or Express Direct Payment
        if ((selectedMethod === 'evc_plus' || selectedMethod === 'zaad' || selectedMethod === 'sahal') && !phoneNumber.trim()) {
            toast.error('Fadlan geli nambarkaaga telefoonka (Mobile Number)');
            setLoading(false);
            return;
        }

        setStep('processing');

        try {
            // Simulate 1.5s network delay for PIN prompt
            await new Promise((r) => setTimeout(r, 1500));

            const res = await paymentsAPI.processDirectCheckout({
                courseId: course._id,
                paymentMethod: selectedMethod,
                phoneNumber: phoneNumber.trim(),
            });

            if (res.data?.success) {
                setTxnId(res.data.data.transactionId);
                setStep('success');
                toast.success('Bixinta lacagta waa lagu guuleystay! (Payment Successful)');
                setTimeout(() => {
                    if (onSuccess) onSuccess();
                }, 2000);
            } else {
                setStep('checkout');
                toast.error(res.data?.message || 'Bixinta lacagta waa fashilantay');
            }
        } catch (err) {
            setStep('checkout');
            toast.error(err.response?.data?.message || 'Payment processing failed');
        } finally {
            setLoading(false);
        }
    };

    const paymentMethods = [
        { id: 'evc_plus', name: 'EVC Plus', provider: 'Hormuud', icon: '📱', color: '#10b981' },
        { id: 'zaad', name: 'Zaad Service', provider: 'Telesom', icon: '📲', color: '#f59e0b' },
        { id: 'sahal', name: 'Sahal Service', provider: 'Golis', icon: '⚡', color: '#0563f3' },
        { id: 'stripe', name: 'Credit / Debit Card', provider: 'Stripe Global', icon: '💳', color: '#8b5cf6' },
    ];

    return (
        <AnimatePresence>
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                {/* Backdrop */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
                    style={{ position: 'absolute', inset: 0, background: 'rgba(2, 6, 23, 0.85)', backdropFilter: 'blur(12px)' }} 
                />

                {/* Modal Window */}
                <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    style={{ position: 'relative', width: '100%', maxWidth: 520, background: 'linear-gradient(135deg, #0b1536 0%, #03081e 100%)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 30px 60px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.1)', padding: 32, color: '#fff', overflow: 'hidden' }}>

                    {/* Close Button */}
                    <button onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <X size={18} />
                    </button>

                    {step === 'checkout' && (
                        <>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                                <Sparkles size={20} color="#60a5fa" />
                                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '1px' }}>FullStack Academy Checkout</span>
                            </div>
                            <h2 style={{ fontSize: '1.4rem', fontWeight: 900, margin: '0 0 20px', color: '#fff' }}>Bixinta Lacagta Koorso (Enrollment)</h2>

                            {/* Course Summary Card */}
                            <div style={{ display: 'flex', gap: 16, padding: 16, borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: 24 }}>
                                <img src={course?.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=200&q=80'} alt={course?.title}
                                    style={{ width: 70, height: 50, borderRadius: 10, objectFit: 'cover' }} 
                                />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course?.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{course?.department} Track</div>
                                </div>
                                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#10b981' }}>${course?.price}</div>
                            </div>

                            {/* Select Payment Method */}
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', marginBottom: 12 }}>Doorogada Nidaamka Bixinta Lacagta:</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                                {paymentMethods.map((pm) => {
                                    const isSelected = selectedMethod === pm.id;
                                    return (
                                        <div key={pm.id} onClick={() => setSelectedMethod(pm.id)}
                                            style={{ padding: '14px 16px', borderRadius: 14, cursor: 'pointer', border: `1px solid ${isSelected ? pm.color : 'rgba(255,255,255,0.08)'}`, background: isSelected ? `radial-gradient(circle at 0% 0%, ${pm.color}25 0%, transparent 100%)` : 'rgba(255,255,255,0.02)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <span style={{ fontSize: '1.4rem' }}>{pm.icon}</span>
                                            <div>
                                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>{pm.name}</div>
                                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{pm.provider}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Mobile Money Number Input */}
                            {(selectedMethod === 'evc_plus' || selectedMethod === 'zaad' || selectedMethod === 'sahal') && (
                                <div style={{ marginBottom: 24 }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>
                                        Geli Nambarkaaga Telefoonka ({selectedMethod.toUpperCase()} Number):
                                    </label>
                                    <input type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="e.g. 25261XXXXXXX ama 061XXXXXXX"
                                        style={{ width: '100%', padding: '14px 18px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.95rem', fontWeight: 600, outline: 'none' }}
                                    />
                                </div>
                            )}

                            {/* Pay Button */}
                            <button onClick={handlePayment} disabled={loading}
                                style={{ width: '100%', padding: '16px', borderRadius: 14, background: 'linear-gradient(135deg, #10b981, #0563f3)', color: '#fff', border: 'none', fontSize: '1rem', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 10px 25px rgba(16,185,129,0.3)' }}>
                                <Lock size={18} />
                                Pay ${course?.price} Now
                                <ArrowRight size={18} />
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 16 }}>
                                <ShieldCheck size={14} color="#10b981" /> 256-Bit SSL Encrypted & Instant Course Access
                            </div>
                        </>
                    )}

                    {step === 'processing' && (
                        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                            <div style={{ width: 60, height: 60, borderRadius: '50%', border: '4px solid rgba(255,255,255,0.1)', borderTopColor: '#10b981', animation: 'spin 1s linear infinite', margin: '0 auto 20px' }} />
                            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', margin: '0 0 8px' }}>Processing Payment...</h3>
                            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', margin: 0 }}>Fadlan ku qeeh PIN-ka soo baxa telefoonkaaga si aad u aqbasho bixinta lacagta.</p>
                        </div>
                    )}

                    {step === 'success' && (
                        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                <CheckCircle size={48} />
                            </motion.div>
                            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '0 0 8px' }}>Waad Ku Guuleysatay! (Payment Completed)</h3>
                            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', margin: '0 0 16px' }}>Hada waad u gudbi kartaa koorsadaada.</p>
                            <div style={{ padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700, display: 'inline-block' }}>
                                Transaction ID: {txnId}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
