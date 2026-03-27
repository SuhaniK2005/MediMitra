export type Role = 'shopkeeper' | 'patient' | 'guardian';
export interface User {
  id: string;
  name: string;
  phone: string;
  role: Role;
}
export interface Patient {
  id: string;
  name: string;
  relation?: string;
  dosesToday: number;
  totalDoses: number;
}
