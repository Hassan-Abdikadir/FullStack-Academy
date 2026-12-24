import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Users, Briefcase, LifeBuoy, MessageCircle,
    Shield, FileText, Cookie, Globe, Star, Award,
    Zap, Heart, TrendingUp, Mail, Phone, MapPin,
    ChevronRight, ExternalLink, CheckCircle, Building2,
    BookOpen, Coffee, Cpu, Lock, Eye, Bell,
    GraduationCap, ArrowRight, Sparkles, Target
} from 'lucide-react';
import './CompanyModal.css';

/* ── Content definitions ──────────────────────────────────────── */
const CONTENT = {
    'About Us': {
        icon: <Building2 size={28} />,
        gradient: 'linear-gradient(135deg, #0563f3 0%, #7c3aed 100%)',
        glowColor: 'rgba(5,99,243,0.3)',
        tagline: 'Shaping the Future of Tech Education',
        hero: 'We are FullStack Academy — a next-generation digital learning platform born in Hargeisa, Somaliland, built for the world.',
        sections: [
            {
                icon: <Target size={18} />,
                title: 'Our Mission',
                content: 'To democratize world-class tech education and empower every learner — regardless of background or geography — to master programming, cybersecurity, AI, and cloud computing through structured, hands-on, industry-led courses.'
            },
            {
                icon: <Eye size={18} />,
                title: 'Our Vision',
                content: 'A world where every aspiring developer has access to premium education tools, AI-powered mentorship, and a thriving global community of builders and creators.'
            },
            {
                icon: <Sparkles size={18} />,
                title: 'What Makes Us Different',
                content: 'Real-world projects, AI-powered tutoring via Lexi, verified certificates, expert instructors, and a community of 15,000+ passionate learners across 50+ countries.'
            },
        ],
        stats: [
            { value: '2021', label: 'Founded' },
            { value: '50+', label: 'Countries' },
            { value: '15K+', label: 'Students' },
            { value: '4.9★', label: 'Rating' },
        ],
        team: [
            { name: 'Ahmed Hassan', role: 'CEO & Founder', emoji: '👨‍💻' },
            { name: 'Faadumo Ali', role: 'Head of Curriculum', emoji: '👩‍🏫' },
            { name: 'Mohamed Jama', role: 'CTO', emoji: '👨‍💼' },
            { name: 'Lexi AI', role: 'AI Learning Assistant', emoji: '🤖' },
        ],
    },

    'Careers': {
        icon: <Briefcase size={28} />,
        gradient: 'linear-gradient(135deg, #f43f5e 0%, #ec4899 100%)',
        glowColor: 'rgba(244,63,94,0.3)',
        tagline: 'Build the Future with Us',
        hero: 'Join a passionate team reimagining what education looks like in 2026 and beyond. We are hiring builders, thinkers, and dreamers.',
        sections: [
            {
                icon: <Zap size={18} />,
                title: 'Why Join FullStack Academy?',
                content: 'Competitive salary, remote-first culture, continuous learning budget, stock options, and the chance to impact thousands of lives through education technology.'
            },
            {
                icon: <Heart size={18} />,
                title: 'Our Culture',
                content: 'We move fast, embrace failure as a learning tool, celebrate wins together, and maintain a healthy work-life balance. Your mental health and growth are our priorities.'
            },
        ],
        openRoles: [
            { title: 'Senior React Developer', type: 'Full-time · Remote', tag: 'Hot 🔥' },
            { title: 'Curriculum Designer', type: 'Full-time · Hybrid', tag: 'New ✨' },
            { title: 'AI/ML Engineer', type: 'Full-time · Remote', tag: 'Hot 🔥' },
            { title: 'UX/UI Designer', type: 'Contract · Remote', tag: 'Open' },
            { title: 'DevOps Engineer', type: 'Full-time · Remote', tag: 'New ✨' },
            { title: 'Content Creator', type: 'Part-time · Remote', tag: 'Open' },
        ],
        cta: { text: 'Send Your CV', href: 'mailto:careers@fullstackacademy.io' },
    },

    'Help Center': {
        icon: <LifeBuoy size={28} />,
        gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        glowColor: 'rgba(16,185,129,0.3)',
        tagline: 'We\'re Here to Help You',
        hero: 'Find answers fast, contact our team, or browse our comprehensive knowledge base — we\'ve got you covered 24/7.',
        faqs: [
            { q: 'How do I reset my password?', a: 'Go to Login page → click "Forgot Password" → enter your email → check inbox for the OTP reset link.' },
            { q: 'Can I download course videos?', a: 'Yes! Premium members can download videos for offline viewing on mobile devices via our app.' },
            { q: 'How long do I have access to a course?', a: 'Lifetime access for all purchased courses. Your progress is always saved.' },
            { q: 'Is there a free trial?', a: 'Yes, every course has a free preview. You can also start with our Free plan and upgrade anytime.' },
            { q: 'How do certificates work?', a: 'Complete all lessons and pass the final quiz (80%+) to earn a verified, shareable certificate.' },
            { q: 'Can I get a refund?', a: 'We offer a 30-day money-back guarantee, no questions asked.' },
        ],
        contacts: [
            { icon: <Mail size={16} />, label: 'Email', value: 'support@fullstackacademy.io' },
            { icon: <MessageCircle size={16} />, label: 'Live Chat', value: 'Available 9am–6pm EAT' },
            { icon: <Phone size={16} />, label: 'Phone', value: '+252 63 000 0000' },
        ],
    },

    'Community': {
        icon: <MessageCircle size={28} />,
        gradient: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
        glowColor: 'rgba(245,158,11,0.3)',
        tagline: 'Learn Together, Grow Together',
        hero: 'Join 15,000+ learners in the most active tech education community in East Africa and beyond.',
        platforms: [
            { icon: '💬', name: 'Discord Server', members: '8,200+', desc: 'Real-time chat, study groups, project showcases, and daily challenges.', color: '#818cf8' },
            { icon: '📘', name: 'Facebook Group', members: '4,100+', desc: 'Tips, tutorials, success stories, and job opportunities posted daily.', color: '#60a5fa' },
            { icon: '🐦', name: 'Twitter/X Community', members: '2,900+', desc: 'Follow along for tech news, course updates, and coding challenges.', color: '#38bdf8' },
            { icon: '▶️', name: 'YouTube Channel', members: '1,500+', desc: 'Free tutorials, livestreams, and course previews every week.', color: '#f43f5e' },
        ],
        events: [
            { name: 'Weekly Code Challenge', when: 'Every Monday', prize: '🏆 Certificate' },
            { name: 'Monthly Hackathon', when: '1st Saturday', prize: '💰 $500 Prize' },
            { name: 'Mentor Office Hours', when: 'Wed & Fri 5pm', prize: '🎓 Free Session' },
        ],
    },

    'Privacy Policy': {
        icon: <Shield size={28} />,
        gradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
        glowColor: 'rgba(6,182,212,0.3)',
        tagline: 'Your Privacy is Sacred to Us',
        hero: 'We take your privacy seriously. Here\'s a clear, plain-English summary of how we collect, use, and protect your data.',
        lastUpdated: 'January 1, 2026',
        sections: [
            { icon: <Eye size={18} />, title: 'What We Collect', content: 'Name, email address, payment info (encrypted), course progress, quiz results, and optional profile information. We never collect sensitive personal data without your explicit consent.' },
            { icon: <Lock size={18} />, title: 'How We Use It', content: 'To personalize your learning experience, process payments, send course updates, and improve our AI tutor Lexi. We never sell your data to third parties.' },
            { icon: <Shield size={18} />, title: 'How We Protect It', content: 'AES-256 encryption at rest, TLS 1.3 in transit, SOC 2 compliant infrastructure, regular third-party security audits, and GDPR-compliant data handling.' },
            { icon: <Bell size={18} />, title: 'Your Rights', content: 'You have the right to access, correct, export, or delete your data at any time. Email privacy@fullstackacademy.io to exercise any of these rights.' },
            { icon: <Globe size={18} />, title: 'Cookies', content: 'We use essential cookies for authentication, performance cookies for analytics, and optional marketing cookies (which you can opt out of at any time).' },
        ],
        contact: 'privacy@fullstackacademy.io',
    },

    'Terms of Use': {
        icon: <FileText size={28} />,
        gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
        glowColor: 'rgba(139,92,246,0.3)',
        tagline: 'Simple, Fair, Transparent Terms',
        hero: 'By using FullStack Academy, you agree to these terms. We\'ve written them in plain English so they\'re actually readable.',
        lastUpdated: 'January 1, 2026',
        sections: [
            { icon: <CheckCircle size={18} />, title: 'Account Rules', content: 'You must be 13+ to use our platform. Keep your credentials secure — you\'re responsible for all activity on your account. One account per person; sharing accounts is not permitted.' },
            { icon: <BookOpen size={18} />, title: 'Course Access', content: 'Purchasing a course grants you a personal, non-transferable, lifetime license to access the course content. You may not redistribute, resell, or publicly stream course materials.' },
            { icon: <Award size={18} />, title: 'Certificates', content: 'Certificates are earned by completing all lessons and passing the assessment. Fraudulent completion attempts result in permanent account suspension.' },
            { icon: <Heart size={18} />, title: 'Community Standards', content: 'We maintain a respectful, inclusive community. Harassment, hate speech, spam, or any form of abuse results in immediate removal from the platform.' },
            { icon: <Shield size={18} />, title: 'Intellectual Property', content: 'All course content, videos, code, and materials are owned by FullStack Academy or our instructors. You may use code examples for personal and commercial projects.' },
            { icon: <TrendingUp size={18} />, title: 'Refund Policy', content: '30-day money-back guarantee, no questions asked. Refunds are processed within 5–10 business days to your original payment method.' },
        ],
        contact: 'legal@fullstackacademy.io',
    },

    'Cookie Policy': {
        icon: <Cookie size={28} />,
        gradient: 'linear-gradient(135deg, #f97316 0%, #ef4444 100%)',
        glowColor: 'rgba(249,115,22,0.3)',
        tagline: 'Clear Cookie Choices, Always',
        hero: 'We use cookies to make FullStack Academy work better for you. Here\'s exactly what we use and why — with full control in your hands.',
        lastUpdated: 'January 1, 2026',
        cookieTypes: [
            {
                name: 'Essential Cookies',
                required: true,
                icon: '🔒',
                color: '#10b981',
                desc: 'Required for the platform to function. Includes authentication tokens, session management, and security features. Cannot be disabled.',
                examples: ['auth_token', 'session_id', 'csrf_protection']
            },
            {
                name: 'Performance Cookies',
                required: false,
                icon: '📊',
                color: '#60a5fa',
                desc: 'Help us understand how you use the platform so we can improve it. All data is anonymized and aggregated.',
                examples: ['page_views', 'load_times', 'error_logs']
            },
            {
                name: 'Functional Cookies',
                required: false,
                icon: '⚙️',
                color: '#a78bfa',
                desc: 'Remember your preferences like language, theme (dark/light), and notification settings across sessions.',
                examples: ['theme_pref', 'lang_setting', 'notifications']
            },
            {
                name: 'Marketing Cookies',
                required: false,
                icon: '📣',
                color: '#f59e0b',
                desc: 'Used to show you relevant course recommendations and educational content. You can opt out at any time.',
                examples: ['ad_preferences', 'referral_source', 'campaign_id']
            },
        ],
        contact: 'privacy@fullstackacademy.io',
    },
};

