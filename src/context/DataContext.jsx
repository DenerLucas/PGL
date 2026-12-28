import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import {
  departamentosApi, funcoesApi, pessoasApi, escalasApi, inventarioApi, gastosApi, logsApi,
  musicasApi, escalaEventosApi, escalaEventoMusicasApi, discipuladosApi, contactosApi, contasApi, TABLES
} from "../lib/api";

const DataContext = createContext(null);

const apiByTable = {
  departamentos: departamentosApi,
  funcoes: funcoesApi,
  pessoas: pessoasApi,
  escalas: escalasApi,
  inventario: inventarioApi,
  gastos: gastosApi,
  musicas: musicasApi,
  escala_eventos: escalaEventosApi,
  escala_evento_musicas: escalaEventoMusicasApi,
  discipulados: discipuladosApi,
};

export function DataProvider({ children }) {
  const [state, setState] = useState({
    departamentos: [], funcoes: [], pessoas: [], escalas: [], inventario: [], gastos: [], logs: [],
    musicas: [], escala_eventos: [], escala_evento_musicas: [], discipulados: [],
    contactos: null, contas: null, // null = ainda não carregou ou falhou
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mounted = useRef(true);

  const refetchContactos = useCallback(async () => {
    try {
      const contactos = await contactosApi.map();
      if (mounted.current) setState((s) => ({ ...s, contactos }));
    } catch (e) {
      console.error("Erro ao carregar contactos", e);
    }
  }, []);

  const refetchContas = useCallback(async () => {
    try {
      const contas = await contasApi.list();
      if (mounted.current) setState((s) => ({ ...s, contas }));
    } catch (e) {
      console.error("Erro ao carregar contas", e);
    }
  }, []);

  const refetchTable = useCallback(async (table) => {
    if (table === "pessoas") refetchContactos();
    try {
      if (table === "logs") {
        const rows = await logsApi.list();
        if (mounted.current) setState((s) => ({ ...s, logs: rows }));
      } else {
        const rows = await apiByTable[table].list();
        if (mounted.current) setState((s) => ({ ...s, [table]: rows }));
      }
    } catch (e) {
      console.error(`Erro ao carregar "${table}"`, e);
      setError(e.message || String(e));
    }
  }, [refetchContactos]);

  const refetchAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([...TABLES.map((t) => refetchTable(t)), refetchContas()]);
    setLoading(false);
  }, [refetchTable, refetchContas]);

  useEffect(() => {
    mounted.current = true;
    refetchAll();

    // Subscrição em tempo real: se outra pessoa (ex: o avaliador) alterar
    // dados noutra aba/dispositivo, esta app atualiza-se sozinha.
    const channel = supabase.channel("ccea-realtime-changes");
    TABLES.forEach((table) => {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => refetchTable(table)
      );
    });
    channel.subscribe();

    return () => {
      mounted.current = false;
      supabase.removeChannel(channel);
    };
  }, [refetchAll, refetchTable]);

  const addLog = useCallback(async (quem, acao) => {
    try {
      await logsApi.create(quem, acao);
      refetchTable("logs");
    } catch (e) {
      console.error("Erro ao gravar log", e);
    }
  }, [refetchTable]);

  // --- CRUD genérico por entidade, com log automático ---
  function makeActions(table, labelSingular) {
    return {
      async create(obj, quem, descricao) {
        const created = await apiByTable[table].create(obj);
        await refetchTable(table);
        if (quem) addLog(quem, descricao || `Cadastrou ${labelSingular}.`);
        return created;
      },
      async update(id, obj, quem, descricao) {
        const updated = await apiByTable[table].update(id, obj);
        await refetchTable(table);
        if (quem) addLog(quem, descricao || `Editou ${labelSingular}.`);
        return updated;
      },
      async remove(id, quem, descricao) {
        await apiByTable[table].remove(id);
        await refetchTable(table);
        if (quem) addLog(quem, descricao || `Removeu ${labelSingular}.`);
      },
      // Só para tabelas cuja API tem createMany/removeMany (escalas).
      async createMany(lista, quem, descricao) {
        const created = await apiByTable[table].createMany(lista);
        await refetchTable(table);
        if (quem) addLog(quem, descricao || `Cadastrou ${labelSingular}.`);
        return created;
      },
      async removeMany(ids, quem, descricao) {
        await apiByTable[table].removeMany(ids);
        await refetchTable(table);
        if (quem) addLog(quem, descricao || `Removeu ${labelSingular}.`);
      },
    };
  }

  // Pessoa externa = registo em "pessoas" sem conta ligada. Enquanto não se sabe, não marca ninguém.
  const eExterno = (pessoaId) => !!state.contas && !state.contas.some((c) => c.pessoa_id === pessoaId);

  const value = {
    ...state,
    eExterno,
    refetchContas,
    loading,
    error,
    refetchAll,
    addLog,
    departamentosActions: makeActions("departamentos", "um departamento"),
    funcoesActions: makeActions("funcoes", "uma função"),
    pessoasActions: makeActions("pessoas", "uma pessoa"),
    escalasActions: makeActions("escalas", "uma escala"),
    inventarioActions: makeActions("inventario", "um item de inventário"),
    gastosActions: makeActions("gastos", "um gasto"),
    musicasActions: makeActions("musicas", "uma música"),
    escalaEventosActions: makeActions("escala_eventos", "um culto"),
    escalaEventoMusicasActions: makeActions("escala_evento_musicas", "uma música da escala"),
    discipuladosActions: makeActions("discipulados", "uma relação de discipulado"),
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useChurchData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useChurchData deve ser usado dentro de <DataProvider>");
  return ctx;
}
