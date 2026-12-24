import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, Clock, ChevronRight, Mail, TrendingUp, Tag } from 'lucide-react';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import { blogAPI, newsletterAPI } from '../../services/api';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { BlogPostSkeleton } from '../../components/common/Skeleton';
import { PremiumParticles } from '../../components/common/PremiumParticles';
/* Blog Hero CSS Animation */
const BlogHeroBG = () => (
    <div className="blog-hero-anim-bg">
        <PremiumParticles particleCount={90} colors={["#3b82f6", "#a855f7", "#f43f5e"]} />
        <div className="blog-float-card blog-fc-1"><span>✍</span> Programming</div>
        <div className="blog-float-card blog-fc-2"><span>🔥</span> Trending</div>
        <div className="blog-float-card blog-fc-3"><span>🧠</span> AI & ML</div>
        <div className="blog-float-card blog-fc-4"><span>🔐</span> Security</div>
        <div className="blog-orbit blog-orbit-1" />
        <div className="blog-orbit blog-orbit-2" />
        <div className="blog-dots-grid" />
        <div className="blog-bg-orb blog-orb-1" />
        <div className="blog-bg-orb blog-orb-2" />
        <div className="blog-bg-orb blog-orb-3" />
    </div>
);
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Blog.css';

gsap.registerPlugin(ScrollTrigger);

// ── Static Fallback Data ──────────────────────────────────────────────────────
const STATIC_BLOGS = [
    {
        _id: 's1', slug: '#', thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&q=80&w=600',
        title: 'Mastering JavaScript Async/Await in 2026', excerpt: 'A deep dive into asynchronous JavaScript — from callbacks to Promises to async/await patterns used in modern production codebases.',
        author: 'Hassan Abdikadir', publishedDate: '2026-01-15', readingTime: '8 min read', category: 'Programming', isTrending: true
    },
    {
        _id: 's2', slug: '#', thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=600',
        title: 'React 19: What Every Developer Must Know', excerpt: 'Exploring the biggest changes in React 19 — Server Components, the new compiler, and the evolution of hooks in modern frontend.',
        author: 'Faadumo Ali', publishedDate: '2026-02-10', readingTime: '11 min read', category: 'Frontend', isTrending: true
    },
    {
        _id: 's3', slug: '#', thumbnail: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?auto=format&fit=crop&q=80&w=600',
        title: 'Building Scalable REST APIs with Node.js', excerpt: 'Best practices for designing and implementing REST APIs that can handle millions of requests with high availability and low latency.',
        author: 'Ahmed Abdullahi', publishedDate: '2026-01-28', readingTime: '9 min read', category: 'Backend'
    },
    {
        _id: 's4', slug: '#', thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600',
        title: 'Zero to Ethical Hacker: A Complete Roadmap', excerpt: 'Step-by-step guide to starting your cybersecurity career — tools, certifications, and hands-on labs to master penetration testing.',
        author: 'Mohamoud Ahmed', publishedDate: '2026-03-05', readingTime: '14 min read', category: 'Cybersecurity'
    },
    {
        _id: 's5', slug: '#', thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=600',
        title: 'Large Language Models Explained Simply', excerpt: 'How GPT, Claude, and modern LLMs work under the hood — transformers, attention mechanisms, and fine-tuning strategies explained simply.',
        author: 'Sahra Jaamac', publishedDate: '2026-03-12', readingTime: '12 min read', category: 'AI'
    },
    {
        _id: 's6', slug: '#', thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600',
        title: 'SQL vs NoSQL: Which Database Should You Use?', excerpt: 'A practical comparison of relational and document databases, with real-world examples of when to use each in your next project.',
        author: 'Cabdiraxmaan Cali', publishedDate: '2026-02-20', readingTime: '7 min read', category: 'Databases'
    },
];

const POPULAR_POSTS = [
    { title: 'How to Build a Full-Stack App in 7 Days', views: '12.4K', slug: '#' },
    { title: 'Python vs JavaScript: The Developer Battle', views: '9.8K', slug: '#' },
    { title: 'The Best DevOps Tools of 2026', views: '8.1K', slug: '#' },
    { title: 'CSS Grid vs Flexbox: When to Use Each', views: '7.5K', slug: '#' },
];

const TAGS = ['JavaScript', 'React', 'Python', 'Node.js', 'Docker', 'AWS', 'SQL', 'Git', 'TypeScript', 'CSS', 'GraphQL', 'Linux'];

// ── Animation Variants ────────────────────────────────────────────────────────
const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
};
const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

