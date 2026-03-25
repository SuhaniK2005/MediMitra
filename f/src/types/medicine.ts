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
