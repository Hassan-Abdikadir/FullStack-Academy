import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI } from '../../../../services/api';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Target, ImageIcon, DollarSign, CheckCircle, ChevronRight, ChevronLeft, Save, X, Plus, Video, Globe, Users, Upload, Trash2, Link as LinkIcon, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import './CreateCourse.css';
import ValidatedInput from '../../../../components/common/ValidatedInput';

export default function CreateCourse() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const [form, setForm] = useState({
        title: '',
        subtitle: '',
        department: 'Frontend',
        level: 'beginner',
        language: 'English & Somali',
        description: '',
        price: '0',
        thumbnail: '',
        promoVideoUrl: '',
        requirements: [''],
        whatYouWillLearn: [''],
        targetAudience: ['']
    });

    const handleThumbnailUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Please select a valid image file (PNG, JPG, WEBP, etc.)');
            return;
        }

        // Preview locally — but image URL must be a web link for the course to save correctly.
        // The backend cannot store base64 images (MongoDB 16MB BSON limit).
        const reader = new FileReader();
        reader.onload = () => {
            setForm(prev => ({ ...prev, thumbnail: reader.result }));
            toast('⚠️ Local preview only — please also paste the image web URL below so it saves correctly.', {
                icon: '🖼️',
                duration: 5000,
                style: { fontSize: '0.85rem' }
            });
        };
        reader.readAsDataURL(file);
    };

    const handleArrayChange = (field, index, value) => {
        const newArray = [...form[field]];
        newArray[index] = value;
        setForm({ ...form, [field]: newArray });
    };

    const addArrayItem = (field) => setForm({ ...form, [field]: [...form[field], ''] });
    const removeArrayItem = (field, index) => setForm({ ...form, [field]: form[field].filter((_, i) => i !== index) });

    const handleSubmit = async () => {
        // Validate required fields
        if (!form.title?.trim()) {
            toast.error('⚠️ Course Title is required.');
            return;
        }
        if (!form.description?.trim()) {
            toast.error('⚠️ Course Description is required.');
            return;
        }
        if (!form.department) {
            toast.error('⚠️ Please select a Category Track.');
            return;
        }

        // Warn if thumbnail is Base64 (local file) — backend can't store it
        const thumbnailToSend = (form.thumbnail && form.thumbnail.startsWith('data:'))
            ? '' // Strip base64; backend will ignore it, user is warned
            : form.thumbnail;

        setLoading(true);
        try {
            const res = await coursesAPI.create({
                ...form,
                thumbnail: thumbnailToSend,
                level: (form.level || 'beginner').toLowerCase(),
                price: parseFloat(form.price) || 0,
                requirements: form.requirements.filter(r => r.trim() !== ''),
                whatYouWillLearn: form.whatYouWillLearn.filter(w => w.trim() !== ''),
                targetAudience: form.targetAudience.filter(t => t.trim() !== '')
            });
            const courseData = res.data?.data || res.data;
            toast.success('Course framework created! 🎉 Redirecting to Curriculum Builder...');
            navigate(`/dashboard/instructor/content/${courseData._id}`);
        } catch (err) {
            const serverErr = err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to create course';
            toast.error(typeof serverErr === 'string' ? serverErr : JSON.stringify(serverErr));
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { num: 1, title: 'Basic Info', icon: <BookOpen size={18} /> },
        { num: 2, title: 'Objectives & Audience', icon: <Target size={18} /> },
        { num: 3, title: 'Media & Pricing', icon: <DollarSign size={18} /> }
    ];

    // Animation variants
    const formVariants = {
        enter: (dir) => ({ x: dir > 0 ? 30 : -30, opacity: 0 }),
        center: { x: 0, opacity: 1, transition: { duration: 0.4, type: 'spring', stiffness: 300, damping: 25 } },
        exit: (dir) => ({ x: dir < 0 ? 30 : -30, opacity: 0, transition: { duration: 0.3 } })
    };
    const [[page, direction], setPage] = useState([1, 0]);

    const changeStep = (newStep) => {
        setPage([newStep, newStep > step ? 1 : -1]);
        setStep(newStep);
    };

    return (
        <DashboardLayout title="Create New Course" fullHeight>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(6,182,212,0.07) 60%, rgba(99,102,241,0.04) 100%)', borderColor: 'rgba(16,185,129,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(16,185,129,0.18)', borderColor: 'rgba(16,185,129,0.35)', color: '#34d399' }}>
                                <Target size={12} />
                                <span>Course Studio</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Create <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Course</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Establish the <strong>foundation</strong> of your course before adding modules, video lessons, and interactive quizzes.
                            </p>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(16,185,129,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Creation Steps</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Basic Info', value: 'Step 1', icon: <BookOpen size={20} />, color: step >= 1 ? '#10b981' : 'rgba(255,255,255,0.2)' },
                                    { label: 'Objectives', value: 'Step 2', icon: <Target size={20} />, color: step >= 2 ? '#06b6d4' : 'rgba(255,255,255,0.2)' },
                                    { label: 'Media & Price', value: 'Step 3', icon: <DollarSign size={20} />, color: step >= 3 ? '#f59e0b' : 'rgba(255,255,255,0.2)' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color, background: step > i ? `${s.color}18` : 'rgba(255,255,255,0.04)', borderColor: step > i ? `${s.color}30` : 'rgba(255,255,255,0.06)' }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color, fontSize: '1.3rem' }}>{s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>PROGRESS</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#10b981' }}>Step {step} of 3</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div animate={{ width: `${((step - 1) / 2) * 100}%` }} transition={{ duration: 0.5 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #10b981, #34d399)', boxShadow: '0 0 8px rgba(16,185,129,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                <div className="cc-container">
                    {/* ── Sidebar ── */}
                    <div className="cc-sidebar">
                        <div style={{ marginBottom: 20 }}>
                            <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: 1 }}>Course Setup Progress</h3>
                        </div>

                        <div className="cc-steps">
                            {steps.map((s, index) => {
                                const isCompleted = step > s.num;
                                const isCurrent = step === s.num;
                                return (
                                    <div key={s.num} className="cc-step" onClick={() => { if(isCompleted) changeStep(s.num) }}>
                                        {/* Connector Line */}
                                        {index < steps.length - 1 && (
                                            <div className={`cc-step-line ${isCompleted ? 'active' : ''}`} />
                                        )}
                                        
                                        {/* Icon */}
                                        <div className={`cc-step-icon ${isCurrent ? 'current' : isCompleted ? 'completed' : 'pending'}`}>
                                            {isCompleted ? <CheckCircle size={18} /> : s.icon}
                                        </div>
                                        
                                        {/* Text */}
                                        <div className="cc-step-text">
                                            <div className="cc-step-num" style={{ color: isCurrent || isCompleted ? 'var(--accent-instructor)' : 'rgba(255,255,255,0.3)' }}>Step {s.num}</div>
                                            <div className="cc-step-title" style={{ color: isCurrent || isCompleted ? '#fff' : 'rgba(255,255,255,0.4)' }}>{s.title}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="cc-help-box">
                            <div className="cc-help-title"><BookOpen size={14}/> Instructor Guide</div>
                            <div className="cc-help-desc">Need tips on crafting a compelling course? Read our curriculum guides.</div>
                        </div>
                    </div>

                    {/* ── Main Form Area ── */}
                    <div className="cc-main">
                        <div className="cc-content custom-scrollbar">
                            <AnimatePresence custom={direction} mode="wait">
                                <motion.div key={step} custom={direction} variants={formVariants} initial="enter" animate="center" exit="exit" style={{ maxWidth: 680, margin: '0 auto' }}>
                                    
                                    {/* STEP 1 */}
                                    {step === 1 && (
                                        <div>
                                            <div className="cc-step-header">
                                                <h3>Primary Information</h3>
                                                <p>Start with a compelling title and accurately categorize your content.</p>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label">Course Title <span className="required">*</span></label>
                                                <ValidatedInput type="text" className="dash-input" placeholder="e.g. Fullstack React & Node.js Architecture Masterclass" value={form.title} onChange={e => setForm({...form, title: e.target.value})} maxLength={80} 
                                                    validationType="name" />
                                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', textAlign: 'right', marginTop: 6, fontWeight: 600 }}>{form.title.length}/80</div>
                                            </div>
                                            
                                            <div className="dash-form-group">
                                                <label className="dash-label">Subtitle / Tagline</label>
                                                <ValidatedInput type="text" className="dash-input" placeholder="e.g. Master modern frontend, backend APIs, databases & production deployment." value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} maxLength={140} 
                                                    validationType="name" />
                                            </div>

                                            <div className="dash-form-row">
                                                <div className="dash-form-group">
                                                    <label className="dash-label">Category Track</label>
                                                    <select className="dash-select" value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                                                        <option value="Frontend">Frontend Development</option>
                                                        <option value="Backend">Backend Engineering</option>
                                                        <option value="Databases">Databases & Architecture</option>
                                                        <option value="APIs">APIs & Microservices</option>
                                                        <option value="Mobile Development">Mobile Development</option>
                                                        <option value="Cybersecurity">Cybersecurity & SecOps</option>
                                                        <option value="AI & Machine Learning">AI & Machine Learning</option>
                                                        <option value="DevOps & Cloud">DevOps & Cloud</option>
                                                        <option value="Business & IT">Business & IT</option>
                                                    </select>
                                                </div>
                                                <div className="dash-form-group">
                                                    <label className="dash-label">Experience Level</label>
                                                    <select className="dash-select" value={form.level} onChange={e => setForm({...form, level: e.target.value})}>
                                                        <option value="beginner">Beginner Level</option>
                                                        <option value="intermediate">Intermediate Level</option>
                                                        <option value="advanced">Advanced Level</option>
                                                        <option value="all levels">All Levels (Comprehensive)</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label"><Globe size={14} style={{ display: 'inline', marginRight: 6 }} /> Teaching Language</label>
                                                <select className="dash-select" value={form.language} onChange={e => setForm({...form, language: e.target.value})}>
                                                    <option value="English & Somali">English & Somali</option>
                                                    <option value="Somali">Somali Only</option>
                                                    <option value="English">English Only</option>
                                                    <option value="Arabic & Somali">Arabic & Somali</option>
                                                </select>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label">Detailed Course Description <span className="required">*</span></label>
                                                <ValidatedInput textarea className="dash-textarea" placeholder="Provide a deep overview of what students will learn, projects they will build, and real-world skills they will acquire..." style={{ minHeight: 180 }} value={form.description} onChange={e => setForm({...form, description: e.target.value})} 
                                                    validationType="name" />
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 2 */}
                                    {step === 2 && (
                                        <div>
                                            <div className="cc-step-header">
                                                <h3>Objectives & Target Audience</h3>
                                                <p>Specify key skills gained, prerequisites, and who should enroll.</p>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label"><Target size={14} style={{ display: 'inline', marginRight: 6 }} /> What You Will Learn (Objectives)</label>
                                                <AnimatePresence>
                                                    {form.whatYouWillLearn.map((item, index) => (
                                                        <motion.div key={`learn-${index}`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="cc-array-item">
                                                            <ValidatedInput type="text" className="dash-input" placeholder="e.g. Build production-ready GraphQL & REST APIs" value={item} onChange={e => handleArrayChange('whatYouWillLearn', index, e.target.value)} 
                                                                validationType="name" />
                                                            {form.whatYouWillLearn.length > 1 && (
                                                                <button type="button" className="cc-array-remove" onClick={() => removeArrayItem('whatYouWillLearn', index)}><X size={16} /></button>
                                                            )}
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                                <button type="button" className="cc-array-add" onClick={() => addArrayItem('whatYouWillLearn')}><Plus size={14}/> Add Learning Objective</button>
                                            </div>

                                            <div className="dash-form-group" style={{ marginTop: 32 }}>
                                                <label className="dash-label"><Users size={14} style={{ display: 'inline', marginRight: 6 }} /> Target Audience (Who is this course for?)</label>
                                                <AnimatePresence>
                                                    {form.targetAudience.map((item, index) => (
                                                        <motion.div key={`aud-${index}`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="cc-array-item">
                                                            <ValidatedInput type="text" className="dash-input" placeholder="e.g. Aspiring Fullstack Engineers looking to master production code" value={item} onChange={e => handleArrayChange('targetAudience', index, e.target.value)} 
                                                                validationType="name" />
                                                            {form.targetAudience.length > 1 && (
                                                                <button type="button" className="cc-array-remove" onClick={() => removeArrayItem('targetAudience', index)}><X size={16} /></button>
                                                            )}
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                                <button type="button" className="cc-array-add" onClick={() => addArrayItem('targetAudience')}><Plus size={14}/> Add Target Audience Item</button>
                                            </div>

                                            <div className="dash-form-group" style={{ marginTop: 32 }}>
                                                <label className="dash-label">Requirements / Prerequisites</label>
                                                <AnimatePresence>
                                                    {form.requirements.map((item, index) => (
                                                        <motion.div key={`req-${index}`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="cc-array-item">
                                                            <ValidatedInput type="text" className="dash-input" placeholder="e.g. Basic understanding of JavaScript and HTML" value={item} onChange={e => handleArrayChange('requirements', index, e.target.value)} 
                                                                validationType="name" />
                                                            {form.requirements.length > 1 && (
                                                                <button type="button" className="cc-array-remove" onClick={() => removeArrayItem('requirements', index)}><X size={16} /></button>
                                                            )}
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                                <button type="button" className="cc-array-add" onClick={() => addArrayItem('requirements')}><Plus size={14}/> Add Requirement</button>
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 3 */}
                                    {step === 3 && (
                                        <div>
                                            <div className="cc-step-header">
                                                <h3>Media & Pricing</h3>
                                                <p>Make your course visually engaging with a thumbnail, video trailer, and price.</p>
                                            </div>

                                            <div className="dash-form-group">
                                                <label className="dash-label">
                                                    <ImageIcon size={14} style={{ display: 'inline', marginRight: 6 }} /> 
                                                    Course Thumbnail (Upload File or Enter Image Link)
                                                </label>

                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                                    {/* Preview & Controls */}
                                                    <div className="cc-media-wrap" style={{ alignItems: 'flex-start' }}>
                                                        {/* Live Preview Container */}
                                                        <div className="cc-media-preview" style={{ width: 180, height: 105, border: '2px dashed rgba(99,102,241,0.3)', background: 'rgba(15,23,42,0.6)', position: 'relative' }}>
                                                            {form.thumbnail ? (
                                                                <>
                                                                    <img 
                                                                        src={form.thumbnail} 
                                                                        alt="Course Preview" 
                                                                        className="cc-media-img" 
                                                                        onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setForm({ ...form, thumbnail: '' })}
                                                                        style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: '50%', background: 'rgba(244,63,94,0.85)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.5)' }}
                                                                        title="Remove Image"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <div style={{ textAlign: 'center', padding: 12 }}>
                                                                    <ImageIcon size={28} style={{ color: 'rgba(255,255,255,0.3)', marginBottom: 4 }} />
                                                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>No Image Selected</div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                                            {/* Local Computer File Upload Button */}
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                                                <input
                                                                    type="file"
                                                                    id="thumbnail-file-input"
                                                                    accept="image/*"
                                                                    style={{ display: 'none' }}
                                                                    onChange={handleThumbnailUpload}
                                                                />
                                                                <label 
                                                                    htmlFor="thumbnail-file-input" 
                                                                    className="dash-btn-outline" 
                                                                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 18px', fontSize: '0.85rem', fontWeight: 700, borderRadius: 12, border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.12)', color: '#a5b4fc' }}
                                                                >
                                                                    <Upload size={16} /> Choose Image from Local Computer
                                                                </label>
                                                                {form.thumbnail && (
                                                                    <button 
                                                                        type="button" 
                                                                        className="dash-btn-outline" 
                                                                        style={{ padding: '10px 14px', fontSize: '0.82rem', color: '#f87171', borderColor: 'rgba(244,63,94,0.3)' }}
                                                                        onClick={() => setForm({ ...form, thumbnail: '' })}
                                                                    >
                                                                        <Trash2 size={14} /> Clear
                                                                    </button>
                                                                )}
                                                            </div>

                                                            {/* Web URL / Image Link Input */}
                                                            <div>
                                                                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', marginBottom: 6 }}>OR PASTE IMAGE WEB URL (REQUIRED TO SAVE):</div>
                                                                <div style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                                                                    <Info size={14} style={{ color: '#f59e0b', flexShrink: 0, marginTop: 2 }} />
                                                                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>Local files are for preview only. Paste a public image URL (e.g. from Unsplash, Imgur, Cloudinary) so your thumbnail saves to the database.</span>
                                                                </div>
                                                                <div style={{ position: 'relative' }}>
                                                                    <LinkIcon size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                                                                    <input
                                                                        type="text"
                                                                        className="dash-input"
                                                                        placeholder="https://images.unsplash.com/photo-... or paste image URL"
                                                                        value={(form.thumbnail && form.thumbnail.startsWith('data:')) ? '' : form.thumbnail}
                                                                        onChange={e => setForm({...form, thumbnail: e.target.value})}
                                                                        style={{ paddingLeft: 42 }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="dash-form-group" style={{ marginTop: 24 }}>
                                                <label className="dash-label"><Video size={14} style={{ display: 'inline', marginRight: 6 }} /> Promo Video Trailer URL (Optional Preview Video)</label>
                                                <ValidatedInput type="url" className="dash-input" placeholder="https://www.youtube.com/watch?v=zJSY8tbf_ys" value={form.promoVideoUrl} onChange={e => setForm({...form, promoVideoUrl: e.target.value})} 
                                                    validationType="name" />
                                            </div>

                                            <div className="dash-form-group" style={{ marginTop: 32 }}>
                                                <label className="dash-label">Pricing (USD) <span className="required">*</span></label>
                                                <div style={{ position: 'relative', maxWidth: 240 }}>
                                                    <DollarSign size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }}/>
                                                    <ValidatedInput type="text" className="dash-input" 
                                                        validationType="decimal"
                                                        style={{ paddingLeft: 46, fontSize: '1.25rem', fontWeight: 900, color: 'var(--accent-instructor)' }} 
                                                        value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
                                                </div>
                                                <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: 8, fontWeight: 600 }}>Set price to 0 for a 100% Free Course.</p>
                                            </div>

                                            <div className="cc-complete-box" style={{ marginTop: 32 }}>
                                                <div className="cc-complete-icon"><CheckCircle size={28} /></div>
                                                <div className="cc-complete-text">
                                                    <h4>Ready to Initialize Curriculum!</h4>
                                                    <p>Saving this step creates the course structure. You will be redirected to the Curriculum Builder to add Sections, Video Lessons, Resources, and Quizzes.</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Footer Controls */}
                        <div className="cc-footer">
                            <button className="dash-btn-outline cc-btn-back" onClick={() => { if(step>1) changeStep(step-1) }} style={{ visibility: step === 1 ? 'hidden' : 'visible' }}>
                                <ChevronLeft size={16} /> Previous Step
                            </button>
                            
                            {step < steps.length ? (
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="dash-btn-primary cc-btn-next" style={{ background: 'var(--accent-instructor)' }} onClick={() => changeStep(step+1)}>
                                    Continue to {steps[step].title} <ChevronRight size={16} />
                                </motion.button>
                            ) : (
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="dash-btn-primary cc-btn-save" onClick={handleSubmit} disabled={loading}>
                                    {loading ? <span className="premium-spinner" style={{ width: 16, height: 16 }} /> : <><Save size={16}/> Create & Build Curriculum</>}
                                </motion.button>
                            )}
                        </div>
                    </div>
                </div>

            </motion.div>
        </DashboardLayout>
    );
}

