// Las rutas de la demo gastan cuota de un proveedor de pago: un POST disparado por otra web
// (multipart o text/plain no hacen preflight) gastaría esa cuota con la IP de sus visitantes.
// El navegador declara el origen en Sec-Fetch-Site; curl no la manda y queda cubierto por los
// límites por IP y por día.
export function vieneDeOtroSitio(req: Request): boolean {
  const sfs = req.headers.get('sec-fetch-site');
  return !!sfs && sfs !== 'same-origin';
}
