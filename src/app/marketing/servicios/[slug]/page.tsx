import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PaginaServicioVista from '@/components/servicios/PaginaServicioVista';
import { paginaServicio, paginasServicio, rutaServicio } from '@/data/servicios-paginas';

export const dynamicParams = false;

export function generateStaticParams() {
  return paginasServicio.filter((p) => p.division === 'creative').map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = paginaServicio('creative', (await params).slug);
  if (!p) return {};
  return {
    title: p.titulo,
    description: p.descripcion,
    alternates: { canonical: rutaServicio(p) },
    openGraph: { type: 'website', title: p.titulo, description: p.descripcion, url: rutaServicio(p), images: ['/marketing/opengraph-image'] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = paginaServicio('creative', (await params).slug);
  if (!p) notFound();
  return <PaginaServicioVista p={p} />;
}
