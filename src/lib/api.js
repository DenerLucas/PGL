import { supabase } from "./supabaseClient";

// Converte colunas snake_case da base de dados para camelCase usado na UI
function fromRow(row) {
  if (!row) return row;
  const { departamento_id, funcao_id, pessoa_id, evento_id, ...rest } = row;
  return {
    ...rest,
    ...(departamento_id !== undefined ? { departamentoId: departamento_id } : {}),
    ...(funcao_id !== undefined ? { funcaoId: funcao_id } : {}),
    ...(pessoa_id !== undefined ? { pessoaId: pessoa_id } : {}),
    ...(evento_id !== undefined ? { eventoId: evento_id } : {}),
  };
}

// Converte objetos camelCase da UI de volta para snake_case da base de dados
function toRow(obj) {
  const { departamentoId, funcaoId, pessoaId, eventoId, id, created_at, ...rest } = obj;
  return {
    ...rest,
    ...(departamentoId !== undefined ? { departamento_id: departamentoId } : {}),
    ...(funcaoId !== undefined ? { funcao_id: funcaoId } : {}),
    ...(pessoaId !== undefined ? { pessoa_id: pessoaId } : {}),
    ...(eventoId !== undefined ? { evento_id: eventoId } : {}),
  };
}

function makeEntityApi(table, colunas = "*") {
  return {
    async list() {
      const { data, error } = await supabase.from(table).select(colunas).order("created_at", { ascending: true });
      if (error) throw error;
      return (data || []).map(fromRow);
    },
    async create(obj) {
      const { data, error } = await supabase.from(table).insert(toRow(obj)).select(colunas).single();
      if (error) throw error;
      return fromRow(data);
    },
    async update(id, obj) {
      const { data, error } = await supabase.from(table).update(toRow(obj)).eq("id", id).select(colunas).single();
      if (error) throw error;
      return fromRow(data);
    },
    async remove(id) {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
  };
}

export const departamentosApi = makeEntityApi("departamentos");
export const funcoesApi = makeEntityApi("funcoes");
// "contacto" fica de fora: a base de dados não o entrega na leitura geral.
// Os contactos que esta conta pode ver vêm de contactosApi.
export const pessoasApi = makeEntityApi("pessoas", "id, nome, disponibilidade, atribuicoes, created_at");
export const contactosApi = {
  // Devolve { [pessoaId]: contacto }. Quem não está no objeto não pode ser visto por esta conta.
  async map() {
    const { data, error } = await supabase.rpc("contactos_visiveis");
    if (error) throw error;
    return Object.fromEntries((data || []).map((r) => [r.pessoa_id, r.contacto || ""]));
  },
};
// Contas de login, para saber que pessoas têm conta na app.
export const contasApi = {
  async list() {
    const { data, error } = await supabase.from("perfis").select("id, pessoa_id");
    if (error) throw error;
    return data || [];
  },
};
export const escalasApi = {
  ...makeEntityApi("escalas"),
  // Um só pedido: ou grava/apaga todas as linhas, ou nenhuma.
  async createMany(lista) {
    const { data, error } = await supabase.from("escalas").insert(lista.map(toRow)).select();
    if (error) throw error;
    return (data || []).map(fromRow);
  },
  async removeMany(ids) {
    const { error } = await supabase.from("escalas").delete().in("id", ids);
    if (error) throw error;
  },
};
export const inventarioApi = makeEntityApi("inventario");
export const gastosApi = makeEntityApi("gastos");

// Tabelas novas do módulo de repertório/músicas: usam os nomes de coluna
// tal como estão na base de dados (snake_case) porque só são consumidas
// dentro do próprio módulo de Escalas — não precisam do mapeamento acima.
function makeRawEntityApi(table, orderBy = "created_at", ascending = true) {
  return {
    async list() {
      const { data, error } = await supabase.from(table).select("*").order(orderBy, { ascending });
      if (error) throw error;
      return data || [];
    },
    async create(obj) {
      const { data, error } = await supabase.from(table).insert(obj).select().single();
      if (error) throw error;
      return data;
    },
    async update(id, obj) {
      const { data, error } = await supabase.from(table).update(obj).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    async remove(id) {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
  };
}

export const musicasApi = makeRawEntityApi("musicas", "nome", true);
export const discipuladosApi = makeRawEntityApi("discipulados", "created_at", true);
export const escalaEventosApi = {
  ...makeRawEntityApi("escala_eventos", "data", false),
  // Encontra o evento (culto) para esta combinação de departamento/data/período,
  // ou cria um novo se ainda não existir. Usado sempre que se escala a
  // primeira pessoa para um culto novo.
  async getOrCreate(departamento_id, data, periodo) {
    const procurar = () => supabase
      .from("escala_eventos")
      .select("*")
      .eq("departamento_id", departamento_id)
      .eq("data", data)
      .eq("periodo", periodo)
      .maybeSingle();
    const { data: existing, error: e1 } = await procurar();
    if (e1) throw e1;
    if (existing) return existing;

    const { data: created, error: e2 } = await supabase
      .from("escala_eventos")
      .insert({ departamento_id, data, periodo })
      .select()
      .single();
    if (e2?.code === "23505") {
      // Outra pessoa criou o mesmo culto entretanto: usa esse.
      const { data: outro, error: e3 } = await procurar();
      if (e3) throw e3;
      if (outro) return outro;
    }
    if (e2) throw e2;
    return created;
  },
};
export const escalaEventoMusicasApi = makeRawEntityApi("escala_evento_musicas", "ordem", true);

export const logsApi = {
  async list() {
    const { data, error } = await supabase.from("logs").select("*").order("quando", { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async create(quem, acao) {
    const { error } = await supabase.from("logs").insert({ quem, acao });
    if (error) throw error;
  },
};

export const TABLES = [
  "departamentos", "funcoes", "pessoas", "escalas", "inventario", "gastos", "logs",
  "musicas", "escala_eventos", "escala_evento_musicas", "discipulados",
];
