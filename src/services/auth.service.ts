import { axiosClient } from '@/lib/axios';
import type { SignupRequest, LoginRequest, AuthResponse, User, ChangePasswordRequest, UpdateProfileRequest } from '@/types/auth.types';

export const authService = {
  async signup(data: SignupRequest): Promise<AuthResponse> {
    const { confirmPassword, fullName, ...rest } = data;
    const payload = { full_name: fullName, ...rest };
    const response = await axiosClient.post<AuthResponse>('/auth/signup', payload);
    return response.data;
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await axiosClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  async logout(): Promise<void> {
    await axiosClient.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const response = await axiosClient.get<User>('/auth/me');
    return response.data;
  },

  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await axiosClient.post('/auth/change-password', data);
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await axiosClient.patch<User>('/users/me', data);
    return response.data;
  },
};