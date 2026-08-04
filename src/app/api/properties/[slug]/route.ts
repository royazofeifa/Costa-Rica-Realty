import { getPropertyBySlug } from "@/lib/db";
import { getExchangeRate } from "@/lib/exchange";
import { corsHeaders } from "@/lib/cors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: RouteContext<"/api/properties/[slug]">) {
  const { slug } = await context.params;
  const property = await getPropertyBySlug(slug);
  if (!property) {
    return Response.json({ error: "Property not found" }, { status: 404, headers: corsHeaders(request) });
  }
  const exchangeRate = await getExchangeRate();
  return Response.json({ property, exchangeRate }, { headers: corsHeaders(request) });
}

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
