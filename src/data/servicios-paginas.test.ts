import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paginasServicio, rutaServicio } from './servicios-paginas';
import { PROJECT_TYPES, desdeToProjectType } from '@/lib/leads';
import sitemap from '@/app/sitemap';

describe('páginas de servicio (SEO y captación)', () => {
  test('once páginas, con rutas, títulos y descripciones únicos', () => {
    expect(paginasServicio).toHaveLength(11);
    for (const campo of [paginasServicio.map(rutaServicio), paginasServicio.map((p) => p.titulo), paginasServicio.map((p) => p.descripcion)]) {
      expect(new Set(campo).size).toBe(paginasServicio.length);
    }
  });

  test.each(paginasServicio)('$slug: metadatos que caben y formulario con un tipo válido', (p) => {
    expect(p.titulo.length).toBeLessThanOrEqual(60);
    expect(p.descripcion.length).toBeLessThanOrEqual(165);
    expect(PROJECT_TYPES).toContain(p.tipoProyecto);
    expect(p.preguntas.length).toBeGreaterThan(0);
    expect(p.desde.length).toBeLessThanOrEqual(40); // /api/leads recorta `desde` a 40
  });

  test('todas están en el sitemap y en llms.txt', () => {
    const urls = sitemap().map((u) => u.url);
    const llms = readFileSync(join(process.cwd(), 'public/llms.txt'), 'utf8');
    for (const p of paginasServicio) {
      expect(urls.some((u) => u.endsWith(rutaServicio(p)))).toBe(true);
      expect(llms).toContain(rutaServicio(p));
    }
  });

  test('un clic en un servicio de Creative preselecciona su tipo en el formulario', () => {
    expect(desdeToProjectType('creative-pauta')).toBe('Publicidad pagada por datos');
  });
});
