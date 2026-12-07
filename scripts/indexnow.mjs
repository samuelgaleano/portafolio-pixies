// Avisa a Bing, Yandex y demás buscadores de IndexNow de las URLs del sitemap, después de un
// despliegue con contenido nuevo:  node scripts/indexnow.mjs
// La clave NO es un secreto: el protocolo exige publicarla en public/<clave>.txt.
const SITIO = 'https://www.pixiesdesigngroup.com';
const CLAVE = 'c8eb9977a92cf6aaa85a95b5fe86909b';

const xml = await fetch(`${SITIO}/sitemap.xml`);
if (!xml.ok) throw new Error(`sitemap.xml respondió ${xml.status}: no se envía nada`);
const urlList = [...(await xml.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const prueba = await fetch(`${SITIO}/${CLAVE}.txt`);
if (!prueba.ok || (await prueba.text()).trim() !== CLAVE) throw new Error('la clave no está publicada todavía');

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITIO).host, key: CLAVE, keyLocation: `${SITIO}/${CLAVE}.txt`, urlList }),
});
console.log(`IndexNow: HTTP ${r.status} para ${urlList.length} URLs`);
if (!r.ok) process.exitCode = 1;
