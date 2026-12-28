-- ============================================================
-- Escalas: impede repetir a mesma pessoa com a mesma função no
-- mesmo culto. Continua a permitir várias funções diferentes.
-- Corre no SQL Editor do Supabase. Pode correr mais do que uma vez.
--
-- Não altera nem apaga dados. Se já houver repetições, o comando
-- falha com "could not create unique index" e nada muda.
-- ============================================================

create unique index if not exists escalas_evento_pessoa_funcao_key
  on escalas (evento_id, pessoa_id, funcao_id);
