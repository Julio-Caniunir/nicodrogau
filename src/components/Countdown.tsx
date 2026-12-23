'use client';

import { useEffect, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: false,
  };
}

export function Countdown({
  targetIso,
  compact = false,
}: {
  targetIso: string;
  compact?: boolean;
}) {
  // Inicia en null para garantizar hidratación SSR/CSR idéntica sin desfase de segundos
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTime(calcTimeLeft(targetIso));
    const id = setInterval(() => setTime(calcTimeLeft(targetIso)), 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  if (time?.expired) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono-num">
        Plazo cumplido
      </span>
    );
  }

  if (compact) {
    return (
      <span className="font-mono-num text-sm font-bold text-amber-300">
        {!time
          ? '--:--:--'
          : `${time.days > 0 ? `${time.days}d ` : ''}${String(time.hours).padStart(2, '0')}:${String(
              time.minutes
            ).padStart(2, '0')}:${String(time.seconds).padStart(2, '0')}`}
      </span>
    );
  }

  const units = [
    { label: 'Días', val: time ? String(time.days).padStart(2, '0') : '--' },
    { label: 'Hrs', val: time ? String(time.hours).padStart(2, '0') : '--' },
    { label: 'Min', val: time ? String(time.minutes).padStart(2, '0') : '--' },
    { label: 'Seg', val: time ? String(time.seconds).padStart(2, '0') : '--' },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-2 text-center"
        >
          <div className="font-mono-num text-lg sm:text-xl font-bold text-white">{u.val}</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">{u.label}</div>
        </div>
      ))}
    </div>
  );
}
