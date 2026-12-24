import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, RotateCw, Sparkles, Check, ChevronRight, ChevronLeft, ThumbsUp, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const DEFAULT_FLASHCARDS = [
    { id: 1, topic: 'React Hooks', question: 'What is the main purpose of useEffect hook in React?', answer: 'useEffect handles side effects in functional components such as data fetching, subscriptions, or manually manipulating DOM elements.', level: 'Medium' },
    { id: 2, topic: 'JavaScript ES6', question: 'What is the difference between let, const, and var?', answer: 'var is function-scoped and hoisted. let and const are block-scoped. const variables cannot be reassigned after declaration.', level: 'Easy' },
    { id: 3, topic: 'Node.js & Express', question: 'Explain middleware functions in Express.js.', answer: 'Middleware functions have access to the request object (req), response object (res), and the next middleware function in the application’s request-response cycle.', level: 'Hard' },
    { id: 4, topic: 'Database & SQL', question: 'What is an ACID property in relational database management systems?', answer: 'ACID stands for Atomicity, Consistency, Isolation, and Durability - properties that guarantee reliable database transaction processing.', level: 'Hard' },
];

const AIFlashcardsWidget = ({ onXpEarned }) => {
    const [cards, setCards] = useState(DEFAULT_FLASHCARDS);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [reviewedCount, setReviewedCount] = useState(0);

    const currentCard = cards[currentIndex];

    const handleFlip = () => setIsFlipped(!isFlipped);

    const handleRate = (rating) => {
        setIsFlipped(false);
        setReviewedCount(prev => prev + 1);

        if (rating === 'easy' && onXpEarned) {
            onXpEarned(10);
            toast.success('Great recall! +10 XP', { icon: '✨' });
        }

        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % cards.length);
        }, 200);
    };

    const handleNext = () => {
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % cards.length);
    };

    const handlePrev = () => {
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev === 0 ? cards.length - 1 : prev - 1));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #ec4899, #8b5cf6)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(236,72,153,0.15)', border: '1px solid rgba(236,72,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ec4899' }}>
                        <Layers size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>AI Flashcards (Active Recall)</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Spaced repetition memory trainer</p>
                    </div>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ec4899', background: 'rgba(236,72,153,0.1)', padding: '4px 10px', borderRadius: 20 }}>
                    {currentIndex + 1} / {cards.length}
                </div>
            </div>

            {/* Flashcard 3D Perspective Box */}
            <div style={{ perspective: 1000, margin: '12px 0' }}>
                <motion.div
                    onClick={handleFlip}
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    style={{
                        minHeight: 180, borderRadius: 20, cursor: 'pointer',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
                        border: '1px solid rgba(255,255,255,0.08)',
                        padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                        transformStyle: 'preserve-3d', position: 'relative',
                        boxShadow: isFlipped ? '0 12px 30px rgba(139,92,246,0.15)' : '0 8px 24px rgba(0,0,0,0.2)'
                    }}
                >
                    {/* Top Meta */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.68rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', color: '#ec4899', background: 'rgba(236,72,153,0.1)', padding: '3px 8px', borderRadius: 6 }}>
                            {currentCard.topic}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <RotateCw size={12} /> {isFlipped ? 'Answer' : 'Tap to Flip'}
                        </span>
                    </div>

                    {/* Card Content (Front vs Back) */}
                    <div style={{ margin: '16px 0', transform: isFlipped ? 'rotateY(180deg)' : 'none' }}>
                        {!isFlipped ? (
                            <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.5 }}>
                                {currentCard.question}
                            </h4>
                        ) : (
                            <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', margin: 0, lineHeight: 1.6 }}>
                                {currentCard.answer}
                            </p>
                        )}
                    </div>

                    {/* Bottom Indicator */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', transform: isFlipped ? 'rotateY(180deg)' : 'none' }}>
                        <span>Level: {currentCard.level}</span>
                        <span>Click card to show answer</span>
                    </div>
                </motion.div>
            </div>

            {/* Self Rating Bar if Flipped, else Navigation */}
            {isFlipped ? (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button
                        onClick={() => handleRate('hard')}
                        style={{ flex: 1, padding: '8px', borderRadius: 10, border: 'none', background: 'rgba(244,63,94,0.2)', color: '#f43f5e', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                    >
                        😅 Hard
                    </button>
                    <button
                        onClick={() => handleRate('good')}
                        style={{ flex: 1, padding: '8px', borderRadius: 10, border: 'none', background: 'rgba(245,158,11,0.2)', color: '#f59e0b', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                    >
                        👍 Good
                    </button>
                    <button
                        onClick={() => handleRate('easy')}
                        style={{ flex: 1, padding: '8px', borderRadius: 10, border: 'none', background: 'rgba(16,185,129,0.2)', color: '#10b981', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
                    >
                        ⚡ Easy (+10 XP)
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                    <button onClick={handlePrev} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#fff', padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                        <ChevronLeft size={14} /> Previous
                    </button>
                    <button onClick={handleNext} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#fff', padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 700 }}>
                        Next <ChevronRight size={14} />
                    </button>
                </div>
            )}
        </motion.div>
    );
};

export default AIFlashcardsWidget;
