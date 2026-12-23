'use client';

import { MessageCircle } from 'lucide-react';
import { buildWhatsAppSupportLink } from '@/lib/legal';

export function WhatsAppSupportButton() {
  const href = buildWhatsAppSupportLink();
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Soporte oficial por WhatsApp"
      className="fixed bottom-20 lg:bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-3 shadow-xl shadow-emerald-950/50 transition-transform hover:scale-[1.03]"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline">Soporte WhatsApp</span>
    </a>
  );
}
