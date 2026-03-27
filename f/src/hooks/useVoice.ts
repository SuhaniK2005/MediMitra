import { useState, useCallback } from 'react';
export function useVoice() {
  const [speaking, setSpeaking] = useState(false);
  const speak = useCallback((text: string) => { setSpeaking(true); }, []);
  const stop = useCallback(() => setSpeaking(false), []);
  return { speaking, speak, stop };
}
