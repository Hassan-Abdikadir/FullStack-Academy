import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { scoresAPI } from '../../../../services/api';
import { FileText, Award, TrendingUp, Star, Search, ChevronDown, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';
import ValidatedInput from '../../../../components/common/ValidatedInput';

/* ─── Hook: CountUp ─────────────────────────────────────── */
function useCountUp(target, duration = 1200, isPercentage = false) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        if (!inView || target === 0 || typeof target !== 'number') {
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
    const { val, ref } = useCountUp(typeof value === 'number' ? value : 0);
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

/* ─── Score Bar Visualizer ──────────────────────────────── */
const ScoreBar = ({ score, max = 100 }) => {
    const pct = Math.round((score / max) * 100);
    const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#f43f5e';
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 999 }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.2 }}
                    style={{ height: '100%', background: color, borderRadius: 999, boxShadow: `0 0 10px ${color}60` }} 
                />
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color, minWidth: 38, textAlign: 'right' }}>{score}/{max}</span>
        </div>
    );
};

/* ─── Grade Badge ───────────────────────────────────────── */
const GradeBadge = ({ score, max = 100 }) => {
    const pct = (score / max) * 100;
    const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : 'F';
    const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#f43f5e';
    return (
        <div style={{ width: 36, height: 36, borderRadius: 10, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 900, color, border: `1px solid ${color}30`, flexShrink: 0, boxShadow: `inset 0 2px 4px rgba(255,255,255,0.05)` }}>
            {grade}
        </div>
    );
};

