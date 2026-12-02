import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { POST, __resetRateLimit } from './route';

const okUpstream = () =>
  vi.fn().mockImplementation(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));

const lead = {
  nombre: 'Ana Pérez',
  contacto: 'ana@ejemplo.com',
  canal: 'linkedin-dm',
  lineaDeServicio: 'paginas-web',
  mensaje: 'Necesito una landing',
  intencion: 'alta',
  encajeIcp: 'bueno',
  fuente: 'scraping-linkedin-2026-09',
};

function req(body: unknown, opts: { ip?: string; auth?: string } = {}) {
  return new Request('http://test/api/crm/ingest', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': opts.ip ?? '1.2.3.4',
      authorization: opts.auth ?? 'Bearer ingest-s3cr3t',
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv('LEADS_WEBHOOK_URL', 'https://script.example/exec');
  vi.stubEnv('LEADS_SECRET', 'sheet-s3cr3t');
  vi.stubEnv('CRM_INGEST_API_KEY', 'ingest-s3cr3t');
  vi.stubGlobal('fetch', okUpstream());
  __resetRateLimit();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('POST /api/crm/ingest (reenvía al mismo Apps Script que /api/leads)', () => {
  test('camino feliz: 201 y reenvía al webhook con el secret y el score derivado', async () => {
    const res = await POST(req(lead));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
    const f = fetch as ReturnType<typeof vi.fn>;
    expect(f).toHaveBeenCalledTimes(1);
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://script.example/exec');
    const sent = JSON.parse((init as RequestInit).body as string);
    expect(sent.secret).toBe('sheet-s3cr3t');
    expect(sent.nombre).toBe('Ana Pérez');
    expect(sent.canal).toBe('linkedin-dm');
    expect(sent.estado).toBe('Nuevo');
    expect(sent.score).toBe('caliente'); // alta + bueno, tabla 3x3 de CRM.md §5
  });

  test('sin Authorization correcto → 401, no llama al webhook', async () => {
    const res = await POST(req(lead, { auth: 'Bearer lo-que-sea' }));
    expect(res.status).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });

  test('LEADS_WEBHOOK_URL sin configurar → 503, falla ruidoso no silencioso', async () => {
    vi.stubEnv('LEADS_WEBHOOK_URL', '');
    const res = await POST(req(lead));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'config' });
  });

  test('canal inválido → 400 con el campo señalado, no llama al webhook', async () => {
    const res = await POST(req({ ...lead, canal: 'canal-inventado' }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'validacion', campos: ['canal'] });
    expect(fetch).not.toHaveBeenCalled();
  });

  test('scraping-externo es un canal válido', async () => {
    const res = await POST(req({ ...lead, canal: 'scraping-externo' }));
    expect(res.status).toBe(201);
  });

  test('webhook caído → 502, no 200 falso', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('boom', { status: 500 })));
    const res = await POST(req(lead));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'guardado' });
  });

  test('webhook 200 pero {ok:false} (secret desincronizado) → 502, no éxito falso', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: false, error: 'auth' }), { status: 200 }))
    );
    const res = await POST(req(lead));
    expect(res.status).toBe(502);
  });

  test('rate limit: la 21ª petición del mismo IP en la ventana → 429', async () => {
    for (let i = 0; i < 20; i++) expect((await POST(req(lead, { ip: '9.9.9.9' }))).status).toBe(201);
    expect((await POST(req(lead, { ip: '9.9.9.9' }))).status).toBe(429);
    expect((await POST(req(lead, { ip: '8.8.8.8' }))).status).toBe(201);
  });

  test.each([['null', 'null'], ['un array', '[]'], ['un número', '5'], ['un string', '"x"']])(
    'cuerpo JSON %s → 400 y no llama al webhook (nunca un 500)',
    async (_nombre, raw) => {
      const f = vi.fn();
      vi.stubGlobal('fetch', f);
      const res = await POST(
        new Request('http://test/api/crm/ingest', {
          method: 'POST',
          headers: { authorization: 'Bearer ingest-s3cr3t' },
          body: raw,
        }),
      );
      expect(res.status).toBe(400);
      expect(f).not.toHaveBeenCalled();
    },
  );

  test('empresa, mensaje o fuente que no son string → 400 con el campo señalado', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    const res = await POST(req({ ...lead, empresa: 5, mensaje: { a: 1 }, fuente: ['x'] }));
    expect(res.status).toBe(400);
    expect((await res.json()).campos).toEqual(expect.arrayContaining(['empresa', 'mensaje', 'fuente']));
    expect(f).not.toHaveBeenCalled();
  });

  test('llave de distinto largo → 401 (la comparación no explota ni filtra el largo)', async () => {
    const res = await POST(
      new Request('http://test/api/crm/ingest', {
        method: 'POST',
        headers: { authorization: 'Bearer x' },
        body: JSON.stringify(lead),
      }),
    );
    expect(res.status).toBe(401);
  });

  test('JSON malformado → 400 sin explotar', async () => {
    const bad = new Request('http://test/api/crm/ingest', {
      method: 'POST',
      headers: { authorization: 'Bearer ingest-s3cr3t' },
      body: 'no-json{{',
    });
    const res = await POST(bad);
    expect(res.status).toBe(400);
  });
});
