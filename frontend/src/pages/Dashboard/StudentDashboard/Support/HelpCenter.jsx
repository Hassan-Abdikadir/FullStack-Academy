import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Search, HelpCircle, ChevronDown, Book, Video, MessageCircle, ExternalLink, Sparkles, Zap, Shield } from 'lucide-react';
import ValidatedInput from '../../../../components/common/ValidatedInput';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    
    useEffect(() => {
        const numTarget = typeof target === 'number' ? target : parseInt(target) || 0;
        if (!inView || numTarget === 0) {
            setVal(numTarget);
            return;
        }
        let start = 0;
        const step = numTarget / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= numTarget) { setVal(numTarget); clearInterval(timer); }
            else setVal(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);
    
    return { val, ref };
}

const faqs = [
    {
        category: 'Getting Started',
        items: [
            { q: 'How do I enroll in a course?', a: 'To enroll, go to the "Courses" page, select the course you want to take, and click the "Enroll Now" button. Follow the checkout process to gain instant access.' },
            { q: 'How do I access my certificates?', a: 'Once you complete 100% of a course, a certificate is automatically generated. You can find and download all your earned certificates in the "My Certificates" tab.' },
        ]
    },
    {
        category: 'Learning & Progress',
        items: [
            { q: 'Can I download videos for offline viewing?', a: 'Currently, videos are available for online streaming only to protect our instructors\' intellectual property. However, many supplementary materials like PDFs can be downloaded.' },
            { q: 'How is my grade calculated?', a: 'Your final grade is an average of all quiz and assignment scores within the course. You need an overall score of 60% or higher to pass.' },
        ]
    },
    {
        category: 'Account & Billing',
        items: [
            { q: 'How do I change my password?', a: 'Navigate to Account > Security Settings. Enter your current password and your new password to update it securely.' },
            { q: 'Where can I find my payment receipts?', a: 'Go to the "Billing" section under the Support tab. You can view all your transactions and download PDF receipts for your personal records.' },
        ]
    }
];

