import { useState, useCallback } from 'react';
export function useScanner() {
  const [scanning, setScanning] = useState(false);
  const startScan = useCallback(() => setScanning(true), []);
  const stopScan = useCallback(() => setScanning(false), []);
  return { scanning, startScan, stopScan };
}
