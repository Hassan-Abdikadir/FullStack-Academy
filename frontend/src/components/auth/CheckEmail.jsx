import React, { useState, useRef } from 'react';
import { CheckCircle2, AlertCircle, Mail, RotateCcw, LogIn, ArrowLeft, Zap } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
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

function CheckEmail() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const email      = location.state?.email || '';
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  const handleResend = async () => {
    if (!email) { navigate('/forgot-password'); return; }
    setResending(true); setResendMsg('');
    try {
      await authAPI.forgotPassword({ email });
      setResendMsg('Reset link resent! Check your inbox.');
    } catch (err) {
      setResendMsg(err.response?.data?.message || 'Failed to resend. Please try again.');
    } finally { setResending(false); }
  };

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

        {/* Success icon */}
        <div className="auth-success-icon" style={{ marginTop: '0.25rem', marginBottom: '1.1rem' }}>
          <Mail size={30} strokeWidth={1.8} />
        </div>

        <div className="auth-header" style={{ marginBottom: '0.85rem' }}>
          <h1 className="auth-title">Check Your Email</h1>
          <p className="auth-subtitle">We've sent a password reset link to</p>
        </div>

        {email && (
          <div style={{ display:'flex', justifyContent:'center', marginBottom:'1rem' }}>
            <span className="auth-email-chip">{email}</span>
          </div>
        )}

        <p style={{
          fontSize:'0.79rem', color:'#4a5568', lineHeight:1.7,
          marginBottom:'1.35rem', textAlign:'center', padding:'0 0.25rem',
        }}>
          Click the link in the email to reset your password.<br />
          The link expires in <strong style={{ color:'#0695fa' }}>10 minutes</strong>.
        </p>

        {resendMsg && (
          <div className={`auth-alert ${resendMsg.includes('resent') ? 'success' : 'error'}`}
            style={{ marginBottom:'1rem' }}>
            {resendMsg.includes('resent') ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>{resendMsg}</span>
          </div>
        )}

        {/* Actions */}
        <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
          <button type="button" onClick={() => navigate('/login')} className="auth-primary-btn"
            id="back-to-login-btn"
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            <LogIn size={15} /> Back to Login
          </button>
          <button type="button" onClick={() => navigate('/forgot-password')} className="auth-secondary-btn"
            id="try-different-email-btn">
            <ArrowLeft size={14} /> Try Different Email
          </button>
        </div>

        {/* Resend */}
        <div className="auth-resend-row" style={{ marginTop:'1.1rem' }}>
          Didn't receive it?{' '}
          <button type="button" className="auth-resend-btn" onClick={handleResend}
            disabled={resending} id="resend-email-btn">
            {resending
              ? <><RotateCcw size={11} style={{ display:'inline', marginRight:3 }} />Sending...</>
              : 'Resend Link'}
          </button>
        </div>
      </SpotlightCard>
    </div>
  );
}

export default CheckEmail;
