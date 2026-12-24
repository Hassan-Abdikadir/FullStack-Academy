import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
    Search, Sparkles, LayoutGrid, Award, BookOpen, Clock, Users,
    ArrowRight, Cpu, Network, Database, Star, TrendingUp, Filter,
    ChevronDown, X, SlidersHorizontal, Zap, Globe, Shield, Flame, PlayCircle
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { CourseCardSkeleton } from '../../components/common/Skeleton';
import { staggerContainer, itemVariants } from '../../constants/animations';
import { coursesAPI, usersAPI } from '../../services/api';
import toast from 'react-hot-toast';
import './Courses.css';
import { PremiumParticles } from '../../components/common/PremiumParticles';

/* ─── Constants ─────────────────────────────────────────────── */
const DEFAULT_CATEGORIES = ['All Courses', 'Frontend', 'Backend', 'Databases', 'APIs', 'DevOps & Cloud', 'Mobile Development', 'Cybersecurity', 'AI & Machine Learning'];
const LEVELS     = ['All Levels', 'beginner', 'intermediate', 'advanced'];
const SORT_OPTIONS = [
    { value: 'newest',    label: 'Newest First' },
    { value: 'popular',   label: 'Most Popular' },
    { value: 'price-low', label: 'Price: Low → High' },
    { value: 'price-high',label: 'Price: High → Low' },
    { value: 'rating',    label: 'Top Rated' },
];

const CATEGORY_META = {
    Frontend:                { iconName: 'LayoutGrid', color: '#3b82f6', gradient: 'linear-gradient(135deg,#3b82f6,#06b6d4)', description: 'Learn modern frontend technologies used to build responsive and interactive user interfaces.' },
    'Frontend Development':  { iconName: 'LayoutGrid', color: '#3b82f6', gradient: 'linear-gradient(135deg,#3b82f6,#06b6d4)', description: 'Learn modern frontend technologies used to build responsive and interactive user interfaces.' },
    Backend:                 { iconName: 'Cpu',        color: '#10b981', gradient: 'linear-gradient(135deg,#10b981,#059669)', description: 'Build powerful server-side applications and APIs using modern backend technologies.' },
    'Backend Engineering':   { iconName: 'Cpu',        color: '#10b981', gradient: 'linear-gradient(135deg,#10b981,#059669)', description: 'Build powerful server-side applications and APIs using modern backend technologies.' },
    Databases:               { iconName: 'Database',   color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)', description: 'Learn how to design, manage, and optimize modern databases.' },
    'Databases & Architecture':{ iconName: 'Database',color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)', description: 'Learn how to design, manage, and optimize modern databases.' },
    APIs:                    { iconName: 'Network',    color: '#8b5cf6', gradient: 'linear-gradient(135deg,#8b5cf6,#ec4899)', description: 'Learn how to design and build secure and scalable APIs.' },
    'APIs & Microservices':  { iconName: 'Network',    color: '#8b5cf6', gradient: 'linear-gradient(135deg,#8b5cf6,#ec4899)', description: 'Learn how to design and build secure and scalable APIs.' },
    DevOps:                  { iconName: 'Cpu',        color: '#06b6d4', gradient: 'linear-gradient(135deg,#06b6d4,#3b82f6)', description: 'Master CI/CD pipelines, containerization, cloud infrastructure, and modern DevOps tools.' },
    'DevOps & Cloud':        { iconName: 'Cpu',        color: '#06b6d4', gradient: 'linear-gradient(135deg,#06b6d4,#3b82f6)', description: 'Master CI/CD pipelines, containerization, cloud infrastructure, and modern DevOps tools.' },
    'Mobile Development':    { iconName: 'LayoutGrid', color: '#ec4899', gradient: 'linear-gradient(135deg,#ec4899,#8b5cf6)', description: 'Build cross-platform mobile apps with React Native, Flutter, and native frameworks.' },
    Cybersecurity:           { iconName: 'Shield',     color: '#ef4444', gradient: 'linear-gradient(135deg,#ef4444,#f59e0b)', description: 'Understand ethical hacking, network security, threat analysis, and application security.' },
    'Cybersecurity & SecOps':{ iconName: 'Shield',     color: '#ef4444', gradient: 'linear-gradient(135deg,#ef4444,#f59e0b)', description: 'Understand ethical hacking, network security, threat analysis, and application security.' },
    'AI & Machine Learning': { iconName: 'Sparkles',   color: '#a855f7', gradient: 'linear-gradient(135deg,#a855f7,#ec4899)', description: 'Dive deep into machine learning models, neural networks, and generative AI.' },
    'Business & IT':         { iconName: 'BookOpen',   color: '#64748b', gradient: 'linear-gradient(135deg,#64748b,#475569)', description: 'Master tech leadership, IT management, product management, and agile strategies.' },
};

