/**
 * Receptor de leads de Pixies → Google Sheet (plan F5 §2.1; CRM.md §3 desde 2026-09-19).
 * Lo llama el servidor de Next: /api/leads (formulario web) o /api/crm/ingest (cualquier
 * otra fuente — un scraper propio, un import puntual), ambos con JSON + secret compartido.
 * Las dos rutas escriben en la MISMA hoja: es el único CRM de Pixies, sin servidor nuevo
 * ni base de datos nueva que mantener.
 * Despliegue: crear un Sheet → Extensiones → Apps Script → pegar esto → guardar el
 * secreto en Configuración del proyecto → Propiedades del script (clave SECRET) →
 * Implementar como App web (Ejecutar como: yo, Acceso: cualquiera). La URL /exec va en
 * LEADS_WEBHOOK_URL de Vercel; SECRET debe coincidir con LEADS_SECRET.
 */

// El secreto vive en Propiedades del script (Configuración del proyecto), NO en el código:
// así el repo puede ser público sin filtrar nada. Debe ser el MISMO valor que LEADS_SECRET
// en Vercel / .env.local. Sin la propiedad definida, doPost rechaza todo (falla cerrado).
var SECRET = PropertiesService.getScriptProperties().getProperty('SECRET');

// Las 8 primeras son las que ya escribía /api/leads desde el formulario web — no se tocan,
// para no romper filas ya existentes. Las de clasificación (CRM.md §5) se agregan al final;
// llegan vacías cuando el lead es del formulario web y Samuel las llena a mano al revisar,
// igual que hoy.
var COLUMNAS = [
  'timestamp', 'nombre', 'contacto', 'empresa', 'tipoProyecto', 'mensaje', 'desde', 'userAgent',
  'canal', 'lineaDeServicio', 'intencion', 'encajeIcp', 'estado', 'score', 'fuente',
];

// Anti formula-injection: un valor que empieza con = + - @ o tab se interpretaría como
// fórmula en Sheets (=IMPORTXML exfiltra datos, =HYPERLINK phishea). El apóstrofe lo
// neutraliza sin mostrarse, y protege también un futuro export a CSV/Excel.
function safe(v) {
  var s = String(v || '');
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// Devuelve (o crea) la hoja "Leads" y se asegura de que su encabezado tenga las 15
// columnas actuales. La usan doPost (formulario web y /api/crm/ingest) y onFormSubmit
// (formulario corto de LinkedIn, CRM.md §4) — un solo lugar que sabe abrir la hoja.
function abrirHojaLeads() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Leads') || ss.insertSheet('Leads');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNAS);
  } else {
    // La hoja ya existía con columnas viejas: se completa el encabezado con las que
    // falten, sin tocar ni una fila de lo que ya hay escrito.
    var encabezado = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    if (encabezado.length < COLUMNAS.length) {
      sheet
        .getRange(1, encabezado.length + 1, 1, COLUMNAS.length - encabezado.length)
        .setValues([COLUMNAS.slice(encabezado.length)]);
    }
  }
  return sheet;
}

function doPost(e) {
  var out = ContentService.createTextOutput().setMimeType(ContentService.MimeType.JSON);

  try {
    var body = JSON.parse(e.postData.contents);

    // sin SECRET configurado, o secret que no coincide → se rechaza (no se guarda nada)
    if (!SECRET || !body.secret || body.secret !== SECRET) {
      return out.setContent(JSON.stringify({ ok: false, error: 'auth' }));
    }

    // Lock: evita filas corruptas si llegan dos leads al mismo tiempo
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      var sheet = abrirHojaLeads();
      // Un lead del formulario web no manda canal/estado -> quedan con el valor por
      // defecto de esa fuente en vez de vacíos, para no tener que rellenarlos a mano.
      sheet.appendRow([
        new Date(),
        safe(body.nombre),
        safe(body.contacto),
        safe(body.empresa),
        safe(body.tipoProyecto),
        safe(body.mensaje),
        safe(body.desde),
        safe(body.userAgent),
        safe(body.canal || 'web'),
        safe(body.lineaDeServicio),
        safe(body.intencion),
        safe(body.encajeIcp),
        safe(body.estado || 'Nuevo'),
        safe(body.score),
        safe(body.fuente),
      ]);
    } finally {
      lock.releaseLock();
    }

    return out.setContent(JSON.stringify({ ok: true }));
  } catch (err) {
    return out.setContent(JSON.stringify({ ok: false, error: 'exception' }));
  }
}

// Formulario corto de captura de LinkedIn (CRM.md §4): un activador instalable "Al
// enviar el formulario" llama a esta función con la respuesta. Escribe directo en
// "Leads" con el mismo formato que /api/leads y /api/crm/ingest — es la misma hoja,
// nunca una pestaña de respuestas aparte. Intención y encaje quedan vacíos: Samuel los
// asigna a mano al revisar (CRM.md §5), igual que un lead que llega por otro canal.
function onFormSubmit(e) {
  var v = e.namedValues;
  var mapaCanal = {
    'LinkedIn DM': 'linkedin-dm',
    'LinkedIn comentario': 'linkedin-comentario',
    'WhatsApp directo': 'whatsapp-directo',
    'Referido': 'referido',
  };
  var canalTexto = (v['Canal'] || [''])[0];
  var canal = mapaCanal[canalTexto] || 'linkedin-dm';
  var nombre = (v['Nombre'] || [''])[0];
  var contacto = (v['Contacto (usuario de LinkedIn, telefono o email)'] || [''])[0];
  var mensaje = (v['Mensaje o linea de servicio'] || [''])[0];

  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var sheet = abrirHojaLeads();
    sheet.appendRow([
      new Date(),
      safe(nombre),
      safe(contacto),
      '',
      '',
      safe(mensaje),
      'linkedin-manual',
      'form-linkedin',
      canal,
      '',
      '',
      '',
      'Nuevo',
      'frio',
      '',
    ]);
  } finally {
    lock.releaseLock();
  }
}
