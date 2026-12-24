import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import {
    Calendar, Clock, User, MessageSquare,
    ThumbsUp, Eye, Share2, ArrowLeft, Send,
    Bookmark
} from 'lucide-react';
import { blogAPI, commentsAPI } from '../../services/api';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import './BlogPost.css';

const BlogPost = ({ user, onLogout }) => {
    const { slug } = useParams();
    const [blog, setBlog]             = useState(null);
    const [comments, setComments]     = useState([]);
    const [relatedBlogs, setRelatedBlogs] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading]       = useState(true);
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyContent, setReplyContent] = useState('');
    const [scrollProgress, setScrollProgress] = useState(0);
    const [liked, setLiked]           = useState(false);

    // Scroll progress
    useEffect(() => {
        const handleScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchBlogPost = async () => {
            setLoading(true);
            try {
                const res = await blogAPI.getBySlug(slug);
                if (res.data.success) {
                    const blogData = res.data.data;
                    setBlog(blogData);
                    blogAPI.incrementViews(blogData._id);

                    const commentRes = await commentsAPI.getByBlog(blogData._id);
                    if (commentRes.data.success) setComments(commentRes.data.data);

                    const relatedRes = await blogAPI.getAll({ category: blogData.category });
                    if (relatedRes.data.success) {
                        setRelatedBlogs(relatedRes.data.data.filter(b => b._id !== blogData._id).slice(0, 3));
                    }
                }
            } catch (err) {
                console.error('Error fetching blog post:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogPost();
        window.scrollTo(0, 0);
    }, [slug]);

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        try {
            const res = await commentsAPI.add({ blogId: blog._id, user: user?.fullName || 'Anonymous', content: newComment });
            if (res.data.success) { setComments([res.data.data, ...comments]); setNewComment(''); }
        } catch (err) { console.error('Comment error:', err); }
    };

    const handleReply = async (commentId) => {
        if (!replyContent.trim()) return;
        try {
            const res = await commentsAPI.reply(commentId, { user: user?.fullName || 'Anonymous', content: replyContent });
            if (res.data.success) { setComments(comments.map(c => c._id === commentId ? res.data.data : c)); setReplyingTo(null); setReplyContent(''); }
        } catch (err) { console.error('Reply error:', err); }
    };

    const handleLike = async () => {
        try {
            const res = await blogAPI.like(blog._id);
            if (res.data.success) { setBlog({ ...blog, likes: res.data.data.likes }); setLiked(true); }
        } catch { setLiked(l => !l); }
    };

    return (
        <div className="blog-post-page">
            <div className="tech-bg-container">
                <div className="glow glow-1" />
                <div className="glow glow-2" />
            </div>

            <Navbar user={user} onLogout={onLogout} />

            {/* ── Loading ── */}
            {loading && (
                <div className="post-loading">
                    <div className="post-loading-spinner" />
                    Loading article...
                </div>
            )}

            {/* ── Not found ── */}
            {!loading && !blog && (
                <div className="post-not-found">
                    Article not found. <Link to="/blog" style={{ color: '#3b82f6' }}>← Back to Blog</Link>
                </div>
            )}

            {/* ── Main content ── */}
            {!loading && blog && (<>
                {/* Scroll Progress */}
                <div className="post-scroll-progress">
                    <div className="post-scroll-bar" style={{ width: `${scrollProgress}%` }} />
                </div>
                <div className="reading-progress-indicator">
                    <div className="reading-progress-fill" style={{ height: `${scrollProgress}%` }} />
                </div>
                <div className="post-particles">
                    {[...Array(15)].map((_, i) => (
                        <div key={i} className="particle" style={{
                            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 20}s`, animationDuration: `${15 + Math.random() * 10}s`
                        }} />
                    ))}
                </div>

            <main>
                {/* ── FULL BLEED HERO ─────────────────────────────────── */}
                <section className="blog-hero-fullbleed" style={{ backgroundImage: `url(${blog.thumbnail})` }}>
                    <div className="hero-gradient-overlay" />
                    <motion.div 
                        className="hero-content container"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1, duration: 0.7 }}
                    >
                        <Link to="/blog" className="hero-back-btn">
                            <ArrowLeft size={16} /> Back to Blog
                        </Link>
                        
                        <Badge variant="glow" style={{ marginBottom: '20px' }}>{blog.category}</Badge>
                        <h1 className="hero-massive-title">{blog.title}</h1>
                        
                        <div className="hero-meta-row">
                            <div className="hero-author">
                                <div className="user-avatar-small">{blog.author.charAt(0)}</div>
                                <span>{blog.author}</span>
                            </div>
                            <div className="meta-divider" />
                            <span className="hero-meta-item"><Calendar size={14} /> {new Date(blog.publishedDate).toLocaleDateString()}</span>
                            <div className="meta-divider" />
                            <span className="hero-meta-item"><Clock size={14} /> {blog.readingTime}</span>
                            <div className="meta-divider" />
                            <span className="hero-meta-item"><Eye size={14} /> {blog.views} Views</span>
                        </div>
                    </motion.div>
                </section>

                {/* ── CONTENT LAYOUT ──────────────────────────────────── */}
                <div className="post-layout container">
                    <article className="post-content">
                        <motion.div
                            className="content-inner"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.7 }}
                        >
                            <p className="lead-text">{blog.excerpt}</p>
                            <div className="main-text">
                                {blog.content}
                                
                                <h2 id="introduction">The State of Software in 2026</h2>
                                <p>We've officially entered the era where code generation and AI copilots do the heavy lifting, yet architecture and system design are more critical than ever. It's no longer just about writing code; it's about connecting complex distributed services elegantly.</p>
                                
                                <h2 id="async-patterns">Advanced Async Patterns</h2>
                                <p>Understanding the event loop is just the beginning. Today we use generators, reactive streams, and structured concurrency.</p>
                                
                                <div className="code-block-wrapper">
                                    <div className="code-header">
                                        <span className="code-dot red" />
                                        <span className="code-dot yellow" />
                                        <span className="code-dot green" />
                                        <span className="code-lang">javascript</span>
                                    </div>
                                    <pre><code>
<span className="token keyword">async function</span> <span className="token function">fetchUserData</span><span className="token punctuation">(</span> userId <span className="token punctuation">)</span> <span className="token punctuation">{"{"}</span>
    <span className="token keyword">try</span> <span className="token punctuation">{"{"}</span>
        <span className="token keyword">const</span> [ user, posts ] <span className="token operator">=</span> <span className="token keyword">await</span> Promise<span className="token punctuation">.</span><span className="token function">all</span>([
            api<span className="token punctuation">.</span><span className="token function">getUser</span>(userId),
            api<span className="token punctuation">.</span><span className="token function">getPosts</span>(userId)
        ]);
        
        <span className="token keyword">return</span> <span className="token punctuation">{"{"}</span> <span className="token operator">...</span>user, posts <span className="token punctuation">{"}"}</span>;
    <span className="token punctuation">{"}"}</span> <span className="token keyword">catch</span> (err) <span className="token punctuation">{"{"}</span>
        console<span className="token punctuation">.</span><span className="token function">error</span>(<span className="token string">"Failed to load"</span>, err);
        <span className="token keyword">throw</span> <span className="token keyword">new</span> <span className="token class-name">ApiError</span>(<span className="token string">"User fetch failed"</span>);
    <span className="token punctuation">{"}"}</span>
<span className="token punctuation">{"}"}</span>
                                    </code></pre>
                                </div>

                                <h2 id="standards">Modern Development Standards</h2>
                                <p>Building software in 2026 requires a deep understanding of cloud-native architectures, AI integration, and performance optimization. These key aspects define how modern teams ship reliable products at scale.</p>
                                <ul>
                                    <li>Performance-first development mindset</li>
                                    <li>Accessibility built into the design system</li>
                                    <li>Scalable microservices patterns</li>
                                    <li>Security-conscious coding at every layer</li>
                                </ul>
                                <blockquote>
                                    "The best code is the code that ships and delivers value. Perfect is the enemy of done, but quality is never optional."
                                </blockquote>
                            </div>

                            {/* Post tags */}
                            <div className="post-tags">
                                {['JavaScript', 'Architecture', 'Best Practices', blog.category].map(t => (
                                    <span key={t} className="post-tag">#{t}</span>
                                ))}
                            </div>

                            {/* Author Profile Card */}
                            <div className="post-author-card">
                                <div className="author-card-avatar">{blog.author.charAt(0)}</div>
                                <div className="author-card-info">
                                    <h3 className="author-card-name">Written by {blog.author}</h3>
                                    <p className="author-card-bio">
                                        Senior Software Engineer and Technical Writer. Passionate about building scalable architectures and teaching the next generation of developers.
                                    </p>
                                    <div className="author-card-links">
                                        <button className="author-action-btn">Follow Author</button>
                                        <button className="author-action-btn outline">View all posts</button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Actions */}
                        <div className="post-actions">
                            <button className={`action-btn ${liked ? 'active' : ''}`} onClick={handleLike}>
                                <ThumbsUp size={16} /> {blog.likes} Likes
                            </button>
                            <button className="action-btn">
                                <MessageSquare size={16} /> {comments.length} Comments
                            </button>
                            <button className="action-btn">
                                <Share2 size={16} /> Share
                            </button>
                            <button className="action-btn" style={{ marginLeft: 'auto' }}>
                                <Bookmark size={16} />
                            </button>
                        </div>

                        {/* Comments */}
                        <section className="comments-section">
                            <h2>Comments <span>{comments.length}</span></h2>

                            <form className="comment-form" onSubmit={handleAddComment}>
                                <div className="user-avatar-small">{user?.fullName?.charAt(0) || 'G'}</div>
                                <div className="input-group">
                                    <textarea
                                        placeholder="Share your thoughts on this article..."
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        required
                                    />
                                    <Button type="submit" className="dash-btn-primary h-10 px-5 gap-2 font-bold self-end post-comment-btn">
                                        <Send size={15} /> Post Comment
                                    </Button>
                                </div>
                            </form>

                            {comments.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '40px', color: '#4b5563', fontSize: '0.9rem' }}>
                                    No comments yet. Be the first to share your thoughts!
                                </div>
                            )}

                            <div className="comments-list">
                                {comments.map(comment => (
                                    <div key={comment._id} className="comment-item">
                                        <div className="comment-main">
                                            <div className="user-avatar-small">{comment.user.charAt(0)}</div>
                                            <div className="comment-body">
                                                <div className="comment-header">
                                                    <span className="user-name">{comment.user}</span>
                                                    <span className="comment-time">{new Date(comment.timestamp).toLocaleDateString()}</span>
                                                </div>
                                                <p>{comment.content}</p>
                                                <button className="reply-btn" onClick={() => setReplyingTo(comment._id)}>↩ Reply</button>
                                            </div>
                                        </div>

                                        <div className="replies-list">
                                            {comment.replies?.map((reply, idx) => (
                                                <div key={idx} className="reply-item">
                                                    <div className="user-avatar-xs">{reply.user.charAt(0)}</div>
                                                    <div className="reply-body">
                                                        <div className="comment-header">
                                                            <span className="user-name">{reply.user}</span>
                                                            <span className="comment-time">{new Date(reply.timestamp).toLocaleDateString()}</span>
                                                        </div>
                                                        <p>{reply.content}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            {replyingTo === comment._id && (
                                                <div className="reply-form">
                                                    <textarea
                                                        placeholder="Write a reply..."
                                                        value={replyContent}
                                                        onChange={(e) => setReplyContent(e.target.value)}
                                                    />
                                                    <div className="reply-actions">
                                                        <button className="btn-text" onClick={() => setReplyingTo(null)}>Cancel</button>
                                                        <button className="btn-primary-sm" onClick={() => handleReply(comment._id)}>Reply</button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </article>

                    {/* Sidebar */}
                    <aside className="post-sidebar">
                        <div className="sidebar-box toc-box">
                            <h3>Table of Contents</h3>
                            <ul className="toc-list">
                                <li><a href="#introduction" className="toc-link">The State of Software in 2026</a></li>
                                <li><a href="#async-patterns" className="toc-link">Advanced Async Patterns</a></li>
                                <li><a href="#standards" className="toc-link">Modern Development Standards</a></li>
                            </ul>
                        </div>

                        <div className="sidebar-box">
                            <h3>Related Articles</h3>
                            <div className="related-list">
                                {relatedBlogs.length > 0 ? relatedBlogs.map(rb => (
                                    <Link key={rb._id} to={`/blog/${rb.slug}`} className="related-item">
                                        <img src={rb.thumbnail} alt={rb.title} />
                                        <div className="related-info">
                                            <h4>{rb.title}</h4>
                                            <span>{rb.readingTime}</span>
                                        </div>
                                    </Link>
                                )) : (
                                    <div style={{ color: '#4b5563', fontSize: '0.82rem' }}>No related articles yet.</div>
                                )}
                            </div>
                        </div>

                        <div className="sidebar-box">
                            <h3>About the Author</h3>
                            <div className="author-side-card">
                            <div className="author-avatar-fallback">
                                {blog.author?.[0]?.toUpperCase() || 'A'}
                            </div>
                                <h4>{blog.author}</h4>
                                <p>Technology advocate passionate about helping developers bridge the gap between theory and production-ready software.</p>
                                <Button asChild className="dash-btn-primary w-full mt-4 h-10" style={{ marginTop: 16 }}>
                                    <Link to="/blog">More Articles</Link>
                                </Button>
                            </div>
                        </div>

                        <div className="sidebar-box sticky-cta">
                            <h3>Ready to Build?</h3>
                            <p>Put these concepts to work with our hands-on courses, built by the same experts who write these articles.</p>
                            <Button asChild className="dash-btn-primary w-full h-11 font-bold" style={{ marginTop: 16 }}>
                                <Link to="/courses">Browse Courses</Link>
                            </Button>
                        </div>
                    </aside>
                </div>
            </main>

            <Footer />
            </>)}
        </div>
    );
};

export default BlogPost;
