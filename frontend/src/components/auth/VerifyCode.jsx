import React, { useState, useRef, useEffect } from 'react';
import { Mail, ArrowLeft, AlertCircle, CheckCircle2, RotateCcw, Zap } from 'lucide-react';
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
            '--drift': p.drift, width: p.size, height: p.size, bottom: 0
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
      <div className="auth-card-corner-bl" /><div className="auth-card-spotlight" />
      {children}
    </div>
  );
}

const RESEND_SEC = 60;

function VerifyCode() {
  const navigate = useNavigate();
  const location = useLocation();
  const email    = location.state?.email || '';

  const [code,      setCode]      = useState(['', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg,  setErrorMsg]  = useState('');
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [timer,     setTimer]     = useState(RESEND_SEC);
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => { inputRefs[0].current?.focus(); }, []);
  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const v = value.slice(-1);
    const nc = [...code]; nc[index] = v; setCode(nc); setErrorMsg('');
    if (v && index < 3) inputRefs[index + 1].current?.focus();
  };
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) inputRefs[index - 1].current?.focus();
    if (e.key === 'ArrowLeft'  && index > 0) inputRefs[index - 1].current?.focus();
    if (e.key === 'ArrowRight' && index < 3) inputRefs[index + 1].current?.focus();
  };
  const handlePaste = (e) => {
    e.preventDefault();
    const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!p) return;
    const nc = [...code]; p.split('').forEach((c, i) => { if (i < 4) nc[i] = c; });
    setCode(nc);
    inputRefs[Math.min(p.length - 1, 3)].current?.focus();
  };

  const handleVerify = async () => {
    const full = code.join('');
    if (full.length < 4) { setErrorMsg('Please enter the complete 4-digit code.'); return; }
    setVerifying(true); setErrorMsg('');
    try {
      await authAPI.verifyOTP({ email, code: full });
      navigate('/reset-password', { state: { email, code: full } });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid code. Please try again.');
      setCode(['', '', '', '']); inputRefs[0].current?.focus();
    } finally { setVerifying(false); }
  };

  const handleResend = async () => {
    if (!email) { navigate('/forgot-password'); return; }
    setResending(true); setResendMsg('');
    try {
      await authAPI.forgotPassword({ email });
      setResendMsg('New code sent! Check your inbox.');
      setTimer(RESEND_SEC); setCode(['', '', '', '']); inputRefs[0].current?.focus();
    } catch (err) {
      setResendMsg(err.response?.data?.message || 'Failed to resend. Try again.');
    } finally { setResending(false); }
  };

  const isComplete = code.every(d => d !== '');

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

        <button type="button" className="auth-back-btn" onClick={() => navigate('/forgot-password')} id="back-to-forgot">
          <ArrowLeft size={14} /> Change Email
        </button>

        <div className="auth-header" style={{ marginBottom: '0.6rem' }}>
          <div className="auth-icon-wrap blue">
            <Mail size={24} strokeWidth={1.8} />
          </div>
          <h1 className="auth-title">Enter the Code</h1>
          <p className="auth-subtitle">4-digit code sent to</p>
          {email && (
            <div style={{ display:'flex', justifyContent:'center', marginTop:'0.5rem' }}>
              <span className="auth-email-chip">{email}</span>
            </div>
          )}
        </div>

        <div className="auth-steps">
          <div className="auth-step-dot done" />
          <div className="auth-step-dot active" />
          <div className="auth-step-dot" />
        </div>

        {errorMsg && (
          <div className="auth-alert error" style={{ marginBottom:'0.65rem' }}>
            <AlertCircle size={15} /><span>{errorMsg}</span>
          </div>
        )}
        {resendMsg && (
          <div className={`auth-alert ${resendMsg.includes('sent') ? 'success' : 'error'}`} style={{ marginBottom:'0.65rem' }}>
            {resendMsg.includes('sent') ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>{resendMsg}</span>
          </div>
        )}

        {/* OTP inputs */}
        <div className="auth-otp-grid" onPaste={handlePaste}>
          {code.map((digit, i) => (
            <input key={i} ref={inputRefs[i]} id={`otp-${i + 1}`}
              type="text" inputMode="numeric" maxLength={1} value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={`auth-otp-input${digit ? ' filled' : ''}`}
              placeholder="·" autoComplete="one-time-code" />
          ))}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
          <button type="button" onClick={handleVerify}
            disabled={verifying || !isComplete}
            className={`auth-primary-btn${verifying ? ' loading' : ''}`} id="verify-code-btn"
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            {verifying ? <><div className="auth-spinner" /> Verifying...</> : 'Verify Code'}
          </button>
          <button type="button" onClick={() => navigate('/login')}
            className="auth-secondary-btn" id="back-login-btn">
            Back to Login
          </button>
        </div>

        <div className="auth-resend-row" style={{ marginTop:'1rem' }}>
          Didn't receive it?{' '}
          {timer > 0
            ? <span style={{ color:'#2d3748', marginLeft:4 }}>Resend in <strong style={{ color:'#0695fa' }}>{timer}s</strong></span>
            : <button type="button" className="auth-resend-btn" onClick={handleResend} disabled={resending} id="resend-code-btn">
                {resending ? 'Sending...' : 'Resend Code'}
              </button>
          }
        </div>
      </SpotlightCard>
    </div>
  );
}

export default VerifyCode;
