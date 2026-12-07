import { describe, expect, test } from 'vitest';
import { createRateLimiter } from './rate-limit';
import { validateLead } from './leads';
import { validateTranscriptForStructuring } from './escucha';
import { vieneDeOtroSitio } from './same-site';
import { POST as leads } from '@/app/api/leads/route';

const req = (headers: Record<string, string> = {}, body?: string) =>
  new Request('http://test/api', { method: 'POST', headers, body });

describe('endurecimiento de las rutas públicas (revisión 2026-12)', () => {
  test('un POST disparado por otra web se reconoce; el propio y curl pasan', () => {
    expect(vieneDeOtroSitio(req({ 'sec-fetch-site': 'cross-site' }))).toBe(true);
    expect(vieneDeOtroSitio(req({ 'sec-fetch-site': 'same-origin' }))).toBe(false);
    expect(vieneDeOtroSitio(req())).toBe(false);
  });

  test('segmentos gigantes no pasan aunque `text` sea corto', () => {
    const t = { text: 'hola', segments: [{ start: 0, end: 1, text: 'x'.repeat(50_000) }] };
    expect(validateTranscriptForStructuring(t).ok).toBe(false);
  });

  test('un mensaje que no es string se rechaza (antes saltaba el tope)', () => {
    const r = validateLead({
      nombre: 'Ana', contacto: 'ana@x.co', tipoProyecto: 'Otro', desde: 'directo',
      mensaje: ['x'.repeat(40_000)] as unknown as string,
    });
    expect(r.ok === false && r.campos).toContain('mensaje');
  });

  test.each(['null', '[]', '5'])('/api/leads con cuerpo %s responde 400, no 500', async (raw) => {
    expect((await leads(req({}, raw))).status).toBe(400);
  });

  test('el limitador sigue bloqueando después de una inundación', () => {
    const l = createRateLimiter(60_000, 3);
    for (let i = 0; i < 500; i++) l.isLimited('a');
    expect(l.isLimited('a')).toBe(true);
    expect(l.isLimited('b')).toBe(false);
  });
});
