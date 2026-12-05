create table public.profiles(id uuid primary key references auth.users on delete cascade,email text,role text not null default 'user' check(role in('admin','user')),created_at timestamptz default now());
create table public.economic_events(id uuid primary key default gen_random_uuid(),event_name text not null,currency text default 'USD',impact text default 'Medium' check(impact in('High','Medium','Low')),
 event_date date not null,event_time time not null,previous text,forecast text,actual text,description text,source_url text,data_source text,created_at timestamptz default now(),updated_at timestamptz default now());
create table public.ai_analysis(id uuid primary key default gen_random_uuid(),event_id uuid unique not null references public.economic_events on delete cascade,
 direction text check(direction in('BUY','SELL','NEUTRAL')),confidence int check(confidence between 0 and 10),reasons text,supporting_factors text,opposing_factors text,news_explanation text,
 analysis_status text default 'WAITING FOR DATA' check(analysis_status in('PRE-RELEASE','POST-RELEASE','WAITING FOR DATA')),updated_at timestamptz default now());
create table public.admin_logs(id uuid primary key default gen_random_uuid(),admin_id uuid references auth.users,action text,target_id text,created_at timestamptz default now());
create or replace function public.is_admin() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$begin insert into profiles(id,email) values(new.id,new.email) on conflict do nothing;return new;end$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
alter table profiles enable row level security;alter table economic_events enable row level security;alter table ai_analysis enable row level security;alter table admin_logs enable row level security;
create policy "own or admin read" on profiles for select using(id=auth.uid() or is_admin());
create policy "admin update profiles" on profiles for update using(is_admin()) with check(is_admin());
create policy "read events" on economic_events for select to authenticated using(true);
create policy "admin events" on economic_events for all using(is_admin()) with check(is_admin());
create policy "read analysis" on ai_analysis for select to authenticated using(true);
create policy "admin analysis" on ai_analysis for all using(is_admin()) with check(is_admin());
create policy "admin read logs" on admin_logs for select using(is_admin());
create policy "admin write logs" on admin_logs for insert with check(is_admin() and admin_id=auth.uid());
-- Jadikan diri sendiri admin (setelah login Google pertama):
-- update public.profiles set role='admin' where email='EMAIL_KAMU@gmail.com';
