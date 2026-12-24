import React, { useState, useRef } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Zap, AlertCircle, ShieldCheck, Fingerprint, Camera, Key, CheckCircle2, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import './Auth.css';
import { useGoogleLogin } from '@react-oauth/google';
import { useMsal } from '@azure/msal-react';
import ValidatedInput from '../common/ValidatedInput';
import digitalImage from '../../assets/digital-image.png';

import BiometricFaceModal from './BiometricFaceModal';
import FingerprintModal from './FingerprintModal';
import RecoveryKeyModal from './RecoveryKeyModal';

const PARTICLE_COUNT = 20;
function AuthBackground() {
  const particles = React.useMemo(() =>
    Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i, left: `${(i / PARTICLE_COUNT) * 100 + Math.random() * 5}%`,
      dur: `${8 + (i % 5) * 2.3}s`, delay: `${-(i * 0.6)}s`,
      drift: `${((i % 3) - 1) * 60}px`, size: i % 3 === 0 ? 3 : 2,
    })), []);
  return (
    <div className="auth-bg-mesh" aria-hidden="true">
      <div className="auth-orb auth-orb-1" />
      <div className="auth-orb auth-orb-2" />
      <div className="auth-orb auth-orb-3" />
      <div className="auth-grid-lines" />
      <div className="auth-scanline" />
      <div className="auth-particles">
        {particles.map(p => (
          <div key={p.id} className="auth-particle" style={{
            left: p.left, '--dur': p.dur, '--delay': p.delay,
            '--drift': p.drift, width: p.size, height: p.size, bottom: 0,
          }} />
        ))}
      </div>
    </div>
  );
}

function SpotlightCard({ children }) {
  const ref = useRef(null);
  const handleMouseMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    ref.current.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    ref.current.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };
  return (
    <div ref={ref} className="auth-card" onMouseMove={handleMouseMove}>
      <div className="auth-card-corner-bl" />
      <div className="auth-card-spotlight" />
      {children}
    </div>
  );
}

function getStrength(pwd) {
  if (!pwd) return { label: '', cls: '' };
  let s = 0;
  if (pwd.length >= 8) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  if (s <= 1) return { label: 'Weak',   cls: 'weak'   };
  if (s === 2) return { label: 'Fair',  cls: 'fair'   };
  return               { label: 'Strong', cls: 'strong' };
}

function generateRandomKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const chunk = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `FA-${chunk()}-${chunk()}-${chunk()}`;
}

