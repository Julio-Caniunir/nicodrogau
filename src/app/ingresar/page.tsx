import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthForm } from '@/components/AuthForm';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Accede a tu Cuenta',
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await getSessionPayload();
  if (session) {
    redirect(isAdminRole(session.role) ? '/admin' : '/mis-tickets');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="text-center max-w-lg mx-auto space-y-2">
        <h1 className="font-display text-3xl font-bold text-white">Accede a tu Cuenta</h1>
        <p className="text-sm text-slate-400">
          Revisa el estado de tus transferencias, sube comprobantes pendientes o administra sorteos.
        </p>
      </div>
      <AuthForm />
    </div>
  );
}
