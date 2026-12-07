// Avisa a Bing, Yandex y demás buscadores de IndexNow de las URLs del sitemap, después de un
// despliegue con contenido nuevo:  node scripts/indexnow.mjs
// La clave NO es un secreto: el protocolo exige publicarla en public/<clave>.txt.
import { readFile } from 'node:fs/promises';

const SITIO = 'https://www.pixiesdesigngroup.com';
const CLAVE = 'c8eb9977a92cf6aaa85a95b5fe86909b';

// Las URLs salen del sitemap del sitio en vivo; si Vercel está retando a esta IP, se usa el
// sitemap del último `npm run build` (mismas rutas). La clave la comprueba IndexNow por su lado.
const vivo = await fetch(`${SITIO}/sitemap.xml`).catch(() => null);
const xml = vivo?.ok
  ? await vivo.text()
  : (await readFile(new URL('../.next/server/app/sitemap.xml.body', import.meta.url), 'utf8'))
      .replace(/<loc>https?:\/\/[^/<]+/g, `<loc>${SITIO}`);
if (!vivo?.ok) console.log(`El sitio respondió ${vivo?.status ?? 'sin conexión'}: se usa el sitemap local`);
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error('sitemap sin URLs: no se envía nada');

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITIO).host, key: CLAVE, keyLocation: `${SITIO}/${CLAVE}.txt`, urlList }),
});
console.log(`IndexNow: HTTP ${r.status} para ${urlList.length} URLs`);
if (!r.ok) process.exitCode = 1;
