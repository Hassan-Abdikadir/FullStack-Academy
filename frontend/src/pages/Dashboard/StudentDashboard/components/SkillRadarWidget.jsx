import React from 'react';
import { motion } from 'framer-motion';
import { Target, Star, Award, TrendingUp } from 'lucide-react';

const SKILLS = [
    { name: 'React & Frontend', percent: 88, level: 'Master', color: '#60a5fa' },
    { name: 'Node.js & APIs', percent: 74, level: 'Proficient', color: '#10b981' },
    { name: 'System Architecture', percent: 62, level: 'Intermediate', color: '#f59e0b' },
    { name: 'UI/UX & Design Systems', percent: 92, level: 'Expert', color: '#ec4899' },
    { name: 'Database & SQL', percent: 68, level: 'Proficient', color: '#8b5cf6' },
];

const SkillRadarWidget = () => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="dashboard-card-premium"
            style={{ position: 'relative', overflow: 'hidden' }}
        >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #60a5fa, #ec4899)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                        <Target size={18} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#fff' }}>Skill Radar & Competency Matrix</h3>
                        <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>Real-time mastery tracking</p>
                    </div>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '4px 10px', borderRadius: 20 }}>
                    5 Core Skills
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
                {SKILLS.map((s, i) => (
                    <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
                                {s.name}
                            </span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 4, background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}30` }}>
                                    {s.level}
                                </span>
                                <span style={{ fontSize: '0.82rem', fontWeight: 900, color: s.color }}>{s.percent}%</span>
                            </div>
                        </div>

                        {/* Animated Glowing Bar */}
                        <div style={{ height: 7, background: 'rgba(255,255,255,0.05)', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${s.percent}%` }}
                                transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: 'easeOut' }}
                                style={{
                                    height: '100%', borderRadius: 999,
                                    background: `linear-gradient(90deg, ${s.color}aa, ${s.color})`,
                                    boxShadow: `0 0 10px ${s.color}80`
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default SkillRadarWidget;
