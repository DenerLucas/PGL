-- ============================================================
-- Contactos protegidos, parte 2 de 2.
-- Corre no SQL Editor SÓ DEPOIS de a nova versão do site estar no ar
-- e de teres corrido a parte 1. Antes disso, o site antigo deixa de
-- conseguir carregar a lista de pessoas.
-- Pode correr mais do que uma vez. Não altera dados.
--
-- A leitura direta de "pessoas" deixa de incluir a coluna contacto.
-- Os contactos passam a vir só de contactos_visiveis().
--
-- Se um dia acrescentares uma coluna a "pessoas" que o site tenha de
-- ler, junta-a também à lista do "grant select" em baixo.
-- ============================================================

begin;

do $$
begin
  if to_regprocedure('public.contactos_visiveis()') is null then
    raise exception 'Corre primeiro contactos-1-antes-de-publicar.sql';
  end if;
end $$;

revoke select on pessoas from anon, authenticated;
grant select (id, nome, disponibilidade, atribuicoes, created_at) on pessoas to authenticated;

commit;

notify pgrst, 'reload schema';

-- Para voltar atrás:
--   grant select on pessoas to authenticated;
