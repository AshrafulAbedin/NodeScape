-- NodeScape schema. 

create table if not exists public.workspaces (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  id         bigint      not null,
  name       text        not null default 'Untitled Workspace',
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Row Level Security: each user can only see and modify their own rows.
alter table public.workspaces enable row level security;

drop policy if exists "Users manage their own workspaces" on public.workspaces;
create policy "Users manage their own workspaces"
  on public.workspaces
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
