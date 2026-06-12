/**
 * Auth API endpoints
 */

import { apiClient } from './client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    userId: number;
    name: string;
    email: string;
    roleId: number;
  };
}

export interface SignupRequest {
  name: string;
  dob: string;
  location: string;
  email: string;
  phone: string;
  password: string;
}

export interface SignupResponse {
  message: string;
  userId: number;
}

export interface ApiError {
  message: string;
  status: string;
  statusCode: number;
  errors?: Record<string, string>;
}

export const authApi = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  async signup(data: SignupRequest): Promise<SignupResponse> {
    const response = await apiClient.post<SignupResponse>('/auth/signup', data);
    return response.data;
  },
};
