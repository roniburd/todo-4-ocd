-- Areas: free-form groupings (e.g. "Work", "Projects") that to-dos fold into
create table public.areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

-- To-dos
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  area_id uuid references public.areas(id) on delete set null,
  title text not null,
  description text,                         -- what has to be done
  owner text,                               -- who owns the next step
  owner_is_me boolean not null default true,
  blockers text,                            -- current blockers, if any
  next_actions text,                        -- what needs to happen next
  next_check_at timestamptz,                -- deadline for checking in
  escalate_at timestamptz,                  -- escalate if no response by this time
  status text not null default 'open' check (status in ('open', 'waiting', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index todos_user_id_idx on public.todos (user_id);
create index todos_next_check_at_idx on public.todos (user_id, next_check_at) where status <> 'done';
create index todos_escalate_at_idx on public.todos (user_id, escalate_at) where status <> 'done';
create index areas_user_id_idx on public.areas (user_id);

-- Keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger todos_set_updated_at
  before update on public.todos
  for each row execute function public.set_updated_at();

-- Row Level Security: every user sees only their own data
alter table public.areas enable row level security;
alter table public.todos enable row level security;

create policy "areas are own" on public.areas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "todos are own" on public.todos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
