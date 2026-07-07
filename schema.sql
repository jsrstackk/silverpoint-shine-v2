-- Supabase Database Schema for Silver Point Silver Jewellery E-commerce

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price integer not null, -- base/fallback price
  weight_grams numeric, -- weight in grams for dynamic pricing
  making_charges integer, -- flat or percentage making charges
  category text not null,
  images text[] default '{}'::text[],
  purity text not null,
  sizes text[] default '{}'::text[],
  stock integer not null default 0,
  featured boolean not null default false,
  sku text unique,
  cost_price integer,
  last_updated timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Customers Table
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique,
  full_name text,
  email text unique not null,
  phone text,
  date_of_birth date,
  gender text,
  avatar_url text,
  reward_points integer not null default 0,
  is_active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Orders Table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text,
  email text,
  phone text,
  address jsonb,
  items jsonb,
  subtotal integer,
  shipping integer,
  total integer,
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  payment_method text,
  tracking_number text,
  courier_name text,
  status text default 'Pending',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 4. Addresses Table
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  label text,
  full_name text,
  phone text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  pincode text,
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 5. Wishlist Table
create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique(customer_id, product_id)
);

-- 6. Reviews Table
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  rating integer not null check (rating >= 1 and rating <= 5),
  title text,
  body text,
  images text[] default '{}'::text[],
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 7. Stock History Table
create table if not exists public.stock_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  product_name text,
  previous_stock integer,
  new_stock integer,
  change_amount integer,
  changed_by text,
  changed_at timestamp with time zone default timezone('utc'::text, now())
);

