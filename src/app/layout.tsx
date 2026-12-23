import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getSessionPayload } from '@/lib/auth';
import { Navbar } from '@/components/Navbar';
import { WhatsAppSupportButton } from '@/components/WhatsAppSupportButton';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nicodograu.cl').replace(/\/+$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'nicodograu.cl — Stickers Digitales & Sorteos Oficiales Do Grau',
  description:
    'Adquiere Stickers Digitales Oficiales de Nico Dograu con número de ticket incluido, reserva instantánea, pago por transferencia bancaria, verificación pública y sorteador auditable.',
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    url: siteUrl,
    siteName: 'nicodograu.cl',
    title: 'nicodograu.cl — Sorteos Oficiales Do Grau & Rifas Verificables',
    description:
      'Stickers Digitales Oficiales con número de sorteo incluido, padrón público auditable y validación transparente por transferencia bancaria.',
    images: [
      {
        url: '/images/garage/hero-front.webp',
        width: 1200,
        height: 630,
        alt: 'nicodograu.cl — Sorteos Oficiales Do Grau',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'nicodograu.cl — Sorteos Oficiales Do Grau',
    description:
      'Stickers Digitales Oficiales con número de ticket incluido, verificación pública y sorteador auditable.',
    images: ['/images/garage/hero-front.webp'],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSessionPayload();

  return (
    <html
      lang="es"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#06070A] text-slate-100 selection:bg-[#FF5A1F]/30 selection:text-orange-100">
        <Navbar session={session} />
        <main className="flex-1">{children}</main>
        <WhatsAppSupportButton />
        <footer className="border-t border-white/10 bg-[#07090E] mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-sm text-slate-400">
            <div className="flex items-center gap-4">
              <img
                src="/images/brand/logo-nicodograu.webp"
                alt="Nico Dograu"
                className="h-12 w-auto object-contain"
              />
              <div>
                <p className="font-display text-base font-bold text-white tracking-tight">
                  nicodograu<span className="text-[#FF5A1F]">.cl</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Stickers digitales oficiales con número promocional, padrón congelado y validación transparente.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <a href="/#sorteos" className="hover:text-[#FF7A45] transition-colors">
                Sorteos Activos
              </a>
              <Link href="/verificar" className="hover:text-[#FF7A45] transition-colors">
                Verificar Tickets
              </Link>
              <Link href="/mis-tickets" className="hover:text-[#FF7A45] transition-colors">
                Mis Compras
              </Link>
              <Link href="/bases" className="hover:text-[#FF7A45] transition-colors">
                Bases del Sorteo
              </Link>
              <Link href="/privacidad" className="hover:text-[#FF7A45] transition-colors">
                Privacidad
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
