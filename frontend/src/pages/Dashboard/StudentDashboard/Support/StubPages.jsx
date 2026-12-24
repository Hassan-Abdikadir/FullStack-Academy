import React from 'react';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Star, CreditCard, BookOpen, Rocket, ArrowLeft } from 'lucide-react';

const stubs = {
    '/dashboard/student/my-courses': {
        icon: <BookOpen size={44} color="#60a5fa" />,
        title: 'My Courses',
        desc: 'View and manage all your enrolled courses here. Track your progress and continue learning.',
        color: '#3b82f6',
    },
    '/dashboard/student/certificates': {
        icon: <Star size={44} color="#c084fc" />,
        title: 'My Certificates',
        desc: 'All your earned certificates are displayed here. Download and share your achievements.',
        color: '#a855f7',
    },
    '/dashboard/student/scores': {
        icon: <TrendingUp size={44} color="#34d399" />,
        title: 'Quiz Scores',
        desc: 'Review your quiz results and track your knowledge across all courses.',
        color: '#10b981',
    },
    '/dashboard/student/analytics': {
        icon: <TrendingUp size={44} color="#fbbf24" />,
        title: 'My Progress',
        desc: 'Detailed analytics of your learning journey — time spent, lessons completed, and performance trends.',
        color: '#f59e0b',
    },
    '/dashboard/student/goals': {
        icon: <Target size={44} color="#fbbf24" />,
        title: 'Learning Goals',
        desc: 'Set, track, and achieve your learning goals. Stay motivated with milestones and reminders.',
        color: '#f59e0b',
    },
    '/dashboard/student/achievements': {
        icon: <Star size={44} color="#f472b6" />,
        title: 'Achievements',
        desc: 'View all the badges and achievements you\'ve unlocked on your learning journey.',
        color: '#ec4899',
    },
    '/dashboard/student/billing': {
        icon: <CreditCard size={44} color="#a78bfa" />,
        title: 'Billing',
        desc: 'Manage your subscription, view payment history, and update billing information.',
        color: '#8b5cf6',
    },
};

const ComingSoonPage = ({ path, title }) => {
    const stub = stubs[path] || {
        icon: <Rocket size={44} color="#60a5fa" />,
        title: title || 'Page',
        desc: 'This premium feature is currently under active development. Stay tuned for the update!',
        color: '#3b82f6',
    };

    return (
        <DashboardLayout title={stub.title}>
            <div style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: 24 }}>
                
                {/* ── Cinematic Background Mesh ── */}
                <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', top: '10%', right: '15%', width: 500, height: 500, background: `radial-gradient(circle, ${stub.color}25 0%, transparent 70%)`, pointerEvents: 'none' }}/>
                <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                    style={{ position: 'absolute', bottom: '10%', left: '15%', width: 600, height: 600, background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }}/>

                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    style={{
                        position: 'relative', zIndex: 1,
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))',
                        backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 40, padding: '60px 40px', textAlign: 'center',
                        maxWidth: 600, width: '100%', boxShadow: '0 40px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                    }}
                >
                    <motion.div 
                        animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ width: 100, height: 100, margin: '0 auto 30px', borderRadius: 28, background: `linear-gradient(135deg, ${stub.color}25, ${stub.color}05)`, border: `1px solid ${stub.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 20px 40px ${stub.color}20, inset 0 2px 10px rgba(255,255,255,0.1)` }}
                    >
                        {stub.icon}
                    </motion.div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: stub.color, fontSize: '0.8rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: 16 }}>
                        <Rocket size={14} /> Under Construction
                    </div>
                    
                    <h1 style={{ fontSize: '2.8rem', fontWeight: 900, color: '#fff', margin: '0 0 16px', letterSpacing: '-1.5px', textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
                        {stub.title}
                    </h1>
                    
                    <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7, marginBottom: 40, padding: '0 20px' }}>
                        {stub.desc}
                    </p>

                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/dashboard/student" style={{ textDecoration: 'none' }}>
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                className="dash-btn-primary" style={{ padding: '16px 32px', borderRadius: 16, fontSize: '1rem', fontWeight: 800, background: 'linear-gradient(135deg, #0563f3, #7c3aed)', boxShadow: '0 10px 30px rgba(5,99,243,0.3)', border: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                                <ArrowLeft size={18} /> Return to Dashboard
                            </motion.button>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </DashboardLayout>
    );
};

export const MyCourses      = () => <ComingSoonPage path="/dashboard/student/my-courses" />;
export const MyCertificates = () => <ComingSoonPage path="/dashboard/student/certificates" />;
export const MyScores       = () => <ComingSoonPage path="/dashboard/student/scores" />;
export const MyAnalytics    = () => <ComingSoonPage path="/dashboard/student/analytics" />;
export const MyGoals        = () => <ComingSoonPage path="/dashboard/student/goals" />;
export const MyAchievements = () => <ComingSoonPage path="/dashboard/student/achievements" />;
export const Billing        = () => <ComingSoonPage path="/dashboard/student/billing" />;

export default ComingSoonPage;