-- 8. Customer Activity Table
create table if not exists public.customer_activity (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  action text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 9. Notifications Table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  type text,
  title text,
  body text,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 10. Customer Preferences Table
create table if not exists public.customer_preferences (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade unique,
  order_updates_email boolean default true,
  wishlist_alerts_email boolean default true,
  promotions_email boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 11. Newsletter Table
create table if not exists public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 12. Contact Messages Table
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  subject text,
  message text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 13. Coupons Table
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  code text unique not null,
  discount_amount integer,
  is_used boolean default false,
  expires_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 14. Referrals Table
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references public.customers(id) on delete cascade,
  referred_id uuid references public.customers(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  points_awarded integer,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 15. Image Processing Log Table
create table if not exists public.image_processing_log (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  original_url text,
  processed_url text,
  steps_completed jsonb,
  status text,
  error_message text,
  processing_time_seconds numeric,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 16. Store Settings Table
create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  store_name text,
  admin_email text,
  address text,
  phone text,
  free_shipping_threshold integer,
  shipping_cost integer,
  points_per_100_rupees integer,
  review_points integer,
  referral_points integer,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);


-- Function & Trigger to automatically generate product SKU
create or replace function public.generate_product_sku()
returns trigger as $$
declare
  cat_initials text;
  rand_digits text;
  new_sku text;
  exists_sku boolean;
begin
  -- If sku is already provided, use it
  if new.sku is not null and new.sku != '' then
    return new;
  end if;

  -- Determine category initials
  case lower(new.category)
    when 'rings' then cat_initials := 'RG';
    when 'necklaces' then cat_initials := 'NC';
    when 'bracelets' then cat_initials := 'BR';
    when 'earrings' then cat_initials := 'ER';
    when 'pendants' then cat_initials := 'PD';
    else
      cat_initials := upper(substring(new.category from 1 for 2));
  end case;

  -- Loop until a unique SKU is generated
  loop
    rand_digits := lpad(floor(random() * 10000)::text, 4, '0');
    new_sku := 'SP-' || cat_initials || '-' || rand_digits;
    
    select exists(select 1 from public.products where sku = new_sku) into exists_sku;
    if not exists_sku then
      exit;
    end if;
  end loop;

  new.sku := new_sku;
  return new;
end;
$$ language plpgsql;

create or replace trigger trigger_generate_product_sku
before insert on public.products
for each row
execute function public.generate_product_sku();

-- 17. Live Metal Rates Table
create table if not exists public.live_metal_rates (
  id uuid primary key default gen_random_uuid(),
  metal text unique not null, -- 'gold', 'silver', 'platinum'
  rate_per_gram numeric not null,
  purity text not null, -- e.g., '24K', '22K', '999 Fine', '925 Sterling'
  last_updated timestamp with time zone default timezone('utc'::text, now())
);

-- SEED LIVE METAL RATES
insert into public.live_metal_rates (metal, rate_per_gram, purity) values 
('gold', 7400.00, '24K'),
('silver', 95.50, '999 Fine')
on conflict (metal) do update set
  rate_per_gram = excluded.rate_per_gram,
  last_updated = excluded.last_updated;


-- SEED STORE SETTINGS
insert into public.store_settings (
  store_name, admin_email, address, phone, free_shipping_threshold, shipping_cost, points_per_100_rupees, review_points, referral_points
) values (
  'Silver Point',
  'contact@silverpoint.in',
  'Hari Singh High Street, Srinagar, Jammu & Kashmir',
  '9541111242',
  999,
  99,
  10,
  50,
  200
) on conflict do nothing;


-- SEED 12 PRODUCTS (with weight_grams and making_charges)
insert into public.products (
  name, slug, description, price, weight_grams, making_charges, category, images, purity, sizes, stock, featured, sku
) values 
('Kashmiri Chinar Ring', 'kashmiri-chinar-ring', 'A hand-etched chinar leaf motif wraps around a solid 925 sterling band. Made by hand in our Srinagar atelier.', 1450, 4.5, 450, 'Rings', array['/src/assets/cat-rings.jpg'], '925 Sterling', array['6', '7', '8', '9'], 12, true, 'SP-RG-0001'),
('Paisley Band Ring', 'paisley-band-ring', 'Delicate paisley engravings inspired by Kashmiri shawls, worked into a comfortable everyday band.', 1180, 3.2, 350, 'Rings', array['/src/assets/cat-rings.jpg'], '925 Sterling', array['6', '7', '8'], 8, false, 'SP-RG-0002'),
('Jhelum Solitaire Ring', 'jhelum-solitaire-ring', 'A single cubic zirconia set in an oxidised silver crown, named after the river that runs through the valley.', 2650, 5.8, 800, 'Rings', array['/src/assets/cat-rings.jpg'], '925 Sterling', array['6', '7', '8', '9', '10'], 5, true, 'SP-RG-0003'),
('Dal Lake Chain Necklace', 'dal-lake-chain-necklace', 'A finely spun 999 fine silver chain with a hand-set stone pendant. Rhodium finished for lasting shine.', 2200, 8.5, 950, 'Necklaces', array['/src/assets/cat-necklaces.jpg'], '999 Fine Silver', array['16 in', '18 in', '20 in'], 9, true, 'SP-NC-0001'),
('Shikara Drop Necklace', 'shikara-drop-necklace', 'A slender chain carrying a shikara-inspired drop. Lightweight, layers beautifully.', 1890, 6.2, 700, 'Necklaces', array['/src/assets/cat-necklaces.jpg'], '925 Sterling', array['16 in', '18 in'], 7, false, 'SP-NC-0002'),
('Braided Cuff Bracelet', 'braided-cuff-bracelet', 'A hand-woven cuff in solid sterling — substantial, sculptural, worn for a lifetime.', 2450, 15.0, 1100, 'Bracelets', array['/src/assets/cat-bracelets.jpg'], '925 Sterling', array['S', 'M', 'L'], 6, true, 'SP-BR-0001'),
('Twist Rope Bracelet', 'twist-rope-bracelet', 'A classic twisted-rope silver bracelet with a secure box clasp.', 1350, 10.5, 600, 'Bracelets', array['/src/assets/cat-bracelets.jpg'], '925 Sterling', array['S', 'M', 'L'], 11, false, 'SP-BR-0002'),
('Filigree Drop Earrings', 'filigree-drop-earrings', 'Openwork filigree drops with a small freshwater pearl accent. Kashmiri craftsmanship at its finest.', 1650, 7.8, 800, 'Earrings', array['/src/assets/cat-earrings.jpg'], '925 Sterling', array['One size'], 10, true, 'SP-ER-0001'),
('Himalayan Hoop Earrings', 'himalayan-hoop-earrings', 'Slim, polished hoops in sterling silver. Everyday essentials.', 950, 4.0, 350, 'Earrings', array['/src/assets/cat-earrings.jpg'], '925 Sterling', array['S', 'M'], 15, false, 'SP-ER-0002'),
('Chinar Leaf Studs', 'chinar-leaf-earrings', 'Miniature chinar leaves as delicate silver studs. Light enough to forget you''re wearing them.', 780, 2.5, 400, 'Earrings', array['/src/assets/cat-earrings.jpg'], '925 Sterling', array['One size'], 20, false, 'SP-ER-0003'),
('Teardrop Filigree Pendant', 'teardrop-filigree-pendant', 'An ornate teardrop pendant with hand-worked scrollwork. Includes an 18-inch chain.', 1290, 5.0, 500, 'Pendants', array['/src/assets/cat-pendants.jpg'], '925 Sterling', array['One size'], 8, true, 'SP-PD-0001'),
('Moonstone Pendant', 'moonstone-pendant', 'A cabochon moonstone bezel-set in 999 fine silver — a piece for quiet occasions.', 3450, 12.0, 1400, 'Pendants', array['/src/assets/cat-pendants.jpg'], '999 Fine Silver', array['One size'], 4, false, 'SP-PD-0002')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  category = excluded.category,
  images = excluded.images,
  purity = excluded.purity,
  sizes = excluded.sizes,
  stock = excluded.stock,
  featured = excluded.featured,
  sku = excluded.sku;
