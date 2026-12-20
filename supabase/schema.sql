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

-- Seed initial products (Silage 60/80/90kg @ Rs. 24/kg, Rhodes Grass 80kg @ Rs. 18/kg, Corn/Mix Grass 36kg mun per bag)
insert into public.products (id, category, name_en, name_ur, summary_en, summary_ur, unit_en, unit_ur, weight_kg, price_pkr, in_stock, image_key, sort_order)
values
  ('silage-bundle', 'silage', 'Silage Bundle', 'سائیلیج بنڈل', 'A-quality silage available — finest quality airtight silage in the best packaging at Rs. 24/kg. Available in 60 kg, 80 kg, 90 kg bundles and also in Bori.', 'ہمارے پاس اے کوالٹی اور بہترین قسم کا سائیلیج بہترین پیکیجنگ میں دستیاب ہے (24 روپے/کلو)۔ 60، 80، 90 کلو بنڈل اور بوری میں بھی دستیاب ہے۔', 'Per Bundle / Bori (Rs. 24/kg)', 'فی بنڈل / بوری (24 روپے/کلو)', 60, 1440, true, 'silage', 1),
  ('road-grass-80kg', 'road_grass', 'Rhodes Grass Hay Bundle (80kg)', 'روڈس گراس بنڈل (80 کلو)', 'Sun-cured Rhodes grass (Chloris gayana) — low moisture (<12%), dust-free 80 kg bundle at Rs. 18/kg.', 'دھوپ میں خشک اور کم نمی والا معیاری روڈس گراس (Chloris gayana) — 80 کلو بنڈل (18 روپے/کلو)۔', 'Per Bundle (80kg · Rs. 18/kg)', 'فی بنڈل (80 کلو · 18 روپے/کلو)', 80, 1440, true, 'road_grass', 2),
  ('fresh-green-grass', 'green_grass', 'Mix Grass', 'مکس کتر', 'Daily mix of Napier and Maize grass (mix kuttar / Napier aur makai ki kuttar) packed at 36 kg mun per bag.', 'روزانہ کٹا ہوا نیپیئر اور مکئی کتر کا مکس (36 کلو من فی بیگ)، ریشے اور توانائی سے بھرپور۔', 'Per Bag / Mun (36kg)', 'فی بیگ / من (36 کلو)', 36, 720, true, 'fresh_grass', 3),
  ('alfalfa-green-mix', 'green_grass', 'Maize Grass (Makai)', 'مکئی کتر', 'High-energy fresh cut maize grass (makai ki kuttar) packed at 36 kg mun per bag.', 'زیادہ توانائی والا تازہ مکئی کتر (36 کلو من فی بیگ) جو دودھ کی پیداوار بڑھاتا ہے۔', 'Per Bag / Mun (36kg)', 'فی بیگ / من (36 کلو)', 36, 920, true, 'maize_grass', 4)
on conflict (id) do nothing;

-- Seed initial Daily Mandi Rates (owner updates anytime via Admin Panel)
insert into public.mandi_rates (id, name_en, name_ur, unit_en, unit_ur, market_location_en, market_location_ur, rate_pkr, previous_rate_pkr, is_featured, notes_en, notes_ur, sort_order)
values
  ('mandi-green-grass', 'Mix Grass Mandi Rate', 'مکس کتر منڈی ریٹ', 'Per Load / Mandi Rate (36kg Bag/Mun)', 'فی لوڈ / منڈی ریٹ (36 کلو فی بیگ)', 'Cattle Colony & Memon Goth Mandi', 'کیٹل کالونی اور میمن گوٹھ منڈی', 12112, 11950, true, 'Morning arrival benchmark rate for Mix Grass / mix kuttar (Napier aur makai ki kuttar, 36 kg mun per bag). Update daily in Admin Panel.', 'صبح کی آمد کا مکس کتر (نیپیئر اور مکئی کتر کا مکس، 36 کلو من فی بیگ) کا بنیادی ریٹ۔ ایڈمن پینل سے روزانہ اپ ڈیٹ کریں۔', 1),
  ('mandi-road-grass', 'Rhodes Grass Hay (80kg Bundle)', 'روڈس گراس (80 کلو بنڈل)', 'Rs. 18/kg (80kg Bundle = Rs. 1,440)', '18 روپے/کلو (80 کلو بنڈل)', 'Cattle Colony Road No. 7', 'کیٹل کالونی روڈ نمبر 7', 1440, 1440, false, 'Sun-cured Rhodes grass (Chloris gayana), <12% moisture, 80 kg bundle at Rs. 18/kg.', 'دھوپ میں خشک روڈس گراس، کم نمی (<12%)، 80 کلو بنڈل (18 روپے/کلو)۔', 2),
  ('mandi-corn-silage', 'Silage (Bundle / Bori)', 'سائیلیج (بنڈل / بوری)', 'Rs. 24/kg (60/80/90kg & Bori)', '24 روپے/کلو (60/80/90 کلو اور بوری)', 'Karachi Direct Supply', 'کراچی ڈائریکٹ سپلائی', 1920, 1920, false, 'A-quality silage in best packaging: 60 kg = Rs. 1,440 · 80 kg = Rs. 1,920 · 90 kg = Rs. 2,160 · Also available in Bori (Rs. 24/kg).', 'اے کوالٹی سائیلیج بہترین پیکیجنگ میں: 60 کلو = 1,440 · 80 کلو = 1,920 · 90 کلو = 2,160 روپے · بوری میں بھی دستیاب (24 روپے/کلو)۔', 3),
  ('mandi-fresh-maund', 'Mix Grass (36kg Bag)', 'مکس کتر (36 کلو بیگ)', 'Per Bag / Mun (36kg)', 'فی بیگ / من (36 کلو)', 'Memon Goth Highway', 'میمن گوٹھ ہائی وے', 720, 700, false, 'Morning harvested mix of Napier and Maize grass (mix kuttar / Napier aur makai ki kuttar) — 36 kg mun per bag.', 'صبح کا نیپیئر اور مکئی کتر کا مکس (36 کلو من فی بیگ)۔', 4)
on conflict (id) do nothing;
