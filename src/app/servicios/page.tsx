import type { Metadata } from 'next';
import Link from 'next/link';
import { paginasServicio, rutaServicio } from '@/data/servicios-paginas';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Servicios de desarrollo web y marketing | Pixies',
  description:
    'Páginas web, tiendas en línea, ERP, datos, IA y ciberseguridad; redes, pauta, video, SEO y marca. Desde Bogotá, con alcance global.',
  alternates: { canonical: '/servicios' },
};

const divisiones = [
  { id: 'web', titulo: 'Pixies Digital Web Design', texto: 'Software y web a la medida.' },
  { id: 'creative', titulo: 'Pixies Creative', texto: 'Marca, contenido y publicidad.' },
] as const;

export default function ServiciosPage() {
  const lista = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: paginasServicio.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.nombre,
      url: `${site.url}${rutaServicio(p)}`,
    })),
  };
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-28 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(lista).replace(/</g, '\\u003c') }} />
      <h1 className="font-display text-h2 font-semibold text-ink">¿Qué necesitas resolver?</h1>
      <p className="mt-4 max-w-2xl text-dim">
        Dos divisiones bajo un mismo proceso. Se contratan juntas o por separado.
      </p>
      {divisiones.map((d) => (
        <section key={d.id} className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-ink">{d.titulo}</h2>
          <p className="mt-1 text-dim">{d.texto}</p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginasServicio
              .filter((p) => p.division === d.id)
              .map((p) => (
                <li key={p.slug}>
                  <Link prefetch={false} href={rutaServicio(p)} className="block h-full rounded-(--radius-m) border border-line bg-surface p-5 transition-colors hover:border-pixel">
                    <h3 className="font-display text-lg font-semibold text-ink">{p.nombre}</h3>
                    <p className="mt-2 text-sm text-dim">{p.paraQuien}</p>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
