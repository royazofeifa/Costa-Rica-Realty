import { cache } from "react";

const fallbackRate = Number(process.env.EXCHANGE_RATE_CRC_PER_USD ?? 520);

function bccrDate(date: Date) {
  return new Intl.DateTimeFormat("es-CR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Costa_Rica",
  }).format(date);
}

function parseBccrValue(xml: string) {
  const matches = Array.from(xml.matchAll(/<NUM_VALOR>([\d.]+)<\/NUM_VALOR>/g));
  const last = matches.at(-1);
  return last ? Number(last[1]) : null;
}

export const getExchangeRate = cache(async () => {
  const email = process.env.BCCR_EMAIL;
  const token = process.env.BCCR_TOKEN;
  if (!email || !token) return fallbackRate;

  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - 7);

  const params = new URLSearchParams({
    Indicador: "318",
    FechaInicio: bccrDate(start),
    FechaFinal: bccrDate(end),
    Nombre: "Costa Rica Realty",
    SubNiveles: "N",
    CorreoElectronico: email,
    Token: token,
  });

  try {
    const response = await fetch(
      `https://gee.bccr.fi.cr/Indicadores/Suscripciones/WS/wsindicadoreseconomicos.asmx/ObtenerIndicadoresEconomicosXML?${params}`,
      { next: { revalidate: 3600 } },
    );
    if (!response.ok) return fallbackRate;
    const xml = await response.text();
    return parseBccrValue(xml) ?? fallbackRate;
  } catch {
    return fallbackRate;
  }
});
