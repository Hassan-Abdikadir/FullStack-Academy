import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Flame, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { gamificationAPI } from '../../../../services/api';

const MODES = {
    work: { label: 'Focus Session', time: 25 * 60, color: '#0563f3', xp: 25 },
    shortBreak: { label: 'Short Break', time: 5 * 60, color: '#10b981', xp: 5 },
    longBreak: { label: 'Long Break', time: 15 * 60, color: '#8b5cf6', xp: 10 },
};

const AMBIENT_SOUNDS = [
    { id: 'none', label: 'Mute / Silence', icon: '🔇' },
    { id: 'rain', label: 'Lofi Rain', icon: '🌧️', url: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_db6591201e.mp3?filename=soft-rain-ambient-111154.mp3' },
    { id: 'lofi', label: 'Deep Focus Lofi', icon: '🎧', url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a1e204.mp3?filename=lofi-study-112191.mp3' },
    { id: 'stream', label: 'Forest River', icon: '🌲', url: 'https://cdn.pixabay.com/download/audio/2021/09/06/audio_9bd9bc4bc0.mp3?filename=gentle-stream-18151.mp3' },
];

const PomodoroTimer = ({ onXpEarned }) => {
    const [mode, setMode] = useState('work');
    const [timeLeft, setTimeLeft] = useState(MODES.work.time);
    const [isRunning, setIsRunning] = useState(false);
    const [selectedSound, setSelectedSound] = useState('none');
    const [audioObj, setAudioObj] = useState(null);
    const [completedSessions, setCompletedSessions] = useState(0);

    const currentConfig = MODES[mode];

    useEffect(() => {
        let interval = null;
        if (isRunning && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isRunning) {
            setIsRunning(false);
            handleSessionComplete();
        }
        return () => clearInterval(interval);
    }, [isRunning, timeLeft]);

    // Handle Ambient Audio Playback
    useEffect(() => {
        if (audioObj) {
            audioObj.pause();
        }
        const sound = AMBIENT_SOUNDS.find(s => s.id === selectedSound);
        if (sound && sound.url && isRunning) {
            const newAudio = new Audio(sound.url);
            newAudio.loop = true;
            newAudio.volume = 0.4;
            newAudio.play().catch(() => {});
            setAudioObj(newAudio);
        } else {
            setAudioObj(null);
        }

        return () => {
            if (audioObj) audioObj.pause();
        };
    }, [selectedSound, isRunning]);

    const handleSessionComplete = async () => {
        setCompletedSessions(prev => prev + 1);
        toast.success(`🎉 Session Finished! You earned +${currentConfig.xp} XP!`, { duration: 5000 });
        try {
            await gamificationAPI.addXP({ amount: currentConfig.xp, reason: `Completed ${currentConfig.label}` });
            if (onXpEarned) onXpEarned(currentConfig.xp);
        } catch (e) {
            console.error(e);
        }
        // Auto switch mode
        if (mode === 'work') {
            const nextMode = (completedSessions + 1) % 4 === 0 ? 'longBreak' : 'shortBreak';
            setMode(nextMode);
            setTimeLeft(MODES[nextMode].time);
        } else {
            setMode('work');
            setTimeLeft(MODES.work.time);
        }
    };

    const toggleTimer = () => setIsRunning(!isRunning);

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(currentConfig.time);
    };

    const changeMode = (newMode) => {
        setMode(newMode);
        setIsRunning(false);
        setTimeLeft(MODES[newMode].time);
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const progress = ((currentConfig.time - timeLeft) / currentConfig.time) * 100;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${currentConfig.color}, transparent)` }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: `${currentConfig.color}15`, border: `1px solid ${currentConfig.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: currentConfig.color }}>
                        <Clock size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Pomodoro Focus Timer</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Boost deep work & earn XP</p>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', padding: '4px 10px', borderRadius: 20, fontSize: '0.75rem', color: '#f59e0b', fontWeight: 800 }}>
                    <Flame size={13} fill="currentColor" /> {completedSessions} Sessions
                </div>
            </div>

            {/* Mode Switchers */}
            <div style={{ display: 'flex', gap: 8, background: 'rgba(0,0,0,0.2)', padding: 4, borderRadius: 12, marginBottom: 20 }}>
                {Object.keys(MODES).map((key) => {
                    const cfg = MODES[key];
                    const active = mode === key;
                    return (
                        <button
                            key={key}
                            onClick={() => changeMode(key)}
                            style={{
                                flex: 1, padding: '8px 12px', borderRadius: 9, border: 'none', fontSize: '0.75rem', fontWeight: 800,
                                cursor: 'pointer', transition: 'all 0.2s',
                                background: active ? cfg.color : 'transparent',
                                color: active ? '#fff' : 'rgba(255,255,255,0.5)',
                                boxShadow: active ? `0 4px 12px ${cfg.color}40` : 'none'
                            }}
                        >
                            {cfg.label}
                        </button>
                    );
                })}
            </div>

            {/* Circular / Large Timer Display */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '15px 0' }}>
                <div style={{ position: 'relative', width: 170, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="170" height="170" viewBox="0 0 170 170">
                        <circle cx="85" cy="85" r="75" stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="transparent" />
                        <motion.circle
                            cx="85" cy="85" r="75"
                            stroke={currentConfig.color}
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={471}
                            strokeDashoffset={471 - (471 * progress) / 100}
                            strokeLinecap="round"
                            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.5s ease' }}
                        />
                    </svg>
                    <div style={{ position: 'absolute', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#fff', letterSpacing: '-1px', fontFamily: 'monospace' }}>
                            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: currentConfig.color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', marginTop: -4 }}>
                            +{currentConfig.xp} XP Reward
                        </div>
                    </div>
                </div>

                {/* Play / Pause / Reset Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
                    <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={toggleTimer}
                        style={{
                            padding: '10px 26px', borderRadius: 14, border: 'none',
                            background: isRunning ? '#f43f5e' : `linear-gradient(135deg, ${currentConfig.color}, #8b5cf6)`,
                            color: '#fff', fontWeight: 900, fontSize: '0.88rem', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 8,
                            boxShadow: `0 8px 20px ${currentConfig.color}40`
                        }}
                    >
                        {isRunning ? <><Pause size={16} /> Pause</> : <><Play size={16} fill="currentColor" /> Start Focus</>}
                    </motion.button>

                    <button
                        onClick={resetTimer}
                        style={{
                            width: 40, height: 40, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.03)', color: 'rgba(255,255,255,0.6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                        title="Reset Timer"
                    >
                        <RotateCcw size={15} />
                    </button>
                </div>
            </div>

            {/* Ambient Sound Selector */}
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Volume2 size={12} /> Ambient Focus Audio
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                    {AMBIENT_SOUNDS.map(snd => (
                        <button
                            key={snd.id}
                            onClick={() => setSelectedSound(snd.id)}
                            style={{
                                padding: '8px 10px', borderRadius: 10, border: selectedSound === snd.id ? `1px solid ${currentConfig.color}` : '1px solid rgba(255,255,255,0.06)',
                                background: selectedSound === snd.id ? `${currentConfig.color}15` : 'rgba(255,255,255,0.02)',
                                color: selectedSound === snd.id ? '#fff' : 'rgba(255,255,255,0.5)',
                                fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', textAlign: 'left',
                                display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s'
                            }}
                        >
                            <span>{snd.icon}</span> <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{snd.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};

export default PomodoroTimer;
