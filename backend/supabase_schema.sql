-- Insight Medicine — схема базы данных Supabase (Postgres)
-- Выполнить целиком в Supabase → SQL Editor

create extension if not exists "pgcrypto";

-- ===================== КУРСЫ =====================
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  level text not null default 'Базовый',        -- Базовый / Продвинутый / Практикум
  description text not null default '',
  modules_count int not null default 0,
  hours int not null default 0,
  category text not null default '',
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===================== СТАТЬИ =====================
create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tag text not null default '',
  excerpt text not null default '',
  content text not null default '',
  image_url text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===================== ГИСТО-БИБЛИОТЕКА (АЛЬБОМ) =====================
create table if not exists slides (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organ text not null default '',       -- напр. "Матка", "Кожа"
  category text not null default '',    -- напр. "Женская половая система"
  stain text not null default 'H&E',    -- H&E / PAS / Ван Гизон / p16 ...
  view_type text not null default 'Микро', -- Макро / Микро
  magnification text not null default '', -- напр. "×100"
  image_url text,
  description text not null default '',
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_courses_published on courses(published, sort_order);
create index if not exists idx_articles_published on articles(published, sort_order);
create index if not exists idx_slides_published on slides(published, sort_order);
create index if not exists idx_slides_category on slides(category);

-- ===================== STORAGE =====================
-- В Supabase Dashboard → Storage создать публичный bucket с именем "media"
-- (для картинок статей и препаратов). Backend загружает файлы через service_role key.
