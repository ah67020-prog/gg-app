-- A-H Grass & Silage (گھاس اینڈ سائیلیج) — Complete Supabase PostgreSQL Schema
-- Run this in Supabase Dashboard -> SQL Editor.
-- To access the Owner Admin Panel: create an email/password account in
-- Supabase Dashboard -> Authentication -> Users -> Add user.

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
  price_pkr numeric not null default 0 check (price_pkr >= 0),
  in_stock boolean not null default true,
  image_key text not null default 'fresh_grass',
  sort_order integer not null default 0,
  nutrition jsonb,
  updated_at timestamptz not null default now()
);

alter table public.products add column if not exists nutrition jsonb;

-- 2. Daily Karachi Mandi Rates (featured Green Grass Mandi Rate + full board)
create table if not exists public.mandi_rates (
  id text primary key,
  name_en text not null,
  name_ur text not null,
  unit_en text not null,
  unit_ur text not null,
  market_location_en text not null default 'Cattle Colony / Karachi Mandi',
  market_location_ur text not null default 'کیٹل کالونی / کراچی منڈی',
  rate_pkr numeric not null default 0 check (rate_pkr >= 0),
  previous_rate_pkr numeric not null default 0 check (previous_rate_pkr >= 0),
  is_featured boolean not null default false,
  notes_en text default '',
  notes_ur text default '',
  effective_date date not null default current_date,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. Mandi Rate History Log
create table if not exists public.mandi_rate_history (
  id uuid primary key default gen_random_uuid(),
  rate_id text not null references public.mandi_rates(id) on delete cascade,
  item_name_en text not null,
  rate_pkr numeric not null check (rate_pkr >= 0),
  effective_date date not null default current_date,
  recorded_at timestamptz not null default now()
);

-- 4. Online Customer Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null,
  branch_id text not null default 'branch1',
  delivery_type text not null default 'delivery' check (delivery_type in ('delivery', 'pickup')),
  preferred_date date not null default current_date,
  preferred_slot text not null default 'morning',
  payment_method text not null default 'cod',
  customer_name text not null,
  customer_phone text not null,
  customer_address text default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0 check (subtotal >= 0),
  delivery_charge numeric not null default 0 check (delivery_charge >= 0),
  total_amount numeric not null default 0 check (total_amount >= 0),
  notes text default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Bills / Invoices (Bill Maker)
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

-- Safe public order-status lookup RPC (returns ONLY non-sensitive tracking info)
create or replace function public.track_order(p_order_no text)
returns table (
  order_no text,
  status text,
  branch_id text,
  delivery_type text,
  preferred_date date,
  preferred_slot text,
  total_amount numeric,
  items jsonb,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    o.order_no,
    o.status,
    o.branch_id,
    o.delivery_type,
    o.preferred_date,
    o.preferred_slot,
    o.total_amount,
    o.items,
    o.created_at
  from public.orders o
  where upper(o.order_no) = upper(trim(p_order_no))
  limit 1;
$$;

grant execute on function public.track_order(text) to anon, authenticated;

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.mandi_rates enable row level security;
alter table public.mandi_rate_history enable row level security;
alter table public.orders enable row level security;
alter table public.bills enable row level security;

-- PRODUCTS: public read, authenticated admin write
drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- MANDI RATES: public read, authenticated admin write
drop policy if exists "Public read mandi rates" on public.mandi_rates;
create policy "Public read mandi rates" on public.mandi_rates for select using (true);
drop policy if exists "Admin manage mandi rates" on public.mandi_rates;
create policy "Admin manage mandi rates" on public.mandi_rates for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- MANDI HISTORY: public read, authenticated admin write
drop policy if exists "Public read mandi history" on public.mandi_rate_history;
create policy "Public read mandi history" on public.mandi_rate_history for select using (true);
drop policy if exists "Admin insert mandi history" on public.mandi_rate_history;
create policy "Admin insert mandi history" on public.mandi_rate_history for insert
  with check (auth.role() = 'authenticated');

-- ORDERS: anyone can submit an order; ONLY authenticated admin can list/update/delete orders
drop policy if exists "Public create orders" on public.orders;
create policy "Public create orders" on public.orders for insert
  with check (
    status = 'pending'
    and total_amount >= 0
    and length(trim(customer_name)) > 0
    and length(trim(customer_phone)) >= 7
  );
drop policy if exists "Admin read orders" on public.orders;
create policy "Admin read orders" on public.orders for select
  using (auth.role() = 'authenticated');
drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders" on public.orders for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
drop policy if exists "Admin delete orders" on public.orders;
create policy "Admin delete orders" on public.orders for delete
  using (auth.role() = 'authenticated');

-- BILLS: authenticated admin only
drop policy if exists "Admin manage bills" on public.bills;
create policy "Admin manage bills" on public.bills for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Seed initial products (Corn/Mix Grass 36kg per mun, Silage Bale Rs. 24/kg, Road Grass Rs. 18/kg)
insert into public.products (id, category, name_en, name_ur, summary_en, summary_ur, unit_en, unit_ur, weight_kg, price_pkr, in_stock, image_key, sort_order)
values
  ('corn-silage-bale', 'silage', 'Corn Silage Bale', 'مکئی سائیلیج بیل', 'Wrapped fermented corn silage at Rs. 24/kg with balanced energy and high milk yield.', 'پلاسٹک میں محفوظ مکئی کا سائیلیج (24 روپے/کلو) جو دودھ کی پیداوار بڑھاتا ہے۔', 'Per Bale (50kg · Rs. 24/kg)', 'فی بیل (50 کلو · 24 روپے/کلو)', 50, 1200, true, 'silage', 1),
  ('road-grass-roll', 'road_grass', 'Cut Road Grass Roll', 'کٹا ہوا روڈ گراس رول', 'Tightly rolled fresh cut road grass at Rs. 18/kg ready for daily herd feeding.', 'روزمرہ چارے کے لیے تازہ کٹا ہوا روڈ گراس (18 روپے/کلو)۔', 'Per Roll (40kg · Rs. 18/kg)', 'فی رول (40 کلو · 18 روپے/کلو)', 40, 720, true, 'road_grass', 2),
  ('fresh-green-grass', 'green_grass', 'Napier Grass / Corn Grass', 'نیپیئر گھاس', 'Daily harvested Napier & corn grass (makai) fodder — 36 kg per maund (mun).', 'روزانہ کٹی ہوئی تازہ نیپیئر گھاس (36 کلو فی من)، ریشے اور توانائی سے بھرپور۔', 'Per Mun (36kg)', 'فی من (36 کلو)', 36, 720, true, 'fresh_grass', 3),
  ('mix-grass-mun', 'green_grass', 'Mix Grass (36kg/Mun)', 'مکس گھاس (36 کلو/من)', 'Balanced blend of fresh fodder grasses packed at 36 kg per maund (mun) for daily milking.', 'روزانہ دودھ دینے والے جانوروں کے لیے تازہ مکس گھاس (36 کلو فی من)۔', 'Per Mun (36kg)', 'فی من (36 کلو)', 36, 750, true, 'fresh_grass', 4),
  ('alfalfa-green-mix', 'green_grass', 'Corn Grass (Makai)', 'مکئی گھاس', 'High-energy fresh cut corn grass (makai ghass) at 36 kg per maund (mun).', 'زیادہ توانائی والی تازہ مکئی گھاس (36 کلو فی من) جو دودھ کی پیداوار بڑھاتی ہے۔', 'Per Mun (36kg)', 'فی من (36 کلو)', 36, 920, true, 'fresh_grass', 5),
  ('mini-silage-bundle', 'silage', 'Wrapped Mini Silage', 'چھوٹا سائیلیج بیل', 'Easy-to-handle sealed silage bundle at Rs. 24/kg suited for small sheds.', 'چھوٹے فارمز کے لیے محفوظ سائیلیج بنڈل (24 روپے/کلو)۔', 'Per Bale (40kg · Rs. 24/kg)', 'فی بیل (40 کلو · 24 روپے/کلو)', 40, 960, true, 'silage', 6),
  ('dry-road-grass', 'dry_fodder', 'Sun-Cured Road Grass', 'خشک روڈ گراس', 'Clean dried road grass hay at Rs. 18/kg with strong aroma for balanced rumination.', 'صاف خشک روڈ گراس (18 روپے/کلو) جو ہاضمے کے لیے بہترین ہے۔', 'Per Roll (35kg · Rs. 18/kg)', 'فی رول (35 کلو · 18 روپے/کلو)', 35, 630, true, 'road_grass', 7)
on conflict (id) do nothing;

-- Seed initial Daily Mandi Rates (owner updates anytime via Admin Panel)
insert into public.mandi_rates (id, name_en, name_ur, unit_en, unit_ur, market_location_en, market_location_ur, rate_pkr, previous_rate_pkr, is_featured, notes_en, notes_ur, sort_order)
values
  ('mandi-green-grass', 'Napier / Corn Grass Mandi Rate', 'نیپیئر گھاس منڈی ریٹ', 'Per Load / Mandi Rate (36kg/Mun)', 'فی لوڈ / منڈی ریٹ (36 کلو/من)', 'Cattle Colony & Memon Goth Mandi', 'کیٹل کالونی اور میمن گوٹھ منڈی', 12112, 11950, true, 'Morning arrival benchmark rate for Napier & Corn Grass (36 kg/mun). Update daily in Admin Panel.', 'صبح کی آمد کا نیپیئر گھاس کا بنیادی ریٹ (36 کلو فی من)۔ ایڈمن پینل سے روزانہ اپ ڈیٹ کریں۔', 1),
  ('mandi-road-grass', 'Cut Road Grass', 'کٹا ہوا روڈ گراس', 'Rs. 18/kg (40kg Roll = Rs. 720)', '18 روپے/کلو (40 کلو رول)', 'Cattle Colony Road No. 7', 'کیٹل کالونی روڈ نمبر 7', 720, 720, false, 'Fresh cut road grass twine rolls at Rs. 18 per kg.', 'تازہ کٹا ہوا صاف روڈ گراس 18 روپے فی کلو۔', 2),
  ('mandi-corn-silage', 'Corn Silage Bale', 'مکئی سائیلیج بیل', 'Rs. 24/kg (50kg Bale = Rs. 1,200)', '24 روپے/کلو (50 کلو بیل)', 'Karachi Direct Supply', 'کراچی ڈائریکٹ سپلائی', 1200, 1200, false, 'High energy airtight wrapped bale at Rs. 24 per kg.', 'ایئرٹائٹ پیکنگ میں بہترین سائیلیج 24 روپے فی کلو۔', 3),
  ('mandi-fresh-maund', 'Corn Grass / Napier Grass (36kg Mun)', 'نیپیئر گھاس (36 کلو من)', 'Per Mun (36kg)', 'فی من (36 کلو)', 'Memon Goth Highway', 'میمن گوٹھ ہائی وے', 720, 700, false, 'Morning harvested Napier grass & corn grass (makai ghass) — 36 kg per mun.', 'صبح کی تازہ نیپیئر گھاس (36 کلو فی من)۔', 4),
  ('mandi-mix-grass', 'Mix Grass (36kg Mun)', 'مکس گھاس (36 کلو من)', 'Per Mun (36kg)', 'فی من (36 کلو)', 'Cattle Colony Mandi', 'کیٹل کالونی منڈی', 750, 750, false, 'Fresh daily mixed green fodder packed at 36 kg per mun.', 'تازہ مکس چارہ 36 کلو فی من۔', 5)
on conflict (id) do nothing;
