import { es } from '@/i18n/es';

// Una página por servicio: es lo que alguien escribe en Google o le pregunta a un asistente de
// IA ("páginas web en Bogotá", "ERP a la medida para mi pyme"). Reglas: solo hechos que ya
// están en el portafolio (proyectos, demos, copy aprobado), sin precios ni cifras nuevas y sin
// promesas de resultado. Web habla en primera persona (la voz del ingeniero); Creative, como
// división, reutiliza el copy aprobado de es.ts para no tener dos versiones de lo mismo.
export interface PaginaServicio {
  slug: string;
  division: 'web' | 'creative';
  nombre: string;
  /** <title>, máx. 60 caracteres */
  titulo: string;
  /** meta description, máx. 165 caracteres */
  descripcion: string;
  h1: string;
  intro: string;
  paraQuien: string;
  incluye: string[];
  evidencia: { texto: string; href: string }[];
  limite: string;
  preguntas: { q: string; a: string }[];
  /** valor del select del formulario de contacto */
  tipoProyecto: string;
  /** origen que viaja con el lead */
  desde: string;
}

export const rutaServicio = (p: Pick<PaginaServicio, 'division' | 'slug'>) =>
  `/${p.division === 'web' ? 'web' : 'marketing'}/servicios/${p.slug}`;

export const pasosWeb = [
  'Me cuentas el proceso o lo que quieres vender, con tus palabras.',
  'Escribo el alcance y la cotización: qué entra, qué no y qué necesito de ti.',
  'Apruebas la arquitectura y el diseño antes de que se escriba el código.',
  'Construyo, pruebo y despliego; te entrego lo que quedó funcionando y cómo usarlo.',
];

export const pasosCreative = [
  'Nos cuentas la marca, a quién le vendes y qué quieres lograr.',
  'Proponemos objetivos, alcance y concepto.',
  'Nada se produce sin la aprobación del paso anterior.',
  'Publicamos, medimos y ajustamos con los datos a la vista.',
];

const preguntaComunWeb = {
  q: '¿Trabajas solo en Bogotá?',
  a: 'No. La base es Bogotá, pero el trabajo es remoto y con alcance global.',
};

