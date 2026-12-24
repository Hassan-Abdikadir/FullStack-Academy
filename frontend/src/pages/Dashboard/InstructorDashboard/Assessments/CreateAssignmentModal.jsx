import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, FileText, BookOpen, Clock, Star, ChevronRight, ChevronLeft,
  Zap, Target, Calendar, Hash, AlignLeft, Sparkles, CheckCircle2,
  Paperclip, Tag, BarChart3, ArrowRight, Rocket
} from 'lucide-react';
import './CreateAssignmentModal.css';

const STEPS = [
  { id: 1, label: 'Basics', icon: FileText, color: '#10b981' },
  { id: 2, label: 'Details', icon: AlignLeft, color: '#6366f1' },
  { id: 3, label: 'Settings', icon: Target, color: '#ec4899' },
  { id: 4, label: 'Review', icon: CheckCircle2, color: '#f59e0b' },
];

const CATEGORIES = ['Essay', 'Project', 'Coding', 'Research', 'Lab Report', 'Presentation', 'Other'];
const DIFFICULTY = [
  { label: 'Easy', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  { label: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  { label: 'Hard', color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
];

export default function CreateAssignmentModal({ open, onClose, courses, onSave, editData }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: '', courseId: '', category: 'Essay', difficulty: 'Medium',
    description: '', instructions: '', points: 100, dueDate: '',
    allowLateSubmission: false, maxAttempts: 1, tags: '',
  });
  const [saving, setSaving] = useState(false);
  const [particles, setParticles] = useState([]);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (editData) {
      let dDate = '';
      if (editData.dueDate) dDate = new Date(editData.dueDate).toISOString().slice(0, 16);
      setForm({
        title: editData.title || '',
        courseId: editData.course || editData.courseId || '',
        category: editData.category || 'Essay',
        difficulty: editData.difficulty || 'Medium',
        description: editData.description || '',
        instructions: editData.instructions || '',
        points: editData.points || 100,
        dueDate: dDate,
        allowLateSubmission: editData.allowLateSubmission || false,
        maxAttempts: editData.maxAttempts || 1,
        tags: editData.tags ? editData.tags.join(', ') : '',
      });
    } else {
      setForm({
        title: '', courseId: courses.length > 0 ? courses[0]._id : '',
        category: 'Essay', difficulty: 'Medium',
        description: '', instructions: '', points: 100, dueDate: '',
        allowLateSubmission: false, maxAttempts: 1, tags: '',
      });
    }
    setStep(1);
  }, [open, editData, courses]);

  useEffect(() => {
    if (open) {
      const p = Array.from({ length: 20 }, (_, i) => ({
        id: i, x: Math.random() * 100, y: Math.random() * 100,
        size: Math.random() * 4 + 2, delay: Math.random() * 3,
        dur: Math.random() * 4 + 3,
        color: ['#10b981', '#6366f1', '#ec4899', '#f59e0b'][Math.floor(Math.random() * 4)],
      }));
      setParticles(p);
    }
  }, [open]);

  const canNext = () => {
    if (step === 1) return form.title.trim() && form.courseId;
    if (step === 2) return form.description.trim();
    if (step === 3) return form.points && form.dueDate;
    return true;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ ...form, course: form.courseId });
    } finally {
      setSaving(false);
    }
  };

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;
  const currentStep = STEPS[step - 1];

  if (!open) return null;

  return createPortal(
    <AnimatePresence>
      <div className="cam-overlay" ref={overlayRef}>
        {/* Animated ambient particles */}
        <div className="cam-particles">
          {particles.map(p => (
            <div key={p.id} className="cam-particle" style={{
              left: `${p.x}%`, top: `${p.y}%`,
              width: p.size, height: p.size,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="cam-modal"
        >
          {/* Glowing orbs */}
          <div className="cam-orb cam-orb-1" />
          <div className="cam-orb cam-orb-2" />

          {/* ── Header ── */}
          <div className="cam-header">
            <div className="cam-header-left">
              <motion.div
                className="cam-header-icon"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Sparkles size={20} />
              </motion.div>
              <div>
                <h2 className="cam-title">
                  {editData ? 'Edit Assignment' : 'Create Assignment'}
                </h2>
                <p className="cam-subtitle">
                  Step {step} of {STEPS.length} — {currentStep.label}
                </p>
              </div>
            </div>
            <button className="cam-close" onClick={onClose}><X size={18} /></button>
          </div>

          {/* ── Progress Bar ── */}
          <div className="cam-progress-container">
            <div className="cam-steps-row">
              {STEPS.map((s, i) => {
                const StepIcon = s.icon;
                const isActive = step === s.id;
                const isDone = step > s.id;
                return (
                  <React.Fragment key={s.id}>
                    <div className={`cam-step ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}>
                      <motion.div
                        className="cam-step-circle"
                        style={{ '--step-color': s.color }}
                        animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        {isDone ? <CheckCircle2 size={14} /> : <StepIcon size={14} />}
                      </motion.div>
                      <span className="cam-step-label">{s.label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className="cam-step-connector">
                        <motion.div
                          className="cam-step-connector-fill"
                          animate={{ width: isDone ? '100%' : '0%' }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* ── Step Content ── */}
          <div className="cam-body">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35 }}
                  className="cam-step-content"
                >
                  <div className="cam-field-group">
                    <label className="cam-label">
                      <FileText size={14} /> Assignment Title
                    </label>
                    <input
                      className="cam-input"
                      placeholder="e.g. Research Paper on Climate Change"
                      value={form.title}
                      onChange={e => setForm({ ...form, title: e.target.value })}
                      autoFocus
                    />
                  </div>

                  <div className="cam-field-group">
                    <label className="cam-label">
                      <BookOpen size={14} /> Target Course
                    </label>
                    <select
                      className="cam-select"
                      value={form.courseId}
                      onChange={e => setForm({ ...form, courseId: e.target.value })}
                    >
                      <option value="" disabled>Select a course</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                    </select>
                  </div>

                  <div className="cam-two-col">
                    <div className="cam-field-group">
                      <label className="cam-label"><Tag size={14} /> Category</label>
                      <div className="cam-chip-grid">
                        {CATEGORIES.map(cat => (
                          <button
                            key={cat}
                            type="button"
                            className={`cam-chip ${form.category === cat ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, category: cat })}
                          >{cat}</button>
                        ))}
                      </div>
                    </div>
                    <div className="cam-field-group">
                      <label className="cam-label"><BarChart3 size={14} /> Difficulty</label>
                      <div className="cam-difficulty-row">
                        {DIFFICULTY.map(d => (
                          <button
                            key={d.label}
                            type="button"
                            className={`cam-difficulty-btn ${form.difficulty === d.label ? 'active' : ''}`}
                            style={{
                              '--diff-color': d.color,
                              '--diff-bg': d.bg,
                              borderColor: form.difficulty === d.label ? d.color : 'rgba(255,255,255,0.08)',
                            }}
                            onClick={() => setForm({ ...form, difficulty: d.label })}
                          >
                            <span className="cam-diff-dot" style={{ background: d.color }} />
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35 }}
                  className="cam-step-content"
                >
                  <div className="cam-field-group">
                    <label className="cam-label">
                      <AlignLeft size={14} /> Description / Overview
                    </label>
                    <textarea
                      className="cam-textarea"
                      rows={4}
                      placeholder="Briefly describe the assignment purpose and goals..."
                      value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
                  <div className="cam-field-group">
                    <label className="cam-label">
                      <Paperclip size={14} /> Student Instructions
                    </label>
                    <textarea
                      className="cam-textarea"
                      rows={4}
                      placeholder="Step-by-step instructions for students to follow..."
                      value={form.instructions}
                      onChange={e => setForm({ ...form, instructions: e.target.value })}
                    />
                  </div>
                  <div className="cam-field-group">
                    <label className="cam-label"><Tag size={14} /> Tags (comma-separated)</label>
                    <input
                      className="cam-input"
                      placeholder="e.g. essay, climate, research"
                      value={form.tags}
                      onChange={e => setForm({ ...form, tags: e.target.value })}
                    />
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35 }}
                  className="cam-step-content"
                >
                  <div className="cam-two-col">
                    <div className="cam-field-group">
                      <label className="cam-label"><Star size={14} /> Max Points</label>
                      <div className="cam-points-input">
                        <input
                          className="cam-input"
                          type="number"
                          min="1"
                          max="1000"
                          value={form.points}
                          onChange={e => setForm({ ...form, points: e.target.value })}
                        />
                        <div className="cam-points-slider-track">
                          <div className="cam-points-slider-fill" style={{ width: `${Math.min(form.points / 10, 100)}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="cam-field-group">
                      <label className="cam-label"><Hash size={14} /> Max Attempts</label>
                      <div className="cam-attempts-row">
                        {[1, 2, 3, 5].map(n => (
                          <button
                            key={n}
                            type="button"
                            className={`cam-attempt-btn ${form.maxAttempts === n ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, maxAttempts: n })}
                          >{n}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="cam-field-group">
                    <label className="cam-label"><Calendar size={14} /> Due Date & Time</label>
                    <input
                      type="datetime-local"
                      className="cam-input cam-date-input"
                      value={form.dueDate}
                      onChange={e => setForm({ ...form, dueDate: e.target.value })}
                    />
                  </div>

                  <div className="cam-toggle-row">
                    <div className="cam-toggle-info">
                      <Clock size={16} style={{ color: '#6366f1' }} />
                      <div>
                        <div className="cam-toggle-label">Allow Late Submissions</div>
                        <div className="cam-toggle-sub">Students can submit after the due date</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`cam-toggle ${form.allowLateSubmission ? 'on' : ''}`}
                      onClick={() => setForm({ ...form, allowLateSubmission: !form.allowLateSubmission })}
                    >
                      <motion.div
                        className="cam-toggle-thumb"
                        animate={{ x: form.allowLateSubmission ? 22 : 2 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  className="cam-step-content"
                >
                  {/* Celebration banner */}
                  <motion.div
                    className="cam-review-banner"
                    animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Rocket size={22} />
                    <span>Almost there! Review your assignment</span>
                  </motion.div>

                  <div className="cam-review-grid">
                    {[
                      { label: 'Title', value: form.title, icon: FileText, color: '#10b981' },
                      { label: 'Course', value: courses.find(c => c._id === form.courseId)?.title || '—', icon: BookOpen, color: '#6366f1' },
                      { label: 'Category', value: form.category, icon: Tag, color: '#ec4899' },
                      { label: 'Difficulty', value: form.difficulty, icon: BarChart3, color: '#f59e0b' },
                      { label: 'Points', value: form.points, icon: Star, color: '#f59e0b' },
                      { label: 'Attempts', value: form.maxAttempts, icon: Hash, color: '#60a5fa' },
                      { label: 'Due Date', value: form.dueDate ? new Date(form.dueDate).toLocaleString() : 'None', icon: Calendar, color: '#10b981' },
                      { label: 'Late Sub.', value: form.allowLateSubmission ? 'Allowed' : 'Not Allowed', icon: Clock, color: '#6366f1' },
                    ].map(({ label, value, icon: Icon, color }) => (
                      <div key={label} className="cam-review-item" style={{ '--ri-color': color }}>
                        <div className="cam-review-icon"><Icon size={14} /></div>
                        <div className="cam-review-content">
                          <div className="cam-review-label">{label}</div>
                          <div className="cam-review-value">{value}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {form.description && (
                    <div className="cam-review-desc">
                      <div className="cam-review-desc-label">Description</div>
                      <div className="cam-review-desc-text">{form.description}</div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Footer ── */}
          <div className="cam-footer">
            <button
              className="cam-btn-back"
              onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}
            >
              <ChevronLeft size={16} />
              {step === 1 ? 'Cancel' : 'Back'}
            </button>

            <div className="cam-dots">
              {STEPS.map(s => (
                <div
                  key={s.id}
                  className={`cam-dot ${step === s.id ? 'active' : ''} ${step > s.id ? 'done' : ''}`}
                  style={{ '--dot-color': s.color }}
                  onClick={() => step > s.id && setStep(s.id)}
                />
              ))}
            </div>

            {step < STEPS.length ? (
              <motion.button
                className="cam-btn-next"
                disabled={!canNext()}
                onClick={() => setStep(s => s + 1)}
                whileHover={canNext() ? { scale: 1.04 } : {}}
                whileTap={canNext() ? { scale: 0.97 } : {}}
              >
                Next <ChevronRight size={16} />
              </motion.button>
            ) : (
              <motion.button
                className="cam-btn-publish"
                onClick={handleSave}
                disabled={saving}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                {saving ? (
                  <>
                    <span className="cam-spinner" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Zap size={16} />
                    {editData ? 'Update Assignment' : 'Publish Assignment'}
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
