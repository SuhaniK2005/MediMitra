import { useState, useEffect } from 'react';
import { MEDICINES } from '../constants/mockData';
export function useMedicines() {
  const [medicines, setMedicines] = useState(MEDICINES);
  const [loading, setLoading] = useState(false);
  return { medicines, loading };
}
