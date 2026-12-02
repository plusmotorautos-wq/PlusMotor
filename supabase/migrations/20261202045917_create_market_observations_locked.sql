create table public.market_observations (
 id uuid primary key default gen_random_uuid(),
 legacy_kaizen_id uuid unique,
 make text not null, model text not null, model_year integer, variant text, km integer, city text,
 kind text not null, price_clp integer, observed_on date not null, source text not null, source_url text,
 listing_key text, days_listed integer, verified boolean not null default false, validated_on date, fiscal_year integer,
 original_created_at timestamptz, imported_at timestamptz not null default now()
);
alter table public.market_observations enable row level security;
revoke all on table public.market_observations from public, anon, authenticated;
create index market_observations_model_date_idx on public.market_observations(make,model,model_year,observed_on desc);
comment on table public.market_observations is 'Commercial evidence; imported from Kaizen preserving provenance and validation. No client access before explicit authorization. Raw price can be missing or zero; exclude nonpositive prices from comparables.';
