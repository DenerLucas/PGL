-- ============================================================
-- Escalas: cada líder só escreve no seu próprio departamento.
-- Corre no SQL Editor do Supabase, depois de auth-migration.sql.
--
-- * Admin: continua com acesso total.
-- * Líder: cria, edita e apaga só escalas do departamento da sua
--   conta (perfis.departamento_id). Sem departamento, não escreve.
-- * Leitura: não muda. Os avisos de conflito precisam de ver as
--   escalas dos outros departamentos.
--
-- Cada conta só guarda um departamento. Quem lidera vários precisa
-- de papel "admin", ou de uma tabela própria de lideranças.
-- ============================================================

begin;

drop policy if exists "escalas: escrita admin ou lider" on escalas;
drop policy if exists "escalas: escrita admin ou lider do departamento" on escalas;

-- "using" protege a linha existente (editar/apagar); "with check"
-- protege a linha nova, para não se poder mover uma escala para
-- outro departamento.
create policy "escalas: escrita admin ou lider do departamento" on escalas for all
  using (
    sou_admin()
    or (meu_papel() = 'lider' and departamento_id = meu_departamento())
  )
  with check (
    sou_admin()
    or (meu_papel() = 'lider' and departamento_id = meu_departamento())
  );

commit;
