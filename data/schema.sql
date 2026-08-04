create table if not exists properties (
  id integer primary key autoincrement,
  slug text not null unique,
  province text not null,
  zone text not null,
  type text not null check (type in ('house', 'lot', 'farm')),
  price integer not null,
  currency text not null default 'CRC',
  area_m2 integer not null,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  status text not null default 'active',
  featured integer not null default 0,
  cover_image text not null,
  images_json text not null,
  youtube_url text not null default '',
  features_json text not null,
  translations_json text not null,
  created_at text not null default current_timestamp,
  updated_at text not null default current_timestamp
);

create index if not exists idx_properties_province on properties (province);
create index if not exists idx_properties_zone on properties (zone);
create index if not exists idx_properties_type on properties (type);
create index if not exists idx_properties_featured on properties (featured);
