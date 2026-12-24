import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, BrainCircuit, BookOpen, Clock, ChevronRight, ChevronLeft,
  Plus, Trash2, CheckCircle2, Sparkles, Target, Zap, ArrowRight,
  HelpCircle, ToggleLeft, Hash, SlidersHorizontal, Rocket,
  Circle, CheckSquare, AlignLeft as AlignLeftIcon
} from 'lucide-react';
import './CreateQuizModal.css';

const STEPS = [
  { id: 1, label: 'Setup',     icon: SlidersHorizontal, color: '#f59e0b' },
  { id: 2, label: 'Questions', icon: HelpCircle,         color: '#ec4899' },
  { id: 3, label: 'Review',    icon: CheckCircle2,       color: '#10b981' },
];

const Q_TYPES = [
  { id: 'mcq',       label: 'Multiple Choice', icon: Circle },
  { id: 'truefalse', label: 'True / False',    icon: ToggleLeft },
];

const EMPTY_MCQ = () => ({ type: 'mcq',       text: '', options: ['', '', '', ''], correct: 0 });
const EMPTY_TF  = () => ({ type: 'truefalse', text: '', options: ['True', 'False'],  correct: 0 });

export default function CreateQuizModal({ open, onClose, courses, onSave, editData }) {
  const [step, setStep]           = useState(1);
  const [form, setForm]           = useState({ title: '', courseId: '', timeLimit: 15, passingScore: 60, shuffleQuestions: false });
  const [questions, setQuestions] = useState([EMPTY_MCQ()]);
  const [saving, setSaving]       = useState(false);
  const [particles, setParticles] = useState([]);
  const [activeQ, setActiveQ]     = useState(0);

  useEffect(() => {
    if (!open) return;
    if (editData) {
      setForm({
        title:            editData.title || '',
        courseId:         editData.courseId || editData.course || '',
        timeLimit:        editData.timeLimit || 15,
        passingScore:     editData.passingScore || editData.minimumScore || 60,
        shuffleQuestions: editData.shuffleQuestions || false,
      });
      const mapped = (editData.questions || []).map(q => ({
        type:    q.options?.length === 2 ? 'truefalse' : 'mcq',
        text:    q.questionText || '',
        options: q.options || ['', '', '', ''],
        correct: Math.max(0, (q.options || []).indexOf(q.correctAnswer)),
      }));
      setQuestions(mapped.length ? mapped : [EMPTY_MCQ()]);
    } else {
      setForm({ title: '', courseId: courses[0]?._id || '', timeLimit: 15, passingScore: 60, shuffleQuestions: false });
      setQuestions([EMPTY_MCQ()]);
    }
    setStep(1);
    setActiveQ(0);
    // particles
    setParticles(Array.from({ length: 18 }, (_, i) => ({
      id: i, x: Math.random() * 100, y: Math.random() * 100,
      size: Math.random() * 4 + 2, delay: Math.random() * 4, dur: Math.random() * 4 + 3,
      color: ['#f59e0b','#ec4899','#60a5fa','#10b981'][Math.floor(Math.random()*4)],
    })));
  }, [open, editData, courses]);

  /* ── Question helpers ── */
  const addQuestion = (type) => {
    const newQ = type === 'truefalse' ? EMPTY_TF() : EMPTY_MCQ();
    setQuestions(qs => [...qs, newQ]);
    setActiveQ(questions.length);
  };
  const removeQuestion = (i) => {
    setQuestions(qs => qs.filter((_, idx) => idx !== i));
    setActiveQ(Math.max(0, i - 1));
  };
  const updateQ = (i, field, val) => setQuestions(qs => qs.map((q, idx) => idx === i ? { ...q, [field]: val } : q));
  const updateOption = (qi, oi, val) => setQuestions(qs => qs.map((q, i) => i === qi ? { ...q, options: q.options.map((o, j) => j === oi ? val : o) } : q));

  const canNext = () => {
    if (step === 1) return form.title.trim() && form.courseId;
    if (step === 2) return questions.every(q => q.text.trim() && q.options.every(o => o.trim()));
    return true;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const formatted = questions.map(q => ({
        questionText:  q.text,
        options:       q.options,
        correctAnswer: q.options[q.correct] || q.options[0],
      }));
      await onSave({ ...form, questions: formatted });
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return createPortal(
    <AnimatePresence>
      <div className="cqm-overlay">
        {/* Particles */}
        <div className="cqm-particles">
          {particles.map(p => (
            <div key={p.id} className="cqm-particle" style={{
              left: `${p.x}%`, top: `${p.y}%`,
              width: p.size, height: p.size, background: p.color,
              animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`,
            }} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 50 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="cqm-modal"
        >
          <div className="cqm-orb cqm-orb-1" />
          <div className="cqm-orb cqm-orb-2" />

          {/* ── Header ── */}
          <div className="cqm-header">
            <div className="cqm-header-left">
              <motion.div className="cqm-header-icon"
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}>
                <BrainCircuit size={20} />
              </motion.div>
              <div>
                <h2 className="cqm-title">{editData ? 'Edit Quiz' : 'Build New Quiz'}</h2>
                <p className="cqm-subtitle">Step {step} of {STEPS.length} — {STEPS[step-1].label}</p>
              </div>
            </div>
            <button className="cqm-close" onClick={onClose}><X size={18} /></button>
          </div>

          {/* ── Steps ── */}
          <div className="cqm-progress-container">
            <div className="cqm-steps-row">
              {STEPS.map((s, i) => {
                const Icon   = s.icon;
                const active = step === s.id;
                const done   = step > s.id;
                return (
                  <React.Fragment key={s.id}>
                    <div className={`cqm-step ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
                      <motion.div className="cqm-step-circle" style={{ '--sc': s.color }}
                        animate={active ? { scale: [1, 1.15, 1] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}>
                        {done ? <CheckCircle2 size={14} /> : <Icon size={14} />}
                      </motion.div>
                      <span className="cqm-step-label">{s.label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className="cqm-connector">
                        <motion.div className="cqm-connector-fill"
                          animate={{ width: done ? '100%' : '0%' }}
                          transition={{ duration: 0.5 }} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* ── Body ── */}
          <div className="cqm-body">
            <AnimatePresence mode="wait">

              {/* ── Step 1: Setup ── */}
              {step === 1 && (
                <motion.div key="s1"
                  initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}
                  className="cqm-step-content">

                  <div className="cqm-field-group">
                    <label className="cqm-label"><BrainCircuit size={13} /> Quiz Title</label>
                    <input className="cqm-input" placeholder="e.g. Chapter 3 Knowledge Check"
                      value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
                  </div>

                  <div className="cqm-field-group">
                    <label className="cqm-label"><BookOpen size={13} /> Target Course</label>
                    <select className="cqm-select" value={form.courseId}
                      onChange={e => setForm({ ...form, courseId: e.target.value })}>
                      <option value="" disabled>Select a course</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                    </select>
                  </div>

                  <div className="cqm-two-col">
                    <div className="cqm-field-group">
                      <label className="cqm-label"><Clock size={13} /> Time Limit (minutes)</label>
                      <div className="cqm-time-picker">
                        {[10, 15, 20, 30, 45, 60].map(t => (
                          <button key={t} type="button"
                            className={`cqm-time-btn ${form.timeLimit === t ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, timeLimit: t })}>
                            {t}m
                          </button>
                        ))}
                        <input type="number" className="cqm-input cqm-time-custom" min="1"
                          placeholder="Custom" value={![10,15,20,30,45,60].includes(form.timeLimit) ? form.timeLimit : ''}
                          onChange={e => setForm({ ...form, timeLimit: parseInt(e.target.value) || form.timeLimit })} />
                      </div>
                    </div>

                    <div className="cqm-field-group">
                      <label className="cqm-label"><Target size={13} /> Passing Score (%)</label>
                      <div className="cqm-score-ring-wrap">
                        <div className="cqm-score-display">
                          <svg viewBox="0 0 80 80" className="cqm-ring-svg">
                            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6"/>
                            <circle cx="40" cy="40" r="34" fill="none" stroke="#f59e0b" strokeWidth="6"
                              strokeDasharray={`${(form.passingScore/100)*213.6} 213.6`}
                              strokeLinecap="round"
                              transform="rotate(-90 40 40)"
                              style={{ transition: 'stroke-dasharray 0.4s ease' }} />
                          </svg>
                          <div className="cqm-ring-val">{form.passingScore}%</div>
                        </div>
                        <input type="range" min="0" max="100" className="cqm-range"
                          value={form.passingScore}
                          onChange={e => setForm({ ...form, passingScore: parseInt(e.target.value) })} />
                      </div>
                    </div>
                  </div>

                  <div className="cqm-toggle-row">
                    <div className="cqm-toggle-info">
                      <Hash size={16} style={{ color: '#ec4899' }} />
                      <div>
                        <div className="cqm-toggle-label">Shuffle Questions</div>
                        <div className="cqm-toggle-sub">Randomize question order for each student</div>
                      </div>
                    </div>
                    <button type="button"
                      className={`cqm-toggle ${form.shuffleQuestions ? 'on' : ''}`}
                      onClick={() => setForm({ ...form, shuffleQuestions: !form.shuffleQuestions })}>
                      <motion.div className="cqm-toggle-thumb"
                        animate={{ x: form.shuffleQuestions ? 22 : 2 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── Step 2: Questions ── */}
              {step === 2 && (
                <motion.div key="s2"
                  initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}
                  className="cqm-step-content cqm-q-layout">

                  {/* Left sidebar — question list */}
                  <div className="cqm-q-sidebar">
                    <div className="cqm-q-list">
                      {questions.map((q, i) => (
                        <button key={i} type="button"
                          className={`cqm-q-pill ${i === activeQ ? 'active' : ''}`}
                          onClick={() => setActiveQ(i)}>
                          <span className="cqm-q-num">{i + 1}</span>
                          <span className="cqm-q-preview">{q.text.slice(0, 20) || 'New question…'}</span>
                          {questions.length > 1 && (
                            <span className="cqm-q-remove" onClick={ev => { ev.stopPropagation(); removeQuestion(i); }}>
                              <Trash2 size={11} />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="cqm-add-q-row">
                      <button type="button" className="cqm-add-q-btn" onClick={() => addQuestion('mcq')}>
                        <Plus size={13} /> MCQ
                      </button>
                      <button type="button" className="cqm-add-q-btn cqm-add-tf" onClick={() => addQuestion('truefalse')}>
                        <ToggleLeft size={13} /> T/F
                      </button>
                    </div>
                  </div>

                  {/* Right panel — active question editor */}
                  {questions[activeQ] && (
                    <div className="cqm-q-editor">
                      <div className="cqm-q-editor-header">
                        <span className="cqm-q-badge">
                          {questions[activeQ].type === 'truefalse' ? <ToggleLeft size={12}/> : <HelpCircle size={12}/>}
                          {questions[activeQ].type === 'truefalse' ? 'True / False' : 'Multiple Choice'}
                        </span>
                        <span className="cqm-q-counter">Q{activeQ + 1} / {questions.length}</span>
                      </div>

                      <div className="cqm-field-group">
                        <label className="cqm-label">Question Text</label>
                        <textarea className="cqm-textarea" rows={3}
                          placeholder={`Type question ${activeQ + 1}…`}
                          value={questions[activeQ].text}
                          onChange={e => updateQ(activeQ, 'text', e.target.value)} />
                      </div>

                      <div className="cqm-options-label">
                        <CheckSquare size={13} />
                        Answer Options — select correct
                      </div>

                      <div className="cqm-options-list">
                        {questions[activeQ].options.map((opt, oi) => (
                          <motion.div key={oi}
                            className={`cqm-option ${questions[activeQ].correct === oi ? 'correct' : ''}`}
                            onClick={() => updateQ(activeQ, 'correct', oi)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}>
                            <div className="cqm-option-radio">
                              {questions[activeQ].correct === oi && (
                                <motion.div className="cqm-option-radio-fill"
                                  initial={{ scale: 0 }} animate={{ scale: 1 }} />
                              )}
                            </div>
                            {questions[activeQ].type === 'truefalse' ? (
                              <span className="cqm-option-text cqm-tf-label">{opt}</span>
                            ) : (
                              <input className="cqm-option-input" placeholder={`Option ${oi + 1}`}
                                value={opt}
                                onChange={e => { e.stopPropagation(); updateOption(activeQ, oi, e.target.value); }}
                                onClick={e => e.stopPropagation()} />
                            )}
                            {questions[activeQ].correct === oi && (
                              <span className="cqm-correct-badge"><CheckCircle2 size={13} /> Correct</span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── Step 3: Review ── */}
              {step === 3 && (
                <motion.div key="s3"
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                  className="cqm-step-content">

                  <motion.div className="cqm-review-banner"
                    animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                    transition={{ duration: 4, repeat: Infinity }}>
                    <Rocket size={20} />
                    <span>Quiz ready — review before publishing!</span>
                  </motion.div>

                  <div className="cqm-review-summary">
                    {[
                      { label: 'Title', value: form.title, color: '#f59e0b' },
                      { label: 'Course', value: courses.find(c => c._id === form.courseId)?.title || '—', color: '#60a5fa' },
                      { label: 'Time Limit', value: `${form.timeLimit} minutes`, color: '#10b981' },
                      { label: 'Passing Score', value: `${form.passingScore}%`, color: '#ec4899' },
                      { label: 'Questions', value: questions.length, color: '#f59e0b' },
                      { label: 'Shuffle', value: form.shuffleQuestions ? 'On' : 'Off', color: '#6366f1' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="cqm-review-row" style={{ '--rr-c': color }}>
                        <span className="cqm-review-label">{label}</span>
                        <span className="cqm-review-value">{value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Question preview cards */}
                  <div className="cqm-q-preview-list">
                    {questions.map((q, i) => (
                      <div key={i} className="cqm-q-preview-card">
                        <div className="cqm-q-preview-num">Q{i + 1}</div>
                        <div className="cqm-q-preview-text">{q.text || '(no text)'}</div>
                        <div className="cqm-q-preview-ans">
                          ✓ {q.options[q.correct] || '(no answer set)'}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Footer ── */}
          <div className="cqm-footer">
            <button className="cqm-btn-back"
              onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}>
              <ChevronLeft size={16} />
              {step === 1 ? 'Cancel' : 'Back'}
            </button>

            <div className="cqm-dots">
              {STEPS.map(s => (
                <div key={s.id}
                  className={`cqm-dot ${step === s.id ? 'active' : ''} ${step > s.id ? 'done' : ''}`}
                  style={{ '--dc': s.color }}
                  onClick={() => step > s.id && setStep(s.id)} />
              ))}
            </div>

            {step < STEPS.length ? (
              <motion.button className="cqm-btn-next"
                disabled={!canNext()}
                onClick={() => setStep(s => s + 1)}
                whileHover={canNext() ? { scale: 1.04 } : {}}
                whileTap={canNext() ? { scale: 0.97 } : {}}>
                Next <ChevronRight size={16} />
              </motion.button>
            ) : (
              <motion.button className="cqm-btn-publish"
                onClick={handleSave} disabled={saving}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                {saving ? (
                  <><span className="cqm-spinner" /> Publishing…</>
                ) : (
                  <><Zap size={16} /> {editData ? 'Update Quiz' : 'Publish Quiz'} <ArrowRight size={16} /></>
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
