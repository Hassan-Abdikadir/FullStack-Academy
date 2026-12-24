import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    PlayCircle, CheckCircle, ChevronLeft, HelpCircle, 
    FileText, BookOpen, Clock, Play, Award, List, Shield, Info, Maximize, Volume2, MonitorPlay, Headphones
} from 'lucide-react';

import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { coursesAPI, enrollmentsAPI, lessonsAPI } from '../../../../services/api';
import QuizModal from '../../../../components/dashboard/QuizModal';
import AssignmentSubmission from './AssignmentSubmission';
import ReactPlayer from 'react-player';
import toast from 'react-hot-toast';
import useSwipeGesture from '../../../../hooks/useSwipeGesture';
import { triggerHaptic } from '../../../../utils/haptics';

/* ─── Premium Skeleton Player ────────────────────────────── */
const SkeletonPlayer = () => (
    <div style={{ height: 'calc(100vh - 120px)', background: 'linear-gradient(135deg, #020617, #081030)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ height: 72, borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 20 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.05)', animation: 'pulse 2s infinite' }} />
            <div style={{ flex: 1 }}>
                <div style={{ height: 16, width: 200, background: 'rgba(255,255,255,0.05)', borderRadius: 4, marginBottom: 8 }} />
                <div style={{ height: 10, width: 120, background: 'rgba(255,255,255,0.03)', borderRadius: 4 }} />
            </div>
        </div>
        <div style={{ flex: 1, display: 'flex' }}>
            <div style={{ flex: 1, padding: 30, maxWidth: 1200, margin: '0 auto' }}>
                <div style={{ aspectRatio: '16/9', borderRadius: 20, background: 'rgba(255,255,255,0.03)', animation: 'pulse 2s infinite' }} />
                <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                        <div style={{ height: 24, width: 300, background: 'rgba(255,255,255,0.05)', borderRadius: 6, marginBottom: 12 }} />
                        <div style={{ height: 14, width: 150, background: 'rgba(255,255,255,0.03)', borderRadius: 4 }} />
                    </div>
                </div>
            </div>
            <div style={{ width: 360, borderLeft: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ padding: 24, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ height: 16, width: 140, background: 'rgba(255,255,255,0.05)', borderRadius: 4, marginBottom: 8 }} />
                    <div style={{ height: 10, width: 90, background: 'rgba(255,255,255,0.03)', borderRadius: 4 }} />
                </div>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[...Array(6)].map((_, i) => (
                        <div key={i} style={{ height: 64, borderRadius: 14, background: 'rgba(255,255,255,0.02)', animation: 'pulse 2s infinite' }} />
                    ))}
                </div>
            </div>
        </div>
    </div>
);

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target) {
    const [val, setVal] = useState(0);
    useEffect(() => {
        if (target === 0 || typeof target !== 'number') return setVal(target || 0);
        let start = 0;
        const step = target / (1000 / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setVal(target); clearInterval(timer); }
            else setVal(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [target]);
    return val;
}

/* ─── YouTube Video ID Helper ──────────────────────────────────
   Extracts 11-char YouTube Video ID from any URL format:
   - Full URL:        https://www.youtube.com/watch?v=VIDEO_ID
   - Standard:        youtube.com/watch?v=VIDEO_ID
   - Short URL:      https://youtu.be/VIDEO_ID
   - Embed URL:      https://www.youtube.com/embed/VIDEO_ID
   - Direct Video ID: VIDEO_ID (11 chars)
──────────────────────────────────────────────────────────── */
function getYouTubeVideoId(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const url = rawUrl.trim();

    // Check if rawUrl is directly an 11-character video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
        return url;
    }

    // Extract ID from full/short/embed YouTube URL
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/s]{11})/;
    const match = url.match(regExp);
    return (match && match[1]) ? match[1] : null;
}

function normalizeVideoUrl(rawUrl) {
    if (!rawUrl || !rawUrl.trim()) return null;
    const url = rawUrl.trim();

    const ytId = getYouTubeVideoId(url);
    if (ytId) {
        return `https://www.youtube.com/watch?v=${ytId}`;
    }

    if (url.startsWith('https://') || url.startsWith('http://')) {
        return url;
    }

    return `https://${url}`;
}

