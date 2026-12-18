import { useState, useEffect, useRef } from 'react';
import { useOffice } from '../store/useOffice';

export function AudioAlerts() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const agents = useOffice((s) => s.agents);
  const prevRef = useRef<Record<string, string>>({});

  const beep = (freq: number, dur: number) => {
    if (!ctxRef.current) return;
    const ctx = ctxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.value = 0.15;
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  };

  useEffect(() => {
    if (!enabled) return;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    return () => { ctx.close(); ctxRef.current = null; };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !ctxRef.current) return;
    for (const [key, s] of Object.entries(agents)) {
      const prev = prevRef.current[key];
      if (prev && prev !== s.status) {
        if (s.status === 'error') beep(220, 0.2);
        else if (s.status === 'completed' && prev === 'working') beep(523, 0.1);
      }
      prevRef.current[key] = s.status;
    }
  }, [agents, enabled]);

  return (
    <button
      type="button"
      onClick={() => setEnabled(!enabled)}
      title={enabled ? 'Sesli uyarıları kapat' : 'Sesli uyarıları aç'}
      aria-label={enabled ? 'Sesli uyarıları kapat' : 'Sesli uyarıları aç'}
      aria-pressed={enabled}
      className={`panel flex h-[38px] w-[38px] items-center justify-center text-[15px] hover:bg-white/8 ${enabled ? 'text-emerald-300' : 'text-muted'}`}
    >
      {enabled ? '🔔' : '🔕'}
    </button>
  );
}