const LEVEL_CONFIG = {
    beginner:     { label: 'Beginner',     color: '#10b981', bg: 'rgba(16,185,129,0.15)',  icon: '🌱' },
    intermediate: { label: 'Intermediate', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  icon: '⚡' },
    advanced:     { label: 'Advanced',     color: '#f43f5e', bg: 'rgba(244,63,94,0.15)',   icon: '🔥' },
};

const SECTION_ORDER = ['Frontend', 'Backend', 'Databases', 'APIs'];

const CategoryIcon = ({ name, size = 22, className = '' }) => {
    const props = { size, className };
    switch (name) {
        case 'LayoutGrid': return <LayoutGrid {...props} />;
        case 'Cpu':        return <Cpu {...props} />;
        case 'Database':   return <Database {...props} />;
        case 'Network':    return <Network {...props} />;
        case 'Sparkles':   return <Sparkles {...props} />;
        default:           return <span className={className}>{name || '📚'}</span>;
    }
};

function getDurationText(minutes) {
    if (!minutes) return '6 weeks';
    const weeks = Math.round(minutes / 60 / 5);
    return `${Math.max(weeks, 2)} weeks`;
}

function fakeEnrollments(seed) {
    const base = ((seed?.charCodeAt(0) || 65) * 37 + (seed?.charCodeAt(1) || 66) * 13) % 800;
    return (base + 200).toLocaleString();
}

function fakeRating(title) {
    return `4.${Math.floor(((title?.charCodeAt(0) || 56) % 9))}`;
}

/* ─── Animated background ───────────────────────────────────── */
const CoursesHeroBG = () => {
    return (
        <div className="courses-background-wrapper">
            <PremiumParticles particleCount={100} colors={["#3b82f6", "#10b981", "#f59e0b"]} />
            <div className="animated-grid-bg" />
            <div className="hero-aurora" />
            <div className="hero-aurora hero-aurora-2" />
            <div className="courses-orb courses-orb-1" />
            <div className="courses-orb courses-orb-2" />
            <div className="courses-orb courses-orb-3" />
        </div>
    );
};