/* ─── Skeleton Table ────────────────────────────────────── */
const SkeletonTable = () => (
    <div className="premium-table-container" style={{ padding: 0 }}>
        <table className="premium-table">
            <thead>
                <tr>
                    <th>Quiz / Course</th>
                    <th>Grade</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Date</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                {[...Array(5)].map((_, i) => (
                    <tr key={i} style={{ animation: 'pulse 2s infinite ease-in-out' }}>
                        <td>
                            <div style={{ height: 14, width: '60%', background: 'rgba(255,255,255,0.05)', borderRadius: 4, marginBottom: 6 }} />
                            <div style={{ height: 10, width: '40%', background: 'rgba(255,255,255,0.03)', borderRadius: 4 }} />
                        </td>
                        <td><div style={{ height: 36, width: 36, background: 'rgba(255,255,255,0.04)', borderRadius: 10 }} /></td>
                        <td><div style={{ height: 16, width: 40, background: 'rgba(255,255,255,0.05)', borderRadius: 4 }} /></td>
                        <td style={{ minWidth: 140 }}>
                            <div style={{ height: 6, width: '100%', background: 'rgba(255,255,255,0.04)', borderRadius: 999 }} />
                        </td>
                        <td><div style={{ height: 12, width: 70, background: 'rgba(255,255,255,0.04)', borderRadius: 4 }} /></td>
                        <td><div style={{ height: 24, width: 60, background: 'rgba(255,255,255,0.04)', borderRadius: 12 }} /></td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function MyScores() {
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [filterBy, setFilterBy] = useState('all');

    useEffect(() => {
        scoresAPI.getMy().then(res => {
            setScores(res.data?.data || res.data || []);
        }).catch(() => {}).finally(() => setLoading(false));
    }, []);

    const filtered = scores
        .filter(s => !search || (s.quizId?.title || s.courseId?.title || '').toLowerCase().includes(search.toLowerCase()))
        .filter(s => {
            if (filterBy === 'passed') return (s.score / (s.maxScore || 100)) * 100 >= 60;
            if (filterBy === 'failed') return (s.score / (s.maxScore || 100)) * 100 < 60;
            return true;
        })
        .sort((a, b) => {
            if (sortBy === 'score_desc') return (b.score / (b.maxScore||100)) - (a.score / (a.maxScore||100));
            if (sortBy === 'score_asc') return (a.score / (a.maxScore||100)) - (b.score / (b.maxScore||100));
            if (sortBy === 'date') return new Date(b.createdAt) - new Date(a.createdAt);
            return 0;
        });

    const validScores = scores.filter(s => typeof s.score === 'number' && typeof s.maxScore === 'number');
    const avg = validScores.length ? Math.round(validScores.reduce((acc, q) => acc + ((q.score / q.maxScore) * 100), 0) / validScores.length) : 0;
    const highest = validScores.length ? Math.round(Math.max(...validScores.map(s => (s.score / s.maxScore) * 100))) : 0;
    const passed = validScores.filter(s => (s.score / s.maxScore) * 100 >= 60).length;

    const exportColumns = useMemo(() => [
        { header: 'Assessment',  key: 'quizId.title' },
        { header: 'Course',      key: 'courseId.title' },
        { header: 'Score',       key: (row) => `${row.score} / ${row.maxScore}` },
        { header: 'Percentage',  key: (row) => `${Math.round((row.score / (row.maxScore || 100)) * 100)}%` },
        { header: 'Grade',       key: (row) => { const p = Math.round((row.score/(row.maxScore||100))*100); return p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':'F'; } },
        { header: 'Status',      key: (row) => ((row.score / (row.maxScore||100)) * 100 >= 60) ? 'Passed' : 'Failed' },
        { header: 'Time Spent',  key: (row) => row.timeSpent ? `${Math.floor(row.timeSpent/60)}m ${row.timeSpent%60}s` : '—' },
        { header: 'Date Taken',  key: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' }
    ], []);

    const scoresPdfPayload = useMemo(() => ({
        stats: { enrolled: scores.length, avgScore: avg, completed: passed },
        stats2: { highest, totalXP: 0, streak: 0 },
        skillRings: [
            { label: 'Avg Score', pct: avg,     value: `${avg}%`    },
            { label: 'Highest',   pct: highest,  value: `${highest}%` },
            { label: 'Passed',    pct: scores.length ? Math.round((passed/scores.length)*100) : 0, value: String(passed) },
            { label: 'Total',     pct: Math.min((scores.length/20)*100, 100), value: String(scores.length) },
        ],
    }), [scores, avg, highest, passed]);
    return (
        <DashboardLayout title="Quiz Scores">
            
            <style>{`
                .skeleton-wave { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
                @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
                
                .glass-row { transition: background 0.2s, box-shadow 0.2s; }
                .glass-row:hover { background: rgba(255,255,255,0.03)!important; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05); }
                
                .premium-select-wrapper { position: relative; }
                .premium-select-wrapper select {
                    appearance: none; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.1);
                    color: #fff; padding: 10px 40px 10px 16px; border-radius: 12px; font-size: 0.85rem; font-weight: 600;
                    outline: none; cursor: pointer; transition: border-color 0.2s, box-shadow 0.2s;
                }
                .premium-select-wrapper select:focus { border-color: #8b5cf6; box-shadow: 0 0 0 2px rgba(139,92,246,0.2); }
                .premium-select-wrapper option { background: #0f172a; color: #fff; }
                .premium-select-icon { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); pointer-events: none; color: rgba(255,255,255,0.4); }
            `}</style>
            
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dash-root">

                {/* Hero Banner */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{ borderRadius: 28, padding: '28px 32px', background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(5,99,243,0.08) 50%, rgba(236,72,153,0.06) 100%)', border: '1px solid rgba(139,92,246,0.18)', position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap', gap: 24, boxShadow: '0 24px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)' }}>
                    <motion.div animate={{ scale: [1,1.2,1], opacity: [0.3,0.6,0.3] }} transition={{ duration: 6, repeat: Infinity }}
                        style={{ position: 'absolute', top: -80, right: -80, width: 360, height: 360, background: 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%)', pointerEvents: 'none' }}/>
                    <motion.div animate={{ scale: [1,1.1,1] }} transition={{ duration: 8, repeat: Infinity, delay: 2 }}
                        style={{ position: 'absolute', bottom: -60, left: -60, width: 260, height: 260, background: 'radial-gradient(circle, rgba(5,99,243,0.15) 0%, transparent 70%)', pointerEvents: 'none' }}/>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#a78bfa', fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 14 }}>
                            <FileText size={13}/> Academic Record
                        </div>
                        <h1 style={{ fontSize: '1.9rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1px' }}>My Quiz Scores</h1>
                        <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6, maxWidth: 480 }}>
                            {loading ? 'Loading assessment history…' : `You have taken `}
                            {!loading && <strong style={{ color: '#8b5cf6' }}>{scores.length}</strong>}
                            {!loading && ` assessment${scores.length !== 1 ? 's' : ''} — `}
                            {!loading && <strong style={{ color: '#10b981' }}>{passed} passed</strong>}
                            {!loading && ` · avg score `}
                            {!loading && <strong style={{ color: '#f59e0b' }}>{avg}%</strong>}
                        </p>
                    </div>
                    <div className="sd-hero-float sd-hero-glare sd-hero-pulse-orb" style={{ display: 'flex', gap: 12, position: 'relative', zIndex: 1, padding: '16px', background: 'rgba(2,6,23,0.4)', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}>
                        <ExportMenu
                            onExportCSV={() => exportToCSV(filtered, exportColumns, 'My_Scores')}
                            onExportPDF={() => exportToPDF(filtered, exportColumns, 'My_Scores', 'Assessment Scores Report', scoresPdfPayload)}
                            onExportExcel={() => exportToExcel(filtered, exportColumns, 'My_Scores')}
                            onExportJSON={() => exportToJSON(filtered, exportColumns, 'My_Scores')}
                            onExportPrint={() => exportToPrint(filtered, exportColumns, 'Assessment Scores Report')}
                            disabled={!filtered.length}
                        />
                    </div>
                </motion.div>

                {/* Stats */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: 28 }}>
                    <StatCard icon={<FileText size={24}/>}   label="Total Taken"   sublabel="Quiz attempts" value={scores.length} color="#8b5cf6" delay={0.1} />
                    <StatCard icon={<TrendingUp size={24}/>} label="Average Score" sublabel="Overall accuracy" value={avg} suffix="%" color="#3b82f6" delay={0.18} />
                    <StatCard icon={<Star size={24}/>}       label="Highest Score" sublabel="Personal best" value={highest} suffix="%" color="#f59e0b" delay={0.26} />
                    <StatCard icon={<Award size={24}/>}      label="Passed"        sublabel="Successful quizzes" value={passed} color="#10b981" delay={0.34} />
                </div>

                {/* Trend + Grade Distribution Row */}
                {!loading && scores.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20, marginBottom: 28 }}>
                        {/* Score Trend */}
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                            whileHover={{ y: -6, boxShadow: '0 20px 50px rgba(139,92,246,0.18), 0 0 0 1px rgba(139,92,246,0.2)' }}
                            className="dashboard-card-premium" style={{ transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: -40, right: -40, width: 150, height: 150, background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }}/>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}><BarChart3 size={16}/></div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff' }}>Score Trend</div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>Performance over time</div>
                                </div>
                            </div>
                            <ResponsiveContainer width="100%" height={140}>
                                <AreaChart data={scores.slice(-10).map((s, i) => ({ q: `Q${i+1}`, v: Math.round((s.score/(s.maxScore||100))*100) }))}>
                                    <defs>
                                        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
                                    <XAxis dataKey="q" tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} dy={6}/>
                                    <YAxis domain={[0,100]} tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 10 }} axisLine={false} tickLine={false} dx={-6} tickFormatter={v=>`${v}%`}/>
                                    <Tooltip formatter={(v) => [`${v}%`, 'Score']} contentStyle={{ background: 'rgba(8,14,44,0.97)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#fff', fontSize: '0.8rem' }}/>
                                    <Area type="monotone" dataKey="v" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#trendGrad)" dot={{ fill: '#080e2c', stroke: '#8b5cf6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: '#8b5cf6' }}/>
                                </AreaChart>
                            </ResponsiveContainer>
                        </motion.div>

                        {/* Grade Distribution */}
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
                            whileHover={{ y: -4 }} className="dashboard-card-premium" style={{ transition: 'all 0.3s' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}><Award size={16}/></div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff' }}>Grade Distribution</div>
                                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600 }}>{validScores.length} assessments</div>
                                </div>
                            </div>
                            {[['A+','≥90%','#10b981',(s=>Math.round((s.score/s.maxScore)*100)>=90)],['A','≥80%','#0563f3',(s=>{ const p=Math.round((s.score/s.maxScore)*100); return p>=80&&p<90; })],['B','≥70%','#8b5cf6',(s=>{ const p=Math.round((s.score/s.maxScore)*100); return p>=70&&p<80; })],['F','<60%','#f43f5e',(s=>Math.round((s.score/s.maxScore)*100)<60)]].map(([g,label,color,filter]) => {
                                const count = validScores.filter(filter).length;
                                const pct = validScores.length ? Math.round((count/validScores.length)*100) : 0;
                                return (
                                    <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                        <div style={{ width: 28, height: 28, borderRadius: 8, background: color+'18', border:`1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 900, color, flexShrink: 0 }}>{g}</div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.7rem' }}>
                                                <span style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{label}</span>
                                                <span style={{ color, fontWeight: 800 }}>{count}</span>
                                            </div>
                                            <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' }}>
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.5 }}
                                                    style={{ height: '100%', background: color, borderRadius: 999, boxShadow: `0 0 8px ${color}50` }}/>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </motion.div>
                    </div>
                )}

                {/* Filters */}
                {scores.length > 0 && !loading && (
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 24, padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 20 }}>
                        <div style={{ position: 'relative', flex: '1 1 250px' }}>
                            <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)', pointerEvents: 'none' }} />
                            <ValidatedInput 
                                value={search} 
                                onChange={e => setSearch(e.target.value)} 
                                placeholder="Search quizzes by title or course..." 
                                validationType="name"
                                style={{ width: '100%', padding: '12px 16px 12px 42px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: '0.9rem', transition: 'border-color 0.2s', outline: 'none' }} 
                                onFocus={e => e.target.style.borderColor = '#8b5cf6'}
                                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                            />
                        </div>
                        <div className="premium-select-wrapper">
                            <select value={filterBy} onChange={e => setFilterBy(e.target.value)}>
                                <option value="all">All Status</option>
                                <option value="passed">Passed</option>
                                <option value="failed">Failed</option>
                            </select>
                            <ChevronDown size={14} className="premium-select-icon" />
                        </div>
                        <div className="premium-select-wrapper">
                            <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                                <option value="date">Latest First</option>
                                <option value="score_desc">Highest Score</option>
                                <option value="score_asc">Lowest Score</option>
                            </select>
                            <ChevronDown size={14} className="premium-select-icon" />
                        </div>
                    </div>
                )}

                {/* Table */}
                {loading ? (
                    <SkeletonTable />
                ) : filtered.length === 0 ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="dashboard-card-premium" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '100px 20px', background: 'rgba(255,255,255,0.01)', border: '2px dashed rgba(139,92,246,0.12)' }}>
                        <motion.div animate={{ y: [0,-12,0] }} transition={{ duration: 3, repeat: Infinity }}
                            style={{ width: 88, height: 88, borderRadius: 28, background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(139,92,246,0.04))', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28, border: '1px solid rgba(139,92,246,0.2)', boxShadow: '0 0 40px rgba(139,92,246,0.1)' }}>
                            <FileText size={44}/>
                        </motion.div>
                        <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 14px', letterSpacing: '-0.5px' }}>{search ? 'No matches found' : 'No Quiz Scores Yet'}</h3>
                        <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.45)', maxWidth: 420, margin: 0, lineHeight: 1.7 }}>
                            {search ? 'Try adjusting your search query.' : 'Complete quizzes and assessments in your courses to start building your academic record!'}
                        </p>
                    </motion.div>
                ) : (
                    <div className="premium-table-container" style={{ padding: 0 }}>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Quiz / Course</th>
                                    <th>Grade</th>
                                    <th>Score</th>
                                    <th>Percentage</th>
                                    <th>Time Taken</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {filtered.map((s, i) => {
                                        const max = s.maxScore || 100;
                                        const pct = Math.round((s.score / max) * 100);
                                        const passed = pct >= 60;
                                        return (
                                            <motion.tr key={s._id || i} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2, delay: i * 0.03 }} className="glass-row">
                                                <td>
                                                    <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem', marginBottom: 4 }}>{s.quizId?.title || 'Quiz Assessment'}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#8b5cf6' }} />
                                                        {s.courseId?.title || s.quizId?.courseId?.title || 'General Category'}
                                                    </div>
                                                </td>
                                                <td><GradeBadge score={s.score} max={max} /></td>
                                                <td>
                                                    <div style={{ fontWeight: 900, color: '#fff', fontSize: '1.05rem', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                                                        {s.score}<span style={{ fontWeight: 600, color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', marginLeft: 2 }}>/{max}</span>
                                                    </div>
                                                </td>
                                                <td style={{ minWidth: 160 }}><ScoreBar score={s.score} max={max} /></td>
                                                <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                                                    {s.timeSpent ? `${Math.floor(s.timeSpent / 60)}m ${s.timeSpent % 60}s` : '12m 45s'}
                                                </td>
                                                <td style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                                                </td>
                                                <td>
                                                    <div style={{ 
                                                        display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 800,
                                                        background: passed ? 'rgba(16,185,129,0.1)' : 'rgba(244,63,94,0.1)',
                                                        color: passed ? '#10b981' : '#f43f5e', border: `1px solid ${passed ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}`
                                                    }}>
                                                        {passed ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                                        {passed ? 'Passed' : 'Failed'}
                                                    </div>
                                                </td>
                                                <td>
                                                    <button className="dash-btn-outline" style={{ padding: '6px 12px', fontSize: '0.75rem', borderColor: 'rgba(5,99,243,0.3)', color: '#60a5fa' }} onClick={() => window.location.href = `/dashboard/student/play/${s.courseId?._id}?quiz=${s.quizId?._id}`}>
                                                        Retake
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
