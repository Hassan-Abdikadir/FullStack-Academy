import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, CheckCircle2, Sparkles, Trophy, Flame, ArrowRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { gamificationAPI } from '../../../../services/api';

const INITIAL_QUESTS = [
    { id: 1, title: 'Complete 2 Video Lessons', desc: 'Finish 2 course video lessons today', progress: 2, total: 2, xp: 50, claimed: false, icon: '🎬' },
    { id: 2, title: 'Score 80%+ on a Practice Quiz', desc: 'Test your knowledge on any topic', progress: 1, total: 1, xp: 100, claimed: false, icon: '🎯' },
    { id: 3, title: 'Deep Work Focus for 25 Mins', desc: 'Use Pomodoro timer for focus study', progress: 25, total: 25, xp: 75, claimed: false, icon: '⏱️' },
    { id: 4, title: 'Ask Socratic Mentor a Question', desc: 'Interact with AI mentor', progress: 1, total: 1, xp: 40, claimed: false, icon: '🧠' },
];

const DailyQuestsWidget = ({ onXpEarned }) => {
    const [quests, setQuests] = useState(INITIAL_QUESTS);

    const handleClaimXP = async (quest) => {
        if (quest.claimed) return;

        try {
            setQuests(prev => prev.map(q => q.id === quest.id ? { ...q, claimed: true } : q));
            toast.success(`💥 Claimed +${quest.xp} XP for completing: ${quest.title}!`, { icon: '🎁', duration: 4000 });
            await gamificationAPI.addXP({ amount: quest.xp, reason: `Daily Quest: ${quest.title}` });
            if (onXpEarned) onXpEarned(quest.xp);
        } catch (e) {
            console.error(e);
            toast.error('Failed to claim XP');
        }
    };

    const completedCount = quests.filter(q => q.claimed).length;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #f59e0b, #ec4899)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                        <Trophy size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Daily Quests & Missions</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Complete challenges for extra XP</p>
                    </div>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f59e0b', background: 'rgba(245,158,11,0.1)', padding: '4px 10px', borderRadius: 20, border: '1px solid rgba(245,158,11,0.2)' }}>
                    {completedCount}/{quests.length} Done
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {quests.map((q) => {
                    const isReadyToClaim = q.progress >= q.total && !q.claimed;
                    const percent = Math.min((q.progress / q.total) * 100, 100);

                    return (
                        <div
                            key={q.id}
                            style={{
                                background: q.claimed ? 'rgba(255,255,255,0.01)' : 'rgba(255,255,255,0.03)',
                                border: isReadyToClaim ? '1px solid rgba(245,158,11,0.4)' : '1px solid rgba(255,255,255,0.06)',
                                borderRadius: 14, padding: '12px 14px', transition: 'all 0.2s'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span style={{ fontSize: '1.2rem' }}>{q.icon}</span>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: q.claimed ? 'rgba(255,255,255,0.4)' : '#fff', textDecoration: q.claimed ? 'line-through' : 'none' }}>
                                            {q.title}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{q.desc}</div>
                                    </div>
                                </div>

                                {q.claimed ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#10b981', fontSize: '0.75rem', fontWeight: 800 }}>
                                        <CheckCircle2 size={15} /> Claimed
                                    </div>
                                ) : isReadyToClaim ? (
                                    <motion.button
                                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                        onClick={() => handleClaimXP(q)}
                                        style={{
                                            padding: '6px 14px', borderRadius: 10, border: 'none',
                                            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                            color: '#fff', fontSize: '0.75rem', fontWeight: 900, cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', gap: 4,
                                            boxShadow: '0 4px 12px rgba(245,158,11,0.4)'
                                        }}
                                    >
                                        <Sparkles size={12} /> Claim +{q.xp} XP
                                    </motion.button>
                                ) : (
                                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>
                                        {q.progress}/{q.total}
                                    </span>
                                )}
                            </div>

                            {/* Progress bar for ongoing quest */}
                            {!q.claimed && (
                                <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 10, overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${percent}%`, background: isReadyToClaim ? '#f59e0b' : '#0563f3', transition: 'width 0.4s ease' }} />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default DailyQuestsWidget;
