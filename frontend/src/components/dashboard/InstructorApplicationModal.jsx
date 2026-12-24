import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Send, Briefcase, Video, Clock, Monitor } from 'lucide-react';
import { applicationsAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function InstructorApplicationModal({ isOpen, onClose, onSuccess }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        portfolio: '',
        expertise: '',
        experience: 'No',
        audience: 'Beginners',
        courseTitle: '',
        sampleLink: '',
        hoursPerWeek: 5,
        equipment: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const res = await applicationsAPI.submit({ answers: formData });
            if (res.data.success) {
                toast.success(res.data.message);
                onSuccess();
                onClose();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const steps = [
        { title: 'Experience', icon: <Briefcase size={18} /> },
        { title: 'Course Plan', icon: <Video size={18} /> },
        { title: 'Availability', icon: <Clock size={18} /> },
        { title: 'Technical', icon: <Monitor size={18} /> }
    ];

    return (
        <div className="modal-overlay" style={{ zIndex: 1000 }}>
            <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="dashboard-card-premium"
                style={{ width: '100%', maxWidth: 500, padding: 0, overflow: 'hidden' }}
            >
                {/* Header */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>Instructor Application</h3>
                        <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>Step {step} of 4</p>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}><X size={20} /></button>
                </div>

                {/* Progress Bar */}
                <div style={{ height: 3, background: 'rgba(255,255,255,0.04)', display: 'flex' }}>
                    {[1, 2, 3, 4].map(s => (
                        <div key={s} style={{ flex: 1, background: s <= step ? 'var(--accent-primary)' : 'transparent', transition: 'all 0.3s' }} />
                    ))}
                </div>

                {/* Body */}
                <div style={{ padding: '24px', minHeight: 320 }}>
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div key="step1" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                                <div className="form-group">
                                    <label className="form-label">LinkedIn or Portfolio Link</label>
                                    <input name="portfolio" className="form-input" placeholder="https://linkedin.com/in/username" value={formData.portfolio} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Your Field of Expertise</label>
                                    <input name="expertise" className="form-input" placeholder="e.g. React.js, UI/UX Design" value={formData.expertise} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Have you taught online before?</label>
                                    <select name="experience" className="form-input" value={formData.experience} onChange={handleChange}>
                                        <option value="Yes">Yes</option>
                                        <option value="No">No</option>
                                    </select>
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                                <div className="form-group">
                                    <label className="form-label">What course do you want to build?</label>
                                    <input name="courseTitle" className="form-input" placeholder="e.g. FullStack Development with Node.js" value={formData.courseTitle} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Target Audience</label>
                                    <select name="audience" className="form-input" value={formData.audience} onChange={handleChange}>
                                        <option value="Beginners">Beginners</option>
                                        <option value="Professionals">Professionals</option>
                                        <option value="Both">Both</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Video Sample Link (YouTube/Drive)</label>
                                    <input name="sampleLink" className="form-input" placeholder="https://youtube.com/watch?v=..." value={formData.sampleLink} onChange={handleChange} />
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div key="step3" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                                <div className="form-group">
                                    <label className="form-label">Hours you can dedicate per week</label>
                                    <input type="number" name="hoursPerWeek" className="form-input" value={formData.hoursPerWeek} onChange={handleChange} />
                                </div>
                                <div style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.1)', padding: 16, borderRadius: 12, display: 'flex', gap: 12 }}>
                                    <AlertCircle size={20} style={{ color: '#f59e0b', flexShrink: 0 }} />
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                                        Instructors on FullStack Academy are required to dedicate at least 5 hours per week to support students.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {step === 4 && (
                            <motion.div key="step4" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                                <div className="form-group">
                                    <label className="form-label">Equipment you have (Mic, Camera, etc.)</label>
                                    <textarea name="equipment" className="form-input" style={{ height: 100 }} placeholder="e.g. Blue Yeti Mic, Logitech C920, Macbook Pro" value={formData.equipment} onChange={handleChange} />
                                </div>
                                <div style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.1)', padding: 16, borderRadius: 12, display: 'flex', gap: 12 }}>
                                    <CheckCircle size={20} style={{ color: '#10b981', flexShrink: 0 }} />
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                                        Ensure your profile is complete (Bio, Phone, Avatar) before submitting your application.
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer */}
                <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between' }}>
                    <button 
                        className="dash-btn-outline" 
                        onClick={() => setStep(s => s - 1)} 
                        disabled={step === 1 || loading}
                    >
                        Back
                    </button>
                    {step < 4 ? (
                        <button className="dash-btn-primary" onClick={() => setStep(s => s + 1)}>Next Step</button>
                    ) : (
                        <button className="dash-btn-primary" onClick={handleSubmit} disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Application'} <Send size={14} style={{ marginLeft: 8 }} />
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
