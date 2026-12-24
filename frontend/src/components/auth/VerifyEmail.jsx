import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { CheckCircle2, XCircle, ArrowRight, RefreshCcw, Zap } from 'lucide-react';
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

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate  = useNavigate();
  const [status,  setStatus]  = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await authAPI.verifyEmail(token);
        setStatus('success');
        setMessage(res.data.message || 'Your email has been verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. The link may have expired.');
      }
    };
    if (token) verify();
  }, [token]);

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

        {/* Verifying */}
        {status === 'verifying' && (
          <div style={{ textAlign:'center', padding:'1rem 0' }}>
            <div className="auth-spinner-xl" />
            <h2 className="auth-title" style={{ marginBottom:'0.4rem' }}>Verifying Email</h2>
            <p className="auth-subtitle">Please wait while we secure your account...</p>
          </div>
        )}

        {/* Success */}
        {status === 'success' && (
          <div style={{ textAlign:'center' }}>
            <div className="auth-success-icon" style={{ marginTop:'0.25rem' }}>
              <CheckCircle2 size={32} strokeWidth={1.8} />
            </div>
            <div className="auth-header" style={{ marginBottom:'1.5rem' }}>
              <h2 className="auth-title">Email Verified!</h2>
              <p className="auth-subtitle" style={{ lineHeight:1.7 }}>{message}</p>
            </div>
            <button type="button" id="go-to-login-verified" onClick={() => navigate('/login')}
              className="auth-primary-btn"
              style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              Go to Login <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div style={{ textAlign:'center' }}>
            <div className="auth-error-icon" style={{ marginTop:'0.25rem' }}>
              <XCircle size={32} strokeWidth={1.8} />
            </div>
            <div className="auth-header" style={{ marginBottom:'1.35rem' }}>
              <h2 className="auth-title">Verification Failed</h2>
              <p className="auth-subtitle" style={{ lineHeight:1.7 }}>{message}</p>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
              <Link to="/signup" id="back-to-signup-link" className="auth-primary-btn"
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, textDecoration:'none' }}>
                <RefreshCcw size={15} /> Try Signing Up Again
              </Link>
              <button type="button" className="auth-secondary-btn"
                onClick={() => navigate('/login')} id="back-to-login">
                Back to Login
              </button>
            </div>
          </div>
        )}
      </SpotlightCard>
    </div>
  );
};

export default VerifyEmail;
