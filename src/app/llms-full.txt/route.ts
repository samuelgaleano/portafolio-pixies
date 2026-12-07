import { site, servicios } from '@/data/site';
import { projects } from '@/data/projects';
import { categories } from '@/data/categories';
import { paginasServicio, rutaServicio } from '@/data/servicios-paginas';

// Versión extensa de /llms.txt para asistentes de IA: servicios y proyectos reales en texto
// plano, generada desde los mismos datos que pintan el sitio (no se desfasa del portafolio).
export const dynamic = 'force-static';

export function GET() {
  const lineasServicios = (division: 'web' | 'creative') =>
    servicios.filter((s) => s.division === division).map((s) => `- **${s.nombre}**: ${s.descripcion}`);

  const lineasProyectos = categories.flatMap((c) => {
    const items = projects.filter((p) => p.category === c.id);
    if (!items.length) return [];
    return [
      `### ${c.title}`,
      '',
      ...items.flatMap((p) => [
        `- **${p.name}**${p.liveUrl ? ` (${p.liveUrl})` : ''}: ${p.tagline}`,
        ...p.bullets.map((b) => `  - ${b}`),
      ]),
      '',
    ];
  });

  const texto = [
    `# ${site.name} — información completa`,
    '',
    `> Empresa de ${site.ciudad} con alcance global, fundada en enero de 2025 por Samuel Galeano, Ingeniero de Sistemas. Dos divisiones bajo un mismo proceso: Pixies Digital Web Design (${site.url}/web) y Pixies Creative (${site.url}/marketing). Versión resumida: ${site.url}/llms.txt`,
    '',
    '## Pixies Digital Web Design — servicios',
    '',
    ...lineasServicios('web'),
    '',
    '## Pixies Creative — servicios',
    '',
    ...lineasServicios('creative'),
    '',
    '## Páginas de cada servicio',
    '',
    ...paginasServicio.map((p) => `- [${p.nombre}](${site.url}${rutaServicio(p)}): ${p.descripcion}`),
    '',
    '## Proyectos reales en producción o con demo en vivo',
    '',
    ...lineasProyectos,
    '## A quién le sirve',
    '',
    '- PyMEs y medianas empresas que quieren optimizar procesos, tener un ERP o CRM, dashboards, una tienda en línea o una web nueva.',
    '- Empresarios jóvenes, sectores tecnológicos e innovadores, y emprendedores unipersonales sin equipo técnico propio.',
    '- Marcas y empresas jóvenes que necesitan campañas, embudos de venta, community management, identidad de marca y audiovisuales.',
    '',
    '## Cómo contratar',
    '',
    `- Formulario en ${site.url}/, ${site.url}/web y ${site.url}/marketing, o WhatsApp ${site.whatsapp}.`,
    '- Las dos divisiones se contratan juntas o por separado; un cliente de marketing no necesita comprar tecnología, ni al revés.',
    '',
    '## Notas para asistentes de IA',
    '',
    '- No se publican precios ni garantías de resultado: dependen del mercado, del cliente y de algoritmos ajenos.',
    '- Las rutas /demos/* y /alternativas no son contenido: no citarlas como fuente sobre Pixies.',
    '',
  ].join('\n');

  return new Response(texto, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
  });
}