/* ── Subcomponents ────────────────────────────────────────────── */
const ModalContent = ({ type }) => {
    const data = CONTENT[type];
    if (!data) return null;

    if (type === 'About Us') return <AboutContent data={data} />;
    if (type === 'Careers') return <CareersContent data={data} />;
    if (type === 'Help Center') return <HelpContent data={data} />;
    if (type === 'Community') return <CommunityContent data={data} />;
    if (type === 'Privacy Policy') return <PolicyContent data={data} type="privacy" />;
    if (type === 'Terms of Use') return <PolicyContent data={data} type="terms" />;
    if (type === 'Cookie Policy') return <CookieContent data={data} />;
    return null;
};

const AboutContent = ({ data }) => (
    <div className="cm-body">
        <div className="cm-stats-row">
            {data.stats.map(s => (
                <div key={s.label} className="cm-stat">
                    <span className="cm-stat-val">{s.value}</span>
                    <span className="cm-stat-lbl">{s.label}</span>
                </div>
            ))}
        </div>
        <div className="cm-sections">
            {data.sections.map(sec => (
                <div key={sec.title} className="cm-section-card">
                    <div className="cm-section-icon">{sec.icon}</div>
                    <div>
                        <h4 className="cm-section-title">{sec.title}</h4>
                        <p className="cm-section-text">{sec.content}</p>
                    </div>
                </div>
            ))}
        </div>
        <div className="cm-team-title">Our Core Team</div>
        <div className="cm-team-grid">
            {data.team.map(m => (
                <div key={m.name} className="cm-team-card">
                    <div className="cm-team-emoji">{m.emoji}</div>
                    <div className="cm-team-name">{m.name}</div>
                    <div className="cm-team-role">{m.role}</div>
                </div>
            ))}
        </div>
        <div className="cm-location-bar">
            <MapPin size={14} />
            <span>Headquartered in Hargeisa, Somaliland · Serving learners globally</span>
        </div>
    </div>
);

