import type { MetadataRoute } from 'next';
import { site } from '@/data/site';

// Crawlers de IA nombrados a propósito: queremos que citen el sitio en sus respuestas. Las
// reglas por agente reemplazan a `*` para ese agente, así que repiten lo que se bloquea.
const BUSCADORES_IA = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
];

// /pos-demo y /erp-demo son proxies a los contenedores: no son contenido y cada rastreo gasta
// transferencia del plan gratuito.
const NO_RASTREAR = ['/api/', '/pos-demo', '/erp-demo'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: NO_RASTREAR },
      { userAgent: BUSCADORES_IA, allow: ['/', '/llms.txt', '/llms-full.txt'], disallow: NO_RASTREAR },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
