import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { enrollmentsAPI, coursesAPI } from '../../../../services/api';
import {
    Users, Search, Filter, Mail, Award, TrendingUp, BarChart2,
    CheckCircle, MessageSquare, BookOpen, Clock, Activity, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import './Students.css';
import ExportMenu from '../../../../components/dashboard/ExportMenu';
import { exportToCSV, exportToPDF, exportToExcel, exportToJSON, exportToPrint } from '../../../../utils/exportUtils';

export default function Students() {
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [filterCourse, setFilterCourse] = useState('All');

    // Fetch Content
    const fetchStudents = useCallback(async () => {
        try {
            setLoading(true);
            const crsRes = await coursesAPI.getMyCourses();
            const myCrss = crsRes.data?.data || crsRes.data || [];
            setCourses(myCrss);
            
            let allSt = [];
            for (let c of myCrss) {
                // enrollment API gets students for course
                const stRes = await enrollmentsAPI.getCourseStudents(c._id).catch(() => ({ data: { data: [] } }));
                const courseSt = stRes.data?.data || stRes.data || [];
                // map them into a flat structure
                courseSt.forEach(enrollItem => {
                    const studentData = enrollItem.studentId || enrollItem.student;
                    if (studentData) {
                        allSt.push({
                            id: studentData._id,
                            name: studentData.fullName || 'Unknown Student',
                            email: studentData.email || 'N/A',
                            progress: enrollItem.progressPercentage || enrollItem.progress || 0,
                            courseName: c.title,
                            courseId: c._id,
                            lastActive: enrollItem.lastAccessed || 'Recently',
                            score: enrollItem.overallScore || 0,
                            status: enrollItem.progressPercentage >= 100 ? 'Completed' : (enrollItem.progressPercentage > 0 ? 'Active' : 'Inactive')
                        });
                    }
                });
            }
            // Remove duplicates if a student is in multiple courses, or keep them as distinct enrollments.
            // Let's keep them distinct enrollments so Instructor sees performance per course.
            setStudents(allSt);
        } catch (err) {
            toast.error('Failed to load students');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchStudents(); }, [fetchStudents]);

    const activeCount = students.filter(s => s.status === 'Active').length;
    const completedCount = students.filter(s => s.status === 'Completed').length;
    
    // Filtering
    const filtered = useMemo(() => students.filter(s => {
        const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
        const matchCourse = filterCourse === 'All' || s.courseName === filterCourse;
        return matchSearch && matchCourse;
    }), [students, search, filterCourse]);

    const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } };
    const item = { hidden: { opacity: 0, scale: 0.96 }, visible: { opacity: 1, scale: 1 } };

    const exportColumns = [
        { header: 'Student Name', key: 'name' },
        { header: 'Email', key: 'email' },
        { header: 'Enrolled Course', key: 'courseName' },
        { header: 'Progress (%)', key: 'progress' },
        { header: 'Score (%)', key: s => s.score || 'N/A' },
        { header: 'Status', key: 'status' },
    ];

    return (
        <DashboardLayout title="My Students">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="dash-root">
                
                {/* ══════════════════════════════════════
                    PREMIUM HERO BANNER
                ══════════════════════════════════════ */}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="id2-hero" style={{ marginBottom: 32, background: 'linear-gradient(135deg, rgba(99,102,241,0.13) 0%, rgba(79,70,229,0.07) 60%, rgba(139,92,246,0.04) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
                    <div className="id2-hero-orbs">
                        <motion.div className="id2-orb id2-orb-1" animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-2" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.2) 0%, transparent 70%)' }} />
                        <motion.div className="id2-orb id2-orb-3" animate={{ x: [0, -20, 0], y: [0, 15, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)' }} />
                    </div>
                    <div className="id2-hero-inner" style={{ padding: '40px 48px' }}>
                        <div className="id2-hero-left">
                            <div className="id2-hero-badge" style={{ background: 'rgba(99,102,241,0.18)', borderColor: 'rgba(99,102,241,0.35)', color: '#818cf8' }}>
                                <Users size={12} />
                                <span>Enrollments</span>
                            </div>
                            <h1 className="id2-hero-title">
                                My Enrolled <span className="id2-hero-name" style={{ background: 'linear-gradient(135deg, #818cf8, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Students</span>
                            </h1>
                            <p className="id2-hero-sub">
                                Track <strong>progress</strong>, engagement, and communicate directly with your learners.
                            </p>
                            <div className="id2-hero-actions">
                                <ExportMenu
                                    onExportCSV={() => exportToCSV(filtered, exportColumns, 'My_Students')}
                                    onExportPDF={() => exportToPDF(filtered, exportColumns, 'My_Students', 'Enrolled Students Report')}
                                    onExportExcel={() => exportToExcel(filtered, exportColumns, 'My_Students')}
                                    onExportJSON={() => exportToJSON(filtered, exportColumns, 'My_Students')}
                                    onExportPrint={() => exportToPrint(filtered, exportColumns, 'Enrolled Students Report')}
                                    disabled={!filtered.length}
                                />
                            </div>
                        </div>
                        <motion.div className="id2-hero-panel" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>Student Overview</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {[
                                    { label: 'Enrollments', value: students.length, icon: <Users size={20} />, color: '#818cf8' },
                                    { label: 'Active', value: activeCount, icon: <Activity size={20} />, color: '#10b981' },
                                    { label: 'Avg Progress', value: `${students.length ? Math.round(students.reduce((a, b) => a + b.progress, 0) / students.length) : 0}%`, icon: <TrendingUp size={20} />, color: '#ec4899' },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className="id2-hp-stat">
                                            <div className="id2-hp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
                                            <div>
                                                <div className="id2-hp-val" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
                                                <div className="id2-hp-lbl">{s.label}</div>
                                            </div>
                                        </div>
                                        {i < 2 && <div className="id2-hp-divider" />}
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>COMPLETION RATE</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#10b981' }}>{completedCount} completed</span>
                                </div>
                                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: students.length > 0 ? `${(completedCount / students.length) * 100}%` : '0%' }} transition={{ duration: 1.2, delay: 0.3 }} style={{ height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #6366f1, #818cf8)', boxShadow: '0 0 8px rgba(99,102,241,0.5)' }} />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* ── Controls ── */}
                <div style={{ display: 'flex', gap: 14, marginBottom: 32, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: 380 }}>
                        <Search size={16} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                        <ValidatedInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students by name or email..." className="dash-input" style={{ paddingLeft: 46 }} 
                            validationType="name" />
                    </div>
                    <select className="dash-select" value={filterCourse} onChange={e => setFilterCourse(e.target.value)} style={{ width: 240 }}>
                        <option value="All">All Courses</option>
                        {courses.map(c => <option key={c._id} value={c.title}>{c.title}</option>)}
                    </select>
                </div>

                {/* ── Content ── */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 60, color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-block', marginBottom: 12 }}>
                            <Activity size={32} color="#818cf8" />
                        </motion.div>
                        <p>Syncing student data...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="dash-empty">
                        <Users size={64} style={{ opacity: 0.1, marginBottom: 24 }} />
                        <h3>No Students Found</h3>
                        <p>No enrollments match your current filters. Try adjusting your search or course selection.</p>
                    </div>
                ) : (
                    <div className="std-list-container">
                        <AnimatePresence mode="popLayout">
                            {filtered.map((s, i) => (
                                <motion.div 
                                    key={`${s.id}-${s.courseId}`} 
                                    variants={item} 
                                    initial="hidden" 
                                    animate="visible" 
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ delay: i * 0.04 }}
                                    className="std-row-card"
                                >
                                    {/* Profile */}
                                    <div className="std-profile-cell">
                                        <div className="std-avatar">{s.name.charAt(0)}</div>
                                        <div className="std-name-wrap">
                                            <span className="std-name">{s.name}</span>
                                            <span className="std-email">{s.email}</span>
                                        </div>
                                    </div>

                                    {/* Course */}
                                    <div className="std-course-info">
                                        <span className="std-course-name">{s.courseName}</span>
                                        <div className="std-status-badge" style={{ color: s.status === 'Completed' ? '#10b981' : (s.status === 'Active' ? '#818cf8' : '#f59e0b') }}>
                                            {s.status === 'Completed' ? <CheckCircle size={10} /> : <Activity size={10} />}
                                            {s.status}
                                        </div>
                                    </div>

                                    {/* Progress */}
                                    <div className="std-progress-cell">
                                        <div className="std-progress-header">
                                            <span>Progress</span>
                                            <span style={{ color: '#fff' }}>{s.progress}%</span>
                                        </div>
                                        <div className="std-progress-bar">
                                            <motion.div 
                                                initial={{ width: 0 }} 
                                                animate={{ width: `${s.progress}%` }} 
                                                transition={{ duration: 1, delay: 0.2 + i * 0.05 }}
                                                className="std-progress-fill" 
                                            />
                                        </div>
                                    </div>

                                    {/* Score */}
                                    <div className="std-score-cell">
                                        {s.score > 0 ? (
                                            <div className="std-score-val">{s.score}%</div>
                                        ) : (
                                            <span className="std-score-na">No Score</span>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="std-actions">
                                        <motion.button 
                                            whileHover={{ scale: 1.1 }} 
                                            whileTap={{ scale: 0.9 }} 
                                            className="std-mail-btn" 
                                            onClick={() => toast.success(`Message box for ${s.name} coming soon!`)}
                                        >
                                            <Mail size={16} />
                                        </motion.button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </motion.div>
        </DashboardLayout>
    );
}
