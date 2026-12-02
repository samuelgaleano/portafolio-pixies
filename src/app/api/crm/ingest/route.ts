import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { crmConfig } from '@/lib/crm/config';
import { derivarScore, sanitizeCrmField, validateCrmLead, type CrmLeadInput } from '@/lib/crm/lead';
import { createRateLimiter } from '@/lib/rate-limit';

// POST /api/crm/ingest — punto de entrada único para CUALQUIER fuente externa de leads
// que no sea el formulario del portafolio (que sigue yendo a /api/leads sin cambios):
// un scraper propio de LinkedIn, un import puntual, u otra herramienta futura. Reenvía
// al MISMO Apps Script que ya recibe los leads del formulario — un solo Sheet, ninguna
// infraestructura nueva (decisión 2026-09-19, ver Pixies/_core/CRM.md §7).
//
// Nunca expone LEADS_SECRET al llamador — solo conoce CRM_INGEST_API_KEY, un secreto
// propio que se puede rotar sin tocar el Apps Script (mismo patrón de "secreto propio
// por consumidor" que ya separa LEADS_SECRET de cualquier otra cosa).

const limiter = createRateLimiter(60_000, 20);

// Comparación en tiempo constante: se comparan los SHA-256 (misma longitud siempre), así ni
// el tiempo de respuesta ni el largo de la llave dan pistas.
const sha = (v: string) => createHash('sha256').update(v).digest();
const llaveValida = (auth: string | null, llave: string) =>
  timingSafeEqual(sha(auth ?? ''), sha(`Bearer ${llave}`));

export function __resetRateLimit() {
  limiter.reset();
}

export async function POST(req: Request): Promise<NextResponse> {
  const cfg = crmConfig();
  if (!cfg) {
    console.error('[crm/ingest] LEADS_WEBHOOK_URL / LEADS_SECRET / CRM_INGEST_API_KEY sin configurar');
    return NextResponse.json({ error: 'config' }, { status: 503 });
  }

  // el límite va ANTES de la llave: los intentos con llave incorrecta también cuentan
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (limiter.isLimited(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 });

  if (!llaveValida(req.headers.get('authorization'), cfg.ingestApiKey)) {
    return NextResponse.json({ error: 'auth' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'validacion', campos: ['body'] }, { status: 400 });
  }

  const valid = validateCrmLead(body);
  if (!valid.ok) return NextResponse.json({ error: 'validacion', campos: valid.campos }, { status: 400 });
  const lead = body as CrmLeadInput;

  const upstream = await fetch(cfg.webhookUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      secret: cfg.webhookSecret,
      nombre: sanitizeCrmField(lead.nombre.trim()),
      contacto: sanitizeCrmField(lead.contacto.trim()),
      empresa: sanitizeCrmField(lead.empresa ?? ''),
      tipoProyecto: '', // solo lo usa el formulario web; un lead de canal externo no lo trae
      mensaje: sanitizeCrmField(lead.mensaje ?? ''),
      desde: sanitizeCrmField(lead.fuente ?? lead.canal),
      userAgent: 'crm-ingest',
      canal: lead.canal,
      lineaDeServicio: sanitizeCrmField(lead.lineaDeServicio ?? ''),
      intencion: sanitizeCrmField(lead.intencion ?? ''),
      encajeIcp: sanitizeCrmField(lead.encajeIcp ?? ''),
      estado: 'Nuevo',
      score: derivarScore(lead.intencion, lead.encajeIcp),
      fuente: sanitizeCrmField(lead.fuente ?? ''),
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  // Mismo contrato que /api/leads (plan F5 §2.1, hallazgo C1): el Apps Script responde
  // SIEMPRE HTTP 200; el éxito real viene en el cuerpo {ok:true}. Un lead de scraping
  // perdido en silencio no se puede recuperar después, así que esto falla ruidoso (502),
  // nunca finge éxito.
  const data = upstream?.ok ? await upstream.json().catch(() => null) : null;
  if (!data?.ok) return NextResponse.json({ error: 'guardado' }, { status: 502 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
