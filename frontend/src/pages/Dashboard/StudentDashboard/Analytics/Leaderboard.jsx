import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { gamificationAPI, usersAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import {
    Trophy, Crown, Medal, Flame, Star, TrendingUp,
    ArrowLeft, Zap, Shield, Award, ChevronUp, ChevronDown, Minus
} from 'lucide-react';

/* ─── Helpers ─────────────────────────────────────────── */
function generateMockPlayers(selfName, selfXP, selfLevel) {
    const names = [
        'Ahmed Al-Rashid', 'Sara Khalid', 'Mohammed Hassan', 'Fatima Noor',
        'Omar Abdullah', 'Layla Ibrahim', 'Yusuf Ahmad', 'Zara Malik',
        'Tariq Farouk', 'Aisha Bint', 'Hassan Abdik', 'Nadia Osman',
        'Bilal Siddiq', 'Rania Aziz', 'Karim Mansour', 'Dina Yousef',
        'Samir El-Din', 'Hana Mustafa', 'Adel Farhan', 'Lena Widad',
    ];
    const avatarColors = ['#f59e0b','#10b981','#8b5cf6','#ec4899','#0563f3','#f43f5e','#06b6d4','#84cc16'];
    const players = names.map((name, i) => ({
        id: i + 1,
        name,
        xp: Math.max(100, 9800 - i * 420 + Math.floor(Math.random() * 200)),
        level: Math.max(1, 12 - Math.floor(i / 2)),
        streak: Math.floor(Math.random() * 30) + 1,
        badges: Math.floor(Math.random() * 15) + 1,
        change: ['up', 'down', 'same'][Math.floor(Math.random() * 3)],
        color: avatarColors[i % avatarColors.length],
        initials: name.split(' ').map(w => w[0]).join('').slice(0, 2),
        isSelf: false,
    }));

    // Insert self at correct rank
    const selfPlayer = {
        id: 999, name: selfName || 'You', xp: selfXP || 0,
        level: selfLevel || 1, streak: 1, badges: 1,
        change: 'same', color: '#f59e0b', initials: (selfName || 'U')[0],
        isSelf: true,
    };
    players.push(selfPlayer);
    players.sort((a, b) => b.xp - a.xp);
    return players.map((p, i) => ({ ...p, rank: i + 1 }));
}

const RANK_COLORS = {
    1: { primary: '#FFD700', secondary: '#FFA500', glow: 'rgba(255,215,0,0.5)', bg: 'rgba(255,215,0,0.08)' },
    2: { primary: '#C0C0C0', secondary: '#A0A0A0', glow: 'rgba(192,192,192,0.4)', bg: 'rgba(192,192,192,0.06)' },
    3: { primary: '#CD7F32', secondary: '#A0522D', glow: 'rgba(205,127,50,0.4)', bg: 'rgba(205,127,50,0.07)' },
};

/* ─── Podium Card ─────────────────────────────────────── */
const PodiumCard = ({ player, position }) => {
    const rc = RANK_COLORS[position];
    const heights = { 1: 140, 2: 110, 3: 90 };
    const delays  = { 1: 0.2, 2: 0.35, 3: 0.5 };
    const icons   = { 1: <Crown size={22}/>, 2: <Medal size={20}/>, 3: <Award size={18}/> };
    if (!player) return null;
    return (
        <motion.div
            initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delays[position], type: 'spring', stiffness: 180 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}
        >
            {/* Avatar */}
            <motion.div
                animate={position === 1 ? { y: [0, -8, 0] } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'relative', marginBottom: 10 }}
            >
                <div style={{
                    width: position === 1 ? 80 : 64, height: position === 1 ? 80 : 64,
                    borderRadius: '50%', border: `3px solid ${rc.primary}`,
                    background: `linear-gradient(135deg, ${player.color}33, ${player.color}11)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: position === 1 ? '1.5rem' : '1.1rem', fontWeight: 900, color: '#fff',
                    boxShadow: `0 0 24px ${rc.glow}, 0 0 48px ${rc.glow}50`,
                    backdropFilter: 'blur(10px)',
                }}>
                    {player.initials}
                </div>
                {/* Crown badge */}
                <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    color: rc.primary, filter: `drop-shadow(0 0 8px ${rc.glow})`,
                }}>
                    {icons[position]}
                </div>
                {player.isSelf && (
                    <div style={{
                        position: 'absolute', bottom: -4, right: -4, background: '#0563f3',
                        borderRadius: '50%', width: 20, height: 20,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.55rem', fontWeight: 900, color: '#fff',
                        border: '2px solid #020617', boxShadow: '0 0 8px rgba(5,99,243,0.8)',
                    }}>YOU</div>
                )}
            </motion.div>

            {/* Name & XP */}
            <div style={{ textAlign: 'center', marginBottom: 8, maxWidth: 120 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{player.name}</div>
                <div style={{ fontSize: '0.68rem', color: rc.primary, fontWeight: 700, marginTop: 2 }}>{player.xp.toLocaleString()} XP</div>
            </div>

            {/* Podium block */}
            <div style={{
                width: position === 1 ? 120 : 100, height: heights[position], borderRadius: '14px 14px 0 0',
                background: `linear-gradient(180deg, ${rc.bg} 0%, rgba(0,0,0,0.3) 100%)`,
                border: `1px solid ${rc.primary}30`, borderBottom: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: position === 1 ? '2.2rem' : '1.8rem', fontWeight: 900, color: rc.primary,
                boxShadow: `0 -8px 30px ${rc.glow}30, inset 0 1px 0 rgba(255,255,255,0.1)`,
                position: 'relative', overflow: 'hidden',
            }}>
                <motion.div
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 0%, ${rc.primary}20, transparent 70%)`, pointerEvents: 'none' }}
                />
                #{position}
            </div>
        </motion.div>
    );
};

