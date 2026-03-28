// guardian-feature/constants/mockData.ts

export type Role = 'shopkeeper' | 'patient' | 'guardian';

export interface Medicine {
  id: string;
  name: string;
  generic?: string;
  manufacturer: string;
  expiryDate: string;
  expiryLabel: string;
  stock: number;
  doseSchedule: ('morning' | 'afternoon' | 'night')[];
  status: 'valid' | 'warning' | 'expired';
  daysLeft: number;
  batchNo: string;
  barcode?: string;
}

export interface Patient {
  id: string;
  name: string;
  relation?: string;
  dosesToday: number;
  totalDoses: number;
  medicines: Medicine[];
  alerts: Alert[];
}

export interface Alert {
  id: string;
  type: 'expiry' | 'missed' | 'low_stock' | 'info';
  message: string;
  timeAgo: string;
  patientName: string;
}

export const MEDICINES: Medicine[] = [
  {
    id: '1',
    name: 'Metformin 500mg',
    manufacturer: 'Sun Pharma',
    expiryDate: 'June 2026',
    expiryLabel: '45 days left',
    stock: 22,
    doseSchedule: ['morning', 'night'],
    status: 'valid',
    daysLeft: 85,
    batchNo: 'BT-2024-MF-06',
    barcode: '8901234567890',
  },
  {
    id: '2',
    name: 'Amlodipine 5mg',
    manufacturer: 'Cipla',
    expiryDate: '18 March 2026',
    expiryLabel: '2 days left!',
    stock: 5,
    doseSchedule: ['night'],
    status: 'warning',
    daysLeft: 2,
    batchNo: 'BT-2024-AM-03',
    barcode: '8901234567891',
  },
  {
    id: '3',
    name: 'Atorvastatin 10mg',
    manufacturer: 'Ranbaxy',
    expiryDate: 'March 2027',
    expiryLabel: '380 days left',
    stock: 30,
    doseSchedule: ['night'],
    status: 'valid',
    daysLeft: 380,
    batchNo: 'BT-2025-AT-03',
    barcode: '8901234567892',
  },
];

export const PATIENTS: Patient[] = [
  {
    id: '1',
    name: 'Ramesh Ji',
    relation: 'Father',
    dosesToday: 3,
    totalDoses: 5,
    medicines: MEDICINES,
    alerts: [
      { id: 'a1', type: 'expiry', message: 'Amlodipine 5mg expires in 2 days', timeAgo: '2 hours ago', patientName: 'Ramesh Ji' },
      { id: 'a2', type: 'missed', message: 'Afternoon Metformin missed', timeAgo: '5 hours ago', patientName: 'Ramesh Ji' },
    ],
  },
  {
    id: '2',
    name: 'Sushila Devi',
    relation: 'Mother',
    dosesToday: 2,
    totalDoses: 4,
    medicines: [MEDICINES[0], MEDICINES[2]],
    alerts: [],
  },
  {
    id: '3',
    name: 'Kailash Nath',
    relation: 'Uncle',
    dosesToday: 0,
    totalDoses: 3,
    medicines: [MEDICINES[1]],
    alerts: [
      { id: 'a3', type: 'low_stock', message: 'Amlodipine 5mg stock is low', timeAgo: '1 hour ago', patientName: 'Kailash Nath' },
    ],
  },
];
