import { axiosClient } from '@/lib/axios';
import type { User } from '@/types/auth.types';

export const userService = {
  async getMe(): Promise<User> {
    const response = await axiosClient.get<User>('/users/me');
    return response.data;
  },
};