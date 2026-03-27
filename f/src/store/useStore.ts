import { create } from 'zustand';
interface AppState {
  role: 'shopkeeper' | 'patient' | 'guardian' | null;
  setRole: (role: AppState['role']) => void;
  userPhone: string;
  setUserPhone: (phone: string) => void;
}
export const useStore = create<AppState>((set) => ({
  role: null,
  setRole: (role) => set({ role }),
  userPhone: '',
  setUserPhone: (userPhone) => set({ userPhone }),
}));
