import { useEffect, useRef, useState } from 'react';

const MS_PER_SECOND = 1000;
// Ticks more often than once a second, so a late timer never shows the same second twice
const TICK_MS = 250;

/** Counts whole seconds down to zero; measured against the clock, so a throttled tab stays exact. */
export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timerRef.current), []);

  const stop = () => {
    window.clearInterval(timerRef.current);
    setSecondsLeft(0);
  };

  const start = (seconds: number) => {
    window.clearInterval(timerRef.current);
    const deadline = Date.now() + seconds * MS_PER_SECOND;
    setSecondsLeft(seconds);
    timerRef.current = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / MS_PER_SECOND));
      setSecondsLeft(left);
      if (left === 0) {
        window.clearInterval(timerRef.current);
      }
    }, TICK_MS);
  };

  return { secondsLeft, start, stop };
}
