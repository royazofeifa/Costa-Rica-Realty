import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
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
  featured: number;
  cover_image: string;
  images_json: string;
  features_json: string;
  translations_json: string;
  created_at: string;
  updated_at: string;
};

const dbDir = path.join(process.cwd(), "data");
const dbPath = path.join(dbDir, "real-estate.sqlite");
let db: DatabaseSync | null = null;

function getDb() {
  if (!db) {
    mkdirSync(dbDir, { recursive: true });
    db = new DatabaseSync(dbPath);
    const schema = readFileSync(path.join(dbDir, "schema.sql"), "utf8");
    db.exec(schema);
    seedIfNeeded(db);
    migrateUsdPricesToCrc(db);
  }
  return db;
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

function toRecord(row: PropertyRow): PropertyRecord {
  const translations = JSON.parse(row.translations_json);
  for (const locale of locales) {
    translations[locale] ??= translations.es;
  }
  return {
    id: row.id,
    slug: row.slug,
    province: row.province,
    zone: row.zone,
    type: row.type,
    price: row.price,
    currency: row.currency,
    areaM2: row.area_m2,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    status: row.status,
    featured: Boolean(row.featured),
    coverImage: row.cover_image,
    images: JSON.parse(row.images_json),
    features: JSON.parse(row.features_json),
    translations,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function insertProperty(database: DatabaseSync, property: PropertyInput) {
  database
    .prepare(
      `insert into properties (
        slug, province, zone, type, price, currency, area_m2, bedrooms, bathrooms, status,
        featured, cover_image, images_json, features_json, translations_json
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      JSON.stringify(property.features),
      JSON.stringify(property.translations),
    );
}

export function listProperties(filters?: {
  province?: string;
  zone?: string;
  type?: string;
  includeInactive?: boolean;
}) {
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

export function listFeaturedProperties() {
  const rows = getDb()
    .prepare("select * from properties where featured = 1 and status = 'active' order by id asc")
    .all() as PropertyRow[];
  return rows.map(toRecord);
}

export function getPropertyBySlug(slug: string) {
  const row = getDb().prepare("select * from properties where slug = ?").get(slug) as PropertyRow | undefined;
  return row ? toRecord(row) : null;
}

export function getPropertyById(id: number) {
  const row = getDb().prepare("select * from properties where id = ?").get(id) as PropertyRow | undefined;
  return row ? toRecord(row) : null;
}

export function saveProperty(property: PropertyInput) {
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
        features_json = ?, translations_json = ?, updated_at = current_timestamp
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
      JSON.stringify(property.features),
      JSON.stringify(property.translations),
      property.id,
    );
}

export function deleteProperty(id: number) {
  getDb().prepare("delete from properties where id = ?").run(id);
}
