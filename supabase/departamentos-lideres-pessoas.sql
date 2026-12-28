-- ============================================================
-- Líderes de departamento escolhidos na lista de Pessoas.
-- Corre no SQL Editor do Supabase ANTES de publicar a nova versão
-- da página Departamentos. Pode correr mais do que uma vez.
--
-- Só acrescenta uma coluna. Os nomes já escritos à mão
-- (departamentos.lideres) ficam como estão, e as permissões também:
-- todos leem, só o admin escreve.
-- ============================================================

alter table departamentos
  add column if not exists lideres_ids uuid[] not null default '{}';

comment on column departamentos.lideres_ids is
  'ids de pessoas que lideram o departamento. Substitui os nomes escritos à mão em "lideres".';

-- Faz a API reconhecer já a coluna nova.
notify pgrst, 'reload schema';
