create type public.app_role as enum ('admin', 'client');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);

grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Read own profile or admin reads all" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Read own roles or admin reads all" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.raw_user_meta_data->>'phone', ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'client') on conflict do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  image_url text not null default '',
  stock integer not null default 0 check (stock >= 0),
  is_best_seller boolean not null default false,
  created_at timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);

grant select on public.categories, public.products to anon;
grant select, insert, update, delete on public.categories, public.products to authenticated;
grant all on public.categories, public.products to service_role;
alter table public.categories enable row level security;
alter table public.products enable row level security;
create policy "Anyone can read categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins add categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Anyone can read products" on public.products for select to anon, authenticated using (true);
create policy "Admins add products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create sequence public.order_number_seq start 1;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('CB-' || lpad(nextval('public.order_number_seq')::text, 4, '0')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipient_name text not null,
  whatsapp text not null,
  address text not null,
  delivery_date date not null,
  delivery_time text not null,
  notes text not null default '',
  payment_method text not null check (payment_method in ('Cash', 'Transfer Bank', 'QRIS')),
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'In Progress', 'Ready', 'Completed', 'Cancelled')),
  total integer not null check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_created_idx on public.orders (created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  is_custom boolean not null default false,
  image_url text not null default ''
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);

create table public.custom_cake_details (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references public.order_items(id) on delete cascade,
  shape text not null,
  size text not null,
  flavor text not null,
  frosting_color text not null,
  frosting_type text not null,
  toppings text[] not null default '{}',
  message text not null default '',
  decorations text[] not null default '{}'
);

grant select, update on public.orders to authenticated;
grant select on public.order_items, public.custom_cake_details to authenticated;
grant all on public.orders, public.order_items, public.custom_cake_details to service_role;
grant usage, select on sequence public.order_number_seq to service_role;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.custom_cake_details enable row level security;

create policy "Read own orders or admin reads all" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.orders for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Read own order items or admin reads all" on public.order_items for select to authenticated
  using (order_id in (select id from public.orders where user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Read own custom details or admin reads all" on public.custom_cake_details for select to authenticated
  using (order_item_id in (select oi.id from public.order_items oi join public.orders o on o.id = oi.order_id where o.user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end $$;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

create or replace function public.sales_report(_from timestamptz, _to timestamptz)
returns jsonb language sql stable security invoker set search_path = public
as $$
  with o as (select * from public.orders where created_at >= _from and created_at < _to),
  paid as (select * from o where status <> 'Cancelled')
  select jsonb_build_object(
    'total_orders', (select count(*) from o),
    'revenue', (select coalesce(sum(total), 0) from paid),
    'by_status', (select coalesce(jsonb_object_agg(status, c), '{}'::jsonb) from (select status, count(*) c from o group by status) s),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'orders', c, 'revenue', r) order by d), '[]'::jsonb)
              from (select (created_at at time zone 'Asia/Makassar')::date d, count(*) c,
                           coalesce(sum(total) filter (where status <> 'Cancelled'), 0) r from o group by 1) x),
    'top_products', (select coalesce(jsonb_agg(jsonb_build_object('name', product_name, 'qty', q, 'revenue', r) order by q desc, product_name), '[]'::jsonb)
              from (select oi.product_name, sum(oi.quantity) q, sum(oi.quantity * oi.unit_price) r
                    from public.order_items oi join paid p on p.id = oi.order_id
                    group by 1 order by 2 desc, 1 limit 5) t)
  )
$$;
revoke execute on function public.sales_report(timestamptz, timestamptz) from public, anon;
grant execute on function public.sales_report(timestamptz, timestamptz) to authenticated, service_role;

create policy "Admins read product images" on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

insert into public.categories (id, name) values
  ('00000000-0000-0000-0000-000000000001', 'Birthday Cake'),
  ('00000000-0000-0000-0000-000000000002', 'Korean Cake'),
  ('00000000-0000-0000-0000-000000000003', 'Custom Cake'),
  ('00000000-0000-0000-0000-000000000004', 'Cupcake'),
  ('00000000-0000-0000-0000-000000000005', 'Brownies'),
  ('00000000-0000-0000-0000-000000000006', 'Dessert Box'),
  ('00000000-0000-0000-0000-000000000007', 'Cookies'),
  ('00000000-0000-0000-0000-000000000008', 'Mini Cake');

insert into public.products (id, category_id, name, description, price, image_url, stock, is_best_seller) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Berry Strawberry Cake', 'Sponge vanilla lembut berlapis krim stroberi dan potongan stroberi segar.', 85000, '/__l5e/assets-v1/cd137cda-59c9-465b-a499-7d0504580909/cakeberry-product-1.webp', 12, true),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'Purple Dream Cake', 'Kue ombre lilac dengan buttercream halus, awan krim, dan taburan mutiara.', 120000, '/__l5e/assets-v1/af367693-16ce-4753-a78f-ec51b0fa831d/cakeberry-product-2.webp', 8, true),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'Sweetheart Korean Cake', 'Korean cake bentuk hati dengan piping vintage, ceri, dan pita mungil.', 95000, '/__l5e/assets-v1/e1d1973d-6165-4738-aa47-b7fb9d8035e6/cakeberry-product-3.webp', 10, true),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Chocolate Bliss Cake', 'Kue cokelat pekat dengan ganache meleleh dan serutan cokelat.', 110000, '/__l5e/assets-v1/32b05f90-57b2-4a1c-8830-20b080afb310/cakeberry-product-4.webp', 9, true),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000004', 'Mini Vanilla Cupcake', 'Cupcake vanilla mungil dengan frosting lembut dan sprinkle pastel.', 15000, '/__l5e/assets-v1/74a86616-9ec5-4678-b1fe-02dba8803fba/cakeberry-product-5.webp', 40, false),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000006', 'Strawberry Dessert Box', 'Lapisan sponge, krim, dan saus stroberi dalam satu kotak manis.', 35000, '/__l5e/assets-v1/8e5e94e2-f2d9-4cfc-bebd-50edd410f076/cakeberry-product-6.webp', 25, false),
  ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000005', 'Fudgy Brownies', 'Brownies cokelat yang padat, lembap, dengan permukaan shiny crust.', 45000, '/__l5e/assets-v1/637a665e-7246-46a5-824d-178b997e5096/cakeberry-product-7.webp', 20, false),
  ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000002', 'Cherry Blossom Cake', 'Kue putih elegan berhias bunga sakura dan ceri merah.', 135000, '/__l5e/assets-v1/54f56aa4-bb54-4474-ad0e-dd139f110081/cakeberry-product-8.webp', 6, false),
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000007', 'Choco Chip Cookies', 'Cookies renyah di luar, chewy di dalam, penuh choco chip.', 30000, '/__l5e/assets-v1/c942aef3-40a7-4415-b43a-aa9b8dffc49e/cakeberry-product-9.webp', 30, false),
  ('10000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000008', 'Lilac Bento Mini Cake', 'Mini cake ukuran bento dengan buttercream lilac dan stroberi.', 55000, '/__l5e/assets-v1/78221f0f-7405-41bf-b1ad-181cb76e2a3f/cakeberry-product-10.webp', 15, false);
