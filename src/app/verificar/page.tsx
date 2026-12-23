import { VerifierClient } from '@/components/VerifierClient';
import { listRaffles } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function VerifyPage() {
  const raffles = await listRaffles(false);
  const raffleOptions = raffles.map((r) => ({ id: r.id, title: r.title }));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">
          Verificador Público de Tickets
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Comprueba si tus números están{' '}
          <span className="text-amber-300 font-medium">Por Confirmar</span> o{' '}
          <span className="text-emerald-300 font-medium">Confirmados</span> ingresando tu código de pedido, correo, RUT o número de ticket.
        </p>
      </div>
      <VerifierClient raffles={raffleOptions} />
    </div>
  );
}
