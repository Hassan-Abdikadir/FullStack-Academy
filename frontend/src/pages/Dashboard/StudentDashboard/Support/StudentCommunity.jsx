import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { 
    MessageSquare, ThumbsUp, MessageCircle, Share2, Plus, 
    Search, Filter, Sparkles, User, Award, CheckCircle2, TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentCommunity() {
    const [threads, setThreads] = useState([
        {
            id: 1,
            author: 'Farhan Omar',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
            role: 'Student',
            title: 'How to handle global state persistence in Next.js 15 App Router?',
            category: 'React & Next.js',
            content: 'I am building a multi-step checkout flow. Is it better to use Zustand with persist middleware or React Context with localStorage sync?',
            upvotes: 24,
            repliesCount: 8,
            createdAt: '2 hours ago',
            isSolved: true
        },
        {
            id: 2,
            author: 'Amina Khalid',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
            role: 'Student',
            title: 'Best practices for Dockerizing Node.js microservices with Prisma ORM?',
            category: 'DevOps',
            content: 'Looking for advice on multi-stage Docker builds to keep image size small while caching node_modules.',
            upvotes: 18,
            repliesCount: 5,
            createdAt: '5 hours ago',
            isSolved: false
        }
    ]);

    const [searchQuery, setSearchQuery] = useState('');
    const [showNewThreadModal, setShowNewThreadModal] = useState(false);
    const [newThread, setNewThread] = useState({ title: '', category: 'React & Next.js', content: '' });

    const handleUpvote = (id) => {
        setThreads(prev => prev.map(t => t.id === id ? { ...t, upvotes: t.upvotes + 1 } : t));
        toast.success('Upvoted thread! 👍');
    };

    const handleCreateThread = (e) => {
        e.preventDefault();
        if (!newThread.title || !newThread.content) {
            toast.error('Please fill in title and content');
            return;
        }
        const created = {
            id: Date.now(),
            author: 'You (Student)',
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
            role: 'Student',
            title: newThread.title,
            category: newThread.category,
            content: newThread.content,
            upvotes: 1,
            repliesCount: 0,
            createdAt: 'Just now',
            isSolved: false
        };
        setThreads([created, ...threads]);
        setShowNewThreadModal(false);
        setNewThread({ title: '', category: 'React & Next.js', content: '' });
        toast.success('Discussion thread published! 🚀');
    };

    return (
        <DashboardLayout title="Student Community">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.14) 0%, rgba(5,99,243,0.1) 50%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(139,92,246,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                                <MessageSquare size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '2px' }}>Peer Learning Network</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Discussion Forum &amp; Q&amp;A
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Ask questions, share code solutions, and collaborate with peer students and instructors.
                        </p>
                    </div>

                    <button onClick={() => setShowNewThreadModal(true)} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #8b5cf6, #0563f3)', border: 'none' }}>
                        <Plus size={18} /> Start Discussion
                    </button>
                </motion.div>

                {/* ══ THREADS LIST ══ */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {threads.map(t => (
                        <div key={t.id} className="dashboard-card-premium" style={{ padding: 24 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <img src={t.avatar} alt={t.author} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                                    <div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>{t.author}</div>
                                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)' }}>{t.role} · {t.createdAt}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    {t.isSolved && (
                                        <span style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', fontSize: '0.7rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <CheckCircle2 size={12} /> Solved
                                        </span>
                                    )}
                                    <span style={{ padding: '4px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', color: '#60a5fa', fontSize: '0.72rem', fontWeight: 700 }}>
                                        {t.category}
                                    </span>
                                </div>
                            </div>

                            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: '0 0 10px', lineHeight: 1.4 }}>{t.title}</h2>
                            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, marginBottom: 20 }}>{t.content}</p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16 }}>
                                <button onClick={() => handleUpvote(t.id)} className="dash-btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <ThumbsUp size={14} /> {t.upvotes} Upvotes
                                </button>
                                <button onClick={() => toast.success('Replies loaded')} className="dash-btn-outline" style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <MessageCircle size={14} /> {t.repliesCount} Replies
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ══ NEW THREAD MODAL ══ */}
                <AnimatePresence>
                    {showNewThreadModal && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div onClick={() => setShowNewThreadModal(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }} />
                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                                style={{ width: '100%', maxWidth: 540, background: '#0a0f1d', borderRadius: 28, border: '1px solid rgba(255,255,255,0.1)', padding: 32, position: 'relative', zIndex: 1 }}
                            >
                                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: 16 }}>Start New Discussion</h2>
                                <form onSubmit={handleCreateThread} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    <div className="dash-form-group">
                                        <label className="dash-label">Topic Title</label>
                                        <input type="text" className="dash-input" placeholder="What is your question?" value={newThread.title} onChange={e => setNewThread({ ...newThread, title: e.target.value })} />
                                    </div>
                                    <div className="dash-form-group">
                                        <label className="dash-label">Category</label>
                                        <select className="dash-input" value={newThread.category} onChange={e => setNewThread({ ...newThread, category: e.target.value })}>
                                            <option value="React & Next.js">React &amp; Next.js</option>
                                            <option value="DevOps">DevOps &amp; Cloud</option>
                                            <option value="Python & AI">Python &amp; AI</option>
                                            <option value="General Q&A">General Q&amp;A</option>
                                        </select>
                                    </div>
                                    <div className="dash-form-group">
                                        <label className="dash-label">Question Description</label>
                                        <textarea className="dash-input" rows={5} placeholder="Provide details, error logs, or code snippets..." value={newThread.content} onChange={e => setNewThread({ ...newThread, content: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                                        <button type="button" onClick={() => setShowNewThreadModal(false)} className="dash-btn-outline">Cancel</button>
                                        <button type="submit" className="dash-btn-primary">Post Topic</button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </motion.div>
        </DashboardLayout>
    );
}
