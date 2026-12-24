import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { enrollmentsAPI } from '../../../../services/api';
import { useNavigate } from 'react-router-dom';
import { 
    BookOpen, Play, CheckCircle, Clock, Filter, Grid, List, 
    Search, TrendingUp, Award, Zap, Layers 
} from 'lucide-react';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

const fallback = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    
    useEffect(() => {
        if (!inView || typeof target !== 'number' || target === 0) {
            setVal(target || 0);
            return;
        }
        let start = 0;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setVal(target); clearInterval(timer); }
            else setVal(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [inView, target, duration]);
    
    return { val, ref };
}

/* ─── Premium Stat Card ─────────────────────────────────── */
const StatCard = ({ icon, label, sublabel, value, color, delay = 0, suffix = '' }) => {
    const { val, ref } = useCountUp(value);
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay, type: 'spring', stiffness: 240, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            style={{
                padding: '24px 20px', borderRadius: 24, flex: 1, minWidth: 160,
                background: `linear-gradient(145deg, ${color}12 0%, rgba(2,6,23,0.55) 100%)`,
                border: `1px solid ${color}28`,
                boxShadow: `0 12px 40px ${color}12, inset 0 1px 0 rgba(255,255,255,0.07)`,
                backdropFilter: 'blur(14px)',
                position: 'relative', overflow: 'hidden',
                cursor: 'default', transition: 'all 0.25s ease'
            }}
        >
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${color}35 0%, transparent 70%)`, pointerEvents: 'none' }}
            />
            <div style={{ color, marginBottom: 14, display: 'flex', opacity: 0.85 }}>
                {icon}
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: `0 0 24px ${color}70`, letterSpacing: '-1px', marginBottom: 6 }}>
                {val}{suffix}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }}>{label}</div>
            {sublabel && <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{sublabel}</div>}
        </motion.div>
    );
};

/* ─── Animated Progress Ring ────────────────────────────── */
const ProgressRing = ({ value, size = 52, stroke = 4, color = '#0563f3' }) => {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (value / 100) * circ;
    
    // Add visual delay effect by using states if needed, but framer-motion is better.
    return (
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0, filter: `drop-shadow(0 0 4px ${color}40)` }}>
            <circle cx={size/2} cy={size/2} r={r} fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
            <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                strokeDasharray={circ} strokeLinecap="round" 
            />
            <text x={size/2} y={size/2} fill="#fff" textAnchor="middle" dominantBaseline="middle"
                fontSize={size * 0.22} fontWeight={800} style={{ transform: 'rotate(90deg)', transformOrigin: `${size/2}px ${size/2}px` }}>
                {Math.round(value)}%
            </text>
        </svg>
    );
};

/* ─── Skeleton Screen ───────────────────────────────────── */
const SkeletonCard = ({ view }) => (
    view === 'list' ? (
        <div style={{ display: 'flex', gap: 16, padding: '16px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.03)', height: 80, overflow: 'hidden', position: 'relative' }}>
             <div className="skeleton-wave" style={{ position: 'absolute', inset: 0 }} />
             <div style={{ width: 64, height: 48, borderRadius: 10, background: 'rgba(255,255,255,0.04)', zIndex: 1 }} />
             <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', zIndex: 1 }}>
                 <div style={{ height: 12, width: '40%', background: 'rgba(255,255,255,0.04)', borderRadius: 4 }} />
                 <div style={{ height: 8, width: '70%', background: 'rgba(255,255,255,0.02)', borderRadius: 4 }} />
             </div>
        </div>
    ) : (
        <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.03)', height: 320, position: 'relative' }}>
            <div className="skeleton-wave" style={{ position: 'absolute', inset: 0 }} />
            <div style={{ height: 160, background: 'rgba(255,255,255,0.04)', zIndex: 1, position: 'relative' }} />
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, zIndex: 1, position: 'relative', height: 160 }}>
                <div style={{ height: 14, width: '80%', background: 'rgba(255,255,255,0.05)', borderRadius: 4 }} />
                <div style={{ height: 14, width: '60%', background: 'rgba(255,255,255,0.05)', borderRadius: 4 }} />
                <div style={{ height: 8, width: '40%', background: 'rgba(255,255,255,0.03)', borderRadius: 4, marginTop: 10 }} />
                <div style={{ marginTop: 'auto', height: 40, width: '100%', background: 'rgba(255,255,255,0.04)', borderRadius: 10 }} />
            </div>
        </div>
    )
);

/* ─── Premium Course Card ───────────────────────────────── */
const CourseCard = ({ enrollment, view, onPlay }) => {
    const course = enrollment.courseId || {};
    const progress = enrollment.progressPercentage || 0;
    const isComplete = progress >= 100;
    const isStarted = progress > 0;
    const color = isComplete ? '#10b981' : isStarted ? '#f59e0b' : '#0563f3';
    
    // Derived metadata
    const dept = course.department || 'Course';
    const lvl = course.level ? course.level.charAt(0).toUpperCase() + course.level.slice(1) : 'Standard';

    if (view === 'list') return (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            whileHover={{ x: 4, scale: 1.01, boxShadow: `0 12px 30px ${color}10`, borderColor: color + '55' }}
            onClick={() => onPlay(course._id)}
            style={{ 
                display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', 
                background: 'linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.005) 100%)', 
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, 
                cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative', overflow: 'hidden'
            }}
        >
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 3, background: isStarted ? color : 'transparent' }} />
            <div style={{ position: 'relative', width: 80, height: 60, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                <img src={course.thumbnail || fallback} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.src = fallback} />
                <div style={{ position: 'absolute', inset: 0, background: isComplete ? 'rgba(16,185,129,0.2)' : 'rgba(0,0,0,0.2)' }} />
            </div>
            
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.title || 'Untitled Course'}</div>
                    {isComplete && <CheckCircle size={14} color="#10b981" />}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4 }}>{dept}</span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Layers size={10} /> {lvl}
                    </span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={10} /> {course.totalLessons || 0} Lessons
                    </span>
                </div>
            </div>
            
            <ProgressRing value={progress} size={46} stroke={3} color={color} />
            
            <button className="dash-btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem', background: isComplete ? 'rgba(16,185,129,0.1)' : '', color: isComplete ? '#10b981' : '', border: isComplete ? '1px solid rgba(16,185,129,0.2)' : '' }} onClick={e => { e.stopPropagation(); onPlay(course._id); }}>
                {isComplete ? 'Review' : isStarted ? 'Continue' : 'Start'} <Play size={12} fill="currentColor" style={{ marginLeft: 4 }} />
            </button>
        </motion.div>
    );

    return (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -8, scale: 1.02, boxShadow: `0 20px 40px rgba(0,0,0,0.4), 0 0 20px ${color}15`, borderColor: color + '55' }}
            onClick={() => onPlay(course._id)}
            style={{ 
                background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)', 
                border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, 
                overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                display: 'flex', flexDirection: 'column'
            }}
        >
            <div style={{ position: 'relative', height: 160 }}>
                <img src={course.thumbnail || fallback} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} className="hover-zoom-img" onError={e => e.target.src = fallback} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(2,6,23,0.95) 0%, rgba(2,6,23,0.3) 50%, transparent 100%)' }} />
                
                {/* Meta Tags */}
                <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <div style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', padding: '4px 10px', borderRadius: 8, fontSize: '0.65rem', fontWeight: 800, color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
                        {dept}
                    </div>
                </div>

                <div style={{ position: 'absolute', top: 12, right: 12 }}>
                    <ProgressRing value={progress} size={46} stroke={3.5} color={color} />
                </div>
                
                {isComplete && (
                    <div style={{ position: 'absolute', bottom: -12, left: 20, padding: '4px 12px', borderRadius: 10, background: 'rgba(16,185,129,0.95)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.7rem', fontWeight: 800, color: '#fff', boxShadow: '0 4px 10px rgba(16,185,129,0.4)', zIndex: 2 }}>
                        <CheckCircle size={12} /> Completed
                    </div>
                )}
            </div>
            
            <div style={{ padding: '24px 20px 20px', display: 'flex', flexDirection: 'column', flex: 1, position: 'relative', zIndex: 1 }}>
                <h3 style={{ fontWeight: 800, color: '#fff', fontSize: '1.1rem', margin: '0 0 10px', lineHeight: 1.3, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {course.title || 'Untitled Course'}
                </h3>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600, marginBottom: 16 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Layers size={12} /> {lvl}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={12} /> {enrollment.completedLessons?.length || 0}/{course.totalLessons || 0} Lessons</span>
                </div>
                
                <div style={{ marginTop: 'auto' }}>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 999, marginBottom: 14 }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }}
                            style={{ height: '100%', background: `linear-gradient(90deg, ${color}, ${color}bb)`, borderRadius: 999, boxShadow: `0 0 10px ${color}60` }} 
                        />
                    </div>
                    <button className="dash-btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.88rem', fontWeight: 700, 
                        background: isComplete ? 'rgba(16,185,129,0.1)' : '', color: isComplete ? '#10b981' : '', border: isComplete ? '1px solid rgba(16,185,129,0.25)' : '' 
                    }}>
                        {isComplete ? 'Review Course' : isStarted ? 'Continue Learning' : 'Start Course'} <Play size={14} fill="currentColor" style={{ marginLeft: 6 }} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function MyCourses() {
    const navigate = useNavigate();
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [view, setView] = useState('grid');
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('default');

    useEffect(() => {
        enrollmentsAPI.getMy().then(res => {
            setEnrollments(res.data?.data || res.data || []);
        }).catch(() => {}).finally(() => setLoading(false));
    }, []);

    const filtered = enrollments.filter(e => {
        const prog = e.progressPercentage || 0;
        const matchFilter = 
            filter === 'all' || 
            (filter === 'progress' && prog < 100 && prog > 0) || 
            (filter === 'completed' && prog >= 100) || 
            (filter === 'notstarted' && prog === 0);
        const matchSearch = !search || (e.courseId?.title || '').toLowerCase().includes(search.toLowerCase());
        return matchFilter && matchSearch;
    });

    const sortedFiltered = [...filtered].sort((a, b) => {
        if (sortBy === 'az') return (a.courseId?.title || '').localeCompare(b.courseId?.title || '');
        if (sortBy === 'za') return (b.courseId?.title || '').localeCompare(a.courseId?.title || '');
        if (sortBy === 'progress_desc') return (b.progressPercentage || 0) - (a.progressPercentage || 0);
        if (sortBy === 'progress_asc') return (a.progressPercentage || 0) - (b.progressPercentage || 0);
        return 0;
    });

    const completed = enrollments.filter(e => (e.progressPercentage || 0) >= 100).length;
    const inProgress = enrollments.filter(e => (e.progressPercentage || 0) > 0 && (e.progressPercentage || 0) < 100).length;

    const filterOptions = [
        { id: 'all', label: 'All Courses' },
        { id: 'progress', label: 'In Progress' },
        { id: 'completed', label: 'Completed' },
        { id: 'notstarted', label: 'Not Started' }
    ];

    const filteredData = useMemo(() => {
        return filtered.map(e => ({
            ...e,
            course: e.courseId || {},
            progress: e.progressPercentage || 0
        }));
    }, [filtered]);

    const exportColumns = useMemo(() => [
        { header: 'Course Name', key: 'course.title' },
        { header: 'Instructor', key: 'course.instructor.name' },
        { header: 'Progress (%)', key: 'progress' },
        { header: 'Status', key: (row) => row.progress === 100 ? 'Completed' : 'In Progress' },
        { header: 'Enrolled On', key: (row) => new Date(row.enrolledAt).toLocaleDateString() }
    ], []);

    return (
        <DashboardLayout title="My Courses">
            
            <style>{`
                .skeleton-wave { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
                @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
                .hover-zoom-img:hover { transform: scale(1.05); }
            `}</style>
            
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* ══ ULTRA-PREMIUM HERO BANNER — MY COURSES ══ */}
                <motion.div
                    initial={{ opacity:0, y:-24 }}
                    animate={{ opacity:1, y:0 }}
                    transition={{ duration:0.6, ease:[0.22,1,0.36,1] }}
                    style={{
                        borderRadius:32, padding:'28px 32px',
                        background:'linear-gradient(135deg, rgba(5,99,243,0.14) 0%, rgba(139,92,246,0.10) 50%, rgba(16,185,129,0.07) 100%)',
                        border:'1px solid rgba(255,255,255,0.08)',
                        position:'relative', overflow:'hidden',
                        display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'nowrap', gap:32,
                        boxShadow:'0 32px 80px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
                        marginBottom: 30
                    }}
                >
                    {/* depth orbs */}
                    <motion.div animate={{ scale:[1,1.3,1], opacity:[0.2,0.5,0.2] }} transition={{ duration:8, repeat:Infinity, ease:'easeInOut' }}
                        style={{ position:'absolute', top:-100, right:-100, width:440, height:440, background:'radial-gradient(circle, rgba(5,99,243,0.22) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ scale:[1,1.2,1], x:[0,20,0] }} transition={{ duration:12, repeat:Infinity, ease:'easeInOut', delay:3 }}
                        style={{ position:'absolute', bottom:-80, left:-80, width:360, height:360, background:'radial-gradient(circle, rgba(139,92,246,0.16) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />
                    <motion.div animate={{ y:[0,-25,0], opacity:[0.06,0.15,0.06] }} transition={{ duration:9, repeat:Infinity, ease:'easeInOut', delay:5 }}
                        style={{ position:'absolute', top:'25%', left:'42%', width:200, height:200, background:'radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)', pointerEvents:'none', borderRadius:'50%' }} />

                    {/* grid */}
                    <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize:'52px 52px', pointerEvents:'none' }} />

                    {/* LEFT */}
                    <div style={{ position:'relative', zIndex:2, flex:1, minWidth:260 }}>
                        <motion.div initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.15 }}
                            style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}
                        >
                            <div style={{
                                width:50, height:50, borderRadius:16,
                                background:'linear-gradient(135deg, rgba(5,99,243,0.25), rgba(139,92,246,0.2))',
                                border:'1px solid rgba(5,99,243,0.3)',
                                display:'flex', alignItems:'center', justifyContent:'center',
                                boxShadow:'0 8px 24px rgba(5,99,243,0.4)'
                            }}>
                                <BookOpen size={24} color="#60a5fa" />
                            </div>
                            <div>
                                <div style={{ fontSize:'0.65rem', fontWeight:900, color:'#60a5fa', textTransform:'uppercase', letterSpacing:'2.5px' }}>
                                    Learning Core
                                </div>
                                <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.3)', fontWeight:500 }}>Active curriculum environment</div>
                            </div>
                        </motion.div>

                        <motion.h1 initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
                            style={{ fontSize:'1.9rem', fontWeight:900, color:'#fff', margin:'0 0 12px', letterSpacing:'-1.5px', lineHeight:1.1 }}
                        >
                            My Courses
                        </motion.h1>

                        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
                            style={{ color:'rgba(255,255,255,0.45)', margin:0, fontSize:'0.95rem', lineHeight:1.7, maxWidth:480 }}
                        >
                            Track your progress and pick up exactly where you left off.
                        </motion.p>
                    </div>

                    {/* RIGHT — Action Panel */}
                    <motion.div initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.3, type:'spring', bounce:0.3 }}
                        className="sd-hero-float sd-hero-glare sd-hero-pulse-orb"
                        style={{ display:'flex', alignItems:'center', gap:16, position:'relative', zIndex:2, padding: '20px', background: 'rgba(2,6,23,0.4)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
                    >
                        <ExportMenu 
                            onExportCSV={() => exportToCSV(filteredData, exportColumns, 'My_Courses')}
                            onExportPDF={() => exportToPDF(filteredData, exportColumns, 'My_Courses', 'My Courses Enrollment Status', {
                                stats: { enrolled: enrollments.length, avgScore: enrollments.length ? Math.round(enrollments.reduce((s,e) => s + (e.progressPercentage||0), 0) / enrollments.length) : 0, completed },
                                stats2: { highest: 100, totalXP: 0, streak: 0 },
                                skillRings: [
                                    { label: 'Total',     pct: Math.min((enrollments.length/10)*100, 100), value: String(enrollments.length) },
                                    { label: 'In Progress', pct: inProgress > 0 ? Math.round((inProgress / enrollments.length)*100) : 0, value: String(inProgress) },
                                    { label: 'Completed', pct: completed > 0 ? Math.round((completed / enrollments.length)*100) : 0, value: String(completed) },
                                    { label: 'Avg %',     pct: enrollments.length ? Math.round(enrollments.reduce((s,e) => s + (e.progressPercentage||0), 0) / enrollments.length) : 0, value: `${enrollments.length ? Math.round(enrollments.reduce((s,e) => s + (e.progressPercentage||0), 0) / enrollments.length) : 0}%` },
                                ],
                                courseProgress: enrollments.map(e => ({
                                    title: e.courseId?.title || 'Untitled',
                                    progress: e.progressPercentage || 0,
                                    department: e.courseId?.department || e.courseId?.level || '',
                                })),
                            })}
                            onExportExcel={() => exportToExcel(filteredData, exportColumns, 'My_Courses')}
                            onExportJSON={() => exportToJSON(filteredData, exportColumns, 'My_Courses')}
                            onExportPrint={() => exportToPrint(filteredData, exportColumns, 'My Courses Enrollment Status')}
                            disabled={!filteredData.length}
                        />
                        <button className="dash-btn-primary" onClick={() => navigate('/courses')} style={{ padding: '12px 24px', height: '42px' }}>
                            Explore New Courses
                        </button>
                    </motion.div>
                </motion.div>

                {/* Stats Row */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '30px' }}>
                    <StatCard icon={<BookOpen size={24} />}    label="Enrolled Courses" sublabel="Total enrollments" value={enrollments.length} color="#3b82f6" delay={0.1} />
                    <StatCard icon={<TrendingUp size={24} />}  label="In Progress"    sublabel="Active learning" value={inProgress}         color="#f59e0b" delay={0.18} />
                    <StatCard icon={<CheckCircle size={24} />} label="Completed"      sublabel="Courses finished" value={completed}          color="#10b981" delay={0.26} />
                    <StatCard icon={<Zap size={24} />}         label="Completion %"   sublabel="Overall progress rate" value={enrollments.length ? Math.round(completed/enrollments.length*100) : 0} suffix="%" color="#8b5cf6" delay={0.34} />
                </div>

                {/* Filters + Search Bar */}
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 24, padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
                    
                    {/* Search */}
                    <div style={{ position: 'relative', flex: '1 1 250px' }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', pointerEvents: 'none' }} />
                        <ValidatedInput 
                            value={search} 
                            onChange={e => setSearch(e.target.value)} 
                            placeholder="Search your courses..." 
                            validationType="name"
                            style={{ width: '100%', padding: '12px 16px 12px 42px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: '0.9rem', transition: 'border-color 0.2s', outline: 'none' }} 
                            onFocus={e => e.target.style.borderColor = '#0563f3'}
                            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                        />
                    </div>
                    
                    {/* Framer Motion Segmented Tabs */}
                    <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', borderRadius: 14, padding: 6, border: '1px solid rgba(255,255,255,0.05)' }}>
                        {filterOptions.map(opt => (
                            <div key={opt.id} onClick={() => setFilter(opt.id)} style={{ position: 'relative', padding: '8px 16px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 800, color: filter === opt.id ? '#fff' : 'rgba(255,255,255,0.4)', transition: 'color 0.2s', zIndex: 1, userSelect: 'none' }}>
                                {filter === opt.id && (
                                    <motion.div layoutId="courseFilterTab" 
                                        style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(5,99,243,0.3), rgba(139,92,246,0.2))', borderRadius: 10, border: '1px solid rgba(5,99,243,0.4)', zIndex: -1, boxShadow: '0 4px 12px rgba(5,99,243,0.15)' }}
                                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                    />
                                )}
                                {opt.label}
                            </div>
                        ))}
                    </div>
                    
                    {/* Sort Dropdown */}
                    <div style={{ position: 'relative', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '0 12px', display: 'flex', alignItems: 'center', transition: 'border-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(5,99,243,0.4)'} onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}>
                        <select 
                            value={sortBy} 
                            onChange={e => setSortBy(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '0.82rem', fontWeight: 700, outline: 'none', cursor: 'pointer', appearance: 'none', padding: '10px 24px 10px 4px', width: '100%' }}
                        >
                            <option value="default" style={{ background: '#0f172a' }}>Sort: Default</option>
                            <option value="az" style={{ background: '#0f172a' }}>Title: A-Z</option>
                            <option value="za" style={{ background: '#0f172a' }}>Title: Z-A</option>
                            <option value="progress_desc" style={{ background: '#0f172a' }}>Progress: Highest</option>
                            <option value="progress_asc" style={{ background: '#0f172a' }}>Progress: Lowest</option>
                        </select>
                        <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'rgba(255,255,255,0.4)' }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </div>
                    </div>
                    
                    {/* View Toggles */}
                    <div style={{ display: 'flex', gap: 4, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 6 }}>
                        {[['grid', <Grid size={16}/>],['list', <List size={16}/>]].map(([k, icon]) => (
                            <button key={k} onClick={() => setView(k)} title={`${k} view`}
                                style={{ width: 36, height: 36, borderRadius: 10, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', background: view === k ? 'rgba(5,99,243,0.2)' : 'transparent', color: view === k ? '#60a5fa' : 'rgba(255,255,255,0.3)', boxShadow: 'none' }}>
                                {icon}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Course Grid/List */}
                {loading ? (
                    <div style={view === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 24 } : { display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {[...Array(6)].map((_, i) => <SkeletonCard key={i} view={view} />)}
                    </div>
                ) : sortedFiltered.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '80px 20px', background: 'rgba(255,255,255,0.01)', border: '2px dashed rgba(255,255,255,0.05)' }}>
                        <div style={{ width: 72, height: 72, borderRadius: 24, background: 'rgba(5,99,243,0.1)', color: '#0563f3', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                            <BookOpen size={36} />
                        </div>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '0 0 12px' }}>{search ? 'No courses found' : 'Your Learning Journey Begins Here'}</h3>
                        <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.5)', maxWidth: 400, margin: '0 0 30px', lineHeight: 1.6 }}>
                            {search ? 'Try adjusting your search or filters.' : "You haven't enrolled in any courses yet. Explore our catalog and start learning today!"}
                        </p>
                        <button className="dash-btn-primary" style={{ padding: '14px 30px', fontSize: '1rem' }} onClick={() => navigate('/courses')}>Browse Catalog</button>
                    </motion.div>
                ) : (
                    <motion.div layout style={view === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: 24 } : { display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <AnimatePresence>
                            {sortedFiltered.map(e => (
                                <motion.div key={e._id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }}>
                                    <CourseCard enrollment={e} view={view} onPlay={id => navigate(`/dashboard/student/play/${id}`)} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
