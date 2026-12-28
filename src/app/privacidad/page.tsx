import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { getLegalConfig } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Política de Privacidad y Protección de Datos',
  description:
    'Cómo recopilamos, resguardamos y protegemos tus datos personales, comprobantes de transferencia y privacidad en el padrón público de nicodograu.cl.',
  alternates: {
    canonical: '/privacidad',
  },
};

export default function PrivacidadPage() {
  const legal = getLegalConfig();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>
        <Link
          href="/bases"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF7A45] hover:text-orange-300"
        >
          Ver Bases del Sorteo →
        </Link>
      </div>

      <header className="rounded-3xl bg-[#0D1017] border border-white/10 p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] sm:text-xs font-semibold text-emerald-300">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Ley N.º 19.628 · Protección de la Vida Privada</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Política de Privacidad
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Esta Política describe qué datos personales recopilamos en <strong>{legal.domain}</strong>,
          cómo validamos tus transferencias bancarias de forma segura y qué medidas aplicamos para
          proteger tu identidad frente al público.
        </p>
        <p className="text-xs text-slate-400">
          Responsable del tratamiento: <strong className="text-slate-200">{legal.organizerName}</strong>{' '}
          ({legal.organizerRut}) · Contacto: {legal.contactEmail}
        </p>
      </header>

      <article className="rounded-3xl bg-[#0D1017] border border-white/10 p-6 sm:p-8 space-y-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            1. Información Personal que Recopilamos
          </h2>
          <p>
            Nuestra plataforma opera sobre infraestructura propia dedicada para la gestión de Stickers
            Digitales y sorteos verificables. Al registrarte o generar una orden recopilamos únicamente
            los datos necesarios para validar tu participación y contactarte si resultas ganador:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Datos de identificación y contacto:</strong> nombre completo, correo electrónico,
              número de teléfono / WhatsApp y RUT (cédula de identidad).
            </li>
            <li>
              <strong>Datos de pago por transferencia:</strong> código de orden, banco o referencia de
              operación y archivo del comprobante (imagen o PDF) cargado voluntariamente para validar el
              abono en cartola. No solicitamos ni almacenamos números de tarjetas de crédito o débito ni
              claves bancarias.
            </li>
            <li>
              <strong>Datos técnicos de seguridad:</strong> cookies técnicas estrictamente necesarias de
              sesión autenticada (HttpOnly) y registros temporales de tasa de peticiones (rate limiting)
              para proteger la plataforma frente a bots, suplantación y ataques de denegación de servicio.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            2. Finalidad del Tratamiento de Datos
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Gestionar tu cuenta, apartar temporalmente tus números y asociar tus Stickers Digitales y
              tickets confirmados.
            </li>
            <li>
              Conciliar pagos por transferencia bancaria, prevenir comprobantes falsos o duplicados y
              entregar el premio al titular legítimo del ticket ganador.
            </li>
            <li>
              Cumplir requerimientos legales o tributarios aplicables en Chile y enviar comunicaciones
              operativas relacionadas con tus pedidos o campañas activas.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-start gap-2.5">
            <EyeOff className="w-5 h-5 text-[#FF5A1F] shrink-0 mt-0.5" />
            <span>3. Transparencia y Enmascaramiento en el Padrón Público</span>
          </h2>
          <p>
            Para garantizar que cualquier persona pueda auditar la legitimidad del sorteo sin exponer tus
            datos privados, el <strong>Padrón Auditado</strong> y el verificador de tickets muestran
            exclusivamente:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>El número de ticket asignado y la huella criptográfica del padrón.</li>
            <li>Iniciales del nombre del participante.</li>
            <li>
              Los <strong>últimos 4 dígitos del teléfono</strong> y los{' '}
              <strong>últimos 4 caracteres del RUT</strong> (el resto permanece oculto con asteriscos).
            </li>
          </ul>
          <p>
            Tu correo electrónico, tu RUT completo, tu teléfono completo y la imagen de tu comprobante de
            transferencia <strong>nunca se hacen públicos</strong> y solo son accesibles para ti (en tu
            sesión) y para la administración autorizada al validar el pago.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <span>4. Conservación, Terceros y Seguridad</span>
          </h2>
          <p>
            No vendemos ni cedemos tus datos personales a terceros con fines comerciales. Solo podemos
            divulgar información cuando sea estrictamente necesario para operar la infraestructura de
            alojamiento/base de datos, para validar el traspaso legal de un premio con el ganador o ante
            requerimiento válido de tribunales o autoridad competente.
          </p>
          <p>
            Conservamos los registros de órdenes y tickets durante el tiempo necesario para respaldar la
            auditoría histórica de cada sorteo y el cumplimiento de obligaciones legales.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            5. Tus Derechos (Acceso, Rectificación, Cancelación y Oposición)
          </h2>
          <p>
            De conformidad con la <strong>Ley N.º 19.628</strong>, puedes solicitar en cualquier momento
            información sobre tus datos almacenados, corregir datos erróneos o solicitar la eliminación de
            tu cuenta cuando no existan órdenes activas o sorteos vigentes vinculados, escribiendo a{' '}
            <strong className="text-white">{legal.contactEmail}</strong> desde tu correo registrado.
          </p>
        </section>
      </article>
    </div>
  );
}
