-- Approx Technology website — Supabase / Postgres schema
-- Run once in the Supabase SQL editor (or `supabase db push`).
--
-- Security model:
--   * The website server talks to Postgres with the SERVICE ROLE key (server-only env var).
--   * Row Level Security is ENABLED on every table and NO policies are created,
--     so the public anon key cannot read or write anything — including customer submissions.
--   * Column names are the snake_case form of the fields in src/lib/content/schemas.ts.

create extension if not exists "pgcrypto";

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_name text not null default '',
  tagline text not null default '',
  description text not null default '',
  long_description text not null default '',
  logo text not null default '',
  image text not null default '',
  screenshots jsonb not null default '[]'::jsonb,
  video text not null default '',
  url text not null default '',
  features jsonb not null default '[]'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  status_label text not null default '',
  visual text not null default 'generic',
  cta_label text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished')),
  display_order integer not null default 0,
  show_on_homepage boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  product_id uuid null references public.products (id) on delete set null,
  image text not null default '',
  video text not null default '',
  visual text not null default 'product',
  cta_text text not null default '',
  cta_url text not null default '',
  secondary_cta_text text not null default '',
  secondary_cta_url text not null default '',
  features jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  url text not null default '',
  poster text not null default '',
  product_id uuid null references public.products (id) on delete set null,
  placement text not null default 'homepage' check (placement in ('homepage', 'product', 'case-study', 'promo')),
  autoplay boolean not null default false,
  is_placeholder boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null default 'sparkles',
  image text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.solutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null default 'sparkles',
  image text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_min numeric not null default 0,
  price_max numeric not null default 0,
  recommended_from numeric not null default 0,
  features jsonb not null default '[]'::jsonb,
  highlighted boolean not null default false,
  active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pricing_rules (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('base', 'company_size', 'platform', 'ai', 'automation', 'integration', 'design', 'maintenance', 'discount')),
  label text not null,
  description text not null default '',
  min numeric not null default 0,
  max numeric not null default 0,
  multiplier numeric not null default 1,
  percent numeric not null default 0,
  active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  industry text not null default '',
  problem text not null default '',
  solution text not null default '',
  technologies jsonb not null default '[]'::jsonb,
  description text not null default '',
  images jsonb not null default '[]'::jsonb,
  video text not null default '',
  results text not null default '',
  is_placeholder boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  type text not null default 'image' check (type in ('image', 'video', 'other')),
  size bigint not null default 0,
  alt text not null default '',
  folder text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Customer submissions & leads (never publicly readable)
-- ---------------------------------------------------------------------------

create table if not exists public.custom_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  company text not null default '',
  business_type text not null default '',
  users integer not null default 0,
  budget text not null default '',
  requirements text not null default '',
  selections jsonb not null default '{}'::jsonb,       -- pricing_rules ids chosen per category
  selection_labels jsonb not null default '{}'::jsonb, -- human-readable labels at submission time
  estimate jsonb not null default '{}'::jsonb,         -- estimate snapshot at submission time
  status text not null default 'new' check (status in ('new', 'reviewing', 'contacted', 'quoted', 'approved', 'completed', 'rejected', 'archived')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  company text not null default '',
  business_type text not null default '',
  requirement text not null default '',
  budget text not null default '',
  platform text not null default '',
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'read', 'contacted', 'archived')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null default '',
  email text not null default '',
  phone text not null default '',
  requirement text not null default '',
  budget text not null default '',
  source text not null default '',
  source_id text not null default '',  -- custom_requests.id / contact_messages.id when created from the website
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'won', 'lost')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Settings, admin sessions, rate limiting, activity
-- ---------------------------------------------------------------------------

create table if not exists public.website_settings (
  key text primary key,          -- 'site' | 'homepage' | 'pricing' | 'seeded'
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Session ids are stored as SHA-256 hashes; the raw token only exists in the admin's httpOnly cookie.
create table if not exists public.admin_sessions (
  id text primary key,
  expires_at timestamptz not null,
  ip text not null default '',
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.login_attempts (
  id text primary key,           -- hash of scope + IP
  count integer not null default 0,
  window_start timestamptz not null default now(),
  locked_until text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  collection text not null default '',
  label text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes, triggers, RLS
-- ---------------------------------------------------------------------------

create index if not exists products_status_idx on public.products (status, display_order);
create index if not exists videos_product_idx on public.videos (product_id);
create index if not exists hero_slides_product_idx on public.hero_slides (product_id);
create index if not exists custom_requests_status_idx on public.custom_requests (status, created_at desc);
create index if not exists contact_messages_status_idx on public.contact_messages (status, created_at desc);
create index if not exists leads_status_idx on public.leads (status, created_at desc);
create index if not exists admin_sessions_expires_idx on public.admin_sessions (expires_at);

do $$
declare t text;
begin
  foreach t in array array[
    'products', 'hero_slides', 'videos', 'facilities', 'solutions', 'packages', 'pricing_rules',
    'case_studies', 'media', 'custom_requests', 'contact_messages', 'leads', 'website_settings',
    'admin_sessions', 'login_attempts', 'activity'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Media bucket (public read so images/videos can be shown on the website; uploads only via the server).
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
