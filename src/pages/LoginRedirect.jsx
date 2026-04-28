import React, { useEffect } from 'react';
import { initializeAuth } from '../utils/auth.js';

/**
 * Login Redirect Page
 * This page serves as a simple entry point after NMS login
 * It checks authentication and redirects to the main dashboard
 */
const LoginRedirect = () => {
  useEffect(() => {
    const handleLoginRedirect = async () => {
      try {
        // Check if user is now authenticated after NMS login
        const isAuthenticated = await initializeAuth();
        
        if (isAuthenticated) {
          // User is authenticated, redirect to main dashboard
          const storedRedirect = sessionStorage.getItem('redirect_after_login');
          sessionStorage.removeItem('redirect_after_login');
          
          // Redirect to stored page or default dashboard
          window.location.href = storedRedirect || '/';
        } else {
          // Still not authenticated, show message
          console.log('User still not authenticated after NMS login');
        }
      } catch (error) {
        console.error('Error during login redirect:', error);
      }
    };

    // Add a small delay to ensure NMS session is established
    const timer = setTimeout(handleLoginRedirect, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="login-redirect-container">
      <div className="redirect-spinner"></div>
      <h2>Completing Login...</h2>
      <p>Verifying your NMS session and redirecting to dashboard...</p>
      
      <div className="manual-redirect">
        <p>If you're not redirected automatically, click here:</p>
        <button onClick={() => window.location.href = '/'}>
          Go to Dashboard
        </button>
        <p>Or try manual authentication check:</p>
        <button onClick={() => {
          console.log('Manual auth check triggered');
          // Test API connection
          fetch('/api/v1/auth/me', {
            credentials: 'include'
          }).then(response => {
            if (response.ok) {
              window.location.href = '/';
            } else {
              alert('Still not authenticated. Please try logging into NMS again.');
            }
          }).catch(error => {
            console.error('Auth check failed:', error);
            alert('Network error. Please check if backend is running.');
          });
        }}>
          Check Authentication
        </button>
      </div>
    </div>
  );
};

export default LoginRedirect;
