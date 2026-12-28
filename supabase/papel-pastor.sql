-- ============================================================
-- Papel "Pastor" e modo simples.
-- Corre no SQL Editor ANTES de publicar a nova versão do site.
-- Pode correr mais do que uma vez. Não altera dados existentes nem
-- afeta o site atual.
--
--   * Novo papel "pastor": vê tudo e não altera nada. As regras de
--     escrita de todas as tabelas só aceitam admin e líderes, por isso
--     não precisam de mudar.
--   * perfis.modo_simples: quem o tem ligado entra na página simples.
--     Desligado por defeito; não muda permissões.
-- ============================================================

begin;

alter table perfis add column if not exists modo_simples boolean not null default false;

alter table perfis drop constraint if exists perfis_papel_check;
alter table perfis add constraint perfis_papel_check
  check (papel in ('admin', 'lider', 'membro', 'pastor'));

-- O que hoje não é visível para todas as contas passa a incluir o pastor.
drop policy if exists "discipulados_select" on discipulados;
create policy "discipulados_select" on discipulados
  for select using (sou_admin() or meu_papel() in ('lider', 'pastor'));

drop policy if exists "logs: leitura só admin" on logs;
drop policy if exists "logs: leitura admin e pastor" on logs;
create policy "logs: leitura admin e pastor" on logs
  for select using (sou_admin() or meu_papel() = 'pastor');

-- Igual à de contactos-1-antes-de-publicar.sql, com o pastor a ver todos.
create or replace function contactos_visiveis()
returns table (pessoa_id uuid, contacto text)
language sql stable security definer
set search_path = public, pg_temp
as $$
  select p.id, p.contacto
  from pessoas p
  where sou_admin()
     or meu_papel() = 'pastor'
     or (
       meu_papel() = 'lider'
       and (
         p.atribuicoes = '[]'::jsonb
         or p.atribuicoes @> jsonb_build_array(jsonb_build_object('departamentoId', meu_departamento()))
       )
     )
     or p.id = (select f.pessoa_id from perfis f where f.id = auth.uid());
$$;

revoke all on function contactos_visiveis() from public, anon;
grant execute on function contactos_visiveis() to authenticated;

commit;

notify pgrst, 'reload schema';
