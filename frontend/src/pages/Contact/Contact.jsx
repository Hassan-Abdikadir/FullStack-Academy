import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from "../../layouts/Navbar";
import Footer from "../../layouts/Footer";
import Typewriter from "../../components/common/Typewriter";
import { contactAPI } from '../../services/api';
import { PremiumParticles } from '../../components/common/PremiumParticles';
import './Contact.css';
/* Contact Hero CSS Animation */
const ContactHeroBG = () => (
    <div className="contact-hero-anim-bg">
        <PremiumParticles particleCount={70} colors={["#34d399", "#60a5fa", "#f59e0b", "#a78bfa"]} />
        <div className="contact-float-msg contact-fm-1"><MessageSquare size={13}/> How can we help?</div>
        <div className="contact-float-msg contact-fm-2"><Mail size={13}/> support@fullstack.ac</div>
        <div className="contact-float-msg contact-fm-3"><Zap size={13}/> Fast Response</div>
        <div className="contact-float-msg contact-fm-4"><Shield size={13}/> Secure &amp; Private</div>
        <div className="contact-orbit contact-orbit-1" />
        <div className="contact-orbit contact-orbit-2" />
        <div className="contact-dots-grid" />
        <div className="contact-bg-orb contact-orb-1" />
        <div className="contact-bg-orb contact-orb-2" />
        <div className="contact-bg-orb contact-orb-3" />
    </div>
);

import {
    Mail, Phone, MapPin, Clock, Send, CheckCircle,
    ChevronDown, Github, Linkedin, Twitter, Youtube,
    Laptop, BookOpen, CreditCard, UserCheck, Handshake,
    ArrowRight, MessageSquare, Zap, Shield
} from 'lucide-react';