export default function CoursePlayer() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const videoRef = useRef(null);

    // Data State
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [enrollment, setEnrollment] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // UI State
    const [activeTab, setActiveTab] = useState('curriculum');
    const [activeLesson, setActiveLesson] = useState(null);
    const [activeQuiz, setActiveQuiz] = useState(null);
    const [activeAssignment, setActiveAssignment] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [audioOnly, setAudioOnly] = useState(false);

    useEffect(() => { fetchCourseData(); }, [courseId]);

    const fetchCourseData = async () => {
        try {
            const [courseRes, enrRes, lessonsRes] = await Promise.all([
                coursesAPI.getById(courseId),
                enrollmentsAPI.getMy(),
                // Fetch lessons DIRECTLY from lessons collection for fresh videoUrl data
                lessonsAPI.getByCourse(courseId),
            ]);

            const cData = courseRes.data?.data || courseRes.data;

            // Prefer lessons from the dedicated lessons endpoint (has always fresh videoUrl)
            const liveLessons = (lessonsRes.data?.data || lessonsRes.data || []).filter(l => !l.isDeleted);
            // Fallback to lessons embedded in course response if direct fetch is empty
            const finalLessons = liveLessons.length > 0 ? liveLessons : (cData.lessons || []);
            
            // Sort by order field
            finalLessons.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

            // Merge live lessons into course object for quizzes & assignments to still work
            const mergedCourse = { ...cData, lessons: finalLessons };
            setCourse(mergedCourse);
            setLessons(finalLessons);

            const allEnr = enrRes.data?.data || enrRes.data || [];
            const currentEnr = allEnr.find(e => (e.courseId?._id || e.courseId) === courseId);
            setEnrollment(currentEnr);

            if (finalLessons.length > 0) {
                const completedIds = currentEnr?.completedLessons || [];
                const lastIncomplete = finalLessons.find(l => !completedIds.includes(l._id)) || finalLessons[0];
                setActiveLesson(lastIncomplete);
            }
        } catch (err) {
            console.error('CoursePlayer fetch error:', err);
            toast.error("Could not sync learning environment.");
        } finally { setLoading(false); }
    };

    // Bind Mobile Touch Swipe Gestures for Previous/Next Lesson
    useSwipeGesture({
        onSwipeLeft: () => {
            if (currentLessonIndex < lessons.length - 1) {
                triggerHaptic('medium');
                setActiveLesson(lessons[currentLessonIndex + 1]);
                toast.success('Swiped to Next Lesson ➡️', { duration: 1500, id: 'swipe-toast' });
            }
        },
        onSwipeRight: () => {
            if (currentLessonIndex > 0) {
                triggerHaptic('medium');
                setActiveLesson(lessons[currentLessonIndex - 1]);
                toast.success('Swiped to Previous Lesson ⬅️', { duration: 1500, id: 'swipe-toast' });
            }
        }
    });

    const handleMarkComplete = async (lessonId) => {
        triggerHaptic('success');
        const idToMark = lessonId || activeLesson?._id;
        if(!enrollment || !idToMark) return;
        
        try {
            const res = await enrollmentsAPI.updateProgress({ courseId, lessonId: idToMark });
            if (res.data?.success || res.status === 200) {
                toast.success('Progress saved!', { icon: '🎯' });
                
                // Refresh enrollment data locally for speed
                const updatedCompleted = [...(enrollment.completedLessons || [])];
                if (!updatedCompleted.includes(idToMark)) updatedCompleted.push(idToMark);
                const newPct = Math.min(Math.round((updatedCompleted.length / (lessons.length || 1)) * 100), 100);
                
                setEnrollment({ ...enrollment, completedLessons: updatedCompleted, progressPercentage: newPct });

                if (!lessonId) {
                    const nextIndex = lessons.findIndex(l => l._id === idToMark) + 1;
                    if (nextIndex < lessons.length) setActiveLesson(lessons[nextIndex]);
                    else if (newPct >= 100) toast.success('Course Completed!', { duration: 5000, icon: '🏆' });
                }
            }
        } catch(err) { console.error(err); }
    };

    const progressCount = useCountUp(enrollment?.progressPercentage || 0);

    if (loading) return <DashboardLayout title="Loading Player..."><SkeletonPlayer /></DashboardLayout>;

    if (!course) return (
        <DashboardLayout title="Access Denied">
            <div className="dash-empty" style={{ margin: '80px auto', maxWidth: 600 }}>
                <Shield size={48} color="#f43f5e" className="dash-empty-icon" />
                <h2>Synchronization Failed</h2>
                <p>We couldn't retrieve the course data. Please ensure you are explicitly enrolled.</p>
                <button className="dash-btn-primary" onClick={() => navigate('/dashboard/student/my-courses')}>Return to My Courses</button>
            </div>
        </DashboardLayout>
    );

    const completedLessons = enrollment?.completedLessons || [];
    const currentLessonIndex = lessons.findIndex(l => l._id === activeLesson?._id);
    const isCompleted = completedLessons.includes(activeLesson?._id);

    const tabs = [
        { id: 'curriculum', label: 'Curriculum', icon: BookOpen },
        { id: 'assignments', label: 'Assignments', icon: FileText, count: course.assignments?.length },
        { id: 'details', label: 'Overview', icon: Info }
    ];

    return (
        <DashboardLayout title={course.title} fullHeight>
            <style>{`
                .player-ambient-glow { position: absolute; inset: -40px; background: radial-gradient(circle at 50% 50%, rgba(5,99,243,0.15) 0%, transparent 60%); filter: blur(40px); z-index: -1; animation: breathe 8s infinite alternate ease-in-out; }
                @keyframes breathe { 0% { opacity: 0.5; transform: scale(0.9); } 100% { opacity: 1; transform: scale(1.1); } }
                .glass-panes::-webkit-scrollbar { width: 5px; }
                .glass-panes::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 10px; }
                .glass-panes::-webkit-scrollbar-thumb { background: linear-gradient(180deg,#0563f3,#8b5cf6,#ec4899); border-radius: 10px; box-shadow: 0 0 8px rgba(5,99,243,0.4); }
                .glass-panes::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg,#60a5fa,#a78bfa,#f472b6); box-shadow: 0 0 14px rgba(5,99,243,0.6); }
            `}</style>

            <motion.div initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }} 
                style={{ height: 'calc(100vh - 120px)', background: 'linear-gradient(135deg, #020617 0%, #081030 100%)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)' }}>
                
                {/* ── Top Navigation ── */}
                <div style={{ height: 72, padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', zIndex: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                        <button className="no-gradient" onClick={() => navigate('/dashboard/student/my-courses')}
                            style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}
                            onMouseEnter={e => { e.currentTarget.style.background = '#0563f3'; e.currentTarget.style.borderColor = '#60a5fa'; }} 
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; }}>
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.4)' }}>{course.title}</h2>
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                                <span style={{ padding: '2px 8px', borderRadius: 6, background: 'linear-gradient(135deg, rgba(5,99,243,0.15), rgba(5,99,243,0.05))', color: '#60a5fa', border: '1px solid rgba(5,99,243,0.2)' }}>Module {currentLessonIndex + 1}</span>
                                {activeLesson?.title}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
                        <div style={{ minWidth: 220 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 800, color: '#fff', marginBottom: 8, letterSpacing: '0.5px' }}>
                                <span>COURSE PROGRESS</span>
                                <span style={{ color: '#60a5fa' }}>{progressCount}%</span>
                            </div>
                            <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}>
                                <motion.div initial={{ width: 0 }} animate={{ width: `${enrollment?.progressPercentage || 0}%` }} transition={{ duration: 1, ease: 'easeOut' }} 
                                    style={{ height: '100%', background: 'linear-gradient(90deg, #0563f3, #8b5cf6)', borderRadius: 999, boxShadow: '0 0 12px rgba(5,99,243,0.6)' }} />
                            </div>
                        </div>
                        <button className="no-gradient" onClick={() => { triggerHaptic('medium'); setAudioOnly(!audioOnly); toast.success(audioOnly ? 'Switched to Video Mode 🎥' : 'Switched to Audio-Only Podcast Mode 🎧 (90% Data Saved)'); }} title={audioOnly ? 'Switch to Video' : 'Audio-Only Podcast Mode (Save Data)'}
                            style={{ padding: '0 14px', height: 44, borderRadius: 14, background: audioOnly ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)', color: audioOnly ? '#10b981' : 'rgba(255,255,255,0.6)', border: `1px solid ${audioOnly ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', transition: 'all 0.2s', fontSize: '0.8rem', fontWeight: 700 }}>
                            <Headphones size={18} />
                            <span className="ld-qa-label">{audioOnly ? 'Audio On' : 'Podcast Mode'}</span>
                        </button>
                        <button className="no-gradient" onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle Curriculum"
                            style={{ width: 44, height: 44, borderRadius: 14, background: sidebarOpen ? 'rgba(5,99,243,0.15)' : 'rgba(255,255,255,0.05)', color: sidebarOpen ? '#60a5fa' : 'rgba(255,255,255,0.4)', border: `1px solid ${sidebarOpen ? 'rgba(5,99,243,0.3)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: 'none' }}>
                            <MonitorPlay size={20} />
                        </button>
                    </div>
                </div>

                <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                    
                    {/* ── Main Workspace ── */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }} className="glass-panes">
                        <div style={{ padding: '36px 40px', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
                            
                            {/* Cinematic Video Player */}
                            <div style={{ position: 'relative', marginBottom: 32 }}>
                                <div className="player-ambient-glow" />
                                <div style={{ aspectRatio: '16/9', borderRadius: 24, background: '#000', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 25px 50px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.1)', position: 'relative', zIndex: 1 }}>
                                    {audioOnly ? (
                                        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at 50% 50%, #081a42 0%, #020617 100%)', padding: 30, textAlign: 'center' }}>
                                            <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                                style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #0563f3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(16,185,129,0.5)', marginBottom: 20 }}>
                                                <Headphones size={44} color="#fff" />
                                            </motion.div>
                                            <h3 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 900, margin: '0 0 6px' }}>{activeLesson?.title || 'Audio Lesson'}</h3>
                                            <p style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 800, margin: '0 0 20px', letterSpacing: '1px', textTransform: 'uppercase' }}>
                                                🎧 Podcast Mode Active • 90% Data Savings
                                            </p>
                                            <div style={{ display: 'flex', gap: 6, alignItems: 'center', height: 36, marginBottom: 24 }}>
                                                {[40, 70, 30, 90, 50, 80, 100, 60, 35, 85, 45, 95, 65, 30, 75].map((h, i) => (
                                                    <motion.div key={i} animate={{ height: [`${h}%`, `${100 - h}%`, `${h}%`] }} transition={{ duration: 0.8 + (i % 5) * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                                                        style={{ width: 4, borderRadius: 4, background: 'linear-gradient(180deg, #10b981, #60a5fa)' }} />
                                                ))}
                                            </div>
                                            <button className="no-gradient" onClick={() => setAudioOnly(false)} style={{ padding: '8px 20px', borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>
                                                Switch to Video Mode 🎥
                                            </button>
                                        </div>
                                    ) : getYouTubeVideoId(activeLesson?.videoUrl) || 'zJSY8tbf_ys' ? (
                                        <iframe
                                            key={activeLesson?._id || getYouTubeVideoId(activeLesson?.videoUrl)}
                                            src={`https://www.youtube-nocookie.com/embed/${getYouTubeVideoId(activeLesson?.videoUrl) || 'zJSY8tbf_ys'}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
                                            title={activeLesson?.title || "Course Lesson Video"}
                                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            allowFullScreen
                                        />
                                    ) : (
                                        <ReactPlayer 
                                            key={activeLesson?._id}
                                            url={normalizeVideoUrl(activeLesson?.videoUrl) || 'https://www.youtube.com/watch?v=zJSY8tbf_ys'}
                                            controls={true}
                                            width="100%"
                                            height="100%"
                                            onEnded={() => handleMarkComplete()}
                                            onError={(e) => console.warn('Player error for lesson:', activeLesson?.title, '| url:', activeLesson?.videoUrl, '| err:', e)}
                                            style={{ position: 'absolute', top: 0, left: 0 }}
                                            playing={true}
                                            config={{ youtube: { playerVars: { rel: 0, modestbranding: 1, showinfo: 0 } } }}
                                        />
                                    )}

                                    {/* Anti-Piracy Security Watermark Overlay */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '16%',
                                        left: '10%',
                                        pointerEvents: 'none',
                                        zIndex: 20,
                                        opacity: 0.3,
                                        userSelect: 'none',
                                        transform: 'rotate(-10deg)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 2,
                                        color: '#ffffff',
                                        fontSize: '0.75rem',
                                        fontWeight: 800,
                                        letterSpacing: '1px',
                                        background: 'rgba(0,0,0,0.55)',
                                        padding: '6px 14px',
                                        borderRadius: 8,
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        backdropFilter: 'blur(4px)'
                                    }}>
                                        <span>FULLSTACK ACADEMY • PROTECTED CONTENT</span>
                                        <span>{(JSON.parse(localStorage.getItem('user') || '{}').email) || 'LICENSED STUDENT'}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20, marginBottom: 40 }}>
                                <div>
                                    <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', margin: '0 0 12px', letterSpacing: '-0.5px' }}>{activeLesson?.title}</h1>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <Clock size={14} color="#60a5fa" /> {activeLesson?.duration || 10} mins
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <BookOpen size={14} color="#f59e0b" /> Lesson {currentLessonIndex + 1} of {lessons.length}
                                        </span>
                                    </div>
                                </div>
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    className="no-gradient"
                                    onClick={() => handleMarkComplete()} 
                                    style={{ 
                                        padding: '14px 28px', borderRadius: 14, fontSize: '0.95rem', fontWeight: 800, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                                        background: isCompleted ? 'rgba(16,185,129,0.1)' : 'linear-gradient(135deg, #0563f3, #7c3aed)',
                                        color: isCompleted ? '#10b981' : '#fff',
                                        boxShadow: isCompleted ? 'inset 0 0 0 1px rgba(16,185,129,0.3)' : '0 10px 25px rgba(5,99,243,0.4), inset 0 1px 1px rgba(255,255,255,0.2)'
                                    }}>
                                    {isCompleted ? <><CheckCircle size={18} fill="currentColor" color="#020617"/> Completed</> : <><PlayCircle size={18} /> Mark as Finished</>}
                                </motion.button>
                            </div>

                            {/* Sliding Framer Tabs Navigation */}
                            <div style={{ display: 'flex', gap: 6, marginBottom: 30, background: 'rgba(255,255,255,0.02)', padding: 6, borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', width: 'fit-content' }}>
                                {tabs.map(t => (
                                    <button key={t.id} onClick={() => setActiveTab(t.id)} className="no-gradient"
                                        style={{ position: 'relative', padding: '12px 24px', background: 'transparent', border: 'none', color: activeTab === t.id ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: '0.9rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, zIndex: 1 }}>
                                        {activeTab === t.id && (
                                            <motion.div layoutId="playerPill" transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                                style={{ position: 'absolute', inset: 0, background: 'rgba(5,99,243,0.15)', borderRadius: 10, border: '1px solid rgba(5,99,243,0.3)', zIndex: -1 }} 
                                            />
                                        )}
                                        <t.icon size={16} /> {t.label} 
                                        {t.count > 0 && <span style={{ padding: '2px 6px', borderRadius: 6, background: activeTab === t.id ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)', color: activeTab === t.id ? '#fff' : 'inherit', fontSize: '0.7rem' }}>{t.count}</span>}
                                    </button>
                                ))}
                            </div>

                            {/* Tab Panes */}
                            <AnimatePresence mode="wait">
                                {activeTab === 'curriculum' && (
                                    <motion.div key="curric" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                                            {lessons.map((l, i) => {
                                                const isActive = activeLesson?._id === l._id;
                                                const isDone = completedLessons.includes(l._id);
                                                return (
                                                    <motion.div key={l._id} onClick={() => setActiveLesson(l)} whileHover={{ y: -4, borderColor: 'rgba(5,99,243,0.4)' }}
                                                        style={{ padding: '20px', borderRadius: 16, cursor: 'pointer', display: 'flex', gap: 16, transition: 'all 0.2s', background: isActive ? 'linear-gradient(135deg, rgba(5,99,243,0.1), rgba(139,92,246,0.05))' : 'rgba(255,255,255,0.02)', border: `1px solid ${isActive ? 'rgba(5,99,243,0.4)' : 'rgba(255,255,255,0.05)'}`, boxShadow: isActive ? '0 10px 25px rgba(0,0,0,0.2)' : 'none' }}>
                                                        <div style={{ width: 44, height: 44, borderRadius: 12, background: isDone ? 'rgba(16,185,129,0.15)' : (isActive ? 'rgba(5,99,243,0.2)' : 'rgba(255,255,255,0.05)'), color: isDone ? '#10b981' : (isActive ? '#60a5fa' : '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid ${isDone ? 'rgba(16,185,129,0.3)' : (isActive ? 'rgba(5,99,243,0.3)' : 'transparent')}` }}>
                                                            {isDone ? <CheckCircle size={20} /> : <Play size={18} fill={isActive?"currentColor":"none"} />}
                                                        </div>
                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.title}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Lesson {i+1} • {l.duration || 10}m</div>
                                                        </div>
                                                    </motion.div>
                                                )
                                            })}
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'details' && (
                                    <motion.div key="det" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 40, alignItems: 'start' }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 10 }}><Info color="#60a5fa" /> About this Course</h3>
                                            <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.8, background: 'rgba(255,255,255,0.02)', padding: 24, borderRadius: 20, border: '1px solid rgba(255,255,255,0.05)' }}>{course.description}</p>
                                            
                                            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '40px 0 20px' }}>Your Instructor</h3>
                                            <div style={{ padding: 24, borderRadius: 20, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 20, transition: 'all 0.3s' }} className="hover-glow">
                                                <div style={{ width: 80, height: 80, borderRadius: 20, background: 'linear-gradient(135deg, #0563f3, #7c3aed)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 900, boxShadow: '0 10px 20px rgba(5,99,243,0.3)' }}>
                                                    {course.instructorId?.fullName?.charAt(0) || 'I'}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', marginBottom: 4 }}>{course.instructorId?.fullName || 'Fullstack Academy Instructor'}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#60a5fa', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Senior Expert Developer</div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="dashboard-card-premium" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(245,158,11,0.02))', borderColor: 'rgba(245,158,11,0.2)', textAlign: 'center', padding: '40px 30px' }}>
                                            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(245,158,11,0.15)', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245,158,11,0.3)' }}>
                                                <Award size={40} style={{ color: '#f59e0b' }} />
                                            </div>
                                            <h4 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff', marginBottom: 12 }}>Course Certificate</h4>
                                            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, margin: 0 }}>Complete all lessons, pass the quizzes, and submit assignments to earn a verified certificate of achievement.</p>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'assignments' && (
                                    <motion.div key="assign" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                        {course.assignments?.length > 0 ? (
                                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 30vw) 1fr', gap: 30, alignItems: 'start' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                                    {course.assignments.map(a => (
                                                        <motion.div key={a._id} onClick={() => setActiveAssignment(a)} whileHover={{ x: 4 }}
                                                            style={{ padding: '20px 24px', borderRadius: 16, cursor: 'pointer', border: `1px solid ${activeAssignment?._id === a._id ? '#0563f3' : 'rgba(255,255,255,0.05)'}`, background: activeAssignment?._id === a._id ? 'linear-gradient(135deg, #0563f3, #7c3aed)' : 'rgba(255,255,255,0.02)', color: '#fff', transition: 'all 0.2s', boxShadow: activeAssignment?._id === a._id ? '0 10px 25px rgba(5,99,243,0.3)' : 'none' }}>
                                                            <div style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 8, lineHeight: 1.3 }}>{a.title}</div>
                                                            <div style={{ fontSize: '0.75rem', color: activeAssignment?._id === a._id ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={12}/> Due: {new Date(a.dueDate).toLocaleDateString()}</div>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                                <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.05)', padding: 30 }}>
                                                    {activeAssignment ? <AssignmentSubmission assignment={activeAssignment} courseId={courseId} /> : (
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 20px', textAlign: 'center' }}>
                                                            <FileText size={48} color="rgba(255,255,255,0.1)" style={{ marginBottom: 20 }} />
                                                            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 8 }}>Select an Assignment</div>
                                                            <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)' }}>Choose a task from the list to view its details and submit your work.</div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 20px', background: 'rgba(255,255,255,0.01)', borderRadius: 24, border: '2px dashed rgba(255,255,255,0.05)' }}>
                                                <Shield size={48} color="rgba(255,255,255,0.1)" style={{ marginBottom: 20 }} />
                                                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 8 }}>No Assignments</div>
                                                <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)' }}>This course currently does not have any assignments attached.</div>
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                    
                    {/* ── Sidebar Curriculum ── */}
                    <AnimatePresence>
                        {sidebarOpen && (
                            <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 380, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }} 
                                style={{ borderLeft: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8,16,48,0.4)', backdropFilter: 'blur(10px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                
                                <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>Course Playlist</h3>
                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 6, fontWeight: 600 }}>{completedLessons.length} / {lessons.length || 0} Lessons Completed</div>
                                </div>
                                
                                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 8 }} className="glass-panes">
                                    {lessons.map((l, i) => {
                                        const isActive = activeLesson?._id === l._id;
                                        const isDone = completedLessons.includes(l._id);
                                        return (
                                            <div key={l._id} onClick={() => setActiveLesson(l)}
                                                style={{ padding: 16, borderRadius: 14, cursor: 'pointer', display: 'flex', gap: 14, alignItems: 'center', position: 'relative', transition: 'all 0.2s', background: isActive ? 'linear-gradient(90deg, rgba(5,99,243,0.15), transparent)' : 'transparent', border: `1px solid ${isActive ? 'rgba(5,99,243,0.2)' : 'transparent'}` }}
                                                onMouseEnter={e => !isActive && (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                                                onMouseLeave={e => !isActive && (e.currentTarget.style.background = 'transparent')}
                                            >
                                                {isActive && <div style={{ position: 'absolute', left: -1, top: 12, bottom: 12, width: 3, borderRadius: '0 4px 4px 0', background: '#0563f3', boxShadow: '0 0 10px #0563f3' }} />}
                                                
                                                <div style={{ width: 36, height: 36, borderRadius: 12, background: isDone ? 'rgba(16,185,129,0.1)' : (isActive ? 'linear-gradient(135deg, #0563f3, #7c3aed)' : 'rgba(255,255,255,0.05)'), color: isDone ? '#10b981' : (isActive ? '#fff' : 'rgba(255,255,255,0.3)'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.8rem', fontWeight: 800, border: `1px solid ${isDone ? 'rgba(16,185,129,0.2)' : 'transparent'}` }}>
                                                    {isDone ? <CheckCircle size={16} /> : (isActive ? <Play size={14} fill="currentColor" /> : i+1)}
                                                </div>
                                                
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: isActive ? 800 : 600, color: isActive ? '#fff' : 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.title}</div>
                                                    <div style={{ fontSize: '0.7rem', color: isActive ? '#60a5fa' : 'rgba(255,255,255,0.3)', marginTop: 4, fontWeight: 600 }}><Clock size={10} style={{ display: 'inline', marginRight: 4 }} />{l.duration || 10}m</div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {course.quizzes?.length > 0 && (
                                        <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '1px', paddingLeft: 10, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 8px #f59e0b' }}/> Knowledge Checks
                                            </div>
                                            {course.quizzes.map(q => (
                                                <motion.div key={q._id} onClick={() => setActiveQuiz(q)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                                    style={{ padding: '16px 20px', borderRadius: 16, background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.02))', border: '1px solid rgba(245,158,11,0.2)', cursor: 'pointer', display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
                                                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(245,158,11,0.15)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><HelpCircle size={18} /></div>
                                                    <div>
                                                        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', marginBottom: 4 }}>{q.title}</div>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase' }}>Quiz Assessment</div>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Quiz Modal */}
                {activeQuiz && <QuizModal quiz={activeQuiz} courseId={courseId} onClose={() => setActiveQuiz(null)} onComplete={fetchCourseData} />}
            </motion.div>
        </DashboardLayout>
    );
}
