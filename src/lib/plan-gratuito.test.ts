import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import robots from '@/app/robots';
import nextConfig from '../../next.config';

// Guardias del plan gratuito de Vercel: si alguien las quita, la cuota se gasta en silencio.
const leer = (ruta: string) => readFileSync(join(process.cwd(), ruta), 'utf8');

describe('límites del plan gratuito', () => {
  test('ningún enlace del pie precarga (sale en todas las páginas)', () => {
    const pie = leer('src/components/layout/Footer.tsx');
    const enlaces = pie.match(/<Link\b[^>]*/g) ?? [];
    expect(enlaces.length).toBeGreaterThan(0);
    for (const e of enlaces) expect(e).toContain('prefetch={false}');
  });

  test('las imágenes optimizadas se cachean al menos 30 días', () => {
    expect(nextConfig.images?.minimumCacheTTL).toBeGreaterThanOrEqual(30 * 86_400);
  });

  test('los rastreadores no entran a los proxies de demo ni a la API', () => {
    const reglas = [robots().rules].flat();
    for (const r of reglas) expect(r.disallow).toEqual(expect.arrayContaining(['/api/', '/pos-demo', '/erp-demo']));
  });

  test('no hay middleware: ejecutaría código en cada petición', () => {
    for (const f of ['middleware.ts', 'src/middleware.ts', 'proxy.ts', 'src/proxy.ts']) {
      expect(() => leer(f)).toThrow();
    }
  });
});