// ── Blog Component ────────────────────────────────────────────────────────────
const Blog = ({ user, onLogout }) => {
    const [blogs, setBlogs] = useState([]);
    const [featuredBlogs, setFeaturedBlogs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);

    useEffect(() => {
        window.scrollTo(0, 0);
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0);
        };
        window.addEventListener('scroll', handleScroll);

        // GSAP ScrollTrigger for Hero
        const ctx = gsap.context(() => {
            gsap.to('.blog-hero-content', {
                y: 100,
                opacity: 0,
                filter: 'blur(10px)',
                ease: 'none',
                scrollTrigger: {
                    trigger: '.blog-hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                }
            });
        });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            ctx.revert();
        };
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [allRes, featuredRes] = await Promise.all([
                    blogAPI.getAll(),
                    blogAPI.getFeatured(),
                ]);
                if (allRes.data.success && allRes.data.data.length > 0) setBlogs(allRes.data.data);
                else setBlogs(STATIC_BLOGS);
                if (featuredRes.data.success && featuredRes.data.data.length > 0) setFeaturedBlogs(featuredRes.data.data);
                else setFeaturedBlogs(STATIC_BLOGS.slice(0, 1));
            } catch {
                setBlogs(STATIC_BLOGS);
                setFeaturedBlogs(STATIC_BLOGS.slice(0, 1));
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const categories = ['All', 'Programming', 'Frontend', 'Backend', 'Databases', 'APIs', 'Cybersecurity', 'AI'];

    const filteredBlogs = blogs.filter(blog => {
        const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            blog.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || blog.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    const handleSubscribe = async (e) => {
        e.preventDefault();
        try {
            const res = await newsletterAPI.subscribe({ email });
            if (res.data.success) { setSubscribed(true); setEmail(''); }
        } catch { setSubscribed(true); setEmail(''); }
    };

    const featured = featuredBlogs[0];

    return (
        <div className="blog-page">
            {/* Scroll Progress */}
            <div className="prem-scroll-progress">
                <div className="prem-scroll-bar" style={{ width: `${scrollProgress}%` }} />
            </div>

            <Navbar user={user} onLogout={onLogout} />

            {/* Ambient Glows */}
            <div className="tech-bg-container">
                <div className="glow glow-1" />
                <div className="glow glow-2" />
                <div className="glow glow-3" />
            </div>

            <main className="blog-main">
                {/* ── HERO ─────────────────────────────────────────── */}
                <section className="blog-hero">
                    <BlogHeroBG />
                    <div className="container">
                        <motion.div
                            className="blog-hero-content"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <div className="hero-badge-global">
                                <span className="hero-badge-dot" />
                                <span>Premium Tech Insights · 2026</span>
                            </div>
                            <h1 className="blog-hero-title">
                                Master Modern <br />
                                <span className="blog-hero-gradient">
                                    <Typewriter
                                        words={['Development', 'Architecture', 'AI Systems', 'Security', 'DevOps']}
                                        typingSpeed={70}
                                        deletingSpeed={40}
                                        pauseDelay={2000}
                                    />
                                </span>
                            </h1>
                            <p className="blog-hero-desc">
                                Expert articles, deep dives, and tutorials to help you build faster, cleaner, and more scalable software.
                            </p>
                            {/* Search */}
                            <div className="blog-search-bar-wrap">
                                <div className="blog-search-inner">
                                    <Search className="blog-search-icon" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Search across 500+ articles..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="blog-search-input"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Stats Row */}
                    <motion.div className="blog-stats-row"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                    >
                        {[['500+', 'Articles'], ['50K+', 'Readers'], ['120+', 'Authors'], ['8', 'Categories']].map(([v, l]) => (
                            <div key={l} className="blog-stat">
                                <div className="blog-stat-value">{v}</div>
                                <div className="blog-stat-label">{l}</div>
                            </div>
                        ))}
                    </motion.div>
                </section>

                <div className="container">
                    {/* ── FEATURED ARTICLE ──────────────────────────── */}
                    {featured && (
                        <motion.section
                            className="featured-section"
                            initial={{ opacity: 0, scale: 0.98 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                        >
                            <Link to={`/blog/${featured.slug}`} className="featured-card-link">
                                <div className="premium-card featured-card">
                                    <div className="featured-img-wrapper">
                                        <img src={featured.thumbnail || 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&q=80'} alt={featured.title} />
                                        <div className="featured-overlay" />
                                        <span className="featured-badge-overlay">Editor's Choice</span>
                                    </div>
                                    <div className="featured-content">
                                        <div className="card-top-meta">
                                            <Badge variant="glow">{featured.category}</Badge>
                                            <Badge variant="outline" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                                <Clock size={11} style={{ marginRight: 4 }} />{featured.readingTime}
                                            </Badge>
                                        </div>
                                        <h2 className="featured-title">{featured.title}</h2>
                                        <p className="featured-excerpt">{featured.excerpt}</p>
                                        <div className="blog-card-meta">
                                            <div className="blog-author-info">
                                                <div className="author-avatar-small">{featured.author[0]}</div>
                                                <div className="author-details">
                                                    <span className="author-name-small">{featured.author}</span>
                                                    <span className="blog-date">{new Date(featured.publishedDate).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="premium-arrow-btn"><ChevronRight size={20} /></div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </motion.section>
                    )}

                    {/* ── FILTERS ───────────────────────────────────── */}
                    <div className="blog-filters">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                className={`blog-filter-btn ${activeCategory === cat ? 'active' : ''}`}
                                onClick={() => setActiveCategory(cat)}
                                data-no-gradient="true"
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* ── MAIN LAYOUT ───────────────────────────────── */}
                    <div className="blog-layout">
                        {/* Grid */}
                        <div>
                            {loading ? (
                                <div className="blog-grid" style={{ marginBottom: '40px' }}>
                                    {[...Array(6)].map((_, i) => (
                                        <BlogPostSkeleton key={i} />
                                    ))}
                                </div>
                            ) : (
                                <AnimatePresence mode="popLayout">
                                    {filteredBlogs.length > 0 ? (
                                        <motion.div
                                            className="blog-grid"
                                            key={activeCategory + searchTerm}
                                            variants={containerVariants}
                                            initial="hidden"
                                            animate="visible"
                                        >
                                            {filteredBlogs.map((blog) => (
                                                <motion.div key={blog._id} className="blog-card-wrapper" variants={itemVariants} layout>
                                                    <Link to={`/blog/${blog.slug}`} className="blog-card-link">
                                                        <div className="premium-card blog-card">
                                                            <div className="blog-card-img">
                                                                <img
                                                                    src={blog.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80'}
                                                                    alt={blog.title}
                                                                />
                                                                <div className="blog-card-overlay" />
                                                                {blog.isTrending && (
                                                                    <div className="trending-badge-global">
                                                                        <TrendingUp size={12} /> Trending
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="blog-card-body">
                                                                <div className="card-top-meta">
                                                                    <Badge variant="outline" style={{ fontSize: '0.65rem', padding: '2px 8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)' }}>
                                                                        <Calendar size={10} style={{ marginRight: 4 }} />
                                                                        {new Date(blog.publishedDate).toLocaleDateString()}
                                                                    </Badge>
                                                                    <Badge variant="outline" style={{ fontSize: '0.65rem', padding: '2px 8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)' }}>
                                                                        <Clock size={10} style={{ marginRight: 4 }} />
                                                                        {blog.readingTime}
                                                                    </Badge>
                                                                    <Badge variant="glow" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>{blog.category}</Badge>
                                                                </div>
                                                                <h3 className="blog-card-title">{blog.title}</h3>
                                                                <p className="blog-card-excerpt">{blog.excerpt}</p>
                                                                <div className="blog-card-footer">
                                                                    <div className="blog-author-info">
                                                                        <div className="author-avatar-small">{blog.author[0]}</div>
                                                                        <div className="author-details">
                                                                            <span className="author-name-small">{blog.author}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="premium-arrow-btn small"><ChevronRight size={16} /></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </Link>
                                                </motion.div>
                                            ))}
                                        </motion.div>
                                    ) : (
                                        <motion.div className="blog-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                            <div className="blog-empty-icon">🔍</div>
                                            <h3>No articles found</h3>
                                            <p>Try adjusting your search or category filter</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            )}
                        </div>

                        {/* Sidebar */}
                        <aside className="blog-sidebar">
                            <div className="sidebar-card">
                                <div className="sidebar-title"><TrendingUp size={14} /> Popular Posts</div>
                                {POPULAR_POSTS.map((post, i) => (
                                    <div key={i} className="popular-post">
                                        <span className="popular-post-num">0{i + 1}</span>
                                        <div>
                                            <div className="popular-post-title">{post.title}</div>
                                            <div className="popular-post-meta">{post.views} views</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="sidebar-card">
                                <div className="sidebar-title"><Tag size={14} /> Popular Tags</div>
                                <div className="tag-cloud">
                                    {TAGS.map(tag => (
                                        <span key={tag} className="tag-chip">#{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* ── NEWSLETTER ────────────────────────────────── */}
                    <motion.section
                        className="newsletter-section"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <div className="newsletter-card">
                            <div className="newsletter-icon-wrap"><Mail size={28} /></div>
                            <h2 className="newsletter-title">Stay Ahead in Tech</h2>
                            <p className="newsletter-desc">Subscribe to our newsletter for exclusive tutorials, expert interviews, and industry insights.</p>
                            {!subscribed ? (
                                <form className="newsletter-form" onSubmit={handleSubscribe}>
                                    <input
                                        type="email"
                                        placeholder="hassan@fullstack.ac"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                    <Button type="submit" className="dash-btn-primary px-8 font-bold h-12">Subscribe</Button>
                                </form>
                            ) : (
                                <div className="subscribed-msg">✓ You're on the list!</div>
                            )}
                        </div>
                    </motion.section>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Blog;
