/**
 * Production Authentication Utilities
 * For server deployment - no localhost logic
 */

import { NMS_LOGIN_URL } from './config.js';

/**
 * Initialize authentication state
 */
export const initializeAuth = async () => {
  try {
    const response = await fetch(`${NMS_LOGIN_URL}/api/v1/auth/me`, {
      credentials: 'include', // Important for cookies
    });
    
    if (response.ok) {
      const userData = await response.json();
      return {
        isAuthenticated: true,
        user: userData,
        error: null
      };
    } else {
      return {
        isAuthenticated: false,
        user: null,
        error: 'Not authenticated'
      };
    }
  } catch (error) {
    return {
      isAuthenticated: false,
      user: null,
      error: error.message
    };
  }
};

/**
 * Get current user information
 */
export const getCurrentUser = async () => {
  try {
    const response = await fetch(`${NMS_LOGIN_URL}/api/v1/auth/me`, {
      credentials: 'include',
    });
    
    if (response.ok) {
      return await response.json();
    } else {
      throw new Error('Not authenticated');
    }
  } catch (error) {
    throw new Error('Failed to get user information');
  }
};

/**
 * Redirect to NMS login
 */
export const redirectToNMSLogin = () => {
  // Store current page for redirect back after login
  const currentUrl = window.location.origin + window.location.pathname;
  sessionStorage.setItem('redirect_after_login', currentUrl);
  
  // Redirect to NMS login with instructions to return to our login-redirect page
  const monitoringUrl = window.location.origin + '/login-redirect';
  const redirectUrl = encodeURIComponent(monitoringUrl);
  window.location.href = `${NMS_LOGIN_URL}?redirect=${redirectUrl}`;
};

/**
 * Handle authentication errors
 */
export const handleAuthError = (error, customRedirectUrl = null) => {
  if (error?.status === 401) {
    redirectToNMSLogin(customRedirectUrl);
  } else {
    console.error('Authentication error:', error);
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  // In production, we rely on server-side session validation
  // This is just a client-side check
  return sessionStorage.getItem('auth_state') !== null;
};

/**
 * Update authentication state
 */
export const updateAuthState = (authState) => {
  if (authState.isAuthenticated) {
    sessionStorage.setItem('auth_state', JSON.stringify(authState));
  } else {
    sessionStorage.removeItem('auth_state');
  }
};
