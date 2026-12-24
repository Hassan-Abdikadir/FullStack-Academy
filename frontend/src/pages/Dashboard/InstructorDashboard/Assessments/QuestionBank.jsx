import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { instructorAPI } from '../../../../services/api';
import { 
    HelpCircle, Plus, Search, Filter, Trash2, Edit3, 
    CheckCircle2, Code, Tag, Sparkles, BookOpen, Layers
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function QuestionBank() {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newQuestion, setNewQuestion] = useState({
        questionText: '',
        category: 'React & Frontend',
        difficulty: 'Medium',
        type: 'Multiple Choice',
        options: ['', '', '', ''],
        correctIndex: 0,
        course: 'Full-Stack MERN Architecture'
    });

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const res = await instructorAPI.getQuestions();
            const data = res.data?.data || res.data || [];
            setQuestions(data);
        } catch (err) {
            toast.error('Failed to load question bank');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []);

    const handleCreateQuestion = async (e) => {
        e.preventDefault();
        if (!newQuestion.questionText || newQuestion.options.some(o => !o.trim())) {
            toast.error('Please fill in the question and all 4 options');
            return;
        }

        try {
            const res = await instructorAPI.createQuestion(newQuestion);
            const created = res.data?.data || res.data;
            setQuestions([created, ...questions]);
            setShowModal(false);
            setNewQuestion({
                questionText: '', category: 'React & Frontend', difficulty: 'Medium',
                type: 'Multiple Choice', options: ['', '', '', ''], correctIndex: 0, course: 'Full-Stack MERN Architecture'
            });
            toast.success('Question added to Question Bank! 🎯');
        } catch (err) {
            toast.error('Failed to add question');
        }
    };

    const deleteQuestion = async (id) => {
        try {
            await instructorAPI.deleteQuestion(id);
            setQuestions(prev => prev.filter(q => q._id !== id));
            toast.success('Question deleted');
        } catch (err) {
            toast.error('Failed to delete question');
        }
    };

    const filtered = questions.filter(q => q.questionText?.toLowerCase().includes(searchQuery.toLowerCase()) || q.category?.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <DashboardLayout title="Question Bank">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.14) 0%, rgba(139,92,246,0.1) 50%, rgba(5,99,243,0.08) 100%)',
                        border: '1px solid rgba(99,102,241,0.2)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
                                <HelpCircle size={22} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '2px' }}>Assessment Management</span>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Instructor Question Bank
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.92rem', maxWidth: 500, lineHeight: 1.6 }}>
                            Create, categorize, and reuse quiz questions across all your courses and exams. Saved in MongoDB!
                        </p>
                    </div>

                    <button onClick={() => setShowModal(true)} className="dash-btn-primary" style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}>
                        <Plus size={18} /> Add Question
                    </button>
                </motion.div>

                {/* ══ QUESTIONS LIST ══ */}
                {loading ? (
                    <div className="premium-spinner-container">
                        <div className="premium-spinner" />
                        <p className="premium-spinner-text">Loading question bank…</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {filtered.map((q, idx) => (
                            <div key={q._id} className="dashboard-card-premium" style={{ padding: 24 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                                    <div>
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                                            <span style={{ padding: '3px 10px', borderRadius: 8, background: 'rgba(99,102,241,0.15)', color: '#818cf8', fontSize: '0.7rem', fontWeight: 800 }}>{q.category}</span>
                                            <span style={{ padding: '3px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', color: '#f59e0b', fontSize: '0.7rem', fontWeight: 700 }}>{q.difficulty}</span>
                                        </div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: 0 }}>Q{idx + 1}: {q.questionText}</h3>
                                    </div>
                                    <button onClick={() => deleteQuestion(q._id)} className="dash-btn-danger" style={{ padding: '8px 12px' }}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
                                    {(q.options || []).map((opt, i) => (
                                        <div key={i} style={{ padding: '10px 14px', borderRadius: 10, background: i === q.correctIndex ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.02)', border: `1px solid ${i === q.correctIndex ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.05)'}`, color: i === q.correctIndex ? '#10b981' : 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: i === q.correctIndex ? 700 : 500 }}>
                                            {i === q.correctIndex ? '✓ ' : `${String.fromCharCode(65 + i)}: `}{opt}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ══ MODAL ══ */}
                <AnimatePresence>
                    {showModal && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div onClick={() => setShowModal(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }} />
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                style={{ width: '100%', maxWidth: 560, background: '#0a0f1d', borderRadius: 28, border: '1px solid rgba(255,255,255,0.1)', padding: 32, position: 'relative', zIndex: 1 }}
                            >
                                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: 16 }}>Add Question to Bank</h2>
                                <form onSubmit={handleCreateQuestion} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    <div className="dash-form-group">
                                        <label className="dash-label">Question Text</label>
                                        <input type="text" className="dash-input" placeholder="e.g. What does SQL stand for?" value={newQuestion.questionText} onChange={e => setNewQuestion({ ...newQuestion, questionText: e.target.value })} />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                        <div className="dash-form-group">
                                            <label className="dash-label">Category</label>
                                            <input type="text" className="dash-input" value={newQuestion.category} onChange={e => setNewQuestion({ ...newQuestion, category: e.target.value })} />
                                        </div>
                                        <div className="dash-form-group">
                                            <label className="dash-label">Difficulty</label>
                                            <select className="dash-input" value={newQuestion.difficulty} onChange={e => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}>
                                                <option value="Easy">Easy</option>
                                                <option value="Medium">Medium</option>
                                                <option value="Hard">Hard</option>
                                            </select>
                                        </div>
                                    </div>
                                    {newQuestion.options.map((opt, i) => (
                                        <div key={i} className="dash-form-group">
                                            <label className="dash-label">Option {String.fromCharCode(65 + i)} {i === newQuestion.correctIndex && '(Correct Choice)'}</label>
                                            <input type="text" className="dash-input" placeholder={`Option ${String.fromCharCode(65 + i)}`} value={opt} onChange={e => {
                                                const opts = [...newQuestion.options];
                                                opts[i] = e.target.value;
                                                setNewQuestion({ ...newQuestion, options: opts });
                                            }} />
                                        </div>
                                    ))}
                                    <div className="dash-form-group">
                                        <label className="dash-label">Correct Option Index</label>
                                        <select className="dash-input" value={newQuestion.correctIndex} onChange={e => setNewQuestion({ ...newQuestion, correctIndex: parseInt(e.target.value) })}>
                                            <option value={0}>Option A</option>
                                            <option value={1}>Option B</option>
                                            <option value={2}>Option C</option>
                                            <option value={3}>Option D</option>
                                        </select>
                                    </div>
                                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 10 }}>
                                        <button type="button" onClick={() => setShowModal(false)} className="dash-btn-outline">Cancel</button>
                                        <button type="submit" className="dash-btn-primary">Save Question</button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </motion.div>
        </DashboardLayout>
    );
}
