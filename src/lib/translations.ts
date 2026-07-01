import { locales, type Locale } from "./locales";
import type { PropertyInput, PropertyTranslation } from "./catalog";

const targetLocales = locales.filter((locale) => locale !== "es");

export type TranslationPayload = {
  title: string;
  summary: string;
  description: string;
};

export async function translateFromSpanish(input: TranslationPayload) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_TRANSLATION_MODEL ?? "gpt-5.5",
      instructions:
        "Translate real estate listing content from Spanish into English, Portuguese, French, Simplified Chinese, Russian, and Hebrew. Preserve factual meaning, prices, names, places, and tone. Return only valid JSON.",
      input: JSON.stringify({
        sourceLocale: "es",
        targetLocales,
        content: input,
      }),
      text: {
        format: {
          type: "json_schema",
          name: "property_translations",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: Object.fromEntries(
              targetLocales.map((locale) => [
                locale,
                {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    title: { type: "string" },
                    summary: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["title", "summary", "description"],
                },
              ]),
            ),
            required: targetLocales,
          },
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI translation failed with ${response.status}`);
  }

  const data = (await response.json()) as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }> }> };
  const text =
    data.output_text ??
    data.output
      ?.flatMap((item) => item.content ?? [])
      .map((content) => content.text)
      .filter(Boolean)
      .join("");

  if (!text) throw new Error("OpenAI returned no translation text");
  return JSON.parse(text) as Partial<Record<Locale, PropertyTranslation>>;
}

export function buildTranslationsFromForm(
  source: TranslationPayload,
  existing: Partial<Record<Locale, PropertyTranslation>>,
): PropertyInput["translations"] {
  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      {
        title: existing[locale]?.title || source.title,
        summary: existing[locale]?.summary || source.summary,
        description: existing[locale]?.description || source.description,
      },
    ]),
  ) as PropertyInput["translations"];
}
