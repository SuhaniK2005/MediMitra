import { api } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

  selectRole: async (role: string) => {
    const response = await api.post('/auth/select-role', { role });
    return response.data;
  },

  switchRole: async (role: string) => {
    const response = await api.post('/auth/switch-role', { role });
    return response.data;
  },

  logout: async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
  },

  getToken: async () => {
    return await AsyncStorage.getItem('userToken');
  },

  getUser: async () => {
    const data = await AsyncStorage.getItem('userData');
    return data ? JSON.parse(data) : null;
  }
};
