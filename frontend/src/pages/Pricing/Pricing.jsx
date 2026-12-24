import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import {
    Check, Minus, ChevronDown, ChevronUp,
    PlayCircle, Award, TrendingUp, Code, Zap,
    DollarSign, ShieldCheck, Users, Briefcase,
    ArrowRight, Star, Sparkles, Crown, Globe,
    Rocket, BookOpen, BarChart, Lock, Gift
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { PremiumParticles } from '../../components/common/PremiumParticles';
/* Pricing Hero CSS Animation */
const PricingHeroBG = () => (
    <div className="pricing-hero-anim-bg">
        <PremiumParticles particleCount={80} colors={["#22c55e", "#f59e0b", "#3b82f6"]} />
        <div className="pricing-hex pricing-hex-1" />
        <div className="pricing-hex pricing-hex-2" />
        <div className="pricing-hex pricing-hex-3" />
        <div className="pricing-coin pricing-coin-1"><span>$</span></div>
        <div className="pricing-coin pricing-coin-2"><span>✦</span></div>
        <div className="pricing-coin pricing-coin-3"><span>★</span></div>
        <div className="pricing-orbit pricing-orbit-1" />
        <div className="pricing-orbit pricing-orbit-2" />
        <div className="pricing-dots-grid" />
        <div className="pricing-orb pricing-orb-green" />
        <div className="pricing-orb pricing-orb-blue" />
        <div className="pricing-orb pricing-orb-gold" />
    </div>
);
import gsap from 'gsap';
import './Pricing.css';

/* ── Animated Counter ──────────────────────────────── */
const AnimatedCounter = ({ end, suffix = '', duration = 2000 }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const numEnd = parseInt(String(end).replace(/\D/g, ''), 10);
    useEffect(() => {
        if (!inView) return;
        let startTime = null;
        const step = (ts) => {
            if (!startTime) startTime = ts;
            const prog = Math.min((ts - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - prog, 3);
            setCount(Math.floor(eased * numEnd));
            if (prog < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [inView, numEnd, duration]);
    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

/* ── Plan Data ────────────────────────────────────── */
const plans = [
    {
        id: 'free',
        name: 'Free Learner',
        icon: <Gift size={22} />,
        color: '#22c55e',
        monthlyPrice: 0,
        yearlyPrice: 0,
        desc: 'Perfect for beginners exploring the platform.',
        cta: 'Start for Free',
        ctaLink: '/signup',
        popular: false,
        features: [
            { text: 'Access to selected free courses', included: true },
            { text: 'Basic learning dashboard', included: true },
            { text: 'Community discussions', included: true },
            { text: 'Limited quizzes (5/month)', included: true },
            { text: 'Progress tracking', included: true },
            { text: 'Unlimited course access', included: false },
            { text: 'Course certificates', included: false },
            { text: 'Priority support', included: false },
        ]
    },
    {
        id: 'pro',
        name: 'Pro Learner',
        icon: <Crown size={22} />,
        color: '#3b82f6',
        monthlyPrice: 19,
        yearlyPrice: 180,
        desc: 'Full access to all programming courses and learning features.',
        cta: 'Upgrade to Pro',
        ctaLink: '/signup?plan=pro',
        popular: true,
        features: [
            { text: 'Unlimited access to all courses', included: true },
            { text: 'Interactive quizzes & assignments', included: true },
            { text: 'Hands-on coding projects', included: true },
            { text: 'Course completion certificates', included: true },
            { text: 'Advanced analytics dashboard', included: true },
            { text: 'Priority support (48h response)', included: true },
            { text: 'Offline access (mobile)', included: true },
            { text: 'Create & publish courses', included: false },
        ]
    },
    {
        id: 'instructor',
        name: 'Instructor',
        icon: <Rocket size={22} />,
        color: '#8b5cf6',
        monthlyPrice: 29,
        yearlyPrice: 278,
        desc: 'For experts who want to create and publish professional courses.',
        cta: 'Become an Instructor',
        ctaLink: '/signup?role=instructor',
        popular: false,
        features: [
            { text: 'All Pro Learner features', included: true },
            { text: 'Create unlimited courses', included: true },
            { text: 'Upload lessons and videos', included: true },
            { text: 'Track student enrollments', included: true },
            { text: 'Instructor analytics & earnings', included: true },
            { text: 'Revenue share from enrollments', included: true },
            { text: 'Live sessions (Zoom integration)', included: true },
            { text: 'Dedicated instructor support', included: true },
        ]
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        icon: <Globe size={22} />,
        color: '#f97316',
        monthlyPrice: null,
        yearlyPrice: null,
        desc: 'For organizations and schools training large teams.',
        cta: 'Contact Sales',
        ctaLink: '/contact',
        popular: false,
        features: [
            { text: 'Everything in Instructor plan', included: true },
            { text: 'Unlimited team members', included: true },
            { text: 'Organization dashboard', included: true },
            { text: 'Custom branding & white-label', included: true },
            { text: 'Advanced team analytics', included: true },
            { text: 'Dedicated account manager', included: true },
            { text: 'Custom training programs', included: true },
            { text: 'SLA & enterprise support', included: true },
        ]
    },
];

const faqs = [
    { q: 'Do I need a subscription to access courses?', a: 'No, you can explore the platform as a Free Learner and access a limited selection of free introductory courses. To unlock all premium content, you\'ll need the Pro Learner plan.' },
    { q: 'Can I cancel my subscription anytime?', a: 'Yes, our subscriptions are month-to-month or yearly. You can cancel at any time from your Account Settings, and you will retain access until the end of your billing period.' },
    { q: 'Do students receive certificates?', a: 'Yes! Students on the Pro Learner plan receive verified digital certificates upon the successful completion of courses, which can be shared on LinkedIn or downloaded as PDF.' },
    { q: 'How do instructors earn money?', a: 'Instructors earn revenue based on the enrollments and engagement their courses generate. Detailed analytics and payout information are provided in the Instructor Dashboard with monthly payouts.' },
    { q: 'Is there a free trial for Pro?', a: 'We offer a 7-day free trial for the Pro Learner plan — no credit card required. You can explore all pro features during this period and decide before you commit.' },
    { q: 'What payment methods do you support?', a: 'We accept all major credit/debit cards (Visa, Mastercard, Amex), PayPal, and Stripe. All payments are encrypted and secure. Enterprise invoicing is also available.' },
];

const Pricing = ({ user, onLogout }) => {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [isYearly, setIsYearly] = useState(false);
    const [openFaq, setOpenFaq] = useState(null);
    const [hoveredPlan, setHoveredPlan] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        const handleScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // GSAP Animation when toggling Monthly/Yearly
    useEffect(() => {
        gsap.fromTo('.pricing-card', 
            { scale: 0.95, opacity: 0, y: 15 }, 
            { scale: 1, opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(1.5)', clearProps: 'all' }
        );
    }, [isYearly]);

    const toggleFaq = (i) => setOpenFaq(openFaq === i ? null : i);

    const getPrice = (plan) => {
        if (plan.monthlyPrice === null) return 'Custom';
        if (plan.monthlyPrice === 0) return '$0';
        return isYearly ? `$${plan.yearlyPrice}` : `$${plan.monthlyPrice}`;
    };
    const getPriceSuffix = (plan) => {
        if (plan.monthlyPrice === null || plan.monthlyPrice === 0) return '';
        return isYearly ? ' / year' : ' / month';
    };

    return (
        <div className="pricing-page">
            {/* Scroll Progress */}
            <div className="prem-scroll-progress">
                <div className="prem-scroll-bar" style={{ width: `${scrollProgress}%` }} />
            </div>

            <Navbar user={user} onLogout={onLogout} />

            <div className="pricing-wrapper">
                {/* Background & 3D Gem */}
                <div className="pricing-bg-elements">
                    <PricingHeroBG />
                    <div className="glow glow-1" />
                    <div className="glow glow-2" />
                    <div className="pricing-grid-bg" />
                </div>

                {/* ── HERO ─────────────────────────────────────────────── */}
                <section className="pricing-hero">
                    <motion.div
                        className="pricing-hero-inner"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="hero-badge-global">
                            <span className="hero-badge-dot" />
                            <span>Flexible Plans for Every Learner · 2026</span>
                        </div>
                        <h1 className="pricing-hero-title">
                            The Perfect Plan for{' '}
                            <span className="pricing-hero-gradient">
                                <Typewriter
                                    words={['Free Learners', 'Pro Developers', 'Instructors', 'Enterprise Teams']}
                                    typingSpeed={80}
                                    deletingSpeed={50}
                                    pauseDelay={2200}
                                />
                            </span>
                        </h1>
                        <p className="pricing-hero-desc">
                            Unlock high-quality programming courses, interactive lessons, quizzes, projects, and professional certificates. Select the plan that best fits your learning or teaching goals.
                        </p>

                        {/* Social Proof */}
                        <div className="pricing-social-proof">
                            <div className="proof-avatars">
                                {['M', 'H', 'F', 'A', 'S'].map((l, i) => (
                                    <div key={i} className="proof-avatar" style={{ zIndex: 5 - i }}>
                                        {l}
                                    </div>
                                ))}
                            </div>
                            <div className="proof-text">
                                <span className="proof-stars">★★★★★</span>
                                <span>Join <strong>10,000+</strong> learners already on the platform</span>
                            </div>
                        </div>
                    </motion.div>
                </section>

                {/* ── BILLING TOGGLE ─────────────────────────────────── */}
                <section className="billing-toggle-section">
                    <div className="billing-toggle-container">
                        <span className={`toggle-label ${!isYearly ? 'active' : ''}`}>Monthly</span>
                        <div
                            className={`toggle-switch ${isYearly ? 'yearly' : 'monthly'}`}
                            onClick={() => setIsYearly(!isYearly)}
                        >
                            <div className="toggle-thumb" />
                        </div>
                        <span className={`toggle-label ${isYearly ? 'active' : ''}`}>
                            Yearly
                            <span className="toggle-savings-badge">Save 20%</span>
                        </span>
                    </div>
                </section>

                {/* ── PRICING CARDS ──────────────────────────────────── */}
                <motion.section
                    className="pricing-cards-container"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, staggerChildren: 0.1 }}
                >
                    {plans.map((plan, idx) => {
                        const isCurrentPlan = user && (user.plan === plan.id || user.role === plan.id || (user.role === 'student' && plan.id === 'free' && !user.plan) || (user.role === 'student' && user.isPro && plan.id === 'pro'));
                        
                        return (
                        <motion.div
                            key={plan.id}
                            className={`pricing-card ${plan.popular ? 'highlighted' : ''} ${plan.id === 'enterprise' ? 'enterprise-card' : ''} ${isCurrentPlan ? 'current-plan-card' : ''}`}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: idx * 0.1 }}
                            onMouseEnter={() => setHoveredPlan(plan.id)}
                            onMouseLeave={() => setHoveredPlan(null)}
                            whileHover={{ y: -12, scale: 1.02, boxShadow: plan.popular ? '0 30px 60px rgba(59, 130, 246, 0.4)' : '0 20px 40px rgba(0,0,0,0.4)' }}
                            style={isCurrentPlan ? { borderColor: plan.color, boxShadow: `0 0 20px ${plan.color}20`, transformStyle: 'preserve-3d' } : { transformStyle: 'preserve-3d' }}
                        >
                            {isCurrentPlan ? (
                                <div className="current-plan-badge" style={{ background: plan.color, color: '#fff' }}>
                                    Your Current Plan
                                </div>
                            ) : plan.popular && (
                                <div className="popular-badge">
                                    <Sparkles size={12} /> Most Popular
                                </div>
                            )}

                            {/* Card Top */}
                            <div className="plan-header">
                                <div className="plan-icon-wrap" style={{ background: `${plan.color}18`, border: `1px solid ${plan.color}30`, color: plan.color }}>
                                    {plan.icon}
                                </div>
                                <div>
                                    <h3 className="plan-name">{plan.name}</h3>
                                    <p className="plan-description">{plan.desc}</p>
                                </div>
                            </div>

                            {/* Price */}
                            <div className="plan-price-block">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={isYearly ? 'yearly' : 'monthly'}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        transition={{ duration: 0.2 }}
                                        className="plan-price"
                                        style={plan.monthlyPrice === null ? { background: `linear-gradient(135deg, ${plan.color}, #8b5cf6)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' } : {}}
                                    >
                                        {getPrice(plan)}
                                        <span className="plan-price-suffix">{getPriceSuffix(plan)}</span>
                                    </motion.div>
                                </AnimatePresence>
                                {isYearly && plan.monthlyPrice && plan.monthlyPrice > 0 && (
                                    <div className="yearly-savings-text">You save ${plan.monthlyPrice * 12 - plan.yearlyPrice} annually!</div>
                                )}
                            </div>

                            <div className="plan-divider" />

                            {/* Features */}
                            <ul className="plan-features">
                                {plan.features.map((feat, fi) => (
                                    <li key={fi} className={feat.included ? 'included' : 'excluded'}>
                                        {feat.included
                                            ? <Check size={16} className="feat-check" />
                                            : <Minus size={16} className="feat-minus" />
                                        }
                                        {feat.text}
                                    </li>
                                ))}
                            </ul>

                            {/* CTA */}
                            {isCurrentPlan ? (
                                <div
                                    className="plan-cta-btn secondary"
                                    style={{ borderColor: `${plan.color}40`, color: plan.color, cursor: 'default', opacity: 0.8 }}
                                >
                                    Current Active Plan <Check size={16} />
                                </div>
                            ) : (
                                <Link
                                    to={plan.ctaLink}
                                    className={`plan-cta-btn ${plan.popular ? 'primary' : 'secondary'}`}
                                    style={plan.popular ? {} : { borderColor: `${plan.color}40`, color: plan.color }}
                                >
                                    {plan.cta} <ArrowRight size={16} />
                                </Link>
                            )}
                        </motion.div>
                    );
                })}
                </motion.section>

                {/* ── FEATURE COMPARISON ─────────────────────────────── */}
                <section className="comparison-section">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <div className="section-eyebrow-pricing">
                            <span className="eyebrow-line-p" />
                            Full Feature Breakdown
                            <span className="eyebrow-line-p" />
                        </div>
                        <h2 className="comparison-title">Feature Comparison</h2>
                        <div className="table-container">
                            <table className="comparison-table">
                                <thead>
                                    <tr>
                                        <th>Feature</th>
                                        <th>Free</th>
                                        <th className="table-highlight">Pro</th>
                                        <th>Instructor</th>
                                        <th>Enterprise</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        ['Access Free Courses',        true,  true,  true,  true ],
                                        ['Access All Courses',         false, true,  true,  true ],
                                        ['Interactive Quizzes & Tasks',false, true,  true,  true ],
                                        ['Course Certificates',        false, true,  true,  true ],
                                        ['Progress Dashboard',         true,  true,  true,  true ],
                                        ['Offline Access (Mobile)',     false, true,  true,  true ],
                                        ['Live Sessions',              false, false, true,  true ],
                                        ['Create & Publish Courses',   false, false, true,  true ],
                                        ['Instructor Analytics',       false, false, true,  true ],
                                        ['Revenue Share Program',      false, false, true,  true ],
                                        ['Team Management',            false, false, false, true ],
                                        ['Custom Branding',            false, false, false, true ],
                                        ['Dedicated Account Manager',  false, false, false, true ],
                                    ].map(([label, ...vals]) => (
                                        <tr key={label}>
                                            <td className="feat-label">{label}</td>
                                            {vals.map((v, i) => (
                                                <td key={i} className={i === 1 ? 'table-highlight' : ''}>
                                                    {v
                                                        ? <Check size={18} className="check-icon" />
                                                        : <Minus size={18} className="minus-icon" />
                                                    }
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </section>

                {/* ── WHY UPGRADE ────────────────────────────────────── */}
                <section className="benefits-section">
                    <div className="benefits-header">
                        <div className="section-eyebrow-pricing">
                            <span className="eyebrow-line-p" />
                            Pro Benefits
                            <span className="eyebrow-line-p" />
                        </div>
                        <h2>Why Upgrade to <span className="benefits-gradient">Pro?</span></h2>
                        <p>Supercharge your tech career with our premium learning tools.</p>
                    </div>
                    <div className="benefits-grid">
                        {[
                            { color: 'blue',   Icon: PlayCircle, title: 'Unlimited Programming Courses', desc: 'Dive deep into our entire library without restrictions on pace or content.' },
                            { color: 'purple', Icon: Code,       title: 'Hands-On Coding Projects',     desc: 'Learn by building real-world applications used in production environments.' },
                            { color: 'green',  Icon: Award,      title: 'Downloadable Certificates',    desc: 'Showcase your verified skills on LinkedIn and your professional resume.' },
                            { color: 'cyan',   Icon: TrendingUp, title: 'Career-Focused Learning Paths',desc: 'Structured roadmaps designed to get you job-ready faster than anywhere else.' },
                            { color: 'violet', Icon: BarChart,   title: 'Advanced Analytics',           desc: 'Track your progress, time spent, quiz scores, and skill growth in real time.' },
                        ].map(({ color, Icon, title, desc }, i) => (
                            <motion.div
                                key={title}
                                className="benefit-card"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                whileHover={{ y: -6 }}
                            >
                                <div className={`benefit-icon-wrapper ${color}`}>
                                    <Icon size={26} />
                                </div>
                                <h4>{title}</h4>
                                <p>{desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── INSTRUCTOR REVENUE ─────────────────────────────── */}
                <section className="instructor-revenue-section">
                    <div className="instructor-revenue-content">
                        <div className="section-eyebrow-pricing" style={{ justifyContent: 'flex-start' }}>
                            <span className="eyebrow-line-p" />
                            For Educators
                        </div>
                        <h2>Earn by Teaching</h2>
                        <p>Share your expertise and build your instructor brand by creating professional programming courses. Join a community of top educators earning from their knowledge.</p>
                        <ul className="instructor-features-list">
                            <li><Check size={18} className="feature-icon" /> Publish premium & free courses</li>
                            <li><Check size={18} className="feature-icon" /> Earn transparent revenue from enrollments</li>
                            <li><Check size={18} className="feature-icon" /> Track student engagement & performance</li>
                            <li><Check size={18} className="feature-icon" /> Build your personal brand & following</li>
                            <li><Check size={18} className="feature-icon" /> Monthly payouts with full transparency</li>
                        </ul>
                        <Link to="/signup?role=instructor" className="plan-cta-btn primary" style={{ display: 'inline-flex', marginTop: 32, width: 'auto', padding: '14px 32px' }}>
                            Become an Instructor <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="instructor-revenue-visual">
                        <div className="revenue-stats-stack">
                            <motion.div
                                className="floating-stat-card primary-stat"
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                <DollarSign size={22} className="stat-icon" />
                                <div>
                                    <h5>Monthly Revenue</h5>
                                    <span>$2,450.00</span>
                                </div>
                            </motion.div>
                            <motion.div
                                className="floating-stat-card secondary-stat"
                                animate={{ y: [0, 10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                            >
                                <Users size={20} className="stat-icon-sm" />
                                <div>
                                    <h5>Total Students</h5>
                                    <span>1,284</span>
                                </div>
                            </motion.div>
                            <motion.div
                                className="floating-stat-card tertiary-stat"
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                            >
                                <Star size={18} className="stat-icon-sm" style={{ color: '#facc15' }} />
                                <div>
                                    <h5>Avg Rating</h5>
                                    <span>4.9 ★</span>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* ── TRUST STATS ────────────────────────────────────── */}
                <section className="trust-stats-section">
                    <div className="section-eyebrow-pricing">
                        <span className="eyebrow-line-p" />
                        Platform Scale
                        <span className="eyebrow-line-p" />
                    </div>
                    <h2>Trusted by Thousands of Learners</h2>
                    <div className="stats-grid">
                        {[
                            { number: 10000, suffix: '+', label: 'Students Enrolled' },
                            { number: 120, suffix: '+',   label: 'Programming Courses' },
                            { number: 50, suffix: '+',    label: 'Expert Instructors' },
                            { number: 15, suffix: '+',    label: 'Tech Categories' },
                        ].map(({ number, suffix, label }) => (
                            <motion.div
                                key={label}
                                className="stat-box"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                whileHover={{ y: -4, borderColor: 'rgba(59,130,246,0.3)' }}
                            >
                                <div className="stat-number">
                                    <AnimatedCounter end={number} suffix={suffix} />
                                </div>
                                <div className="stat-label">{label}</div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── GUARANTEE + SECURE PAYMENT ─────────────────────── */}
                <div className="trust-badges-wrapper">
                    <motion.section
                        className="guarantee-section"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <ShieldCheck size={44} className="guarantee-icon" />
                        <div>
                            <h3>30-Day Money Back Guarantee</h3>
                            <p>If you're not satisfied with your subscription, request a full refund within 30 days — no questions asked.</p>
                        </div>
                    </motion.section>
                    <motion.section
                        className="secure-payment-section"
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <div>
                            <h3>🔒 Secure Payments</h3>
                            <p>All payments processed securely via industry-standard encryption. Your financial data is always protected.</p>
                            <div className="payment-icons">
                                {['Stripe', 'PayPal', 'Visa', 'Mastercard'].map(p => (
                                    <div key={p} className="payment-icon">{p}</div>
                                ))}
                            </div>
                        </div>
                    </motion.section>
                </div>

                {/* ── FAQ ────────────────────────────────────────────── */}
                <section className="faq-section">
                    <div className="section-eyebrow-pricing">
                        <span className="eyebrow-line-p" />
                        Common Questions
                        <span className="eyebrow-line-p" />
                    </div>
                    <h2>Frequently Asked Questions</h2>
                    <div className="faq-grid">
                        {faqs.map((faq, i) => (
                            <motion.div
                                key={i}
                                className={`faq-card ${openFaq === i ? 'open' : ''}`}
                                onClick={() => toggleFaq(i)}
                                whileHover={{ borderColor: 'rgba(59,130,246,0.25)' }}
                            >
                                <div className="faq-q">
                                    <span className="faq-q-text">{faq.q}</span>
                                    <span className={`faq-chevron ${openFaq === i ? 'rotated' : ''}`}>
                                        <ChevronDown size={18} />
                                    </span>
                                </div>
                                <AnimatePresence>
                                    {openFaq === i && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="faq-a-motion"
                                        >
                                            <div className="faq-a">{faq.a}</div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── FINAL CTA ──────────────────────────────────────── */}
                <motion.section
                    className="pricing-final-cta"
                    initial={{ opacity: 0, scale: 0.97 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                >
                    <div className="final-cta-glow" />
                    <div className="final-cta-badge">
                        <Zap size={14} /> Limited Time — 20% Off Yearly Plans
                    </div>
                    <h2>Start Your Learning Journey Today</h2>
                    <p>Join thousands of developers and students mastering programming, web development, cybersecurity, and modern technologies.</p>
                    <div className="final-cta-actions">
                        <Link to="/signup" className="plan-cta-btn primary" style={{ padding: '16px 40px', fontSize: '1.05rem' }}>
                            Get Started Free <ArrowRight size={18} />
                        </Link>
                        <Link to="/courses" className="plan-cta-btn secondary" style={{ padding: '16px 40px', fontSize: '1.05rem' }}>
                            <BookOpen size={18} /> Browse Courses
                        </Link>
                    </div>
                </motion.section>
            </div>

            <Footer />
        </div>
    );
};

export default Pricing;
