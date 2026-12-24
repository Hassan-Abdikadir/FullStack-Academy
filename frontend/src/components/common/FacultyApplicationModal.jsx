import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, User, Briefcase, BookOpen, Link2, CheckCircle2,
    ChevronRight, ChevronLeft, Upload, Star, Award,
    Github, Linkedin, Youtube, Globe, Phone, Mail,
    GraduationCap, Clock, Users, Zap, Shield, Code,
    AlertCircle, Check, Loader2
} from 'lucide-react';
import './FacultyApplicationModal.css';
import ValidatedInput from './ValidatedInput';
import { applicationsAPI } from '../../services/api';

/* ─── Step Definitions ──────────────────────────────────────────── */
const STEPS = [
    { id: 1, label: 'Personal Info', icon: User, color: '#3b82f6' },
    { id: 2, label: 'Background', icon: Briefcase, color: '#8b5cf6' },
    { id: 3, label: 'Expertise', icon: BookOpen, color: '#06b6d4' },
    { id: 4, label: 'Portfolio', icon: Link2, color: '#10b981' },
    { id: 5, label: 'Review', icon: CheckCircle2, color: '#f59e0b' },
];

const DEPARTMENTS = [
    'Software Engineering', 'Data & AI', 'Cybersecurity',
    'Cloud Computing', 'Design & UI/UX', 'Mobile Development',
    'DevOps & Infrastructure', 'Blockchain', 'Embedded Systems',
];

const SKILLS_OPTIONS = [
    'React', 'Node.js', 'Python', 'Machine Learning', 'Docker',
    'Kubernetes', 'AWS', 'TypeScript', 'Java', 'Go', 'Rust', 'SQL',
    'MongoDB', 'GraphQL', 'TensorFlow', 'Figma', 'Flutter', 'Swift',
    'Kotlin', 'Vue.js', 'Angular', 'Next.js', 'FastAPI', 'Spring Boot',
];

const EXPERIENCE_LEVELS = [
    { value: '1-3', label: '1–3 years', icon: '🌱' },
    { value: '3-5', label: '3–5 years', icon: '🚀' },
    { value: '5-10', label: '5–10 years', icon: '⚡' },
    { value: '10+', label: '10+ years', icon: '👑' },
];

const TEACH_LANGS = ['English', 'Somali', 'Arabic', 'French', 'Spanish', 'German'];

/* ─── Initial Form State ────────────────────────────────────────── */
const INITIAL = {
    // Step 1
    firstName: '', lastName: '', email: '', phone: '', city: '', country: '',
    // Step 2
    currentRole: '', company: '', yearsExp: '', education: '', certifications: '',
    // Step 3
    department: '', skills: [], teachLanguages: [], courseIdeas: '', availability: '',
    // Step 4
    linkedin: '', github: '', portfolio: '', youtube: '', bio: '',
    // Agreement
    agreeTerms: false,
};

/* ─── Validation ────────────────────────────────────────────────── */
const validate = (step, form) => {
    const errs = {};
    if (step === 1) {
        if (!form.firstName.trim()) errs.firstName = 'First name is required';
        if (!form.lastName.trim()) errs.lastName = 'Last name is required';
        if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
            errs.email = 'Valid email is required';
        if (!form.phone.trim()) errs.phone = 'Phone number is required';
    }
    if (step === 2) {
        if (!form.currentRole.trim()) errs.currentRole = 'Current role is required';
        if (!form.yearsExp) errs.yearsExp = 'Select your experience level';
        if (!form.education.trim()) errs.education = 'Education background is required';
    }
    if (step === 3) {
        if (!form.department) errs.department = 'Select a department';
        if (form.skills.length < 3) errs.skills = 'Select at least 3 skills';
        if (!form.courseIdeas.trim()) errs.courseIdeas = 'Describe at least one course idea';
    }
    if (step === 5) {
        if (!form.agreeTerms) errs.agreeTerms = 'You must agree to the terms';
    }
    return errs;
};

