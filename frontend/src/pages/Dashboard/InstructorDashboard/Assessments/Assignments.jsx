import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI, instructorAPI, assignmentsAPI } from '../../../../services/api';
import {
    FileText, Plus, Search, Edit2, Trash2, X, Download, Clock,
    CheckCircle, AlertCircle, FileArchive, ArrowUpRight,
    Users, TrendingUp, Eye, Award
} from 'lucide-react';
import toast from 'react-hot-toast';
import './Assignments.css';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import { submissionsAPI } from '../../../../services/api';
import CreateAssignmentModal from './CreateAssignmentModal';

const EMPTY_FORM = { title: '', courseId: '', description: '', points: 100, dueDate: '' };

export default function Assignments() {
    const [courses, setCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    
    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editAssignment, setEditAssignment] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [gradeTarget, setGradeTarget] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [loadingSubmissions, setLoadingSubmissions] = useState(false);
    const [gradeInput, setGradeInput] = useState({});
    const [feedbackInput, setFeedbackInput] = useState({});

    const [form, setForm] = useState(EMPTY_FORM);

    // Fetch from Backend
    const fetchContent = useCallback(async () => {
        try {
            setLoading(true);
            const crsRes = await coursesAPI.getMyCourses();
            const myCrss = crsRes.data?.data || crsRes.data || [];
            setCourses(myCrss);
            // Fetch assignments for all courses in parallel
            const assgnPromises = myCrss.map(c => 
                instructorAPI.getAssignments(c._id)
                    .then(res => {
                        const courseAssgn = res.data?.data || res.data || [];
                        courseAssgn.forEach(a => a.courseName = c.title);
                        return courseAssgn;
                    })
                    .catch(() => [])
            );
            const allAssgnArrays = await Promise.all(assgnPromises);
            const allAssgn = allAssgnArrays.flat();
            setAssignments(allAssgn);
        } catch (err) {
            toast.error('Failed to load assignments');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchContent(); }, [fetchContent]);

    // ── Stats ──
    const totalSubmissions = assignments.reduce((s, a) => s + (a.submittedCount || 0), 0);
    const activeCount = assignments.filter(a => a.status === 'Active' || a.isPublished).length;
    const pendingGrading = assignments.reduce((s, a) => s + (a.needsGradingCount || 0), 0);

    // ── Filtering ──
    const filtered = useMemo(() => assignments.filter(a => {
        const title = (a.title || '').toLowerCase();
        const crs = (a.courseName || '').toLowerCase();
        const matchSearch = title.includes(search.toLowerCase()) || crs.includes(search.toLowerCase());
        const aStatus = a.status || (a.isPublished ? 'Active' : 'Draft');
        const matchFilter = filterStatus === 'All' || aStatus === filterStatus;
        return matchSearch && matchFilter;
    }), [assignments, search, filterStatus]);

    const exportColumns = [
        { header: 'Assignment Title', key: 'title' },
        { header: 'Course', key: a => a.courseName || a.course },
        { header: 'Points', key: a => a.points || 100 },
        { header: 'Submitted', key: a => a.submittedCount || 0 },
        { header: 'Needs Grading', key: a => a.needsGradingCount || 0 },
        { header: 'Status', key: a => a.status || (a.isPublished ? 'Active' : 'Draft') },
        { header: 'Due Date', key: a => a.dueDate ? new Date(a.dueDate).toLocaleDateString() : 'N/A' },
    ];

    // ── Form actions ──
    const openCreate = () => {
        setEditAssignment(null);
        setShowCreateModal(true);
    };

    const openEdit = (assgn) => {
        setEditAssignment(assgn);
        setShowCreateModal(true);
    };

    const handleSave = async (payload) => {
        try {
            if (editAssignment) {
                await assignmentsAPI.update(editAssignment._id || editAssignment.id, payload);
                toast.success('Assignment updated successfully! ✏️');
            } else {
                await instructorAPI.createAssignment(payload);
                toast.success('Assignment published! 🎉');
            }
            fetchContent();
            setShowCreateModal(false);
            setEditAssignment(null);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving assignment');
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await instructorAPI.deleteAssignment(deleteTarget._id || deleteTarget.id);
            setAssignments(assignments.filter(a => (a._id || a.id) !== (deleteTarget._id || deleteTarget.id)));
            toast.success('Assignment deleted.');
        } catch {
            toast.error('Failed to delete assignment');
        } finally {
            setDeleteTarget(null);
        }
    };

    const handleOpenGrading = async (assgn) => {
        setGradeTarget(assgn);
        setLoadingSubmissions(true);
        try {
            const res = await submissionsAPI.getForAssignment(assgn._id || assgn.id);
            setSubmissions(res.data?.data || []);
            // Init inputs
            const grades = {};
            const feedbacks = {};
            (res.data?.data || []).forEach(sub => {
                grades[sub._id] = sub.grade || '';
                feedbacks[sub._id] = sub.feedback || '';
            });
            setGradeInput(grades);
            setFeedbackInput(feedbacks);
        } catch {
            toast.error('Failed to load submissions');
        } finally {
            setLoadingSubmissions(false);
        }
    };

    const submitGrade = async (submissionId) => {
        try {
            const grade = Number(gradeInput[submissionId]);
            if (isNaN(grade)) return toast.error('Please enter a valid grade');
            await submissionsAPI.grade(submissionId, { grade, feedback: feedbackInput[submissionId] });
            toast.success('Grade submitted successfully');
            
            // Update local state
            setSubmissions(submissions.map(s => s._id === submissionId ? { ...s, grade, feedback: feedbackInput[submissionId], status: 'graded' } : s));
            
            // Optionally update the assignments list if needed to recount "needs grading"
            fetchContent();
        } catch {
            toast.error('Failed to submit grade');
        }
    };

    const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };
    const item = { hidden: { opacity: 0, scale: 0.96 }, visible: { opacity: 1, scale: 1 } };

    return (
        <DashboardLayout title="Assignments Management">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(5,150,105,0.07) 60%, rgba(52,211,153,0.04) 100%)', borderColor: 'rgba(16,185,129,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(5,150,105,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(16,185,129,0.18)', borderColor: 'rgba(16,185,129,0.35)', color: '#34d399' }}>
                                <FileText size={12} />
                                <span>Assessments</span>
                            </div>
                            <h1 className="id2-hero-title">
                                Assignments & <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Projects</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Manage coursework, review <strong>student submissions</strong>, and enter grades effortlessly.
                            </p>
                            <div className="id2-hero-actions">
                                <button className="dash-btn-primary" onClick={openCreate} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}>
                                    <Plus size={16} /> New Assignment
                                </button>
                                <ExportMenu 
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'Assignments')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'Assignments', 'Instructor Assignments Report')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'Assignments')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'Assignments')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Instructor Assignments Report')}
                                    disabled={!filtered.length}
                                />
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(16,185,129,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Assignment Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Total', value: assignments.length, icon: <FileArchive size={20} />, color: '#34d399' },
                                    { label: 'Submitted', value: totalSubmissions, icon: <CheckCircle size={20} />, color: '#8b5cf6' },
                                    { label: 'To Grade', value: pendingGrading, icon: <AlertCircle size={20} />, color: pendingGrading > 0 ? '#f59e0b' : '#10b981' },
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
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>ACTIVE ASSIGNMENTS</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#34d399' }}>{activeCount} / {assignments.length}</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: assignments.length > 0 ? `${(activeCount / assignments.length) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #10b981, #34d399)', boxShadow: '0 0 8px rgba(16,185,129,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Controls ── */}
                <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: 380 }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <ValidatedInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Search assignments..." className="dash-input" style={{ paddingLeft: 46 }} 
                            validationType="name" />
                    </div>
                </div>

                {/* ── Grid ── */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.5)' }}>Loading assignments...</div>
                ) : filtered.length === 0 ? (
                    <div className="dash-empty">
                        <FileText size={48} style={{ color: 'rgba(16,185,129,0.3)', marginBottom: 16 }} />
                        <h3>No assignments found</h3>
                        <p>Create a new assignment to challenge your students.</p>
                    </div>
                ) : (
                    <motion.div variants={stagger} initial="hidden" animate="visible" className="asg-grid">
                        <AnimatePresence mode="popLayout">
                            {filtered.map(a => {
                                const status = a.status || (a.isPublished ? 'Active' : 'Draft');
                                const isOverdue = a.dueDate && new Date(a.dueDate) < new Date();
                                const needsGrading = a.needsGradingCount || 0;

                                return (
                                    <motion.div 
                                        key={a._id || a.id} 
                                        variants={item} 
                                        layout 
                                        exit={{ opacity: 0, scale: 0.9 }} 
                                        className={`asg-card ${status === 'Active' ? 'is-active' : ''}`}
                                    >
                                        <div className="asg-card-header">
                                            <div className={`asg-status ${status.toLowerCase()}`}>
                                                {status === 'Active' ? <TrendingUp size={12} /> : <Clock size={12} />}
                                                {status}
                                            </div>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="table-action-btn no-gradient" style={{ color: '#818cf8' }} onClick={() => openEdit(a)}><Edit2 size={14}/></motion.button>
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="table-action-btn no-gradient" style={{ color: '#f43f5e' }} onClick={() => setDeleteTarget(a)}><Trash2 size={14}/></motion.button>
                                            </div>
                                        </div>

                                        <h3 className="asg-title">{a.title}</h3>
                                        <div className="asg-course">
                                            <FileText size={14} /> 
                                            <span>{a.courseName || a.course}</span>
                                        </div>

                                        <div className="asg-stats-row">
                                            <div className="asg-stat-card">
                                                <div className="asg-stat-val" style={{ color: '#6366f1' }}>
                                                    <Users size={14} />
                                                    {a.submittedCount || 0}
                                                </div>
                                                <div className="asg-stat-lbl">Submits</div>
                                            </div>
                                            <div className="asg-stat-card">
                                                <div className="asg-stat-val" style={{ color: needsGrading > 0 ? '#f59e0b' : '#10b981' }}>
                                                    <AlertCircle size={14} />
                                                    {needsGrading}
                                                </div>
                                                <div className="asg-stat-lbl">To Grade</div>
                                            </div>
                                            <div className="asg-stat-card">
                                                <div className="asg-stat-val" style={{ color: '#ec4899' }}>
                                                    <Award size={14} />
                                                    {a.points || 100}
                                                </div>
                                                <div className="asg-stat-lbl">Points</div>
                                            </div>
                                        </div>

                                        <div className="asg-footer">
                                            {a.dueDate ? (
                                                <div className={`asg-due ${isOverdue ? 'overdue' : ''}`}>
                                                    <Clock size={12} />
                                                    <span>{isOverdue ? 'Passed:' : 'Due:'} {new Date(a.dueDate).toLocaleDateString()}</span>
                                                </div>
                                            ) : (
                                                <div className="asg-due">
                                                    <Clock size={12} />
                                                    <span>No Deadline</span>
                                                </div>
                                            )}
                                        </div>

                                        <motion.button 
                                            whileHover={{ scale: 1.02 }} 
                                            whileTap={{ scale: 0.98 }} 
                                            className="asg-btn-grade" 
                                            onClick={() => handleOpenGrading(a)}
                                        >
                                            <Eye size={16} /> 
                                            Grade Submissions
                                            <ArrowUpRight size={14} style={{ opacity: 0.5 }} />
                                        </motion.button>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>

            {/* ── Premium Create/Edit Modal ── */}
            <CreateAssignmentModal
                open={showCreateModal}
                onClose={() => { setShowCreateModal(false); setEditAssignment(null); }}
                courses={courses}
                onSave={handleSave}
                editData={editAssignment}
            />

            {/* Modal: Delete */}
            {deleteTarget && document.body && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.9)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <div className="dashboard-card-premium" style={{ maxWidth: 420, width: '100%', textAlign: 'center', padding: 40, border: '1px solid rgba(244,63,94,0.2)' }}>
                        <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(244,63,94,0.1)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}><Trash2 size={28}/></div>
                        <h2 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: 8 }}>Delete Assignment?</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 24 }}>This will permanently remove "{deleteTarget.title}" and all related submissions.</p>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="dash-btn-outline" style={{ flex: 1 }} onClick={() => setDeleteTarget(null)}>Cancel</button>
                            <button className="dash-btn-primary" style={{ flex: 1, background: '#f43f5e', border: 'none' }} onClick={confirmDelete}>Delete</button>
                        </div>
                    </div>
                </div>, document.body
            )}

             {/* Modal: Grade view */}
             {gradeTarget && document.body && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,24,0.95)', backdropFilter: 'blur(20px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <div className="dashboard-card-premium" style={{ maxWidth: 900, width: '100%', padding: 0, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '24px 30px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
                                <CheckCircle size={18} color="#10b981" /> Submissions for {gradeTarget.title}
                            </h2>
                            <button onClick={() => setGradeTarget(null)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={18} /></button>
                        </div>
                        
                        <div style={{ padding: 30, overflowY: 'auto', flex: 1 }}>
                            {loadingSubmissions ? (
                                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', padding: 40 }}>Loading submissions...</div>
                            ) : submissions.length === 0 ? (
                                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: 40 }}>No submissions yet for this assignment.</div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    {submissions.map(sub => (
                                        <div key={sub._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 20 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                                <div style={{ fontWeight: 800, color: '#fff' }}>{sub.studentId?.fullName || 'Unknown Student'} <span style={{ fontWeight: 400, color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>({sub.studentId?.email})</span></div>
                                                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>Submitted: {new Date(sub.createdAt).toLocaleDateString()}</div>
                                            </div>
                                            
                                            <div style={{ background: 'rgba(0,0,0,0.3)', padding: 16, borderRadius: 12, fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)', marginBottom: 16, border: '1px solid rgba(255,255,255,0.03)' }}>
                                                {sub.content || 'No text content provided.'}
                                                {sub.fileUrl && (
                                                    <div style={{ marginTop: 12 }}>
                                                        <a href={sub.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#60a5fa', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                            <Download size={14} /> Download Attachment
                                                        </a>
                                                    </div>
                                                )}
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 16, alignItems: 'end' }}>
                                                <div className="dash-form-group" style={{ marginBottom: 0 }}>
                                                    <label className="dash-label" style={{ fontSize: '0.75rem' }}>Grade (/{gradeTarget.points || 100})</label>
                                                    <ValidatedInput type="text" className="dash-input" placeholder="e.g. 95" 
                                                        validationType="number"
                                                        value={gradeInput[sub._id]} onChange={e => setGradeInput({...gradeInput, [sub._id]: e.target.value})} />
                                                </div>
                                                <div className="dash-form-group" style={{ marginBottom: 0 }}>
                                                    <label className="dash-label" style={{ fontSize: '0.75rem' }}>Feedback</label>
                                                    <ValidatedInput className="dash-input" placeholder="Great job!" value={feedbackInput[sub._id]} onChange={e => setFeedbackInput({...feedbackInput, [sub._id]: e.target.value})} 
                                                        validationType="name" />
                                                </div>
                                                <button className="dash-btn-primary" onClick={() => submitGrade(sub._id)} style={{ padding: '14px 20px', borderRadius: 12 }}>
                                                    {sub.status === 'graded' ? 'Update' : 'Grade'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>, document.body
            )}
        </DashboardLayout>
    );
}
