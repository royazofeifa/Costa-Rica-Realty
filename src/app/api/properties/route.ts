import { listProperties } from "@/lib/db";
import { getExchangeRate } from "@/lib/exchange";
import { corsHeaders } from "@/lib/cors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const properties = await listProperties();
  const exchangeRate = await getExchangeRate();
  return Response.json({ properties, exchangeRate }, { headers: corsHeaders(request) });
}

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
