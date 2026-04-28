/**
 * Authentication utilities for NMS integration
 * Handles Laravel session-based authentication and user permissions
 */

// Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://10.10.8.22:6000';
const NMS_LOGIN_URL = import.meta.env.VITE_NMS_LOGIN_URL || 'https://10.10.8.22/login';

// Auth state management
let authState = {
  isAuthenticated: false,
  user: null,
  permissions: null,
  isLoading: true,
  error: null
};

// Event listeners for auth state changes
const authListeners = [];

/**
 * Subscribe to auth state changes
 */
export const subscribeToAuth = (callback) => {
  authListeners.push(callback);
  return () => {
    const index = authListeners.indexOf(callback);
    if (index > -1) {
      authListeners.splice(index, 1);
    }
  };
};

/**
 * Notify all listeners of auth state change
 */
const notifyAuthListeners = () => {
  authListeners.forEach(callback => callback(authState));
};

/**
 * Update auth state
 */
const updateAuthState = (updates) => {
  authState = { ...authState, ...updates };
  notifyAuthListeners();
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => authState.isAuthenticated;

/**
 * Get current user info
 */
export const getCurrentUser = () => authState.user;

/**
 * Get user permissions
 */
export const getUserPermissions = () => authState.permissions;

/**
 * Check if user can access a specific IP
 */
export const canAccessIP = (ip) => {
  if (!authState.isAuthenticated) return false;
  if (authState.permissions?.is_admin) return true;
  return authState.permissions?.allowed_ips?.includes(ip);
};

/**
 * Initialize authentication on app load
 */
export const initializeAuth = async () => {
  updateAuthState({ isLoading: true, error: null });
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      credentials: 'include', // Important for cookies
    });
    
    if (response.status === 401) {
      updateAuthState({ 
        isAuthenticated: false, 
        user: null, 
        permissions: null,
        isLoading: false,
        error: 'Please login to NMS to access monitoring dashboard'
      });
      return false;
    }
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const userData = await response.json();
    
    if (userData.error) {
      updateAuthState({ 
        isAuthenticated: false, 
        user: null, 
        permissions: null,
        isLoading: false,
        error: userData.error
      });
      return false;
    }
    
    updateAuthState({
      isAuthenticated: true,
      user: userData,
      permissions: {
        allowed_ips: userData.allowed_ips === 'all' ? null : userData.allowed_ips,
        is_admin: userData.is_admin,
        allowed_ips_count: userData.allowed_ips_count
      },
      isLoading: false,
      error: null
    });
    
    return true;
    
  } catch (error) {
    console.error('Auth initialization failed:', error);
    updateAuthState({ 
      isAuthenticated: false, 
      user: null, 
      permissions: null,
      isLoading: false,
      error: 'Failed to connect to authentication service'
    });
    return false;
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
  
  // Debug: Log the redirect URL
  console.log('NMS Login URL:', `${NMS_LOGIN_URL}?redirect=${redirectUrl}`);
  console.log('Redirect URL:', redirectUrl);
  console.log('Full URL:', `${NMS_LOGIN_URL}?redirect=${redirectUrl}`);
  
  window.location.href = `${NMS_LOGIN_URL}?redirect=${redirectUrl}`;
};

/**
 * Handle authentication errors
 */
export const handleAuthError = (error, customRedirectUrl = null) => {
  if (error?.status === 401) {
    updateAuthState({ 
      isAuthenticated: false, 
      error: 'Session expired. Please login again.'
    });
    
    const redirectUrl = customRedirectUrl || sessionStorage.getItem('redirect_after_login') || '/';
    sessionStorage.removeItem('redirect_after_login');
    redirectToNMSLogin();
    return true;
  }
  
  if (error?.status === 403) {
    updateAuthState({ 
      error: 'You do not have permission to access this resource.'
    });
    return true;
  }
  
  return false;
};

/**
 * Authenticated fetch wrapper
 * Automatically handles authentication errors
 */
export const authenticatedFetch = async (url, options = {}) => {
  const defaultOptions = {
    credentials: 'include', // Important for cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  };
  
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, { ...defaultOptions, ...options });
    
    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      handleAuthError({ status: response.status });
      throw new Error(`Authentication failed: ${response.status}`);
    }
    
    return response;
  } catch (error) {
    console.error('Authenticated fetch failed:', error);
    throw error;
  }
};

// Export for direct use
export default {
  initializeAuth,
  isAuthenticated,
  getCurrentUser,
  getUserPermissions,
  canAccessIP,
  redirectToNMSLogin,
  handleAuthError,
  authenticatedFetch,
  subscribeToAuth
};