const FAQItem = ({ q, a }) => {
    const [open, setOpen] = useState(false);
    return (
        <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, marginBottom: 12, cursor: 'pointer', transition: 'all 0.3s' }} onClick={() => setOpen(!open)}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(5,99,243,0.2)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: open ? '#fff' : 'rgba(255,255,255,0.8)', letterSpacing: '-0.3px', transition: 'all 0.3s' }}>{q}</h4>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: open ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)', color: open ? '#fff' : 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', boxShadow: open ? '0 0 20px rgba(5,99,243,0.4)' : 'none' }}>
                    <ChevronDown size={16} style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }} />
                </div>
            </div>
            <AnimatePresence>
                {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }} style={{ overflow: 'hidden' }}>
                        <p style={{ margin: 0, marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, fontWeight: 500 }}>
                            {a}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default function HelpCenter() {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const filteredFaqs = faqs.map(cat => ({
        ...cat,
        items: cat.items.filter(i => i.q.toLowerCase().includes(search.toLowerCase()) || i.a.toLowerCase().includes(search.toLowerCase()))
    })).filter(cat => cat.items.length > 0 && (categoryFilter === 'All' || cat.category === categoryFilter));

    return (
        <DashboardLayout title="Help Center">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* Hero / Search */}
                <motion.div initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    style={{ padding: '28px 32px', borderRadius: 32, background: 'linear-gradient(135deg, rgba(5,99,243,0.1) 0%, rgba(139,92,246,0.1) 100%)', border: '1px solid rgba(255,255,255,0.08)', borderTop: '1px solid rgba(255,255,255,0.15)', position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: 32, backdropFilter: 'blur(10px)', boxShadow: '0 32px 80px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.08)', marginBottom: 40 }}>
                    
                    <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 400, height: 400, background: 'radial-gradient(circle, rgba(5,99,243,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

                    <div style={{ display: 'flex', alignItems: 'center', gap: 20, zIndex: 2, position: 'relative' }}>
                        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.4)', position: 'relative' }}>
                            <HelpCircle size={32} />
                            <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ position: 'absolute', inset: -2, border: '2px solid rgba(5,99,243,0.4)', borderRadius: 22 }} />
                        </motion.div>
                        <div>
                            <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 8px', letterSpacing: '-1.5px', textShadow: '0 10px 20px rgba(0,0,0,0.5)' }}>How can we help you?</h1>
                            <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.5)', margin: 0, lineHeight: 1.6, fontWeight: 500 }}>Find answers, explore guides, or reach out to our team of experts.</p>
                        </div>
                    </div>
                    
                    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ position: 'relative', minWidth: 400, zIndex: 2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                        <ValidatedInput type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search for answers, guides..."
                            style={{ width: '100%', padding: '16px 24px 16px 56px', borderRadius: 16, background: 'rgba(8,16,48,0.7)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1rem', outline: 'none', transition: 'all 0.3s', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 2px 15px rgba(255,255,255,0.02)', fontFamily: 'Outfit' }} className="premium-focus" 
                            validationType="name" />
                        <Search size={20} style={{ position: 'absolute', left: 40, top: '50%', transform: 'translateY(-50%)', color: 'rgba(5,99,243,0.5)' }} />
                    </motion.div>
                </motion.div>

                {/* Quick Resources */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 50 }}>
                    {[
                        { icon: <Book size={24}/>, title: 'Knowledge Base', desc: 'Read the comprehensive platform documentation', color: '#0563f3' },
                        { icon: <Video size={24}/>, title: 'Video Tutorials', desc: 'Step-by-step visual guides for all platform features', color: '#10b981' },
                        { icon: <MessageCircle size={24}/>, title: 'Community Forum', desc: 'Connect with peers and instructors for help', color: '#8b5cf6' },
                    ].map((item, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                            whileHover={{ y: -8, scale: 1.02, boxShadow: `0 20px 40px ${item.color}20`, borderColor: item.color + '44' }}
                            className="dashboard-card-premium" style={{ display: 'flex', alignItems: 'center', gap: 20, cursor: 'pointer', padding: 28, transition: 'all 0.3s' }}>
                            <div style={{ width: 56, height: 56, borderRadius: 18, background: item.color + '15', color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 10px 25px ${item.color}20`, border: `1px solid ${item.color}30` }}>
                                {item.icon}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>{item.title}</h3>
                                <p style={{ margin: 0, fontSize: '0.88rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5, fontWeight: 500 }}>{item.desc}</p>
                            </div>
                            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', flexShrink: 0 }}>
                                <ExternalLink size={14} />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* FAQs */}
                <div style={{ marginBottom: 60 }}>
                    <div className="dash-section-header" style={{ marginBottom: 32 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Sparkles size={20} />
                            </div>
                            <h2 className="dash-section-title" style={{ fontSize: '1.6rem', fontWeight: 900 }}>Popular Questions</h2>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
                        {['All', ...faqs.map(f => f.category)].map(cat => (
                            <motion.button key={cat} whileHover={{ y: -2 }} onClick={() => setCategoryFilter(cat)}
                                style={{ padding: '10px 20px', borderRadius: 12, border: '1px solid', borderColor: categoryFilter === cat ? 'rgba(5,99,243,0.3)' : 'rgba(255,255,255,0.06)', background: categoryFilter === cat ? 'rgba(5,99,243,0.15)' : 'rgba(255,255,255,0.02)', color: categoryFilter === cat ? '#fff' : 'rgba(255,255,255,0.4)', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                                {cat}
                            </motion.button>
                        ))}
                    </div>

                    {filteredFaqs.length === 0 ? (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                            className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '100px 20px', background: 'rgba(255,255,255,0.01)', border: '2px dashed rgba(255,255,255,0.05)' }}>
                            <div style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                <Search size={40} />
                            </div>
                            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 12px' }}>No matches found</h3>
                            <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', maxWidth: 450, margin: '0 0 32px', lineHeight: 1.6 }}>We couldn't find any articles matching your search. Please try different keywords or browse categories.</p>
                            <button className="dash-btn-outline" style={{ padding: '14px 32px', borderRadius: 12 }} onClick={() => setSearch('')}>Clear All Filters</button>
                        </motion.div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 30, alignItems: 'start' }}>
                            {filteredFaqs.map((cat, i) => (
                                <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.1 }}
                                    className="dashboard-card-premium" style={{ padding: '40px 32px', background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 28 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
                                        <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#0563f3', textTransform: 'uppercase', letterSpacing: '2px', background: 'rgba(5,99,243,0.1)', padding: '6px 14px', borderRadius: 10 }}>{cat.category}</div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                        {cat.items.map((item, idx) => <FAQItem key={idx} q={item.q} a={item.a} />)}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Contact Banner */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                    style={{ padding: '48px 50px', borderRadius: 32, background: 'linear-gradient(135deg, rgba(5,99,243,0.12) 0%, rgba(139,92,246,0.10) 100%)', border: '1px solid rgba(5,99,243,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 30, position: 'relative', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)' }}>
                    <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <h3 style={{ margin: '0 0 10px', fontSize: '1.8rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.8px' }}>Not finding what you need?</h3>
                        <p style={{ margin: 0, fontSize: '1.05rem', color: 'rgba(255,255,255,0.4)', maxWidth: 500, lineHeight: 1.6, fontWeight: 500 }}>Our expert advisors are ready to help you with any part of your journey.</p>
                    </div>
                    <a href="/dashboard/student/contact" style={{ position: 'relative', zIndex: 1 }}>
                        <motion.button whileHover={{ scale: 1.05, boxShadow: '0 15px 35px rgba(5,99,243,0.4)' }} whileTap={{ scale: 0.95 }}
                            className="dash-btn-primary" style={{ padding: '18px 40px', borderRadius: 16, fontSize: '1.1rem', fontWeight: 800, background: 'linear-gradient(135deg, #0563f3, #7c3aed)', boxShadow: '0 10px 30px rgba(5,99,243,0.3)' }}>
                            <MessageCircle size={22} style={{ marginRight: 10 }} /> Talk to an Expert
                        </motion.button>
                    </a>
                </motion.div>

            </motion.div>
        </DashboardLayout>
    );
}
