'use client';

import { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';

export function RaffleDescription({
  title,
  subtitle,
  description,
}: {
  title: string;
  subtitle?: string | null;
  description: string;
}) {
  const [open, setOpen] = useState(false);
  const clean = description.trim();
  const isLong = clean.length > 220 || clean.split(/\r?\n/).length > 4;

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!clean) return null;

  return (
    <div className="space-y-1.5">
      <p
        className={`text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line break-words ${
          isLong ? 'line-clamp-5' : ''
        }`}
      >
        {clean}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs font-semibold text-[#FF8A5C] hover:text-orange-300 underline underline-offset-2 cursor-pointer transition-colors"
        >
          Ver descripción completa
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Descripción de ${title}`}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[88dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-white/10 bg-[#090C12] flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FF7A45]">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  Detalles del Sorteo
                </p>
                <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug mt-0.5">
                  {title}
                </h3>
                {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="shrink-0 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto">
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line break-words">
                {clean}
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 bg-[#090C12] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 px-5 rounded-xl bg-[#FF5A1F] hover:brightness-110 text-white font-bold text-xs cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
