import { api } from './api';

export const authService = {
  sendEmailOTP: async (email: string) => {
    const response = await api.post('/auth/send-email-otp', { email });
    return response.data;
  },

  verifyEmailOTP: async (email: string, otp: string) => {
    const response = await api.post('/auth/verify-email-otp', { email, otp });
    return response.data;
  },

  signup: async (userData: any) => {
    const response = await api.post('/auth/signup', userData);
    return response.data;
  },

  login: async (credentials: any) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  resetPassword: async (data: any) => {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },
};
