import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import { 
    Users, Award, BookOpen, CreditCard, TrendingUp, 
    Sparkles, CheckCircle2, Clock, Calendar, Mail
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ParentDashboard() {
    const [studentData, setStudentData] = useState({
        name: 'Farhan Omar',
        enrolledCourses: 3,
        gpa: '3.92 / 4.0',
        attendance: '98%',
        tuitionBalance: '$0.00 (Fully Paid)',
        recentActivity: [
            { id: 1, title: 'Passed MERN Stack Final Quiz', score: '95/100', date: 'Yesterday' },
            { id: 2, title: 'Submitted Python AI Assignment', score: 'A Grade', date: '3 days ago' }
        ]
    });

    return (
        <DashboardLayout title="Parent & Sponsor Portal">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dash-root">

                {/* ══ HERO BANNER ══ */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
                    style={{
                        borderRadius: 32, padding: '28px 32px',
                        background: 'linear-gradient(135deg, rgba(5,99,243,0.18) 0%, rgba(139,92,246,0.12) 50%, rgba(16,185,129,0.08) 100%)',
                        border: '1px solid rgba(5,99,243,0.3)',
                        position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        gap: 24, marginBottom: 32, boxShadow: '0 32px 80px rgba(0,0,0,0.45)'
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(5,99,243,0.2)', border: '1px solid rgba(5,99,243,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                                <Users size={24} />
                            </div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '2px' }}>Academic Supervision &amp; Sponsorship</span>
                        </div>
                        <h1 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#fff', margin: '0 0 10px', letterSpacing: '-1.5px' }}>
                            Parent &amp; Guardian Dashboard
                        </h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.95rem', maxWidth: 520, lineHeight: 1.6 }}>
                            Track student academic progress, view attendance records, review quiz scores, and manage course tuition payments.
                        </p>
                    </div>

                    <button onClick={() => toast.success('Academic Progress Report downloaded! 📄')} className="dash-btn-primary" style={{ padding: '14px 24px' }}>
                        Download Grade Report
                    </button>
                </motion.div>

                {/* ══ METRICS CARDS ══ */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
                    <div className="dashboard-card-premium">
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: 8 }}>Student Name</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#fff' }}>{studentData.name}</div>
                    </div>
                    <div className="dashboard-card-premium">
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: 8 }}>Academic GPA</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#10b981' }}>{studentData.gpa}</div>
                    </div>
                    <div className="dashboard-card-premium">
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: 8 }}>Attendance Rate</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#60a5fa' }}>{studentData.attendance}</div>
                    </div>
                    <div className="dashboard-card-premium">
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: 8 }}>Tuition Balance</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#34d399' }}>{studentData.tuitionBalance}</div>
                    </div>
                </div>

                {/* ══ RECENT ACTIVITY ══ */}
                <div className="dashboard-card-premium">
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: 20 }}>Recent Student Milestone Performance</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {studentData.recentActivity.map(act => (
                            <div key={act.id} style={{ padding: '16px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>{act.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>{act.date}</div>
                                </div>
                                <span style={{ padding: '6px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontWeight: 800, fontSize: '0.85rem' }}>
                                    {act.score}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </DashboardLayout>
    );
}
