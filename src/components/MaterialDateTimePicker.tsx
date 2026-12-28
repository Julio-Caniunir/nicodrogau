'use client';

import { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, Minus, Plus, X } from 'lucide-react';

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const MONTHS_SHORT_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const DAYS_SHORT_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WEEK_HEADERS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

function parseLocalValue(val: string): Date {
  if (val && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)) {
    const [datePart, timePart] = val.split('T');
    const [y, m, d] = datePart.split('-').map(Number);
    const [hh, mm] = timePart.split(':').map(Number);
    const parsed = new Date(y, m - 1, d, hh, mm, 0, 0);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const fallback = new Date();
  fallback.setDate(fallback.getDate() + 7);
  fallback.setHours(21, 0, 0, 0);
  return fallback;
}

function toLocalValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatTriggerLabel(val: string): string {
  if (!val) return 'Seleccionar fecha y hora...';
  const d = parseLocalValue(val);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${DAYS_SHORT_ES[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT_ES[d.getMonth()]} ${d.getFullYear()} · ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())} hrs`;
}

export function MaterialDateTimePicker({
  value,
  onChange,
  required = false,
}: {
  value: string;
  onChange: (nextVal: string) => void;
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(() => parseLocalValue(value));
  const [viewYear, setViewYear] = useState(() => parseLocalValue(value).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => parseLocalValue(value).getMonth());

  useEffect(() => {
    if (open) {
      const current = parseLocalValue(value);
      setDraft(current);
      setViewYear(current.getFullYear());
      setViewMonth(current.getMonth());
    }
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Lunes = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; inMonth: boolean; date: Date }> = [];

    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const day = prevMonthDays - i;
      cells.push({ day, inMonth: false, date: new Date(viewYear, viewMonth - 1, day) });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ day, inMonth: true, date: new Date(viewYear, viewMonth, day) });
    }
    while (cells.length % 7 !== 0) {
      const nextDay = cells.length - startOffset - daysInMonth + 1;
      cells.push({ day: nextDay, inMonth: false, date: new Date(viewYear, viewMonth + 1, nextDay) });
    }
    return cells;
  }, [viewMonth, viewYear]);

  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  function selectDay(date: Date) {
    const next = new Date(draft);
    next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
    setDraft(next);
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
  }

  function applyQuickOffsetDays(days: number) {
    const next = new Date();
    next.setDate(next.getDate() + days);
    next.setHours(draft.getHours(), draft.getMinutes(), 0, 0);
    setDraft(next);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function adjustHour(delta: number) {
    const next = new Date(draft);
    next.setHours((next.getHours() + delta + 24) % 24);
    setDraft(next);
  }

  function adjustMinute(delta: number) {
    const next = new Date(draft);
    next.setMinutes((next.getMinutes() + delta + 60) % 60);
    setDraft(next);
  }

  function setQuickTime(hour: number, minute = 0) {
    const next = new Date(draft);
    next.setHours(hour, minute, 0, 0);
    setDraft(next);
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function confirmSelection() {
    onChange(toLocalValue(draft));
    setOpen(false);
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <>
      <input type="hidden" value={value} required={required} />
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full h-10 px-3 rounded-xl bg-[#06090F] hover:bg-[#0B101A] border border-white/15 hover:border-[#FF5A1F]/60 text-xs text-white flex items-center justify-between gap-2 transition-colors cursor-pointer"
      >
        <span className="truncate flex items-center gap-2 font-medium">
          <Calendar className="w-3.5 h-3.5 text-[#FF7A45] shrink-0" />
          <span className={value ? 'text-white' : 'text-slate-400'}>
            {formatTriggerLabel(value)}
          </span>
        </span>
        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Seleccionar fecha y hora del sorteo"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] rounded-3xl bg-[#111622] border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Cabecera estilo Material 3 */}
            <div className="bg-gradient-to-br from-[#FF5A1F] to-[#C81E4C] px-5 py-4 text-white flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Fecha y hora del sorteo · {draft.getFullYear()}
                </p>
                <p className="font-display text-2xl font-bold leading-tight mt-0.5">
                  {DAYS_SHORT_ES[draft.getDay()]}, {draft.getDate()} {MONTHS_SHORT_ES[draft.getMonth()]}
                </p>
                <p className="font-mono-num text-sm font-semibold text-white/90 mt-1 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {pad(draft.getHours())}:{pad(draft.getMinutes())} hrs
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar selector"
                className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/35 text-white inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* Atajos rápidos */}
              <div className="flex items-center gap-1.5">
                {[
                  { label: '+7 días', days: 7 },
                  { label: '+14 días', days: 14 },
                  { label: '+30 días', days: 30 },
                ].map((q) => (
                  <button
                    key={q.days}
                    type="button"
                    onClick={() => applyQuickOffsetDays(q.days)}
                    className="flex-1 py-1.5 rounded-lg bg-white/5 hover:bg-[#FF5A1F]/20 border border-white/10 hover:border-[#FF5A1F]/40 text-[11px] font-semibold text-slate-200 hover:text-[#FF8A5C] transition-colors cursor-pointer"
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              {/* Navegación mes / año */}
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  aria-label="Mes anterior"
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-display text-sm font-bold text-white">
                  {MONTHS_ES[viewMonth]} {viewYear}
                </span>
                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Mes siguiente"
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Grilla calendario */}
              <div className="space-y-1">
                <div className="grid grid-cols-7 text-center">
                  {WEEK_HEADERS.map((d) => (
                    <span
                      key={d}
                      className="text-[10px] font-bold uppercase tracking-wider text-slate-500 py-1"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-y-1 text-center">
                  {calendarCells.map((cell, idx) => {
                    const selected = isSameDay(cell.date, draft);
                    const isToday = isSameDay(cell.date, today);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => selectDay(cell.date)}
                        className={`mx-auto w-9 h-9 rounded-full text-xs font-mono-num font-semibold flex items-center justify-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#FF5A1F] text-white shadow-lg shadow-[#FF5A1F]/40 font-bold'
                            : isToday
                              ? 'border border-[#FF5A1F]/70 text-[#FF8A5C] hover:bg-[#FF5A1F]/15'
                              : cell.inMonth
                                ? 'text-slate-200 hover:bg-white/10'
                                : 'text-slate-600 hover:bg-white/5'
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selector de hora Material */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-400 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#FF7A45]" />
                    Hora del sorteo
                  </span>
                  <div className="flex items-center gap-1">
                    {[
                      { h: 20, label: '20:00' },
                      { h: 21, label: '21:00' },
                      { h: 22, label: '22:00' },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setQuickTime(preset.h, 0)}
                        className={`px-2 py-1 rounded-md font-mono-num text-[10px] font-bold border cursor-pointer transition-colors ${
                          draft.getHours() === preset.h && draft.getMinutes() === 0
                            ? 'bg-[#FF5A1F]/25 border-[#FF5A1F]/60 text-[#FF8A5C]'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <div className="flex items-center justify-between rounded-xl bg-[#070A10] border border-white/10 px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => adjustHour(-1)}
                      aria-label="Restar hora"
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-num text-lg font-bold text-white">
                      {pad(draft.getHours())}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustHour(1)}
                      aria-label="Sumar hora"
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-mono-num text-xl font-bold text-slate-400">:</span>

                  <div className="flex items-center justify-between rounded-xl bg-[#070A10] border border-white/10 px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => adjustMinute(-5)}
                      aria-label="Restar 5 minutos"
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-num text-lg font-bold text-white">
                      {pad(draft.getMinutes())}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustMinute(5)}
                      aria-label="Sumar 5 minutos"
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmSelection}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white text-xs font-bold studio-glow cursor-pointer"
                >
                  Confirmar Fecha
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
