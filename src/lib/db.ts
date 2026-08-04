import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PropertyInput, PropertyRecord, PropertyStatus, PropertyType } from "./catalog";
import { seedProperties } from "./seed";
import { locales } from "./locales";

type PropertyRow = {
  id: number;
  slug: string;
  province: string;
  zone: string;
  type: PropertyType;
  price: number;
  currency: string;
  area_m2: number;
  bedrooms: number;
  bathrooms: number;
  status: PropertyStatus;
  featured: number | boolean;
  cover_image: string;
  images_json: string[] | string;
  youtube_url?: string | null;
  features_json: string[] | string;
  translations_json: Record<string, unknown> | string;
  created_at: string;
  updated_at: string;
};

const dbDir = path.join(process.cwd(), "data");
const dbPath = path.join(dbDir, "real-estate.sqlite");
let db: DatabaseSync | null = null;
let supabase: SupabaseClient | null = null;

function hasSupabaseEnv() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabase() {
  if (!hasSupabaseEnv()) return null;
  if (!supabase) {
    supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });
  }
  return supabase;
}

function getDb() {
  if (!db) {
    mkdirSync(dbDir, { recursive: true });
    db = new DatabaseSync(dbPath);
    const schema = readFileSync(path.join(dbDir, "schema.sql"), "utf8");
    db.exec(schema);
    migrateSchema(db);
    seedIfNeeded(db);
    migrateUsdPricesToCrc(db);
  }
  return db;
}

function migrateSchema(database: DatabaseSync) {
  const columns = database.prepare("pragma table_info(properties)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "youtube_url")) {
    database.prepare("alter table properties add column youtube_url text not null default ''").run();
  }
}

function seedIfNeeded(database: DatabaseSync) {
  const row = database.prepare("select count(*) as total from properties").get() as { total: number };
  if (row.total > 0) return;
  for (const property of seedProperties) {
    insertProperty(database, property);
  }
}

function migrateUsdPricesToCrc(database: DatabaseSync) {
  database.prepare("update properties set price = round(price * 520), currency = 'CRC' where currency = 'USD'").run();
}

function parseJson<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

