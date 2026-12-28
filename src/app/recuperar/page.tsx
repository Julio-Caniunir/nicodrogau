import type { Metadata } from 'next';
import { RecoverPasswordClient } from '@/components/RecoverPasswordClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Recuperar Contraseña',
  robots: { index: false, follow: false },
};

export default async function RecoverPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const sp = await searchParams;
  const token = (sp.token || '').trim();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <RecoverPasswordClient token={token} />
    </div>
  );
}