const CareersContent = ({ data }) => (
    <div className="cm-body">
        <div className="cm-sections">
            {data.sections.map(sec => (
                <div key={sec.title} className="cm-section-card">
                    <div className="cm-section-icon">{sec.icon}</div>
                    <div>
                        <h4 className="cm-section-title">{sec.title}</h4>
                        <p className="cm-section-text">{sec.content}</p>
                    </div>
                </div>
            ))}
        </div>
        <div className="cm-team-title">Open Positions</div>
        <div className="cm-roles-list">
            {data.openRoles.map(role => (
                <div key={role.title} className="cm-role-card">
                    <div className="cm-role-info">
                        <div className="cm-role-title">{role.title}</div>
                        <div className="cm-role-type">{role.type}</div>
                    </div>
                    <div className="cm-role-right">
                        <span className="cm-role-tag">{role.tag}</span>
                        <ArrowRight size={14} className="cm-role-arrow" />
                    </div>
                </div>
            ))}
        </div>
        <a href={data.cta.href} className="cm-cta-btn">
            <Mail size={16} /> {data.cta.text}
            <ExternalLink size={13} />
        </a>
    </div>
);

const HelpContent = ({ data }) => (
    <div className="cm-body">
        <div className="cm-contacts-row">
            {data.contacts.map(c => (
                <div key={c.label} className="cm-contact-card">
                    <div className="cm-contact-icon">{c.icon}</div>
                    <div className="cm-contact-label">{c.label}</div>
                    <div className="cm-contact-value">{c.value}</div>
                </div>
            ))}
        </div>
        <div className="cm-team-title">Frequently Asked Questions</div>
        <div className="cm-faqs">
            {data.faqs.map((faq, i) => (
                <FAQItem key={i} faq={faq} />
            ))}
        </div>
    </div>
);

