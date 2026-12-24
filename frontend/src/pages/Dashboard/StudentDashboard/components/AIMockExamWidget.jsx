import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Sparkles, CheckCircle2, XCircle, ArrowRight, RefreshCw, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { gamificationAPI } from '../../../../services/api';

const SAMPLE_QUESTIONS = [
    {
        id: 1,
        question: 'Which statement accurately describes JavaScript Virtual DOM in React?',
        options: [
            'It is a physical browser DOM copy updated synchronously.',
            'It is a lightweight in-memory representation of the real DOM used to batch DOM changes.',
            'It replaces CSS styling with web worker threads.',
            'It is an database storage layer built into Chrome.'
        ],
        correct: 1,
        explanation: 'React creates an in-memory Virtual DOM tree and calculates diffs to update real DOM efficiently.'
    },
    {
        id: 2,
        question: 'What is the default port for running Express HTTP web servers?',
        options: ['8080', '5000 / 3000', '27017', '5432'],
        correct: 1,
        explanation: 'Express web servers typically run on port 3000 or 5000 during local node development.'
    },
    {
        id: 3,
        question: 'What does CSS flex-direction: column do?',
        options: [
            'Arranges flex items horizontally.',
            'Stretches flex items across diagonal axis.',
            'Arranges flex items vertically top to bottom.',
            'Hides overflowed elements automatically.'
        ],
        correct: 2,
        explanation: 'flex-direction: column sets the main axis to vertical, stacking flex items.'
    }
];

const AIMockExamWidget = ({ onXpEarned }) => {
    const [step, setStep] = useState('start'); // 'start' | 'quiz' | 'result'
    const [qIndex, setQIndex] = useState(0);
    const [selectedOpt, setSelectedOpt] = useState(null);
    const [score, setScore] = useState(0);
    const [answersHistory, setAnswersHistory] = useState([]);

    const currentQ = SAMPLE_QUESTIONS[qIndex];

    const startQuiz = () => {
        setStep('quiz');
        setQIndex(0);
        setScore(0);
        setSelectedOpt(null);
        setAnswersHistory([]);
    };

    const handleSelectOption = (idx) => {
        if (selectedOpt !== null) return; // Prevent re-select
        setSelectedOpt(idx);
        const isCorrect = idx === currentQ.correct;
        if (isCorrect) setScore(prev => prev + 1);

        setAnswersHistory(prev => [...prev, { q: currentQ, chosen: idx, isCorrect }]);
    };

    const handleNextQ = () => {
        if (qIndex + 1 < SAMPLE_QUESTIONS.length) {
            setQIndex(prev => prev + 1);
            setSelectedOpt(null);
        } else {
            finishQuiz();
        }
    };

    const finishQuiz = async () => {
        setStep('result');
        const xpAmount = (score + (selectedOpt === currentQ.correct ? 1 : 0)) * 25;
        toast.success(`🎯 Quiz Completed! Scored ${score + (selectedOpt === currentQ.correct ? 1 : 0)}/${SAMPLE_QUESTIONS.length}! Earned +${xpAmount} XP!`, { duration: 5000 });
        try {
            await gamificationAPI.addXP({ amount: xpAmount, reason: 'AI Practice Quiz Completion' });
            if (onXpEarned) onXpEarned(xpAmount);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #60a5fa, #10b981)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                        <Target size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>AI Practice Quiz & Mock Exam</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Test your readiness anytime</p>
                    </div>
                </div>
            </div>

            {step === 'start' && (
                <div style={{ padding: '20px 10px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(96,165,250,0.1)', color: '#60a5fa', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                        <Sparkles size={22} />
                    </div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>Ready for a Quick Mock Test?</h4>
                    <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', maxWidth: 360, margin: '0 0 16px', lineHeight: 1.5 }}>
                        Take a 3-question adaptive practice test generated for your active modules.
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        onClick={startQuiz}
                        style={{
                            padding: '10px 24px', borderRadius: 12, border: 'none',
                            background: 'linear-gradient(135deg, #60a5fa, #0563f3)',
                            color: '#fff', fontSize: '0.85rem', fontWeight: 900, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 6px 20px rgba(5,99,243,0.3)'
                        }}
                    >
                        Start Quick Mock Quiz <ArrowRight size={14} />
                    </motion.button>
                </div>
            )}

            {step === 'quiz' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#60a5fa' }}>Question {qIndex + 1} of {SAMPLE_QUESTIONS.length}</span>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Score: {score}</span>
                    </div>

                    <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', margin: '0 0 14px', lineHeight: 1.4 }}>
                        {currentQ.question}
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {currentQ.options.map((opt, idx) => {
                            let bg = 'rgba(255,255,255,0.03)';
                            let border = '1px solid rgba(255,255,255,0.06)';
                            let color = '#fff';

                            if (selectedOpt !== null) {
                                if (idx === currentQ.correct) {
                                    bg = 'rgba(16,185,129,0.15)';
                                    border = '1px solid #10b981';
                                    color = '#10b981';
                                } else if (idx === selectedOpt) {
                                    bg = 'rgba(244,63,94,0.15)';
                                    border = '1px solid #f43f5e';
                                    color = '#f43f5e';
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleSelectOption(idx)}
                                    style={{
                                        padding: '10px 14px', borderRadius: 10, border, background: bg, color,
                                        fontSize: '0.8rem', fontWeight: 600, textAlign: 'left', cursor: selectedOpt !== null ? 'default' : 'pointer',
                                        transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                                    }}
                                >
                                    <span>{opt}</span>
                                    {selectedOpt !== null && idx === currentQ.correct && <CheckCircle2 size={16} color="#10b981" />}
                                    {selectedOpt !== null && idx === selectedOpt && idx !== currentQ.correct && <XCircle size={16} color="#f43f5e" />}
                                </button>
                            );
                        })}
                    </div>

                    {selectedOpt !== null && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 14 }}>
                            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.2)', padding: 10, borderRadius: 8, marginBottom: 12 }}>
                                💡 <strong>Explanation:</strong> {currentQ.explanation}
                            </div>
                            <button
                                onClick={handleNextQ}
                                style={{
                                    width: '100%', padding: '10px', borderRadius: 10, border: 'none',
                                    background: '#0563f3', color: '#fff', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                                }}
                            >
                                {qIndex + 1 < SAMPLE_QUESTIONS.length ? 'Next Question' : 'View Final Results'} <ArrowRight size={14} />
                            </button>
                        </motion.div>
                    )}
                </div>
            )}

            {step === 'result' && (
                <div style={{ textAlign: 'center', padding: '16px 10px' }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                        <Trophy size={26} />
                    </div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', margin: '0 0 4px' }}>Mock Exam Complete!</h4>
                    <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', margin: '0 0 16px' }}>
                        You scored <strong style={{ color: '#10b981' }}>{score}/{SAMPLE_QUESTIONS.length}</strong> and earned <strong style={{ color: '#f59e0b' }}>+{score * 25} XP</strong>!
                    </p>
                    <button
                        onClick={startQuiz}
                        style={{
                            padding: '8px 20px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.04)', color: '#fff', fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer',
                            display: 'inline-flex', alignItems: 'center', gap: 6
                        }}
                    >
                        <RefreshCw size={13} /> Retake Quiz
                    </button>
                </div>
            )}
        </motion.div>
    );
};

export default AIMockExamWidget;
