import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI } from '../../../../services/api';
import { useAuth } from '../../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen, Search, Plus, Edit2, Trash2, Eye, EyeOff,
    Star, Users, PlayCircle, BarChart2, LayoutGrid, List,
    TrendingUp, DollarSign, Globe, Lock, AlertTriangle, X,
    ChevronDown, ArrowUpDown, Sparkles, Clock, BookMarked
} from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import './InstructorCourses.css';


/* ─── Skeleton Card ─────────────────────────────────────────── */
const SkeletonCard = () => (
    <div className="ic-card skeleton-card">
        <div className="skeleton" style={{ height: 180, borderRadius: '20px 20px 0 0' }} />
        <div style={{ padding: '18px 20px' }}>
            <div className="skeleton" style={{ height: 12, width: '40%', marginBottom: 10, borderRadius: 8 }} />
            <div className="skeleton" style={{ height: 18, width: '80%', marginBottom: 16, borderRadius: 8 }} />
            <div style={{ display: 'flex', gap: 8 }}>
                {[1,2,3].map(i => <div key={i} className="skeleton" style={{ flex: 1, height: 52, borderRadius: 12 }} />)}
            </div>
        </div>
    </div>
);

/* ─── Delete Confirm Modal ──────────────────────────────────── */
const DeleteModal = ({ course, onConfirm, onCancel }) => (
    <motion.div
        className="dash-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
    >
        <motion.div
            className="dash-modal"
            style={{ maxWidth: 420, textAlign: 'center' }}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={e => e.stopPropagation()}
        >
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#f43f5e' }}>
                <AlertTriangle size={28} />
            </div>
            <h2 className="dash-modal-title" style={{ fontSize: '1.2rem' }}>Delete Course?</h2>
            <p className="dash-modal-sub" style={{ marginBottom: 8 }}>You are about to permanently delete:</p>
            <div style={{ background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.15)', borderRadius: 12, padding: '10px 16px', marginBottom: 28, fontSize: '0.9rem', fontWeight: 700, color: '#f87171' }}>
                "{course?.title}"
            </div>
            <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)', marginBottom: 28 }}>
                This action <strong style={{ color: '#f43f5e' }}>cannot be undone</strong>. All enrolled students and course content will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
                <button className="dash-btn-outline" style={{ flex: 1 }} onClick={onCancel}><X size={14} /> Cancel</button>
                <button className="dash-btn-danger" style={{ flex: 1 }} onClick={onConfirm}><Trash2 size={14} /> Delete Forever</button>
            </div>
        </motion.div>
    </motion.div>
);