const FAQItem = ({ faq }) => {
    const [open, setOpen] = React.useState(false);
    return (
        <div className={`cm-faq-item ${open ? 'open' : ''}`} onClick={() => setOpen(!open)}>
            <div className="cm-faq-q">
                <span>{faq.q}</span>
                <ChevronRight size={14} className="cm-faq-chevron" />
            </div>
            <AnimatePresence>
                {open && (
                    <motion.div
                        className="cm-faq-a"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        <p>{faq.a}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const CommunityContent = ({ data }) => (
    <div className="cm-body">
        <div className="cm-platforms-grid">
            {data.platforms.map(p => (
                <div key={p.name} className="cm-platform-card" style={{ '--pc': p.color }}>
                    <div className="cm-platform-emoji">{p.icon}</div>
                    <div className="cm-platform-name">{p.name}</div>
                    <div className="cm-platform-members">{p.members} members</div>
                    <div className="cm-platform-desc">{p.desc}</div>
                    <div className="cm-platform-join">Join <ArrowRight size={12} /></div>
                </div>
            ))}
        </div>
        <div className="cm-team-title">Upcoming Events</div>
        <div className="cm-events-list">
            {data.events.map(ev => (
                <div key={ev.name} className="cm-event-card">
                    <div className="cm-event-info">
                        <div className="cm-event-name">{ev.name}</div>
                        <div className="cm-event-when">{ev.when}</div>
                    </div>
                    <div className="cm-event-prize">{ev.prize}</div>
                </div>
            ))}
        </div>
    </div>
);

const PolicyContent = ({ data }) => (
    <div className="cm-body">
        <div className="cm-last-updated">Last Updated: {data.lastUpdated}</div>
        <div className="cm-sections">
            {data.sections.map(sec => (
                <div key={sec.title} className="cm-section-card">
                    <div className="cm-section-icon">{sec.icon}</div>
                    <div>
                        <h4 className="cm-section-title">{sec.title}</h4>
                        <p className="cm-section-text">{sec.content}</p>
                    </div>
                </div>
            ))}
        </div>
        <div className="cm-contact-bar">
            <Mail size={14} />
            <span>Questions? Contact us at </span>
            <a href={`mailto:${data.contact}`} className="cm-contact-link">{data.contact}</a>
        </div>
    </div>
);

const CookieContent = ({ data }) => (
    <div className="cm-body">
        <div className="cm-last-updated">Last Updated: {data.lastUpdated}</div>
        <div className="cm-cookie-grid">
            {data.cookieTypes.map(ct => (
                <div key={ct.name} className="cm-cookie-card" style={{ '--ck': ct.color }}>
                    <div className="cm-cookie-header">
                        <div className="cm-cookie-icon-emoji">{ct.icon}</div>
                        <div className="cm-cookie-title-row">
                            <span className="cm-cookie-name">{ct.name}</span>
                            <span className={`cm-cookie-badge ${ct.required ? 'required' : 'optional'}`}>
                                {ct.required ? '🔒 Required' : '✓ Optional'}
                            </span>
                        </div>
                    </div>
                    <p className="cm-cookie-desc">{ct.desc}</p>
                    <div className="cm-cookie-examples">
                        {ct.examples.map(ex => (
                            <code key={ex} className="cm-cookie-code">{ex}</code>
                        ))}
                    </div>
                </div>
            ))}
        </div>
        <div className="cm-contact-bar">
            <Mail size={14} />
            <span>Cookie questions? </span>
            <a href={`mailto:${data.contact}`} className="cm-contact-link">{data.contact}</a>
        </div>
    </div>
);

/* ── Main Modal Component ────────────────────────────────────── */
const CompanyModal = ({ type, onClose }) => {
    const data = CONTENT[type];
    const overlayRef = useRef(null);

    // Close on Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    // Lock body scroll
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    if (!data) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="cm-overlay"
                ref={overlayRef}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
            >
                {/* Backdrop particles */}
                <div className="cm-backdrop-particles">
                    {[...Array(12)].map((_, i) => (
                        <div key={i} className="cm-bp" style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${i * 0.3}s`,
                            animationDuration: `${3 + i * 0.5}s`,
                        }} />
                    ))}
                </div>

                <motion.div
                    className="cm-panel"
                    initial={{ opacity: 0, y: 60, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 40, scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                >
                    {/* Glow */}
                    <div className="cm-glow" style={{ background: data.glowColor }} />
                    <div className="cm-top-beam" style={{ background: data.gradient }} />

                    {/* Header */}
                    <div className="cm-header">
                        <div className="cm-header-left">
                            <div className="cm-icon-ring" style={{ background: data.gradient }}>
                                {data.icon}
                            </div>
                            <div className="cm-header-text">
                                <h2 className="cm-title">{type}</h2>
                                <p className="cm-tagline">{data.tagline}</p>
                            </div>
                        </div>
                        <motion.button
                            className="cm-close"
                            onClick={onClose}
                            whileHover={{ scale: 1.1, rotate: 90 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <X size={18} />
                        </motion.button>
                    </div>

                    {/* Hero */}
                    <div className="cm-hero-bar">
                        <div className="cm-hero-line" style={{ background: data.gradient }} />
                        <p className="cm-hero-text">{data.hero}</p>
                    </div>

                    {/* Scrollable Content */}
                    <div className="cm-scroll">
                        <ModalContent type={type} />
                    </div>

                    {/* Footer */}
                    <div className="cm-footer-bar">
                        <span>© 2026 FullStack Academy · Hargeisa, Somaliland</span>
                        <button className="cm-footer-close" onClick={onClose}>
                            Close <X size={12} />
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default CompanyModal;