const web: PaginaServicio[] = [
  {
    slug: 'paginas-web',
    division: 'web',
    nombre: 'Páginas web y landing pages',
    titulo: 'Páginas web y landing pages en Bogotá | Pixies',
    descripcion:
      'Diseño y construyo páginas web y landings con dominio propio, captura de leads, SEO técnico y seguridad. Mira sitios reales en producción antes de contratar.',
    h1: 'Páginas web que consiguen contactos, no solo visitas',
    intro:
      'Construyo sitios corporativos y landing pages con una acción clara: que te escriban, te compren o agenden. Salen con dominio propio, medición y las cabeceras de seguridad configuradas a mano.',
    paraQuien: 'PyMEs, marcas nuevas y profesionales que necesitan una web que responda por el negocio y se pueda medir.',
    incluye: [
      'Diseño y desarrollo a la medida, pensado primero para el celular',
      'Formulario o WhatsApp que registra cada contacto y su origen',
      'SEO técnico: títulos, descripciones, datos estructurados, sitemap y llms.txt',
      'Dominio propio, despliegue y cabeceras de seguridad',
    ],
    evidencia: [
      { texto: 'Xiaomi CarTech: landing de venta con pago en línea y medición para campañas', href: 'https://xiaomicartech.com.co/' },
      { texto: 'Specifinance: sitio con diagnóstico que captura leads y mini-CRM propio', href: 'https://specifinance.com/' },
      { texto: 'Manhattan Consulting Group: landing bilingüe español/inglés', href: 'https://manhattanconsultinggroup7.com/' },
    ],
    limite: 'No garantizo posiciones en Google ni número de clientes: dejo el sitio listo para que lo encuentren y para medirlo.',
    preguntas: [
      {
        q: '¿Qué necesito para empezar?',
        a: 'Saber qué quieres que haga el visitante, tu logo y textos o ideas base. Si falta algo, lo definimos antes de cotizar.',
      },
      {
        q: '¿La web queda a mi nombre?',
        a: 'El dominio y las cuentas deben quedar a nombre de tu empresa; lo dejo así desde el inicio cuando se acuerda en la cotización.',
      },
      preguntaComunWeb,
    ],
    tipoProyecto: 'Landing page',
    desde: 'servicio-paginas-web',
  },
  {
    slug: 'tiendas-en-linea',
    division: 'web',
    nombre: 'Tiendas en línea y catálogos',
    titulo: 'Tiendas en línea y catálogos a la medida | Pixies',
    descripcion:
      'E-commerce y catálogos con carrito, pagos con pasarela colombiana, panel para administrar productos e inventario. Tiendas reales en producción.',
    h1: 'Una tienda en línea que administras sin depender de nadie',
    intro:
      'Construyo tiendas y catálogos con base de datos y panel propio: tú cambias productos, precios y fotos, y los pedidos o contactos quedan registrados.',
    paraQuien: 'Comercios, marcas de producto e inmobiliarias que quieren vender o mostrar inventario real, no una maqueta.',
    incluye: [
      'Catálogo por categorías, carrito y proceso de pago',
      'Pagos con Wompi, verificados en el servidor y no por lo que diga el navegador',
      'Panel de administración de productos, inventario y pedidos o contactos',
      'Datos listos para buscadores y asistentes de IA',
    ],
    evidencia: [
      { texto: 'ZORA Decoración y Hogar: tienda con panel, checkout y catálogo legible por IA', href: 'https://www.zorahogar.com/' },
      { texto: 'Fly & Chill: tienda con pagos y servidor propio administrado por consola', href: 'https://flyandchill.store/shop' },
      { texto: 'CIC Inmuebles: plataforma inmobiliaria con back-office propio', href: 'https://www.cicinmuebles.com/' },
      { texto: 'Gomez Alvis Real Estate: catálogo de venta y arriendo con SEO local', href: 'https://www.gomezalvis.com/' },
    ],
    limite: 'La pasarela de pagos cobra su propia comisión y exige que tu negocio cumpla sus requisitos; eso no lo controlo yo.',
    preguntas: [
      {
        q: '¿Puedo cambiar productos y precios sin programar?',
        a: 'Sí. El panel de administración es parte de la entrega.',
      },
      {
        q: '¿Qué medios de pago se pueden usar?',
        a: 'En Colombia he integrado Wompi. Otras pasarelas se evalúan en la cotización según tu caso.',
      },
      preguntaComunWeb,
    ],
    tipoProyecto: 'Catálogo / E-commerce',
    desde: 'servicio-tiendas-en-linea',
  },
  {
    slug: 'erp-a-la-medida',
    division: 'web',
    nombre: 'ERP y sistemas a la medida',
    titulo: 'ERP y software a la medida para PyMEs | Pixies',
    descripcion:
      'ERP, CRM y sistemas internos a la medida: módulos, roles y trazabilidad según cómo opera tu empresa. Prueba la demo en vivo antes de decidir.',
    h1: 'El sistema se adapta a tu operación, no al revés',
    intro:
      'Cuando la operación vive en hojas de cálculo que no se hablan, construyo el sistema que las reemplaza: inventario, ventas, producción, usuarios y permisos en un solo lugar.',
    paraQuien: 'PyMEs y medianas empresas con procesos propios que un software genérico no cubre.',
    incluye: [
      'Levantamiento del proceso real antes de escribir código',
      'Módulos con roles y permisos por usuario',
      'Trazabilidad: quién cambió qué y cuándo',
      'Integraciones con lo que la empresa ya usa',
    ],
    evidencia: [
      { texto: 'Demo en vivo del ERP (45 módulos, datos ficticios)', href: '/demos/erp' },
      { texto: 'Demo en vivo del punto de venta para restaurantes', href: '/demos/pos' },
      { texto: 'Artículo: las tablas del ERP que solo guardan quién tocó qué', href: '/samuel/posts/erp-tablas-de-historial' },
    ],
    limite: 'Un ERP no arregla un proceso que nadie ha definido: primero lo definimos y después se construye por etapas.',
    preguntas: [
      {
        q: '¿Se puede hacer por partes?',
        a: 'Sí, y es lo recomendable: se empieza por el módulo que más duele y se amplía.',
      },
      {
        q: '¿Puedo ver algo antes de contratar?',
        a: 'Sí. La demo del ERP está abierta en este sitio; se duerme cuando nadie la usa y tarda unos segundos en despertar.',
      },
      preguntaComunWeb,
    ],
    tipoProyecto: 'ERP / Software a medida',
    desde: 'servicio-erp',
  },
  {
    slug: 'analisis-de-datos',
    division: 'web',
    nombre: 'Análisis y visualización de datos',
    titulo: 'Análisis de datos y tableros para empresas | Pixies',
    descripcion:
      'Limpieza de datos, modelos, tableros e informes reproducibles en R y Python. De una base desordenada a una decisión que puedes explicar.',
    h1: 'De datos desordenados a una decisión que puedes explicar',
    intro:
      'Limpio, modelo y presento tus datos con un proceso que se puede volver a correr y da lo mismo, sin celdas que alguien mueve a mano.',
    paraQuien: 'Empresas que tienen datos en varios archivos o sistemas y no logran sacar conclusiones confiables.',
    incluye: [
      'Limpieza reproducible y documentada',
      'Análisis exploratorio y modelos cuando aportan',
      'Tableros e informes que otra persona puede leer y actualizar',
      'Un proceso documentado que otra persona puede volver a correr',
    ],
    evidencia: [
      { texto: 'Informe completo: análisis de las pruebas Saber 11 en R', href: '/proyectos/analisis-saber11' },
      { texto: 'Artículo: por qué un informe de datos tiene que poder correrse otra vez', href: '/samuel/posts/informe-de-datos-reproducible' },
    ],
    limite: 'Si los datos no alcanzan para responder la pregunta, lo digo en el informe en vez de forzar una conclusión.',
    preguntas: [
      { q: '¿Sirve si mis datos están en Excel?', a: 'Sí. Es el punto de partida más común.' },
      { q: '¿Entregas un tablero o un informe?', a: 'Depende de la decisión que quieras tomar; se define en el alcance.' },
      preguntaComunWeb,
    ],
    tipoProyecto: 'Analítica de datos',
    desde: 'servicio-datos',
  },
  {
    slug: 'ia-y-automatizacion',
    division: 'web',
    nombre: 'IA y automatización',
    titulo: 'Automatización e inteligencia artificial | Pixies',
    descripcion:
      'Agentes, chatbots de WhatsApp y automatizaciones que ejecutan procesos reales. Prueba una aplicación de IA propia funcionando en el navegador.',
    h1: 'IA que hace una tarea concreta, no una demo de chat',
    intro:
      'Automatizo trabajo repetitivo con agentes y flujos que se pueden revisar: transcribir, clasificar, responder o mover información entre sistemas.',
    paraQuien: 'Equipos pequeños y emprendedores que repiten las mismas tareas a mano cada semana.',
    incluye: [
      'Identificar qué tarea vale la pena automatizar y cuál no',
      'Agentes, asistentes o chatbots conectados a tus herramientas',
      'Límites de uso y de costo desde el primer día',
      'Revisión humana donde un error saldría caro',
    ],
    evidencia: [
      { texto: 'escuchacomprendiendo.IA: de audio a contexto citado, con demo en el navegador', href: '/aplicaciones/escuchacomprendiendo-ai' },
    ],
    limite: 'Un modelo de IA puede equivocarse: no automatizo sin control lo que no admite errores.',
    preguntas: [
      {
        q: '¿Cuánto cuesta operar una automatización con IA?',
        a: 'Depende del volumen y del proveedor. Se estima antes de construir y se le ponen topes.',
      },
      { q: '¿Haces chatbots de WhatsApp?', a: 'Sí, con las condiciones y costos que impone la plataforma de WhatsApp Business.' },
      preguntaComunWeb,
    ],
    tipoProyecto: 'IA',
    desde: 'servicio-ia',
  },
  {
    slug: 'ciberseguridad',
    division: 'web',
    nombre: 'Ciberseguridad de aplicaciones',
    titulo: 'Auditoría de seguridad de aplicaciones web | Pixies',
    descripcion:
      'Reviso tu aplicación web, explico los riesgos con evidencia y corrijo los hallazgos. Endurecimiento de APIs, formularios, sesiones y dependencias.',
    h1: 'Encontrar los huecos antes de que los encuentre otro',
    intro:
      'Reviso aplicaciones web y entrego hallazgos que se pueden reproducir, con su severidad y el arreglo. No es un escaneo automático pegado en un PDF.',
    paraQuien: 'Empresas que ya tienen un sitio o sistema en producción y no saben qué tan expuesto está.',
    incluye: [
      'Revisión de formularios, APIs, sesiones, permisos y cabeceras',
      'Revisión de dependencias con vulnerabilidades conocidas',
      'Informe con severidad, evidencia y arreglo propuesto',
      'Corrección y nueva prueba de lo corregido, si lo contratas',
    ],
    evidencia: [
      { texto: 'Sistemas propios en producción con demo abierta, auditados y corregidos', href: '/web#empresarial' },
    ],
    limite:
      'Solo pruebo sistemas con autorización de su dueño. Una auditoría reduce el riesgo; no existe el sistema invulnerable.',
    preguntas: [
      { q: '¿Se cae el sitio durante la revisión?', a: 'Las pruebas que escriben datos o insisten se hacen sobre una copia, no sobre producción.' },
      { q: '¿Certificas ISO 27001?', a: 'No soy ente certificador. Puedo ayudarte a revisar y ordenar controles técnicos.' },
      preguntaComunWeb,
    ],
    tipoProyecto: 'Otro',
    desde: 'servicio-ciberseguridad',
  },
];

