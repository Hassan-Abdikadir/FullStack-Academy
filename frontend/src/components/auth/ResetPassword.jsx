import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, CheckCircle2, AlertCircle, ShieldCheck, Zap } from 'lucide-react';
import { authAPI } from '../../services/api';
import './Auth.css';
import digitalImage from '../../assets/digital-image.png';

const PARTICLE_COUNT = 20;
function AuthBackground() {
  const particles = React.useMemo(() =>
    Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i, left: `${(i / PARTICLE_COUNT) * 100}%`,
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
  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    ref.current.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty('--my', `${((e.clientY - r.top)  / r.height) * 100}%`);
  };
  return (
    <div ref={ref} className="auth-card" onMouseMove={onMove}>
      <div className="auth-card-corner-bl" />
      <div className="auth-card-spotlight" />
      {children}
    </div>
  );
}

function getStrength(pwd) {
  if (!pwd) return { label: '', cls: '' };
  let s = 0;
  if (pwd.length >= 8)          s++;
  if (/[A-Z]/.test(pwd))        s++;
  if (/[0-9]/.test(pwd))        s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  if (s <= 1) return { label: 'Weak',   cls: 'weak'   };
  if (s === 2) return { label: 'Fair',  cls: 'fair'   };
  return               { label: 'Strong', cls: 'strong' };
}

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const code  = location.state?.code;

  const [newPassword,     setNewPassword]     = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew,         setShowNew]         = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [verifying,       setVerifying]       = useState(true);
  const [error,           setError]           = useState('');
  const [success,         setSuccess]         = useState(false);

  useEffect(() => {
    if (!email || !code) navigate('/forgot-password');
    else setVerifying(false);
  }, [email, code, navigate]);

  const strength = getStrength(newPassword);
  const requirements = [
    { label: 'At least 8 characters',  met: newPassword.length >= 8 },
    { label: 'One uppercase letter',   met: /[A-Z]/.test(newPassword) },
    { label: 'One number',             met: /[0-9]/.test(newPassword) },
    { label: 'One special character',  met: /[^A-Za-z0-9]/.test(newPassword) },
    { label: 'Passwords match',        met: !!newPassword && newPassword === confirmPassword },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 8)          { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword({ email, code, newPassword });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally { setLoading(false); }
  };

  /* ── Loading state ── */
  if (verifying) {
    return (
      <div className="auth-page-wrapper">
        <AuthBackground />
        <div className="auth-card" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
          <div className="auth-spinner-xl" />
          <p className="auth-subtitle">Verifying your session...</p>
        </div>
      </div>
    );
  }

  /* ── Success state ── */
  if (success) {
    return (
      <div className="auth-page-wrapper">
        <AuthBackground />
        <SpotlightCard>
          <div className="auth-brand-badge">
            <div className="auth-brand-logo">
              <img src={digitalImage} alt="Logo" style={{ width: 22, height: 22, borderRadius: 6 }} />
            </div>
            <span className="auth-brand-name">FullStack<span> Academy</span></span>
          </div>
          <div className="auth-success-icon" style={{ marginTop: '0.25rem' }}>
            <CheckCircle2 size={32} strokeWidth={1.8} />
          </div>
          <div className="auth-header" style={{ marginBottom: '1.5rem' }}>
            <h1 className="auth-title">Password Reset!</h1>
            <p className="auth-subtitle" style={{ lineHeight: 1.7 }}>
              Your password has been updated successfully.<br />
              You can now sign in with your new credentials.
            </p>
          </div>
          <button type="button" id="go-to-login-btn" onClick={() => navigate('/login')}
            className="auth-primary-btn"
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            <CheckCircle2 size={16} /> Continue to Login
          </button>
        </SpotlightCard>
      </div>
    );
  }

  return (
    <div className="auth-page-wrapper">
      <AuthBackground />
      <SpotlightCard>
        {/* Brand */}
        <div className="auth-brand-badge">
          <div className="auth-brand-logo">
            <img src={digitalImage} alt="Logo" style={{ width: 22, height: 22, borderRadius: 6 }} />
          </div>
          <span className="auth-brand-name">FullStack<span> Academy</span></span>
        </div>

        {/* Header */}
        <div className="auth-header" style={{ marginBottom: '1rem' }}>
          <div className="auth-icon-wrap purple">
            <ShieldCheck size={24} strokeWidth={1.8} />
          </div>
          <h1 className="auth-title">Reset Password</h1>
          <p className="auth-subtitle">Create a new strong password</p>
        </div>

        {/* Steps */}
        <div className="auth-steps">
          <div className="auth-step-dot done" />
          <div className="auth-step-dot done" />
          <div className="auth-step-dot active" />
        </div>

        {error && (
          <div className="auth-alert error" style={{ marginBottom: '0.85rem' }}>
            <AlertCircle size={15} /><span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {/* New Password */}
          <div className="auth-field-group">
            <label htmlFor="new-password" className="auth-label"><Lock size={11} /> New Password</label>
            <div className="auth-input-wrapper auth-input-icon-wrap">
              <Lock size={15} className="auth-input-icon" />
              <input id="new-password" type={showNew ? 'text' : 'password'} value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setError(''); }}
                placeholder="Enter new password" className="auth-input"
                style={{ paddingLeft: '2.6rem', paddingRight: '2.6rem' }}
                autoComplete="new-password" disabled={loading} />
              <button type="button" className="auth-password-toggle"
                onClick={() => setShowNew(s => !s)} tabIndex={-1}>
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {newPassword && (
              <div>
                <div className="auth-strength-bar">
                  <div className={`auth-strength-fill ${strength.cls}`} />
                </div>
                <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'0.2rem' }}>
                  <span style={{
                    fontSize:'0.67rem', fontWeight:700,
                    color: strength.cls==='strong'?'#34d399':strength.cls==='fair'?'#eab308':'#f87171',
                  }}>
                    {strength.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="auth-field-group">
            <label htmlFor="confirm-password" className="auth-label"><Lock size={11} /> Confirm Password</label>
            <div className="auth-input-wrapper auth-input-icon-wrap">
              <Lock size={15} className="auth-input-icon" />
              <input id="confirm-password" type={showConfirm ? 'text' : 'password'} value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                placeholder="Confirm new password" className="auth-input"
                style={{
                  paddingLeft: '2.6rem', paddingRight: '2.6rem',
                  borderColor: confirmPassword && confirmPassword !== newPassword
                    ? 'rgba(239,68,68,0.4)' : undefined,
                  boxShadow: confirmPassword && confirmPassword === newPassword && newPassword
                    ? '0 0 0 3px rgba(16,185,129,0.1)' : undefined,
                }}
                autoComplete="new-password" disabled={loading} />
              <button type="button" className="auth-password-toggle"
                onClick={() => setShowConfirm(s => !s)} tabIndex={-1}>
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className={`auth-primary-btn${loading ? ' loading' : ''}`} id="reset-password-btn"
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            {loading ? <><div className="auth-spinner" /> Resetting...</> : 'Reset Password'}
          </button>
        </form>

        {/* Live requirements */}
        <div className="auth-requirements-box">
          <span className="auth-requirements-title">Password Requirements</span>
          <ul className="auth-requirements-list">
            {requirements.map((r, i) => (
              <li key={i} className={`auth-req-item${r.met ? ' met' : ''}`}>
                <span className="auth-req-dot" />{r.label}
              </li>
            ))}
          </ul>
        </div>
      </SpotlightCard>
    </div>
  );
};

export default ResetPassword;