const Contact = ({ user, onLogout }) => {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', category: '', message: '' });
    const [status, setStatus] = useState({ loading: false, error: null, success: false });
    const [activeFaq, setActiveFaq] = useState(null);
    const [activeCategory, setActiveCategory] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        const handleScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setScrollProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, error: null, success: false });
        try {
            const response = await contactAPI.submitForm({ ...formData, category: activeCategory });
            if (!response.data.success) throw new Error(response.data.message || 'Something went wrong');
            setStatus({ loading: false, error: null, success: true });
            setFormData({ name: '', email: '', subject: '', category: '', message: '' });
            setActiveCategory(null);
            setTimeout(() => setStatus(prev => ({ ...prev, success: false })), 6000);
        } catch (error) {
            setStatus({ loading: false, error: error.response?.data?.message || error.message, success: false });
        }
    };

    const supportCategories = [
        { icon: <Laptop size={22} />, color: '#3b82f6', title: 'Technical Support', desc: 'Platform bugs, login issues, or system errors.' },
        { icon: <BookOpen size={22} />, color: '#8b5cf6', title: 'Course Inquiries', desc: 'Questions about syllabus, prerequisites, or content.' },
        { icon: <CreditCard size={22} />, color: '#22c55e', title: 'Billing Questions', desc: 'Payment issues, refunds, and invoice requests.' },
        { icon: <UserCheck size={22} />, color: '#f97316', title: 'Instructor Applications', desc: 'Join our team of expert educators.' },
        { icon: <Handshake size={22} />, color: '#06b6d4', title: 'Partnership Opportunities', desc: 'B2B collaborations and corporate training.' },
    ];

    const faqs = [
        { q: 'How do I enroll in a course?', a: 'Visit the Courses page, select your desired course, and click "Enroll Now". If you\'re not logged in, you\'ll be prompted to create a free account first.' },
        { q: 'How can I become an instructor?', a: 'Submit your application through the contact form selecting "Instructor Applications" as the category. Our team reviews profiles and responds within 3–5 business days.' },
        { q: 'How do I reset my password?', a: 'Click "Forgot Password" on the login screen. Enter your registered email address, and we\'ll send you a secure link to reset your password instantly.' },
        { q: 'How do I download my certificate?', a: 'Once you complete 100% of a course, a "Get Certificate" button appears in your dashboard. Click it to download your verified certificate as a PDF.' },
        { q: 'What is the refund policy?', a: 'We offer a 30-day money-back guarantee on all paid subscriptions. Contact our billing team within 30 days of purchase for a full refund — no questions asked.' },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.2 } }
    };
    const itemVariants = {
        hidden: { y: 24, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
    };

    return (
        <div className="contact-page">
            {/* Scroll Progress */}
            <div className="prem-scroll-progress">
                <div className="prem-scroll-bar" style={{ width: `${scrollProgress}%` }} />
            </div>

            <Navbar user={user} onLogout={onLogout} />

            {/* 3D Earth Background */}
            <div className="tech-bg-container">
                <ContactHeroBG />
                <div className="glow glow-1" />
                <div className="glow glow-2" />
                <div className="glow glow-3" />
            </div>

            {/* ── HERO ──────────────────────────────────────────────── */}
            <section className="contact-hero">
                <ContactHeroBG />
                <div className="contact-hero-inner">
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                        <div className="hero-badge-global" style={{ borderColor: 'rgba(34,197,94,0.3)', background: 'rgba(34,197,94,0.1)', color: '#4ade80' }}>
                            <span className="hero-badge-dot" style={{ background: '#22c55e', boxShadow: '0 0 10px rgba(34,197,94,0.6)' }} />
                            <span>We're Online Now — 24/7 Support</span>
                        </div>
                        <h1 className="contact-hero-title">
                            Get in Touch{' '}
                            <span className="contact-hero-gradient">
                                <Typewriter
                                    words={['With Our Team', 'With Support', 'With Instructors', 'With Sales']}
                                    typingSpeed={80} deletingSpeed={50} pauseDelay={2200}
                                />
                            </span>
                        </h1>
                        <p className="contact-hero-desc">
                            Have questions about our courses, platform features, or partnerships? Our dedicated team is here to help you succeed in your tech learning journey.
                        </p>

                        {/* Quick Stats */}
                        <div className="contact-hero-stats">
                            {[
                                { icon: <Zap size={16} />, label: '<2h Average Response' },
                                { icon: <Shield size={16} />, label: '100% Secure & Private' },
                                { icon: <CheckCircle size={16} />, label: '98% Satisfaction Rate' },
                            ].map((s, i) => (
                                <div key={i} className="contact-stat-pill">
                                    <span className="contact-stat-icon">{s.icon}</span>
                                    {s.label}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ── SUPPORT CATEGORIES ────────────────────────────────── */}
            <section className="contact-categories-section">
                <div className="contact-container">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="categories-header"
                    >
                        <h2>How Can We <span className="contact-gradient-text">Help You?</span></h2>
                        <p>Select a category to help us route your inquiry to the right team.</p>
                    </motion.div>
                    <div className="categories-grid">
                        {supportCategories.map((cat, i) => (
                            <motion.div
                                key={i}
                                className={`category-card ${activeCategory === cat.title ? 'selected' : ''}`}
                                onClick={() => setActiveCategory(activeCategory === cat.title ? null : cat.title)}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08 }}
                                whileHover={{ y: -8, scale: 1.02, rotateX: 5, rotateY: 5, boxShadow: '0 25px 40px rgba(0,0,0,0.4)' }}
                                style={activeCategory === cat.title ? { borderColor: `${cat.color}50`, background: `${cat.color}15`, boxShadow: `0 0 25px ${cat.color}40` } : { transformStyle: 'preserve-3d' }}
                            >
                                <div className="cat-icon-wrap" style={{ color: cat.color, background: `${cat.color}15`, border: `1px solid ${cat.color}25` }}>
                                    {cat.icon}
                                </div>
                                <h4 className="cat-title">{cat.title}</h4>
                                <p className="cat-desc">{cat.desc}</p>
                                {activeCategory === cat.title && (
                                    <div className="cat-selected-badge">
                                        <CheckCircle size={12} /> Selected
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── MAIN CONTACT GRID ─────────────────────────────────── */}
            <section className="contact-main">
                <div className="contact-container">
                    <motion.div
                        className="contact-grid"
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        {/* LEFT COLUMN */}
                        <motion.div className="contact-left" variants={itemVariants}>
                            {/* Info Card */}
                            <div className="info-card">
                                <h3>Contact Information</h3>
                                <div className="info-list">
                                    {[
                                        { icon: <Mail size={20} />, color: '#3b82f6', title: 'Email Support', value: <a href="mailto:support@fullstack.ac">support@fullstack.ac</a> },
                                        { icon: <Phone size={20} />, color: '#22c55e', title: 'Phone Support', value: '+252 61 000 0000' },
                                        { icon: <MapPin size={20} />, color: '#f97316', title: 'Office Address', value: 'Mogadishu, Somalia' },
                                        { icon: <Clock size={20} />, color: '#8b5cf6', title: 'Working Hours', value: 'Mon–Fri, 9:00 AM – 6:00 PM' },
                                    ].map((item, i) => (
                                        <div key={i} className="info-item">
                                            <div className="info-icon" style={{ color: item.color, background: `${item.color}15`, border: `1px solid ${item.color}25` }}>
                                                {item.icon}
                                            </div>
                                            <div className="info-details">
                                                <h4>{item.title}</h4>
                                                <p>{item.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Social Links */}
                                <div className="social-connect">
                                    <h4>Connect With Us</h4>
                                    <div className="social-links">
                                        {[
                                            { icon: <Github size={18} />, href: '#', label: 'GitHub', color: '#94a3b8' },
                                            { icon: <Linkedin size={18} />, href: '#', label: 'LinkedIn', color: '#0ea5e9' },
                                            { icon: <Twitter size={18} />, href: '#', label: 'Twitter', color: '#38bdf8' },
                                            { icon: <Youtube size={18} />, href: '#', label: 'YouTube', color: '#f43f5e' },
                                        ].map((s, i) => (
                                            <a key={i} href={s.href} className="social-btn" title={s.label}
                                                style={{ '--social-color': s.color }}>
                                                {s.icon}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Response Time Card */}
                            <div className="response-card">
                                <div className="response-icon">
                                    <MessageSquare size={24} />
                                </div>
                                <div>
                                    <h4>Typical Response Time</h4>
                                    <div className="response-times">
                                        <div className="resp-item">
                                            <span className="resp-type">General Inquiries</span>
                                            <span className="resp-time">Within 2 hours</span>
                                        </div>
                                        <div className="resp-item">
                                            <span className="resp-type">Technical Issues</span>
                                            <span className="resp-time">Within 4 hours</span>
                                        </div>
                                        <div className="resp-item">
                                            <span className="resp-type">Billing & Payments</span>
                                            <span className="resp-time">Within 24 hours</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* RIGHT COLUMN — FORM */}
                        <motion.div className="contact-right" variants={itemVariants}>
                            <div className="form-card">
                                <div className="form-card-header">
                                    <h3>Send Us a Message</h3>
                                    <p>Fill out the form below and we'll get back to you as quickly as possible.</p>
                                </div>

                                <AnimatePresence>
                                    {status.success && (
                                        <motion.div
                                            className="alert success"
                                            initial={{ opacity: 0, y: -10, scale: 0.97 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10 }}
                                        >
                                            <CheckCircle size={20} />
                                            Message sent successfully! We'll respond within 2 hours.
                                        </motion.div>
                                    )}
                                    {status.error && (
                                        <motion.div
                                            className="alert error"
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                        >
                                            {status.error}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {activeCategory && (
                                    <div className="selected-category-tag">
                                        <CheckCircle size={14} />
                                        Category: <strong>{activeCategory}</strong>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="contact-form">
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label htmlFor="name">Full Name</label>
                                            <input
                                                type="text" id="name" name="name"
                                                placeholder="Hassan Abdikadir"
                                                value={formData.name} onChange={handleChange} required
                                                className="form-input"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="email">Email Address</label>
                                            <input
                                                type="email" id="email" name="email"
                                                placeholder="hassan@fullstack.ac"
                                                value={formData.email} onChange={handleChange} required
                                                className="form-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="subject">Subject</label>
                                        <input
                                            type="text" id="subject" name="subject"
                                            placeholder="How can we help you today?"
                                            value={formData.subject} onChange={handleChange} required
                                            className="form-input"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="message">Your Message</label>
                                        <textarea
                                            id="message" name="message"
                                            placeholder="Describe your question or issue in detail..."
                                            rows="6"
                                            value={formData.message} onChange={handleChange} required
                                            className="form-input form-textarea"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="contact-submit-btn"
                                        disabled={status.loading}
                                    >
                                        {status.loading ? (
                                            <>
                                                <div className="btn-spinner" /> Sending...
                                            </>
                                        ) : (
                                            <>
                                                <Send size={18} /> Send Message
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* ── FAQ SECTION ───────────────────────────────────────── */}
            <section className="contact-faq-section">
                <div className="contact-container">
                    <motion.div
                        className="faq-header"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2>Frequently Asked <span className="contact-gradient-text">Questions</span></h2>
                        <p>Find quick answers to the most common questions about our platform.</p>
                    </motion.div>

                    <div className="faq-container">
                        {faqs.map((faq, index) => (
                            <motion.div
                                key={index}
                                className={`faq-item ${activeFaq === index ? 'active' : ''}`}
                                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.07 }}
                            >
                                <div className="faq-question">
                                    <h4>{faq.q}</h4>
                                    <span className={`faq-icon ${activeFaq === index ? 'open' : ''}`}>
                                        <ChevronDown size={20} />
                                    </span>
                                </div>
                                <AnimatePresence>
                                    {activeFaq === index && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            <div className="faq-answer">
                                                <p>{faq.a}</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── MAP SECTION ───────────────────────────────────────── */}
            <section className="map-section">
                <div className="contact-container">
                    <div className="map-wrapper">
                        <div className="map-label">
                            <MapPin size={16} />
                            Mogadishu, Somalia — Our Home Base
                        </div>
                        <div className="map-container">
                            <div className="map-overlay-top" />
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127598.6791052309!2d45.24278479267104!3d2.0469343360216694!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3d58425955ce6b53%3A0xbb22e16ce03abeac!2sMogadishu%2C%20Somalia!5e0!3m2!1sen!2s!4v1709400000000!5m2!1sen!2s"
                                width="100%" height="100%"
                                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) opacity(0.85)' }}
                                allowFullScreen="" loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Platform Office Location"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── COMMUNITY CTA ─────────────────────────────────────── */}
            <motion.section
                className="contact-community-cta"
                initial={{ opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
            >
                <div className="cta-glow-contact" />
                <h2>Join Our Learning Community</h2>
                <p>Become part of a growing community of developers and learners improving their programming skills together.</p>
                <div className="cta-buttons-contact">
                    <Link to="/signup" className="contact-btn-primary">
                        Join Now <ArrowRight size={18} />
                    </Link>
                    <Link to="/courses" className="contact-btn-secondary">
                        <BookOpen size={18} /> Explore Courses
                    </Link>
                </div>
            </motion.section>

            <Footer />
        </div>
    );
};

export default Contact;
