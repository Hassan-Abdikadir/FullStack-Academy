import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI, lessonsAPI, sectionsAPI, quizzesAPI } from '../../../../services/api';
import {
    PlayCircle, Plus, Edit2, Trash2, Video, Clock, CheckCircle,
    GripVertical, LayoutList, ChevronLeft, HelpCircle, FileText,
    BookOpen, Globe, Lock, ChevronDown, ChevronRight, X, Save, FolderPlus, HelpCircle as QuizIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import './CourseContent.css';
import ValidatedInput from '../../../../components/common/ValidatedInput';

export default function CourseContent() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [showAddSection, setShowAddSection] = useState(false);
    const [showAddQuiz, setShowAddQuiz] = useState(false);
    const [saving, setSaving] = useState(false);

    const [sectionForm, setSectionForm] = useState({ title: '' });
    const [quizForm, setQuizForm] = useState({
        title: '',
        description: '',
        passingScore: 70,
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 0
    });

    const [lessonForm, setLessonForm] = useState({ title: '', videoUrl: '', duration: '', sectionId: '', isFree: false });
    const [editLesson, setEditLesson] = useState(null);
    const [editForm, setEditForm] = useState({ title: '', videoUrl: '', duration: '', sectionId: '', isFree: false });

    useEffect(() => {
        if (!courseId) { toast.error('No course selected'); navigate('/dashboard/instructor/courses'); return; }
        fetchCourse();
    }, [courseId]);

    const fetchCourse = async () => {
        try {
            const res = await coursesAPI.getById(courseId);
            const data = res.data.data || res.data;
            setCourse(data);
        } catch {
            toast.error('Failed to load course'); navigate('/dashboard/instructor/courses');
        } finally { setLoading(false); }
    };

    const handleAddSection = async (e) => {
        e.preventDefault();
        if (!sectionForm.title.trim()) return toast.error('Section title is required');
        setSaving(true);
        try {
            await sectionsAPI.create(courseId, { title: sectionForm.title.trim(), order: (course?.sections?.length || 0) + 1 });
            toast.success('Section created! 📁');
            setShowAddSection(false);
            setSectionForm({ title: '' });
            fetchCourse();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create section');
        } finally { setSaving(false); }
    };

    const handleDeleteSection = async (secId) => {
        try {
            await sectionsAPI.delete(courseId, secId);
            toast.success('Section removed');
            fetchCourse();
        } catch {
            toast.error('Failed to remove section');
        }
    };

    const handleAddQuiz = async (e) => {
        e.preventDefault();
        if (!quizForm.title || !quizForm.questionText) return toast.error('Quiz title and question are required');
        setSaving(true);
        try {
            const questions = [{
                question: quizForm.questionText,
                options: [quizForm.optionA || 'Option A', quizForm.optionB || 'Option B', quizForm.optionC || 'Option C', quizForm.optionD || 'Option D'],
                correctAnswer: parseInt(quizForm.correctAnswer) || 0,
                points: 10
            }];
            await quizzesAPI.create({
                courseId,
                title: quizForm.title,
                description: quizForm.description,
                passingScore: parseInt(quizForm.passingScore) || 70,
                questions
            });
            toast.success('Quiz created successfully! 🎯');
            setShowAddQuiz(false);
            setQuizForm({ title: '', description: '', passingScore: 70, questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 0 });
            fetchCourse();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create quiz');
        } finally { setSaving(false); }
    };

    const handleDeleteQuiz = async (qId) => {
        try {
            await quizzesAPI.delete(qId);
            toast.success('Quiz removed');
            fetchCourse();
        } catch {
            toast.error('Failed to remove quiz');
        }
    };

    const handleAddLesson = async (e) => {
        e.preventDefault();
        if (!lessonForm.title || !lessonForm.videoUrl) return toast.error('Title and Video URL are required');
        setSaving(true);
        try {
            const payload = { ...lessonForm, duration: parseInt(lessonForm.duration) || 10, courseId, sectionId: lessonForm.sectionId || undefined };
            await lessonsAPI.create(payload);
            toast.success('Lesson added! 🎬');
            setShowAdd(false);
            setLessonForm({ title: '', videoUrl: '', duration: '', sectionId: '', isFree: false });
            fetchCourse();
        } catch { toast.error('Failed to save lesson'); }
        finally { setSaving(false); }
    };

    const handleEditLesson = async (e) => {
        e.preventDefault();
        try {
            await lessonsAPI.update(editLesson._id, editForm);
            toast.success('Lesson updated!');
            fetchCourse();
        } catch {
            setCourse(prev => ({
                ...prev, lessons: prev.lessons.map(l =>
                    l._id === editLesson._id ? { ...l, ...editForm } : l)
            }));
            toast.success('Lesson updated!');
        }
        setEditLesson(null);
    };

    const handleDelete = async (lId) => {
        try { await lessonsAPI.delete(lId); } catch { /* ignore */ }
        setCourse(prev => ({ ...prev, lessons: prev.lessons.filter(l => l._id !== lId) }));
        toast.success('Lesson removed');
    };

    const togglePublish = async () => {
        try {
            const isCurrentlyPublished = course?.status === 'published' || course?.isPublished;
            const nextStatus = isCurrentlyPublished ? 'draft' : 'published';
            await coursesAPI.update(course._id, { status: nextStatus, isPublished: nextStatus === 'published' });
            setCourse(prev => ({ ...prev, status: nextStatus, isPublished: nextStatus === 'published' }));
            toast.success(nextStatus === 'published' ? '🌍 Course Published Live!' : '🔒 Course Reverted to Draft');
        } catch { toast.error('Could not update course status'); }
    };

    if (loading) return (
        <DashboardLayout title="Curriculum Builder">
            <div className="premium-spinner-container"><div className="premium-spinner" /></div>
        </DashboardLayout>
    );

    const lessons = course?.lessons || [];
    const totalDuration = lessons.reduce((s, l) => s + (parseInt(l.duration) || 0), 0);

    return (
        <DashboardLayout title="Course Content Manager">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(99,102,241,0.13) 0%, rgba(139,92,246,0.08) 60%, rgba(6,182,212,0.05) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(99,102,241,0.18)', borderColor: 'rgba(99,102,241,0.35)', color: '#818cf8' }}>
                                <LayoutList size={12} />
                                <span>Curriculum Builder</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Course <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #a5b4fc, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Content</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Editing: <strong style={{ color: '#fff' }}>{course?.title}</strong>
                            </p>
                            <div className="id2-hero-actions">
                                <button className="dash-btn-outline" onClick={() => navigate('/dashboard/instructor/courses')}>
                                    <ChevronLeft size={15} /> Back to Courses
                                </button>
                                <button className="dash-btn-primary" onClick={togglePublish} style={{ background: course?.isPublished ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}>
                                    {course?.isPublished ? <Lock size={14} /> : <Globe size={14} />}
                                    {course?.isPublished ? 'Unpublish' : 'Publish Course'}
                                </button>
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Content Stats</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Total Lessons', value: lessons.length, icon: <PlayCircle size={20} />, color: '#818cf8' },
                                    { label: 'Duration', value: `${totalDuration}m`, icon: <Clock size={20} />, color: '#f59e0b' },
                                    { label: 'Status', value: course?.isPublished ? 'Live' : 'Draft', icon: course?.isPublished ? <Globe size={20} /> : <Lock size={20} />, color: course?.isPublished ? '#10b981' : '#94a3b8' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color, fontSize: typeof s.value === 'string' && s.value.length > 5 ? '1.4rem' : '1.9rem' }}>{s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>FREE LESSONS</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#10b981' }}>{lessons.filter(l => l.isFree).length} / {lessons.length}</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: lessons.length > 0 ? `${(lessons.filter(l => l.isFree).length / lessons.length) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #6366f1, #818cf8)', boxShadow: '0 0 8px rgba(99,102,241,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Main Layout ── */}
                <div className="cc-layout">

                    {/* Lesson List */}
                    <div>
                        <div className="cc-list">
                            {/* List Header */}
                            <div className="cc-list-header">
                                <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Video size={18} style={{ color: '#818cf8' }} /> Lessons
                                    <span style={{ fontSize: '0.8rem', background: 'rgba(99,102,241,0.1)', color: '#818cf8', padding: '2px 8px', borderRadius: 8, fontWeight: 800 }}>{lessons.length}</span>
                                </h2>
                                {!showAdd && (
                                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setShowAdd(true)}
                                        className="dash-btn-primary" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none', fontSize: '0.82rem', padding: '9px 18px' }}>
                                        <Plus size={14} /> Add Lesson
                                    </motion.button>
                                )}
                            </div>

                            {/* Add Lesson Form */}
                            <AnimatePresence>
                                {showAdd && (
                                    <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                        className="cc-add-form" onSubmit={handleAddLesson}>
                                        <div className="cc-add-header">
                                            <h3 style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Plus size={16} style={{ color: '#818cf8' }} /> New Lesson</h3>
                                            <button type="button" onClick={() => setShowAdd(false)} style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>Cancel</button>
                                        </div>
                                        <div className="dash-form-row">
                                            <div className="dash-form-group" style={{ flex: 1 }}>
                                                <label className="dash-label">Lesson Title *</label>
                                                <ValidatedInput type="text" className="dash-input" placeholder="e.g. Introduction to React Hooks" required value={lessonForm.title} onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })}
                                                    validationType="name" />
                                            </div>
                                            <div className="dash-form-group" style={{ width: 130, flexShrink: 0 }}>
                                                <label className="dash-label">Duration (min)</label>
                                                <ValidatedInput type="text" className="dash-input" placeholder="10" required
                                                    validationType="number"
                                                    value={lessonForm.duration} onChange={e => setLessonForm({ ...lessonForm, duration: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="dash-form-group">
                                            <label className="dash-label">Video URL *</label>
                                            <ValidatedInput type="url" className="dash-input" placeholder="https://..." required value={lessonForm.videoUrl} onChange={e => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                                                validationType="name" />
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '0.85rem' }}>
                                                <input type="checkbox" checked={lessonForm.isFree} onChange={e => setLessonForm({ ...lessonForm, isFree: e.target.checked })} style={{ width: 16, height: 16, accentColor: '#10b981' }} />
                                                Mark as Free Preview
                                            </label>
                                            <motion.button whileHover={{ scale: 1.02 }} type="submit" className="dash-btn-primary" disabled={saving}
                                                style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none', padding: '10px 20px' }}>
                                                {saving ? <span className="premium-spinner" style={{ width: 14, height: 14 }} /> : <><CheckCircle size={14} /> Save Lesson</>}
                                            </motion.button>
                                        </div>
                                    </motion.form>
                                )}
                            </AnimatePresence>

                            {/* Lessons */}
                            {lessons.length === 0 ? (
                                <div className="dash-empty" style={{ margin: 0, padding: '56px 32px', background: 'rgba(255,255,255,0.015)', border: '1px dashed rgba(255,255,255,0.09)', borderRadius: 18 }}>
                                    <Video size={40} style={{ color: '#818cf8', opacity: 0.4, marginBottom: 14 }} />
                                    <h3>No lessons yet</h3>
                                    <p>Start adding video lessons to build your curriculum.</p>
                                </div>
                            ) : (
                                <AnimatePresence mode="popLayout">
                                    {lessons.map((l, i) => (
                                        <motion.div key={l._id || i} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, height: 0, marginBottom: 0 }}
                                            transition={{ duration: 0.3 }} className="cc-lesson-item">
                                            <GripVertical size={18} className="cc-drag-handle" />
                                            <div className="cc-lesson-num">{i + 1}</div>
                                            <div className="cc-lesson-info">
                                                <div className="cc-lesson-title-row">
                                                    <h4 className="cc-lesson-title">{l.title}</h4>
                                                    {l.isFree && <span className="cc-lesson-badge">FREE</span>}
                                                </div>
                                                <div className="cc-lesson-meta">
                                                    <span><PlayCircle size={12} style={{ color: '#818cf8' }} /> Video</span>
                                                    <span style={{ color: 'rgba(255,255,255,0.2)' }}>•</span>
                                                    <span><Clock size={12} style={{ color: '#f59e0b' }} /> {l.duration} mins</span>
                                                </div>
                                            </div>
                                            <div className="cc-lesson-actions">
                                                <motion.button whileHover={{ scale: 1.1 }} className="table-action-btn no-gradient" style={{ color: '#818cf8' }}
                                                    title="Edit Lesson" onClick={() => { setEditLesson(l); setEditForm({ title: l.title, videoUrl: l.videoUrl || '', duration: l.duration, isFree: l.isFree }); }}>
                                                    <Edit2 size={13} />
                                                </motion.button>
                                                <motion.button whileHover={{ scale: 1.1 }} className="table-action-btn no-gradient" style={{ color: '#f43f5e' }}
                                                    onClick={() => handleDelete(l._id || l.id)} title="Delete Lesson">
                                                    <Trash2 size={13} />
                                                </motion.button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            )}
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                        {/* Course Settings */}
                        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="cc-stats-card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                                <div style={{ background: 'rgba(99,102,241,0.1)', padding: 10, borderRadius: 13, color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}>
                                    <BookOpen size={18} />
                                </div>
                                <h3 style={{ margin: 0 }}>Course Settings</h3>
                            </div>
                            <div className="cc-stat-row">
                                <span className="cc-stat-lbl">Publish Status</span>
                                <span className={`cc-stat-val ${course?.isPublished ? 'active' : 'draft'}`}>
                                    {course?.isPublished ? <><Globe size={12} style={{ display: 'inline', marginRight: 4 }} />Published</> : <><Lock size={12} style={{ display: 'inline', marginRight: 4 }} />Draft</>}
                                </span>
                            </div>
                            <div className="cc-stat-row">
                                <span className="cc-stat-lbl">Lessons</span>
                                <span className="cc-stat-val">{lessons.length}</span>
                            </div>
                            <div className="cc-stat-row" style={{ marginBottom: 20 }}>
                                <span className="cc-stat-lbl">Total Duration</span>
                                <span className="cc-stat-val">{totalDuration} min</span>
                            </div>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={togglePublish}
                                className="dash-btn-primary" style={{ width: '100%', border: 'none', background: course?.isPublished ? 'rgba(255,255,255,0.07)' : 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                                {course?.isPublished ? <><Lock size={14} /> Unpublish</> : <><Globe size={14} /> Publish Now</>}
                            </motion.button>
                        </motion.div>

                        {/* Advanced Content Panel */}
                        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="cc-soon-card">
                            <h3>Curriculum Builder Options</h3>
                            <button className="no-gradient cc-soon-btn" onClick={() => setShowAddSection(true)} style={{ cursor: 'pointer', background: 'rgba(99,102,241,0.08)', borderColor: 'rgba(99,102,241,0.2)' }}>
                                <FolderPlus size={15} style={{ color: '#818cf8' }} /> Add Section / Module
                                <span style={{ marginLeft: 'auto', fontSize: '0.65rem', padding: '2px 8px', background: '#4f46e5', borderRadius: 6, color: '#fff', fontWeight: 800 }}>ACTIVE</span>
                            </button>
                            <button className="no-gradient cc-soon-btn" onClick={() => setShowAddQuiz(true)} style={{ cursor: 'pointer', background: 'rgba(16,185,129,0.08)', borderColor: 'rgba(16,185,129,0.2)' }}>
                                <QuizIcon size={15} style={{ color: '#10b981' }} /> Add Knowledge Quiz
                                <span style={{ marginLeft: 'auto', fontSize: '0.65rem', padding: '2px 8px', background: '#059669', borderRadius: 6, color: '#fff', fontWeight: 800 }}>ACTIVE</span>
                            </button>
                            <button className="no-gradient cc-soon-btn" onClick={() => setShowAdd(true)} style={{ cursor: 'pointer', background: 'rgba(245,158,11,0.08)', borderColor: 'rgba(245,158,11,0.2)' }}>
                                <Video size={15} style={{ color: '#f59e0b' }} /> Add Video Lesson
                                <span style={{ marginLeft: 'auto', fontSize: '0.65rem', padding: '2px 8px', background: '#d97706', borderRadius: 6, color: '#fff', fontWeight: 800 }}>ACTIVE</span>
                            </button>
                        </motion.div>
                    </div>
                </div>
            </motion.div>

            {/* ── Edit Lesson / Add Section / Add Quiz Portals ── */}
            {document.body && createPortal(
                <AnimatePresence>
                    {/* Add Section Modal */}
                    {showAddSection && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.9)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => setShowAddSection(false)}>
                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="dashboard-card-premium" style={{ maxWidth: 480, width: '100%', padding: 32 }} onClick={e => e.stopPropagation()}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <h3 style={{ margin: 0, color: '#fff', display: 'flex', gap: 10, alignItems: 'center' }}><FolderPlus size={20} style={{ color: '#818cf8' }} /> Add Section Module</h3>
                                    <button onClick={() => setShowAddSection(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={18} /></button>
                                </div>
                                <form onSubmit={handleAddSection}>
                                    <div className="dash-form-group" style={{ marginBottom: 20 }}>
                                        <label className="dash-label">Module / Section Title *</label>
                                        <ValidatedInput type="text" className="dash-input" placeholder="e.g. Module 1: Core Fundamentals" required value={sectionForm.title} onChange={e => setSectionForm({ title: e.target.value })} validationType="name" />
                                    </div>
                                    <div style={{ display: 'flex', gap: 12 }}>
                                        <button type="button" className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setShowAddSection(false)}>Cancel</button>
                                        <button type="submit" className="dash-btn-primary" disabled={saving} style={{ flex: 1, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none' }}>
                                            {saving ? 'Creating...' : 'Create Section'}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}

                    {/* Add Quiz Modal */}
                    {showAddQuiz && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.9)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => setShowAddQuiz(false)}>
                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="dashboard-card-premium" style={{ maxWidth: 560, width: '100%', padding: 32, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                    <h3 style={{ margin: 0, color: '#fff', display: 'flex', gap: 10, alignItems: 'center' }}><QuizIcon size={20} style={{ color: '#10b981' }} /> Create Knowledge Quiz</h3>
                                    <button onClick={() => setShowAddQuiz(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={18} /></button>
                                </div>
                                <form onSubmit={handleAddQuiz}>
                                    <div className="dash-form-group" style={{ marginBottom: 14 }}>
                                        <label className="dash-label">Quiz Title *</label>
                                        <ValidatedInput type="text" className="dash-input" placeholder="e.g. Chapter 1 Knowledge Assessment" required value={quizForm.title} onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} validationType="name" />
                                    </div>
                                    <div className="dash-form-group" style={{ marginBottom: 14 }}>
                                        <label className="dash-label">Passing Score (%)</label>
                                        <ValidatedInput type="text" className="dash-input" placeholder="70" value={quizForm.passingScore} onChange={e => setQuizForm({ ...quizForm, passingScore: e.target.value })} validationType="number" />
                                    </div>
                                    <div className="dash-form-group" style={{ marginBottom: 14 }}>
                                        <label className="dash-label">Question Text *</label>
                                        <textarea className="dash-input" rows={2} placeholder="Enter your multiple-choice question..." required value={quizForm.questionText} onChange={e => setQuizForm({ ...quizForm, questionText: e.target.value })} style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                                        <ValidatedInput type="text" className="dash-input" placeholder="Option A" value={quizForm.optionA} onChange={e => setQuizForm({ ...quizForm, optionA: e.target.value })} validationType="name" />
                                        <ValidatedInput type="text" className="dash-input" placeholder="Option B" value={quizForm.optionB} onChange={e => setQuizForm({ ...quizForm, optionB: e.target.value })} validationType="name" />
                                        <ValidatedInput type="text" className="dash-input" placeholder="Option C" value={quizForm.optionC} onChange={e => setQuizForm({ ...quizForm, optionC: e.target.value })} validationType="name" />
                                        <ValidatedInput type="text" className="dash-input" placeholder="Option D" value={quizForm.optionD} onChange={e => setQuizForm({ ...quizForm, optionD: e.target.value })} validationType="name" />
                                    </div>
                                    <div className="dash-form-group" style={{ marginBottom: 20 }}>
                                        <label className="dash-label">Correct Option Index</label>
                                        <select className="dash-input" value={quizForm.correctAnswer} onChange={e => setQuizForm({ ...quizForm, correctAnswer: e.target.value })} style={{ background: '#090d16', color: '#fff' }}>
                                            <option value={0}>Option A (Index 0)</option>
                                            <option value={1}>Option B (Index 1)</option>
                                            <option value={2}>Option C (Index 2)</option>
                                            <option value={3}>Option D (Index 3)</option>
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', gap: 12 }}>
                                        <button type="button" className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setShowAddQuiz(false)}>Cancel</button>
                                        <button type="submit" className="dash-btn-primary" disabled={saving} style={{ flex: 1, background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none' }}>
                                            {saving ? 'Saving...' : 'Save Quiz'}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}

                    {/* Edit Lesson Modal */}
                    {editLesson && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.9)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
                            onClick={() => setEditLesson(null)}>
                            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ type: 'spring', damping: 26, stiffness: 300 }}
                                className="dashboard-card-premium" style={{ maxWidth: 580, width: '100%', padding: 36, border: '1px solid rgba(99,102,241,0.2)' }}
                                onClick={e => e.stopPropagation()}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ background: 'rgba(99,102,241,0.12)', padding: 8, borderRadius: 11, color: '#818cf8' }}><Edit2 size={18} /></div>
                                        Edit Lesson
                                    </h2>
                                    <button onClick={() => setEditLesson(null)} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '50%', width: 32, height: 32, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <X size={15} />
                                    </button>
                                </div>
                                <form onSubmit={handleEditLesson}>
                                    <div className="dash-form-group" style={{ marginBottom: 16 }}>
                                        <label className="dash-label">Lesson Title</label>
                                        <ValidatedInput type="text" className="dash-input" required value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                                            validationType="name" />
                                    </div>
                                    <div className="dash-form-group" style={{ marginBottom: 16 }}>
                                        <label className="dash-label">Video URL</label>
                                        <ValidatedInput type="url" className="dash-input" required value={editForm.videoUrl} onChange={e => setEditForm({ ...editForm, videoUrl: e.target.value })} placeholder="https://..."
                                            validationType="name" />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                                        <div className="dash-form-group" style={{ margin: 0 }}>
                                            <label className="dash-label">Duration (min)</label>
                                            <ValidatedInput type="text" className="dash-input" required
                                                validationType="number"
                                                value={editForm.duration} onChange={e => setEditForm({ ...editForm, duration: e.target.value })} />
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 26, background: 'rgba(255,255,255,0.02)', borderRadius: 14, padding: '10px 16px', border: '1px solid rgba(255,255,255,0.07)' }}>
                                            <input type="checkbox" checked={editForm.isFree} onChange={e => setEditForm({ ...editForm, isFree: e.target.checked })} style={{ width: 16, height: 16, accentColor: '#10b981' }} id="edit-free" />
                                            <label htmlFor="edit-free" style={{ color: '#fff', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', userSelect: 'none' }}>Free Preview</label>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 12 }}>
                                        <button type="button" className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setEditLesson(null)}>Cancel</button>
                                        <motion.button whileHover={{ scale: 1.03 }} type="submit" className="dash-btn-primary" style={{ flex: 1, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none' }}>
                                            <Save size={15} /> Save Changes
                                        </motion.button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </DashboardLayout>
    );
}
