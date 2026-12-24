import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Shield, User, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

/**
 * 🔒 AutoLock Component
 * Monitors user inactivity and locks the dashboard with a premium overlay.
 * Integrated into DashboardLayout.
 */
const AutoLock = () => {
    const { user, logout: authLogout } = useAuth();
    const [isLocked, setIsLocked] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0); // For warning
    const timerRef = useRef(null);
    const warningRef = useRef(null);

    const autoLockMinutes = parseInt(user?.preferences?.autoLockTime || '0', 10);
    const isLockEnabled = !isNaN(autoLockMinutes) && autoLockMinutes > 0;

    const handleLock = useCallback(() => {
        if (!isLocked) {
            setIsLocked(true);
            // We don't fully logout yet, just show overlay. 
            // In a real high-sec app, we might revoke the token session here.
        }
    }, [isLocked]);

    const resetTimer = useCallback(() => {
        if (isLocked) return;
        
        if (timerRef.current) clearTimeout(timerRef.current);
        if (warningRef.current) clearTimeout(warningRef.current);

        if (isLockEnabled) {
            const timeoutMs = autoLockMinutes * 60 * 1000;
            timerRef.current = setTimeout(handleLock, timeoutMs);
        }
    }, [isLockEnabled, autoLockMinutes, handleLock, isLocked]);

    useEffect(() => {
        if (!isLockEnabled) return;

        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
        events.forEach(name => document.addEventListener(name, resetTimer));
        
        resetTimer();

        return () => {
            events.forEach(name => document.removeEventListener(name, resetTimer));
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [isLockEnabled, resetTimer]);

    const handleUnlock = async () => {
        setIsLocked(false);
        resetTimer();
    };

    const handleFullLogout = () => {
        authLogout();
    };

    if (!isLocked) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 99999,
                    background: '#020617',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                }}
            >
                {/* Background effects */}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(5,99,243,0.1), transparent 70%)' }} />
                <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                    style={{ position: 'absolute', width: '120vh', height: '120vh', border: '1px solid rgba(255,255,255,0.02)', borderRadius: '50%' }} 
                />

                <motion.div
                    initial={{ scale: 0.9, y: 20, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    style={{
                        position: 'relative',
                        zIndex: 10,
                        width: '100%',
                        maxWidth: 400,
                        textAlign: 'center',
                        padding: 40
                    }}
                >
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        style={{
                            width: 80,
                            height: 80,
                            borderRadius: 24,
                            background: 'rgba(5,99,243,0.1)',
                            border: '1px solid rgba(5,99,243,0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px',
                            color: '#0563f3',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                        }}
                    >
                        <Lock size={32} />
                    </motion.div>

                    <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', margin: '0 0 12px', letterSpacing: '-1px' }}>Dashboard Locked</h2>
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 32 }}>
                        Your session was automatically secured due to inactivity.
                    </p>

                    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20, padding: '16px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}><User size={20} /></div>
                            )}
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>{user?.fullName}</div>
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>{user?.email}</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleUnlock}
                            style={{
                                background: '#0563f3',
                                color: '#fff',
                                border: 'none',
                                borderRadius: 12,
                                padding: '14px',
                                fontSize: '1rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 10,
                                boxShadow: '0 12px 24px rgba(5,99,243,0.3)'
                            }}
                        >
                            Return to Dashboard <ArrowRight size={18} />
                        </motion.button>

                        <button
                            onClick={handleFullLogout}
                            style={{
                                background: 'transparent',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'rgba(255,255,255,0.4)',
                                borderRadius: 12,
                                padding: '12px',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                marginTop: 8
                            }}
                        >
                            Log Out
                        </button>
                    </div>

                    <div style={{ marginTop: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'rgba(255,255,255,0.15)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                        <Shield size={14} /> Encrypted Session
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default AutoLock;
