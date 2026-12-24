import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI, reviewsAPI } from '../../../../services/api';
import { Star, MessageSquare, Filter, Search, Flag, CheckCircle, TrendingUp, BookOpen, AlertCircle, PlayCircle, MoreVertical } from 'lucide-react';
import toast from 'react-hot-toast';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

export default function Reviews() {
    const [courses, setCourses] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [courseFilter, setCourseFilter] = useState('All');
    const [ratingFilter, setRatingFilter] = useState('All');
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const crsRes = await coursesAPI.getMyCourses();
            const myCrss = crsRes.data?.data || crsRes.data || [];
            setCourses(myCrss);
            
            let allRev = [];
            for (let c of myCrss) {
                const rRes = await reviewsAPI.getByCourse(c._id).catch(() => ({ data: { data: [] } }));
                const crsReviews = rRes.data?.data || rRes.data || [];
                // Attach course title for display
                crsReviews.forEach(r => {
                    r.courseName = c.title;
                    r.courseId = c._id;
                });
                allRev = [...allRev, ...crsReviews];
            }
            
            // Sort by date newest first
            const sorted = allRev.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
            setReviews(sorted);
        } catch {
            toast.error('Failed to load reviews');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '0.0';
    const fiveStars = reviews.filter(r => r.rating === 5).length;
    const totalCount = reviews.length;

    const filtered = useMemo(() => reviews.filter(r => {
        const studentName = r.user?.fullName || '';
        const matchSearch = studentName.toLowerCase().includes(search.toLowerCase()) || (r.comment || '').toLowerCase().includes(search.toLowerCase());
        const matchCourse = courseFilter === 'All' || r.courseName === courseFilter;
        const rVal = ratingFilter === 'All' ? null : parseInt(ratingFilter);
        const matchRating = ratingFilter === 'All' || r.rating === rVal;
        return matchSearch && matchCourse && matchRating;
    }), [reviews, search, courseFilter, ratingFilter]);

    const exportColumns = [
        { header: 'Student Name', key: 'user.fullName' },
        { header: 'Course', key: 'courseName' },
        { header: 'Rating', key: 'rating' },
        { header: 'Review Content', key: 'comment' },
        { header: 'Date Submitted', key: (row) => new Date(row.createdAt).toLocaleDateString() }
    ];

    const submitReply = () => {
        if (!replyText.trim()) return;
        toast.success(`Reply sent to ${replyingTo.user?.fullName || 'student'}!`);
        setReplyingTo(null);
        setReplyText('');
    };

    const toggleFlag = (rev) => {
        toast.error(`Review from ${rev.user?.fullName || 'student'} has been flagged for moderation.`);
    };

    return (
        <DashboardLayout title="Student Reviews">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(217,119,6,0.07) 60%, rgba(251,191,36,0.04) 100%)', borderColor: 'rgba(245,158,11,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, -40, 0], y: [0, 20, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, 25, 0], y: [0, -15, 0] }} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(245,158,11,0.18)', borderColor: 'rgba(245,158,11,0.35)', color: '#fbbf24' }}>
                                <Star size={12} fill="#fbbf24" />
                                <span>Community</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Student <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Reviews</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Engage with <strong>student feedback</strong> to continuously elevate your courses.
                            </p>
                            <div className="id2-hero-actions">
                                <ExportMenu 
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Student_Reviews')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Student_Reviews', 'Student Reviews & Ratings')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Student_Reviews')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Student_Reviews')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Student Reviews & Ratings')}
                                />
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(245,158,11,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Review Stats</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Avg Rating', value: avgRating, suffix: '★', icon: <Star size={20} fill="#f59e0b" />, color: '#f59e0b' },
                                    { label: 'Total', value: totalCount, icon: <MessageSquare size={20} />, color: '#6366f1' },
                                    { label: '5-Star', value: fiveStars, icon: <TrendingUp size={20} />, color: '#10b981' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>
                                                    {loading ? '—' : s.value}{s.suffix && <span style={{ fontSize: '1rem', marginLeft: 2 }}>{s.suffix}</span>}
                                                </div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            {/* Rating distribution mini bars */}
                            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 5 }}>
                                {[5,4,3,2,1].map(star => {
                                    const count = reviews.filter(r => r.rating === star).length;
                                    const pct = totalCount > 0 ? (count / totalCount) * 100 : 0;
                                    return (
                                        <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', width: 12 }}>{star}</span>
                                            <Star size={9} fill={star >= 4 ? '#f59e0b' : 'rgba(255,255,255,0.15)'} color={star >= 4 ? '#f59e0b' : 'rgba(255,255,255,0.15)'} />
                                            <div style={{ flex: 1, height: 5, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.2 + (5-star)*0.08 }} style={{ height: '100%', borderRadius: 999, background: star >= 4 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'rgba(255,255,255,0.15)' }} />
                                            </div>
                                            <span style={{ fontSize: '0.65rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', width: 20, textAlign: 'right' }}>{count}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Controls */}
                <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: 380 }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reviews..." className="dash-input" style={{ paddingLeft: 46 }} />
                    </div>
                    <select className="dash-select" value={courseFilter} onChange={e => setCourseFilter(e.target.value)} style={{ width: 220 }}>
                        <option value="All">All Courses</option>
                        {courses.map(c => <option key={c._id} value={c.title}>{c.title}</option>)}
                    </select>
                    <div style={{ display: 'flex', gap: 6, background: 'rgba(255,255,255,0.02)', padding: 4, borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                        {['All', '5', '4', '3', '2', '1'].map(r => (
                            <button key={r} onClick={() => setRatingFilter(r)} style={{ padding: '6px 14px', borderRadius: 8, background: ratingFilter === r ? 'rgba(245,158,11,0.1)' : 'transparent', border: 'none', color: ratingFilter === r ? '#f59e0b' : 'rgba(255,255,255,0.4)', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                                {r !== 'All' ? <><Star size={12} fill={ratingFilter === r ? '#f59e0b' : 'none'} /> {r}</> : 'All'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Reviews List */}
                <div className="dashboard-card-premium" style={{ padding: 0, overflow: 'hidden', minHeight: 400 }}>
                    {loading ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>Loading reviews...</div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: 60, textAlign: 'center' }}>
                            <Star size={40} style={{ opacity: 0.2, margin: '0 auto 16px', color: '#f59e0b' }} />
                            <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No Reviews Found</h3>
                            <p style={{ color: 'rgba(255,255,255,0.4)' }}>Try a different filter criteria.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <AnimatePresence>
                                {filtered.map((rev, i) => (
                                    <motion.div key={rev._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                                        style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.04)', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b, #ec4899)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1rem' }}>
                                                    {(rev.user?.fullName || 'S').charAt(0)}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>{rev.user?.fullName || 'Student'}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                                        <BookOpen size={10} /> {rev.courseName}
                                                        <span style={{ opacity: 0.5 }}>•</span>
                                                        <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 2 }}>
                                                {[...Array(5)].map((_, j) => (
                                                    <Star key={j} size={14} fill={j < rev.rating ? "#f59e0b" : "none"} color={j < rev.rating ? "#f59e0b" : "rgba(255,255,255,0.2)"} />
                                                ))}
                                            </div>
                                        </div>
                                        
                                        <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, margin: '0 0 16px 58px' }}>
                                            {rev.comment}
                                        </p>

                                        {replyingTo === rev._id ? (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginLeft: 58, background: 'rgba(255,255,255,0.02)', padding: 16, borderRadius: 12, border: '1px solid rgba(99,102,241,0.2)' }}>
                                                <textarea className="dash-input" rows="3" placeholder={`Reply to ${rev.user?.fullName || 'Student'}...`} value={replyText} onChange={e => setReplyText(e.target.value)} style={{ marginBottom: 12 }} />
                                                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                                    <button className="dash-btn-outline" style={{ fontSize: '0.75rem', padding: '6px 14px' }} onClick={() => setReplyingTo(null)}>Cancel</button>
                                                    <button className="dash-btn-primary" style={{ fontSize: '0.75rem', padding: '6px 14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }} onClick={submitReply}>Send Reply</button>
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <div style={{ marginLeft: 58, display: 'flex', gap: 12 }}>
                                                <button className="dash-btn-outline" style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', gap: 6, alignItems: 'center' }} onClick={() => setReplyingTo(rev._id)}>
                                                    <MessageSquare size={12} /> Reply
                                                </button>
                                                <button className="table-action-btn no-gradient" style={{ color: '#f43f5e', fontSize: '0.75rem', padding: '6px 12px', display: 'flex', gap: 6, alignItems: 'center' }} onClick={() => toggleFlag(rev)}>
                                                    <Flag size={12} /> Report
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
