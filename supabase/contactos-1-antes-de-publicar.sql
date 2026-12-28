-- ============================================================
-- Contactos protegidos, parte 1 de 2.
-- Corre no SQL Editor ANTES de publicar a nova versão do site.
-- Pode correr mais do que uma vez. Não altera dados nem afeta o
-- site atual.
--
-- Cria a função que devolve só os contactos que cada conta pode ver:
--   * admin e pastor: todos
--   * líder: pessoas do seu departamento e pessoas sem departamento
--   * restantes contas: só o seu próprio contacto
-- ============================================================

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

notify pgrst, 'reload schema';
