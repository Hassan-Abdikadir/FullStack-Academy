import React, { useRef } from 'react';
import { AlertTriangle, RefreshCcw, LogIn, Clock, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
      {/* Red-tinted orb for danger feel */}
      <div className="auth-orb auth-orb-1" style={{ background: 'radial-gradient(circle, rgba(239,68,68,0.2), transparent 70%)' }} />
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
    <div ref={ref} className="auth-card" onMouseMove={onMove}
      style={{ borderColor: 'rgba(239,68,68,0.15)' }}>
      <div className="auth-card-corner-bl"
        style={{ borderColor: 'rgba(239,68,68,0.3)' }} />
      <div className="auth-card-spotlight" />
      {children}
    </div>
  );
}

function LinkExpired() {
  const navigate = useNavigate();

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

        {/* Error icon */}
        <div className="auth-error-icon" style={{ marginTop:'0.25rem', marginBottom:'1.1rem' }}>
          <AlertTriangle size={32} strokeWidth={1.8} />
        </div>

        <div className="auth-header" style={{ marginBottom:'1.35rem' }}>
          <h1 className="auth-title">Link Expired</h1>
          <p className="auth-subtitle" style={{ lineHeight:1.7 }}>
            This reset link has expired or is invalid.<br />
            Links are only valid for{' '}
            <strong style={{ color:'#f87171' }}>15 minutes</strong>.
          </p>
        </div>

        {/* Actions */}
        <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem', marginBottom:'0.85rem' }}>
          <button type="button" id="request-new-link-btn" onClick={() => navigate('/forgot-password')}
            className="auth-primary-btn"
            style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            <RefreshCcw size={15} /> Request New Link
          </button>
          <button type="button" id="back-to-login-btn" onClick={() => navigate('/login')}
            className="auth-secondary-btn">
            <LogIn size={14} /> Back to Login
          </button>
        </div>

        {/* Tip */}
        <div className="auth-tip-box">
          <div style={{ display:'flex', alignItems:'flex-start', gap:'0.6rem' }}>
            <Clock size={14} style={{ color:'#f97316', flexShrink:0, marginTop:2 }} />
            <p style={{ margin:0, fontSize:'0.775rem', lineHeight:1.6, textAlign:'left' }}>
              <span className="auth-tip-title">Tip: </span>
              <span style={{ color:'#4a5568' }}>
                After requesting a new link, use it immediately. Clear browser cache or use a different browser if the issue persists.
              </span>
            </p>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}

export default LinkExpired;
