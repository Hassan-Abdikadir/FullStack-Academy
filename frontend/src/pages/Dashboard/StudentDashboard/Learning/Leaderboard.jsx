import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { gamificationAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import { 
    Trophy, Flame, Award, Star, Medal, Zap, 
    Crown, Shield, Sparkles, TrendingUp, Users, CheckCircle2, ArrowUpRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Leaderboard() {
    const { user } = useAuth();
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [userStats, setUserStats] = useState({
        userRank: 4,
        userXP: 8450,
        userStreak: 12,
        userLeague: 'Gold League 🥇'
    });
    const [loading, setLoading] = useState(true);
    const [claimingActivity, setClaimingActivity] = useState(null);

    // Fetch Leaderboard & XP data
    const fetchGamificationData = async () => {
        try {
            setLoading(true);
            const [lbRes, xpRes] = await Promise.all([
                gamificationAPI.getLeaderboard().catch(() => null),
                gamificationAPI.getMyXP().catch(() => null)
            ]);

            if (lbRes?.data?.data) {
                const lbInfo = lbRes.data.data;
                setLeaderboardData(lbInfo.leaderboard || []);
                setUserStats(prev => ({
                    ...prev,
                    userRank: lbInfo.userRank || 4,
                    userXP: lbInfo.userXP || 8450,
                    userStreak: lbInfo.userStreak || 12,
                    userLeague: lbInfo.userLeague || 'Gold League 🥇'
                }));
            }

            if (xpRes?.data?.data) {
                const xpInfo = xpRes.data.data;
                setUserStats(prev => ({
                    ...prev,
                    userXP: xpInfo.totalXP || prev.userXP,
                    userStreak: xpInfo.currentStreak || prev.userStreak,
                    userLeague: xpInfo.league || prev.userLeague
                }));
            }
        } catch (err) {
            console.error("Leaderboard loading error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGamificationData();
    }, []);

    // Record activity and claim XP
    const handleClaimXP = async (activityType, title, xpValue) => {
        try {
            setClaimingActivity(activityType);
            const res = await gamificationAPI.recordActivity(activityType);
            if (res.data?.success) {
                toast.success(`🎉 +${res.data.data?.pointsAwarded || xpValue} XP Earned! ${title}`);
                await fetchGamificationData();
            }
        } catch (err) {
            toast.error("Failed to claim XP points");
        } finally {
            setClaimingActivity(null);
        }
    };

    const dailyQuests = [
        { id: 'daily_streak', title: 'Daily Study Streak', desc: 'Log in and spend 15 minutes learning', xp: 100, icon: '🔥', type: 'daily_streak' },
        { id: 'quiz_passed', title: 'Pass a Knowledge Quiz', desc: 'Score 80%+ on any course assessment', xp: 150, icon: '⚡', type: 'quiz_passed' },
        { id: 'challenge_solve', title: 'AI Code Quest', desc: 'Solve a coding challenge in AI Tutor', xp: 250, icon: '🚀', type: 'challenge_solve' },
    ];

    const badges = [
        { id: 1, name: 'Full-Stack Titan', desc: 'Completed 10 full-stack projects', icon: '🚀', color: '#0563f3' },
        { id: 2, name: 'Quiz Master', desc: 'Scored 100% on 5 consecutive quizzes', icon: '⚡', color: '#f59e0b' },
        { id: 3, name: 'Bug Hunter', desc: 'Solved 20 algorithmic challenges', icon: '🐛', color: '#10b981' },
        { id: 4, name: 'Streak Legend', desc: 'Logged in and studied for 12 straight days', icon: '🔥', color: '#f43f5e' }
    ];

    if (loading) return (
        <DashboardLayout title="Student Leaderboard & XP">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Updating Global Rankings…</p>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout title="Student Leaderboard & XP">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.18) 0%, rgba(139,92,246,0.12) 50%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(245,158,11,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)', flexWrap: 'wrap'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(245,158,11,0.2)', border: '1px solid rgba(245,158,11,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                                <Trophy size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#fcd34d', textTransform: 'uppercase', letterSpacing: '2px' }}>Gamified XP League</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Global Student Leaderboard &amp; Badges
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Earn XP points by completing lessons, passing quizzes, and maintaining daily study streaks to top the global rankings.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                        <div style={{ background: 'rgba(2,6,23,0.5)', padding: '16px 24px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase' }}>YOUR RANK</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fbbf24' }}>#{userStats.userRank}</div>
                        </div>

                        <div style={{ background: 'rgba(2,6,23,0.5)', padding: '16px 24px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase' }}>TOTAL XP</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10b981' }}>{userStats.userXP.toLocaleString()}</div>
                        </div>

                        <div style={{ background: 'rgba(2,6,23,0.5)', padding: '16px 24px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 800, textTransform: 'uppercase' }}>DAILY STREAK</div>
                            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f43f5e', display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                                <Flame size={20} /> {userStats.userStreak} Days
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ══ GRID SECTION ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
                    
                    {/* Left Column: Leaderboard Table */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        <div className="dashboard-card-premium">
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Crown size={20} color="#fbbf24" /> Top Student Rankings
                            </h2>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
                                            <th style={{ padding: '14px' }}>Rank</th>
                                            <th style={{ padding: '14px' }}>Student</th>
                                            <th style={{ padding: '14px' }}>League</th>
                                            <th style={{ padding: '14px' }}>Streak</th>
                                            <th style={{ padding: '14px', textAlign: 'right' }}>Total XP</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {leaderboardData.map(item => (
                                            <tr key={item.rank} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: item.isUser ? 'rgba(5,99,243,0.15)' : 'transparent', transition: 'background 0.2s' }}>
                                                <td style={{ padding: '16px', fontSize: '1.1rem', fontWeight: 900, color: item.rank === 1 ? '#fbbf24' : item.rank === 2 ? '#e2e8f0' : item.rank === 3 ? '#b45309' : 'rgba(255,255,255,0.7)' }}>
                                                    #{item.rank}
                                                </td>
                                                <td style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                                                    <img src={item.avatar} alt={item.name} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: item.isUser ? '2px solid #0563f3' : '1px solid rgba(255,255,255,0.1)' }} />
                                                    <div>
                                                        <span style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                            {item.name}
                                                            {item.isUser && <span style={{ fontSize: '0.62rem', padding: '2px 6px', borderRadius: 6, background: '#0563f3', color: '#fff', fontWeight: 900 }}>YOU</span>}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', fontSize: '0.8rem', color: '#a78bfa', fontWeight: 700 }}>{item.badge}</td>
                                                <td style={{ padding: '16px', fontSize: '0.85rem', fontWeight: 800, color: '#f43f5e' }}>{item.streak} days 🔥</td>
                                                <td style={{ padding: '16px', textAlign: 'right', fontSize: '1rem', fontWeight: 900, color: '#10b981' }}>{item.xp.toLocaleString()} XP</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Daily Quests & Badges */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        
                        {/* Daily Quests XP Generator */}
                        <div className="dashboard-card-premium" style={{ background: 'linear-gradient(135deg, rgba(5,99,243,0.12) 0%, rgba(16,185,129,0.08) 100%)', border: '1px solid rgba(5,99,243,0.25)' }}>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Sparkles size={18} color="#0563f3" /> Daily Quests &amp; Bonus XP
                            </h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {dailyQuests.map(q => (
                                    <div key={q.id} style={{ borderRadius: 14, background: 'rgba(2,6,23,0.6)', border: '1px solid rgba(255,255,255,0.08)', padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div style={{ fontSize: '1.4rem' }}>{q.icon}</div>
                                            <div>
                                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>{q.title}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)' }}>{q.desc}</div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => handleClaimXP(q.type, q.title, q.xp)}
                                            disabled={claimingActivity === q.type}
                                            style={{
                                                padding: '8px 14px', borderRadius: 10,
                                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                                border: 'none', color: '#fff', fontSize: '0.78rem', fontWeight: 900,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap'
                                            }}
                                        >
                                            {claimingActivity === q.type ? 'Claiming...' : `+${q.xp} XP`}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Badges Wall */}
                        <div className="dashboard-card-premium">
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <Award size={20} color="#10b981" /> Achievement Badges
                            </h2>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                {badges.map(b => (
                                    <div key={b.id} style={{ borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                                            {b.icon}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff' }}>{b.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.4 }}>{b.desc}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>

                </div>
            </motion.div>
        </DashboardLayout>
    );
}

