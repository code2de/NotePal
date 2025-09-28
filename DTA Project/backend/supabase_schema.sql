-- Notepal Supabase Schema
-- Run this in your Supabase SQL editor (or via CLI) to create required tables

-- Extensions
create extension if not exists "uuid-ossp";

-- summaries
create table if not exists public.summaries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid null,
  session_id text null,
  subject text null,
  original_text text not null,
  summary_text text not null,
  created_at timestamp with time zone not null default now()
);

create index if not exists summaries_user_idx on public.summaries (user_id);
create index if not exists summaries_session_idx on public.summaries (session_id);
create index if not exists summaries_created_idx on public.summaries (created_at desc);

-- glossaries
create table if not exists public.glossaries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid null,
  session_id text null,
  source_text text not null,
  terms jsonb not null,
  created_at timestamp with time zone not null default now()
);

create index if not exists glossaries_user_idx on public.glossaries (user_id);
create index if not exists glossaries_session_idx on public.glossaries (session_id);
create index if not exists glossaries_created_idx on public.glossaries (created_at desc);

-- quizzes
create table if not exists public.quizzes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid null,
  session_id text null,
  subject text null,
  source_text text not null,
  quiz_items jsonb not null,
  created_at timestamp with time zone not null default now()
);

create index if not exists quizzes_user_idx on public.quizzes (user_id);
create index if not exists quizzes_session_idx on public.quizzes (session_id);
create index if not exists quizzes_subject_idx on public.quizzes (subject);
create index if not exists quizzes_created_idx on public.quizzes (created_at desc);

-- tasks (calendar)
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid null,
  title text not null,
  description text null,
  category text not null default 'general',
  start_at timestamp with time zone not null,
  end_at timestamp with time zone null,
  all_day boolean not null default false,
  created_at timestamp with time zone not null default now()
);

create index if not exists tasks_user_idx on public.tasks (user_id);
create index if not exists tasks_start_idx on public.tasks (start_at);
create index if not exists tasks_category_idx on public.tasks (category);

-- Optional: RLS (enable and add permissive policies as needed)
-- alter table public.summaries enable row level security;
-- alter table public.glossaries enable row level security;
-- alter table public.quizzes enable row level security;
-- alter table public.tasks enable row level security;

-- Example public read policy (adjust to your auth model)
-- create policy "public read" on public.glossaries for select using (true);
-- create policy "public insert" on public.glossaries for insert with check (true);

-- Repeat similar policies for other tables if needed.
