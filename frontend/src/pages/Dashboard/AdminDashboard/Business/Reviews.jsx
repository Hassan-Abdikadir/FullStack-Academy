import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Star, Search, Filter, ThumbsUp, ThumbsDown, Eye, Flag, TrendingUp, MessageSquare, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';

const AVATAR_COLORS = ['#0563f3', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

const StarRating = ({ rating }) => (
    <div style={{ display: 'flex', gap: 2 }}>
        {[1, 2, 3, 4, 5].map(s => (
            <Star key={s} size={13} style={{ fill: s <= rating ? '#f59e0b' : 'transparent', color: s <= rating ? '#f59e0b' : 'rgba(255,255,255,0.15)', strokeWidth: s <= rating ? 0 : 1.5 }} />
        ))}
    </div>
);

const statusCfg = {
    approved: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Approved' },
    pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Pending' },
    flagged: { color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', label: 'Flagged' },
};

export default function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getReviews();
            if (res.data?.success) {
                setReviews(res.data.data.map(r => ({
                    id: r._id,
                    student: r.studentId?.fullName || "Unknown",
                    avatar: r.studentId?.fullName ? r.studentId.fullName.substring(0, 2).toUpperCase() : "?",
                    course: r.courseId?.title || "Unknown Course",
                    rating: r.rating || 0,
                    comment: r.comment || "",
                    date: new Date(r.createdAt).toLocaleDateString(),
                    status: 'approved', // all reviews are assumed approved natively
                    helpful: 0
                })));
            }
        } catch (error) {
            toast.error("Failed to load reviews");
        } finally {
            setLoading(false);
        }
    };

    const ratingDist = useMemo(() => {
        const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviews.forEach(r => { if (dist[r.rating] !== undefined) dist[r.rating]++; });
        return [
            { stars: '5★', count: dist[5] }, { stars: '4★', count: dist[4] }, { stars: '3★', count: dist[3] },
            { stars: '2★', count: dist[2] }, { stars: '1★', count: dist[1] },
        ];
    }, [reviews]);

    const filtered = useMemo(() => reviews.filter(r => {
        const matchSearch = r.student.toLowerCase().includes(search.toLowerCase()) || r.course.toLowerCase().includes(search.toLowerCase());
        const matchRating = ratingFilter === 'all' || r.rating === parseInt(ratingFilter);
        const matchStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchSearch && matchRating && matchStatus;
    }), [reviews, search, ratingFilter, statusFilter]);

    const avgRating = useMemo(() => {
        if (!reviews.length) return 0;
        return (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1);
    }, [reviews]);

    return (
        <DashboardLayout title="Platform Reviews" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.15) 0%, transparent 70%)' }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#fcd34d', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.15)' }}><Star size={14} /> Moderation</span>
                            <h1 className="ad-hero-title">Platform Reviews</h1>
                            <p className="ad-hero-sub">Monitor, moderate and manage student course reviews</p>
                            
                            {/* ── Controls Row ── */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 28, flexWrap: 'wrap', position: 'relative' }}>

                                {/* Filter Button */}
                                <motion.button
                                    className="no-gradient"
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 9,
                                        padding: '10px 20px', borderRadius: 14,
                                        background: filterMenuOpen || ratingFilter !== 'all' || statusFilter !== 'all'
                                            ? 'linear-gradient(135deg, rgba(5,99,243,0.2), rgba(99,102,241,0.15))'
                                            : 'rgba(255,255,255,0.04)',
                                        border: filterMenuOpen || ratingFilter !== 'all' || statusFilter !== 'all'
                                            ? '1px solid rgba(5,99,243,0.4)' : '1px solid rgba(255,255,255,0.08)',
                                        color: filterMenuOpen || ratingFilter !== 'all' || statusFilter !== 'all'
                                            ? '#60a5fa' : 'rgba(255,255,255,0.6)',
                                        fontSize: '0.82rem', fontWeight: 800, cursor: 'pointer',
                                        backdropFilter: 'blur(12px)', letterSpacing: '0.3px',
                                        boxShadow: filterMenuOpen || ratingFilter !== 'all' || statusFilter !== 'all'
                                            ? '0 4px 20px rgba(5,99,243,0.2)' : 'none',
                                    }}
                                >
                                    <Filter size={15} />
                                    Filters
                                    {(ratingFilter !== 'all' || statusFilter !== 'all') && (
                                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#0563f3', boxShadow: '0 0 8px #0563f3', flexShrink: 0 }} />
                                    )}
                                </motion.button>

                                <AnimatePresence>
                                    {filterMenuOpen && (
                                        <>
                                            <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setFilterMenuOpen(false)} />
                                            <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                style={{ position: 'absolute', top: 50, left: 0, background: 'rgba(10,18,45,0.98)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, padding: 20, zIndex: 100, backdropFilter: 'blur(20px)', boxShadow: '0 16px 40px rgba(0,0,0,0.6)', width: 240, display: 'flex', flexDirection: 'column', gap: 20 }}>

                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Star Rating</div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                                                        {['all', '5', '4', '3', '2', '1'].map(r => (
                                                            <button key={r} className="no-gradient" onClick={() => setRatingFilter(r)}
                                                                style={{ padding: '7px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700, border: '1px solid', borderColor: ratingFilter === r ? '#f59e0b' : 'rgba(255,255,255,0.1)', background: ratingFilter === r ? 'rgba(245,158,11,0.1)' : 'transparent', color: ratingFilter === r ? '#f59e0b' : 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
                                                                {r === 'all' ? 'All' : `${r}★`}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Review Status</div>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                        {[
                                                            { id: 'all', label: 'All Reviews', icon: <MessageSquare size={14} /> },
                                                            { id: 'approved', label: 'Approved Only', icon: <ThumbsUp size={14} />, color: '#10b981' },
                                                            { id: 'flagged', label: 'Flagged Content', icon: <Flag size={14} />, color: '#f43f5e' }
                                                        ].map(s => (
                                                            <button key={s.id} className="no-gradient" onClick={() => setStatusFilter(s.id)}
                                                                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 600, border: 'none', background: statusFilter === s.id ? 'rgba(255,255,255,0.08)' : 'transparent', color: statusFilter === s.id ? '#fff' : 'rgba(255,255,255,0.5)', cursor: 'pointer', textAlign: 'left' }}>
                                                                <span style={{ color: statusFilter === s.id ? (s.color || '#0563f3') : 'inherit' }}>{s.icon}</span>
                                                                {s.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                                                <button className="dash-btn-outline"
                                                    style={{ padding: '10px', fontSize: '0.82rem', width: '100%', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)', fontWeight: 800 }}
                                                    onClick={() => { setStatusFilter('all'); setRatingFilter('all'); setFilterMenuOpen(false); }}>
                                                    Reset Filters
                                                </button>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>

                                {/* Divider */}
                                <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.08)', borderRadius: 999, flexShrink: 0 }} />

                                {/* Quick Rating Pills */}
                                <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', borderRadius: 18, padding: '6px 8px', display: 'flex', gap: 5, border: '1px solid rgba(255,255,255,0.08)' }}>
                                    {['all', '5', '4', '3', '2', '1'].map(r => {
                                        const isActive = ratingFilter === r;
                                        return (
                                            <motion.button key={r} onClick={() => setRatingFilter(r)} className="no-gradient" whileTap={{ scale: 0.9 }}
                                                style={{ padding: '7px 13px', borderRadius: 10, background: isActive ? 'linear-gradient(135deg, rgba(245,158,11,0.25), rgba(245,158,11,0.1))' : 'transparent', color: isActive ? '#f59e0b' : 'rgba(255,255,255,0.35)', fontSize: '0.78rem', fontWeight: 800, border: isActive ? '1px solid rgba(245,158,11,0.35)' : '1px solid transparent', cursor: 'pointer', transition: 'all 0.2s', boxShadow: isActive ? '0 0 14px rgba(245,158,11,0.15)' : 'none' }}>
                                                {r === 'all' ? 'All ★' : `${r}★`}
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 380 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Sentiment Overview</div>
                                <Star size={16} color="#f59e0b" />
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Total Reviews</div>
                                    <div style={{ fontSize: '1.4rem', color: '#8b5cf6', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : reviews.length}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#8b5cf6' }}>
                                        <MessageSquare size={12} /> Feedbacks
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Average Rating</div>
                                    <div style={{ fontSize: '1.4rem', color: '#f59e0b', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : `${avgRating}`}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b' }}>
                                        <Star size={12} /> Stars
                                    </div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', gridColumn: '1 / -1' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 6px 0' }}>Flagged Content</div>
                                            <div style={{ fontSize: '1.4rem', color: '#f43f5e', fontWeight: 900, margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>{loading ? '-' : reviews.filter(r => r.status === 'flagged').length}</div>
                                        </div>
                                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(244,63,94,0.1)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Flag size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ── Premium Search Bar ── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    style={{ background: 'rgba(255,255,255,0.025)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.07)', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}
                >
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none' }} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by student or course..." className="dash-input"
                            style={{ paddingLeft: 48, paddingRight: 20, height: 48, fontSize: '0.9rem', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', width: '100%', color: '#fff' }} />
                    </div>
                    <div style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 12, padding: '8px 18px', fontSize: '0.82rem', fontWeight: 800, color: '#a78bfa', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        {filtered.length} {filtered.length === 1 ? 'review' : 'reviews'}
                    </div>
                </motion.div>

                {/* Main Content Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
                    {/* Review Feed */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>


                        {loading ? (
                            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: 300, gap: 16 }}>
                                <div className="loader-ring" />
                                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 600 }}>Filtering Reviews...</div>
                            </div>
                        ) : (
                        <AnimatePresence mode="popLayout">
                            {filtered.map((r, i) => {
                                const sc = statusCfg[r.status];
                                return (
                                    <motion.div 
                                        key={r.id} 
                                        className="dashboard-card-premium" 
                                        initial={{ opacity: 0, x: -16 }} 
                                        animate={{ opacity: 1, x: 0 }} 
                                        exit={{ opacity: 0, scale: 0.95 }} 
                                        transition={{ delay: i * 0.05 }}
                                        style={{ 
                                            background: 'rgba(255,255,255,0.02)', 
                                            border: '1px solid rgba(255,255,255,0.06)',
                                            padding: '24px'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                                            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: `linear-gradient(135deg, ${AVATAR_COLORS[i % AVATAR_COLORS.length]}30, ${AVATAR_COLORS[(i + 2) % AVATAR_COLORS.length]}30)`, border: '1px solid rgba(255,255,255,0.1)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.85rem', flexShrink: 0 }}>{r.avatar}</div>
                                                <div>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '1rem', letterSpacing: '-0.2px' }}>{r.student}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', marginTop: 2, fontWeight: 600 }}>{r.course}</div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                                                <StarRating rating={r.rating} />
                                                <span style={{ 
                                                    display: 'inline-flex', 
                                                    alignItems: 'center', 
                                                    gap: 6, 
                                                    padding: '5px 12px', 
                                                    borderRadius: 20, 
                                                    background: sc.bg, 
                                                    color: sc.color, 
                                                    fontSize: '0.68rem', 
                                                    fontWeight: 900, 
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.5px',
                                                    border: `1px solid ${sc.color}20`
                                                }}>
                                                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: sc.color }} />
                                                    {sc.label}
                                                </span>
                                            </div>
                                        </div>
                                        <div style={{ position: 'relative', paddingLeft: 20 }}>
                                            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: 'rgba(245,158,11,0.3)', borderRadius: 10 }} />
                                            <p style={{ margin: 0, fontSize: '0.92rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.7, fontStyle: 'italic', fontWeight: 500 }}>"{r.comment}"</p>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                                                <Clock size={12} /> {r.date}
                                            </div>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="table-action-btn no-gradient" style={{ width: 32, height: 32, borderRadius: 8, color: 'rgba(255,255,255,0.4)' }} title="Flag Review"><Flag size={14} /></motion.button>
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="table-action-btn no-gradient" style={{ width: 32, height: 32, borderRadius: 8, color: 'rgba(255,255,255,0.4)' }} title="View Context"><Eye size={14} /></motion.button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                        )}
                        {!loading && filtered.length === 0 && (
                            <div style={{ padding: '100px 40px', textAlign: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                                    <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <Star size={32} color="rgba(255,255,255,0.1)" />
                                    </div>
                                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.95rem', fontWeight: 600 }}>No reviews found matching your filters.</div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar: Distribution */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 20 }}>
                        <motion.div className="dashboard-card-premium" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} style={{ background: 'rgba(10,18,45,0.4)', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <h3 style={{ margin: '0 0 20px', fontSize: '0.95rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <Star size={16} color="#f59e0b" /> Distribution
                            </h3>
                            <div style={{ height: 220 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={ratingDist} layout="vertical" margin={{ top: 0, right: 20, left: -20, bottom: 0 }}>
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="stars" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'rgba(255,255,255,0.5)', fontWeight: 800 }} />
                                        <Tooltip contentStyle={{ background: 'rgba(8,16,48,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                                        <Bar dataKey="count" name="Reviews" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={12} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        <div className="dashboard-card-premium" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(5,99,243,0.1))', border: '1px solid rgba(139,92,246,0.2)', padding: '24px' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Pro Tip</div>
                            <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, fontWeight: 500 }}>
                                Regular moderation helps maintain platform quality. Flagged reviews should be audited within 24 hours.
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
