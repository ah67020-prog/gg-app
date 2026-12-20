-- A-H Grass & Silage (گھاس اینڈ سائیلیج) — Supabase PostgreSQL Schema
-- Paste and run this file in your Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- 1. Products catalog
create table if not exists public.products (
  id text primary key,
  category text not null check (category in ('silage', 'road_grass', 'green_grass', 'dry_fodder')),
  name_en text not null,
  name_ur text not null,
  summary_en text not null,
  summary_ur text not null,
  unit_en text not null,
  unit_ur text not null,
  weight_kg numeric not null default 40,
  price_pkr numeric not null default 0,
  in_stock boolean not null default true,
  image_key text not null default 'fresh_grass',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 2. Invoices / Bills created in the Bill Maker
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null,
  bill_date date not null default current_date,
  branch_id text not null default 'branch1',
  customer_name text not null,
  customer_phone text default '',
  customer_address text default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  discount numeric not null default 0,
  delivery_charge numeric not null default 0,
  previous_balance numeric not null default 0,
  paid_amount numeric not null default 0,
  grand_total numeric not null default 0,
  balance_due numeric not null default 0,
  notes text default '',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.bills enable row level security;

-- Public read access for the fodder catalog
drop policy if exists "Allow public read products" on public.products;
create policy "Allow public read products"
  on public.products for select
  using (true);

-- Allow catalog price updates from storefront (lock to authenticated users once you enable Auth)
drop policy if exists "Allow catalog updates" on public.products;
create policy "Allow catalog updates"
  on public.products for update
  using (true)
  with check (true);

-- Bills access policies (lock to authenticated staff once you enable Supabase Auth)
drop policy if exists "Allow read bills" on public.bills;
create policy "Allow read bills"
  on public.bills for select
  using (true);

drop policy if exists "Allow insert bills" on public.bills;
create policy "Allow insert bills"
  on public.bills for insert
  with check (true);

drop policy if exists "Allow update bills" on public.bills;
create policy "Allow update bills"
  on public.bills for update
  using (true)
  with check (true);

drop policy if exists "Allow delete bills" on public.bills;
create policy "Allow delete bills"
  on public.bills for delete
  using (true);

-- Seed initial A-H Grass & Silage products (update daily rates anytime!)
insert into public.products (id, category, name_en, name_ur, summary_en, summary_ur, unit_en, unit_ur, weight_kg, price_pkr, in_stock, image_key, sort_order)
values
  ('corn-silage-bale', 'silage', 'Corn Silage Bale', 'مکئی سائیلیج بیل', 'Wrapped fermented corn silage with balanced energy and high milk yield.', 'پلاسٹک میں محفوظ مکئی کا سائیلیج جو دودھ کی پیداوار بڑھاتا ہے۔', 'Per Bale (50kg)', 'فی بیل (50 کلو)', 50, 1450, true, 'silage', 1),
  ('road-grass-roll', 'road_grass', 'Cut Road Grass Roll', 'کٹا ہوا روڈ گراس رول', 'Tightly rolled fresh cut road grass fodder ready for daily herd feeding.', 'روزمرہ چارے کے لیے مضبوطی سے بندھا تازہ کٹا ہوا روڈ گراس۔', 'Per Roll (40kg)', 'فی رول (40 کلو)', 40, 880, true, 'road_grass', 2),
  ('fresh-green-grass', 'green_grass', 'Fresh Green Grass', 'تازہ ہری گھاس', 'Daily harvested green Rhodes & Napier fodder rich in fiber and moisture.', 'روزانہ کٹی ہوئی تازہ ہری گھاس، ریشے اور غذائیت سے بھرپور۔', 'Per Maund (40kg)', 'فی من (40 کلو)', 40, 720, true, 'fresh_grass', 3),
  ('mini-silage-bundle', 'silage', 'Wrapped Mini Silage', 'چھوٹا سائیلیج بیل', 'Easy-to-handle sealed silage bundle suited for small sheds and zero spoilage.', 'چھوٹے فارمز کے لیے آسان اور محفوظ سائیلیج بنڈل۔', 'Per Bale (40kg)', 'فی بیل (40 کلو)', 40, 1180, true, 'silage', 4),
  ('dry-road-grass', 'dry_fodder', 'Sun-Cured Road Grass', 'خشک روڈ گراس', 'Clean dried road grass hay with strong aroma for balanced rumination.', 'صاف خشک روڈ گراس جو ہاضمے اور متوازن خوراک کے لیے بہترین ہے۔', 'Per Roll (35kg)', 'فی رول (35 کلو)', 35, 950, true, 'road_grass', 5),
  ('alfalfa-green-mix', 'green_grass', 'Green Fodder Mix', 'ہرا چارہ مکس', 'High-protein seasonal green fodder mix cut fresh every morning.', 'صبح سویرے کٹا ہوا زیادہ پروٹین والا موسمی ہرا چارہ۔', 'Per Maund (40kg)', 'فی من (40 کلو)', 40, 920, true, 'fresh_grass', 6)
on conflict (id) do nothing;
