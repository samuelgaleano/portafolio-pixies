// Modelo de Lead del CRM de Pixies (Pixies/_core/CRM.md §5). Mismo patrón que
// src/lib/leads.ts: validación pura, sin dependencias, usable en servidor y cliente.

export const CANALES = [
  'web',
  'linkedin-dm',
  'linkedin-comentario',
  'whatsapp-directo',
  'referido',
  'scraping-externo',
] as const;
export type Canal = (typeof CANALES)[number];

export const LINEAS_DE_SERVICIO = [
  'paginas-web',
  'erp-y-sistemas',
  'analisis-de-datos',
  'ia-y-automatizacion',
  'ciberseguridad',
] as const;
export type LineaDeServicio = (typeof LINEAS_DE_SERVICIO)[number];

export const INTENCIONES = ['alta', 'media', 'baja'] as const;
export type Intencion = (typeof INTENCIONES)[number];

export const ENCAJES = ['bueno', 'dudoso', 'no-encaja'] as const;
export type EncajeIcp = (typeof ENCAJES)[number];

export const SCORES = ['caliente', 'tibio', 'frio'] as const;
export type Score = (typeof SCORES)[number];

export interface CrmLeadInput {
  nombre: string;
  contacto: string; // email, teléfono, o usuario de LinkedIn
  canal: Canal;
  empresa?: string;
  lineaDeServicio?: LineaDeServicio;
  mensaje?: string;
  intencion?: Intencion;
  encajeIcp?: EncajeIcp;
  fuente?: string; // libre, para auditar de qué corrida/búsqueda salió (ej. un scraper)
}

export type CrmLeadValidation = { ok: true } | { ok: false; campos: string[] };

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v: string) => /^\+?\d{7,15}$/.test(v.replace(/[\s\-()]/g, ''));

// Campos de texto libre: si vienen, deben ser string. Un número u objeto no se coacciona en
// silencio (llegaría a la hoja como "[object Object]"): se rechaza con 400.
const CAMPOS_TEXTO = ['empresa', 'mensaje', 'fuente'] as const;

export function validateCrmLead(input: unknown): CrmLeadValidation {
  // un cuerpo null, un array o un primitivo no es un lead: 400, nunca un TypeError (500)
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, campos: ['body'] };
  }
  const p = input as Partial<CrmLeadInput>;
  const campos: string[] = [];
  for (const c of CAMPOS_TEXTO) {
    if (p[c] !== undefined && typeof p[c] !== 'string') campos.push(c);
  }
  const nombre = str(p.nombre).trim();
  if (nombre.length < 2 || nombre.length > 80) campos.push('nombre');
  const contacto = str(p.contacto).trim();
  // el contacto de un lead de LinkedIn puede ser solo un @usuario, no siempre email/teléfono
  if (contacto.length < 2 || contacto.length > 120) campos.push('contacto');
  if (!CANALES.includes(p.canal as Canal)) campos.push('canal');
  if (typeof p.empresa === 'string' && p.empresa.length > 120) campos.push('empresa');
  if (p.lineaDeServicio !== undefined && !LINEAS_DE_SERVICIO.includes(p.lineaDeServicio as LineaDeServicio)) {
    campos.push('lineaDeServicio');
  }
  if (typeof p.mensaje === 'string' && p.mensaje.length > 1000) campos.push('mensaje');
  if (p.intencion !== undefined && !INTENCIONES.includes(p.intencion as Intencion)) campos.push('intencion');
  if (p.encajeIcp !== undefined && !ENCAJES.includes(p.encajeIcp as EncajeIcp)) campos.push('encajeIcp');
  if (typeof p.fuente === 'string' && p.fuente.length > 200) campos.push('fuente');
  // sin duplicados si un campo falla por tipo y por largo
  return campos.length ? { ok: false, campos: [...new Set(campos)] } : { ok: true };
}

// Tabla 3×3 de CRM.md §5. Sin intención o encaje asignado todavía (lead crudo, recién
// llegado) el score por defecto es "frio": no se sobreestima un lead sin calificar.
export function derivarScore(intencion?: Intencion, encajeIcp?: EncajeIcp): Score {
  if (intencion === 'alta' && encajeIcp === 'bueno') return 'caliente';
  if (intencion === 'alta' || intencion === 'media') {
    if (encajeIcp === 'bueno' || encajeIcp === 'dudoso') return 'tibio';
  }
  return 'frio';
}

export function contactoEsEmail(contacto: string): boolean {
  return isEmail(contacto);
}
export function contactoEsTelefono(contacto: string): boolean {
  return isPhone(contacto);
}

// Misma protección que sanitizeForSheet en src/lib/leads.ts: todo lead de este endpoint
// también termina en la hoja de Samuel vía el mismo Apps Script.
export function sanitizeCrmField(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
}
