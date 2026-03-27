import { DOSE_SCHEDULE, MEDICINES } from './mockData';

export interface DoseLog {
  id: string;
  medName: string;
  time: string;
  status: 'taken' | 'not_taken';
  timestamp: Date;
}

class MedService {
  private doseLogs: DoseLog[] = [];
  private doseSchedule: Record<string, boolean> = {};
  private foodRelations: Record<string, 'before' | 'after'> = {};

  constructor() {
    // Initial mock data
    this.doseLogs = [
      { id: '1', medName: 'Metformin 500mg', time: '08:00 AM', status: 'taken', timestamp: new Date() },
      { id: '2', medName: 'Amlodipine 5mg', time: '09:15 AM', status: 'not_taken', timestamp: new Date() },
    ];
    
    // Initialize doseSchedule from mockData
    Object.entries(DOSE_SCHEDULE).forEach(([time, doses]) => {
      doses.forEach(d => {
        // Extract med name from label (e.g. "Metformin 500mg — 1 pill, Before Breakfast")
        const medName = d.label.split(' — ')[0];
        this.doseSchedule[`${medName}-${time}`] = d.taken;
        this.foodRelations[`${medName}-${time}`] = d.label.toLowerCase().includes('before') ? 'before' : 'after';
      });
    });
  }

  getLogs() {
    return this.doseLogs;
  }

  getDoseSchedule() {
    return this.doseSchedule;
  }

  getFoodRelation(medName: string, time: 'morning' | 'afternoon' | 'night') {
    return this.foodRelations[`${medName}-${time}`];
  }

  updateDoseSchedule(medName: string, time: string, relation: 'before' | 'after') {
    const key = `${medName}-${time}`;
    if (!this.doseSchedule.hasOwnProperty(key)) {
      this.doseSchedule[key] = false;
    }
    this.foodRelations[key] = relation;
  }

  toggleDose(medName: string, time: string, isTaken: boolean) {
    const key = `${medName}-${time}`;
    this.doseSchedule[key] = isTaken;

    const timeLabel = time === 'morning' ? '08:00 AM' : time === 'afternoon' ? '01:00 PM' : '09:00 PM';
    const existing = this.doseLogs.find(l => l.medName === medName && l.time === timeLabel);
    
    if (existing) {
      existing.status = isTaken ? 'taken' : 'not_taken';
      existing.timestamp = new Date();
    } else {
      this.doseLogs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        medName,
        time: timeLabel,
        status: isTaken ? 'taken' : 'not_taken',
        timestamp: new Date(),
      });
    }
  }
}

export const medService = new MedService();
