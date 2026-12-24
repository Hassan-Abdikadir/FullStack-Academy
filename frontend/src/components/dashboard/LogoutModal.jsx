import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, X, Shield, GraduationCap, Zap, Lock, Activity, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';

/* ═════════════════════════════════════════════════════════════════
   ULTRA-PREMIUM 2026 LOGOUT CONFIRMATION MODAL
   Designed for FullStack Academy across Student, Instructor & Admin
   ═════════════════════════════════════════════════════════════════ */

const LogoutModal = ({ isOpen, onClose, onConfirm, user }) => {
    if (!isOpen) return null;

    const initials = user?.fullName
        ? user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : 'U';

    const role = user?.role || 'student';

    /* Role specific color tokens & badges */
    const roleMeta = {
        admin: {
            label: 'Admin Portal',
            badgeColor: '#f97316',
            badgeBg: 'rgba(249, 115, 22, 0.15)',
            borderGlow: 'rgba(249, 115, 22, 0.4)',
            icon: <Shield size={13} />,
            gradient: 'linear-gradient(135deg, #f97316 0%, #ea580c 50%, #c2410c 100%)'
        },
        instructor: {
            label: 'Instructor Portal',
            badgeColor: '#6366f1',
            badgeBg: 'rgba(99, 102, 241, 0.15)',
            borderGlow: 'rgba(99, 102, 241, 0.4)',
            icon: <GraduationCap size={13} />,
            gradient: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #4338ca 100%)'
        },
        student: {
            label: 'Student Portal',
            badgeColor: '#0563f3',
            badgeBg: 'rgba(5, 99, 243, 0.15)',
            borderGlow: 'rgba(5, 99, 243, 0.4)',
            icon: <Zap size={13} />,
            gradient: 'linear-gradient(135deg, #0563f3 0%, #2563eb 50%, #1d4ed8 100%)'
        }
    }[role] || {
        label: 'User Session',
        badgeColor: '#0563f3',
        badgeBg: 'rgba(5, 99, 243, 0.15)',
        borderGlow: 'rgba(5, 99, 243, 0.4)',
        icon: <Zap size={13} />,
        gradient: 'linear-gradient(135deg, #0563f3 0%, #2563eb 100%)'
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="logout-modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={onClose}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 99999,
                        background: 'rgba(2, 6, 23, 0.85)',
                        backdropFilter: 'blur(24px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 20,
                    }}
                >
                    {/* Ambient Glow Background Orbs */}
                    <div style={{
                        position: 'absolute',
                        width: 320,
                        height: 320,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(244, 63, 94, 0.25) 0%, rgba(225, 29, 72, 0.08) 50%, transparent 80%)',
                        filter: 'blur(50px)',
                        pointerEvents: 'none',
                        animation: 'logoutGlowPulse 4s ease-in-out infinite alternate',
                    }} />

                    <div style={{
                        position: 'absolute',
                        width: 280,
                        height: 280,
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${roleMeta.borderGlow} 0%, transparent 70%)`,
                        filter: 'blur(60px)',
                        transform: 'translate(60px, -60px)',
                        pointerEvents: 'none',
                    }} />

                    {/* Main Dialog Card */}
                    <motion.div
                        key="logout-modal-card"
                        initial={{ opacity: 0, scale: 0.85, y: 30, rotateX: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                        exit={{ opacity: 0, scale: 0.88, y: 20, rotateX: -5 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                        onClick={e => e.stopPropagation()}
                        style={{
                            position: 'relative',
                            width: '100%',
                            maxWidth: 440,
                            background: 'rgba(7, 12, 34, 0.95)',
                            border: '1px solid rgba(244, 63, 94, 0.3)',
                            borderRadius: 32,
                            overflow: 'hidden',
                            boxShadow: '0 50px 120px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.05), 0 0 80px rgba(244, 63, 94, 0.12)',
                        }}
                    >
                        {/* Glowing Multi-Color Flowing Accent Bar */}
                        <div className="logout-animated-top-bar" />

                        {/* Close Cross Top Right */}
                        <button
                            className="no-gradient logout-close-btn"
                            onClick={onClose}
                            title="Close"
                        >
                            <X size={16} />
                        </button>

                        {/* Content Wrap */}
                        <div style={{ padding: '36px 32px 32px', textAlign: 'center', position: 'relative', zIndex: 2 }}>

                            {/* Hexagon Cyber Icon Container */}
                            <div className="logout-icon-container">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                                    className="logout-spin-ring"
                                />
                                <motion.div
                                    initial={{ scale: 0.6, rotate: -15 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.1 }}
                                    className="logout-icon-inner"
                                >
                                    <LogOut size={34} color="#f43f5e" style={{ filter: 'drop-shadow(0 0 8px rgba(244, 63, 94, 0.8))' }} />
                                </motion.div>
                            </div>

                            {/* Headline */}
                            <motion.h3
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.12 }}
                                style={{
                                    fontSize: '1.45rem',
                                    fontWeight: 900,
                                    color: '#fff',
                                    margin: '0 0 8px',
                                    letterSpacing: '-0.5px',
                                    fontFamily: 'Outfit, sans-serif',
                                }}
                            >
                                Sign Out of Session?
                            </motion.h3>

                            {/* Subtitle */}
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 }}
                                style={{
                                    fontSize: '0.88rem',
                                    color: 'rgba(255, 255, 255, 0.55)',
                                    margin: '0 0 8px',
                                    lineHeight: 1.5,
                                    fontFamily: 'Outfit, sans-serif',
                                }}
                            >
                                You are about to end your active <span style={{
                                    color: roleMeta.badgeColor,
                                    fontWeight: 800,
                                    textTransform: 'capitalize',
                                    background: roleMeta.badgeBg,
                                    padding: '2px 8px',
                                    borderRadius: 6,
                                    border: `1px solid ${roleMeta.badgeColor}30`,
                                }}>{role}</span> session.
                            </motion.p>

                            <p style={{
                                fontSize: '0.78rem',
                                color: 'rgba(255, 255, 255, 0.35)',
                                margin: '0 0 24px',
                                lineHeight: 1.4,
                            }}>
                                Any unsaved changes will be lost. You will be redirected to the login page.
                            </p>

                            {/* User Dossier Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.18 }}
                                className="logout-user-card"
                            >
                                {/* Glowing Avatar */}
                                <div className="logout-user-avatar" style={{ background: roleMeta.gradient, boxShadow: `0 6px 20px ${roleMeta.badgeColor}40` }}>
                                    {user?.avatar ? (
                                        <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <span>{initials}</span>
                                    )}
                                </div>

                                {/* User Details */}
                                <div style={{ textAlign: 'left', flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {user?.fullName || 'FullStack User'}
                                    </div>
                                    <div style={{ fontSize: '0.74rem', color: 'rgba(255, 255, 255, 0.4)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {user?.email || 'user@fullstack.edu'}
                                    </div>
                                </div>

                                {/* Live Status Indicator */}
                                <div className="logout-status-pill">
                                    <span className="logout-status-dot" />
                                    ACTIVE
                                </div>
                            </motion.div>

                            {/* Security Telemetry Badge */}
                            <div className="logout-telemetry-strip">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Lock size={12} color="#10b981" />
                                    <span>256-BIT ENCRYPTED</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <Activity size={12} color={roleMeta.badgeColor} />
                                    <span>{roleMeta.label}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
                                {/* Cancel Button */}
                                <motion.button
                                    whileHover={{ scale: 1.03, y: -2 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={onClose}
                                    className="no-gradient logout-cancel-btn"
                                >
                                    <X size={16} strokeWidth={2.5} className="logout-cancel-icon" />
                                    <span>Cancel</span>
                                </motion.button>

                                {/* Sign Out Button */}
                                <motion.button
                                    whileHover={{ scale: 1.03, y: -2 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={onConfirm}
                                    className="no-gradient logout-confirm-btn"
                                >
                                    <LogOut size={16} strokeWidth={2.5} className="logout-signout-icon" />
                                    <span>Yes, Sign Out</span>
                                </motion.button>
                            </div>

                        </div>
                    </motion.div>

                    {/* Integrated Styles */}
                    <style>{`
                        @keyframes logoutGlowPulse {
                            0% { transform: scale(1); opacity: 0.6; }
                            100% { transform: scale(1.15); opacity: 0.9; }
                        }
                        
                        .logout-animated-top-bar {
                            height: 4px;
                            width: 100%;
                            background: linear-gradient(90deg, #f43f5e 0%, #fb923c 33%, #8b5cf6 66%, #f43f5e 100%);
                            background-size: 300% 100%;
                            animation: logoutGradientShift 4s linear infinite;
                        }
                        
                        @keyframes logoutGradientShift {
                            0% { background-position: 0% 50%; }
                            100% { background-position: 300% 50%; }
                        }

                        .logout-close-btn {
                            position: absolute;
                            top: 18px;
                            right: 18px;
                            width: 32px;
                            height: 32px;
                            border-radius: 50%;
                            background: rgba(255, 255, 255, 0.05);
                            border: 1px solid rgba(255, 255, 255, 0.1);
                            color: rgba(255, 255, 255, 0.5);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            cursor: pointer;
                            transition: all 0.2s ease;
                            z-index: 10;
                            box-shadow: none !important;
                        }
                        .logout-close-btn:hover {
                            background: rgba(244, 63, 94, 0.2);
                            border-color: rgba(244, 63, 94, 0.4);
                            color: #f43f5e;
                            transform: rotate(90deg);
                        }

                        .logout-icon-container {
                            position: relative;
                            width: 84px;
                            height: 84px;
                            margin: 0 auto 20px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        }

                        .logout-spin-ring {
                            position: absolute;
                            inset: -4px;
                            border-radius: 28px;
                            border: 2px dashed rgba(244, 63, 94, 0.4);
                            pointer-events: none;
                        }

                        .logout-icon-inner {
                            width: 76px;
                            height: 76px;
                            border-radius: 24px;
                            background: linear-gradient(135deg, rgba(244, 63, 94, 0.22) 0%, rgba(225, 29, 72, 0.1) 100%);
                            border: 1px solid rgba(244, 63, 94, 0.35);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            box-shadow: 0 10px 30px rgba(244, 63, 94, 0.25), inset 0 0 20px rgba(244, 63, 94, 0.15);
                        }

                        .logout-user-card {
                            display: flex;
                            align-items: center;
                            gap: 12px;
                            padding: 12px 16px;
                            background: rgba(255, 255, 255, 0.03);
                            border: 1px solid rgba(255, 255, 255, 0.08);
                            border-radius: 18px;
                            margin-bottom: 12px;
                            backdrop-filter: blur(10px);
                            transition: all 0.25s ease;
                        }
                        .logout-user-card:hover {
                            background: rgba(255, 255, 255, 0.05);
                            border-color: rgba(255, 255, 255, 0.15);
                        }

                        .logout-user-avatar {
                            width: 44px;
                            height: 44px;
                            border-radius: 14px;
                            overflow: hidden;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: #fff;
                            font-weight: 900;
                            font-size: 1rem;
                            flex-shrink: 0;
                            border: 1px solid rgba(255, 255, 255, 0.2);
                        }

                        .logout-status-pill {
                            display: flex;
                            align-items: center;
                            gap: 5px;
                            padding: 3px 10px;
                            border-radius: 20px;
                            background: rgba(16, 185, 129, 0.12);
                            border: 1px solid rgba(16, 185, 129, 0.25);
                            color: #10b981;
                            font-size: 0.65rem;
                            font-weight: 800;
                            letter-spacing: 0.5px;
                            flex-shrink: 0;
                        }

                        .logout-status-dot {
                            width: 6px;
                            height: 6px;
                            border-radius: 50%;
                            background: #10b981;
                            box-shadow: 0 0 8px #10b981;
                            animation: logoutPulseDot 2s infinite;
                        }

                        @keyframes logoutPulseDot {
                            0%, 100% { opacity: 1; transform: scale(1); }
                            50% { opacity: 0.4; transform: scale(0.8); }
                        }

                        .logout-telemetry-strip {
                            display: flex;
                            align-items: center;
                            justify-content: space-between;
                            padding: 8px 14px;
                            background: rgba(0, 0, 0, 0.25);
                            border-radius: 12px;
                            border: 1px solid rgba(255, 255, 255, 0.04);
                            font-size: 0.68rem;
                            font-weight: 700;
                            color: rgba(255, 255, 255, 0.45);
                            letter-spacing: 0.5px;
                        }

                        .logout-cancel-btn {
                            flex: 1;
                            height: 52px;
                            border-radius: 16px;
                            background: rgba(255, 255, 255, 0.04);
                            border: 1px solid rgba(255, 255, 255, 0.12);
                            color: rgba(255, 255, 255, 0.75);
                            cursor: pointer;
                            font-size: 0.92rem;
                            font-weight: 700;
                            font-family: 'Outfit', sans-serif;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 8px;
                            transition: all 0.25s ease;
                            box-shadow: none !important;
                        }
                        .logout-cancel-btn:hover {
                            background: rgba(255, 255, 255, 0.09);
                            border-color: rgba(255, 255, 255, 0.25);
                            color: #fff;
                        }
                        .logout-cancel-btn:hover .logout-cancel-icon {
                            transform: rotate(90deg);
                            transition: transform 0.25s ease;
                        }

                        .logout-confirm-btn {
                            flex: 1.1;
                            height: 52px;
                            border-radius: 16px;
                            background: linear-gradient(135deg, #f43f5e 0%, #e11d48 50%, #be123c 100%);
                            border: 1px solid rgba(244, 63, 94, 0.5);
                            color: #fff;
                            cursor: pointer;
                            font-size: 0.92rem;
                            font-weight: 800;
                            font-family: 'Outfit', sans-serif;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 8px;
                            transition: all 0.25s ease;
                            box-shadow: 0 10px 30px rgba(244, 63, 94, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
                        }
                        .logout-confirm-btn:hover {
                            background: linear-gradient(135deg, #fb7185 0%, #f43f5e 50%, #e11d48 100%);
                            box-shadow: 0 16px 40px rgba(244, 63, 94, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.35);
                            border-color: rgba(244, 63, 94, 0.8);
                        }
                        .logout-confirm-btn:hover .logout-signout-icon {
                            transform: translateX(4px);
                            transition: transform 0.25s ease;
                        }
                    `}</style>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default LogoutModal;
