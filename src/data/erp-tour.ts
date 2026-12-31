// Recorrido guiado del ERP (§12.A: scrollytelling). El código del ERP es privado y
// aquí se muestra la DEMO con marca ficticia ("Corporación
// Andina") y datos ficticios — sin PII real. Cada paso lleva una captura real de esa
// demo por sección. repoUrl vacío a propósito (repo privado).
import type { TechId } from './tech';
import type { TourStep } from '@/components/exhibits/StepTour';

// Un paso del ERP es un paso de tour genérico (misma forma que el de analítica).
export type ErpStep = TourStep;

export interface ErpTour {
  name: string;
  tagline: string;
  repoUrl: string;
  demoUrl?: string; // demo embebida (estructura real + datos ficticios, sin PII)
  stack: TechId[];
  modules: string[]; // badges de módulos
  // gancho problema→solución para VENDER el ERP antes del recorrido técnico
  problemLead: string; // titular directo/general del dolor (lo que llama la atención)
  problemPoints: string[]; // 3-4 dolores concretos y escaneables (más visual que un párrafo)
  problem: string; // cierre de una línea que resume el dolor
  solutionLead: string; // titular directo de la solución
  solution: string;
  benefits: { k: string; v: string }[];
  steps: ErpStep[];
}

export const erpTour: ErpTour = {
  name: 'Sistema Integrado de Gestión Empresarial',
  tagline:
    'Un ERP a medida sobre 240 tablas y 39 vistas, de la cotización al despacho. Lo construí módulo a módulo, con permisos por módulo y 2FA opcional.',
  repoUrl: '', // repo privado, sin enlace público
  // Demo embebida: la página /demos/erp gatea el iframe con NEXT_PUBLIC_ERP_DEMO=on (+ ERP_DEMO_ORIGIN).
  // El enlace va SIEMPRE (Samuel r20): así las partes del ERP son oprimibles hacia el demo; si el
  // contenedor no está conectado, la página muestra un aviso amigable de "demo en preparación".
  demoUrl: '/demos/erp',
  stack: ['php', 'mysql', 'javascript'],
  modules: ['Producción', 'Comercial', 'Almacén', 'Compras', 'Calidad', 'RRHH', 'Auditoría'],
  problemLead: 'Tu operación vive en Excels que no se hablan.',
  problemPoints: [
    'Gerencia se entera de los problemas cuando ya explotaron.',
    'El inventario del sistema nunca es el inventario real.',
    'Cotizaciones y pedidos se pierden en correos y WhatsApp.',
    'Una auditoría son semanas armando papeles a mano.',
  ],
  problem: 'Cada área trabaja en su archivo y nadie ve el conjunto: se decide a ciegas.',
  solutionLead: 'Un solo sistema corre todo.',
  solution:
    'De la cotización a la factura y de la orden de producción al despacho, con permisos por rol y kardex de entradas y salidas de inventario.',
  benefits: [
    { k: '30+ módulos', v: 'producción, comercial, almacén y compras en un lugar' },
    { k: '240 tablas', v: 'con 39 vistas y 331 llaves foráneas' },
    { k: '2FA opcional', v: 'verificación en dos pasos con TOTP' },
    { k: 'Permisos por rol', v: 'cada quien ve y hace solo lo suyo' },
  ],
  steps: [
    {
      id: 'dashboard',
      title: 'Tablero y KPIs',
      business:
        'La respuesta a "¿cómo vamos?" apenas inicias sesión: órdenes activas y retrasadas, cotizaciones abiertas, alertas de stock y PQR, en una sola pantalla. Sin perseguir a cada área ni exportar nada a Excel — y con un buscador (Ctrl+K) para saltar a cualquier módulo.',
      tech: 'PHP 8 con patrón página↔API por módulo: el frontend consume ~45 endpoints api_*.php por fetch, con PDO y sentencias preparadas. Cada rol ve solo los módulos que le tocan.',
      screenshot: '/proyectos/erp/dashboard.webp',
      alt: 'Tablero principal del ERP con los KPIs del negocio y la grilla de módulos por área',
    },
    {
      id: 'produccion',
      title: 'Producción y Gantt',
      business:
        'Cada pedido se vuelve una orden de producción con fechas, áreas y responsables en un Gantt vivo. El jefe de planta ve qué se retrasa ANTES de que el cliente llame, y cada avance queda trazado por área y operario — con un portal aparte para que el operario reporte desde el piso.',
      tech: '240 tablas InnoDB con 331 llaves foráneas y 53 triggers. Los consecutivos de cotización y de orden de pedido los generan triggers, y el número de orden tiene llave única.',
      screenshot: '/proyectos/erp/produccion.webp',
      alt: 'Módulo de producción con diagrama de Gantt y las órdenes de producción activas',
    },
    {
      id: 'comercial',
      title: 'Comercial y cotizaciones',
      business:
        'Cada cotización tiene estado, versión y responsable, ligada a su cliente y sus tareas. El comercial sabe qué está por vencer y qué, ya aprobado, pasa directo a producción — nada vive en el correo de una sola persona.',
      tech: 'Módulos página↔API (api_comercial, api_cotizaciones, api_crm) por fetch, con estados y consecutivos controlados en el servidor; CRM y embudo de negocios integrados al flujo.',
      screenshot: '/proyectos/erp/comercial.webp',
      alt: 'Módulo comercial con el listado de cotizaciones, clientes y los KPIs de ventas',
    },
    {
      id: 'almacen',
      title: 'Almacén e inventario',
      business:
        'Se acaba el "creí que había": entradas, salidas, conversiones y solicitudes dejan rastro, y el kardex guarda el stock antes y después. Producción pide material desde su módulo y almacén despacha con soporte — sin faltantes sorpresa ni compras dobles.',
      tech: 'El kardex guarda cada entrada y salida con el stock antes y después y la fecha. Al crear una salida de almacén, la fila del material se bloquea (FOR UPDATE) dentro de la transacción. En todo el sistema hay 20 tablas *_historial.',
      screenshot: '/proyectos/erp/almacen.webp',
      alt: 'Módulo de almacén con control de inventario, entradas, salidas y solicitudes',
    },
    {
      id: 'auditoria',
      title: 'Auditoría y seguridad',
      business:
        'La respuesta a "¿quién hizo esto?": cada acceso queda con IP y fecha, las acciones sobre usuarios con quién las hizo, y cada cambio de precio base con el valor anterior y el nuevo. El registro de accesos se exporta a CSV, y los permisos por rol limitan quién puede hacer qué.',
      tech: 'Login por sesión con bcrypt, 2FA TOTP opcional con secreto cifrado AES-256-GCM, CSRF centralizado, CORS con lista blanca y cabeceras CSP/HSTS.',
      screenshot: '/proyectos/erp/auditoria.webp',
      alt: 'Panel de auditoría general del ERP: registro de accesos, eventos de seguridad y tendencia',
    },
  ],
};
