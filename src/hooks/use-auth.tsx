import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { APP_CONFIG } from '@/config';
import { ApiError, authApi, LoginRequest, SignupRequest } from '@/lib/api';
import { storage } from '@/lib/storage';
import axios from 'axios';

const TOKEN_KEY = APP_CONFIG.storageKeys.authToken;
const LOGGED_IN_KEY = APP_CONFIG.storageKeys.isLoggedIn;
const ONBOARDING_KEY = APP_CONFIG.storageKeys.onboardingComplete;

interface User {
  userId: number;
  name: string;
  email: string;
}

interface AuthContextValue {
  isLoggedIn: boolean | null;
  user: User | null;
  login: (data: LoginRequest) => Promise<void>;
  signup: (data: SignupRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provider that holds the single source of truth for auth state.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [user, setUser] = useState<User | null>(null);

  // Check for existing token on mount
  useEffect(() => {
    (async () => {
      const token = await storage.getString(TOKEN_KEY);
      if (token) {
        // Token exists — user is logged in
        setIsLoggedIn(true);
        // Try to get cached user info
        const userJson = await storage.getString('veganvibe_user');
        if (userJson) {
          try {
            setUser(JSON.parse(userJson));
          } catch {
            // Invalid JSON, ignore
          }
        }
      } else {
        setIsLoggedIn(false);
      }
    })();
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    try {
      const response = await authApi.login(data);
      // Store token and user
      await storage.set(TOKEN_KEY, response.token);
      await storage.setBoolean(LOGGED_IN_KEY, true);
      await storage.setBoolean(ONBOARDING_KEY, true);
      await storage.set('veganvibe_user', JSON.stringify(response.user));
      setUser(response.user);
      setIsLoggedIn(true);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data) {
        const apiError = error.response.data as ApiError;
        throw new Error(apiError.message || 'Login failed');
      }
      throw new Error('Network error. Please try again.');
    }
  }, []);

  const signup = useCallback(async (data: SignupRequest) => {
    try {
      await authApi.signup(data);
      // After signup, auto-login
      await login({ email: data.email, password: data.password });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data) {
        const apiError = error.response.data as ApiError;
        // Build error message from field errors or main message
        if (apiError.errors) {
          const fieldErrors = Object.values(apiError.errors).join('\n');
          throw new Error(fieldErrors);
        }
        throw new Error(apiError.message || 'Signup failed');
      }
      throw new Error('Network error. Please try again.');
    }
  }, [login]);

  const logout = useCallback(async () => {
    await storage.delete(TOKEN_KEY);
    await storage.delete(LOGGED_IN_KEY);
    await storage.delete('veganvibe_user');
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  return (
    <AuthContext value={{ isLoggedIn, user, login, signup, logout }}>
      {children}
    </AuthContext>
  );
}

/**
 * Hook to access shared authentication state.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
