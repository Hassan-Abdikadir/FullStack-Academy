import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../../services/api';
import './Auth.css';

function GithubCallback({ onLoginSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleCallback = async () => {
      const searchParams = new URLSearchParams(location.search);
      const code = searchParams.get('code');

      if (!code) {
        setError('No code provided by GitHub');
        setTimeout(() => navigate('/login'), 3000);
        return;
      }

      try {
        const res = await authAPI.github({ code });
        onLoginSuccess(res.data);
      } catch (err) {
        console.error('GitHub authentication failed:', err);
        setError(err.response?.data?.message || 'GitHub authentication failed. Please try again.');
        setTimeout(() => navigate('/login'), 3000);
      }
    };

    handleCallback();
  }, [location, navigate, onLoginSuccess]);

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" style={{ textAlign: 'center', padding: '40px' }}>
        <div className="auth-header">
          <div className="auth-icon-wrap" style={{ margin: '0 auto 20px', background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          </div>
          <h1 className="auth-title">{error ? 'Authentication Failed' : 'GitHub Authentication'}</h1>
          <p className="auth-subtitle">{error ? error : 'Completing your secure sign-in...'}</p>
        </div>
        {!error && (
          <div className="auth-loading-wrap" style={{ marginTop: '20px' }}>
            <div className="auth-spinner" style={{ margin: '0 auto' }} />
          </div>
        )}
        {error && (
          <p style={{ marginTop: '20px', color: '#94a3b8', fontSize: '0.9rem' }}>Redirecting to login...</p>
        )}
      </div>
    </div>
  );
}

export default GithubCallback;
