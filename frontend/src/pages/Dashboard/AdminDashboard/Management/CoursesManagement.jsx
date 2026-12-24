import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import {
    BookOpen, Search, Filter, Plus, Eye, Edit2, Trash2, Users,
    Star, DollarSign, TrendingUp, CheckCircle, Clock, XCircle, BarChart2, X, PlayCircle, Tag, List, RotateCcw, SlidersHorizontal, Layers, LayoutGrid
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI } from '../../../../services/api';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const STATUS_CFG = {
    published: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: <CheckCircle size={12} />, label: 'Published' },
    under_review: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Clock size={12} />, label: 'Under Review' },
    draft: { color: 'rgba(255,255,255,0.4)', bg: 'rgba(255,255,255,0.05)', icon: <XCircle size={12} />, label: 'Draft' },
};

const CAT_COLORS = { 'Web Development': '#0563f3', 'Data Science': '#10b981', 'Design': '#8b5cf6', 'Cloud Computing': '#f59e0b', 'Cybersecurity': '#f43f5e' };

export default function CoursesManagement() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('table');
    const [viewCourse, setViewCourse] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [levelFilter, setLevelFilter] = useState('all');
    const [priceFilter, setPriceFilter] = useState('all');

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const res = await adminAPI.getCourses();
            if (res.data?.success) {
                setCourses(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to fetch courses");
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => {
        const safeCourses = courses || [];
        return safeCourses.filter(c => {
            const titleMatch = c.title?.toLowerCase().includes(search.toLowerCase());
            const instMatch = c.instructorId?.fullName?.toLowerCase().includes(search.toLowerCase());
            const matchSearch = titleMatch || instMatch;
            const matchStatus = statusFilter === 'all' || c.status === statusFilter;
            
            // Flexible Category / Department Match
            const courseCat = (c.category || c.department || '').toLowerCase().trim();
            const targetCat = categoryFilter.toLowerCase().replace('_', ' ');
            const matchCat = categoryFilter === 'all' || 
                             courseCat === targetCat ||
                             courseCat.includes(targetCat) || 
                             targetCat.includes(courseCat);

            // Level match
            const matchLevel = levelFilter === 'all' || (c.level && c.level.toLowerCase() === levelFilter.toLowerCase());

            // Price match
            const matchPrice = priceFilter === 'all' ||
                (priceFilter === 'free' && (!c.price || c.price === 0)) ||
                (priceFilter === 'paid' && c.price > 0);

            return matchSearch && matchStatus && matchCat && matchLevel && matchPrice;
        });
    }, [courses, search, statusFilter, categoryFilter, levelFilter, priceFilter]);

    const activeFilterCount = useMemo(() => {
        return (statusFilter !== 'all' ? 1 : 0) +
               (categoryFilter !== 'all' ? 1 : 0) +
               (levelFilter !== 'all' ? 1 : 0) +
               (priceFilter !== 'all' ? 1 : 0);
    }, [statusFilter, categoryFilter, levelFilter, priceFilter]);

    const resetAllFilters = () => {
        setStatusFilter('all');
        setCategoryFilter('all');
        setLevelFilter('all');
        setPriceFilter('all');
        setSearch('');
    };

    const stats = useMemo(() => {
        const safeCourses = courses || [];
        return {
            total: safeCourses.length,
            published: safeCourses.filter(c => c.status === 'published').length,
            underReview: safeCourses.filter(c => c.status === 'under_review').length,
            drafts: safeCourses.filter(c => c.status === 'draft').length,
            totalStudents: safeCourses.reduce((a, c) => a + (c.students?.length || 0), 0),
        };
    }, [courses]);

    const approve = async (id) => {
        try {
            const res = await adminAPI.updateCourse(id, { status: 'published' });
            if (res.data?.success) {
                setCourses(prev => prev.map(c => c._id === id ? { ...c, status: 'published' } : c));
                toast.success('Course published successfully!');
            }
        } catch (error) {
            toast.error("Failed to approve course");
        }
    };

    const removeCourse = async (course) => {
        try {
            const res = await adminAPI.deleteCourse(course._id);
            if (res.data?.success) {
                setCourses(prev => prev.filter(c => c._id !== course._id));
                toast.success(`"${course.title}" removed from platform.`);
                setConfirmDelete(null);
            }
        } catch (error) {
            toast.error("Failed to delete course");
        }
    };

    const getInstructorName = (c) => c.instructorId?.fullName || 'Unknown';

    const exportColumns = [
        { header: 'Course Title', key: 'title' },
        { header: 'Instructor', key: c => getInstructorName(c) },
        { header: 'Category', key: 'category' },
        { header: 'Students', key: c => c.students?.length || 0 },
        { header: 'Rating', key: c => c.averageRating || 'New' },
        { header: 'Price ($)', key: c => c.price || 'Free' },
        { header: 'Status', key: 'status' },
    ];

    return (
        <DashboardLayout title="Courses Management" fullHeight>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                {/* Premium Glassmorphic Hero Banner */}
                <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className="ad-hero" style={{ marginBottom: 12 }}>
                    <div className="ad-hero-orbs">
                        <motion.div className="ad-orb ad-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                        <motion.div className="ad-orb ad-orb-2" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }} />
                        <motion.div className="ad-orb ad-orb-3" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }} />
                    </div>
                    <div className="ad-hero-inner">
                        <div className="ad-hero-left">
                            <span className="ad-hero-badge" style={{ color: '#c4b5fd', borderColor: 'rgba(139,92,246,0.3)', background: 'rgba(139,92,246,0.15)' }}><BookOpen size={14} /> Course Catalog</span>
                            <h1 className="ad-hero-title">Courses Management</h1>
                            <p className="ad-hero-sub">Review, publish, and manage all platform courses</p>
                            
                            <div className="ad-hero-actions" style={{ display: 'flex', gap: 10, position: 'relative', marginTop: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                                <button
                                    className="dash-btn-outline"
                                    style={{
                                        padding: '10px 18px',
                                        background: filterMenuOpen || activeFilterCount > 0 ? 'rgba(5,99,243,0.15)' : 'rgba(255,255,255,0.05)',
                                        color: filterMenuOpen || activeFilterCount > 0 ? '#60a5fa' : '#fff',
                                        borderColor: filterMenuOpen || activeFilterCount > 0 ? 'rgba(5,99,243,0.4)' : 'rgba(255,255,255,0.12)',
                                        fontSize: '0.82rem',
                                        fontWeight: 800,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 10,
                                        borderRadius: 12,
                                        transition: 'all 0.2s ease',
                                        boxShadow: activeFilterCount > 0 ? '0 0 15px rgba(5,99,243,0.25)' : 'none'
                                    }}
                                    onClick={() => setFilterMenuOpen(!filterMenuOpen)}
                                >
                                    <Filter size={15} /> Filter
                                    {activeFilterCount > 0 && (
                                        <span style={{
                                            background: 'linear-gradient(135deg, #0563f3, #6366f1)',
                                            color: '#fff',
                                            fontSize: '0.68rem',
                                            fontWeight: 900,
                                            padding: '2px 7px',
                                            borderRadius: 20,
                                            minWidth: 18,
                                            textAlign: 'center',
                                            lineHeight: 1.2
                                        }}>
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </button>

                                <AnimatePresence>
                                    {filterMenuOpen && (
                                        <>
                                            <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setFilterMenuOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                                style={{
                                                    position: 'absolute',
                                                    top: 52,
                                                    left: 0,
                                                    background: 'linear-gradient(160deg, rgba(14, 23, 55, 0.98), rgba(9, 15, 38, 0.99))',
                                                    border: '1px solid rgba(255, 255, 255, 0.14)',
                                                    borderRadius: 20,
                                                    padding: '22px',
                                                    zIndex: 100,
                                                    backdropFilter: 'blur(24px)',
                                                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), 0 0 30px rgba(99, 102, 241, 0.15)',
                                                    width: 320,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: 20
                                                }}
                                            >
                                                {/* Header */}
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                        <div style={{ padding: 6, borderRadius: 8, background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', display: 'flex' }}>
                                                            <Filter size={14} />
                                                        </div>
                                                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.2px' }}>Filter Courses</span>
                                                    </div>
                                                    {activeFilterCount > 0 ? (
                                                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#818cf8', background: 'rgba(99, 102, 241, 0.12)', padding: '3px 9px', borderRadius: 20, border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                                                            {activeFilterCount} Active
                                                        </span>
                                                    ) : (
                                                        <button onClick={() => setFilterMenuOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'flex', padding: 4 }}>
                                                            <X size={15} />
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Course Category */}
                                                <div>
                                                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <Tag size={11} style={{ color: '#818cf8' }} /> Course Category
                                                    </div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                        {[
                                                            { id: 'all', label: 'All Categories' },
                                                            { id: 'web_dev', label: 'Web Dev', color: '#0563f3' },
                                                            { id: 'data_science', label: 'Data Science', color: '#10b981' },
                                                            { id: 'mobile_dev', label: 'Mobile Dev', color: '#8b5cf6' },
                                                            { id: 'design', label: 'Design', color: '#ec4899' },
                                                            { id: 'business', label: 'Business', color: '#f59e0b' },
                                                        ].map(c => {
                                                            const isSelected = categoryFilter === c.id;
                                                            const accentColor = c.color || '#818cf8';
                                                            return (
                                                                <button
                                                                    key={c.id}
                                                                    className="no-gradient"
                                                                    onClick={() => setCategoryFilter(c.id)}
                                                                    style={{
                                                                        padding: '8px 10px',
                                                                        borderRadius: 10,
                                                                        fontSize: '0.73rem',
                                                                        fontWeight: 700,
                                                                        border: '1px solid',
                                                                        borderColor: isSelected ? accentColor : 'rgba(255,255,255,0.08)',
                                                                        background: isSelected ? `${accentColor}22` : 'rgba(255,255,255,0.03)',
                                                                        color: isSelected ? accentColor : 'rgba(255,255,255,0.6)',
                                                                        cursor: 'pointer',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: 6,
                                                                        transition: 'all 0.18s ease'
                                                                    }}
                                                                >
                                                                    <span style={{
                                                                        width: 6,
                                                                        height: 6,
                                                                        borderRadius: '50%',
                                                                        background: isSelected ? accentColor : 'rgba(255,255,255,0.2)',
                                                                        boxShadow: isSelected ? `0 0 8px ${accentColor}` : 'none'
                                                                    }} />
                                                                    {c.label}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Publish Status */}
                                                <div>
                                                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <BookOpen size={11} style={{ color: '#10b981' }} /> Publish Status
                                                    </div>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                        {[
                                                            { id: 'all', label: 'All Statuses', icon: <BookOpen size={12} />, color: '#60a5fa' },
                                                            { id: 'published', label: 'Published', icon: <CheckCircle size={12} />, color: '#10b981' },
                                                            { id: 'under_review', label: 'Review', icon: <Clock size={12} />, color: '#f59e0b' },
                                                            { id: 'draft', label: 'Drafts', icon: <Edit2 size={12} />, color: 'rgba(255,255,255,0.5)' }
                                                        ].map(s => {
                                                            const isSelected = statusFilter === s.id;
                                                            return (
                                                                <button
                                                                    key={s.id}
                                                                    className="no-gradient"
                                                                    onClick={() => setStatusFilter(s.id)}
                                                                    style={{
                                                                        padding: '9px 10px',
                                                                        borderRadius: 10,
                                                                        fontSize: '0.75rem',
                                                                        fontWeight: 700,
                                                                        border: '1px solid',
                                                                        borderColor: isSelected ? s.color : 'rgba(255,255,255,0.08)',
                                                                        background: isSelected ? `${s.color}20` : 'rgba(255,255,255,0.03)',
                                                                        color: isSelected ? '#fff' : 'rgba(255,255,255,0.6)',
                                                                        cursor: 'pointer',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: 8,
                                                                        transition: 'all 0.18s ease'
                                                                    }}
                                                                >
                                                                    <span style={{ color: isSelected ? s.color : 'rgba(255,255,255,0.4)', display: 'flex' }}>{s.icon}</span>
                                                                    <span>{s.label}</span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Level & Price Selectors */}
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                                    <div>
                                                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>Level</div>
                                                        <select
                                                            value={levelFilter}
                                                            onChange={e => setLevelFilter(e.target.value)}
                                                            style={{
                                                                width: '100%',
                                                                padding: '8px 10px',
                                                                background: 'rgba(255,255,255,0.04)',
                                                                border: '1px solid rgba(255,255,255,0.1)',
                                                                borderRadius: 10,
                                                                color: '#fff',
                                                                fontSize: '0.75rem',
                                                                fontWeight: 700,
                                                                outline: 'none',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <option value="all" style={{ background: '#0a122d' }}>All Levels</option>
                                                            <option value="beginner" style={{ background: '#0a122d' }}>Beginner</option>
                                                            <option value="intermediate" style={{ background: '#0a122d' }}>Intermediate</option>
                                                            <option value="advanced" style={{ background: '#0a122d' }}>Advanced</option>
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>Pricing</div>
                                                        <select
                                                            value={priceFilter}
                                                            onChange={e => setPriceFilter(e.target.value)}
                                                            style={{
                                                                width: '100%',
                                                                padding: '8px 10px',
                                                                background: 'rgba(255,255,255,0.04)',
                                                                border: '1px solid rgba(255,255,255,0.1)',
                                                                borderRadius: 10,
                                                                color: '#fff',
                                                                fontSize: '0.75rem',
                                                                fontWeight: 700,
                                                                outline: 'none',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <option value="all" style={{ background: '#0a122d' }}>All Prices</option>
                                                            <option value="free" style={{ background: '#0a122d' }}>Free Courses</option>
                                                            <option value="paid" style={{ background: '#0a122d' }}>Paid Courses</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />

                                                {/* Actions */}
                                                <div style={{ display: 'flex', gap: 8 }}>
                                                    <button
                                                        className="dash-btn-outline"
                                                        style={{
                                                            flex: 1,
                                                            padding: '9px',
                                                            fontSize: '0.75rem',
                                                            borderColor: 'rgba(255,255,255,0.1)',
                                                            color: 'rgba(255,255,255,0.6)',
                                                            fontWeight: 800,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: 6
                                                        }}
                                                        onClick={resetAllFilters}
                                                    >
                                                        <RotateCcw size={12} /> Reset
                                                    </button>

                                                    <button
                                                        className="dash-btn-primary"
                                                        style={{
                                                            flex: 1.2,
                                                            padding: '9px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: 800,
                                                            background: 'linear-gradient(135deg, #0563f3, #4f46e5)',
                                                            boxShadow: '0 4px 15px rgba(5,99,243,0.3)'
                                                        }}
                                                        onClick={() => setFilterMenuOpen(false)}
                                                    >
                                                        Apply Filters
                                                    </button>
                                                </div>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>

                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Courses_Catalog')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Courses_Catalog', 'Platform Courses Catalog')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Courses_Catalog')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Courses_Catalog')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Platform Courses Catalog')}
                                    disabled={!filtered.length}
                                />
                                
                                 {/* Separator Divider */}
                                <div style={{ width: 1, height: 24, background: 'rgba(255, 255, 255, 0.12)', margin: '0 4px' }} />

                                {/* Ultra-Premium Glass Segmented View Mode Selector */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    background: 'rgba(5, 12, 32, 0.65)',
                                    padding: '4px 5px',
                                    borderRadius: 14,
                                    border: '1px solid rgba(255, 255, 255, 0.12)',
                                    boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.5), 0 4px 12px rgba(0, 0, 0, 0.2)'
                                }}>
                                    {[
                                        { id: 'grid', label: 'Grid', icon: <LayoutGrid size={14} />, grad: 'linear-gradient(135deg, #8b5cf6, #6366f1)', shadow: '0 4px 14px rgba(139,92,246,0.4)' },
                                        { id: 'table', label: 'List', icon: <List size={14} />, grad: 'linear-gradient(135deg, #0563f3, #3b82f6)', shadow: '0 4px 14px rgba(5,99,243,0.4)' }
                                    ].map(v => {
                                        const isActive = viewMode === v.id;
                                        return (
                                            <motion.button
                                                key={v.id}
                                                className="no-gradient"
                                                whileHover={{ scale: 1.04 }}
                                                whileTap={{ scale: 0.96 }}
                                                onClick={() => setViewMode(v.id)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 7,
                                                    padding: '7px 14px',
                                                    borderRadius: 10,
                                                    fontSize: '0.78rem',
                                                    fontWeight: 800,
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    background: isActive ? v.grad : 'transparent',
                                                    color: isActive ? '#fff' : 'rgba(255, 255, 255, 0.5)',
                                                    boxShadow: isActive ? v.shadow : 'none'
                                                }}
                                            >
                                                <span style={{ display: 'flex', opacity: isActive ? 1 : 0.6 }}>{v.icon}</span>
                                                <span>{v.label}</span>
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right Panel Stats */}
                        <div className="ad-hero-panel sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ minWidth: 340 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Platform Courses</div>
                                <BookOpen size={16} color="#8b5cf6" />
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                                <div style={{ fontSize: '3rem', fontWeight: 950, color: '#fff', lineHeight: 1, letterSpacing: '-2px' }}>{stats.total}</div>
                                <div style={{ paddingBottom: 6 }}>
                                    <div style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircle size={14} /> {stats.published} Published</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 8 }}>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Review</div>
                                    <div style={{ fontSize: '1.1rem', color: '#f59e0b', fontWeight: 900, margin: 0 }}>{stats.underReview}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Drafts</div>
                                    <div style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.6)', fontWeight: 900, margin: 0 }}>{stats.drafts}</div>
                                </div>
                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 4px 0' }}>Students</div>
                                    <div style={{ fontSize: '1.1rem', color: '#0563f3', fontWeight: 900, margin: 0 }}>{stats.totalStudents.toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Insane Glassmorphic Filters & Search Control Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        background: 'linear-gradient(135deg, rgba(16, 26, 62, 0.75), rgba(9, 15, 38, 0.85))',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: 22,
                        padding: '18px 24px',
                        backdropFilter: 'blur(20px)',
                        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                        margin: '10px 0 14px 0'
                    }}
                >
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        {/* Search Input Box */}
                        <div style={{ position: 'relative', flex: 1, minWidth: 280, maxWidth: 440 }}>
                            <Search size={15} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(99, 102, 241, 0.8)' }} />
                            <ValidatedInput
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search by title, category, or instructor..."
                                className="dash-input"
                                style={{
                                    paddingLeft: 44,
                                    paddingRight: search ? 38 : 16,
                                    height: 44,
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    borderColor: 'rgba(255, 255, 255, 0.12)',
                                    borderRadius: 14,
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: '#fff',
                                    transition: 'all 0.2s ease'
                                }}
                                validationType="name"
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch('')}
                                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'flex', padding: 4 }}
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        {/* Status Filter Pill Segmented Control */}
                        <div style={{
                            display: 'flex',
                            gap: 6,
                            background: 'rgba(5, 12, 32, 0.6)',
                            padding: 5,
                            borderRadius: 16,
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
                        }}>
                            {[
                                { id: 'all', label: 'All Statuses', icon: <BookOpen size={13} />, grad: 'linear-gradient(135deg, #0563f3, #4f46e5)', shadow: '0 4px 14px rgba(5,99,243,0.4)' },
                                { id: 'published', label: 'Published', icon: <CheckCircle size={13} />, grad: 'linear-gradient(135deg, #10b981, #059669)', shadow: '0 4px 14px rgba(16,185,129,0.4)' },
                                { id: 'under_review', label: 'Review', icon: <Clock size={13} />, grad: 'linear-gradient(135deg, #f59e0b, #d97706)', shadow: '0 4px 14px rgba(245,158,11,0.4)' },
                                { id: 'draft', label: 'Draft', icon: <Edit2 size={13} />, grad: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', shadow: '0 4px 14px rgba(139,92,246,0.4)' }
                            ].map(s => {
                                const isSelected = statusFilter === s.id;
                                return (
                                    <motion.button
                                        key={s.id}
                                        className="no-gradient"
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => setStatusFilter(s.id)}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: 12,
                                            fontSize: '0.8rem',
                                            fontWeight: 800,
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            background: isSelected ? s.grad : 'transparent',
                                            color: isSelected ? '#fff' : 'rgba(255,255,255,0.5)',
                                            boxShadow: isSelected ? s.shadow : 'none',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 7
                                        }}
                                    >
                                        <span style={{ display: 'flex', opacity: isSelected ? 1 : 0.6 }}>{s.icon}</span>
                                        <span>{s.label}</span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Active Filter Chips Row */}
                    {(activeFilterCount > 0 || search) && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                paddingTop: 10,
                                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                                flexWrap: 'wrap'
                            }}
                        >
                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginRight: 4 }}>
                                Active Filters:
                            </span>

                            {search && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(5,99,243,0.15)', color: '#60a5fa', border: '1px solid rgba(5,99,243,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Search: "{search}"
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />
                                </span>
                            )}

                            {categoryFilter !== 'all' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(139,92,246,0.15)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Category: {categoryFilter.replace('_', ' ')}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setCategoryFilter('all')} />
                                </span>
                            )}

                            {levelFilter !== 'all' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(16,185,129,0.15)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Level: {levelFilter}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setLevelFilter('all')} />
                                </span>
                            )}

                            {priceFilter !== 'all' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(245,158,11,0.15)', color: '#fcd34d', border: '1px solid rgba(245,158,11,0.3)', fontSize: '0.72rem', fontWeight: 800 }}>
                                    Price: {priceFilter}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setPriceFilter('all')} />
                                </span>
                            )}

                            <button
                                onClick={resetAllFilters}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    padding: '4px 10px',
                                    borderRadius: 20,
                                    background: 'rgba(244,63,94,0.15)',
                                    color: '#f43f5e',
                                    border: '1px solid rgba(244,63,94,0.3)',
                                    fontSize: '0.72rem',
                                    fontWeight: 900,
                                    cursor: 'pointer',
                                    marginLeft: 'auto',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <RotateCcw size={11} /> Reset All
                            </button>
                        </motion.div>
                    )}
                </motion.div>

                {/* Content */}
                {loading ? (
                    <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.5)' }}>Loading courses...</div>
                ) : viewMode === 'grid' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                        <AnimatePresence>
                            {filtered.map((c, i) => {
                                const sc = STATUS_CFG[c.status] || STATUS_CFG.draft;
                                const cc = CAT_COLORS[c.category] || '#6366f1';
                                const instructorName = getInstructorName(c);
                                return (
                                    <motion.div key={c._id || i} className="dashboard-card-premium" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -5 }}>
                                        <div style={{ height: 100, background: `linear-gradient(135deg, ${cc}20, rgba(8,16,48,0.9))`, borderRadius: 14, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${cc}20`, overflow: 'hidden' }}>
                                            {c.thumbnail ? (
                                                <img src={c.thumbnail.startsWith('http') ? c.thumbnail : `http://localhost:5000${c.thumbnail}`} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                                            ) : (
                                                <BookOpen size={36} color={cc} style={{ opacity: 0.4 }} />
                                            )}
                                        </div>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 20, background: sc.bg, color: sc.color, fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', marginBottom: 10 }}>{sc.icon}{sc.label}</span>
                                        <h4 style={{ margin: '0 0 6px', color: '#fff', fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.4 }}>{c.title}</h4>
                                        <p style={{ margin: '0 0 14px', fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>by {instructorName}</p>
                                        <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
                                            <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: 4 }}><Users size={12} />{c.students?.length || 0}</span>
                                            <span style={{ fontSize: '0.78rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 4 }}><Star size={12} style={{ fill: '#f59e0b' }} />{c.averageRating || 'New'}</span>
                                            <span style={{ fontSize: '0.78rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={12} />{c.price || 'Free'}</span>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            {c.status === 'under_review' && <button className="dash-btn-primary" style={{ flex: 1, fontSize: '0.78rem', padding: '8px' }} onClick={() => approve(c._id)}>Approve</button>}
                                            <button className="dash-btn-outline" onClick={() => setViewCourse(c)} style={{ flex: 1, fontSize: '0.78rem', padding: '8px', display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'center' }}><Eye size={13} /> View</button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                ) : (
                    <motion.div className="dashboard-card-premium" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto', padding: '0 4px' }}>
                            <table className="dash-table" style={{ minWidth: 900, borderCollapse: 'separate', borderSpacing: '0 8px', width: '100%' }}>
                                <thead>
                                    <tr style={{ background: 'transparent' }}>
                                        <th style={{ padding: '0 20px 12px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Course Info</th>
                                        <th style={{ padding: '0 10px 12px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Instructor</th>
                                        <th style={{ padding: '0 10px 12px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Metrics</th>
                                        <th style={{ padding: '0 10px 12px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                                        <th style={{ padding: '0 20px 12px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody style={{ background: 'transparent' }}>
                                    <AnimatePresence>
                                        {filtered.map((c, i) => {
                                            const sc = STATUS_CFG[c.status] || STATUS_CFG.draft;
                                            const cc = CAT_COLORS[c.category] || '#6366f1';
                                            const instructorName = getInstructorName(c);
                                            const thumbnail = c.thumbnail ? (c.thumbnail.startsWith('http') ? c.thumbnail : `http://localhost:5000${c.thumbnail}`) : null;

                                            return (
                                                <motion.tr
                                                    key={c._id || i}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
                                                    transition={{ delay: i * 0.03 }}
                                                    style={{
                                                        background: 'rgba(255,255,255,0.025)',
                                                        borderRadius: 16,
                                                        transition: 'all 0.2s ease'
                                                    }}
                                                    whileHover={{ background: 'rgba(255,255,255,0.05)', scale: 1.005 }}
                                                >
                                                    <td style={{ padding: '12px 20px', borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                            <div style={{ width: 44, height: 44, borderRadius: 10, background: cc + '20', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: thumbnail ? '1px solid rgba(255,255,255,0.1)' : 'none', flexShrink: 0 }}>
                                                                {thumbnail ? (
                                                                    <img src={thumbnail} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                ) : (
                                                                    <BookOpen size={18} color={cc} />
                                                                )}
                                                            </div>
                                                            <div style={{ minWidth: 0 }}>
                                                                <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.92rem', letterSpacing: '-0.3px', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 }} title={c.title}>{c.title}</div>
                                                                <span style={{ padding: '2px 6px', borderRadius: 4, background: cc + '15', color: cc, fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.category}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '12px 10px' }}>
                                                        <div style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700 }}>{instructorName}</div>
                                                        <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', fontWeight: 600 }}>Lead Instructor</div>
                                                    </td>
                                                    <td style={{ padding: '12px 10px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>Ardayda</span>
                                                                <span style={{ color: '#0563f3', fontWeight: 800, fontSize: '0.9rem' }}>{(c.students?.length || 0).toLocaleString()}</span>
                                                            </div>
                                                            <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.06)' }} />
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>Rating</span>
                                                                <span style={{ color: '#f59e0b', fontWeight: 800, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 3 }}>
                                                                    <Star size={11} style={{ fill: '#f59e0b' }} /> {c.averageRating > 0 ? c.averageRating.toFixed(1) : '—'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '12px 10px' }}>
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 5,
                                                            padding: '5px 12px',
                                                            borderRadius: 10,
                                                            background: sc.bg,
                                                            color: sc.color,
                                                            fontSize: '0.7rem',
                                                            fontWeight: 900,
                                                            textTransform: 'uppercase',
                                                            border: `1px solid ${sc.color}25`,
                                                            backdropFilter: 'blur(5px)'
                                                        }}>
                                                            {sc.icon} {sc.label}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '12px 20px', borderTopRightRadius: 16, borderBottomRightRadius: 16 }}>
                                                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                                                            {c.status === 'under_review' && (
                                                                <button
                                                                    className="table-action-btn"
                                                                    style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)', padding: '5px 10px', borderRadius: 8, fontSize: '0.7rem', fontWeight: 800 }}
                                                                    onClick={() => approve(c._id)}
                                                                >
                                                                    Publish
                                                                </button>
                                                            )}
                                                            <button
                                                                className="table-action-btn"
                                                                style={{ background: 'rgba(5,99,243,0.1)', color: '#0563f3', border: '1px solid rgba(5,99,243,0.2)', padding: '7px', borderRadius: 8 }}
                                                                onClick={() => setViewCourse(c)}
                                                            >
                                                                <Eye size={15} />
                                                            </button>
                                                            <button
                                                                className="table-action-btn"
                                                                style={{ background: 'rgba(244,63,94,0.1)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.2)', padding: '7px', borderRadius: 8 }}
                                                                onClick={() => setConfirmDelete(c)}
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            );
                                        })}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </motion.div>

            {/* View Course Modal */}
            <AnimatePresence>
                {viewCourse && (
                    <div className="dash-modal-overlay" onClick={() => setViewCourse(null)} style={{ zIndex: 9999 }}>
                        <motion.div
                            className="dash-modal"
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={e => e.stopPropagation()}
                            style={{ padding: 0, overflow: 'hidden', maxWidth: 650 }}
                        >
                            <div style={{ position: 'relative', height: 160, background: `linear-gradient(135deg, ${(CAT_COLORS[viewCourse.category] || '#0563f3')}30, rgba(8,16,48,0.9))`, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                {viewCourse.thumbnail && (
                                    <img
                                        src={viewCourse.thumbnail.startsWith('http') ? viewCourse.thumbnail : `http://localhost:5000${viewCourse.thumbnail}`}
                                        alt={viewCourse.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
                                    />
                                )}
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #080e2c, transparent)' }} />
                                <button className="dash-modal-close" onClick={() => setViewCourse(null)} style={{ background: 'rgba(0,0,0,0.5) !important', border: 'none', color: '#fff', position: 'absolute', top: 16, right: 16 }}>
                                    <X size={18} />
                                </button>

                                <div style={{ position: 'absolute', bottom: 20, left: 32, display: 'flex', gap: 10 }}>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 20, background: (STATUS_CFG[viewCourse.status] || STATUS_CFG.draft).bg, color: (STATUS_CFG[viewCourse.status] || STATUS_CFG.draft).color, fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', backdropFilter: 'blur(10px)' }}>
                                        {(STATUS_CFG[viewCourse.status] || STATUS_CFG.draft).icon}
                                        {(STATUS_CFG[viewCourse.status] || STATUS_CFG.draft).label}
                                    </span>
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 20, background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.75rem', fontWeight: 800, backdropFilter: 'blur(10px)' }}>
                                        <Tag size={12} /> {viewCourse.category}
                                    </span>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                                {['overview', 'curriculum'].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setActiveTab(t)}
                                        style={{
                                            padding: '16px 32px',
                                            background: 'none',
                                            border: 'none',
                                            color: activeTab === t ? '#fff' : 'rgba(255,255,255,0.4)',
                                            fontSize: '0.85rem',
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                            position: 'relative',
                                            textTransform: 'uppercase',
                                            letterSpacing: '1px'
                                        }}
                                    >
                                        {t}
                                        {activeTab === t && (
                                            <motion.div layoutId="modalTab" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: '#0563f3' }} />
                                        )}
                                    </button>
                                ))}
                            </div>

                            <div style={{ padding: '32px', maxHeight: '60vh', overflowY: 'auto' }}>
                                {activeTab === 'overview' ? (
                                    <>
                                        <h2 style={{ margin: '0 0 8px', fontSize: '1.6rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1.2 }}>{viewCourse.title}</h2>
                                        <p style={{ margin: '0 0 24px', color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                                            {viewCourse.description || "No detailed description provided for this course."}
                                        </p>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                                            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}><DollarSign size={14} /> Price</div>
                                                <div style={{ color: '#10b981', fontSize: '1.2rem', fontWeight: 900 }}>${viewCourse.price || '0.00'}</div>
                                            </div>
                                            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}><Users size={14} /> Enrolled</div>
                                                <div style={{ color: '#0563f3', fontSize: '1.2rem', fontWeight: 900 }}>{(viewCourse.students?.length || 0).toLocaleString()}</div>
                                            </div>
                                            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}><Star size={14} /> Rating</div>
                                                <div style={{ color: '#f59e0b', fontSize: '1.2rem', fontWeight: 900 }}>{viewCourse.averageRating > 0 ? viewCourse.averageRating.toFixed(1) : 'New'}</div>
                                            </div>
                                            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}><List size={14} /> Lessons</div>
                                                <div style={{ color: '#8b5cf6', fontSize: '1.2rem', fontWeight: 900 }}>{viewCourse.modules?.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0) || 0}</div>
                                            </div>
                                        </div>

                                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 16, padding: 20, marginBottom: 24 }}>
                                            <h4 style={{ margin: '0 0 12px', fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>Instructor Information</h4>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(5,99,243,0.2)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 900 }}>
                                                    {getInstructorName(viewCourse).substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>{getInstructorName(viewCourse)}</div>
                                                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>Course Creator</div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                                        {viewCourse.modules && viewCourse.modules.length > 0 ? (
                                            viewCourse.modules.map((mod, mi) => (
                                                <div key={mi} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                                    <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <h5 style={{ margin: 0, color: '#fff', fontWeight: 800, fontSize: '0.9rem' }}>Module {mi + 1}: {mod.title}</h5>
                                                        <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, textTransform: 'uppercase' }}>{mod.lessons?.length || 0} Lessons</span>
                                                    </div>
                                                    <div style={{ padding: '10px 0' }}>
                                                        {mod.lessons?.map((les, li) => (
                                                            <div key={li} style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: li === mod.lessons.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)' }}>
                                                                <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                                                    <PlayCircle size={14} />
                                                                </div>
                                                                <div style={{ flex: 1 }}>
                                                                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', fontWeight: 600 }}>{les.title}</div>
                                                                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>{les.duration || '00:00'}</div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                                                <BookOpen size={40} style={{ marginBottom: 16, opacity: 0.2 }} />
                                                <div style={{ fontSize: '0.9rem' }}>No curriculum modules found for this course.</div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
                                    {viewCourse.status === 'under_review' && (
                                        <button className="dash-btn-primary" style={{ flex: 1, padding: '12px', fontSize: '0.85rem' }} onClick={() => { approve(viewCourse._id); setViewCourse(null); }}>
                                            <CheckCircle size={16} style={{ marginRight: 6 }} /> Approve & Publish
                                        </button>
                                    )}
                                    <button className="dash-btn-outline" style={{ flex: 1, padding: '12px', fontSize: '0.85rem', color: '#f43f5e', borderColor: 'rgba(244,63,94,0.3)' }} onClick={() => setConfirmDelete(viewCourse)}>
                                        <Trash2 size={16} style={{ marginRight: 6 }} /> Delete Course
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Custom Premium Delete Confirmation */}
            <AnimatePresence>
                {confirmDelete && (
                    <div className="dash-modal-overlay" onClick={() => setConfirmDelete(null)} style={{ zIndex: 10000, background: 'rgba(0,0,0,0.85)' }}>
                        <motion.div
                            className="dash-modal"
                            initial={{ scale: 0.9, opacity: 0, rotateX: 20 }}
                            animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                            exit={{ scale: 0.9, opacity: 0, rotateX: 20 }}
                            onClick={e => e.stopPropagation()}
                            style={{
                                maxWidth: 400,
                                textAlign: 'center',
                                padding: '40px 32px',
                                border: '1px solid rgba(244,63,94,0.3)',
                                boxShadow: '0 0 50px rgba(244,63,94,0.15)'
                            }}
                        >
                            <div style={{
                                width: 80,
                                height: 80,
                                borderRadius: '50%',
                                background: 'rgba(244,63,94,0.1)',
                                color: '#f43f5e',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 24px',
                                border: '2px solid rgba(244,63,94,0.2)'
                            }}>
                                <Trash2 size={36} />
                            </div>

                            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', marginBottom: 12 }}>Move to Recycle Bin?</h3>
                            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 32 }}>
                                Are you sure you want to move <strong style={{ color: '#fff' }}>"{confirmDelete.title}"</strong> to the Recycle Bin? This action will hide the course from the platform but it can be restored.
                            </p>

                            <div style={{ display: 'flex', gap: 12 }}>
                                <button
                                    className="dash-btn-outline"
                                    onClick={() => setConfirmDelete(null)}
                                    style={{ flex: 1, padding: '14px', fontSize: '0.9rem', fontWeight: 800 }}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="dash-btn-primary"
                                    onClick={() => removeCourse(confirmDelete)}
                                    style={{
                                        flex: 1,
                                        padding: '14px',
                                        fontSize: '0.9rem',
                                        fontWeight: 800,
                                        background: 'linear-gradient(135deg, #f43f5e, #be123c)',
                                        boxShadow: '0 8px 20px rgba(244,63,94,0.3)'
                                    }}
                                >
                                    Move to Trash
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
