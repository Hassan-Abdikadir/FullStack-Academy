import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { flashcardsAPI } from '../../../../services/api';
import { 
    Layers, RefreshCw, Check, X, Sparkles, Brain, 
    ArrowRight, ArrowLeft, RotateCcw, Volume2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentFlashcards() {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const fetchFlashcards = async () => {
        try {
            setLoading(true);
            const res = await flashcardsAPI.getAll();
            const data = res.data?.data || res.data || [];
            setCards(data);
        } catch (err) {
            toast.error('Failed to load flashcards');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFlashcards();
    }, []);

    const currentCard = cards[currentIndex] || {
        category: 'General',
        question: 'No flashcards created yet.',
        answer: 'Add flashcards to begin active recall testing.'
    };

    const masteredCount = cards.filter(c => c.isMastered).length;

    const handleNext = () => {
        if (cards.length === 0) return;
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % cards.length);
    };

    const handlePrev = () => {
        if (cards.length === 0) return;
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    };

    const handleMastered = async () => {
        if (!currentCard || !currentCard._id) return;
        try {
            const res = await flashcardsAPI.toggleMastered(currentCard._id);
            const updated = res.data?.data || res.data;
            setCards(prev => prev.map(c => c._id === updated._id ? updated : c));
            toast.success(updated.isMastered ? 'Card marked as Mastered! 🧠✨' : 'Marked for review');
            handleNext();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    return (
        <DashboardLayout title="Smart Flashcards & Spaced Repetition">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(5,99,243,0.12) 50%, rgba(245,158,11,0.08) 100%)',
                        border: '1px solid rgba(139,92,246,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c4b5fd' }}>
                                <Brain size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: '2px' }}>AI Memory Spaced Repetition</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Interactive Study Flashcards
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Master complex software concepts using active recall flashcards saved directly to your account.
                        </p>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '14px 24px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Mastered Concepts</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10b981' }}>{masteredCount} Cards</div>
                    </div>
                </motion.div>

                {/* ══ FLASHCARD STAGE ══ */}
                {loading ? (
                    <div className="premium-spinner-container">
                        <div className="premium-spinner" />
                        <p className="premium-spinner-text">Loading flashcards…</p>
                    </div>
                ) : (
                    <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
                        
                        {/* Card Element */}
                        <div 
                            onClick={() => setIsFlipped(!isFlipped)}
                            style={{
                                width: '100%', height: 320, borderRadius: 28, background: '#0a0f1d',
                                border: '1px solid rgba(139,92,246,0.3)', padding: 36,
                                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                                cursor: 'pointer', position: 'relative', overflow: 'hidden',
                                boxShadow: '0 20px 60px rgba(0,0,0,0.5)', userSelect: 'none'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#a78bfa', background: 'rgba(139,92,246,0.15)', padding: '4px 12px', borderRadius: 8 }}>
                                    {currentCard.category}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                                    Click to Flip 🔄 ({cards.length > 0 ? currentIndex + 1 : 0} of {cards.length})
                                </span>
                            </div>

                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                {!isFlipped ? (
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff', lineHeight: 1.4 }}>
                                        {currentCard.question}
                                    </h2>
                                ) : (
                                    <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.7 }}>
                                        {currentCard.answer}
                                    </p>
                                )}
                            </div>

                            <div style={{ fontSize: '0.75rem', color: isFlipped ? '#10b981' : '#60a5fa', textAlign: 'center', fontWeight: 700 }}>
                                {isFlipped ? '✅ Answer Revealed' : '❓ Question Side'}
                            </div>
                        </div>

                        {/* Navigation Controls */}
                        <div style={{ display: 'flex', gap: 14, width: '100%', justifyContent: 'center' }}>
                            <button onClick={handlePrev} className="dash-btn-outline" style={{ padding: '12px 20px' }}>
                                <ArrowLeft size={16} /> Previous
                            </button>
                            <button onClick={handleMastered} className="dash-btn-primary" style={{ padding: '12px 24px', background: currentCard?.isMastered ? '#64748b' : 'linear-gradient(135deg, #10b981, #0563f3)', border: 'none' }}>
                                <Check size={16} /> {currentCard?.isMastered ? 'Mastered ✓' : 'Mark Mastered'}
                            </button>
                            <button onClick={handleNext} className="dash-btn-outline" style={{ padding: '12px 20px' }}>
                                Next <ArrowRight size={16} />
                            </button>
                        </div>

                    </div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
