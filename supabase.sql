-- Pode rodar quantas vezes quiser: não dá erro e não apaga dados.
-- Supabase: SQL Editor > New query > cole tudo > Run

-- 1) Tabela de inscrições (se já existir, só completa o que faltar)
create table if not exists inscricoes(
  id bigint generated always as identity primary key,
  created_at timestamptz default now()
);
alter table inscricoes add column if not exists nome text;
alter table inscricoes add column if not exists nascimento date;
alter table inscricoes add column if not exists camiseta text;
alter table inscricoes add column if not exists telefone text;
alter table inscricoes add column if not exists email text;
alter table inscricoes add column if not exists igreja text;
alter table inscricoes add column if not exists nome_pais text;
alter table inscricoes add column if not exists telefone_pais text;
alter table inscricoes add column if not exists medicamento text;
alter table inscricoes add column if not exists alergia text;
alter table inscricoes add column if not exists restricao text;
alter table inscricoes add column if not exists obs text;
alter table inscricoes add column if not exists pago boolean default false;

-- 2) Regras de segurança: público só envia inscrição; admin logado vê e edita tudo
alter table inscricoes enable row level security;
drop policy if exists "qualquer um se inscreve" on inscricoes;
drop policy if exists "admin logado faz tudo" on inscricoes;
create policy "qualquer um se inscreve" on inscricoes for insert to anon with check (true);
create policy "admin logado faz tudo" on inscricoes for all to authenticated using (true) with check (true);

-- 3) Contador de vagas (o público vê só o número, nunca os dados)
create or replace function total_inscritos() returns int language sql security definer set search_path = public as $$ select count(*)::int from inscricoes $$;
grant execute on function total_inscritos() to anon, authenticated;

-- 4) Textos editáveis do site
create table if not exists config(id int primary key, dados jsonb not null default '{}');
alter table config enable row level security;
drop policy if exists "todos leem o conteudo" on config;
drop policy if exists "admin edita o conteudo" on config;
create policy "todos leem o conteudo" on config for select to anon, authenticated using (true);
create policy "admin edita o conteudo" on config for all to authenticated using (true) with check (true);

-- 5) Permissões de acesso (é isto que corrige "permission denied for table")
grant usage on schema public to anon, authenticated;
grant insert on table inscricoes to anon;
grant select, insert, update, delete on table inscricoes to authenticated;
grant select on table config to anon, authenticated;
grant insert, update, delete on table config to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Depois: Authentication > Users > Add user (e-mail e senha do admin, marque Auto Confirm User)
