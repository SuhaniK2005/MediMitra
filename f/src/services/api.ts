import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/config';

// On web (browser), use localhost. On mobile device, use the network IP.
const BASE_URL = Platform.OS === 'web' 
  ? 'http://localhost:5001/api'
  : API_BASE_URL;

export const api = axios.create({ 
  baseURL: BASE_URL, 
  timeout: 30000,
  headers: {
    "ngrok-skip-browser-warning": "true",
    "Content-Type": "application/json",
  }
});



api.interceptors.request.use(async (request) => {
  try {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      request.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    console.error('Error fetching token for interceptor', err);
  }
  
  console.log(`[API Request] ${request.method?.toUpperCase()} ${request.url}`);
  console.log(`[API BaseURL] ${request.baseURL}`);
  return request;
});



api.interceptors.response.use(
  response => {
    console.log(`[API Response] ${response.status} from ${response.config.url}`);
    return response;
  },
  error => {
    console.error(`[API Error] ${error.message} from ${error.config?.url}`);
    return Promise.reject(error);
  }
);

export const get = (path: string) => api.get(path);
export const post = (path: string, data: any) => api.post(path, data);

