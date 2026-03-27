import axios from 'axios';
const BASE_URL = 'http://localhost:3000/api';
export const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });
export const get = (path: string) => api.get(path);
export const post = (path: string, data: any) => api.post(path, data);
