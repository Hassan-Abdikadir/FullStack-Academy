import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { Zap, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import './Auth.css';

function MagicCallback({ onLoginSuccess }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState('Verifying your magic link...');

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');
      const email = searchParams.get('email');

      if (!token || !email) {
        setStatus('error');
        setMessage('Invalid magic link. Missing required parameters.');
        return;
      }

      try {
        const response = await authAPI.verifyMagicLink({ token, email });
        setStatus('success');
        setMessage('Verifying... Authenticated!');
        
        // Wait 1.5s for the cinematic success state to be visible
        setTimeout(() => {
          onLoginSuccess(response.data);
        }, 1500);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. The link may have expired.');
      }
    };

    verifyToken();
  }, [searchParams, onLoginSuccess]);

  return (
    <div className="auth-page-wrapper">
      <div className="auth-bg-mesh" aria-hidden="true">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-grid-lines" />
      </div>

      <div className="auth-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
        <div className="auth-card-spotlight" />
        
        <div className={`auth-icon-wrap ${status === 'error' ? 'red' : status === 'success' ? 'green' : 'blue'}`} 
             style={{ width: 80, height: 80, marginBottom: '2rem' }}>
          {status === 'verifying' ? (
            <Loader2 size={32} className="animate-spin" />
          ) : status === 'success' ? (
            <CheckCircle2 size={32} />
          ) : (
            <AlertCircle size={32} />
          )}
        </div>

        <h1 className="auth-title" style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
          {status === 'verifying' ? 'Magic Link' : status === 'success' ? 'Authorized' : 'Link Invalid'}
        </h1>
        <p className="auth-subtitle" style={{ fontSize: '1rem', color: '#94a3b8' }}>
          {message}
        </p>

        {status === 'error' && (
          <button 
            onClick={() => navigate('/login')}
            className="auth-primary-btn"
            style={{ marginTop: '2rem' }}
          >
            Go Back to Login
          </button>
        )}

        {status === 'success' && (
          <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'center', gap: '8px' }}>
            <div className="auth-spinner" style={{ width: 14, height: 14 }} />
            <span style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px' }}>
              Redirecting to Dashboard
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default MagicCallback;
