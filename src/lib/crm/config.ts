// Config del endpoint de ingesta del CRM (Pixies/_core/CRM.md §3). Reusa el MISMO Apps
// Script + hoja de cálculo que ya recibe los leads del formulario web — sin servidor
// nuevo, sin base de datos nueva. Decisión 2026-09-19: se descartó Twenty self-hosted
// (Docker Compose de 4 contenedores, requería una cuenta de nube) por pedido explícito
// de Samuel de no pagar nada ni sumar infraestructura para el volumen actual.

export interface CrmConfig {
  webhookUrl: string;
  webhookSecret: string;
  ingestApiKey: string;
}

export function crmConfig(): CrmConfig | null {
  // Mismas variables que ya usa /api/leads — un solo Apps Script para las dos rutas.
  const webhookUrl = process.env.LEADS_WEBHOOK_URL;
  const webhookSecret = process.env.LEADS_SECRET;
  const ingestApiKey = process.env.CRM_INGEST_API_KEY;
  if (!webhookUrl || !webhookSecret || !ingestApiKey) return null;
  return { webhookUrl, webhookSecret, ingestApiKey };
}
