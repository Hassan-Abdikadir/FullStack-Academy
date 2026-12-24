import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Clock, AlertCircle, ExternalLink, Send, Loader2, User, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { submissionsAPI } from '../../services/api';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

const GradingModal = ({ assignment, onClose }) => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [gradingSubmission, setGradingSubmission] = useState(null);
    const [grade, setGrade] = useState('');
    const [feedback, setFeedback] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchSubmissions();
    }, [assignment._id]);

    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            const res = await submissionsAPI.getForAssignment(assignment._id);
            setSubmissions(res.data.data);
        } catch (error) {
            console.error("Failed to load submissions:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveGrade = async (e) => {
        e.preventDefault();
        if (!grade) return alert("Please enter a grade.");
        
        setIsSaving(true);
        try {
            await submissionsAPI.grade(gradingSubmission._id, {
                grade: Number(grade),
                feedback
            });
            setGradingSubmission(null);
            setGrade('');
            setFeedback('');
            await fetchSubmissions();
        } catch (error) {
            alert("Grading failed: " + (error.response?.data?.message || error.message));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.7)', backdropFilter: 'blur(25px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                style={{ 
                    background: 'rgba(13, 17, 23, 0.85)', width: '100%', maxWidth: '1100px', height: '88vh', 
                    borderRadius: '40px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', 
                    flexDirection: 'column', overflow: 'hidden', boxShadow: '0 50px 100px rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(40px)'
                }}
            >
                {/* Header */}
                <div style={{ padding: '32px 40px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="flex items-center gap-5">
                        <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20">
                            <FileText size={28} className="text-primary" />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '4px' }}>Assessment Portal</div>
                            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>{assignment.title}</h2>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ 
                        width: 44, height: 44, borderRadius: '14px', background: 'rgba(255,255,255,0.03)', 
                        color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', 
                        justifyContent: 'center', transition: 'all 0.2s' 
                    }} className="hover:bg-white/10">
                        <X size={22} />
                    </button>
                </div>

                <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '380px 1fr', overflow: 'hidden' }}>
                    
                    {/* Students List */}
                    <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)', overflowY: 'auto', padding: '24px' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '24px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Submissions ({submissions.length})
                        </div>
                        {loading ? (
                            <div className="flex flex-col items-center justify-center h-40 gap-4">
                                <Loader2 size={24} className="animate-spin text-primary opacity-50" />
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Retrieving works...</div>
                            </div>
                        ) : submissions.length === 0 ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No student has submitted this task yet.</div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {submissions.map(s => (
                                    <div 
                                        key={s._id} 
                                        onClick={() => setGradingSubmission(s)}
                                        style={{ 
                                            padding: '18px', borderRadius: '20px', 
                                            background: gradingSubmission?._id === s._id ? 'rgba(5,99,243,0.1)' : 'transparent', 
                                            border: '1px solid',
                                            borderColor: gradingSubmission?._id === s._id ? 'rgba(5,99,243,0.3)' : 'transparent', 
                                            cursor: 'pointer', transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
                                        }}
                                        className="hover:bg-white/[0.03]"
                                    >
                                        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                                            <div style={{ 
                                                width: 44, height: 44, borderRadius: '14px', 
                                                background: gradingSubmission?._id === s._id ? '#0563f3' : 'rgba(255,255,255,0.05)', 
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                                                color: gradingSubmission?._id === s._id ? '#fff' : 'var(--accent-primary)',
                                                transition: 'all 0.3s'
                                            }}>
                                                <User size={20} />
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.studentId?.fullName}</div>
                                                <div style={{ fontSize: '0.75rem', color: s.status === 'graded' ? '#10b981' : 'var(--text-muted)', fontWeight: 700, marginTop: '2px' }}>
                                                    {s.status === 'graded' ? `✓ SCORED ${s.grade}%` : '● PENDING REVIEW'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Grading Pane */}
                    <div style={{ overflowY: 'auto', padding: '48px' }}>
                        {gradingSubmission ? (
                            <div style={{ maxWidth: '650px', margin: '0 auto' }}>
                                <div style={{ marginBottom: '40px' }}>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                                        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Reviewing Work</div>
                                    </div>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>Assessment Evaluation</h3>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <Badge variant="glass" className="px-4 py-1.5 rounded-full">{gradingSubmission.studentId?.email}</Badge>
                                        <Badge variant="glass" className="px-4 py-1.5 rounded-full">Submitted {new Date(gradingSubmission.createdAt).toLocaleDateString()}</Badge>
                                    </div>
                                </div>

                                <div className="dash-card" style={{ padding: '32px', marginBottom: '48px', background: 'rgba(255,255,255,0.015)', border: '1px solid rgba(255,255,255,0.03)' }}>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'rgba(255,255,255,0.3)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '2px' }}>Student Submission Content</div>
                                    <div style={{ fontSize: '1.1rem', lineHeight: '1.7', color: 'rgba(255,255,255,0.9)', wordBreak: 'break-all' }}>
                                        {gradingSubmission.content.startsWith('http') ? (
                                            <a href={gradingSubmission.content} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: 'rgba(5,99,243,0.05)', borderRadius: '12px', border: '1px solid rgba(5,99,243,0.1)' }} className="hover:bg-primary/10 transition-colors">
                                                Access Resources <ExternalLink size={18} />
                                            </a>
                                        ) : gradingSubmission.content}
                                    </div>
                                </div>

                                <form onSubmit={handleSaveGrade} className="space-y-8">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="h-px flex-1 bg-white/5" />
                                        <h4 style={{ fontSize: '0.85rem', fontWeight: 900, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px' }}>Grading Console</h4>
                                        <div className="h-px flex-1 bg-white/5" />
                                    </div>
                                    
                                    <div className="space-y-3">
                                        <label style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Performance Score (%)</label>
                                        <input 
                                            required type="number" min="0" max="100" className="dash-input" 
                                            style={{ height: '56px', fontSize: '1.2rem', fontWeight: 800 }}
                                            value={grade} onChange={e => setGrade(e.target.value)}
                                            placeholder="Enter score 0-100"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Reflective Feedback</label>
                                        <textarea 
                                            className="dash-textarea" style={{ minHeight: '160px', padding: '20px' }}
                                            value={feedback} onChange={e => setFeedback(e.target.value)}
                                            placeholder="Provide professional guidance and constructive critiques..."
                                        />
                                    </div>
                                    <Button type="submit" disabled={isSaving} variant="default" className="w-full h-14 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/20">
                                        {isSaving ? <Loader2 size={24} className="animate-spin mr-3" /> : <Send size={24} className="mr-3" />}
                                        {isSaving ? 'Synchronizing Records...' : 'Finalize Grade'}
                                    </Button>
                                </form>
                            </div>
                        ) : (
                            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.2)', textAlign: 'center' }}>
                                <div className="p-10 rounded-[40px] bg-white/[0.02] border border-white/[0.04] mb-8">
                                    <FileText size={80} strokeWidth={1} />
                                </div>
                                <h3 style={{ margin: '0 0 12px 0', fontSize: '1.5rem', fontWeight: 900, color: 'rgba(255,255,255,0.4)' }}>No Active Selection</h3>
                                <p style={{ maxWidth: '340px', fontSize: '1rem', lineHeight: '1.6' }}>Identify a student from the submission roster to initiate the academic evaluation and feedback cycle.</p>
                            </div>
                        )}
                    </div>

                </div>
            </motion.div>
        </div>
    );
};

export default GradingModal;