/* ─── Main Modal Component ─────────────────────────────────────── */
const FacultyApplicationModal = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1);
    const [form, setForm] = useState(INITIAL);
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [direction, setDirection] = useState(1);
    const overlayRef = useRef(null);

    // Lock body scroll + hide navbar when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            document.body.classList.add('modal-open');
        } else {
            document.body.style.overflow = '';
            document.body.classList.remove('modal-open');
            // Reset on close
            setTimeout(() => {
                setStep(1);
                setForm(INITIAL);
                setErrors({});
                setSubmitted(false);
            }, 400);
        }
        return () => {
            document.body.style.overflow = '';
            document.body.classList.remove('modal-open');
        };
    }, [isOpen]);

    const set = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => { const e = { ...prev }; delete e[field]; return e; });
    };

    const toggleSkill = (skill) => {
        setForm(prev => ({
            ...prev,
            skills: prev.skills.includes(skill)
                ? prev.skills.filter(s => s !== skill)
                : [...prev.skills, skill],
        }));
        if (errors.skills) setErrors(prev => { const e = { ...prev }; delete e.skills; return e; });
    };

    const toggleLang = (lang) => {
        setForm(prev => ({
            ...prev,
            teachLanguages: prev.teachLanguages.includes(lang)
                ? prev.teachLanguages.filter(l => l !== lang)
                : [...prev.teachLanguages, lang],
        }));
    };

    const goNext = () => {
        const errs = validate(step, form);
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setErrors({});
        setDirection(1);
        setStep(s => Math.min(s + 1, 5));
    };

    const goPrev = () => {
        setErrors({});
        setDirection(-1);
        setStep(s => Math.max(s - 1, 1));
    };

    const handleSubmit = async () => {
        const errs = validate(5, form);
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setSubmitting(true);
        try {
            // Check if user is logged in
            const token = localStorage.getItem('token');
            if (!token) {
                // For anonymous users, we might want to tell them to login, but since this form has personal info, 
                // the backend route /submit handles it if they aren't auth'ed.
            }

            await applicationsAPI.submit(form);
            setSubmitted(true);
        } catch (err) {
            console.error('Failed to submit application:', err);
            setErrors({ agreeTerms: err.response?.data?.message || 'Failed to submit application. Please try again.' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleOverlayClick = (e) => {
        if (e.target === overlayRef.current) onClose();
    };

    const progress = ((step - 1) / (STEPS.length - 1)) * 100;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    ref={overlayRef}
                    className="fam-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    onClick={handleOverlayClick}
                >
                    <motion.div
                        className="fam-modal"
                        initial={{ opacity: 0, scale: 0.92, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 30 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    >
                        {/* ── Glow FX ── */}
                        <div className="fam-glow-1" />
                        <div className="fam-glow-2" />

                        {/* ── Header ── */}
                        <div className="fam-header">
                            <div className="fam-header-left">
                                <div className="fam-header-icon">
                                    <GraduationCap size={22} />
                                </div>
                                <div>
                                    <h2 className="fam-title">Faculty Application</h2>
                                    <p className="fam-subtitle">Join our elite instructor community</p>
                                </div>
                            </div>
                            <button className="fam-close-btn no-gradient" onClick={onClose}>
                                <X size={18} />
                            </button>
                        </div>

                        {/* ── Step Indicator ── */}
                        {!submitted && (
                            <div className="fam-steps-wrapper">
                                <div className="fam-steps-track">
                                    {/* Progress line */}
                                    <div className="fam-progress-line">
                                        <motion.div
                                            className="fam-progress-fill"
                                            animate={{ width: `${progress}%` }}
                                            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                                        />
                                    </div>
                                    {STEPS.map((s, i) => {
                                        const Icon = s.icon;
                                        const done = step > s.id;
                                        const current = step === s.id;
                                        return (
                                            <div key={s.id} className="fam-step-node">
                                                <motion.div
                                                    className={`fam-step-circle ${done ? 'done' : ''} ${current ? 'active' : ''}`}
                                                    style={current ? { borderColor: s.color, boxShadow: `0 0 18px ${s.color}55` } : {}}
                                                    animate={{ scale: current ? 1.12 : 1 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    {done
                                                        ? <Check size={14} strokeWidth={3} />
                                                        : <Icon size={14} />
                                                    }
                                                </motion.div>
                                                <span className={`fam-step-label ${current ? 'active' : ''} ${done ? 'done' : ''}`}>
                                                    {s.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* ── Body ── */}
                        <div className="fam-body">
                            {submitted ? (
                                <SuccessScreen onClose={onClose} form={form} />
                            ) : (
                                <AnimatePresence mode="wait" custom={direction}>
                                    <motion.div
                                        key={step}
                                        custom={direction}
                                        initial={{ opacity: 0, x: direction * 60 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: direction * -60 }}
                                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                        className="fam-step-content"
                                    >
                                        {step === 1 && <Step1 form={form} set={set} errors={errors} />}
                                        {step === 2 && <Step2 form={form} set={set} errors={errors} />}
                                        {step === 3 && <Step3 form={form} set={set} errors={errors} toggleSkill={toggleSkill} toggleLang={toggleLang} />}
                                        {step === 4 && <Step4 form={form} set={set} errors={errors} />}
                                        {step === 5 && <Step5 form={form} set={set} errors={errors} />}
                                    </motion.div>
                                </AnimatePresence>
                            )}
                        </div>

                        {/* ── Footer ── */}
                        {!submitted && (
                            <div className="fam-footer">
                                <div className="fam-footer-left">
                                    <span className="fam-step-counter">Step {step} of {STEPS.length}</span>
                                </div>
                                <div className="fam-footer-actions">
                                    {step > 1 && (
                                        <button className="fam-btn-secondary no-gradient" onClick={goPrev}>
                                            <ChevronLeft size={16} />
                                            Back
                                        </button>
                                    )}
                                    {step < 5 ? (
                                        <button className="fam-btn-primary no-gradient" onClick={goNext}>
                                            Continue
                                            <ChevronRight size={16} />
                                        </button>
                                    ) : (
                                        <button
                                            className={`fam-btn-submit no-gradient ${submitting ? 'loading' : ''}`}
                                            onClick={handleSubmit}
                                            disabled={submitting}
                                        >
                                            {submitting ? (
                                                <><Loader2 size={16} className="fam-spin" /> Submitting...</>
                                            ) : (
                                                <><CheckCircle2 size={16} /> Submit Application</>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

/* ══════════════════════════════════════════════════════════════════
   STEP 1 — Personal Information
══════════════════════════════════════════════════════════════════ */
const Step1 = ({ form, set, errors }) => (
    <div className="fam-step">
        <div className="fam-step-header">
            <div className="fam-step-icon-wrap" style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)' }}>
                <User size={20} color="#3b82f6" />
            </div>
            <div>
                <h3 className="fam-step-title">Personal Information</h3>
                <p className="fam-step-desc">Tell us about yourself so we can get to know you better.</p>
            </div>
        </div>

        <div className="fam-grid-2">
            <FormField label="First Name" error={errors.firstName} required>
                <ValidatedInput
                    className={`fam-input ${errors.firstName ? 'error' : ''}`}
                    placeholder="Ahmed"
                    value={form.firstName}
                    validationType="name"
                    onChange={e => set('firstName', e.target.value)}
                />
            </FormField>
            <FormField label="Last Name" error={errors.lastName} required>
                <ValidatedInput
                    className={`fam-input ${errors.lastName ? 'error' : ''}`}
                    placeholder="Hassan"
                    value={form.lastName}
                    validationType="name"
                    onChange={e => set('lastName', e.target.value)}
                />
            </FormField>
        </div>

        <FormField label="Email Address" error={errors.email} required>
            <div className="fam-input-icon-wrap">
                <Mail size={16} className="fam-input-icon" />
                <input
                    className={`fam-input icon-left ${errors.email ? 'error' : ''}`}
                    placeholder="ahmed@fullstack.ac"
                    type="email"
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                />
            </div>
        </FormField>

        <FormField label="Phone Number" error={errors.phone} required>
            <div className="fam-input-icon-wrap">
                <Phone size={16} className="fam-input-icon" />
                <ValidatedInput
                    className={`fam-input icon-left ${errors.phone ? 'error' : ''}`}
                    placeholder="+252 61 234 5678"
                    value={form.phone}
                    validationType="phone"
                    onChange={e => set('phone', e.target.value)}
                />
            </div>
        </FormField>

        <div className="fam-grid-2">
            <FormField label="City">
                <input
                    className="fam-input"
                    placeholder="Hargeisa"
                    value={form.city}
                    onChange={e => set('city', e.target.value)}
                />
            </FormField>
            <FormField label="Country">
                <input
                    className="fam-input"
                    placeholder="Somaliland"
                    value={form.country}
                    onChange={e => set('country', e.target.value)}
                />
            </FormField>
        </div>

        <div className="fam-info-banner">
            <Shield size={14} color="#60a5fa" />
            <span>Your information is encrypted and never shared with third parties.</span>
        </div>
    </div>
);

/* ══════════════════════════════════════════════════════════════════
   STEP 2 — Professional Background
══════════════════════════════════════════════════════════════════ */
const Step2 = ({ form, set, errors }) => (
    <div className="fam-step">
        <div className="fam-step-header">
            <div className="fam-step-icon-wrap" style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)' }}>
                <Briefcase size={20} color="#8b5cf6" />
            </div>
            <div>
                <h3 className="fam-step-title">Professional Background</h3>
                <p className="fam-step-desc">Share your work experience and academic qualifications.</p>
            </div>
        </div>

        <div className="fam-grid-2">
            <FormField label="Current Job Title" error={errors.currentRole} required>
                <input
                    className={`fam-input ${errors.currentRole ? 'error' : ''}`}
                    placeholder="Senior Software Engineer"
                    value={form.currentRole}
                    onChange={e => set('currentRole', e.target.value)}
                />
            </FormField>
            <FormField label="Company / Organization">
                <input
                    className="fam-input"
                    placeholder="Telesom, Hormuud, Somnet..."
                    value={form.company}
                    onChange={e => set('company', e.target.value)}
                />
            </FormField>
        </div>

        <FormField label="Years of Industry Experience" error={errors.yearsExp} required>
            <div className="fam-exp-grid">
                {EXPERIENCE_LEVELS.map(lvl => (
                    <button
                        key={lvl.value}
                        className={`fam-exp-btn no-gradient ${form.yearsExp === lvl.value ? 'selected' : ''}`}
                        onClick={() => set('yearsExp', lvl.value)}
                    >
                        <span className="fam-exp-emoji">{lvl.icon}</span>
                        <span className="fam-exp-label">{lvl.label}</span>
                    </button>
                ))}
            </div>
            {errors.yearsExp && <ErrorMsg msg={errors.yearsExp} />}
        </FormField>

        <FormField label="Highest Education" error={errors.education} required>
            <textarea
                className={`fam-textarea ${errors.education ? 'error' : ''}`}
                rows={2}
                placeholder="e.g. BSc Computer Science, Amoud University 2018"
                value={form.education}
                onChange={e => set('education', e.target.value)}
            />
        </FormField>

        <FormField label="Certifications & Awards">
            <textarea
                className="fam-textarea"
                rows={2}
                placeholder="AWS Certified, Google Cloud Professional, Meta Developer... (optional)"
                value={form.certifications}
                onChange={e => set('certifications', e.target.value)}
            />
        </FormField>

        <div className="fam-quality-bar">
            {[
                { icon: <Award size={13} />, text: 'Industry Expert' },
                { icon: <Clock size={13} />, text: 'Proven Track Record' },
                { icon: <Users size={13} />, text: 'Mentorship Ready' },
            ].map((q, i) => (
                <div key={i} className="fam-quality-item">
                    {q.icon}
                    <span>{q.text}</span>
                </div>
            ))}
        </div>
    </div>
);

/* ══════════════════════════════════════════════════════════════════
   STEP 3 — Teaching Expertise
══════════════════════════════════════════════════════════════════ */
const Step3 = ({ form, set, errors, toggleSkill, toggleLang }) => (
    <div className="fam-step">
        <div className="fam-step-header">
            <div className="fam-step-icon-wrap" style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.3)' }}>
                <BookOpen size={20} color="#06b6d4" />
            </div>
            <div>
                <h3 className="fam-step-title">Teaching Expertise</h3>
                <p className="fam-step-desc">What will you teach? Select your domain and core skills.</p>
            </div>
        </div>

        <FormField label="Primary Department" error={errors.department} required>
            <div className="fam-dept-grid">
                {DEPARTMENTS.map(dept => (
                    <button
                        key={dept}
                        className={`fam-dept-btn no-gradient ${form.department === dept ? 'selected' : ''}`}
                        onClick={() => set('department', dept)}
                    >
                        {dept}
                    </button>
                ))}
            </div>
            {errors.department && <ErrorMsg msg={errors.department} />}
        </FormField>

        <FormField label="Core Skills (select at least 3)" error={errors.skills} required>
            <div className="fam-skills-grid">
                {SKILLS_OPTIONS.map(skill => (
                    <button
                        key={skill}
                        className={`fam-skill-chip no-gradient ${form.skills.includes(skill) ? 'selected' : ''}`}
                        onClick={() => toggleSkill(skill)}
                    >
                        {form.skills.includes(skill) && <Check size={11} strokeWidth={3} />}
                        {skill}
                    </button>
                ))}
            </div>
            {errors.skills && <ErrorMsg msg={errors.skills} />}
            {form.skills.length > 0 && (
                <div className="fam-selected-count">
                    <Zap size={12} color="#06b6d4" />
                    {form.skills.length} skill{form.skills.length !== 1 ? 's' : ''} selected
                </div>
            )}
        </FormField>

        <FormField label="Teaching Languages">
            <div className="fam-lang-row">
                {TEACH_LANGS.map(lang => (
                    <button
                        key={lang}
                        className={`fam-lang-btn no-gradient ${form.teachLanguages.includes(lang) ? 'selected' : ''}`}
                        onClick={() => toggleLang(lang)}
                    >
                        {lang}
                    </button>
                ))}
            </div>
        </FormField>

        <FormField label="Course Ideas" error={errors.courseIdeas} required>
            <textarea
                className={`fam-textarea ${errors.courseIdeas ? 'error' : ''}`}
                rows={3}
                placeholder="Describe 1–3 courses you'd like to teach. Include the topic, target audience, and rough duration."
                value={form.courseIdeas}
                onChange={e => set('courseIdeas', e.target.value)}
            />
        </FormField>

        <FormField label="Weekly Availability">
            <select
                className="fam-select"
                value={form.availability}
                onChange={e => set('availability', e.target.value)}
            >
                <option value="">Select availability...</option>
                <option value="2-5h">2–5 hours / week</option>
                <option value="5-10h">5–10 hours / week</option>
                <option value="10-20h">10–20 hours / week</option>
                <option value="20h+">20+ hours / week (Full-time)</option>
            </select>
        </FormField>
    </div>
);

/* ══════════════════════════════════════════════════════════════════
   STEP 4 — Portfolio & Links
══════════════════════════════════════════════════════════════════ */
const Step4 = ({ form, set, errors }) => (
    <div className="fam-step">
        <div className="fam-step-header">
            <div className="fam-step-icon-wrap" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)' }}>
                <Link2 size={20} color="#10b981" />
            </div>
            <div>
                <h3 className="fam-step-title">Portfolio & Online Presence</h3>
                <p className="fam-step-desc">Share links to your work so our team can review your expertise.</p>
            </div>
        </div>

        <FormField label="LinkedIn Profile">
            <div className="fam-input-icon-wrap">
                <Linkedin size={16} className="fam-input-icon" style={{ color: '#0a66c2' }} />
                <input
                    className="fam-input icon-left"
                    placeholder="https://linkedin.com/in/username"
                    value={form.linkedin}
                    onChange={e => set('linkedin', e.target.value)}
                />
            </div>
        </FormField>

        <FormField label="GitHub Profile">
            <div className="fam-input-icon-wrap">
                <Github size={16} className="fam-input-icon" style={{ color: '#e2e8f0' }} />
                <input
                    className="fam-input icon-left"
                    placeholder="https://github.com/username"
                    value={form.github}
                    onChange={e => set('github', e.target.value)}
                />
            </div>
        </FormField>

        <FormField label="Personal Website / Portfolio">
            <div className="fam-input-icon-wrap">
                <Globe size={16} className="fam-input-icon" />
                <input
                    className="fam-input icon-left"
                    placeholder="https://yourportfolio.com"
                    value={form.portfolio}
                    onChange={e => set('portfolio', e.target.value)}
                />
            </div>
        </FormField>

        <FormField label="YouTube / Teaching Sample (optional)">
            <div className="fam-input-icon-wrap">
                <Youtube size={16} className="fam-input-icon" style={{ color: '#ef4444' }} />
                <input
                    className="fam-input icon-left"
                    placeholder="https://youtube.com/@channel"
                    value={form.youtube}
                    onChange={e => set('youtube', e.target.value)}
                />
            </div>
        </FormField>

        <FormField label="Short Bio">
            <textarea
                className="fam-textarea"
                rows={3}
                placeholder="Write 2–3 sentences about yourself, your passion for teaching, and what makes you unique as an educator..."
                value={form.bio}
                onChange={e => set('bio', e.target.value)}
            />
            <div className="fam-char-count">{form.bio.length} / 500 characters</div>
        </FormField>

        <div className="fam-portfolio-tip">
            <Star size={14} color="#f59e0b" />
            <span>Applications with a YouTube teaching sample have <strong>3× higher acceptance rate!</strong></span>
        </div>
    </div>
);

/* ══════════════════════════════════════════════════════════════════
   STEP 5 — Review & Submit
══════════════════════════════════════════════════════════════════ */
const Step5 = ({ form, set, errors }) => {
    const reviewSections = [
        {
            title: 'Personal Info',
            color: '#3b82f6',
            icon: <User size={14} />,
            items: [
                { label: 'Name', value: `${form.firstName} ${form.lastName}`.trim() || '—' },
                { label: 'Email', value: form.email || '—' },
                { label: 'Phone', value: form.phone || '—' },
                { label: 'Location', value: [form.city, form.country].filter(Boolean).join(', ') || '—' },
            ],
        },
        {
            title: 'Background',
            color: '#8b5cf6',
            icon: <Briefcase size={14} />,
            items: [
                { label: 'Role', value: form.currentRole || '—' },
                { label: 'Company', value: form.company || '—' },
                { label: 'Experience', value: EXPERIENCE_LEVELS.find(l => l.value === form.yearsExp)?.label || '—' },
                { label: 'Education', value: form.education.substring(0, 50) + (form.education.length > 50 ? '…' : '') || '—' },
            ],
        },
        {
            title: 'Expertise',
            color: '#06b6d4',
            icon: <BookOpen size={14} />,
            items: [
                { label: 'Department', value: form.department || '—' },
                { label: 'Skills', value: form.skills.length > 0 ? form.skills.join(', ') : '—' },
                { label: 'Languages', value: form.teachLanguages.length > 0 ? form.teachLanguages.join(', ') : '—' },
                { label: 'Availability', value: form.availability || '—' },
            ],
        },
    ];

    return (
        <div className="fam-step">
            <div className="fam-step-header">
                <div className="fam-step-icon-wrap" style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)' }}>
                    <CheckCircle2 size={20} color="#f59e0b" />
                </div>
                <div>
                    <h3 className="fam-step-title">Review Your Application</h3>
                    <p className="fam-step-desc">Please review all information before submitting.</p>
                </div>
            </div>

            <div className="fam-review-sections">
                {reviewSections.map((sec, i) => (
                    <div key={i} className="fam-review-card" style={{ borderLeftColor: sec.color }}>
                        <div className="fam-review-card-title" style={{ color: sec.color }}>
                            {sec.icon}
                            {sec.title}
                        </div>
                        <div className="fam-review-items">
                            {sec.items.map((item, j) => (
                                <div key={j} className="fam-review-row">
                                    <span className="fam-review-label">{item.label}</span>
                                    <span className="fam-review-value">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Agreement */}
            <div className={`fam-agree-box ${errors.agreeTerms ? 'error' : ''}`}>
                <label className="fam-agree-label">
                    <div
                        className={`fam-checkbox ${form.agreeTerms ? 'checked' : ''}`}
                        onClick={() => set('agreeTerms', !form.agreeTerms)}
                    >
                        {form.agreeTerms && <Check size={12} strokeWidth={3} color="#fff" />}
                    </div>
                    <span>
                        I confirm that all information provided is accurate and I agree to the{' '}
                        <a href="#" className="fam-link">Faculty Terms & Conditions</a> and{' '}
                        <a href="#" className="fam-link">Code of Conduct</a>.
                    </span>
                </label>
                {errors.agreeTerms && <ErrorMsg msg={errors.agreeTerms} />}
            </div>

            <div className="fam-review-note">
                <AlertCircle size={13} color="#94a3b8" />
                <span>Our team will review your application within <strong>3–5 business days</strong> and contact you via email.</span>
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   SUCCESS SCREEN
══════════════════════════════════════════════════════════════════ */
const SuccessScreen = ({ onClose, form }) => (
    <motion.div
        className="fam-success"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
        <div className="fam-success-glow" />
        <motion.div
            className="fam-success-icon"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
        >
            <CheckCircle2 size={48} color="#10b981" strokeWidth={1.5} />
        </motion.div>
        <motion.h3
            className="fam-success-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
        >
            Application Submitted! 🎉
        </motion.h3>
        <motion.p
            className="fam-success-msg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
        >
            Thank you, <strong>{form.firstName}</strong>! Your faculty application has been received.
            Our team will review it and reach out to <strong>{form.email}</strong> within 3–5 business days.
        </motion.p>
        <motion.div
            className="fam-success-stats"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
        >
            {[
                { label: 'Department', value: form.department || 'General' },
                { label: 'Experience', value: EXPERIENCE_LEVELS.find(l => l.value === form.yearsExp)?.label || 'N/A' },
                { label: 'Skills', value: `${form.skills.length} selected` },
            ].map((s, i) => (
                <div key={i} className="fam-success-stat">
                    <span className="fam-success-stat-value">{s.value}</span>
                    <span className="fam-success-stat-label">{s.label}</span>
                </div>
            ))}
        </motion.div>
        <motion.button
            className="fam-success-btn no-gradient"
            onClick={onClose}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
        >
            Back to Instructors Page
        </motion.button>
    </motion.div>
);

/* ─── Shared Sub-components ─────────────────────────────────────── */
const FormField = ({ label, error, required, children }) => (
    <div className="fam-field">
        <label className="fam-label">
            {label} {required && <span className="fam-required">*</span>}
        </label>
        {children}
        {error && <ErrorMsg msg={error} />}
    </div>
);

const ErrorMsg = ({ msg }) => (
    <div className="fam-error-msg">
        <AlertCircle size={12} />
        {msg}
    </div>
);

export default FacultyApplicationModal;
