-- Cole este SQL inteiro no Supabase: Dashboard -> SQL Editor -> New query -> Run.
-- Uso pessoal (uma pessoa, sem login). RLS habilitado com policy aberta.

create table if not exists weight_logs (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  weight_kg numeric(5,2) not null,
  created_at timestamptz not null default now()
);
create index if not exists weight_logs_date_idx on weight_logs (date desc);

create table if not exists daily_checks (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  workout_done boolean not null default false,
  run_done boolean not null default false,
  diet_done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists body_measurements (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  waist_cm numeric(5,1),
  abdomen_cm numeric(5,1),
  hip_cm numeric(5,1),
  created_at timestamptz not null default now()
);
create index if not exists body_measurements_date_idx on body_measurements (date desc);

create table if not exists daily_notes (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  energy int,
  sleep_hours numeric(3,1),
  mood text,
  note text,
  created_at timestamptz not null default now()
);

alter table weight_logs enable row level security;
alter table daily_checks enable row level security;
alter table body_measurements enable row level security;
alter table daily_notes enable row level security;

do $$
declare t text;
begin
  for t in select unnest(array['weight_logs','daily_checks','body_measurements','daily_notes']) loop
    execute format('drop policy if exists %I on %I', t || '_all', t);
    execute format('create policy %I on %I for all using (true) with check (true)', t || '_all', t);
  end loop;
end $$;
