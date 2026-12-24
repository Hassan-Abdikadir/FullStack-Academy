import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI, instructorAPI, quizzesAPI, scoresAPI } from '../../../../services/api';
import {
    HelpCircle, Plus, Search, Edit2, Trash2, X, Clock,
    CheckCircle, BookOpen, BrainCircuit,
    Users, TrendingUp, Award, Eye, Trophy, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import './Quizzes.css';
import CreateQuizModal from './CreateQuizModal';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

export default function Quizzes() {
    const [courses, setCourses] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    // Modals & States
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editQuiz, setEditQuiz] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [resultsQuiz, setResultsQuiz] = useState(null);
    const [quizScores, setQuizScores] = useState([]);
    const [loadingScores, setLoadingScores] = useState(false);

    // Fetch Content
    const fetchContent = useCallback(async () => {
        try {
            setLoading(true);
            const crsRes = await coursesAPI.getMyCourses();
            const myCrss = crsRes.data?.data || crsRes.data || [];
            setCourses(myCrss);

            // For now, load quizzes by fetching for each course or if backend provides 'getAllMyQuizzes'
            // We use the first method to fetch by courses:
            // Fetch quizzes for all courses in parallel
            const quizPromises = myCrss.map(c =>
                instructorAPI.getQuizzes(c._id)
                    .then(res => {
                        const courseQz = res.data?.data || res.data || [];
                        courseQz.forEach(q => q.courseName = c.title);
                        return courseQz;
                    })
                    .catch(() => [])
            );
            const allQzArrays = await Promise.all(quizPromises);
            const allQz = allQzArrays.flat();
            setQuizzes(allQz);
        } catch (err) {
            toast.error('Failed to load quizzes');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchContent(); }, [fetchContent]);

    // ── Stats ──
    const totalCompleted = quizzes.reduce((s, q) => s + (q.completions || 0), 0);
    const activeCount = quizzes.filter(q => q.status === 'Active' || q.isPublished).length;

    // Calculate true average score across all quizzes
    const completedQuizzes = quizzes.filter(q => (q.completions || 0) > 0);
    const avgScore = completedQuizzes.length > 0
        ? Math.round(completedQuizzes.reduce((s, q) => s + (q.avgScore || 0), 0) / completedQuizzes.length)
        : 0;

    const exportColumns = [
        { header: 'Quiz Title', key: 'title' },
        { header: 'Course', key: q => q.courseName || q.course },
        { header: 'Questions', key: q => q.questions?.length || 0 },
        { header: 'Time Limit (m)', key: q => q.timeLimit || 15 },
        { header: 'Completions', key: q => q.completions || 0 },
        { header: 'Status', key: q => q.status || (q.isPublished ? 'Active' : 'Draft') },
    ];

    // ── Filtering ──
    const filtered = useMemo(() => quizzes.filter(q => {
        const title = (q.title || '').toLowerCase();
        const crs = (q.courseName || '').toLowerCase();
        const matchSearch = title.includes(search.toLowerCase()) || crs.includes(search.toLowerCase());
        const qStatus = q.status || (q.isPublished ? 'Active' : 'Draft');
        const matchFilter = filterStatus === 'All' || qStatus === filterStatus;
        return matchSearch && matchFilter;
    }), [quizzes, search, filterStatus]);


    // ── Open create ──
    const openCreate = () => {
        setEditQuiz(null);
        setShowCreateModal(true);
    };

    // ── Open edit ──
    const openEdit = (quiz) => {
        setEditQuiz(quiz);
        setShowCreateModal(true);
    };

    // ── Open results ──
    const openResults = async (quiz) => {
        setResultsQuiz(quiz);
        setLoadingScores(true);
        try {
            const res = await scoresAPI.getByQuiz(quiz._id || quiz.id);
            setQuizScores(res.data?.data || res.data || []);
        } catch {
            // Fallback: show empty
            setQuizScores([]);
        } finally {
            setLoadingScores(false);
        }
    };

    // ── Save (create or edit) ──
    const handleSave = async (payload) => {
        try {
            if (editQuiz) {
                await quizzesAPI.update(editQuiz._id || editQuiz.id, payload);
                toast.success('Quiz updated successfully! ');
            } else {
                await instructorAPI.createQuiz(payload);
                toast.success('Quiz published successfully! ');
            }
            fetchContent();
            setShowCreateModal(false);
            setEditQuiz(null);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving quiz');
        }
    };

    // ── Delete ──
    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await instructorAPI.deleteQuiz(deleteTarget._id || deleteTarget.id);
            setQuizzes(quizzes.filter(q => (q._id || q.id) !== (deleteTarget._id || deleteTarget.id)));
            toast.success(`Quiz deleted.`);
        } catch (err) {
            toast.error('Delete failed');
        } finally {
            setDeleteTarget(null);
        }
    };

    const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.07 } } };
    const item = { hidden: { opacity: 0, y: 20, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1 } };

    return (
        <DashboardLayout title="Quizzes Management">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(217,119,6,0.07) 60%, rgba(251,191,36,0.04) 100%)', borderColor: 'rgba(245,158,11,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, 25, 0], y: [0, -15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(245,158,11,0.18)', borderColor: 'rgba(245,158,11,0.35)', color: '#fbbf24' }}>
                                <BrainCircuit size={12} />
                                <span>Assessments</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Quizzes & <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Tests</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Test knowledge, challenge <strong>students</strong>, and track their performance instantly.
                            </p>
                            <div className="id2-hero-actions">
                                <button className="dash-btn-primary" onClick={openCreate} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none' }}>
                                    <Plus size={16} /> Build New Quiz
                                </button>
                                <ExportMenu 
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Quizzes')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Quizzes', 'Instructor Quizzes Report')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Quizzes')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Quizzes')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Instructor Quizzes Report')}
                                    disabled={!filtered.length}
                                />
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(245,158,11,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Quiz Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Total Quizzes', value: quizzes.length, icon: <HelpCircle size={20} />, color: '#f59e0b' },
                                    { label: 'Completions', value: totalCompleted.toLocaleString(), icon: <Users size={20} />, color: '#818cf8' },
                                    { label: 'Avg Score', value: `${avgScore}%`, icon: <Award size={20} />, color: '#ec4899' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>ACTIVE QUIZZES</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#f59e0b' }}>{activeCount} / {quizzes.length}</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: quizzes.length > 0 ? `${(activeCount / quizzes.length) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', boxShadow: '0 0 8px rgba(245,158,11,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Controls ── */}
                <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: 380 }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <ValidatedInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Search quizzes by title or course..." className="dash-input" style={{ paddingLeft: 46 }}
                            validationType="name" />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {['All', 'Active', 'Draft'].map(f => (
                            <motion.button key={f} onClick={() => setFilterStatus(f)}
                                style={{
                                    padding: '8px 18px', borderRadius: 12, border: '1px solid',
                                    borderColor: filterStatus === f ? '#f59e0b' : 'rgba(255,255,255,0.08)',
                                    background: filterStatus === f ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.02)',
                                    color: filterStatus === f ? '#f59e0b' : 'rgba(255,255,255,0.5)',
                                    fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer'
                                }}>{f}</motion.button>
                        ))}
                    </div>
                </div>

                {/* ── Grid ── */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.5)' }}>Loading tests...</div>
                ) : filtered.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-empty">
                        <BrainCircuit size={48} style={{ color: 'rgba(245,158,11,0.3)', marginBottom: 16 }} />
                        <h3>No quizzes found</h3>
                        <p>Create a new quiz to start evaluating your students.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={stagger} initial="hidden" animate="visible" className="qz-grid">
                        <AnimatePresence mode="popLayout">
                            {filtered.map((q) => {
                                const status = q.status || (q.isPublished ? 'Active' : 'Draft');
                                return (
                                    <motion.div
                                        key={q._id || q.id}
                                        variants={item}
                                        layout
                                        exit={{ opacity: 0, scale: 0.93 }}
                                        className={`qz-card ${status === 'Active' ? 'is-active' : ''}`}
                                    >
                                        <div className="qz-card-header">
                                            <div className={`qz-status ${status.toLowerCase()}`}>
                                                {status === 'Active' ? <TrendingUp size={12} /> : <Clock size={12} />}
                                                {status}
                                            </div>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="table-action-btn no-gradient" style={{ color: '#818cf8' }} onClick={() => openEdit(q)}><Edit2 size={14} /></motion.button>
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="table-action-btn no-gradient" style={{ color: '#f43f5e' }} onClick={() => setDeleteTarget(q)}><Trash2 size={14} /></motion.button>
                                            </div>
                                        </div>

                                        <h3 className="qz-title">{q.title}</h3>
                                        <div className="qz-course">
                                            <BookOpen size={14} />
                                            <span>{q.courseName || q.course}</span>
                                        </div>

                                        <div className="qz-stats-row">
                                            <div className="qz-stat-card">
                                                <div className="qz-stat-val" style={{ color: '#f59e0b' }}>
                                                    <HelpCircle size={14} />
                                                    {q.questions?.length || 0}
                                                </div>
                                                <div className="qz-stat-lbl">Questions</div>
                                            </div>
                                            <div className="qz-stat-card">
                                                <div className="qz-stat-val" style={{ color: '#60a5fa' }}>
                                                    <Clock size={14} />
                                                    {q.timeLimit || 15}m
                                                </div>
                                                <div className="qz-stat-lbl">Time Limit</div>
                                            </div>
                                        </div>

                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="qz-btn-view"
                                            onClick={() => openResults(q)}
                                        >
                                            <Eye size={16} />
                                            View Results
                                        </motion.button>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>

            {/* ── Premium Create/Edit Quiz Modal ── */}
            <CreateQuizModal
                open={showCreateModal}
                onClose={() => { setShowCreateModal(false); setEditQuiz(null); }}
                courses={courses}
                onSave={handleSave}
                editData={editQuiz}
            />
            {/* Modal: Delete */}
            {deleteTarget && document.body && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.9)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="dashboard-card-premium" style={{ maxWidth: 420, width: '100%', textAlign: 'center', padding: 40, border: '1px solid rgba(244,63,94,0.2)' }}>
                        <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(244,63,94,0.1)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}><Trash2 size={28} /></div>
                        <h2 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: 8, fontWeight: 900 }}>Delete Quiz?</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 24, fontSize: '0.9rem' }}>This will permanently remove "<span style={{ color: '#fff', fontWeight: 700 }}>{deleteTarget.title}</span>" and all student results.</p>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setDeleteTarget(null)}>Cancel</button>
                            <button className="dash-btn-primary" style={{ flex: 1, background: '#f43f5e', border: 'none', boxShadow: '0 8px 20px rgba(244,63,94,0.3)' }} onClick={confirmDelete}>Delete Forever</button>
                        </div>
                    </motion.div>
                </div>, document.body
            )}

            {/* Modal: Quiz Results */}
            {resultsQuiz && document.body && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.95)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <div className="dashboard-card-premium" style={{ maxWidth: 800, width: '100%', padding: 0, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                        {/* Header */}
                        <div style={{ padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(245,158,11,0.15)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Trophy size={18} />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.1rem', color: '#fff', fontWeight: 900 }}>Quiz Results</h2>
                                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)' }}>{resultsQuiz.title}</p>
                                </div>
                            </div>
                            <button onClick={() => { setResultsQuiz(null); setQuizScores([]); }} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', padding: 8 }}><X size={18} /></button>
                        </div>

                        {/* Stats bar */}
                        <div style={{ padding: '16px 30px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 28 }}>
                            {[
                                { label: 'Total Attempts', value: quizScores.length, color: '#f59e0b' },
                                { label: 'Avg Score', value: quizScores.length ? `${Math.round(quizScores.reduce((s, sc) => s + (sc.percentage || 0), 0) / quizScores.length)}%` : 'N/A', color: '#10b981' },
                                { label: 'Pass Rate', value: quizScores.length ? `${Math.round(quizScores.filter(sc => sc.passed).length / quizScores.length * 100)}%` : 'N/A', color: '#6366f1' },
                                { label: 'Passing Score', value: `${resultsQuiz.passingScore || resultsQuiz.minimumScore || 60}%`, color: '#ec4899' },
                            ].map((s, i) => (
                                <div key={i}>
                                    <div style={{ fontSize: '1.3rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>{s.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Results list */}
                        <div style={{ padding: 30, overflowY: 'auto', flex: 1 }}>
                            {loadingScores ? (
                                <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.4)' }}>Loading results...</div>
                            ) : quizScores.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: 40 }}>
                                    <BrainCircuit size={48} style={{ color: 'rgba(245,158,11,0.2)', marginBottom: 16 }} />
                                    <p style={{ color: 'rgba(255,255,255,0.4)' }}>No students have attempted this quiz yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {quizScores.map((sc, i) => {
                                        const pct = sc.percentage || 0;
                                        const passed = sc.passed ?? (pct >= (resultsQuiz.passingScore || 60));
                                        return (
                                            <motion.div
                                                key={sc._id || i}
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}
                                            >
                                                <div style={{ width: 36, height: 36, borderRadius: 10, background: passed ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)', color: passed ? '#10b981' : '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                    {passed ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.95rem' }}>
                                                        {sc.studentId?.fullName || sc.userId?.fullName || 'Student'}
                                                    </div>
                                                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
                                                        {sc.studentId?.email || sc.userId?.email || ''}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: passed ? '#10b981' : '#f43f5e', lineHeight: 1 }}>{pct}%</div>
                                                    <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{sc.score || 0} / {sc.totalPoints || resultsQuiz.totalPoints || '?'} pts</div>
                                                </div>
                                                <div style={{ padding: '4px 12px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 800, background: passed ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)', color: passed ? '#10b981' : '#f43f5e', flexShrink: 0 }}>
                                                    {passed ? 'PASSED' : 'FAILED'}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>, document.body
            )}
        </DashboardLayout>
    );
}
