import Link from 'next/link';
import LeadForm from '@/components/leads/LeadForm';
import { site } from '@/data/site';
import {
  paginasServicio,
  pasosCreative,
  pasosWeb,
  rutaServicio,
  type PaginaServicio,
} from '@/data/servicios-paginas';

// Plantilla única de las páginas de servicio (Web y Creative): contenido arriba, evidencia,
// preguntas y el formulario en la misma página, para no perder al visitante en un salto.
function jsonLd(p: PaginaServicio) {
  const url = `${site.url}${rutaServicio(p)}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: p.nombre,
      description: p.descripcion,
      url,
      areaServed: [{ '@type': 'Country', name: 'Colombia' }, 'Worldwide'],
      provider: {
        '@type': 'Organization',
        name: site.name,
        url: site.url,
        address: { '@type': 'PostalAddress', addressLocality: site.ciudad, addressCountry: site.pais },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: p.preguntas.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'Servicios', item: `${site.url}/servicios` },
        { '@type': 'ListItem', position: 3, name: p.nombre, item: url },
      ],
    },
  ];
}

const caja = 'rounded-(--radius-m) border border-line bg-surface p-5';

export default function PaginaServicioVista({ p }: { p: PaginaServicio }) {
  const pasos = p.division === 'web' ? pasosWeb : pasosCreative;
  const otros = paginasServicio.filter((o) => o.division === p.division && o.slug !== p.slug);
  const wa = `https://wa.me/${site.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola, me interesa: ${p.nombre}.`)}`;

  return (
    <article className="mx-auto w-full max-w-[900px] px-4 pb-16 pt-28 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(p)).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Ruta de navegación" className="font-mono text-xs text-dim">
        <Link href="/" className="tap-pad hover:text-ink">Inicio</Link>
        {' / '}
        <Link href="/servicios" className="tap-pad hover:text-ink">Servicios</Link>
        {' / '}
        <span aria-current="page">{p.nombre}</span>
      </nav>

      <h1 className="mt-6 font-display text-h2 font-semibold text-ink">{p.h1}</h1>
      <p className="mt-5 text-lg text-dim">{p.intro}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href="#contacto" className="press inline-block rounded-(--radius-s) bg-signal px-5 py-2.5 font-semibold text-void transition hover:brightness-110">
          {p.division === 'web' ? 'Cuéntame el proceso' : 'Hablemos de tu marca'}
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-block rounded-(--radius-s) border border-line px-5 py-2.5 text-ink transition-colors hover:border-pixel">
          Escribir por WhatsApp
        </a>
      </div>

      <h2 className="mt-14 font-display text-2xl font-semibold text-ink">Para quién es</h2>
      <p className="mt-3 text-dim">{p.paraQuien}</p>

      <h2 className="mt-12 font-display text-2xl font-semibold text-ink">Qué incluye</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {p.incluye.map((x) => (
          <li key={x} className={`${caja} text-dim`}>{x}</li>
        ))}
      </ul>

      <h2 className="mt-12 font-display text-2xl font-semibold text-ink">Cómo se trabaja</h2>
      <ol className="mt-4 space-y-3">
        {pasos.map((x, i) => (
          <li key={x} className="flex gap-4 text-dim">
            <span className="font-mono text-sm text-pixel-soft">0{i + 1}</span>
            <span>{x}</span>
          </li>
        ))}
      </ol>

      <h2 className="mt-12 font-display text-2xl font-semibold text-ink">Trabajo que puedes revisar</h2>
      <ul className="mt-4 space-y-2">
        {p.evidencia.map((e) => (
          <li key={e.href}>
            {e.href.startsWith('/') ? (
              <Link href={e.href} className="link-draw tap-pad text-ink hover:text-pixel-soft">{e.texto} →</Link>
            ) : (
              <a href={e.href} target="_blank" rel="noopener" className="link-draw tap-pad text-ink hover:text-pixel-soft">{e.texto} ↗</a>
            )}
          </li>
        ))}
      </ul>
      <p className={`${caja} mt-8 text-sm text-dim`}>
        <strong className="text-ink">Lo que no prometo.</strong> {p.limite}
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold text-ink">Preguntas frecuentes</h2>
      <div className="mt-4 space-y-3">
        {p.preguntas.map(({ q, a }) => (
          <details key={q} className={caja}>
            <summary className="cursor-pointer font-medium text-ink">{q}</summary>
            <p className="mt-3 text-dim">{a}</p>
          </details>
        ))}
      </div>

      <section id="contacto" className="mt-16 scroll-mt-24 border-t border-line pt-10">
        <h2 className="font-display text-2xl font-semibold text-ink">Cuéntalo en un minuto</h2>
        <p className="mt-3 text-dim">Respondo por el medio que dejes. Sin compromiso.</p>
        <LeadForm origen={p.desde} tipoInicial={p.tipoProyecto} />
      </section>

      <nav aria-label="Otros servicios" className="mt-14 border-t border-line pt-8">
        <h2 className="font-mono text-xs text-dim">También te puede servir</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {otros.map((o) => (
            <li key={o.slug}>
              <Link prefetch={false} href={rutaServicio(o)} className="inline-block rounded-(--radius-s) border border-line px-3 py-2 text-sm text-dim transition-colors hover:border-pixel hover:text-ink">
                {o.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