function toRecord(row: PropertyRow): PropertyRecord {
  const translations = parseJson<PropertyRecord["translations"]>(row.translations_json as PropertyRecord["translations"] | string);
  for (const locale of locales) {
    translations[locale] ??= translations.es;
  }
  return {
    id: Number(row.id),
    slug: row.slug,
    province: row.province,
    zone: row.zone,
    type: row.type,
    price: Number(row.price),
    currency: row.currency,
    areaM2: Number(row.area_m2),
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    status: row.status,
    featured: Boolean(row.featured),
    coverImage: row.cover_image,
    images: parseJson<string[]>(row.images_json),
    youtubeUrl: row.youtube_url ?? "",
    features: parseJson<string[]>(row.features_json),
    translations,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toSupabaseRow(property: PropertyInput) {
  return {
    slug: property.slug,
    province: property.province,
    zone: property.zone,
    type: property.type,
    price: property.price,
    currency: property.currency,
    area_m2: property.areaM2,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    status: property.status,
    featured: property.featured,
    cover_image: property.coverImage,
    images_json: property.images,
    youtube_url: property.youtubeUrl,
    features_json: property.features,
    translations_json: property.translations,
  };
}

function insertProperty(database: DatabaseSync, property: PropertyInput) {
  database
    .prepare(
      `insert into properties (
        slug, province, zone, type, price, currency, area_m2, bedrooms, bathrooms, status,
        featured, cover_image, images_json, youtube_url, features_json, translations_json
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      property.slug,
      property.province,
      property.zone,
      property.type,
      property.price,
      property.currency,
      property.areaM2,
      property.bedrooms,
      property.bathrooms,
      property.status,
      property.featured ? 1 : 0,
      property.coverImage,
      JSON.stringify(property.images),
      property.youtubeUrl,
      JSON.stringify(property.features),
      JSON.stringify(property.translations),
    );
}

export async function listProperties(filters?: {
  province?: string;
  zone?: string;
  type?: string;
  includeInactive?: boolean;
}) {
  const client = getSupabase();
  if (client) {
    let query = client.from("properties").select("*").order("featured", { ascending: false }).order("created_at", {
      ascending: false,
    });
    if (!filters?.includeInactive) query = query.eq("status", "active");
    if (filters?.province) query = query.eq("province", filters.province);
    if (filters?.zone) query = query.eq("zone", filters.zone);
    if (filters?.type) query = query.eq("type", filters.type);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as PropertyRow[]).map(toRecord);
  }

  const clauses: string[] = [];
  const params: string[] = [];
  if (!filters?.includeInactive) clauses.push("status = 'active'");
  if (filters?.province) {
    clauses.push("province = ?");
    params.push(filters.province);
  }
  if (filters?.zone) {
    clauses.push("zone = ?");
    params.push(filters.zone);
  }
  if (filters?.type) {
    clauses.push("type = ?");
    params.push(filters.type);
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const rows = getDb()
    .prepare(`select * from properties ${where} order by featured desc, created_at desc, id desc`)
    .all(...params) as PropertyRow[];
  return rows.map(toRecord);
}

export async function listFeaturedProperties() {
  const client = getSupabase();
  if (client) {
    const { data, error } = await client
      .from("properties")
      .select("*")
      .eq("featured", true)
      .eq("status", "active")
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return (data as PropertyRow[]).map(toRecord);
  }

  const rows = getDb()
    .prepare("select * from properties where featured = 1 and status = 'active' order by id asc")
    .all() as PropertyRow[];
  return rows.map(toRecord);
}

export async function getPropertyBySlug(slug: string) {
  const client = getSupabase();
  if (client) {
    const { data, error } = await client.from("properties").select("*").eq("slug", slug).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toRecord(data as PropertyRow) : null;
  }

  const row = getDb().prepare("select * from properties where slug = ?").get(slug) as PropertyRow | undefined;
  return row ? toRecord(row) : null;
}

export async function getPropertyById(id: number) {
  const client = getSupabase();
  if (client) {
    const { data, error } = await client.from("properties").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toRecord(data as PropertyRow) : null;
  }

  const row = getDb().prepare("select * from properties where id = ?").get(id) as PropertyRow | undefined;
  return row ? toRecord(row) : null;
}

export async function saveProperty(property: PropertyInput) {
  const client = getSupabase();
  if (client) {
    const row = toSupabaseRow(property);
    const result = property.id
      ? await client.from("properties").update(row).eq("id", property.id)
      : await client.from("properties").insert(row);
    if (result.error) throw new Error(result.error.message);
    return;
  }

  const database = getDb();
  if (!property.id) {
    insertProperty(database, property);
    return;
  }
  database
    .prepare(
      `update properties set
        slug = ?, province = ?, zone = ?, type = ?, price = ?, currency = ?, area_m2 = ?,
        bedrooms = ?, bathrooms = ?, status = ?, featured = ?, cover_image = ?, images_json = ?,
        youtube_url = ?, features_json = ?, translations_json = ?, updated_at = current_timestamp
      where id = ?`,
    )
    .run(
      property.slug,
      property.province,
      property.zone,
      property.type,
      property.price,
      property.currency,
      property.areaM2,
      property.bedrooms,
      property.bathrooms,
      property.status,
      property.featured ? 1 : 0,
      property.coverImage,
      JSON.stringify(property.images),
      property.youtubeUrl,
      JSON.stringify(property.features),
      JSON.stringify(property.translations),
      property.id,
    );
}

export async function deleteProperty(id: number) {
  const client = getSupabase();
  if (client) {
    const { error } = await client.from("properties").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  getDb().prepare("delete from properties where id = ?").run(id);
}
