import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { usersAPI, coursesAPI, enrollmentsAPI } from '../../../../services/api';
import { 
    Heart, Star, Clock, BookOpen, Trash2, ShoppingBag, 
    Sparkles, Filter, Search, ArrowRight, ShieldCheck, Tag,
    Zap, RefreshCw, Layers, DollarSign, CheckCircle, AlertTriangle, Eye
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import PaymentModal from '../../../../components/payment/PaymentModal';

export default function Wishlist() {
    const navigate = useNavigate();
    const [wishlist, setWishlist] = useState([]);
    const [recommended, setRecommended] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    
    // Modal states
    const [selectedCourseForPayment, setSelectedCourseForPayment] = useState(null);
    const [enrollingId, setEnrollingId] = useState(null);
    const [showConfirmClear, setShowConfirmClear] = useState(false);

    // Fetch user wishlist from database
    const fetchWishlistData = async () => {
        try {
            setLoading(true);
            const res = await usersAPI.getWishlist();
            const wishlistItems = res.data?.data || res.data || [];
            setWishlist(Array.isArray(wishlistItems) ? wishlistItems : []);

            // Also fetch catalog recommendations if wishlist is low or empty
            try {
                const catalogRes = await coursesAPI.getAll({ limit: 6 });
                const catalogData = catalogRes.data?.courses || catalogRes.data?.data || catalogRes.data || [];
                // Filter out already wishlisted courses
                const wishlistedIds = new Set(wishlistItems.map(item => item._id));
                setRecommended(catalogData.filter(c => !wishlistedIds.has(c._id)));
            } catch (recErr) {
                console.warn("Could not load recommendations:", recErr);
            }
        } catch (err) {
            console.error("Fetch wishlist error:", err);
            toast.error("Failed to load wishlist");
            setWishlist([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlistData();
    }, []);

    // Remove single course from wishlist
    const handleRemoveFromWishlist = async (courseId, title) => {
        try {
            await usersAPI.removeFromWishlist(courseId);
            setWishlist(prev => prev.filter(item => item._id !== courseId));
            toast.success(`Removed "${title || 'Course'}" from wishlist`, { icon: '🗑️' });
        } catch (err) {
            toast.error('Failed to remove course from wishlist');
        }
    };

    // Add recommended course to wishlist
    const handleAddToWishlist = async (course) => {
        try {
            await usersAPI.addToWishlist(course._id);
            setWishlist(prev => [...prev, course]);
            setRecommended(prev => prev.filter(c => c._id !== course._id));
            toast.success(`Added "${course.title}" to wishlist! ❤️`);
        } catch (err) {
            toast.error('Failed to add course to wishlist');
        }
    };

    // Clear entire wishlist
    const handleClearAllWishlist = async () => {
        try {
            for (const item of wishlist) {
                await usersAPI.removeFromWishlist(item._id);
            }
            setWishlist([]);
            setShowConfirmClear(false);
            toast.success("Wishlist cleared successfully");
        } catch (err) {
            toast.error("Error clearing wishlist");
        }
    };

    // Handle course enrollment/purchase directly from wishlist
    const handleEnrollCourse = async (course) => {
        if (!course) return;

        // If paid course, launch Payment Modal
        if (course.price > 0) {
            setSelectedCourseForPayment(course);
            return;
        }

        // Free course enrollment
        try {
            setEnrollingId(course._id);
            const res = await enrollmentsAPI.enroll(course._id);
            if (res.data?.success) {
                toast.success(`Enrolled in "${course.title}"! 🎉`);
                navigate('/dashboard/student/my-courses');
            }
        } catch (err) {
            if (err.response?.status === 400 && err.response?.data?.message?.toLowerCase().includes('already')) {
                toast.success('You are already enrolled in this course!');
                navigate('/dashboard/student/my-courses');
            } else {
                toast.error(err.response?.data?.message || 'Enrollment failed');
            }
        } finally {
            setEnrollingId(null);
        }
    };

    // Wishlist calculations
    const totalValue = wishlist.reduce((sum, item) => sum + (item.price || 0), 0).toFixed(2);
    const categories = ['All', ...new Set(wishlist.map(i => i.category || i.department || 'General'))];

    // Filter wishlist items based on search and category
    const filteredWishlist = wishlist.filter(item => {
        const titleMatch = item.title?.toLowerCase().includes(searchQuery.toLowerCase());
        const instructorMatch = item.instructorId?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                item.instructorName?.toLowerCase().includes(searchQuery.toLowerCase());
        const catMatch = selectedCategory === 'All' || (item.category || item.department) === selectedCategory;
        return (titleMatch || instructorMatch) && catMatch;
    });

    if (loading) return (
        <DashboardLayout title="My Wishlist">
            <div className="premium-spinner-container">
                <div className="premium-spinner" />
                <p className="premium-spinner-text">Loading your saved courses…</p>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout title="My Wishlist">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(244,63,94,0.14) 0%, rgba(139,92,246,0.1) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(244,63,94,0.25)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, flexWrap: 'wrap',
                        boxShadow: '0 32px 80px rgba(0,0,0,0.45)',
                    }}
                >
                    <div style={{ position: 'relative', zIndex: 2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e' }}>
                                <Heart size={22} fill="#f43f5e" />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#f43f5e', textTransform: 'uppercase', letterSpacing: '2px' }}>Saved Courses</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            My Wishlist <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '1.2rem', fontWeight: 600 }}>({wishlist.length})</span>
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.92rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Bookmark your favorite courses to enroll later. Your wishlist syncs seamlessly across all your devices!
                        </p>
                    </div>

                    {/* Stats Widget */}
                    <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                        <div style={{ padding: '16px 24px', borderRadius: 20, background: 'rgba(2,6,23,0.5)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#f43f5e' }}>{wishlist.length}</div>
                            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>SAVED ITEMS</div>
                        </div>

                        <div style={{ padding: '16px 24px', borderRadius: 20, background: 'rgba(2,6,23,0.5)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10b981' }}>${totalValue}</div>
                            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>TOTAL VALUE</div>
                        </div>

                        {wishlist.length > 0 && (
                            <button
                                onClick={() => setShowConfirmClear(true)}
                                style={{
                                    padding: '16px 20px', borderRadius: 20, background: 'rgba(244,63,94,0.1)',
                                    border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e',
                                    fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4
                                }}
                            >
                                <Trash2 size={16} />
                                <span>CLEAR ALL</span>
                            </button>
                        )}
                    </div>
                </motion.div>

                {/* ══ CONTROLS BAR ══ */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
                    {/* Search */}
                    <div style={{ position: 'relative', minWidth: 280, flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <input
                            type="text"
                            placeholder="Search wishlist by title or instructor..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="dash-input"
                            style={{ paddingLeft: 44, borderRadius: 14, height: 46 }}
                        />
                    </div>

                    {/* Category Filter Pills */}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                style={{
                                    padding: '8px 16px', borderRadius: 12, fontSize: '0.8rem', fontWeight: 700,
                                    background: selectedCategory === cat ? 'linear-gradient(135deg, #f43f5e, #e11d48)' : 'rgba(255,255,255,0.04)',
                                    color: selectedCategory === cat ? '#fff' : 'rgba(255,255,255,0.5)',
                                    border: `1px solid ${selectedCategory === cat ? '#f43f5e' : 'rgba(255,255,255,0.07)'}`,
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ══ WISHLIST GRID ══ */}
                {filteredWishlist.length === 0 ? (
                    <div className="dashboard-card-premium" style={{ textAlign: 'center', padding: '60px 20px', marginBottom: 40 }}>
                        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(244,63,94,0.1)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <Heart size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 800, margin: '0 0 8px' }}>
                            {searchQuery || selectedCategory !== 'All' ? 'No Matching Courses Found' : 'Your Wishlist is Empty'}
                        </h3>
                        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginBottom: 24, maxWidth: 460, margin: '0 auto 24px' }}>
                            {searchQuery || selectedCategory !== 'All' 
                                ? 'Try adjusting your search criteria or category filter.'
                                : 'Explore our course catalog below and bookmark courses you wish to take!'}
                        </p>
                        <Link to="/courses">
                            <button className="dash-btn-primary" style={{ padding: '12px 28px' }}>
                                Explore Course Catalog <ArrowRight size={16} />
                            </button>
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24, marginBottom: 48 }}>
                        <AnimatePresence>
                            {filteredWishlist.map((item, i) => {
                                const instructorName = item.instructorId?.fullName || item.instructorName || 'Hassan Abdikadir';
                                const categoryName = item.category || item.department || 'Development';
                                const isFree = item.price === 0;

                                return (
                                    <motion.div
                                        key={item._id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                        transition={{ duration: 0.3, delay: i * 0.05 }}
                                        className="dashboard-card-premium"
                                        style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}
                                    >
                                        {/* Thumbnail Image */}
                                        <div style={{ position: 'relative', height: 185, overflow: 'hidden' }}>
                                            <img
                                                src={item.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80'}
                                                alt={item.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(2,6,23,0.95) 100%)' }} />

                                            {/* Category Badge */}
                                            <span style={{ position: 'absolute', top: 14, left: 14, padding: '4px 12px', borderRadius: 999, background: 'rgba(2,6,23,0.75)', border: '1px solid rgba(255,255,255,0.12)', color: '#60a5fa', fontSize: '0.7rem', fontWeight: 800, backdropFilter: 'blur(10px)' }}>
                                                {categoryName}
                                            </span>

                                            {/* Remove Wishlist Button */}
                                            <button
                                                onClick={() => handleRemoveFromWishlist(item._id, item.title)}
                                                style={{ position: 'absolute', top: 14, right: 14, width: 36, height: 36, borderRadius: '50%', background: 'rgba(2,6,23,0.75)', border: '1px solid rgba(244,63,94,0.3)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(10px)', transition: 'all 0.2s' }}
                                                title="Remove from wishlist"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        {/* Content */}
                                        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                                            <div>
                                                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: '0 0 8px', lineHeight: 1.4, height: 44, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                                    {item.title}
                                                </h3>

                                                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <span>Instructor: <strong style={{ color: '#fff' }}>{instructorName}</strong></span>
                                                </div>

                                                {/* Rating & Duration */}
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f59e0b', fontWeight: 800 }}>
                                                        <Star size={14} fill="#f59e0b" />
                                                        <span>{item.rating || 4.9}</span>
                                                        <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>(3.4k)</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                        <Clock size={13} />
                                                        <span>{item.totalDuration ? `${Math.round(item.totalDuration / 60)} Hours` : '30 Hours'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Footer Price & Action */}
                                            <div style={{ paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                                                <div>
                                                    <div style={{ fontSize: '1.2rem', fontWeight: 900, color: isFree ? '#10b981' : '#f43f5e' }}>
                                                        {isFree ? 'FREE' : `$${item.price}`}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', gap: 8 }}>
                                                    <Link to={`/courses/${item._id}`} style={{ textDecoration: 'none' }}>
                                                        <button style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }} title="View details">
                                                            <Eye size={14} />
                                                        </button>
                                                    </Link>

                                                    <motion.button 
                                                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                                        onClick={() => handleEnrollCourse(item)}
                                                        disabled={enrollingId === item._id}
                                                        className="dash-btn-primary" 
                                                        style={{ padding: '8px 16px', fontSize: '0.82rem', gap: 6 }}
                                                    >
                                                        {enrollingId === item._id ? (
                                                            <span>Enrolling...</span>
                                                        ) : (
                                                            <>
                                                                <ShoppingBag size={14} /> 
                                                                {isFree ? 'Enroll Free' : 'Enroll Now'}
                                                            </>
                                                        )}
                                                    </motion.button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}

                {/* ══ RECOMMENDED COURSES SECTION ══ */}
                {recommended.length > 0 && (
                    <div style={{ marginTop: 40 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                            <Sparkles size={20} color="#f59e0b" />
                            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', margin: 0 }}>Recommended for Your Learning Path</h2>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
                            {recommended.map(course => (
                                <div key={course._id} className="dashboard-card-premium" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
                                    <img 
                                        src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80'} 
                                        alt={course.title} 
                                        style={{ width: 72, height: 72, borderRadius: 14, objectFit: 'cover' }}
                                    />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <h4 style={{ fontSize: '0.9rem', color: '#fff', margin: '0 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {course.title}
                                        </h4>
                                        <div style={{ fontSize: '0.75rem', color: '#f43f5e', fontWeight: 800, marginBottom: 6 }}>
                                            {course.price === 0 ? 'FREE' : `$${course.price}`}
                                        </div>
                                        <button 
                                            onClick={() => handleAddToWishlist(course)}
                                            style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)', color: '#f43f5e', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                                        >
                                            <Heart size={12} fill="#f43f5e" /> Add to Wishlist
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ══ CONFIRM CLEAR MODAL ══ */}
                {showConfirmClear && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ width: '100%', maxWidth: 420, background: '#090d16', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 24, padding: 28, textAlign: 'center' }}>
                            <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'rgba(244,63,94,0.15)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                <AlertTriangle size={28} />
                            </div>
                            <h3 style={{ fontSize: '1.2rem', color: '#fff', margin: '0 0 8px', fontWeight: 800 }}>Clear Wishlist?</h3>
                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.88rem', marginBottom: 24 }}>Are you sure you want to remove all {wishlist.length} courses from your saved wishlist?</p>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button onClick={() => setShowConfirmClear(false)} style={{ flex: 1, padding: '12px', borderRadius: 12, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                <button onClick={handleClearAllWishlist} style={{ flex: 1, padding: '12px', borderRadius: 12, background: 'linear-gradient(135deg, #f43f5e, #e11d48)', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Yes, Clear All</button>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* ══ PAYMENT MODAL ══ */}
                {selectedCourseForPayment && (
                    <PaymentModal 
                        course={selectedCourseForPayment}
                        onClose={() => setSelectedCourseForPayment(null)}
                        onSuccess={() => {
                            setSelectedCourseForPayment(null);
                            toast.success("Successfully enrolled!");
                            navigate('/dashboard/student/my-courses');
                        }}
                    />
                )}

            </motion.div>
        </DashboardLayout>
    );
}