/* ─── Course Card ───────────────────────────────────────────── */
function CourseCard({ course, index, onQuickPeek }) {
    const navigate  = useNavigate();
    const cardRef   = useRef(null);
    const levelCfg  = LEVEL_CONFIG[course.level] || LEVEL_CONFIG.beginner;
    const catMeta   = CATEGORY_META[course.department] || { color: '#0563f3', gradient: 'linear-gradient(135deg,#0563f3,#7c3aed)' };
    const isFree    = course.price === 0;
    const enrollN   = fakeEnrollments(course.title);
    const rating    = fakeRating(course.title);
    const ratingNum = parseFloat(rating);

    const [isWishlisted, setIsWishlisted] = useState(false);

    const handleWishlistClick = async (e) => {
        e?.stopPropagation();
        const courseId = course._id || course.id;
        if (!courseId) return;

        try {
            if (isWishlisted) {
                await usersAPI.removeFromWishlist(courseId);
                setIsWishlisted(false);
                toast.success('Removed from Wishlist', { icon: '🗑️' });
            } else {
                await usersAPI.addToWishlist(courseId);
                setIsWishlisted(true);
                toast.success(`Saved "${course.title}" to Wishlist! ❤️`);
            }
        } catch (err) {
            toast.error('Please login to save to wishlist');
        }
    };

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const { left, top } = cardRef.current.getBoundingClientRect();
        cardRef.current.style.setProperty('--mouse-x', `${e.clientX - left}px`);
        cardRef.current.style.setProperty('--mouse-y', `${e.clientY - top}px`);
    };

    const handleClick = (e) => {
        e?.stopPropagation();
        if (onQuickPeek) {
            onQuickPeek(course);
        } else {
            const id = course._id || course.id;
            if (id) navigate(`/courses/${id}`);
        }
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            className={`course-card${isFree ? ' course-card--free' : ''}`}
            variants={itemVariants}
            whileHover={{ y: -10, transition: { duration: 0.28, ease: [0.22,1,0.36,1] } }}
            layout
            onClick={handleClick}
            style={{ cursor: 'pointer', '--cat-color': catMeta.color }}
        >
            {/* Spotlight */}
            <div className="card-spotlight" />
            {/* Accent gradient line */}
            <div className="card-accent-line" style={{ background: catMeta.gradient }} />

            {/* ── THUMBNAIL ── */}
            <div className="course-card-thumb">
                <img
                    src={course.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'}
                    alt={course.title}
                    loading="lazy"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'; }}
                />
                <div className="thumb-overlay" />

                {/* Play icon hover */}
                <div className="thumb-play-icon">
                    <div className="thumb-play-circle">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                            <polygon points="8,6 20,12 8,18" fill="white"/>
                        </svg>
                    </div>
                    <span>Preview</span>
                </div>

                {/* Top badges row */}
                <div className="thumb-top-row">
                    <div className="badge-group">
                        <div
                            className="course-cat-badge"
                            style={{ color: catMeta.color, borderColor: `${catMeta.color}55`, background: `${catMeta.color}22` }}
                        >
                            <CategoryIcon name={catMeta.iconName} size={11} />
                            {course.department}
                        </div>
                        {course.isNew && (
                            <div className="course-new-badge">🔥 NEW</div>
                        )}
                    </div>
                    
                    <div className="right-badges">
                        <button 
                            className={`course-wishlist-btn${isWishlisted ? ' active' : ''}`} 
                            onClick={handleWishlistClick}
                            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                            style={isWishlisted ? { color: '#f43f5e', background: 'rgba(244,63,94,0.2)', borderColor: '#f43f5e' } : {}}
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill={isWishlisted ? "#f43f5e" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                        </button>
                        {isFree ? (
                            <div className="course-price-badge course-price-badge--free">✦ FREE</div>
                        ) : (
                            <div className="course-price-badge course-price-badge--paid">${course.price}</div>
                        )}
                    </div>
                </div>

                {/* Bottom row */}
                <div className="thumb-bottom-row">
                    <span className="thumb-level" style={{ color: levelCfg.color, background: `${levelCfg.color}22`, borderColor: `${levelCfg.color}40` }}>
                        {levelCfg.icon} {levelCfg.label}
                    </span>
                    <span className="thumb-duration">
                        <Clock size={11} />
                        {getDurationText(course.totalDuration)}
                    </span>
                </div>
            </div>

            {/* ── BODY ── */}
            <div className="course-card-body">
                <h3 className="course-card-title">{course.title}</h3>
                <p className="course-card-desc">{course.description}</p>

                {/* Rating */}
                <div className="course-rating-row">
                    <span className="course-rating-stars">
                        {[1,2,3,4,5].map(s => (
                            <svg key={s} width="13" height="13" viewBox="0 0 24 24"
                                fill={ratingNum >= s ? '#f59e0b' : 'none'}
                                stroke="#f59e0b" strokeWidth="1.8" strokeLinejoin="round"
                            >
                                <polygon points="12,2 15.1,9 22,9.6 17,14.1 18.5,21 12,17.5 5.5,21 7,14.1 2,9.6 8.9,9"/>
                            </svg>
                        ))}
                    </span>
                    <span className="rating-value">{rating}</span>
                    <span className="rating-count">(3.4k)</span>
                </div>

                {/* Stats */}
                <div className="course-stats-row">
                    <span className="course-stat">
                        <BookOpen size={12} />
                        {course.totalLessons || 12} lessons
                    </span>
                    <span className="course-stat-dot" />
                    <span className="course-stat">
                        <Users size={12} />
                        {enrollN}
                    </span>
                    <span className="course-stat-dot" />
                    <span className="course-stat">
                        <Globe size={12} />
                        EN · SO
                    </span>
                </div>
            </div>

            {/* ── FOOTER ── */}
            <div className="course-card-footer">
                <div className="course-instructor-strip">
                    <div className="instructor-avatar" style={{ background: isFree ? 'linear-gradient(135deg,#10b981,#059669)' : catMeta.gradient }}>
                        {(course.instructorName || 'H')[0]}
                    </div>
                    <div className="instructor-info">
                        <span className="instructor-label">Instructor</span>
                        <span className="instructor-name">{course.instructorName || 'Hassan Abdikadir'}</span>
                    </div>
                    {isFree && <span className="free-pill">No Cost</span>}
                </div>

                <button className={`enroll-cta-btn${isFree ? ' enroll-cta-btn--free' : ''}`} onClick={handleClick}>
                    <span>View Course</span>
                    <ArrowRight size={15} className="enroll-cta-arrow" />
                </button>
            </div>
        </motion.div>
    );
}

/* ─── 3D Quick Peek Modal ───────────────────────────────────── */
const QuickPeekModal = ({ course, onClose }) => {
    const navigate = useNavigate();
    if (!course) return null;
    
    return (
        <AnimatePresence>
            <motion.div 
                className="quick-peek-overlay"
                initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                animate={{ opacity: 1, backdropFilter: 'blur(20px)' }}
                exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                onClick={onClose}
            >
                <motion.div 
                    className="quick-peek-modal"
                    initial={{ scale: 0.85, y: 40, opacity: 0, rotateX: 15 }}
                    animate={{ scale: 1, y: 0, opacity: 1, rotateX: 0 }}
                    exit={{ scale: 0.85, y: 40, opacity: 0, rotateX: -15 }}
                    transition={{ type: "spring", damping: 25, stiffness: 250, mass: 0.5 }}
                    onClick={(e) => e.stopPropagation()}
                    style={{ perspective: 1000, transformStyle: "preserve-3d" }}
                >
                    <button className="quick-peek-close" onClick={onClose}><X size={24}/></button>
                    <div className="quick-peek-content">
                        <div className="quick-peek-video">
                            <div className="video-placeholder" style={{ backgroundImage: `url(${course.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'})`}}>
                                <div className="video-placeholder-overlay" />
                                <div className="play-button-big">
                                    <PlayCircle size={64} color="white" />
                                </div>
                                <span className="trailer-text">Watch Trailer</span>
                            </div>
                        </div>
                        <div className="quick-peek-details">
                            <div className="quick-peek-header">
                                <span className="cat-pill" style={{ color: CATEGORY_META[course.department]?.color || '#3b82f6' }}>
                                    {course.department}
                                </span>
                                <span className="level-pill">{LEVEL_CONFIG[course.level]?.icon} {LEVEL_CONFIG[course.level]?.label}</span>
                            </div>
                            <h2 className="quick-peek-title">{course.title}</h2>
                            <p className="quick-peek-desc">{course.description}</p>
                            
                            <div className="syllabus-preview">
                                <h3>Course Syllabus Preview</h3>
                                <ul className="syllabus-list">
                                    <li><span className="mod-num">01</span> Introduction & Setup</li>
                                    <li><span className="mod-num">02</span> Core Fundamentals</li>
                                    <li><span className="mod-num">03</span> Advanced Concepts</li>
                                    <li><span className="mod-num">04</span> Real-world Projects</li>
                                </ul>
                            </div>
                            
                            <div className="quick-peek-actions">
                                <button className="dash-btn-primary enroll-now-btn" onClick={() => navigate(`/courses/${course._id || course.id}`)}>
                                    Enroll in Course <ArrowRight size={16} />
                                </button>
                                <button className="quick-wishlist-btn">
                                    <Star size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

/* ─── Featured Courses (Native Smooth Scroll) ────────────────────── */
const FeaturedCoursesSection = ({ courses, onQuickPeek }) => {
    if (!courses || courses.length === 0) return null;

    return (
        <section className="featured-courses-section">
            <div className="container featured-header">
                <div className="featured-title-wrap">
                    <span className="featured-badge"><Star size={14} /> Top Rated</span>
                    <h2 className="section-title">Featured Programs</h2>
                    <p className="section-desc">Hand-picked courses with the highest student success rates.</p>
                </div>
            </div>
            
            <div className="featured-native-scroll-container">
                <div className="featured-native-scroll-track">
                    {courses.slice(0, 6).map((course, i) => (
                        <div key={course._id || i} className="featured-card-wrapper-native">
                            <CourseCard course={course} index={i} onQuickPeek={onQuickPeek} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

/* ─── Section header ────────────────────────────────────────── */
function CourseSection({ category, courses, onQuickPeek }) {
    const meta = CATEGORY_META[category] || {
        iconName: 'LayoutGrid',
        color: '#3b82f6',
        gradient: 'linear-gradient(135deg,#3b82f6,#7c3aed)',
        description: `Explore top-rated professional training in ${category}.`
    };
    if (!courses || courses.length === 0) return null;

    return (
        <motion.section
            className="courses-section"
            id={`section-${category.toLowerCase().replace(/\s+/g, '-')}`}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: '-80px' }}
            variants={staggerContainer}
        >
            <motion.div className="section-head" variants={itemVariants}>
                <div
                    className="section-badge"
                    style={{ background: meta.color + '18', borderColor: meta.color + '40', color: meta.color }}
                >
                    <span className="section-badge-dot" style={{ background: meta.color }} />
                    <CategoryIcon name={meta.iconName} size={14} />
                    <span>{category} Track · 2026</span>
                    <span className="section-badge-count">{courses.length} Courses</span>
                </div>

                <h2 className="section-title">
                    <span
                        className="section-title-gradient"
                        style={{ background: meta.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}
                    >
                        <Typewriter
                            words={[
                                category === 'Databases' ? 'Database Systems & Architecture' :
                                category === 'APIs' ? 'API Design & Integration' :
                                `${category} Development & Mastery`,
                                `Master the art of ${category}`,
                                `Professional ${category} Training`,
                            ]}
                            typingSpeed={75}
                            deletingSpeed={45}
                            pauseDelay={2500}
                        />
                    </span>
                </h2>
                <p className="section-desc">{meta.description}</p>
            </motion.div>

            <div className="category-grid-container">
                <AnimatePresence mode="popLayout">
                    {courses.map((course, i) => (
                        <CourseCard key={course._id || i} course={course} index={i} onQuickPeek={onQuickPeek} />
                    ))}
                </AnimatePresence>
            </div>
        </motion.section>
    );
}

/* ─── Empty / Error / Loading states ───────────────────────── */
const LoadingState = () => (
    <div className="courses-grid" style={{ marginTop: '40px' }}>
        {[...Array(6)].map((_, i) => (
            <CourseCardSkeleton key={i} />
        ))}
    </div>
);

const ErrorState = ({ message, onRetry }) => (
    <div className="courses-state-box">
        <div className="state-icon-box state-icon-error">
            <X size={28} />
        </div>
        <p className="state-title">Connection Error</p>
        <p className="state-desc">{message}</p>
        <button className="dash-btn-primary state-action-btn" onClick={onRetry}>Try Again</button>
    </div>
);

const EmptyState = ({ onClear }) => (
    <div className="courses-state-box">
        <div className="state-icon-box state-icon-empty">
            <Search size={28} />
        </div>
        <p className="state-title">No Courses Found</p>
        <p className="state-desc">Try a different search term, category, or level filter.</p>
        <button className="dash-btn-primary state-action-btn" onClick={onClear}>Clear Filters</button>
    </div>
);

/* ─── Main Component ────────────────────────────────────────── */
const Courses = ({ user, onLogout }) => {
    const navigate       = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [allCourses,      setAllCourses]      = useState([]);
    const [activeCategory,  setActiveCategory]  = useState(searchParams.get('cat') || 'All Courses');
    const [activeLevel,     setActiveLevel]     = useState('All Levels');
    const [sortBy,          setSortBy]          = useState('newest');
    const [searchQuery,     setSearchQuery]     = useState(searchParams.get('q') || '');
    const [loading,         setLoading]         = useState(true);
    const [error,           setError]           = useState(null);
    const [showSortMenu,    setShowSortMenu]    = useState(false);
    const [showLevelMenu,   setShowLevelMenu]   = useState(false);
    const [quickPeekCourse, setQuickPeekCourse] = useState(null);

    const searchRef   = useRef(null);
    const sortMenuRef = useRef(null);

    /* ── Fetch ── */
    const fetchCourses = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await coursesAPI.getAll({ limit: 100 });
            if (res.data.success && res.data.data.length > 0) {
                setAllCourses(res.data.data);
            } else {
                setAllCourses([]);
            }
        } catch {
            setError('Failed to connect to the server. Please make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchCourses(); }, [fetchCourses]);

    /* ── Sync search params ── */
    useEffect(() => {
        const params = {};
        if (searchQuery)      params.q   = searchQuery;
        if (activeCategory !== 'All Courses') params.cat = activeCategory;
        setSearchParams(params, { replace: true });
    }, [searchQuery, activeCategory]);

    /* ── Close dropdowns on outside click ── */
    useEffect(() => {
        const handler = (e) => {
            if (sortMenuRef.current && !sortMenuRef.current.contains(e.target)) setShowSortMenu(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    /* ── Filter + Sort ── */
    const getFilteredCourses = (dept) => {
        let list = allCourses.filter(c => {
            const matchCat    = dept === 'All Courses' || c.department === dept;
            const matchLevel  = activeLevel === 'All Levels' || c.level === activeLevel;
            const q           = searchQuery.toLowerCase();
            const matchSearch = !q || c.title?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q) || c.department?.toLowerCase().includes(q);
            return matchCat && matchLevel && matchSearch;
        });

        switch (sortBy) {
            case 'popular':
                list = [...list].sort((a, b) => fakeEnrollments(b.title).localeCompare(fakeEnrollments(a.title)));
                break;
            case 'price-low':
                list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
                break;
            case 'price-high':
                list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
                break;
            case 'rating':
                list = [...list].sort((a, b) => parseFloat(fakeRating(b.title)) - parseFloat(fakeRating(a.title)));
                break;
            default: break;
        }
        return list;
    };

    const activeDepts = Array.from(new Set(allCourses.map(c => c.department).filter(Boolean)));
    const allSections = Array.from(new Set([...SECTION_ORDER, ...activeDepts]));
    const categoriesList = ['All Courses', ...Array.from(new Set([...SECTION_ORDER, ...activeDepts]))];

    const sections      = activeCategory === 'All Courses' ? allSections : [activeCategory];
    const totalVisible  = sections.reduce((sum, s) => sum + getFilteredCourses(s).length, 0);
    const totalCourses  = allCourses.length;

    const clearAll = () => {
        setSearchQuery('');
        setActiveCategory('All Courses');
        setActiveLevel('All Levels');
        setSortBy('newest');
    };

    const activeFiltersCount = [
        activeCategory !== 'All Courses',
        activeLevel !== 'All Levels',
        searchQuery.trim() !== '',
        sortBy !== 'newest',
    ].filter(Boolean).length;

    return (
        <div className="courses-page">
            <CoursesHeroBG />
            <Navbar user={user} onLogout={onLogout} />

            {/* ── HERO ─────────────────────────────────────────── */}
            <section className="courses-hero">
                <div className="courses-hero-glow courses-hero-glow-1" />
                <div className="courses-hero-glow courses-hero-glow-2" />
                <div className="courses-hero-glow courses-hero-glow-3" />

                <div className="courses-hero-inner container">
                    {/* Badge */}
                    <motion.div
                        className="hero-top-badge"
                        initial={{ opacity: 0, y: -24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="hero-badge-dot" />
                        <Flame size={14} />
                        <span>{totalCourses || '22'}+ Professional Courses · Updated 2026</span>
                    </motion.div>

                    {/* Title */}
                    <motion.h1
                        className="courses-hero-title"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                    >
                        Master{' '}
                        <span className="hero-gradient-text">
                            <Typewriter
                                words={['Web Development', 'Backend Engineering', 'Data Systems', 'API Architecture', 'Software Mastery']}
                                typingSpeed={75}
                                deletingSpeed={45}
                                pauseDelay={2000}
                            />
                        </span>
                        <br />
                        <span className="hero-subtitle-text">and advance your career</span>
                    </motion.h1>

                    <motion.p
                        className="courses-hero-desc"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                    >
                        Master real-world programming skills through structured courses designed
                        for developers, engineers, and tech professionals.
                    </motion.p>

                    {/* ── SEARCH BAR ── */}
                    <motion.div
                        className="courses-search-wrap"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <div className="courses-search-bar" ref={searchRef}>
                            <Search className="search-icon-left" size={20} />
                            <input
                                type="text"
                                className="courses-search-input"
                                placeholder="Search by technology, topic, or course name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoComplete="off"
                            />
                            {searchQuery && (
                                <button className="search-clear-btn" onClick={() => setSearchQuery('')}>
                                    <X size={16} />
                                </button>
                            )}
                            <button className="search-submit-btn dash-btn-primary" onClick={() => {}}>
                                Search
                            </button>
                        </div>
                    </motion.div>

                    {/* ── CATEGORY FILTERS ── */}
                    <motion.div
                        className="category-filters"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                    >
                        {categoriesList.map((cat) => {
                            const meta     = CATEGORY_META[cat] || { color: '#3b82f6', gradient: 'linear-gradient(135deg,#3b82f6,#7c3aed)', iconName: 'LayoutGrid' };
                            const isActive = activeCategory === cat;
                            return (
                                <button
                                    key={cat}
                                    className={`cat-filter-btn${isActive ? ' cat-filter-btn--active' : ''}`}
                                    style={isActive ? {
                                        background: meta.gradient,
                                        borderColor: 'transparent',
                                        boxShadow: `0 8px 24px ${meta.color}40`,
                                    } : {}}
                                    onClick={() => { setActiveCategory(cat); setSearchQuery(''); }}
                                >
                                    <span className="cat-filter-icon">
                                        {cat === 'All Courses'
                                            ? <Sparkles size={16} />
                                            : <CategoryIcon name={meta?.iconName} size={16} />
                                        }
                                    </span>
                                    <span>{cat}</span>
                                    {!loading && (
                                        <span className="cat-filter-count">
                                            {cat === 'All Courses'
                                                ? totalCourses
                                                : allCourses.filter(c => c.department === cat).length
                                            }
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </motion.div>
                </div>
            </section>

            {/* ── STATS STRIP ──────────────────────────────────── */}
            <div className="stats-strip">
                <div className="container stats-strip-inner">
                    {[
                        { value: `${totalCourses || 22}+`, label: 'Professional Courses', icon: <BookOpen size={18} /> },
                        { value: '4',                        label: 'Tech Departments',    icon: <LayoutGrid size={18} /> },
                        { value: '2',                        label: 'Expert Instructors',  icon: <Award size={18} /> },
                        { value: '100%',                     label: 'Project-Based',       icon: <Zap size={18} /> },
                        { value: '4.8★',                     label: 'Avg. Rating',         icon: <Star size={18} /> },
                    ].map((s) => (
                        <div key={s.label} className="stat-item">
                            <span className="stat-icon">{s.icon}</span>
                            <span className="stat-value">{s.value}</span>
                            <span className="stat-label">{s.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── TOOLBAR (Sort + Level + Filter count) ────────── */}
            {!loading && !error && (
                <div className="courses-toolbar container">
                    <div className="toolbar-left">
                        {totalVisible > 0 && (
                            <span className="toolbar-count">
                                Showing <strong>{totalVisible}</strong> {totalVisible === 1 ? 'course' : 'courses'}
                                {activeFiltersCount > 0 && <span className="toolbar-filtered"> (filtered)</span>}
                            </span>
                        )}
                    </div>

                    <div className="toolbar-right">
                        {/* Level filter */}
                        <div className="toolbar-dropdown" ref={null}>
                            <button
                                className={`toolbar-dropdown-btn${showLevelMenu ? ' open' : ''}`}
                                onClick={() => { setShowLevelMenu(p => !p); setShowSortMenu(false); }}
                            >
                                <Shield size={14} />
                                {activeLevel === 'All Levels' ? 'Level' : LEVEL_CONFIG[activeLevel]?.label}
                                <ChevronDown size={14} className={`dropdown-chevron${showLevelMenu ? ' rotated' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {showLevelMenu && (
                                    <motion.div
                                        className="toolbar-dropdown-menu"
                                        initial={{ opacity: 0, y: -8, scale: 0.97 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        {LEVELS.map(lvl => (
                                            <button
                                                key={lvl}
                                                className={`dropdown-item${activeLevel === lvl ? ' active' : ''}`}
                                                onClick={() => { setActiveLevel(lvl); setShowLevelMenu(false); }}
                                                style={activeLevel === lvl && LEVEL_CONFIG[lvl] ? { color: LEVEL_CONFIG[lvl].color } : {}}
                                            >
                                                {lvl === 'All Levels' ? '🌐 All Levels' : `${LEVEL_CONFIG[lvl]?.icon} ${LEVEL_CONFIG[lvl]?.label}`}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Sort */}
                        <div className="toolbar-dropdown" ref={sortMenuRef}>
                            <button
                                className={`toolbar-dropdown-btn${showSortMenu ? ' open' : ''}`}
                                onClick={() => { setShowSortMenu(p => !p); setShowLevelMenu(false); }}
                            >
                                <SlidersHorizontal size={14} />
                                {SORT_OPTIONS.find(s => s.value === sortBy)?.label || 'Sort'}
                                <ChevronDown size={14} className={`dropdown-chevron${showSortMenu ? ' rotated' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {showSortMenu && (
                                    <motion.div
                                        className="toolbar-dropdown-menu"
                                        initial={{ opacity: 0, y: -8, scale: 0.97 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        {SORT_OPTIONS.map(opt => (
                                            <button
                                                key={opt.value}
                                                className={`dropdown-item${sortBy === opt.value ? ' active' : ''}`}
                                                onClick={() => { setSortBy(opt.value); setShowSortMenu(false); }}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Clear filters */}
                        {activeFiltersCount > 0 && (
                            <button className="clear-filters-btn" onClick={clearAll}>
                                <X size={13} />
                                Clear ({activeFiltersCount})
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* ── MAIN CONTENT ─────────────────────────────────── */}
            <main className="courses-main container">
                {loading   && <LoadingState />}
                {error && !loading && <ErrorState message={error} onRetry={fetchCourses} />}

                {!loading && !error && totalVisible === 0 && <EmptyState onClear={clearAll} />}

                {!loading && !error && totalVisible > 0 && activeCategory === 'All Courses' && !searchQuery && (
                    <FeaturedCoursesSection courses={allCourses.filter(c => parseFloat(fakeRating(c.title)) >= 4.5)} onQuickPeek={setQuickPeekCourse} />
                )}

                {!loading && !error && totalVisible > 0 && (
                    <div className="sections-wrapper" style={{ marginTop: activeCategory === 'All Courses' && !searchQuery ? '60px' : '0' }}>
                        {sections.map(dept => {
                            const deptCourses = getFilteredCourses(dept);
                            return (
                                <CourseSection
                                    key={dept}
                                    category={dept}
                                    courses={deptCourses}
                                    onQuickPeek={setQuickPeekCourse}
                                />
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Quick Peek Modal overlay */}
            {quickPeekCourse && (
                <QuickPeekModal course={quickPeekCourse} onClose={() => setQuickPeekCourse(null)} />
            )}

            {/* ── CTA BANNER ───────────────────────────────────── */}
            {!loading && !error && (
                <section className="courses-cta-banner">
                    <div className="cta-orb cta-orb-1" />
                    <div className="cta-orb cta-orb-2" />
                    <div className="container cta-banner-inner">
                        <motion.div
                            className="cta-text"
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="cta-badge">
                                <Sparkles size={14} />
                                <span>Start Learning Today</span>
                            </div>
                            <h2>Ready to transform your career?</h2>
                            <p>Join thousands of developers mastering real-world programming skills.</p>
                        </motion.div>
                        <motion.div
                            className="cta-actions"
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.15 }}
                        >
                            <button
                                className="cta-primary-btn dash-btn-primary"
                                onClick={() => navigate('/signup')}
                            >
                                Get Started Free
                                <ArrowRight size={16} />
                            </button>
                            <button
                                className="cta-secondary-btn"
                                onClick={() => navigate('/pricing')}
                            >
                                View Pricing Plans
                            </button>
                        </motion.div>
                    </div>
                </section>
            )}

            <Footer />
        </div>
    );
};

export default Courses;
