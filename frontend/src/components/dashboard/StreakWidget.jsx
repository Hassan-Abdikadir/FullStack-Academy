import React, { useState, useEffect, useRef } from 'react';
import { Flame, Trophy, Zap, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { triggerHaptic } from '../../utils/haptics';
import './StreakWidget.css';

const StreakWidget = () => {
    const [streakCount, setStreakCount] = useState(5); // Default 5 day streak
    const [isOpen, setIsOpen] = useState(false);
    const popoverRef = useRef(null);

    useEffect(() => {
        const saved = localStorage.getItem('user_daily_streak');
        if (saved) {
            setStreakCount(parseInt(saved, 10));
        }
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleOpen = () => {
        triggerHaptic('light');
        setIsOpen(!isOpen);
    };

    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    return (
        <div style={{ position: 'relative' }} ref={popoverRef}>
            <button className="no-gradient streak-widget-btn" onClick={toggleOpen} title="Daily Learning Streak">
                <Flame size={16} className="flame-icon-anim" />
                <span>{streakCount} Days</span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="streak-popover"
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="streak-pop-header">
                            <div className="streak-pop-flame-circle">
                                <Flame size={24} color="#f59e0b" />
                            </div>
                            <div>
                                <h4 className="streak-pop-title">{streakCount} Day Streak! 🔥</h4>
                                <p className="streak-pop-sub">Keep learning daily to boost XP!</p>
                            </div>
                        </div>

                        <div className="streak-days-grid">
                            {days.map((day, idx) => (
                                <div key={idx} className={`streak-day-box ${idx < 5 ? 'active' : ''}`}>
                                    <span>{day}</span>
                                    {idx < 5 && <Check size={10} style={{ marginTop: 2 }} />}
                                </div>
                            ))}
                        </div>

                        <div style={{
                            padding: '10px 12px',
                            borderRadius: 12,
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: '0.75rem',
                            color: 'rgba(255, 255, 255, 0.7)'
                        }}>
                            <Zap size={14} color="#3b82f6" />
                            <span>+500 Bonus XP earned this week!</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StreakWidget;
