create table provinces (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table zones (
  id uuid primary key default gen_random_uuid(),
  province_id uuid not null references provinces(id) on delete cascade,
  slug text not null,
  name text not null,
  unique (province_id, slug)
);

create table properties (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  province_id uuid not null references provinces(id),
  zone_id uuid not null references zones(id),
  property_type text not null check (property_type in ('house', 'lot', 'farm')),
  price_crc numeric(14, 2) not null,
  currency text not null default 'CRC',
  area_m2 integer not null,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  status text not null default 'active',
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table property_translations (
  property_id uuid not null references properties(id) on delete cascade,
  locale text not null check (locale in ('es', 'en', 'pt', 'fr', 'zh', 'ru')),
  title text not null,
  summary text not null,
  description text not null,
  primary key (property_id, locale)
);

create table property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0,
  is_cover boolean not null default false
);

create table property_features (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  label text not null,
  sort_order integer not null default 0
);

create table exchange_rates (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'BCCR',
  crc_per_usd numeric(12, 4) not null,
  rate_date date not null,
  created_at timestamptz not null default now(),
  unique (source, rate_date)
);

create table admins (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);
