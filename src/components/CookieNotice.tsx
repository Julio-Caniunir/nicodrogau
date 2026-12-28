'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

const STORAGE_KEY = 'nd_cookie_notice_ack';

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) !== '1') {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  function handleAccept() {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Sin almacenamiento disponible
    }
    setVisible(false);
  }

  return (
    <aside
      role="status"
      aria-label="Aviso de cookies técnicas"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md z-40 rounded-2xl bg-[#0C1018]/95 backdrop-blur-md border border-white/15 px-4 py-3 shadow-2xl flex items-center justify-center gap-3"
    >
      <ShieldCheck className="w-4 h-4 text-[#FF7A45] shrink-0" />
      <p className="text-[11px] leading-snug text-slate-300 flex-1">
        Usamos solo cookies técnicas necesarias para tu sesión y reservas.{' '}
        <Link href="/privacidad" className="text-[#FF8A5C] underline hover:text-orange-200">
          Privacidad
        </Link>
      </p>
      <button
        type="button"
        onClick={handleAccept}
        className="shrink-0 px-3 py-1.5 rounded-lg bg-[#FF5A1F] hover:bg-[#ff6d38] text-white text-[11px] font-bold cursor-pointer transition-colors"
      >
        Entendido
      </button>
    </aside>
  );
}
