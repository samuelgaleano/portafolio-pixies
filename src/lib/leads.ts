import { categories } from '@/data/categories';
import { es } from '@/i18n/es';

// Captación de leads (plan F5 §2.2). Validación pura: se usa en el servidor
// (frontera de confianza) y en el cliente (UX). Sin dependencias.

export interface LeadPayload {
  nombre: string;
  contacto: string; // email O teléfono
  empresa?: string;
  tipoProyecto: string;
  mensaje?: string;
  desde: string; // origen del clic
  website?: string; // honeypot
}

export type LeadValidation = { ok: true } | { ok: false; campos: string[] };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// teléfono: + opcional, 7–15 dígitos (se ignoran espacios, guiones y paréntesis)
const isPhone = (v: string) => /^\+?\d{7,15}$/.test(v.replace(/[\s\-()]/g, ''));

// Los servicios de Creative también son opciones del formulario: antes un cliente de marketing
// solo podía elegir un tipo de proyecto web u "Otro".
const TIPOS_CREATIVE = es.marketing.servicios.items.map((s) => s.title);
export const PROJECT_TYPES = [...categories.map((c) => c.projectType), ...TIPOS_CREATIVE, 'Otro'];

// La frontera recibe JSON arbitrario (curl): coercer a string antes de validar (M1).
const str = (v: unknown) => (typeof v === 'string' ? v : '');

export function validateLead(p: Partial<LeadPayload>): LeadValidation {
  const campos: string[] = [];
  // un campo opcional que llega como array u objeto saltaba los topes de longitud
  for (const c of ['empresa', 'mensaje', 'desde'] as const) {
    if (p[c] !== undefined && typeof p[c] !== 'string') campos.push(c);
  }
  const nombre = str(p.nombre).trim();
  if (nombre.length < 2 || nombre.length > 80) campos.push('nombre');
  const contacto = str(p.contacto).trim();
  // tope 120: la regex de email no limita longitud y todo esto termina en una celda del Sheet (I3)
  if (contacto.length > 120 || (!EMAIL.test(contacto) && !isPhone(contacto))) campos.push('contacto');
  if (str(p.empresa).length > 120) campos.push('empresa');
  if (!PROJECT_TYPES.includes(str(p.tipoProyecto))) campos.push('tipoProyecto');
  if (str(p.mensaje).length > 1000) campos.push('mensaje');
  return campos.length ? { ok: false, campos: [...new Set(campos)] } : { ok: true };
}

// Anti-inyección de fórmulas en Google Sheets. Todo lead termina en una celda de la hoja
// de Samuel; un valor que empieza por = + - @ (o tab/retorno) lo interpreta Sheets como
// FÓRMULA al abrirla (=IMPORTXML(...), =HYPERLINK(...), etc.), lo que puede exfiltrar datos
// o ejecutar acciones en su cuenta. Prefijar con una comilla simple lo fuerza a texto. Se
// aplica en el servidor (frontera de confianza) antes de mandar nada al Apps Script.
export function sanitizeForSheet(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
}

// wa.me exige el número sin +, espacios ni guiones. Texto con los datos del form (§8).
export function buildWhatsAppUrl(numero: string, p: Pick<LeadPayload, 'nombre' | 'tipoProyecto' | 'mensaje'>): string {
  const digits = numero.replace(/\D/g, '');
  const lineas = [
    `Hola, soy ${p.nombre}.`,
    `Me interesa: ${p.tipoProyecto}.`,
    ...(p.mensaje?.trim() ? [p.mensaje.trim()] : []),
    '(Enviado desde el portafolio de Pixies)',
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lineas.join('\n'))}`;
}

// Pre-selección del select según la sección de origen (§8). Orígenes genéricos → null.
export function desdeToProjectType(desde: string): string | null {
  return (
    categories.find((c) => c.id === desde)?.projectType ??
    es.marketing.servicios.items.find((s) => s.desde === desde)?.title ??
    null
  );
}