// Creative: mismo orden que los cinco cubos de /marketing (es.marketing.servicios.items).
const meta = [
  {
    slug: 'redes-sociales',
    titulo: 'Manejo de redes sociales y community manager | Pixies',
    descripcion:
      'Campañas en Instagram, TikTok, LinkedIn y YouTube: concepto, parrilla mensual, reels, comunidad y reporte de métricas. Pixies Creative, Bogotá.',
    h1: 'Presencia constante en redes sin armar un equipo propio',
    q: { q: '¿Garantizan seguidores o alcance?', a: 'No. Dependen del algoritmo. Garantizamos constancia, criterio y datos.' },
  },
  {
    slug: 'publicidad-pagada',
    titulo: 'Publicidad en Meta y Google por datos | Pixies',
    descripcion:
      'Plan de medios y campañas en Meta, Google, LinkedIn y TikTok, medidas con costo de adquisición y retorno contra tu margen real.',
    h1: 'Pauta que se mide contra tu margen, no contra los likes',
    q: { q: '¿Prometen un ROAS?', a: 'No. Proponemos objetivos y mostramos los datos cada semana.' },
  },
  {
    slug: 'contenido-y-video',
    titulo: 'Producción de contenido y video corto | Pixies',
    descripcion:
      'Guion, producción, edición y motion para reels, shorts, historias y carruseles, alineados con la identidad de tu marca.',
    h1: 'Video corto cada semana, sin improvisar',
    q: { q: '¿Puedo aprobar antes de que se publique?', a: 'Sí. Concepto, key visual y piezas se aprueban en ese orden.' },
  },
  {
    slug: 'seo',
    titulo: 'SEO en Colombia y visibilidad en IA | Pixies',
    descripcion:
      'Auditoría SEO, arquitectura, datos estructurados y llms.txt para que te encuentren en Google y en respuestas de ChatGPT, Perplexity o Claude.',
    h1: 'Que te encuentren en Google y en las respuestas de la IA',
    q: { q: '¿En cuánto tiempo se ven resultados?', a: 'El posicionamiento es acumulativo: se mide en meses, no en días, y nadie puede garantizar una posición.' },
  },
  {
    slug: 'marca-e-identidad',
    titulo: 'Diseño de marca e identidad visual en Bogotá | Pixies',
    descripcion:
      'Naming, logotipo, sistema visual, manual de marca y su aplicación física: papelería, señalización y avisos. Pixies Creative.',
    h1: 'Una marca que se ve igual de seria en pantalla y en la calle',
    q: { q: '¿Entregan solo los archivos?', a: 'No: la pieza física se produce e instala, no se entrega solo en PDF.' },
  },
];

const creative: PaginaServicio[] = es.marketing.servicios.items.map((item, i) => {
  const m = meta[i]!;
  return {
    slug: m.slug,
    division: 'creative',
    nombre: item.title,
    titulo: m.titulo,
    descripcion: m.descripcion,
    h1: m.h1,
    intro: `${item.ayuda} ${item.quien}`,
    paraQuien: item.paraQuien,
    incluye: [item.entrego, `Dónde se aplica: ${item.canales.join(', ')}`],
    evidencia: [{ texto: 'Casos y método de Pixies Creative', href: '/marketing' }],
    limite: item.limite,
    preguntas: [
      m.q,
      {
        q: '¿Tengo que contratar también la parte web?',
        a: 'No. Las dos divisiones se contratan juntas o por separado.',
      },
    ],
    tipoProyecto: item.title,
    desde: item.desde,
  };
});

export const paginasServicio: PaginaServicio[] = [...web, ...creative];

export const paginaServicio = (division: PaginaServicio['division'], slug: string) =>
  paginasServicio.find((p) => p.division === division && p.slug === slug);
