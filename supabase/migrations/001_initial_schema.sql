-- SolarLead AI: esquema multiempresa y RLS. Ejecutar en Supabase SQL Editor.
create table public.companies (id uuid primary key default gen_random_uuid(), name text not null, logo_url text, email text, phone text, website text, primary_color text default '#047857', legal_text text, created_at timestamptz default now());
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, company_id uuid not null references public.companies(id) on delete cascade, name text not null, email text not null, created_at timestamptz default now());
create type public.lead_status as enum ('Nuevo','Contactado','Presupuesto enviado','Ganado','Perdido');
create table public.leads (id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade, name text not null, email text not null, phone text, postal_code text, property_type text, monthly_bill numeric, annual_kwh numeric, battery boolean default false, result_json jsonb not null, status public.lead_status default 'Nuevo', notes text, created_at timestamptz default now());
create table public.reports (id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.leads(id) on delete cascade, pdf_url text not null, created_at timestamptz default now());
alter table public.companies enable row level security; alter table public.profiles enable row level security; alter table public.leads enable row level security; alter table public.reports enable row level security;
create function public.current_company_id() returns uuid language sql stable security definer set search_path = public as $$ select company_id from public.profiles where id = auth.uid() $$;
create policy "company members read company" on public.companies for select using (id = public.current_company_id());
create policy "profile is own" on public.profiles for select using (id = auth.uid());
create policy "company leads isolated" on public.leads for all using (company_id = public.current_company_id()) with check (company_id = public.current_company_id());
create policy "reports follow lead company" on public.reports for all using (exists (select 1 from public.leads l where l.id=lead_id and l.company_id=public.current_company_id()));
