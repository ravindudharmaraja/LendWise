import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Load user profile
  const loadUser = useCallback(async () => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getProfile();
      if (response.success) {
        setUser(response.user);
        // Store user in localStorage for persistence
        localStorage.setItem('user', JSON.stringify(response.user));
      } else {
        throw new Error('Failed to load user profile');
      }
    } catch (err) {
      console.error('Error loading user:', err);
      // Token might be invalid, clear it
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      setError(err.message || 'Session expired');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
      // Check for stored user
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          localStorage.removeItem('user');
        }
      }
    }
  }, [token, loadUser]);

  // Login function
  const login = async (email, password) => {
    setError(null);
    try {
      const response = await authService.login(email, password);
      
      if (response.success) {
        const { token, user } = response;
        
        // Store token and user
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        setToken(token);
        setUser(user);
        
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.error || 'Login failed' 
        };
      }
    } catch (err) {
      console.error('Login error:', err);
      const errorMsg = err.error || err.message || 'Login failed. Please try again.';
      setError(errorMsg);
      return { 
        success: false, 
        error: errorMsg 
      };
    }
  };

  // Register function
 const register = async (userData) => {
  setError(null);
  try {
    const response = await authService.register(userData);
    
    if (response.success) {
      const { token, user } = response;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setToken(token);
      setUser(user);
      return { success: true };
    } else {
      return { 
        success: false, 
        error: response.error || 'Registration failed',
        details: response.details
      };
    }
  } catch (err) {
    console.error('Registration error:', err);
    
    // Handle different error types
    let errorMsg = 'Registration failed. Please try again.';
    let details = null;
    
    if (err.response) {
      const data = err.response.data;
      errorMsg = data.error || data.message || errorMsg;
      details = data.details || null;
      
      // Handle specific status codes
      if (err.response.status === 400) {
        errorMsg = data.error || 'Invalid input. Please check your details.';
      } else if (err.response.status === 409) {
        errorMsg = 'Email already registered. Please login instead.';
      }
    } else if (err.request) {
      errorMsg = 'No response from server. Please check your connection.';
    }
    
    setError(errorMsg);
    return { 
      success: false, 
      error: errorMsg,
      details: details
    };
  }
};

  // Logout function
  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      setError(null);
    }
  };

  // Update profile
  const updateProfile = async (data) => {
    try {
      const response = await authService.updateProfile(data);
      if (response.success) {
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        return { success: true };
      }
      return { success: false, error: response.error };
    } catch (err) {
      console.error('Update profile error:', err);
      return { success: false, error: err.message };
    }
  };

  // Change password
  const changePassword = async (data) => {
    try {
      const response = await authService.changePassword(data);
      if (response.success) {
        return { success: true };
      }
      return { success: false, error: response.error };
    } catch (err) {
      console.error('Change password error:', err);
      return { success: false, error: err.message };
    }
  };

  const value = {
    user,
    loading,
    error,
    token,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    loadUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};