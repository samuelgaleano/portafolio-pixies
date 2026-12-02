// Configuración global del sitio: identidad y datos de contacto usados en todo el portafolio.

// El dominio se resuelve en este orden:
//  1. NEXT_PUBLIC_SITE_URL  → cuando haya un dominio propio, se define esta variable.
//  2. La URL de producción que asigna la plataforma de despliegue (fallback automático).
//  3. localhost en desarrollo.
// Así el sitio funciona bien sin dominio definido y basta una variable para cambiarlo.
const resolvedUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:3000';

// grupo-y-marketing (2026-09-21): el dominio es el GRUPO. `name` es la organización madre
// (OG siteName y Organization en JSON-LD); las dos divisiones cuelgan como subOrganization.
export const site = {
  name: 'Pixies Design Group',
  url: resolvedUrl,
  divisiones: [
    { name: 'Pixies Digital Web Design', path: '/web' },
    { name: 'Pixies Creative', path: '/marketing' },
  ],
  ciudad: 'Bogotá',
  pais: 'CO',
  fundacion: '2025-01',
  whatsapp: '+573012679392',
  email: 'samuel.galeano.alvis@gmail.com',
  social: {
    github: 'https://github.com/samuelgaleano',
    linkedin: 'https://www.linkedin.com/in/samuel-galeano-1a65bb241/',
    instagram: '', // sin cuenta pública por ahora: el footer la oculta cuando está vacía
  },
} as const;

// Catálogo de servicios: UNA lista que alimenta el JSON-LD (OfferCatalog) y /llms-full.txt.
// Sin precios ni promesas de resultado: lo que se compra y dónde está la evidencia.
export interface Servicio {
  division: 'web' | 'creative';
  nombre: string;
  descripcion: string;
}

export const servicios: readonly Servicio[] = [
  { division: 'web', nombre: 'Páginas web y landing pages', descripcion: 'Sitios corporativos y landings con dominio propio, captura de leads, cabeceras de seguridad y SEO técnico.' },
  { division: 'web', nombre: 'Tiendas en línea y catálogos', descripcion: 'E-commerce y catálogos con carrito, pasarela de pagos, panel de administración e inventario propio.' },
  { division: 'web', nombre: 'ERP y sistemas a la medida', descripcion: 'Software de gestión con módulos, roles y permisos, e integraciones con lo que la empresa ya usa.' },
  { division: 'web', nombre: 'Análisis y visualización de datos', descripcion: 'Pipelines reproducibles, modelos, tableros e informes, de datos crudos a decisiones.' },
  { division: 'web', nombre: 'IA y automatización', descripcion: 'Agentes, asistentes y flujos automáticos que ejecutan procesos reales, como transcripción, chatbots de WhatsApp y automatización de tareas.' },
  { division: 'web', nombre: 'Ciberseguridad de aplicaciones', descripcion: 'Auditoría y endurecimiento de aplicaciones web, con hallazgos corregidos y documentados.' },
  { division: 'creative', nombre: 'Campañas en redes y community management', descripcion: 'Concepto, estrategia de contenido, parrilla mensual, piezas y comunidad en Instagram, TikTok, LinkedIn, YouTube y Facebook.' },
  { division: 'creative', nombre: 'Publicidad pagada por datos', descripcion: 'Plan de medios y campañas en Meta, Google, LinkedIn y TikTok, medidas contra el margen real del producto.' },
  { division: 'creative', nombre: 'Contenido y video', descripcion: 'Guion, producción, edición, motion y adaptación de piezas por formato.' },
  { division: 'creative', nombre: 'SEO, contenidos y visibilidad en IA', descripcion: 'Auditoría, arquitectura de sitio, datos estructurados, llms.txt y presencia en respuestas de asistentes de IA.' },
  { division: 'creative', nombre: 'Marca e identidad', descripcion: 'Naming, logotipo, sistema visual, manual de marca y aplicación física.' },
] as const;