/* ─── Course Card (Grid View) ───────────────────────────────── */
const CourseCard = ({ course, onEdit, onTogglePublish, onDelete, onAnalytics, index }) => {
    const enrollCount = course.enrolledStudents?.length || 0;
    const lessonCount = course.lessons?.length || 0;
    const revenue = enrollCount * (course.price || 0);

    return (
        <motion.div
            layout
            className="ic-card"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.93 }}
            transition={{ duration: 0.4, delay: index * 0.06 }}
            whileHover={{ y: -6, transition: { duration: 0.22 } }}
        >
            {/* Thumbnail */}
            <div className="ic-thumb">
                {course.thumbnail
                    ? <img src={course.thumbnail} alt={course.title} className="ic-thumb-img" onError={e => { e.target.style.display = 'none'; }} />
                    : <div className="ic-thumb-placeholder"><BookOpen size={36} /></div>
                }
                <div className="ic-thumb-overlay" />

                {/* Status badge */}
                <div className={`ic-status-badge ${course.status === 'published' ? 'ic-published' : 'ic-draft'}`}>
                    {course.status === 'published' ? <><Globe size={10} /> Published</> : <><Lock size={10} /> Draft</>}
                </div>

                {/* Price bubble */}
                <div className="ic-price-bubble">
                    {course.price > 0 ? `$${course.price}` : 'FREE'}
                </div>

                {/* Department + Title overlay */}
                <div className="ic-thumb-info">
                    <div className="ic-category">{course.department || 'General'}</div>
                    <h3 className="ic-title">{course.title}</h3>
                </div>
            </div>

            {/* Body */}
            <div className="ic-body">
                {/* Stats row */}
                <div className="ic-stats">
                    <div className="ic-stat">
                        <div className="ic-stat-icon" style={{ color: '#6366f1' }}><Users size={12} /></div>
                        <div>
                            <div className="ic-stat-val">{enrollCount}</div>
                            <div className="ic-stat-lbl">Students</div>
                        </div>
                    </div>
                    <div className="ic-stat-divider" />
                    <div className="ic-stat">
                        <div className="ic-stat-icon" style={{ color: '#8b5cf6' }}><PlayCircle size={12} /></div>
                        <div>
                            <div className="ic-stat-val">{lessonCount}</div>
                            <div className="ic-stat-lbl">Lessons</div>
                        </div>
                    </div>
                    <div className="ic-stat-divider" />
                    <div className="ic-stat">
                        <div className="ic-stat-icon" style={{ color: '#f59e0b' }}><Star size={12} /></div>
                        <div>
                            <div className="ic-stat-val">{course.averageRating ? course.averageRating.toFixed(1) : '—'}</div>
                            <div className="ic-stat-lbl">Rating</div>
                        </div>
                    </div>
                    <div className="ic-stat-divider" />
                    <div className="ic-stat">
                        <div className="ic-stat-icon" style={{ color: '#10b981' }}><DollarSign size={12} /></div>
                        <div>
                            <div className="ic-stat-val">${revenue.toLocaleString()}</div>
                            <div className="ic-stat-lbl">Revenue</div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="ic-actions">
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="dash-btn-primary ic-action-main" onClick={() => onEdit(course._id)}>
                        <Edit2 size={13} /> Edit Course
                    </motion.button>
                    <div className="ic-action-group">
                        <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                            className="table-action-btn no-gradient ic-action-icon"
                            title={course.status === 'published' ? 'Unpublish' : 'Publish'}
                            onClick={() => onTogglePublish(course)}
                            style={{ color: course.status === 'published' ? '#f59e0b' : '#10b981' }}>
                            {course.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                            className="table-action-btn no-gradient ic-action-icon"
                            title="Analytics" onClick={() => onAnalytics(course._id)}
                            style={{ color: '#6366f1' }}>
                            <BarChart2 size={14} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                            className="table-action-btn no-gradient ic-action-icon ic-delete-btn"
                            title="Delete" onClick={() => onDelete(course)}>
                            <Trash2 size={14} />
                        </motion.button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

/* ─── Course Row (List View) ────────────────────────────────── */
const CourseRow = ({ course, onEdit, onTogglePublish, onDelete, onAnalytics, index }) => {
    const enrollCount = course.enrolledStudents?.length || 0;
    const revenue = enrollCount * (course.price || 0);
    return (
        <motion.div
            layout
            className="ic-row"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.3, delay: index * 0.04 }}
            whileHover={{ backgroundColor: 'rgba(99,102,241,0.04)' }}
        >
            <div className="ic-row-thumb">
                {course.thumbnail
                    ? <img src={course.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.15)' }}><BookOpen size={18} /></div>
                }
            </div>
            <div className="ic-row-info">
                <div className="ic-row-cat">{course.department || 'General'}</div>
                <div className="ic-row-title">{course.title}</div>
            </div>
            <div className={`status-badge ${course.status === 'published' ? 'badge-active' : 'badge-pending'}`}>
                <span className="status-dot" />
                {course.status === 'published' ? 'Published' : 'Draft'}
            </div>
            <div className="ic-row-stat"><Users size={13} style={{ color: '#6366f1' }} />{enrollCount}</div>
            <div className="ic-row-stat"><Star size={13} style={{ color: '#f59e0b' }} />{course.averageRating?.toFixed(1) || '—'}</div>
            <div className="ic-row-stat" style={{ color: '#10b981', fontWeight: 800 }}>${revenue.toLocaleString()}</div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button className="table-action-btn no-gradient" title="Edit" onClick={() => onEdit(course._id)} style={{ color: '#818cf8' }}><Edit2 size={13} /></button>
                <button className="table-action-btn no-gradient" title={course.status === 'published' ? 'Unpublish' : 'Publish'} onClick={() => onTogglePublish(course)} style={{ color: course.status === 'published' ? '#f59e0b' : '#10b981' }}>{course.status === 'published' ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                <button className="table-action-btn no-gradient" title="Analytics" onClick={() => onAnalytics(course._id)} style={{ color: '#6366f1' }}><BarChart2 size={13} /></button>
                <button className="table-action-btn no-gradient" title="Delete" onClick={() => onDelete(course)} style={{ color: '#f43f5e', background: 'rgba(244,63,94,0.06) !important' }}><Trash2 size={13} /></button>
            </div>
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function InstructorCourses() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [sort, setSort] = useState('newest');
    const [viewMode, setViewMode] = useState('grid');
    const [courseToDelete, setCourseToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchMyCourses = useCallback(async () => {
        try {
            setLoading(true);
            const res = await coursesAPI.getMyCourses();
            setCourses(res.data?.data || res.data || []);
        } catch {
            toast.error('Could not load courses');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchMyCourses(); }, [fetchMyCourses]);

    const handleDelete = async () => {
        if (!courseToDelete) return;
        setDeletingId(courseToDelete._id);
        try {
            await coursesAPI.delete(courseToDelete._id);
            setCourses(prev => prev.filter(c => c._id !== courseToDelete._id));
            toast.success('Course deleted permanently');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed');
        } finally {
            setDeletingId(null);
            setCourseToDelete(null);
        }
    };

    const togglePublish = async (course) => {
        try {
            const newStatus = course.status === 'published' ? 'draft' : 'published';
            const updated = { ...course, status: newStatus };
            await coursesAPI.update(course._id, { status: newStatus });
            setCourses(prev => prev.map(c => c._id === course._id ? updated : c));
            toast.success(newStatus === 'published' ? '🌍 Course Published!' : '🔒 Course Unpublished');
        } catch {
            toast.error('Update failed');
        }
    };

    /* ── Summary stats ── */
    const summaryStats = useMemo(() => {
        const published = courses.filter(c => c.status === 'published').length;
        const totalStudents = courses.reduce((s, c) => s + (c.enrolledStudents?.length || 0), 0);
        const totalRevenue = courses.reduce((s, c) => s + (c.enrolledStudents?.length || 0) * (c.price || 0), 0);
        const avgRating = courses.length > 0 ? (courses.reduce((s, c) => s + (c.averageRating || 0), 0) / courses.length).toFixed(1) : '0.0';
        return { total: courses.length, published, totalStudents, totalRevenue, avgRating };
    }, [courses]);

    /* ── Filtered + Sorted ── */
    const filtered = useMemo(() => {
        let list = [...courses];
        if (search) list = list.filter(c => c.title?.toLowerCase().includes(search.toLowerCase()) || c.department?.toLowerCase().includes(search.toLowerCase()));
        if (filter === 'published') list = list.filter(c => c.status === 'published');
        if (filter === 'draft') list = list.filter(c => c.status !== 'published');
        if (filter === 'free') list = list.filter(c => !c.price || c.price === 0);
        if (filter === 'paid') list = list.filter(c => c.price > 0);
        if (sort === 'students') list.sort((a, b) => (b.enrolledStudents?.length || 0) - (a.enrolledStudents?.length || 0));
        else if (sort === 'rating') list.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        else if (sort === 'revenue') list.sort((a, b) => ((b.enrolledStudents?.length || 0) * (b.price || 0)) - ((a.enrolledStudents?.length || 0) * (a.price || 0)));
        else if (sort === 'title') list.sort((a, b) => a.title?.localeCompare(b.title));
        return list;
    }, [courses, search, filter, sort]);

    const cardV = { hidden: { opacity: 0, y: 20 }, visible: i => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.07 } }) };

    return (
        <DashboardLayout title="My Courses">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="dash-root">

                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div custom={0} variants={cardV} initial="hidden" animate="visible" className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(99,102,241,0.13) 0%, rgba(139,92,246,0.08) 40%, rgba(6,182,212,0.05) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(99,102,241,0.18)', borderColor: 'rgba(99,102,241,0.35)', color: '#818cf8' }}>
                                <BookMarked size={12} />
                                <span>Course Management</span>
                            </div>
                            <h1 className="id2-hero-title">
                                My <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #a5b4fc, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Courses</span>
                            </h1>
                            <p className="id2-hero-sub">
                                You have <strong>{summaryStats.total} total courses</strong> and <strong>{summaryStats.published} published</strong> to the world.
                            </p>
                            <div className="id2-hero-actions">
                                <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} className="dash-btn-primary" onClick={() => navigate('/dashboard/instructor/create')}>
                                    <Plus size={15} /> Create New Course
                                </motion.button>
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Course Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Students', value: summaryStats.totalStudents.toLocaleString(), icon: <Users size={20} />, color: '#818cf8' },
                                    { label: 'Revenue', value: `$${summaryStats.totalRevenue.toLocaleString()}`, icon: <DollarSign size={20} />, color: '#10b981' },
                                    { label: 'Avg Rating', value: summaryStats.avgRating, icon: <Star size={20} />, color: '#f59e0b' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>PUBLISHED RATE</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#818cf8' }}>{summaryStats.published} / {summaryStats.total}</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: summaryStats.total > 0 ? `${(summaryStats.published / summaryStats.total) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #6366f1, #818cf8)', boxShadow: '0 0 8px rgba(99,102,241,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Controls Bar ── */}
                <motion.div custom={1} variants={cardV} initial="hidden" animate="visible" className="ic-controls">
                    {/* Search */}
                    <div className="ic-search-wrap">
                        <Search size={14} className="ic-search-icon" />
                        <ValidatedInput
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search your courses..."
                            validationType="name"
                            className="dash-input ic-search-input"
                        />
                        {search && (
                            <button className="no-gradient ic-search-clear" onClick={() => setSearch('')} style={{ background: 'transparent !important', border: 'none !important', boxShadow: 'none !important' }}>
                                <X size={13} />
                            </button>
                        )}
                    </div>

                    {/* Filter tabs */}
                    <div className="id2-pill-group ic-filter-group" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                        {[['all','All Courses'],['published','Published'],['draft','Drafts'],['free','Free'],['paid','Paid']].map(([k,l]) => (
                            <button key={k} className="no-gradient id2-pill" data-active={filter === k} onClick={() => setFilter(k)}>{l}</button>
                        ))}
                    </div>

                    {/* Sort */}
                    <div className="ic-sort-wrap" style={{ marginLeft: 'auto' }}>
                        <select className="dash-select ic-sort-select" value={sort} onChange={e => setSort(e.target.value)}>
                            <option value="newest">Sort: Default</option>
                            <option value="students">Most Students</option>
                            <option value="rating">Highest Rated</option>
                            <option value="revenue">Most Revenue</option>
                            <option value="title">A–Z Title</option>
                        </select>
                    </div>

                    {/* View toggle */}
                    <div style={{ flexBasis: '100%', marginTop: '8px', display: 'flex' }}>
                        <div className="id2-pill-group ic-view-toggle">
                            <button className="no-gradient id2-pill" data-active={viewMode === 'grid'} onClick={() => setViewMode('grid')}><LayoutGrid size={15} /></button>
                            <button className="no-gradient id2-pill" data-active={viewMode === 'list'} onClick={() => setViewMode('list')}><List size={16} /></button>
                        </div>
                    </div>
                </motion.div>

                {/* ── Results count ── */}
                <AnimatePresence>
                    {search && (
                        <motion.div key="count" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                            Showing {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "<span style={{ color: '#818cf8' }}>{search}</span>"
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Content ── */}
                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px,1fr))', gap: 24 }}>
                        {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="ic-empty">
                        <div className="ic-empty-icon"><Sparkles size={40} /></div>
                        <h3 className="ic-empty-title">{search ? 'No courses found' : 'Start Your Teaching Journey'}</h3>
                        <p className="ic-empty-sub">
                            {search ? `No courses match "${search}". Try a different keyword.` : 'Create your first course and share your expertise with students worldwide.'}
                        </p>
                        {!search && (
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                className="dash-btn-primary" onClick={() => navigate('/dashboard/instructor/create')}>
                                <Plus size={15} /> Create Your First Course
                            </motion.button>
                        )}
                    </motion.div>
                ) : viewMode === 'grid' ? (
                    <motion.div layout className="ic-grid">
                        <AnimatePresence mode="popLayout">
                            {filtered.map((c, i) => (
                                <CourseCard key={c._id} course={c} index={i}
                                    onEdit={id => navigate(`/dashboard/instructor/content/${id}`)}
                                    onTogglePublish={togglePublish}
                                    onDelete={setCourseToDelete}
                                    onAnalytics={() => navigate('/dashboard/instructor/analytics')}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    /* List view */
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ic-list-container">
                        <div className="ic-list-header">
                            <span>Course</span>
                            <span>Status</span>
                            <span>Students</span>
                            <span>Rating</span>
                            <span>Revenue</span>
                            <span>Actions</span>
                        </div>
                        <AnimatePresence mode="popLayout">
                            {filtered.map((c, i) => (
                                <CourseRow key={c._id} course={c} index={i}
                                    onEdit={() => navigate(`/dashboard/instructor/content/${c._id}`)}
                                    onTogglePublish={togglePublish}
                                    onDelete={setCourseToDelete}
                                    onAnalytics={() => navigate('/dashboard/instructor/analytics')}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>

            {/* ── Delete Confirm Modal ── */}
            <AnimatePresence>
                {courseToDelete && (
                    <DeleteModal
                        course={courseToDelete}
                        onConfirm={handleDelete}
                        onCancel={() => setCourseToDelete(null)}
                    />
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
