create table if not exists properties (
  id text primary key,
  listing_id text,
  title text not null,
  location text not null,
  locality text,
  province text,
  agency text,
  agency_slug text,
  price numeric,
  currency text,
  price_display text,
  bedrooms integer,
  bathrooms integer,
  garage text,
  covered_m2 numeric,
  total_m2 numeric,
  antiquity text,
  mortgage_ready text,
  condition_state text,
  description text,
  latitude double precision,
  longitude double precision,
  published_at text,
  updated_at text,
  detail_url text,
  thumbnail text,
  badge text,
  price_change_type text,
  previous_price numeric,
  price_changed_at timestamptz,
  raw jsonb default '{}'::jsonb,
  imported_at timestamptz not null default now()
);

alter table properties add column if not exists price_change_type text;
alter table properties add column if not exists previous_price numeric;
alter table properties add column if not exists price_changed_at timestamptz;
alter table properties add column if not exists raw jsonb default '{}'::jsonb;
alter table properties add column if not exists imported_at timestamptz not null default now();

create table if not exists property_price_history (
  id bigserial primary key,
  property_id text not null references properties(id) on delete cascade,
  previous_price numeric,
  new_price numeric,
  currency text,
  change_type text not null,
  detected_at timestamptz not null default now()
);

create table if not exists scrape_runs (
  id bigserial primary key,
  source text,
  source_label text,
  reported_total integer,
  imported_count integer not null default 0,
  scraped_at timestamptz,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists properties_location_idx on properties (location);
create index if not exists properties_locality_idx on properties (locality);
create index if not exists properties_price_idx on properties (price);
create index if not exists property_price_history_property_idx
  on property_price_history (property_id, detected_at desc);
create index if not exists scrape_runs_created_at_idx
  on scrape_runs (created_at desc);
