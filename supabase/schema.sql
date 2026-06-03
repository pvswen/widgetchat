create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'chat_role') then
    create type public.chat_role as enum ('user', 'assistant');
  end if;
end $$;

create table if not exists public.bots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Assistente',
  color text not null default '#2563eb' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  welcome_message text not null default 'Ola! Como posso ajudar?',
  widget_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  allowed_domains text[] not null default '{}',
  daily_session_limit integer not null default 100 check (daily_session_limit between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bots
  add column if not exists allowed_domains text[] not null default '{}';

alter table public.bots
  add column if not exists daily_session_limit integer not null default 100;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'bots_daily_session_limit_check'
  ) then
    alter table public.bots
      add constraint bots_daily_session_limit_check
      check (daily_session_limit between 1 and 1000);
  end if;
end $$;

create table if not exists public.faq_items (
  id uuid primary key default gen_random_uuid(),
  bot_id uuid not null references public.bots(id) on delete cascade,
  question text not null,
  answer text not null,
  "order" integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  bot_id uuid not null references public.bots(id) on delete cascade,
  visitor_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  role public.chat_role not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists bots_user_id_idx on public.bots(user_id);
create index if not exists bots_widget_token_idx on public.bots(widget_token);
create index if not exists faq_items_bot_id_order_idx on public.faq_items(bot_id, "order");
create index if not exists chat_sessions_bot_id_created_at_idx on public.chat_sessions(bot_id, created_at desc);
create index if not exists chat_sessions_visitor_id_idx on public.chat_sessions(visitor_id);
create index if not exists chat_messages_session_id_created_at_idx on public.chat_messages(session_id, created_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_bots_updated_at on public.bots;
create trigger set_bots_updated_at
before update on public.bots
for each row
execute function public.set_updated_at();

drop trigger if exists set_faq_items_updated_at on public.faq_items;
create trigger set_faq_items_updated_at
before update on public.faq_items
for each row
execute function public.set_updated_at();

alter table public.bots enable row level security;
alter table public.faq_items enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "Owners can read bots" on public.bots;
create policy "Owners can read bots"
on public.bots for select
using (auth.uid() = user_id);

drop policy if exists "Owners can create bots" on public.bots;
create policy "Owners can create bots"
on public.bots for insert
with check (auth.uid() = user_id);

drop policy if exists "Owners can update bots" on public.bots;
create policy "Owners can update bots"
on public.bots for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Owners can delete bots" on public.bots;
create policy "Owners can delete bots"
on public.bots for delete
using (auth.uid() = user_id);

drop policy if exists "Owners can read faq items" on public.faq_items;
create policy "Owners can read faq items"
on public.faq_items for select
using (
  exists (
    select 1
    from public.bots
    where bots.id = faq_items.bot_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can create faq items" on public.faq_items;
create policy "Owners can create faq items"
on public.faq_items for insert
with check (
  exists (
    select 1
    from public.bots
    where bots.id = faq_items.bot_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can update faq items" on public.faq_items;
create policy "Owners can update faq items"
on public.faq_items for update
using (
  exists (
    select 1
    from public.bots
    where bots.id = faq_items.bot_id
      and bots.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.bots
    where bots.id = faq_items.bot_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can delete faq items" on public.faq_items;
create policy "Owners can delete faq items"
on public.faq_items for delete
using (
  exists (
    select 1
    from public.bots
    where bots.id = faq_items.bot_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can read chat sessions" on public.chat_sessions;
create policy "Owners can read chat sessions"
on public.chat_sessions for select
using (
  exists (
    select 1
    from public.bots
    where bots.id = chat_sessions.bot_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can delete chat sessions" on public.chat_sessions;
create policy "Owners can delete chat sessions"
on public.chat_sessions for delete
using (
  exists (
    select 1
    from public.bots
    where bots.id = chat_sessions.bot_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can read chat messages" on public.chat_messages;
create policy "Owners can read chat messages"
on public.chat_messages for select
using (
  exists (
    select 1
    from public.chat_sessions
    join public.bots on bots.id = chat_sessions.bot_id
    where chat_sessions.id = chat_messages.session_id
      and bots.user_id = auth.uid()
  )
);

drop policy if exists "Owners can delete chat messages" on public.chat_messages;
create policy "Owners can delete chat messages"
on public.chat_messages for delete
using (
  exists (
    select 1
    from public.chat_sessions
    join public.bots on bots.id = chat_sessions.bot_id
    where chat_sessions.id = chat_messages.session_id
      and bots.user_id = auth.uid()
  )
);

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
  on public.bots to authenticated;

grant select, insert, update, delete
  on public.faq_items to authenticated;

grant select, delete
  on public.chat_sessions to authenticated;

grant select, delete
  on public.chat_messages to authenticated;

notify pgrst, 'reload schema';
