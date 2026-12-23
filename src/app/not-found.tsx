import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="font-mono-num text-sm font-bold text-[#FF5A1F]">ERROR 404</p>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
        Página o sorteo no encontrado
      </h1>
      <p className="text-sm text-slate-400">
        El enlace que buscas no existe o fue movido. Revisa los sorteos activos en la portada.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white font-bold text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al inicio
      </Link>
    </div>
  );
}