/* ─── Row Card ────────────────────────────────────────── */
const PlayerRow = ({ player, index, selfRank }) => {
    const isTop3 = player.rank <= 3;
    const rc = RANK_COLORS[player.rank];
    const isSelf = player.isSelf;
    const changeIcon = { up: <ChevronUp size={12} color="#10b981"/>, down: <ChevronDown size={12} color="#f43f5e"/>, same: <Minus size={12} color="rgba(255,255,255,0.3)"/> };

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * index, type: 'spring', stiffness: 200 }}
            whileHover={{ x: 6, background: isSelf ? 'rgba(5,99,243,0.12)' : 'rgba(255,255,255,0.04)' }}
            style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '14px 20px', borderRadius: 16,
                background: isSelf
                    ? 'linear-gradient(90deg, rgba(5,99,243,0.1), rgba(139,92,246,0.07))'
                    : isTop3 ? rc.bg : 'rgba(255,255,255,0.02)',
                border: isSelf
                    ? '1px solid rgba(5,99,243,0.35)'
                    : isTop3 ? `1px solid ${rc.primary}25` : '1px solid rgba(255,255,255,0.05)',
                cursor: 'default', transition: 'all 0.2s',
                boxShadow: isSelf ? '0 4px 20px rgba(5,99,243,0.15)' : 'none',
            }}
        >
            {/* Rank */}
            <div style={{
                width: 36, height: 36, borderRadius: 12, flexShrink: 0,
                background: isTop3 ? `linear-gradient(135deg, ${rc.primary}30, ${rc.primary}10)` : 'rgba(255,255,255,0.04)',
                border: isTop3 ? `1px solid ${rc.primary}40` : '1px solid rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.85rem', fontWeight: 900,
                color: isTop3 ? rc.primary : isSelf ? '#60a5fa' : 'rgba(255,255,255,0.45)',
                boxShadow: isTop3 ? `0 0 12px ${rc.glow}` : 'none',
            }}>#{player.rank}</div>

            {/* Change */}
            <div>{changeIcon[player.change]}</div>

            {/* Avatar */}
            <div style={{
                width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                background: `linear-gradient(135deg, ${player.color}40, ${player.color}15)`,
                border: `2px solid ${isSelf ? '#0563f3' : player.color}50`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 900, color: '#fff',
                boxShadow: isSelf ? '0 0 14px rgba(5,99,243,0.5)' : 'none',
            }}>{player.initials}</div>

            {/* Name + level */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: isSelf ? '#fff' : 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {player.name}
                    </div>
                    {isSelf && (
                        <span style={{ fontSize: '0.6rem', fontWeight: 900, padding: '2px 7px', borderRadius: 6, background: 'rgba(5,99,243,0.2)', color: '#60a5fa', border: '1px solid rgba(5,99,243,0.3)', letterSpacing: '0.5px' }}>YOU</span>
                    )}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600, marginTop: 2 }}>Level {player.level}</div>
            </div>

            {/* XP bar */}
            <div style={{ width: 100, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                    <motion.div
                        initial={{ width: 0 }} animate={{ width: `${Math.min((player.xp / 10000) * 100, 100)}%` }}
                        transition={{ delay: 0.1 * index, duration: 1, ease: 'easeOut' }}
                        style={{ height: '100%', borderRadius: 999, background: isSelf ? 'linear-gradient(90deg, #0563f3, #8b5cf6)' : isTop3 ? `linear-gradient(90deg, ${rc.primary}, ${rc.secondary})` : 'rgba(255,255,255,0.2)' }}
                    />
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: isSelf ? '#60a5fa' : isTop3 ? rc.primary : 'rgba(255,255,255,0.4)', textAlign: 'right' }}>{player.xp.toLocaleString()} XP</div>
            </div>

            {/* Streak */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, minWidth: 50 }}>
                <Flame size={13} color="#f97316" fill="#f97316"/>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)' }}>{player.streak}d</span>
            </div>

            {/* Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, minWidth: 42 }}>
                <Award size={13} color="#f59e0b"/>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)' }}>{player.badges}</span>
            </div>
        </motion.div>
    );
};

/* ══════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════ */
export default function Leaderboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('global'); // 'global' | 'weekly'
    const [selfRank, setSelfRank] = useState(null);

    useEffect(() => {
        gamificationAPI.getLeaderboard().then(res => {
            if (res.data?.success && res.data.data?.leaderboard) {
                const apiLeaderboard = res.data.data.leaderboard;
                const formattedPlayers = apiLeaderboard.map(p => ({
                    id: p._id,
                    name: p.name,
                    xp: p.xp,
                    level: p.level || 1,
                    streak: p.streak || 1,
                    badges: Math.floor(p.xp / 1000) + 1,
                    change: 'up',
                    color: p.isUser ? '#0563f3' : '#f59e0b',
                    initials: p.name.split(' ').map(w => w[0]).join('').slice(0, 2),
                    isSelf: p.isUser,
                    rank: p.rank
                }));
                setPlayers(formattedPlayers);
                const me = formattedPlayers.find(p => p.isSelf);
                if (me) setSelfRank(me.rank);
                else setSelfRank(res.data.data.userRank || 4);
            } else {
                const list = generateMockPlayers(user?.fullName || 'You', 8450, 9);
                setPlayers(list);
                setSelfRank(4);
            }
        }).catch(() => {
            const list = generateMockPlayers(user?.fullName || 'You', 8450, 9);
            setPlayers(list);
            setSelfRank(4);
        }).finally(() => setLoading(false));
    }, [user]);

    if (loading) return (
        <DashboardLayout title="Leaderboard">
            <div className="premium-spinner-container"><div className="premium-spinner"/></div>
        </DashboardLayout>
    );

    const top3 = players.slice(0, 3);
    const rest = players.slice(3);

    return (
        <DashboardLayout title="Global Leaderboard">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div
                    initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                    style={{
                        borderRadius: 28, padding: '28px 32px', marginBottom: 32,
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(139,92,246,0.10) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(245,158,11,0.15)', position: 'relative', overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap',
                        boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
                    }}
                >
                    {/* Orbs */}
                    <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 8, repeat: Infinity }}
                        style={{ position: 'absolute', top: -80, right: -80, width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity, delay: 3 }}
                        style={{ position: 'absolute', bottom: -60, left: -60, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    {/* Grid */}
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '48px 48px', pointerEvents: 'none' }} />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                            <motion.button
                                whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/dashboard/student/achievements')}
                                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                                <ArrowLeft size={13}/> Achievements
                            </motion.button>
                            <div style={{ padding: '5px 14px', borderRadius: 20, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', fontSize: '0.7rem', fontWeight: 900, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Zap size={11}/> LIVE RANKINGS
                            </div>
                        </div>
                        <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
                            Global <span style={{ background: 'linear-gradient(135deg, #f59e0b, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Leaderboard</span>
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.45)', margin: '0 0 20px', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Compete globally. Earn XP. Climb the ranks.
                        </p>
                        {/* Filter tabs */}
                        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 4, gap: 2, width: 'fit-content' }}>
                            {['global', 'weekly'].map(f => (
                                <motion.button key={f} whileTap={{ scale: 0.96 }} onClick={() => setFilter(f)}
                                    style={{ padding: '8px 20px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 800, textTransform: 'capitalize', transition: 'all 0.2s',
                                        background: filter === f ? 'linear-gradient(135deg, rgba(245,158,11,0.3), rgba(139,92,246,0.2))' : 'transparent',
                                        color: filter === f ? '#fff' : 'rgba(255,255,255,0.4)',
                                        boxShadow: filter === f ? '0 4px 16px rgba(245,158,11,0.2)' : 'none',
                                    }}>{f === 'global' ? '🌍 Global' : '⚡ This Week'}</motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Your rank badge */}
                    {selfRank && (
                        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, type: 'spring' }}
                            style={{ position: 'relative', zIndex: 1, padding: '20px 28px', borderRadius: 20, background: 'rgba(2,6,23,0.5)', backdropFilter: 'blur(16px)', border: '1px solid rgba(245,158,11,0.2)', textAlign: 'center', minWidth: 140 }}>
                            <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 6 }}>Your Rank</div>
                            <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#f59e0b', lineHeight: 1, textShadow: '0 0 30px rgba(245,158,11,0.6)', letterSpacing: '-1px' }}>#{selfRank}</div>
                            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>of {players.length} learners</div>
                        </motion.div>
                    )}
                </motion.div>

                {/* ══ PODIUM ══ */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                    className="dashboard-card-premium"
                    style={{ marginBottom: 24, padding: '32px 24px 0', background: 'linear-gradient(180deg, rgba(245,158,11,0.04) 0%, rgba(0,0,0,0) 100%)' }}>
                    <div style={{ textAlign: 'center', marginBottom: 24 }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '2.5px', marginBottom: 4 }}>Hall of Champions</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff' }}>Top 3 This Period</div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 0 }}>
                        <PodiumCard player={top3[1]} position={2}/>
                        <PodiumCard player={top3[0]} position={1}/>
                        <PodiumCard player={top3[2]} position={3}/>
                    </div>
                </motion.div>

                {/* ══ TABLE HEADER ══ */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', borderRadius: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', marginBottom: 8 }}>
                    <div style={{ width: 36 }}></div>
                    <div style={{ width: 20 }}></div>
                    <div style={{ width: 40 }}></div>
                    <div style={{ flex: 1, fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '1px' }}>Player</div>
                    <div style={{ width: 100, fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'right' }}>XP</div>
                    <div style={{ minWidth: 50, fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>Streak</div>
                    <div style={{ minWidth: 42, fontSize: '0.65rem', fontWeight: 900, color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>Badges</div>
                </div>

                {/* ══ PLAYER ROWS ══ */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {rest.map((player, i) => (
                        <PlayerRow key={player.id} player={player} index={i} selfRank={selfRank}/>
                    ))}
                </div>

            </motion.div>
        </DashboardLayout>
    );
}
