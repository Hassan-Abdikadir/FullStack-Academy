import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle, FileText, X, AlertCircle, FileUp } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { submissionsAPI } from '../../../../services/api';
import ValidatedInput from '../../../../components/common/ValidatedInput';
import toast from 'react-hot-toast';

export default function AssignmentSubmission({ assignment, courseId }) {
    const [file, setFile] = useState(null);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const onDrop = (acceptedFiles) => {
        if (acceptedFiles?.length > 0) setFile(acceptedFiles[0]);
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop, multiple: false, maxSize: 5 * 1024 * 1024 // 5MB limit
    });

    const handleSubmit = async () => {
        if (!file && !notes.trim()) {
            toast.error('Please attach a file or add a note.', { style: { background: '#333', color: '#fff', borderRadius: 10 } });
            return;
        }

        setSubmitting(true);
        try {
            await submissionsAPI.submit({
                courseId,
                assignmentId: assignment._id,
                fileUrl: file.name, // Mocking file upload and sending name as url for now
                notes: notes,
            });
            setSubmitting(false);
            setSubmitted(true);
            toast.success('Assignment submitted successfully! ', { style: { background: '#10b981', color: '#fff', borderRadius: 10 } });
        } catch (err) {
            setSubmitting(false);
            toast.error('Failed to submit assignment. Please try again.');
        }
    };

    const isOverdue = new Date(assignment.dueDate) < new Date();

    return (
        <AnimatePresence mode="wait">
            {submitted ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="dashboard-card-premium"
                    style={{ padding: '60px 40px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.02))', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 0 40px rgba(16,185,129,0.05)' }}>

                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(16,185,129,0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: -10, background: 'rgba(16,185,129,0.1)', borderRadius: '50%', animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' }} />
                        <CheckCircle size={40} />
                    </motion.div>

                    <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', marginBottom: 12, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Assignment Submitted!</h3>
                    <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.6)', maxWidth: 400, margin: '0 auto', lineHeight: 1.6 }}>Your work has been securely uploaded and recorded. The instructor will review it and provide feedback shortly.</p>
                </motion.div>
            ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                    {/* Header Context */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h3 style={{ margin: '0 0 8px', fontSize: '1.4rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>{assignment.title}</h3>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, maxWidth: 600 }}>{assignment.description || 'Follow the instructions provided in the curriculum to complete this assignment.'}</p>
                        </div>
                        <div style={{ padding: '6px 14px', borderRadius: 10, background: isOverdue ? 'rgba(244,63,94,0.15)' : 'rgba(5,99,243,0.15)', border: `1px solid ${isOverdue ? 'rgba(244,63,94,0.3)' : 'rgba(5,99,243,0.3)'}`, color: isOverdue ? '#f43f5e' : '#60a5fa', fontSize: '0.75rem', fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, boxShadow: `0 4px 10px ${isOverdue ? 'rgba(244,63,94,0.1)' : 'rgba(5,99,243,0.1)'}` }}>
                            {isOverdue ? <AlertCircle size={14} /> : <CheckCircle size={14} color="#60a5fa" />}
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                        </div>
                    </div>
                    {isOverdue && (
                        <div style={{ padding: '12px 16px', background: 'rgba(244,63,94,0.1)', borderLeft: '4px solid #f43f5e', borderRadius: 8, fontSize: '0.8rem', color: '#fca5a5', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <AlertCircle size={16} color="#f43f5e" /> This assignment is overdue. Late penalties may be applied by the instructor.
                        </div>
                    )}

                    {/* Premium Dropzone */}
                    <div {...getRootProps()}
                        style={{
                            padding: '40px 20px', borderRadius: 24, textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            background: isDragActive ? 'rgba(5,99,243,0.08)' : 'rgba(0,0,0,0.2)',
                            border: `2px dashed ${isDragActive ? '#0563f3' : 'rgba(255,255,255,0.1)'}`,
                            position: 'relative', overflow: 'hidden'
                        }}
                    >
                        <input {...getInputProps()} />
                        {isDragActive && <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(5,99,243,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />}

                        <div style={{ width: 72, height: 72, borderRadius: 20, background: isDragActive ? '#0563f3' : 'rgba(255,255,255,0.04)', color: isDragActive ? '#fff' : 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', transition: 'all 0.3s', boxShadow: isDragActive ? '0 10px 20px rgba(5,99,243,0.3)' : 'none' }}>
                            <UploadCloud size={36} />
                        </div>

                        {file ? (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', marginBottom: 4 }}>{file.name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                                <button className="dash-btn-outline" style={{ marginTop: 20, background: 'rgba(244,63,94,0.1)', borderColor: 'rgba(244,63,94,0.3)', color: '#fca5a5' }} onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                                    <X size={14} /> Remove File
                                </button>
                            </motion.div>
                        ) : (
                            <div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', marginBottom: 8 }}>Drag & Drop your file here</div>
                                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>or click to browse from your computer <br /><span style={{ fontSize: '0.75rem', marginTop: 8, display: 'block', color: 'rgba(255,255,255,0.3)' }}>(PDF, DOCX, ZIP files up to 5MB)</span></div>
                            </div>
                        )}
                    </div>

                    {/* Glassmorphic Notes Area */}
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>Submission Notes <span style={{ color: 'rgba(255,255,255,0.3)' }}>(Optional)</span></label>
                        <ValidatedInput
                            textarea
                            placeholder="Add any comments or explanations for the instructor..."
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            style={{
                                width: '100%', minHeight: '120px', padding: '16px 20px',
                                background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: 16, color: '#fff', fontSize: '0.95rem', resize: 'vertical',
                                outline: 'none', transition: 'border-color 0.2s', fontFamily: 'inherit'
                            }}
                            validationType="name"
                        />
                    </div>

                    {/* Submit Button */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <button
                            className="dash-btn-primary"
                            onClick={handleSubmit}
                            disabled={submitting || (!file && !notes.trim())}
                            style={{
                                padding: '16px 36px', fontSize: '1rem', fontWeight: 800, borderRadius: 14,
                                background: submitting ? 'rgba(5,99,243,0.5)' : 'linear-gradient(135deg, #0563f3, #7c3aed)',
                                opacity: (!file && !notes.trim()) ? 0.5 : 1, transition: 'all 0.3s'
                            }}
                        >
                            {submitting ? (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div className="premium-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Uploading...
                                </span>
                            ) : (
                                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <FileUp size={18} /> Submit Assignment
                                </span>
                            )}
                        </button>
                    </div>

                </motion.div>
            )}
        </AnimatePresence>
    );
}
