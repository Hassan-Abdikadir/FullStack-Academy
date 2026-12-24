import React, { useState, useEffect, useRef } from 'react';
import { Lock, CheckCircle2, AlertCircle, Zap, Mail, EyeOff, Eye, Fingerprint, Camera, Key, ShieldAlert } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authAPI, webAuthnAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import './Auth.css';
import { useGoogleLogin } from '@react-oauth/google';
import { useMsal } from '@azure/msal-react';
import digitalImage from '../../assets/digital-image.png';

import BiometricFaceModal from './BiometricFaceModal';
import FingerprintModal from './FingerprintModal';

const PARTICLE_COUNT = 20;
function AuthBackground() {
  const particles = React.useMemo(() =>
    Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i,
      left: `${(i / PARTICLE_COUNT) * 100 + Math.random() * 5}%`,
      dur: `${8 + (i % 5) * 2.3}s`,
      delay: `${-(i * 0.6)}s`,
      drift: `${((i % 3) - 1) * 60}px`,
      size: i % 3 === 0 ? 3 : 2,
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

/* Spotlight follow on mouse */
function SpotlightCard({ children, className = '' }) {
  const ref = useRef(null);
  const handleMouseMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    ref.current.style.setProperty('--mx', `${x}%`);
    ref.current.style.setProperty('--my', `${y}%`);
  };
  return (
    <div ref={ref} className={`auth-card ${className}`} onMouseMove={handleMouseMove}>
      <div className="auth-card-corner-bl" />
      <div className="auth-card-spotlight" />
      {children}
    </div>
  );
}

function LoginForm({ onLoginSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { instance } = useMsal();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryKey, setRecoveryKey] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState('password'); // 'password', 'magic', 'mfa', 'recovery'
  const [otp, setOtp] = useState('');
  const [mfaEmail, setMfaEmail] = useState('');

  // Biometric Modals State
  const [showFaceModal, setShowFaceModal] = useState(false);
  const [showFingerprintModal, setShowFingerprintModal] = useState(false);

  useEffect(() => {
    if (success) { const t = setTimeout(() => setSuccess(''), 4000); return () => clearTimeout(t); }
  }, [success]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (authMode === 'mfa') {
      handleMFAVerify();
      return;
    }

    if (authMode === 'magic') {
      handleMagicLinkRequest();
      return;
    }

    if (authMode === 'recovery') {
      handleRecoveryLogin();
      return;
    }

    if (!email.trim()) { setError('Please enter your email address'); return; }
    if (!email.includes('@')) { setError('Please enter a valid email address'); return; }
    if (!password) { setError('Please enter your password'); return; }

    setLoading(true);
    try {
      const response = await authAPI.login({ email, password });
      onLoginSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect email or password');
    } finally { setLoading(false); }
  };

  const handleMagicLinkRequest = async () => {
    if (!email.trim()) { setError('Please enter your email address'); return; }
    setLoading(true);
    try {
      const res = await authAPI.requestMagicLink({ email });
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send magic link');
    } finally { setLoading(false); }
  };

  const handleMFAVerify = async () => {
    if (!otp || otp.length < 4) {
      setError('Please enter the verification code');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.verifyMFA({ email: mfaEmail, code: otp });
      onLoginSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code');
    } finally { setLoading(false); }
  };

  const handleRecoveryLogin = async () => {
    if (!email.trim()) { setError('Please enter your email address'); return; }
    if (!recoveryKey.trim()) { setError('Please enter your Master Recovery Key'); return; }

    setLoading(true);
    try {
      const response = await authAPI.recoveryLogin({ email, recoveryKey });
      onLoginSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Master Recovery Key');
    } finally { setLoading(false); }
  };

  const handleFaceLoginCapture = async (capturedFaceHash) => {
    if (!email.trim()) {
      setError('Please enter your email address above before scanning Face ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authAPI.faceLogin({ email, faceHash: capturedFaceHash });
      onLoginSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Biometric Face Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFingerprintRegisterCallback = async (cred) => {
    if (!email.trim()) {
      setError('Please enter your email address to log in with Fingerprint');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Try SimpleWebAuthn
      const optionsRes = await webAuthnAPI.getLoginOptions(email);
      const options = optionsRes.data;

      const { startAuthentication } = await import('@simplewebauthn/browser');
      const asseResp = await startAuthentication({ optionsJSON: options });

      const verifyRes = await webAuthnAPI.verifyLogin({ email, body: asseResp });

      if (verifyRes.data?.success) {
        onLoginSuccess(verifyRes.data);
      } else {
        throw new Error('Biometric verification failed');
      }
    } catch (err) {
      console.warn('WebAuthn login fallback:', err);
      // Fallback verification if registered
      try {
        const response = await authAPI.login({ email, password: cred.hash || 'biometric-token' });
        onLoginSuccess(response.data);
      } catch (fallbackErr) {
        setError(err.response?.data?.message || 'Biometric Touch ID authentication failed.');
      }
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

      <BiometricFaceModal
        isOpen={showFaceModal}
        onClose={() => setShowFaceModal(false)}
        onCapture={handleFaceLoginCapture}
      />

      <FingerprintModal
        isOpen={showFingerprintModal}
        onClose={() => setShowFingerprintModal(false)}
        onRegister={handleFingerprintRegisterCallback}
      />

      <SpotlightCard>
        {/* Brand */}
        <div className="auth-brand-badge">
          <div className="auth-brand-logo">
            <img src={digitalImage} alt="Logo" style={{ width: 22, height: 22, borderRadius: 6 }} />
          </div>
          <span className="auth-brand-name">Fullstack<span> Academy</span></span>
        </div>

        {/* Header */}
        <div className="auth-header" style={{ marginBottom: '1.25rem' }}>
          <div className="auth-icon-wrap blue" style={{ marginBottom: '0.75rem' }}>
            <Lock size={24} strokeWidth={1.8} />
          </div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in with Password or Biometric Passkey</p>
        </div>

        {/* Alerts */}
        {success && (
          <div className="auth-alert success" style={{ marginBottom: '1rem' }}>
            <CheckCircle2 size={15} /><span>{success}</span>
          </div>
        )}
        {error && (
          <div className="auth-alert error" style={{ marginBottom: '1rem' }}>
            <AlertCircle size={15} /><span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <AnimatePresence mode="wait">
            {authMode === 'recovery' ? (
              <motion.div
                key="recovery"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="auth-field-group">
                  <label className="auth-label"><Mail size={11} /> Email Address</label>
                  <div className="auth-input-icon-wrap">
                    <Mail size={15} className="auth-input-icon" />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      placeholder="hassan@fullstack.ac" className="auth-input" />
                  </div>
                </div>

                <div className="auth-field-group" style={{ marginTop: '1rem' }}>
                  <label className="auth-label"><Key size={11} /> Master Recovery Key</label>
                  <div className="auth-input-icon-wrap">
                    <Key size={15} className="auth-input-icon" style={{ color: '#fbbf24' }} />
                    <input type="text" value={recoveryKey} onChange={e => setRecoveryKey(e.target.value)}
                      placeholder="FA-XXXX-XXXX-XXXX" className="auth-input"
                      style={{ fontFamily: 'monospace', letterSpacing: '1px', textTransform: 'uppercase' }} />
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className={`auth-primary-btn${loading ? ' loading' : ''}`}
                  style={{ marginTop: '1.5rem' }}>
                  {loading ? <><div className="auth-spinner" /> Verifying Key...</> : 'Authenticate with Recovery Key'}
                </button>

                <button type="button" onClick={() => setAuthMode('password')} className="auth-link"
                  style={{ width: '100%', textAlign: 'center', marginTop: '1rem', border: 'none', background: 'none', cursor: 'pointer' }}>
                  Back to Password Login
                </button>
              </motion.div>
            ) : authMode === 'magic' ? (
              <motion.div
                key="magic"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="auth-magic-flow"
              >
                <div className="auth-alert info" style={{ marginBottom: '1.5rem' }}>
                  <CheckCircle2 size={15} />
                  <span>Passwordless Login. Enter your email to receive a magic link.</span>
                </div>

                <div className="auth-field-group">
                  <label htmlFor="magic-email" className="auth-label">
                    <Mail size={11} /> Email Address
                  </label>
                  <div className="auth-input-icon-wrap">
                    <Mail size={15} className="auth-input-icon" />
                    <input
                      id="magic-email" type="email" value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(''); }}
                      placeholder="hassan@fullstack.ac"
                      className="auth-input" autoComplete="email" disabled={loading}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className={`auth-primary-btn${loading ? ' loading' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: '1.5rem' }}>
                  {loading ? <><div className="auth-spinner" /> Sending...</> : 'Send Magic Link'}
                </button>

                <button type="button" onClick={() => { setAuthMode('password'); setError(''); }}
                  className="auth-link" style={{ width: '100%', textAlign: 'center', marginTop: '1rem', border: 'none', background: 'none', fontSize: '0.85rem', cursor: 'pointer' }}>
                  Sign in with password instead
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="password"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="auth-field-group" style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <label htmlFor="login-email" className="auth-label">
                      <Mail size={11} /> Email Address
                    </label>
                    <button type="button" onClick={() => setAuthMode('magic')}
                      className="auth-link" style={{ border: 'none', background: 'none', fontSize: '0.65rem', cursor: 'pointer', textTransform: 'uppercase' }}>
                      Magic Link?
                    </button>
                  </div>
                  <div className="auth-input-icon-wrap">
                    <Mail size={15} className="auth-input-icon" />
                    <input
                      id="login-email" type="email" value={email}
                      onChange={(e) => { setEmail(e.target.value); setError(''); }}
                      placeholder="hassan@fullstack.ac"
                      className="auth-input" autoComplete="email" disabled={loading}
                    />
                  </div>
                </div>

                <div className="auth-field-group" style={{ marginBottom: '1.25rem' }}>
                  <label htmlFor="login-password" className="auth-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                    <Lock size={11} /> Password
                  </label>
                  <div className="auth-input-wrapper auth-input-icon-wrap">
                    <Lock size={15} className="auth-input-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      placeholder="Enter your password"
                      className="auth-input"
                      style={{ paddingLeft: '2.6rem', paddingRight: '2.6rem' }}
                      autoComplete="current-password" disabled={loading}
                    />
                    <button type="button" onClick={() => setShowPassword(s => !s)}
                      className="auth-password-toggle" tabIndex={-1}
                      aria-label={showPassword ? 'Hide' : 'Show'}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="auth-options" style={{ marginBottom: '1.25rem' }}>
                  <label className="auth-checkbox-group">
                    <input type="checkbox" className="auth-checkbox-hidden" id="remember-me"
                      checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                    <span className="auth-checkbox-custom" />
                    <span className="auth-options-label">Remember me</span>
                  </label>
                  <Link to="/forgot-password" id="forgot-password-link" className="auth-link">
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" disabled={loading}
                  className={`auth-primary-btn${loading ? ' loading' : ''}`}
                  id="login-submit-btn"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: '1rem' }}>
                  {loading ? <><div className="auth-spinner" /> Signing in...</> : 'Sign In'}
                </button>

                {/* Biometric Quick Login Action Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}>
                  <button type="button" disabled={loading} onClick={() => {
                    if (!email.trim()) { setError('Enter your email above first'); return; }
                    setShowFingerprintModal(true);
                  }}
                    className="auth-secondary-btn"
                    style={{
                      background: 'rgba(124, 58, 237, 0.08)', border: '1px solid rgba(124, 58, 237, 0.2)',
                      color: '#a78bfa', padding: '0.75rem 0.5rem', borderRadius: '10px', fontWeight: 800,
                      cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                    }}
                  >
                    <Fingerprint size={16} /> Touch ID
                  </button>

                  <button type="button" disabled={loading} onClick={() => {
                    if (!email.trim()) { setError('Enter your email above first'); return; }
                    setShowFaceModal(true);
                  }}
                    className="auth-secondary-btn"
                    style={{
                      background: 'rgba(52, 211, 153, 0.08)', border: '1px solid rgba(52, 211, 153, 0.2)',
                      color: '#34d399', padding: '0.75rem 0.5rem', borderRadius: '10px', fontWeight: 800,
                      cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                    }}
                  >
                    <Camera size={16} /> Face ID Scan
                  </button>
                </div>

                <button type="button" onClick={() => setAuthMode('recovery')} className="auth-recovery-key-btn">
                  <span className="auth-recovery-key-icon">🗝️</span>
                  <span className="auth-recovery-key-text">Emergency Recovery Key</span>
                  <span className="auth-recovery-key-arrow">→</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Divider */}
        <div className="auth-divider">
          <span className="auth-divider-text">Or continue with</span>
        </div>

        {/* Social */}
        <div className="auth-social-grid">
          <button type="button" onClick={() => handleGoogleLogin()}
            className="auth-social-btn google" disabled={loading} id="google-login-btn">
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Google
          </button>
          <button type="button" onClick={handleMicrosoftLogin}
            className="auth-social-btn microsoft" disabled={loading} id="microsoft-login-btn">
            <svg width="16" height="16" viewBox="0 0 24 24">
              <rect x="1" y="1" width="10" height="10" fill="#F25022" />
              <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
              <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
              <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
            </svg>
            Microsoft
          </button>
          <button type="button" onClick={handleGithubLogin}
            className="auth-social-btn github" disabled={loading} id="github-login-btn"
            style={{ gridColumn: '1 / -1' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            GitHub
          </button>
        </div>

        <div className="auth-footer">
          Don't have an account?
          <Link to="/signup" className="auth-link" id="signup-link"> Create one</Link>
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

export default LoginForm;