function SignupForm({ onLoginSuccess }) {
  const navigate = useNavigate();
  const { instance } = useMsal();

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Biometric & Security Choice States
  const [biometricType, setBiometricType] = useState('password'); // 'password', 'fingerprint', 'face', 'hybrid'
  const [faceHash, setFaceHash] = useState('');
  const [fingerprintCred, setFingerprintCred] = useState(null);
  const [recoveryKey, setRecoveryKey] = useState('');

  // Modals
  const [showFaceModal, setShowFaceModal] = useState(false);
  const [showFingerprintModal, setShowFingerprintModal] = useState(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);

  const strength = getStrength(password);
  const requirements = [
    { label: '8+ chars', met: password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
    { label: 'Special', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const nextStep = () => {
    setError('');
    if (step === 1) {
      if (!fullName.trim()) { setError('Please enter your full name'); return; }
      if (!email.trim() || !email.includes('@')) { setError('Enter a valid email address'); return; }
    }

    if (step === 2) {
      if (biometricType === 'password' || biometricType === 'hybrid') {
        if (!password || password.length < 8) {
          setError('Password must be at least 8 characters long');
          return;
        }
      }

      if (biometricType === 'fingerprint' && !fingerprintCred) {
        setError('Please click the button to scan and register your Fingerprint Touch ID');
        return;
      }

      if (biometricType === 'face' && !faceHash) {
        setError('Please click the button to scan and capture your AI Face ID');
        return;
      }

      if (biometricType === 'hybrid') {
        if (!faceHash && !fingerprintCred) {
          setError('Please complete at least one Biometric Enrolment (Face ID or Fingerprint) for Hybrid mode');
          return;
        }
      }

      // Generate recovery key if biometrics used or hybrid selected
      if (!recoveryKey) {
        setRecoveryKey(generateRandomKey());
      }

      if (biometricType !== 'password') {
        setShowRecoveryModal(true);
        return;
      }
    }

    setStep(s => s + 1);
  };

  const prevStep = () => setStep(s => s - 1);

  const handleRecoveryProceed = () => {
    setShowRecoveryModal(false);
    setStep(3);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        fullName,
        email,
        password: password || undefined,
        role,
        biometricType,
        faceHash: faceHash || undefined,
        recoveryKey: recoveryKey || generateRandomKey()
      };

      const res = await authAPI.signup(payload);
      navigate('/login', {
        state: {
          successMessage: `Account created with ${biometricType.toUpperCase()} security! 🎉`
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating account.');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        const res = await authAPI.google({ access_token: tokenResponse.access_token });
        onLoginSuccess(res.data);
      } catch { setError('Google sign-in failed. Please try again.'); setLoading(false); }
    },
    onError: () => setError('Google sign-in failed. Please try again.'),
  });

  const handleMicrosoftLogin = async () => {
    setLoading(true);
    try {
      const lr = await instance.loginPopup({ scopes: ['user.read'] });
      const res = await authAPI.microsoft({ access_token: lr.accessToken });
      onLoginSuccess(res.data);
    } catch { setError('Microsoft sign-in failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleGithubLogin = () => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const redirectUri = encodeURIComponent(`${window.location.origin}/auth/github/callback`);
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`;
  };

  return (
    <div className="auth-page-wrapper">
      <AuthBackground />

      {/* Biometric Modals */}
      <BiometricFaceModal
        isOpen={showFaceModal}
        onClose={() => setShowFaceModal(false)}
        onCapture={(hash) => {
          setFaceHash(hash);
          setError('');
        }}
      />

      <FingerprintModal
        isOpen={showFingerprintModal}
        onClose={() => setShowFingerprintModal(false)}
        onRegister={(cred) => {
          setFingerprintCred(cred);
          setError('');
        }}
      />

      <RecoveryKeyModal
        isOpen={showRecoveryModal}
        recoveryKey={recoveryKey}
        onProceed={handleRecoveryProceed}
      />

      <SpotlightCard>
        {/* Brand */}
        <div className="auth-brand-badge">
          <div className="auth-brand-logo">
            <img src={digitalImage} alt="Logo" style={{ width: 22, height: 22, borderRadius: 6 }} />
          </div>
          <span className="auth-brand-name">FullStack<span> Academy</span></span>
        </div>

        {/* Header */}
        <div className="auth-header" style={{ marginBottom: '1.5rem' }}>
          <div className="auth-icon-wrap blue" style={{ marginBottom: '1.2rem' }}>
            <Zap size={24} />
          </div>
          <h1 className="auth-title">Join Us</h1>
          <p className="auth-subtitle">Step {step} of 3: {['Identity', 'Biometric Security', 'Persona'][step - 1]}</p>
        </div>

        {/* Progress Bar */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem', justifyContent: 'center' }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{
              height: 4, width: 40, borderRadius: 2,
              background: s <= step ? 'linear-gradient(90deg, #0695fa, #7c3aed)' : 'rgba(255,255,255,0.05)',
              transition: 'all 0.4s ease'
            }} />
          ))}
        </div>

        {error && (
          <div className="auth-alert error" style={{ marginBottom: '1.25rem' }}>
            <AlertCircle size={15} /><span>{error}</span>
          </div>
        )}

        <div className="auth-form-steps">
          {/* STEP 1: IDENTITY */}
          {step === 1 && (
            <div className="auth-step-content" style={{ animation: 'auth-fade-in 0.4s ease' }}>
              <div className="auth-field-group">
                <label className="auth-label"><User size={11} /> Your Name</label>
                <div className="auth-input-icon-wrap">
                  <User size={15} className="auth-input-icon" />
                  <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                    placeholder="Hassan Abdikadir" className="auth-input" />
                </div>
              </div>
              <div className="auth-field-group" style={{ marginTop: '1rem' }}>
                <label className="auth-label"><Mail size={11} /> Email Address</label>
                <div className="auth-input-icon-wrap">
                  <Mail size={15} className="auth-input-icon" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="hassan@fullstack.ac" className="auth-input" />
                </div>
              </div>
              <button onClick={nextStep} className="auth-primary-btn" style={{ marginTop: '2rem' }}>
                Continue to Security
              </button>
            </div>
          )}

          {/* STEP 2: BIOMETRIC SECURITY & PASSWORD */}
          {step === 2 && (
            <div className="auth-step-content" style={{ animation: 'auth-fade-in 0.3s ease' }}>
              <label className="auth-label" style={{ marginBottom: '0.8rem' }}>Choose Security Method</label>

              {/* Security Mode Selector Tabs */}
              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '1.25rem'
              }}>
                <button
                  type="button"
                  onClick={() => setBiometricType('password')}
                  style={{
                    padding: '0.6rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700,
                    background: biometricType === 'password' ? 'rgba(6, 149, 250, 0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${biometricType === 'password' ? '#0695fa' : 'rgba(255,255,255,0.08)'}`,
                    color: biometricType === 'password' ? '#60a5fa' : '#94a3b8', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s'
                  }}
                >
                  <Lock size={13} /> Password
                </button>

                <button
                  type="button"
                  onClick={() => setBiometricType('fingerprint')}
                  style={{
                    padding: '0.6rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700,
                    background: biometricType === 'fingerprint' ? 'rgba(124, 58, 237, 0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${biometricType === 'fingerprint' ? '#7c3aed' : 'rgba(255,255,255,0.08)'}`,
                    color: biometricType === 'fingerprint' ? '#a78bfa' : '#94a3b8', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s'
                  }}
                >
                  <Fingerprint size={13} /> Touch ID
                </button>

                <button
                  type="button"
                  onClick={() => setBiometricType('face')}
                  style={{
                    padding: '0.6rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700,
                    background: biometricType === 'face' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${biometricType === 'face' ? '#34d399' : 'rgba(255,255,255,0.08)'}`,
                    color: biometricType === 'face' ? '#34d399' : '#94a3b8', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s'
                  }}
                >
                  <Camera size={13} /> AI Face ID
                </button>

                <button
                  type="button"
                  onClick={() => setBiometricType('hybrid')}
                  style={{
                    padding: '0.6rem 0.5rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700,
                    background: biometricType === 'hybrid' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${biometricType === 'hybrid' ? '#f59e0b' : 'rgba(255,255,255,0.08)'}`,
                    color: biometricType === 'hybrid' ? '#fbbf24' : '#94a3b8', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s'
                  }}
                >
                  <ShieldCheck size={13} /> Hybrid 2FA
                </button>
              </div>

              {/* Password Input for 'password' or 'hybrid' */}
              {(biometricType === 'password' || biometricType === 'hybrid') && (
                <div className="auth-field-group">
                  <label className="auth-label"><Lock size={11} /> Create Password</label>
                  <div className="auth-input-icon-wrap">
                    <Lock size={15} className="auth-input-icon" />
                    <input type={showPassword ? 'text' : 'password'} value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••" className="auth-input" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="auth-password-toggle">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {password && (
                    <div style={{ marginTop: '0.8rem' }}>
                      <div className="auth-strength-bar"><div className={`auth-strength-fill ${strength.cls}`} /></div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '0.8rem' }}>
                        {requirements.map((r, i) => (
                          <div key={i} style={{
                            fontSize: '0.65rem', padding: '4px 8px', borderRadius: '4px',
                            background: r.met ? 'rgba(52,211,153,0.1)' : 'rgba(255,255,255,0.03)',
                            color: r.met ? '#34d399' : '#4a5568', border: r.met ? '1px solid rgba(52,211,153,0.2)' : '1px solid transparent'
                          }}>
                            {r.met ? '✓' : '○'} {r.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Fingerprint Action Widget */}
              {(biometricType === 'fingerprint' || biometricType === 'hybrid') && (
                <div style={{
                  background: 'rgba(124, 58, 237, 0.06)', border: '1px solid rgba(124, 58, 237, 0.2)',
                  borderRadius: '12px', padding: '1rem', marginTop: '0.8rem', display: 'flex',
                  alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Fingerprint size={22} style={{ color: fingerprintCred ? '#34d399' : '#a78bfa' }} />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f8fafc' }}>
                        {fingerprintCred ? 'Touch ID Enrolled ✓' : 'Fingerprint Passkey'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                        {fingerprintCred ? 'Device hardware passkey bound' : 'Register hardware biometric credential'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFingerprintModal(true)}
                    style={{
                      background: fingerprintCred ? 'rgba(52, 211, 153, 0.15)' : 'linear-gradient(135deg, #7c3aed, #ec4899)',
                      border: fingerprintCred ? '1px solid rgba(52, 211, 153, 0.3)' : 'none',
                      color: fingerprintCred ? '#34d399' : '#fff', padding: '0.5rem 0.85rem',
                      borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer'
                    }}
                  >
                    {fingerprintCred ? 'Re-enroll' : 'Scan Fingerprint'}
                  </button>
                </div>
              )}

              {/* AI Face Recognition Action Widget */}
              {(biometricType === 'face' || biometricType === 'hybrid') && (
                <div style={{
                  background: 'rgba(52, 211, 153, 0.06)', border: '1px solid rgba(52, 211, 153, 0.2)',
                  borderRadius: '12px', padding: '1rem', marginTop: '0.8rem', display: 'flex',
                  alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Camera size={22} style={{ color: faceHash ? '#34d399' : '#34d399' }} />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f8fafc' }}>
                        {faceHash ? 'Face ID Captured ✓' : 'AI Facial Recognition'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                        {faceHash ? `Hash: ${faceHash.slice(0, 16)}...` : 'Scan facial geometry with camera'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFaceModal(true)}
                    style={{
                      background: faceHash ? 'rgba(52, 211, 153, 0.15)' : 'linear-gradient(135deg, #0695fa, #34d399)',
                      border: faceHash ? '1px solid rgba(52, 211, 153, 0.3)' : 'none',
                      color: faceHash ? '#34d399' : '#fff', padding: '0.5rem 0.85rem',
                      borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer'
                    }}
                  >
                    {faceHash ? 'Rescan Face' : 'Scan Face'}
                  </button>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginTop: '2rem' }}>
                <button onClick={prevStep} className="auth-secondary-btn">Back</button>
                <button onClick={nextStep} className="auth-primary-btn">
                  Secure Account & Backup
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PERSONA */}
          {step === 3 && (
            <div className="auth-step-content" style={{ animation: 'auth-fade-in 0.3s ease' }}>
              <label className="auth-label" style={{ marginBottom: '1rem' }}>Choose your path</label>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <div onClick={() => setRole('student')} style={{
                  padding: '1rem', borderRadius: '12px', cursor: 'pointer',
                  background: role === 'student' ? 'rgba(6,149,250,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${role === 'student' ? 'rgba(6,149,250,0.3)' : 'rgba(255,255,255,0.05)'}`,
                  transition: 'all 0.2s'
                }}>
                  <div style={{ fontWeight: 800, color: role === 'student' ? '#0695fa' : '#f3f3f4' }}>I am a Student</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Personalized learning, certificates, and community.</div>
                </div>
                <div onClick={() => setRole('instructor')} style={{
                  padding: '1rem', borderRadius: '12px', cursor: 'pointer',
                  background: role === 'instructor' ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${role === 'instructor' ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.05)'}`,
                  transition: 'all 0.2s'
                }}>
                  <div style={{ fontWeight: 800, color: role === 'instructor' ? '#7c3aed' : '#f3f3f4' }}>I am an Instructor</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Share knowledge, manage students, and earn revenue.</div>
                </div>
              </div>

              {/* Security Summary Badge */}
              <div style={{
                marginTop: '1.25rem', padding: '0.75rem 1rem', borderRadius: '10px',
                background: 'rgba(6, 149, 250, 0.05)', border: '1px solid rgba(6, 149, 250, 0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem'
              }}>
                <span style={{ color: '#94a3b8' }}>Security Mode:</span>
                <span style={{ color: '#60a5fa', fontWeight: 800, textTransform: 'uppercase' }}>
                  🛡️ {biometricType}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginTop: '1.5rem' }}>
                <button onClick={prevStep} className="auth-secondary-btn" disabled={loading}>Back</button>
                <button onClick={handleSubmit} className="auth-primary-btn" disabled={loading}>
                  {loading ? 'Processing...' : 'Complete Signup'}
                </button>
              </div>
            </div>
          )}
        </div>

        {step === 1 && (
          <>
            <div className="auth-divider"><span className="auth-divider-text">Quick Start</span></div>
            <div className="auth-social-grid">
              <button onClick={() => handleGoogleLogin()} className="auth-social-btn google">Google</button>
              <button onClick={handleGithubLogin} className="auth-social-btn github">GitHub</button>
            </div>
          </>
        )}

        <div className="auth-footer" style={{ marginTop: '2rem' }}>
          Already signed up? <Link to="/login" className="auth-link">Login here</Link>
        </div>

        {/* Copyright Notice */}
        <div style={{
          marginTop: '1.25rem', paddingTop: '1rem',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          textAlign: 'center', fontSize: '0.65rem',
          color: 'rgba(255,255,255,0.2)', lineHeight: 1.7,
          letterSpacing: '0.3px'
        }}>
          <span>© {new Date().getFullYear()} <strong style={{ color: 'rgba(167,139,250,0.6)' }}>FullStack Academy</strong>. All rights reserved.</span>
          <br />
          <span>Designed &amp; Developed by <strong style={{ color: 'rgba(96,165,250,0.6)' }}>Hassan Abdikadir</strong> · Hargeisa, Somaliland</span>
        </div>
      </SpotlightCard>
    </div>
  );
}

export default SignupForm;
