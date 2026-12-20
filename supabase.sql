-- Rode no Supabase: SQL Editor > New query > cole tudo > Run

-- Inscrições
create table inscricoes(
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  nome text, nascimento date, camiseta text, telefone text, email text, igreja text,
  nome_pais text, telefone_pais text,
  medicamento text, alergia text, restricao text, obs text,
  pago boolean default false
);
alter table inscricoes enable row level security;
create policy "qualquer um se inscreve" on inscricoes for insert to anon with check (true);
create policy "admin logado faz tudo" on inscricoes for all to authenticated using (true) with check (true);

-- Contador de vagas (público vê só o número, nunca os dados)
create function total_inscritos() returns int language sql security definer as $$ select count(*)::int from inscricoes $$;
grant execute on function total_inscritos() to anon, authenticated;

-- Textos editáveis do site
create table config(id int primary key, dados jsonb not null default '{}');
alter table config enable row level security;
create policy "todos leem o conteudo" on config for select to anon, authenticated using (true);
create policy "admin edita o conteudo" on config for all to authenticated using (true) with check (true);

-- Depois: Authentication > Users > Add user (e-mail e senha do admin)
