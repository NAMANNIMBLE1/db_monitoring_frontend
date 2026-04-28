import React, { useState, useEffect } from 'react';
import { initializeAuth, getCurrentUser } from '../utils/auth.js';

/**
 * Authentication Debug Page
 * Helps diagnose authentication issues
 */
const AuthDebug = () => {
  const [debugInfo, setDebugInfo] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const collectDebugInfo = async () => {
      const info = {
        hostname: window.location.hostname,
        origin: window.location.origin,
        cookies: document.cookie,
        localStorage: {},
        sessionStorage: {},
        authState: null,
        apiTest: null
      };

      // Collect localStorage data
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        info.localStorage[key] = localStorage.getItem(key);
      }

      // Collect sessionStorage data
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        info.sessionStorage[key] = sessionStorage.getItem(key);
      }

      // Test API authentication
      try {
        const response = await fetch('http://localhost:9000/api/v1/auth/me', {
          credentials: 'include',
        });
        info.apiTest = {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        };
        
        if (response.ok) {
          info.authState = await response.json();
        }
      } catch (error) {
        info.apiTest = {
          error: error.message,
          stack: error.stack
        };
      }

      setDebugInfo(info);
      setLoading(false);
    };

    collectDebugInfo();
  }, []);

  const testManualAuth = async () => {
    try {
      const success = await initializeAuth();
      alert(`Auth test result: ${success ? 'SUCCESS' : 'FAILED'}`);
      window.location.reload();
    } catch (error) {
      alert(`Auth test error: ${error.message}`);
    }
  };

  if (loading) {
    return <div className="loading">Collecting debug information...</div>;
  }

  return (
    <div className="auth-debug-container">
      <h1>🔍 Authentication Debug</h1>
      
      <div className="debug-section">
        <h2>Environment Info</h2>
        <pre>{JSON.stringify({
          hostname: debugInfo.hostname,
          origin: debugInfo.origin
        }, null, 2)}</pre>
      </div>

      <div className="debug-section">
        <h2>Cookies</h2>
        <pre>{debugInfo.cookies || 'No cookies found'}</pre>
      </div>

      <div className="debug-section">
        <h2>Session Storage</h2>
        <pre>{JSON.stringify(debugInfo.sessionStorage, null, 2)}</pre>
      </div>

      <div className="debug-section">
        <h2>API Test Results</h2>
        <pre>{JSON.stringify(debugInfo.apiTest, null, 2)}</pre>
      </div>

      {debugInfo.authState && (
        <div className="debug-section">
          <h2>Authentication State</h2>
          <pre>{JSON.stringify(debugInfo.authState, null, 2)}</pre>
        </div>
      )}

      <div className="debug-actions">
        <button onClick={testManualAuth} className="test-button">
          🧪 Test Authentication Manually
        </button>
        <button onClick={() => window.location.href = '/'} className="home-button">
          🏠 Back to Home
        </button>
      </div>

      <div className="debug-help">
        <h3>💡 Troubleshooting Tips</h3>
        <ul>
          <li><strong>No cookies found?</strong> You need to login to NMS first</li>
          <li><strong>Cross-domain cookies?</strong> NMS cookies won't work on localhost</li>
          <li><strong>API Error?</strong> Check if backend is running on localhost:9000</li>
          <li><strong>Session expired?</strong> Try logging into NMS again</li>
        </ul>
      </div>
    </div>
  );
};

export default AuthDebug;
