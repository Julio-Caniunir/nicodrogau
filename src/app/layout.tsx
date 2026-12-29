import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getSessionPayload } from '@/lib/auth';
import { getLegalConfig, SOCIAL_LINKS } from '@/lib/legal';
import { CookieNotice } from '@/components/CookieNotice';
import { GraffitiPreloader } from '@/components/GraffitiPreloader';
import { Navbar } from '@/components/Navbar';
import { SocialWheels } from '@/components/SocialWheels';
import { WhatsAppSupportButton } from '@/components/WhatsAppSupportButton';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nicodograu.cl').replace(/\/+$/, '');
const OG_IMAGE_PATH = '/images/og/og-nicodograu.jpg';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'nicodograu.cl — Stickers Digitales & Sorteos Oficiales Do Grau',
    template: '%s | nicodograu.cl',
  },
  description:
    'Adquiere Stickers Digitales Oficiales de Nico Dograu con número de ticket incluido, reserva instantánea, pago por transferencia bancaria en Chile, verificación pública y sorteador Provably Fair auditable.',
  keywords: [
    'Nico Dograu',
    'nicodograu.cl',
    'stickers digitales',
    'sorteos motos Chile',
    'rifas verificables Chile',
    'sorteo transparente SHA-256',
    'stunt moto Chile',
    'Do Grau',
  ],
  authors: [{ name: 'Nico Dograu', url: siteUrl }],
  creator: 'Nico Dograu',
  publisher: 'nicodograu.cl',
  category: 'entertainment',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    url: siteUrl,
    siteName: 'nicodograu.cl',
    title: 'nicodograu.cl — Stickers Digitales & Sorteos Oficiales Do Grau',
    description:
      'Stickers Digitales Oficiales con número de sorteo incluido, padrón público auditable y validación transparente por transferencia bancaria en Chile.',
    images: [
      {
        url: OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'nicodograu.cl — Stickers Digitales & Sorteos Oficiales Do Grau',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'nicodograu.cl — Stickers Digitales & Sorteos Oficiales Do Grau',
    description:
      'Stickers Digitales Oficiales con número de ticket incluido, verificación pública y sorteador auditable en Chile.',
    images: [OG_IMAGE_PATH],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSessionPayload();
  const legal = getLegalConfig();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'Nico Dograu',
        alternateName: 'nicodograu.cl',
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/images/brand/logo-nicodograu.png`,
        },
        email: legal.contactEmail,
        sameAs: SOCIAL_LINKS.map((s) => s.url),
        areaServed: {
          '@type': 'Country',
          name: 'Chile',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: legal.contactEmail,
            ...(legal.whatsappNumber ? { telephone: `+${legal.whatsappNumber}` } : {}),
            areaServed: 'CL',
            availableLanguage: ['es'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'nicodograu.cl',
        inLanguage: 'es-CL',
        publisher: {
          '@id': `${siteUrl}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl}/verificar?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="es-CL"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#06070A] text-slate-100 selection:bg-[#FF5A1F]/30 selection:text-orange-100">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(!sessionStorage.getItem('nd_intro_seen')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('nd-intro-active');setTimeout(function(){document.documentElement.classList.remove('nd-intro-active')},3500)}}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <GraffitiPreloader />
        <Navbar session={session} />
        <main className="flex-1">{children}</main>
        <WhatsAppSupportButton />
        <CookieNotice />
        <footer className="border-t border-white/10 bg-[#07090E] mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-slate-400 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 max-w-md md:max-w-none">
              <img
                src="/images/brand/logo-nicodograu.webp"
                alt="Nico Dograu"
                className="h-12 w-auto object-contain shrink-0"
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
            <div className="flex flex-col items-center md:items-end gap-4">
              <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-5 gap-y-2.5 text-xs">
                <a href="/#sorteos" className="hover:text-[#FF7A45] transition-colors">
                  Sorteos Activos
                </a>
                <Link href="/verificar" className="hover:text-[#FF7A45] transition-colors">
                  Verificar Tickets
                </Link>
                <Link href="/mis-tickets" className="hover:text-[#FF7A45] transition-colors">
                  Mis Stickers
                </Link>
                <Link href="/bases" className="hover:text-[#FF7A45] transition-colors">
                  Bases del Sorteo
                </Link>
                <Link href="/privacidad" className="hover:text-[#FF7A45] transition-colors">
                  Privacidad
                </Link>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3.5">
                <span className="text-[11px] uppercase tracking-[0.14em] text-slate-500 font-semibold">
                  Síguenos en redes
                </span>
                <SocialWheels size={48} showHandles />
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 bg-[#050608]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 lg:pb-16 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[11px] text-slate-500">
              <p>© {new Date().getFullYear()} nicodograu.cl · Todos los derechos reservados.</p>
              <p>
                Sitio web creado por{' '}
                <a
                  href="https://juliocaniunir.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-slate-300 hover:text-white underline-offset-2 hover:underline transition-colors"
                >
                  Julio Caniuñir
                </a>{' '}
                <span className="text-slate-600">/</span>{' '}
                <a
                  href="https://yokaiforge.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display font-bold text-[#FF7A45] hover:text-orange-300 underline-offset-2 hover:underline transition-colors"
                >
                  Yokaiforge
                </a>
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
