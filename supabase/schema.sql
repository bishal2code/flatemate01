-- Kept to 4 tables: photos are stored as an array on listings (image_urls) instead of a separate table.

create table users (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  name text not null,
  email text unique not null,
  phone text,
  photo_url text,
  role text not null default 'user' check (role in ('owner', 'user'))
);

create table listings (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  description text,
  listing_type text not null check (listing_type in ('room', 'flat', 'shared_room')),
  location text not null,
  price_npr integer not null check (price_npr > 0),
  latitude double precision,
  longitude double precision,
  image_urls text[] not null default '{}',
  is_booked boolean not null default false
);

create table flatmate_requirements (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  bio text,
  age integer check (age >= 16),
  occupation_type text check (occupation_type in ('student', 'working_professional', 'other')),
  location text not null,
  budget_npr integer check (budget_npr > 0),
  flat_ownership text check (flat_ownership in ('own', 'rented')),
  available_from date,
  max_occupants integer check (max_occupants > 0),
  smoking_allowed boolean default false,
  drinking_allowed boolean default false,
  late_night boolean default false,
  language text,
  food_habits text,
  gender text,
  preferred_flatmate_gender text,
  religion text,
  tags text[] not null default '{}'
);

create table contact_requests (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  requester_id uuid not null references users(id) on delete cascade,
  owner_id uuid not null references users(id) on delete cascade,
  target_type text not null check (target_type in ('listing', 'flatmate')),
  target_id uuid not null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected'))
);