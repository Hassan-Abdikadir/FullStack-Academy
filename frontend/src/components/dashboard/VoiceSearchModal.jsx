import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Search, Sparkles, Navigation, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { triggerHaptic } from '../../utils/haptics';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import './VoiceSearchModal.css';

const dropdownVariant = {
    hidden: { opacity: 0, y: -8, scale: 0.96 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 28 } },
    exit: { opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.15 } },
};

const ROUTE_MAP = {
    'profile': { path: '/dashboard/student/profile', label: 'My Profile' },
    'edit profile': { path: '/dashboard/student/profile/edit', label: 'Edit Profile' },
    'settings': { path: '/dashboard/student/settings', label: 'Settings' },
    'account settings': { path: '/dashboard/student/settings', label: 'Account Settings' },
    'security': { path: '/dashboard/student/security', label: 'Security & 2FA' },
    '2fa': { path: '/dashboard/student/security', label: 'Security & 2FA' },
    'password': { path: '/dashboard/student/password', label: 'Change Password' },
    'change password': { path: '/dashboard/student/password', label: 'Change Password' },
    'courses': { path: '/dashboard/student/my-courses', label: 'My Courses' },
    'my courses': { path: '/dashboard/student/my-courses', label: 'My Courses' },
    'browse courses': { path: '/courses', label: 'Browse Courses' },
    'catalog': { path: '/courses', label: 'Course Catalog' },
    'certificates': { path: '/dashboard/student/certificates', label: 'Certificates' },
    'certificate': { path: '/dashboard/student/certificates', label: 'Certificates' },
    'scores': { path: '/dashboard/student/scores', label: 'Quiz Scores' },
    'marks': { path: '/dashboard/student/scores', label: 'Quiz Marks' },
    'analytics': { path: '/dashboard/student/analytics', label: 'Learning Analytics' },
    'progress': { path: '/dashboard/student/analytics', label: 'Progress Analytics' },
    'goals': { path: '/dashboard/student/goals', label: 'Learning Goals' },
    'achievements': { path: '/dashboard/student/achievements', label: 'Achievements' },
    'messages': { path: '/dashboard/student/messages', label: 'Messages' },
    'notifications': { path: '/dashboard/student/notifications', label: 'Notifications' },
    'billing': { path: '/dashboard/student/billing', label: 'Billing' },
    'help': { path: '/dashboard/student/help', label: 'Help Center' },
    'support': { path: '/dashboard/student/help', label: 'Support Desk' },
    'recycle bin': { path: '/dashboard/student/recycle-bin', label: 'Recycle Bin' },
    'trash': { path: '/dashboard/student/recycle-bin', label: 'Trash' },
    'dashboard': { path: '/dashboard/student', label: 'Student Dashboard' },
};

const QUICK_CHIPS = [
    { label: 'Profile', icon: '👤', keyword: 'profile' },
    { label: 'Courses', icon: '📚', keyword: 'courses' },
    { label: 'Settings', icon: '⚙️', keyword: 'settings' },
    { label: 'Security', icon: '🛡️', keyword: 'security' },
    { label: 'Certificates', icon: '🏆', keyword: 'certificates' },
    { label: 'Analytics', icon: '📊', keyword: 'analytics' },
    { label: 'Help', icon: '❓', keyword: 'help' },
];

const VoiceSearchModal = ({ isOpen, onClose, onSearch }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');

    const processCommand = (text) => {
        if (!text || !text.trim()) return;
        const cleanText = text.toLowerCase().trim();

        // Check if spoken text matches any registered route keyword
        for (const [keyword, info] of Object.entries(ROUTE_MAP)) {
            if (cleanText.includes(keyword)) {
                triggerHaptic('success');
                toast.success(`🎙️ Voice Command: Navigating to ${info.label}...`, { icon: '🚀' });
                navigate(info.path);
                onClose();
                return;
            }
        }

        // Otherwise pass text to Command Palette search
        if (onSearch) {
            onSearch(text);
        }
        onClose();
    };

    useEffect(() => {
        if (!isOpen) {
            setIsListening(false);
            setTranscript('');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
            triggerHaptic('medium');
        };

        recognition.onresult = (event) => {
            const current = event.resultIndex;
            const text = event.results[current][0].transcript;
            setTranscript(text);

            // If final result, process automatically
            if (event.results[current].isFinal) {
                setTimeout(() => processCommand(text), 400);
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            console.warn('Speech recognition error:', event.error);
            setIsListening(false);
        };

        try {
            recognition.start();
        } catch (e) {
            console.error(e);
        }

        return () => {
            try { recognition.stop(); } catch (e) {}
        };
    }, [isOpen]);

    const handleConfirm = () => {
        if (transcript.trim()) {
            processCommand(transcript);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="voice-dropdown-card"
                    variants={dropdownVariant}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    style={{
                        position: 'absolute',
                        top: 48,
                        right: 0,
                        width: 330,
                        background: 'rgba(7, 12, 38, 0.98)',
                        backdropFilter: 'blur(32px)',
                        border: '1px solid rgba(5, 99, 243, 0.35)',
                        borderRadius: 20,
                        padding: '20px 18px',
                        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 30px rgba(5, 99, 243, 0.25)',
                        zIndex: 1000,
                        textAlign: 'center'
                    }}
                >
                    <button
                        className="no-gradient"
                        onClick={onClose}
                        style={{
                            position: 'absolute', top: 14, right: 14,
                            background: 'rgba(255,255,255,0.05)', border: 'none',
                            borderRadius: 8, width: 26, height: 26,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'rgba(255,255,255,0.5)', cursor: 'pointer'
                        }}
                    >
                        <X size={14} />
                    </button>

                    <div className={`voice-mic-circle ${isListening ? 'listening' : ''}`} style={{ width: 64, height: 64, margin: '6px auto 14px' }}>
                        {isListening ? <Mic size={28} /> : <MicOff size={28} />}
                    </div>

                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>
                        {isListening ? 'Listening...' : 'AI Voice Navigator'}
                    </h4>
                    <p style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.5)', margin: '0 0 12px' }}>
                        Speak any page name (e.g. "Profile", "Courses", "Settings")
                    </p>

                    {/* Live Transcript / Input Box */}
                    <div style={{ position: 'relative', marginBottom: 12 }}>
                        <input
                            type="text"
                            value={transcript}
                            onChange={(e) => setTranscript(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); }}
                            placeholder='Speak or type (e.g. "Profile", "Courses")...'
                            style={{
                                width: '100%',
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid rgba(5,99,243,0.3)',
                                borderRadius: 12,
                                padding: '10px 36px 10px 12px',
                                color: '#fff',
                                fontSize: '0.85rem',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                        <button
                            className="no-gradient"
                            onClick={handleConfirm}
                            style={{
                                position: 'absolute', right: 6, top: 6, bottom: 6,
                                background: 'rgba(5,99,243,0.8)', border: 'none',
                                borderRadius: 8, padding: '0 10px', color: '#fff',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}
                        >
                            <ArrowRight size={14} />
                        </button>
                    </div>

                    {/* Quick Command Chips */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 10 }}>
                        {QUICK_CHIPS.map(chip => (
                            <button
                                key={chip.keyword}
                                className="no-gradient"
                                onClick={() => processCommand(chip.keyword)}
                                style={{
                                    padding: '4px 10px',
                                    borderRadius: 14,
                                    background: 'rgba(255,255,255,0.04)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    color: 'rgba(255,255,255,0.7)',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    transition: 'all 0.15s'
                                }}
                            >
                                <span>{chip.icon}</span> {chip.label}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default VoiceSearchModal;
