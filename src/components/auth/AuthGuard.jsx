import React, { useState, useEffect } from 'react';
import { initializeAuth, isAuthenticated, redirectToNMSLogin } from '../../utils/auth.js';

/**
 * Authentication Guard Component
 * Protects routes and handles authentication state
 */
const AuthGuard = ({ children }) => {
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const success = await initializeAuth();
        if (!success) {
          // User is not authenticated, show login prompt
          setAuthChecked(true);
        } else {
          setAuthChecked(true);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setAuthError('Failed to verify authentication');
        setAuthChecked(true);
      }
    };

    checkAuth();
  }, []);

  if (!authChecked) {
    return (
      <div className="auth-loading">
        <div className="loading-spinner"></div>
        <p>Verifying authentication...</p>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="auth-error-container">
        <div className="error-icon">⚠️</div>
        <h3>Authentication Error</h3>
        <p>{authError}</p>
        <button onClick={() => window.location.reload()} className="retry-button">
          Try Again
        </button>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return (
      <div className="auth-required-container">
        <div className="auth-icon">🔐</div>
        <h3>Authentication Required</h3>
        <p>Please login to NMS to access the monitoring dashboard</p>
        <div className="auth-info">
          <p><strong>Why?</strong> This system uses your NMS login for secure access.</p>
          <p><strong>What happens?</strong> You'll be redirected to NMS login and back here.</p>
        </div>
        <button onClick={redirectToNMSLogin} className="login-button">
          Login to NMS
        </button>
      </div>
    );
  }

  return children;
};

export default AuthGuard;
