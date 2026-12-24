import React, { useState, useRef } from 'react';
import { Mail, ArrowLeft, Info, AlertCircle, Send, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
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
    ref.current.style.setProperty('--mx', `${((e.clientX - r.left)  / r.width)  * 100}%`);
    ref.current.style.setProperty('--my', `${((e.clientY - r.top)   / r.height) * 100}%`);
  };
  return (
    <div ref={ref} className="auth-card" onMouseMove={onMove}>
      <div className="auth-card-corner-bl" /><div className="auth-card-spotlight" />
      {children}
    </div>
  );
}

function ForgotPassword() {
  const [email,   setEmail]   = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim())    { setError('Please enter your email address'); return; }
    if (!email.includes('@')) { setError('Please enter a valid email address'); return; }
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      navigate('/verify-code', { state: { email } });
    } catch (err) {
      setError(err.response?.data?.message || 'Error sending reset code. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page-wrapper">
      <AuthBackground />
      <SpotlightCard>
        <div className="auth-brand-badge">
          <div className="auth-brand-logo">
            <img src={digitalImage} alt="Logo" style={{ width: 22, height: 22, borderRadius: 6 }} />
          </div>
          <span className="auth-brand-name">Fullstack<span> Academy</span></span>
        </div>

        <Link to="/login" className="auth-back-btn" id="back-to-login">
          <ArrowLeft size={14} /> Back to Login
        </Link>

        <div className="auth-header" style={{ marginBottom: '1.1rem' }}>
          <div className="auth-icon-wrap blue">
            <Mail size={24} strokeWidth={1.8} />
          </div>
          <h1 className="auth-title">Forgot Password?</h1>
          <p className="auth-subtitle">Enter your email to receive a 4-digit reset code</p>
        </div>

        <div className="auth-steps">
          <div className="auth-step-dot active" />
          <div className="auth-step-dot" />
          <div className="auth-step-dot" />
        </div>

        {error && (
          <div className="auth-alert error" style={{ marginBottom: '0.85rem' }}>
            <AlertCircle size={15} /><span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field-group">
            <label htmlFor="forgot-email" className="auth-label"><Mail size={11} /> Email Address</label>
            <div className="auth-input-icon-wrap">
              <Mail size={15} className="auth-input-icon" />
              <input id="forgot-email" type="email" value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                placeholder="hassan@fullstack.ac" className="auth-input"
                autoComplete="email" disabled={loading} />
            </div>
          </div>
          <button type="submit" disabled={loading}
            className={`auth-primary-btn${loading ? ' loading' : ''}`} id="send-reset-btn"
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            {loading ? <><div className="auth-spinner" /> Sending Code...</> : <><Send size={15} /> Send Reset Code</>}
          </button>
        </form>

        <div className="auth-info-box">
          <Info size={15} />
          <p style={{ margin:0 }}>
            If your email is registered, you'll receive a 4-digit code within a few minutes. Check your spam folder if you don't see it.
          </p>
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

export default ForgotPassword;
