import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

/**
 * useVoiceCommand Hook
 * Handles Speech Recognition for English and Somali commands.
 */
export const useVoiceCommand = (onLogout) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const navigate = useNavigate();

    // Command Dictionary: Maps English & Somali phrases to Actions/Routes
    const COMMANDS = {
        // --- Navigation: Courses ---
        'courses': '/dashboard/student/courses',
        'koorso': '/dashboard/student/courses',
        'koorsooyinka': '/dashboard/student/courses',
        'learning': '/dashboard/student/courses',
        'waxbarashada': '/dashboard/student/courses',

        // --- Navigation: Dashboard ---
        'dashboard': '/dashboard',
        'home': '/dashboard',
        'bogga hore': '/dashboard',
        'daashboor': '/dashboard',

        // --- Navigation: Profile/Account ---
        'profile': '/dashboard/account',
        'account': '/dashboard/account',
        'account-kayga': '/dashboard/account',
        'astaynta': '/dashboard/account',
        'settings': '/dashboard/account/settings',

        // --- Navigation: Certificates ---
        'certificates': '/dashboard/student/certificates',
        'shahaado': '/dashboard/student/certificates',
        'shahaadooyinka': '/dashboard/student/certificates',
        'verify': '/verify',
        'xaqiijin': '/verify',

        // --- Actions: Logout ---
        'logout': 'LOGOUT_ACTION',
        'sign out': 'LOGOUT_ACTION',
        'ka bax': 'LOGOUT_ACTION',
        'kabax': 'LOGOUT_ACTION',
    };

    const processCommand = useCallback((text) => {
        const lowerText = text.toLowerCase();
        console.log('Processing Voice Command:', lowerText);

        // Find matching command
        for (const [phrase, action] of Object.entries(COMMANDS)) {
            if (lowerText.includes(phrase)) {
                if (action === 'LOGOUT_ACTION') {
                    toast.success('Logging out... / Waad baxaysaa...', { icon: '👋' });
                    if (onLogout) onLogout();
                    navigate('/');
                } else {
                    toast.success(`Navigating to ${phrase}...`, { icon: '🚀' });
                    navigate(action);
                }
                return true;
            }
        }

        // If no command recognized
        toast.error('Command not recognized. / Amarka lama fahmin.', { id: 'voice-error' });
        return false;
    }, [navigate, onLogout]);

    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            toast.error('Voice commands not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        
        recognition.lang = 'en-US'; 
        recognition.interimResults = true; // Enabled for real-time feedback
        recognition.maxAlternatives = 1;
        recognition.continuous = false;

        recognition.onstart = () => {
            setIsListening(true);
            setTranscript('');
            toast('Listening... / Waan ku maqlayaa...', { id: 'voice-status', icon: '🎙️', duration: 4000 });
        };

        recognition.onresult = (event) => {
            let currentTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                currentTranscript += event.results[i][0].transcript;
            }
            
            setTranscript(currentTranscript);

            // Show what AI is hearing in real-time
            toast(currentTranscript, { id: 'voice-live', icon: '💬', duration: 1000 });

            // If it's a final result, process it
            if (event.results[event.results.length - 1].isFinal) {
                processCommand(currentTranscript);
            }
        };

        recognition.onerror = (event) => {
            setIsListening(false);
            if (event.error === 'not-allowed') {
                toast.error('Microphone access denied.');
            } else {
                toast.error('Voice error. Try again.');
            }
        };

        recognition.onend = () => {
            setIsListening(false);
            // Clear live transcript toast after a delay
            setTimeout(() => toast.dismiss('voice-live'), 1000);
        };

        recognition.start();
    };

    return {
        isListening,
        transcript,
        startListening
    };
};
