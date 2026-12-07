import type { NextConfig } from 'next';

// Origen del backend del POS dockerizado. En local, el contenedor expone :8080;
// en producción se define POS_DEMO_ORIGIN con el subdominio/host de la demo.
const POS_DEMO_ORIGIN = process.env.POS_DEMO_ORIGIN || 'http://localhost:8080';
// Origen del backend del ERP dockerizado (mismo patrón que el POS). En local :8082.
const ERP_DEMO_ORIGIN = process.env.ERP_DEMO_ORIGIN || 'http://localhost:8082';

const UN_DIA = 86_400;

const nextConfig: NextConfig = {
  // Plan gratuito: 5.000 transformaciones de imagen al mes. El TTL por defecto de Next 16 es de
  // 4 horas; con 31 días cada variante se transforma una vez, no varias veces al día.
  images: { minimumCacheTTL: 31 * UN_DIA },

  // El contenido MDX se procesa con next-mdx-remote en runtime de build (lib/posts.ts),
  // no via @next/mdx: los posts viven en src/content/posts como archivos, no como rutas.

  // Proxy same-origin de la demo del POS: el portafolio sirve el POS bajo /pos-demo,
  // así el iframe es del mismo origen (cookies de sesión first-party = login estable) y
  // la demo se prueba embebida dentro del portafolio. El POS genera sus enlaces con
  // BASE_URL=/pos-demo (POS_BASE_PATH), que casan con esta reescritura.
  async rewrites() {
    return [
      { source: '/pos-demo/:path*', destination: `${POS_DEMO_ORIGIN}/:path*` },
      // Mismo esquema para el ERP: se sirve same-origin bajo /erp-demo. La app usa
      // enlaces relativos, así que resuelven bajo este prefijo; el iframe queda del
      // mismo origen y satisface X-Frame-Options SAMEORIGIN / CSP frame-ancestors 'self'.
      { source: '/erp-demo/:path*', destination: `${ERP_DEMO_ORIGIN}/:path*` },
    ];
  },

  // Cabeceras de seguridad base para todo el sitio (Vercel ya añade HSTS). SAMEORIGIN
  // no rompe las demos: las embebidas son same-origin (proxy /pos-demo · /erp-demo) y la
  // del TV es un iframe cross-origin cuyo permiso lo da el propio servicio, no esta cabecera.
  // Se omite un CSP completo a propósito: GSAP, estilos/So inline y los iframes de demo
  // exigirían una política amplia que da falsa seguridad; mejor las cabeceras de alto valor.
  async headers() {
    return [
      // Sin esto, public/ sale con max-age=0 y el navegador revalida cada archivo en cada visita.
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: `public, max-age=${365 * UN_DIA}, immutable` }] },
      {
        source: '/:carpeta(proyectos|audio|samuel)/:path*',
        headers: [{ key: 'Cache-Control', value: `public, max-age=${7 * UN_DIA}, stale-while-revalidate=${30 * UN_DIA}` }],
      },
      {
        // todas las rutas MENOS los proxies de demo (/pos-demo, /erp-demo): esos contenedores
        // traen sus propias cabeceras (el ERP, ISO 27001) y duplicarlas podría romper el iframe.
        source: '/((?!pos-demo|erp-demo).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Equivalente moderno de X-Frame-Options (que está deprecado): impide que el
          // portafolio sea embebido por terceros. Solo frame-ancestors, NO una CSP
          // completa —eso rompería GSAP/estilos inline/iframes de demo, por eso se limita
          // a esta directiva de alto valor que no tiene efectos colaterales.
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
