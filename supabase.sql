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

-- 2) Textos editáveis do site
create table if not exists config(id int primary key, dados jsonb not null default '{}');

-- 3) Regras de segurança
--    Público: só ENVIA inscrição e lê os textos do site.
--    Admin (e-mail abaixo, igual ao ADMIN_EMAIL do js/config.js): lê, edita e apaga tudo.
alter table inscricoes enable row level security;
alter table config enable row level security;
drop policy if exists "qualquer um se inscreve" on inscricoes;
drop policy if exists "admin logado faz tudo" on inscricoes;
drop policy if exists "admin faz tudo" on inscricoes;
drop policy if exists "todos leem o conteudo" on config;
drop policy if exists "admin edita o conteudo" on config;
create policy "qualquer um se inscreve" on inscricoes for insert to anon with check (true);
create policy "admin faz tudo" on inscricoes for all to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@acampadentro.com') with check ((auth.jwt() ->> 'email') = 'admin@acampadentro.com');
create policy "todos leem o conteudo" on config for select to anon, authenticated using (true);
create policy "admin edita o conteudo" on config for all to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@acampadentro.com') with check ((auth.jwt() ->> 'email') = 'admin@acampadentro.com');

-- 4) Contador de vagas (o público vê só o número, nunca os dados)
create or replace function total_inscritos() returns int language sql security definer set search_path = public as $$ select count(*)::int from inscricoes $$;
grant execute on function total_inscritos() to anon, authenticated;

-- 5) Permissões de acesso
grant usage on schema public to anon, authenticated;
grant insert on table inscricoes to anon;
grant select, insert, update, delete on table inscricoes to authenticated;
grant select on table config to anon, authenticated;
grant insert, update, delete on table config to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- 6) Usuário do painel, criado automaticamente. Login no site: só a senha  ->  admin12
--    (troque depois dentro do painel: aba Site > Segurança)
do $$
declare uid uuid := gen_random_uuid();
begin
  if not exists (select 1 from auth.users where email = 'admin@acampadentro.com') then
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', 'admin@acampadentro.com',
      extensions.crypt('admin12', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', 'admin@acampadentro.com'), 'email', now(), now(), now());
  end if;
end $$;

-- Se você JÁ tinha criado esse usuário com outra senha e quer voltar para admin12, rode só esta linha:
-- update auth.users set encrypted_password = extensions.crypt('admin12', extensions.gen_salt('bf')) where email = 'admin@acampadentro.com';
