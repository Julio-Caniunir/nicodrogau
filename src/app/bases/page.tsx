import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileText, Scale, ShieldCheck, Ticket } from 'lucide-react';
import { buildWhatsAppSupportLink, getLegalConfig } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Bases del Sorteo y Términos del Servicio',
  description:
    'Términos del servicio, adquisición de Sticker Digital Oficial con número de participación, validación por transferencia bancaria y bases legales del sorteo en nicodograu.cl.',
  alternates: {
    canonical: '/bases',
  },
};

export default function BasesPage() {
  const legal = getLegalConfig();
  const whatsappHref = buildWhatsAppSupportLink({
    customMessage: `Hola, tengo una consulta sobre las Bases y Condiciones de nicodograu.cl.`,
  });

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
          href="/privacidad"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF7A45] hover:text-orange-300"
        >
          Ver Política de Privacidad →
        </Link>
      </div>

      <header className="rounded-3xl bg-[#0D1017] border border-white/10 p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 text-[11px] sm:text-xs font-semibold text-[#FF7A45]">
          <Scale className="w-3.5 h-3.5 shrink-0" />
          <span>Documento Legal Vigente · República de Chile</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Términos del Servicio y Bases Generales del Sorteo
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Reglas aplicables a la compra de <strong>Stickers Digitales Oficiales</strong> y a la
          asignación nominativa de números de participación en los sorteos promocionales organizados
          en <strong>{legal.domain}</strong>.
        </p>
        <div className="grid sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1">
            <p className="text-slate-400 uppercase tracking-wider text-[10px]">Organizador / Titular</p>
            <p className="font-semibold text-white">{legal.organizerName}</p>
            <p className="text-slate-400">RUT: {legal.organizerRut}</p>
          </div>
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1">
            <p className="text-slate-400 uppercase tracking-wider text-[10px]">Domicilio y Contacto Oficial</p>
            <p className="font-semibold text-white">{legal.legalAddress}</p>
            <p className="text-slate-400">{legal.contactEmail}</p>
          </div>
        </div>
      </header>

      <article className="rounded-3xl bg-[#0D1017] border border-white/10 p-6 sm:p-8 space-y-8 text-sm text-slate-300 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-start gap-2.5">
            <FileText className="w-5 h-5 text-[#FF5A1F] shrink-0 mt-0.5" />
            <span>I. Aspectos Generales y Aceptación</span>
          </h2>
          <p>
            El acceso, registro, reserva y compra en <strong>{legal.domain}</strong> se rige por estos
            Términos del Servicio, las Bases del Concurso y la legislación vigente de la República de Chile.
            Es requisito esencial para participar haber leído y aceptado íntegramente estas condiciones al
            generar una reserva u orden de compra.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-start gap-2.5">
            <Ticket className="w-5 h-5 text-[#FF5A1F] shrink-0 mt-0.5" />
            <span>II. Naturaleza del Producto: Sticker Digital Oficial + Ticket Promocional</span>
          </h2>
          <p>
            Los productos comercializados en este sitio consisten en{' '}
            <strong>Stickers Digitales Oficiales {legal.brandName}</strong> (archivos digitales
            coleccionables asociados a cada campaña; en ningún caso productos físicos con despacho).
            Por cada Sticker Digital adquirido y validado, el sistema asigna un{' '}
            <strong>número de serie / ticket único</strong> nominativo que habilita al comprador a
            participar gratuitamente en el sorteo promocional de la campaña correspondiente.
          </p>
          <p>
            Tratándose de productos digitales con asignación inmediata de número promocional,{' '}
            <strong>no procede cambio, devolución ni derecho a retracto</strong> una vez que la
            transferencia ha sido confirmada por la administración.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            III. Medios de Pago, Reserva Temporal y Validación Bancaria
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Transferencia electrónica exclusiva:</strong> el pago se realiza únicamente
              mediante transferencia bancaria a la cuenta oficial informada dentro de la orden de compra
              generada en la plataforma.
            </li>
            <li>
              <strong>Reserva temporal de números:</strong> al confirmar el pedido, los números quedan
              apartados temporalmente por el plazo indicado en la campaña (por defecto 15 minutos) para
              que el usuario efectúe la transferencia y suba su comprobante junto con el código de pedido.
            </li>
            <li>
              <strong>Expiración automática:</strong> si no se carga el comprobante dentro del plazo de
              reserva, la orden expira y los números vuelven automáticamente a estar disponibles para otros
              participantes.
            </li>
            <li>
              <strong>Conciliación y rechazo antifraude:</strong> el Organizador verificará en cartola
              bancaria la recepción efectiva del monto exacto. Cualquier comprobante ilegible, alterado,
              duplicado, con monto incorrecto o sin abono verificable dentro de 24 horas será{' '}
              <strong>rechazado</strong> y sus números liberados de inmediato.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            IV. Requisitos, Titularidad y Exclusiones (Inhabilidades)
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Podrán participar personas naturales mayores de 18 años, chilenas o extranjeras residentes,
              con <strong>cédula de identidad vigente</strong> y datos verídicos ingresados en su cuenta.
            </li>
            <li>
              <strong>Título nominativo:</strong> el Sticker Digital, el número asignado en el Padrón
              Oficial y el comprobante de transferencia aprobado constituyen copulativamente título
              nominativo únicamente exigible por el titular registrado (o mandatario/herederos legales).
            </li>
            <li>
              <strong>Inhabilidades:</strong> quedan estrictamente excluidos de participar el Organizador
              ({legal.legalRepresentative}) y sus parientes hasta el{' '}
              <strong>tercer grado de consanguinidad y segundo grado de afinidad inclusive</strong>, así
              como administradores con acceso operativo al sitio. Si por error o contravención resultare
              ganadora una persona inhábil, la adjudicación será anulada y se realizará un nuevo sorteo
              dentro de 30 días corridos.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <span>V. Sistema de Sorteo Verificable (Sobre Sellado + Padrón Congelado)</span>
          </h2>
          <p>
            Solo participan en el sorteo los números con estado <strong>Confirmado</strong> cuyo pago fue
            aprobado antes del cierre de ventas. Al cerrar la campaña, el padrón se congela y genera una
            huella criptográfica pública (<strong>SHA-256</strong>).
          </p>
          <p>
            La selección del ganador se ejecuta mediante nuestro protocolo auditable de{' '}
            <strong>Sobre Sellado (Commit SHA-256) + Semilla Externa pública</strong> (verificable en{' '}
            <Link href="/verificar" className="text-[#FF7A45] underline">
              /verificar
            </Link>{' '}
            y en el módulo de sorteo de cada rifa), con transmisión pública por las redes oficiales de{' '}
            {legal.brandName}.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            VI. Premios, Plazo de Reclamo y Entrega
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              El detalle específico del premio, cantidad de números totales, fecha estimada y condiciones
              particulares figuran en la ficha pública de cada campaña activa en{' '}
              <strong>{legal.domain}</strong>.
            </li>
            <li>
              En sorteos de vehículos motorizados, el premio se entrega libre de multas, prohibiciones y
              gravámenes, con documentación al día, asumiendo el Organizador los gastos legales de
              transferencia al ganador. Si la campaña ofrece equivalente en dinero, la elección será
              informada expresamente en su ficha.
            </li>
            <li>
              <strong>Plazo para hacer valer el premio:</strong> el ganador dispondrá de{' '}
              <strong>30 días corridos</strong> contados desde la publicación oficial del resultado y del
              contacto por teléfono/correo registrado para acreditar su identidad y coordinar la entrega.
              Transcurrido ese plazo sin respuesta o comparecencia, caducará el derecho a reclamo.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            VII. Caso Fortuito, Fuerza Mayor y Modificación de Bases
          </h2>
          <p>
            Por razones de caso fortuito o fuerza mayor debidamente acreditadas, el Organizador podrá
            reprogramar la fecha del sorteo, cerrar anticipadamente la venta o dejar sin efecto una
            campaña, informándolo públicamente en el sitio y sus canales oficiales. En caso de
            cancelación definitiva por fuerza mayor, se procederá a la restitución del{' '}
            <strong>{legal.forceMajeureRefundPct}%</strong> de lo pagado por cada participante confirmado
            dentro de un plazo máximo de 30 días corridos desde el aviso.
          </p>
          <p>
            El Organizador podrá aclarar, rectificar o complementar estas bases cuando sea necesario para
            su correcta ejecución, publicando la versión actualizada en esta misma página.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-bold text-white">
            VIII. Propiedad Intelectual y Jurisdicción
          </h2>
          <p>
            Todos los diseños de Stickers Digitales, fotografías, marca gráfica y código de{' '}
            <strong>{legal.domain}</strong> pertenecen a {legal.organizerName} o cuentan con licencia de
            uso, quedando prohibida su reproducción comercial sin autorización. Toda controversia se
            someterá a las leyes de la República de Chile y a los Tribunales Ordinarios de Justicia de
            Santiago.
          </p>
        </section>

        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white">¿Dudas sobre estas bases o tu participación?</p>
            <p className="text-xs text-slate-400">
              Escríbenos a {legal.contactEmail} o directo por nuestro canal oficial de atención.
            </p>
          </div>
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold hover:bg-emerald-500/25 transition-colors text-center shrink-0"
            >
              Consultar por WhatsApp →
            </a>
          )}
        </div>
      </article>
    </div>
  );
}
