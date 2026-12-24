import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Search, Sparkles, BookOpen, Clock, Users,
    ArrowRight, ChevronLeft, Star, Globe, Calendar,
    CheckCircle, PlayCircle, ShieldCheck,
    FileText, Award, ChevronDown, Share2, Heart,
    Zap, Lock, Unlock, BarChart2, MessageSquare
} from 'lucide-react';
import Navbar from "../../layouts/Navbar";
import { Button } from '../../components/ui/button';
import { useAuth } from '../../context/AuthContext';
import { staggerContainer, itemVariants } from '../../constants/animations';
import { coursesAPI, enrollmentsAPI, reviewsAPI, usersAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentModal from '../../components/payment/PaymentModal';
import './CourseDetails.css';

/* ─── Config ─────────────────────────────────────────────── */
const LEVEL_CONFIG = {
    beginner:     { label: 'Beginner',     color: '#10b981', bg: 'rgba(16,185,129,0.15)',  icon: '🌱' },
    intermediate: { label: 'Intermediate', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  icon: '⚡' },
    advanced:     { label: 'Advanced',     color: '#f43f5e', bg: 'rgba(244,63,94,0.15)',   icon: '🔥' },
};

const CATEGORY_META = {
    Frontend:  { color: '#3b82f6', gradient: 'linear-gradient(135deg,#3b82f6,#06b6d4)' },
    Backend:   { color: '#10b981', gradient: 'linear-gradient(135deg,#10b981,#059669)' },
    Databases: { color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)' },
    APIs:      { color: '#8b5cf6', gradient: 'linear-gradient(135deg,#8b5cf6,#ec4899)' },
};

/* ─── Helpers ────────────────────────────────────────────── */
function getDurationText(minutes) {
    if (!minutes) return '4.5 hours';
    const h = Math.round(minutes / 60);
    return `${Math.max(h, 1)} hours`;
}
function fakeEnrollments(seed) {
    const base = ((seed?.charCodeAt(0) || 65) * 37 + (seed?.charCodeAt(1) || 66) * 13) % 800;
    return (base + 200).toLocaleString();
}
function fakeRating(title) {
    return `4.${Math.floor(((title?.charCodeAt(0) || 56) % 9))}`;
}

/* ─── Animated background (reused from Courses) ──────────── */
const DetailsBG = () => (
    <div className="cd-bg-wrapper">
        <div className="cd-grid-bg" />
        <div className="cd-aurora cd-aurora-1" />
        <div className="cd-aurora cd-aurora-2" />
    </div>
);

/* ─── What You'll Learn items (per category) ─────────────── */
const LEARN_ITEMS = {
    Frontend: [
        'Build responsive, pixel-perfect UIs with modern CSS',
        'Master React, state management, and hooks',
        'Implement accessibility and performance best practices',
        'Deploy to Vercel, Netlify, and edge networks',
        'Architect component libraries and design systems',
        'Integrate REST & GraphQL APIs from the frontend',
    ],
    Backend: [
        'Design scalable REST and GraphQL APIs',
        'Master Node.js, Express, and server architecture',
        'Implement JWT authentication and RBAC security',
        'Optimize database queries and caching strategies',
        'Build real-time systems with WebSockets',
        'Deploy to cloud platforms with CI/CD pipelines',
    ],
    Databases: [
        'Design normalized relational database schemas',
        'Master MongoDB aggregation and indexing pipelines',
        'Implement ACID-compliant transactions',
        'Optimize queries and build performance monitoring',
        'Migrate and version-control database schemas',
        'Architect multi-tenancy and sharding strategies',
    ],
    APIs: [
        'Design RESTful APIs following OpenAPI standards',
        'Implement OAuth 2.0 / JWT token flows',
        'Build rate limiting, caching, and versioning',
        'Document APIs with Swagger and Postman',
        'Test APIs with integration and contract tests',
        'Deploy and monitor with API gateways',
    ],
};

function getLearnItems(dept) {
    return LEARN_ITEMS[dept] || LEARN_ITEMS.Frontend;
}

/* ─── Course section modules ─────────────────────────────── */
function getCurriculumSections(course) {
    return [
        { title: 'Introduction & Environment Setup',     lectures: 4, duration: '38m' },
        { title: 'Core Concepts & Fundamentals',         lectures: 8, duration: '1h 22m' },
        { title: 'Hands-On Projects & Real Use Cases',   lectures: 10, duration: '2h 14m' },
        { title: 'Advanced Patterns & Architecture',     lectures: 7, duration: '1h 48m' },
        { title: 'Deployment, CI/CD & Best Practices',   lectures: 5, duration: '1h 4m' },
        { title: 'Final Project & Certificate',          lectures: 3, duration: '45m' },
    ];
}

/* ─── Main Component ─────────────────────────────────────── */
const CourseDetails = () => {
    const { id }           = useParams();
    const { user, logout } = useAuth();
    const navigate         = useNavigate();

    const [course,         setCourse]         = useState(null);
    const [reviews,        setReviews]        = useState([]);
    const [loading,        setLoading]        = useState(true);
    const [error,          setError]          = useState(null);
    const [enrolling,      setEnrolling]      = useState(false);
    const [enrollError,    setEnrollError]    = useState('');
    const [enrollSuccess,  setEnrollSuccess]  = useState(false);
    const [wishlist,       setWishlist]       = useState(false);
    const [openSection,    setOpenSection]    = useState(0);
    const [shareToast,     setShareToast]     = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    /* Fetch course & check wishlist status */
    useEffect(() => {
        window.scrollTo(0, 0);
        const fetch = async () => {
            try {
                setLoading(true);
                const res = await coursesAPI.getById(id);
                if (res.data.success) {
                    setCourse(res.data.data);
                    try {
                        const rv = await reviewsAPI.getByCourse(id);
                        if (rv.data?.data) setReviews(rv.data.data.slice(0, 4));
                    } catch { /* reviews optional */ }

                    // Check if current course is in user wishlist
                    if (user) {
                        try {
                            const wlRes = await usersAPI.getWishlist();
                            const wlItems = wlRes.data?.data || wlRes.data || [];
                            const isSaved = wlItems.some(item => (item._id || item) === id);
                            setWishlist(isSaved);
                        } catch { /* silent wishlist check error */ }
                    }
                } else {
                    setError('Course not found');
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Error fetching course details');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetch();
    }, [id, user]);

    /* Wishlist toggle handler */
    const handleToggleWishlist = async () => {
        if (!user) {
            navigate('/login', { state: { from: `/courses/${id}` } });
            return;
        }
        try {
            if (wishlist) {
                await usersAPI.removeFromWishlist(id);
                setWishlist(false);
                toast.success('Removed from Wishlist', { icon: '🗑️' });
            } else {
                await usersAPI.addToWishlist(id);
                setWishlist(true);
                toast.success('Saved to Wishlist ❤️');
            }
        } catch (err) {
            toast.error('Could not update wishlist');
        }
    };

    /* Enroll / Purchase handler */
    const handleEnroll = async () => {
        if (!user) {
            navigate('/login', { state: { from: `/courses/${id}` } });
            return;
        }

        // If paid course, open Payment Modal!
        if (course.price > 0) {
            setShowPaymentModal(true);
            return;
        }

        // Free course direct enrollment
        setEnrolling(true);
        setEnrollError('');
        try {
            const res = await enrollmentsAPI.enroll(id);
            if (res.data.success) {
                setEnrollSuccess(true);
                setTimeout(() => navigate('/dashboard/student'), 2000);
            }
        } catch (err) {
            if (err.response?.status === 400 && err.response?.data?.message?.toLowerCase().includes('already')) {
                setEnrollSuccess(true);
                setTimeout(() => navigate('/dashboard/student'), 1500);
            } else {
                setEnrollError(err.response?.data?.message || 'Failed to enroll. Please try again.');
            }
        } finally {
            setEnrolling(false);
        }
    };

    /* Share handler */
    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2500);
    };

    /* ── Unified render ── */
    const levelCfg      = course ? (LEVEL_CONFIG[course.level] || LEVEL_CONFIG.beginner) : null;
    const catMeta       = course ? (CATEGORY_META[course.department] || { color: '#3b82f6', gradient: 'linear-gradient(135deg,#3b82f6,#7c3aed)' }) : null;
    const rating        = course ? fakeRating(course.title) : null;
    const enrollmentStr = course ? fakeEnrollments(course.title) : null;
    const isFree        = course ? course.price === 0 : false;
    const learnItems    = (course?.whatYouWillLearn && course.whatYouWillLearn.length > 0)
        ? course.whatYouWillLearn
        : (course ? getLearnItems(course.department) : []);

    const realSections  = course?.sections && course.sections.length > 0 ? course.sections : null;
    const lessons       = course?.lessons || [];
    const curriculum    = realSections
        ? realSections.map(sec => ({
            _id: sec._id,
            title: sec.title,
            lessons: lessons.filter(l => l.sectionId === sec._id || l.sectionId?._id === sec._id)
        }))
        : [{ title: 'Course Content & Modules', lessons }];

    const totalLectures = lessons.length > 0 ? lessons.length : curriculum.reduce((s, c) => s + (c.lessons?.length || c.lectures || 0), 0);

    return (
        <div className="cd-page">
            <DetailsBG />
            <Navbar user={user} onLogout={logout} />

            {/* ── Loading state ── */}
            {loading && (
                <div className="cd-state-box">
                    <div className="cd-spinner-ring"><div className="cd-spinner-inner" /></div>
                    <p className="cd-state-title">Preparing course curriculum...</p>
                    <p className="cd-state-desc">Loading your learning experience</p>
                </div>
            )}

            {/* ── Error state ── */}
            {!loading && (error || !course) && (
                <div className="cd-state-box">
                    <div className="cd-error-icon"><Search size={32} /></div>
                    <p className="cd-state-title">Course Unavailable</p>
                    <p className="cd-state-desc">{error || "We couldn't find the course you were looking for."}</p>
                    <button className="dash-btn-primary cd-state-btn" onClick={() => navigate('/courses')}>
                        <ChevronLeft size={17} /> Back to Catalog
                    </button>
                </div>
            )}

            {/* ── Main content ── */}
            {!loading && !error && course && (<>

            {/* ── HERO ─────────────────────────────────────────── */}
            <header className="cd-hero">
                <div className="cd-hero-glow" style={{ background: `radial-gradient(ellipse at 30% 50%, ${catMeta.color}28, transparent 70%)` }} />

                <div className="cd-container cd-hero-layout">
                    {/* Left content */}
                    <motion.div
                        className="cd-hero-content"
                        initial="initial"
                        animate="animate"
                        variants={staggerContainer}
                    >
                        {/* Breadcrumb */}
                        <motion.div className="cd-breadcrumb" variants={itemVariants}>
                            <span onClick={() => navigate('/courses')} className="cd-breadcrumb-link">Courses</span>
                            <ChevronLeft size={14} className="cd-breadcrumb-sep" />
                            <span style={{ color: catMeta.color, fontWeight: 600 }}>{course.department}</span>
                        </motion.div>

                        {/* Category badge */}
                        <motion.div variants={itemVariants}>
                            <span
                                className="cd-dept-badge"
                                style={{ background: catMeta.color + '20', borderColor: catMeta.color + '50', color: catMeta.color }}
                            >
                                <span className="cd-dept-dot" style={{ background: catMeta.color }} />
                                {course.department} Track · 2026
                            </span>
                        </motion.div>

                        {/* Title */}
                        <motion.h1 className="cd-title" variants={itemVariants}>{course.title}</motion.h1>

                        {/* Subtitle */}
                        <motion.p className="cd-subtitle" variants={itemVariants}>{course.description}</motion.p>

                        {/* Meta chips */}
                        <motion.div className="cd-meta-row" variants={itemVariants}>
                            <div className="cd-meta-chip cd-chip-rating">
                                <Star size={15} className="cd-star-icon" />
                                <span className="cd-rating-num">{rating}</span>
                                <span className="cd-rating-count">(3,421 ratings)</span>
                            </div>
                            <div className="cd-meta-chip">
                                <Users size={15} className="cd-chip-icon" />
                                <span>{enrollmentStr} students</span>
                            </div>
                            <div className="cd-meta-chip">
                                <span
                                    className="cd-level-dot"
                                    style={{ background: levelCfg.color, boxShadow: `0 0 8px ${levelCfg.color}` }}
                                />
                                {levelCfg.icon} {levelCfg.label}
                            </div>
                            {isFree && (
                                <div className="cd-meta-chip cd-chip-free">
                                    <Sparkles size={14} /> FREE COURSE
                                </div>
                            )}
                        </motion.div>

                        {/* Instructor */}
                        <motion.div className="cd-instructor-row" variants={itemVariants}>
                            <div className="cd-instructor-avatar" style={{ background: catMeta.gradient }}>
                                {(course.instructorName || 'H')[0]}
                            </div>
                            <div>
                                <span className="cd-instructor-label">Created by</span>
                                <span className="cd-instructor-name">{course.instructorName || 'Hassan Abdikadir'}</span>
                            </div>
                        </motion.div>

                        {/* Last-updated / language */}
                        <motion.div className="cd-info-row" variants={itemVariants}>
                            <span className="cd-info-item"><Calendar size={14} /> Last updated 03/2026</span>
                            <span className="cd-info-item"><Globe size={14} /> {course.language || 'English / Somali'}</span>
                            <span className="cd-info-item"><BarChart2 size={14} /> {levelCfg.label}</span>
                        </motion.div>

                        {/* Action buttons (top — mobile visible) */}
                        <motion.div className="cd-hero-actions" variants={itemVariants}>
                            <button
                                className={`cd-enroll-hero-btn dash-btn-primary${isFree ? ' cd-enroll-btn--free' : ''}`}
                                onClick={handleEnroll}
                                disabled={enrolling || enrollSuccess}
                            >
                                {enrollSuccess ? (
                                    <><CheckCircle size={18} /> Enrolled! Redirecting...</>
                                ) : enrolling ? (
                                    <><div className="cd-btn-spinner" /> Enrolling...</>
                                ) : (
                                    <>{isFree ? <Unlock size={18} /> : <Zap size={18} />} {isFree ? 'Enroll Free' : `Enroll Now · $${course.price}`}</>
                                )}
                            </button>

                            <button
                                className={`cd-wishlist-btn${wishlist ? ' cd-wishlist-btn--active' : ''}`}
                                onClick={handleToggleWishlist}
                                title="Save to wishlist"
                            >
                                <Heart size={18} className={wishlist ? 'heart-filled' : ''} />
                            </button>
                            <button className="cd-share-btn" onClick={handleShare} title="Copy link">
                                <Share2 size={18} />
                            </button>
                        </motion.div>

                        {enrollError && (
                            <div className="cd-enroll-error">{enrollError}</div>
                        )}
                    </motion.div>

                    {/* Right: video preview (hero) */}
                    <motion.div
                        className="cd-hero-preview"
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7, delay: 0.3 }}
                    >
                        <div className="cd-preview-thumb">
                            <img
                                src={course.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'}
                                alt={course.title}
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'; }}
                            />
                            <div className="cd-preview-overlay">
                                <div className="cd-play-btn">
                                    <PlayCircle size={52} />
                                </div>
                                <span>Preview this course</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </header>

            {/* ── QUICK STATS BAR ──────────────────────────────── */}
            <div className="cd-quick-stats">
                <div className="cd-container cd-quick-stats-inner">
                    {[
                        { icon: <Clock size={16} />,     label: 'Duration',  value: getDurationText(course.totalDuration) },
                        { icon: <BookOpen size={16} />,  label: 'Lessons',   value: `${course.totalLessons || totalLectures} lessons` },
                        { icon: <Users size={16} />,     label: 'Students',  value: `${enrollmentStr}+` },
                        { icon: <Star size={16} />,      label: 'Rating',    value: `${rating} / 5.0` },
                        { icon: <Globe size={16} />,     label: 'Language',  value: 'EN / SO' },
                        { icon: <ShieldCheck size={16}/>, label: 'Access',   value: 'Lifetime' },
                    ].map(s => (
                        <div key={s.label} className="cd-quick-stat">
                            <span className="cd-qs-icon">{s.icon}</span>
                            <div>
                                <span className="cd-qs-val">{s.value}</span>
                                <span className="cd-qs-lbl">{s.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── MAIN TWO-COLUMN LAYOUT ────────────────────────── */}
            <div className="cd-container cd-main">
                {/* ── LEFT COLUMN ── */}
                <motion.div
                    className="cd-content-left"
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: true, margin: '-60px' }}
                    variants={staggerContainer}
                >
                    {/* What You'll Learn */}
                    <motion.div className="cd-section cd-learn-section" variants={itemVariants}>
                        <div className="cd-section-header">
                            <CheckCircle size={20} className="cd-sh-icon" />
                            <h2>What you'll learn</h2>
                        </div>
                        <ul className="cd-learn-grid">
                            {learnItems.map((item, i) => (
                                <li key={i} className="cd-learn-item">
                                    <CheckCircle size={17} className="cd-check-icon" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Curriculum */}
                    <motion.div className="cd-section" variants={itemVariants}>
                        <div className="cd-section-header">
                            <BookOpen size={20} className="cd-sh-icon" />
                            <h2>Course Curriculum</h2>
                        </div>
                        <p className="cd-content-meta">
                            {curriculum.length} sections · {totalLectures} lectures · {getDurationText(course.totalDuration)} total
                        </p>
                        <div className="cd-curriculum-list">
                            {curriculum.map((sec, i) => (
                                <div
                                    key={i}
                                    className={`cd-curriculum-item${openSection === i ? ' open' : ''}`}
                                    onClick={() => setOpenSection(openSection === i ? -1 : i)}
                                >
                                    <div className="cd-ci-header">
                                        <div className="cd-ci-left">
                                            <div className="cd-ci-num">{i + 1}</div>
                                            <div>
                                                <div className="cd-ci-title">{sec.title}</div>
                                                <div className="cd-ci-meta">{sec.lectures} lectures · {sec.duration}</div>
                                            </div>
                                        </div>
                                        <ChevronDown size={17} className={`cd-ci-chevron${openSection === i ? ' rotated' : ''}`} />
                                    </div>
                                    <AnimatePresence>
                                        {openSection === i && (
                                            <motion.div
                                                className="cd-ci-body"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                            >
                                                {[...Array(sec.lectures)].map((_, l) => (
                                                    <div key={l} className="cd-lesson-row">
                                                        <PlayCircle size={14} className="cd-lesson-icon" />
                                                        <span>Lesson {l + 1}: {sec.title.split('&')[0].trim()}</span>
                                                        <span className="cd-lesson-dur">{Math.floor(Math.random() * 12 + 5)}:00</span>
                                                    </div>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Requirements */}
                    <motion.div className="cd-section" variants={itemVariants}>
                        <div className="cd-section-header">
                            <FileText size={20} className="cd-sh-icon" />
                            <h2>Requirements</h2>
                        </div>
                        <ul className="cd-req-list">
                            <li>Basic understanding of programming concepts</li>
                            <li>Development environment set up (VS Code recommended)</li>
                            <li>Stable internet connection for downloads and tools</li>
                            <li>Passion for building world-class digital systems</li>
                        </ul>
                    </motion.div>

                    {/* Reviews */}
                    <motion.div className="cd-section" variants={itemVariants}>
                        <div className="cd-section-header">
                            <MessageSquare size={20} className="cd-sh-icon" />
                            <h2>Student Reviews</h2>
                        </div>
                        <div className="cd-rating-summary">
                            <div className="cd-rating-big">{rating}</div>
                            <div className="cd-rating-stars-big">
                                {[1,2,3,4,5].map(s => (
                                    <Star key={s} size={18} className={parseFloat(rating) >= s ? 'star-fill' : 'star-dim'} />
                                ))}
                                <span className="cd-rating-total-label">Course Rating</span>
                            </div>
                        </div>
                        <div className="cd-reviews-list">
                            {reviews.length > 0 ? reviews.map((rv, i) => (
                                <div key={i} className="cd-review-card">
                                    <div className="cd-rv-avatar">{rv.user?.name?.[0] || 'S'}</div>
                                    <div className="cd-rv-body">
                                        <div className="cd-rv-top">
                                            <span className="cd-rv-name">{rv.user?.name || 'Student'}</span>
                                            <span className="cd-rv-stars">
                                                {[1,2,3,4,5].map(s => <Star key={s} size={12} className={rv.rating >= s ? 'star-fill' : 'star-dim'} />)}
                                            </span>
                                        </div>
                                        <p className="cd-rv-text">{rv.comment}</p>
                                    </div>
                                </div>
                            )) : (
                                /* Fake reviews fallback */
                                [
                                    { name: 'Ahmed Hassan',   stars: 5, text: 'Outstanding course! The content is well-structured and the examples are practical. Highly recommend to anyone serious about mastering this topic.' },
                                    { name: 'Fatima Warsame', stars: 5, text: 'This changed how I approach development entirely. The instructor explains complex concepts in a way that is easy to grasp and apply immediately.' },
                                    { name: 'Omar Abdi',      stars: 4, text: 'Very thorough and well-paced. The real-world projects make the learning stick. Would love even more advanced content in a follow-up.' },
                                ].map((rv, i) => (
                                    <div key={i} className="cd-review-card">
                                        <div className="cd-rv-avatar" style={{ background: i === 0 ? 'linear-gradient(135deg,#3b82f6,#7c3aed)' : i === 1 ? 'linear-gradient(135deg,#10b981,#059669)' : 'linear-gradient(135deg,#f59e0b,#ef4444)' }}>
                                            {rv.name[0]}
                                        </div>
                                        <div className="cd-rv-body">
                                            <div className="cd-rv-top">
                                                <span className="cd-rv-name">{rv.name}</span>
                                                <span className="cd-rv-stars">
                                                    {[1,2,3,4,5].map(s => <Star key={s} size={12} className={rv.stars >= s ? 'star-fill' : 'star-dim'} />)}
                                                </span>
                                            </div>
                                            <p className="cd-rv-text">{rv.text}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                </motion.div>

                {/* ── STICKY SIDEBAR ── */}
                <aside className="cd-sidebar">
                    <motion.div
                        className="cd-action-card"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                    >
                        {/* Thumbnail */}
                        <div className="cd-card-thumb-wrap">
                            <img
                                src={course.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'}
                                alt={course.title}
                                className="cd-card-thumb-img"
                            />
                            <div className="cd-card-thumb-overlay">
                                <PlayCircle size={48} />
                                <span>Preview</span>
                            </div>
                        </div>

                        <div className="cd-card-body">
                            {/* Price */}
                            <div className="cd-price-row">
                                {isFree ? (
                                    <div className="cd-price-free">
                                        <Sparkles size={22} />
                                        <span>FREE COURSE</span>
                                    </div>
                                ) : (
                                    <div className="cd-price-paid">
                                        <span className="cd-price-currency">$</span>
                                        <span className="cd-price-amount">{course.price}</span>
                                    </div>
                                )}
                            </div>

                            {/* Error / success */}
                            <AnimatePresence>
                                {enrollError && (
                                    <motion.div
                                        className="cd-feedback cd-feedback--error"
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        {enrollError}
                                    </motion.div>
                                )}
                                {enrollSuccess && (
                                    <motion.div
                                        className="cd-feedback cd-feedback--success"
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <CheckCircle size={16} /> Enrolled! Redirecting to dashboard...
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Enroll button */}
                            <button
                                className={`cd-enroll-btn dash-btn-primary${isFree ? ' cd-enroll-btn--free' : ''}`}
                                onClick={handleEnroll}
                                disabled={enrolling || enrollSuccess}
                            >
                                {enrollSuccess ? (
                                    <><CheckCircle size={18} /> Enrolled!</>
                                ) : enrolling ? (
                                    <><div className="cd-btn-spinner" /> Enrolling...</>
                                ) : (
                                    <>{isFree ? <Unlock size={18} /> : <Zap size={18} />} {isFree ? 'Enroll Free Now' : 'Enroll Now'}</>
                                )}
                            </button>

                            <p className="cd-enroll-note">
                                30-day money-back guarantee · Lifetime access
                            </p>

                            {/* Action row */}
                            <div className="cd-sidebar-actions">
                                <button
                                    className={`cd-sidebar-action${wishlist ? ' active' : ''}`}
                                    onClick={handleToggleWishlist}
                                >
                                    <Heart size={16} className={wishlist ? 'heart-filled' : ''} />
                                    {wishlist ? 'Saved' : 'Wishlist'}
                                </button>
                                <button className="cd-sidebar-action" onClick={handleShare}>
                                    <Share2 size={16} />
                                    Share
                                </button>
                            </div>

                            <div className="cd-divider" />

                            {/* Course includes */}
                            <div className="cd-includes">
                                <h4>This course includes:</h4>
                                <ul className="cd-includes-list">
                                    {[
                                        { icon: <Clock size={16} />,       text: `${getDurationText(course.totalDuration)} of video` },
                                        { icon: <BookOpen size={16} />,    text: `${course.totalLessons || totalLectures} lessons` },
                                        { icon: <FileText size={16} />,    text: '12 downloadable resources' },
                                        { icon: <ShieldCheck size={16} />, text: 'Lifetime full access' },
                                        { icon: <Globe size={16} />,       text: 'Access on mobile & desktop' },
                                        { icon: <Award size={16} />,       text: 'Certificate of completion' },
                                    ].map((item, i) => (
                                        <li key={i} className="cd-include-item">
                                            <span className="cd-include-icon">{item.icon}</span>
                                            {item.text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </motion.div>
                </aside>
            </div>

            {/* ── Share toast ── */}
            <AnimatePresence>
                {shareToast && (
                    <motion.div
                        className="cd-share-toast"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 24 }}
                    >
                        <CheckCircle size={16} /> Link copied to clipboard!
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Payment Modal */}
            {showPaymentModal && (
                <PaymentModal 
                    course={course} 
                    onClose={() => setShowPaymentModal(false)}
                    onSuccess={() => {
                        setShowPaymentModal(false);
                        setEnrollSuccess(true);
                        navigate('/dashboard/student/my-courses');
                    }}
                />
            )}
            </>)}
        </div>
    );
};

export default CourseDetails;
