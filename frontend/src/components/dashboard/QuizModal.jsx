import React, { useState, useEffect } from 'react';
import { HelpCircle, X, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import { scoresAPI } from '../../services/api';

const QuizModal = ({ quiz, courseId, onClose, onComplete }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [isFinished, setIsFinished] = useState(false);
    const [result, setResult] = useState(null);
    const [startTime] = useState(Date.now());
    const [loading, setLoading] = useState(false);

    if (!quiz || !quiz.questions || quiz.questions.length === 0) {
        return (
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(2, 6, 23, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1000, backdropFilter: 'blur(20px)'
            }}>
                <div style={{ 
                    background: 'rgba(13, 17, 23, 0.8)', padding: '48px', borderRadius: '32px', 
                    maxWidth: '440px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.7)'
                }}>
                    <HelpCircle size={64} className="text-amber-500/80 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold mb-3">No Questions Found</h3>
                    <p style={{ color: 'var(--text-secondary)' }} className="mb-8">This quiz doesn't have any questions implementation yet.</p>
                    <button className="dash-btn-primary w-full" onClick={onClose}>Close Portal</button>
                </div>
            </div>
        );
    }

    const currentQuestion = quiz.questions[currentQuestionIndex];

    const handleAnswerSelect = (option) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestionIndex] = {
            questionId: currentQuestion._id,
            selectedAnswer: option
        };
        setAnswers(newAnswers);
    };

    const handleNext = async () => {
        if (currentQuestionIndex < quiz.questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            // Submit quiz
            setLoading(true);
            try {
                const endTime = Date.now();
                const secondsTaken = Math.round((endTime - startTime) / 1000);
                
                const response = await scoresAPI.submit({
                    quizId: quiz._id,
                    courseId,
                    answers: answers.filter(Boolean),
                    timeTaken: secondsTaken
                });
                
                setResult(response.data.data);
                setIsFinished(true);
                if (onComplete) onComplete(response.data.data);
            } catch (error) {
                console.error("Quiz submission failed:", error);
                alert("Failed to submit quiz. Please try again.");
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(2, 6, 23, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, backdropFilter: 'blur(25px)'
        }}>
            <div style={{
                background: 'rgba(13, 17, 23, 0.8)', width: '90%', maxWidth: '700px', borderRadius: '32px',
                padding: '40px', position: 'relative', border: '1px solid rgba(255,255,255,0.05)',
                boxShadow: '0 40px 100px rgba(0,0,0,0.8)', backdropFilter: 'blur(40px)'
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute', top: '32px', right: '32px', background: 'rgba(255,255,255,0.03)', 
                    border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', borderRadius: '12px',
                    width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s'
                }} className="hover:bg-white/10 hover:text-white">
                    <X size={22} />
                </button>

                {!isFinished ? (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                                    <HelpCircle size={28} className="text-amber-500" />
                                </div>
                                <div>
                                    <div className="text-[10px] uppercase font-black tracking-[2px] text-amber-500/80 mb-1">Interactive Quiz</div>
                                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>{quiz.title}</h2>
                                </div>
                            </div>
                        </div>

                        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', marginBottom: '16px' }}>
                            <div style={{
                                width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
                                height: '100%', background: 'linear-gradient(90deg, #0563f3, #8b5cf6)', borderRadius: '4px',
                                transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                boxShadow: '0 0 15px rgba(5, 99, 243, 0.3)'
                            }}></div>
                        </div>
                        <div className="flex justify-between items-center mb-10">
                            <div className="flex items-center gap-2 text-xs font-medium text-white/40">
                                <Clock size={14} />
                                {Math.floor((Date.now() - startTime) / 60000)}m elapsed
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '1px' }}>
                                QUESTION {currentQuestionIndex + 1} <span className="opacity-30 mx-1">/</span> {quiz.questions.length}
                            </div>
                        </div>

                        <div style={{ marginBottom: '40px' }}>
                            <h3 style={{ fontSize: '1.4rem', lineHeight: '1.5', margin: '0 0 32px 0', fontWeight: 700, color: '#fff' }}>{currentQuestion.questionText}</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {currentQuestion.options.map((option, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswerSelect(option)}
                                        style={{
                                            padding: '20px 24px', textAlign: 'left', borderRadius: '20px',
                                            border: '1px solid', 
                                            borderColor: answers[currentQuestionIndex]?.selectedAnswer === option ? 'rgba(5,99,243,0.5)' : 'rgba(255,255,255,0.05)',
                                            background: answers[currentQuestionIndex]?.selectedAnswer === option ? 'rgba(5,99,243,0.1)' : 'rgba(255,255,255,0.02)',
                                            color: '#fff', cursor: 'pointer', fontSize: '1.05rem',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            position: 'relative', overflow: 'hidden'
                                        }}
                                        className="hover:bg-white/[0.04] transition-all"
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                                            <div style={{
                                                width: '32px', height: '32px', borderRadius: '12px',
                                                border: '1px solid', 
                                                borderColor: answers[currentQuestionIndex]?.selectedAnswer === option ? '#0563f3' : 'rgba(255,255,255,0.1)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 900,
                                                background: answers[currentQuestionIndex]?.selectedAnswer === option ? '#0563f3' : 'rgba(255,255,255,0.05)',
                                                color: '#fff', transition: 'all 0.3s'
                                            }}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span style={{ fontWeight: answers[currentQuestionIndex]?.selectedAnswer === option ? 600 : 400 }}>{option}</span>
                                        </div>
                                        {answers[currentQuestionIndex]?.selectedAnswer === option && (
                                            <div className="absolute inset-y-0 left-0 w-1 bg-primary" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '40px' }}>
                            <button
                                onClick={handleNext}
                                disabled={!answers[currentQuestionIndex] || loading}
                                className="admin-btn-primary"
                                style={{ 
                                    display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 32px',
                                    borderRadius: '14px', fontSize: '1rem', fontWeight: 600,
                                    opacity: !answers[currentQuestionIndex] ? 0.5 : 1
                                }}
                            >
                                {loading ? 'Submitting Result...' : currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Complete Quiz'}
                                {!loading && <ChevronRight size={20} />}
                            </button>
                        </div>
                    </>
                ) : (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ 
                            width: '120px', height: '120px', borderRadius: '40px', 
                            background: result.passed ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            margin: '0 auto 32px',
                            border: `2px solid ${result.passed ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                            boxShadow: result.passed ? '0 0 30px rgba(16,185,129,0.15)' : '0 0 30px rgba(239,68,68,0.15)'
                        }}>
                            {result.passed ? <CheckCircle size={64} className="text-emerald-500" /> : <HelpCircle size={64} className="text-rose-500" />}
                        </div>
                        <h2 style={{ fontSize: '2.5rem', margin: '0 0 16px 0', fontWeight: 900, color: '#fff' }}>{result.passed ? 'Congratulations!' : 'Keep Practicing'}</h2>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', marginBottom: '48px', maxWidth: '440px', marginInline: 'auto', lineHeight: '1.6' }}>
                            {result.passed 
                                ? `Phenomenal achievement! You've successfully passed with a score of ${result.percentage}%.` 
                                : `You've reached ${result.percentage}%. A minimum of ${quiz.passingScore}% is required to unlock certification.`}
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '48px' }}>
                            <div style={{ padding: '24px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}>
                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginBottom: '8px', fontWeight: 900, letterSpacing: '2px', textTransform: 'uppercase' }}>Weighted Score</div>
                                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: result.passed ? '#10b981' : '#f43f5e' }}>{result.score} <span className="text-xs opacity-30">/ {result.totalPoints}</span></div>
                            </div>
                            <div style={{ padding: '24px', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}>
                                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginBottom: '8px', fontWeight: 900, letterSpacing: '2px', textTransform: 'uppercase' }}>Completion Time</div>
                                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff' }}>{Math.floor(result.timeTaken / 60)}<span className="text-xs opacity-30 mx-1">m</span> {result.timeTaken % 60}<span className="text-xs opacity-30 mx-1">s</span></div>
                            </div>
                        </div>

                        <button className="dash-btn-primary" style={{ width: '100%', height: '60px', borderRadius: '20px', fontSize: '1.2rem', fontWeight: 800 }} onClick={onClose}>
                            Return to Learning Hub
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizModal;
