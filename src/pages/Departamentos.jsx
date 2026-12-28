import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Plus, X, AlertTriangle, Info } from "lucide-react";
import { Card, SectionTitle, Field, Select, Button } from "../components/ui";
import { COLORS, userLabel } from "../lib/constants";
import { supabase } from "../lib/supabaseClient";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

// Só o admin altera; os textos de edição ficam em português. O pastor vê apenas líderes e pessoas.
export default function Departamentos() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { departamentos, pessoas, inventario, departamentosActions } = useChurchData();
  const [contas, setContas] = useState(null); // null enquanto não se sabe o tipo de conta de cada pessoa
  const [erroContas, setErroContas] = useState(false);
  const isAdmin = profile.papel === "admin";
  const currentUserName = userLabel(profile, departamentos, t);

  useEffect(() => {
    let ativo = true;
    supabase.from("perfis").select("id, papel, departamento_id, pessoa_id").then(({ data, error }) => {
      if (!ativo) return;
      if (error) setErroContas(true);
      else setContas(data || []);
    });
    return () => { ativo = false; };
  }, []);

  async function guardarLideres(dep, lideres_ids, descricao) {
    await departamentosActions.update(dep.id, { lideres_ids }, currentUserName, descricao);
  }

  return (
    <div>
      <SectionTitle icon={Building2} title={t("departamentos.title")} subtitle={t("departamentos.subtitle")} />
      {erroContas && (
        <Aviso tone="danger">Não foi possível verificar os tipos de conta. Atualiza a página antes de adicionar líderes.</Aviso>
      )}
      <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
        {departamentos.map((dep) => {
          const nPessoas = pessoas.filter(p => p.atribuicoes.some(a => a.departamentoId === dep.id)).length;
          const nItens = inventario.filter(i => i.departamentoId === dep.id).length;
          return (
            <Card key={dep.id}>
              <h3 style={{ margin: "0 0 4px", fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.02rem" }}>{dep.nome}</h3>
              <div style={{ display: "flex", gap: 12, fontSize: "0.78rem", color: COLORS.textSoft, marginBottom: 10 }}>
                <span>{nPessoas} {t("fields.peopleCount")}</span><span>·</span><span>{nItens} {t("fields.itemsCount")}</span>
              </div>
              {isAdmin ? (
                <LideresDoDepartamento
                  dep={dep} departamentos={departamentos} pessoas={pessoas} contas={contas}
                  onGuardar={(ids, descricao) => guardarLideres(dep, ids, descricao)}
                />
              ) : <SoLeitura dep={dep} pessoas={pessoas} t={t} />}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SoLeitura({ dep, pessoas, t }) {
  const ids = dep.lideres_ids || [];
  const lideres = ids.map((id) => pessoas.find((p) => p.id === id)?.nome).filter(Boolean);
  const nomes = lideres.length > 0 ? lideres : dep.lideres || [];
  const outros = pessoas.filter((p) => !ids.includes(p.id) && p.atribuicoes.some((a) => a.departamentoId === dep.id)).map((p) => p.nome);
  return (
    <div style={{ fontSize: "0.88rem", display: "flex", flexDirection: "column", gap: 6 }}>
      <strong>{nomes.length > 0 ? t("simples.leader", { names: nomes.join(", ") }) : t("simples.noLeader")}</strong>
      {outros.length > 0 && <span>{outros.sort((a, b) => a.localeCompare(b, "pt")).join(", ")}</span>}
    </div>
  );
}

function Aviso({ tone, children }) {
  const cores = tone === "danger" ? { bg: "#F3DAD2", fg: "#8A3A28" } : { bg: "#F4E3C1", fg: "#7A4E12" };
  const Icone = tone === "danger" ? AlertTriangle : Info;
  return (
    <div role="alert" style={{ background: cores.bg, color: cores.fg, borderRadius: 8, padding: "10px 12px", fontSize: "0.82rem", display: "flex", gap: 8, marginBottom: 10 }}>
      <Icone size={16} style={{ flexShrink: 0, marginTop: 1 }} />
      <div>{children}</div>
    </div>
  );
}

function LideresDoDepartamento({ dep, departamentos, pessoas, contas, onGuardar }) {
  const navigate = useNavigate();
  const [pessoaId, setPessoaId] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState("");

  // Ignora ids de pessoas que entretanto foram apagadas.
  const lideres = (dep.lideres_ids || []).map((id) => pessoas.find((p) => p.id === id)).filter(Boolean);
  const nomesAntigos = dep.lideres || [];

  const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt");
  const disponiveis = pessoas.filter((p) => !lideres.some((l) => l.id === p.id)).sort(porNome);
  const doDept = disponiveis.filter((p) => p.atribuicoes.some((a) => a.departamentoId === dep.id));
  const outras = disponiveis.filter((p) => !doDept.includes(p));

  const pessoa = disponiveis.find((p) => p.id === pessoaId);
  const conta = pessoa && (contas || []).find((c) => c.pessoa_id === pessoa.id);
  const incompativel = conta?.papel === "membro";
  const liderNoutroDept = conta?.papel === "lider" && conta.departamento_id !== dep.id;
  const nomeDeptDaConta = departamentos.find((d) => d.id === conta?.departamento_id)?.nome;

  async function guardar(ids, descricao) {
    setErro("");
    setAGuardar(true);
    try {
      await onGuardar(ids, descricao);
      setPessoaId("");
    } catch (e) {
      console.error("Erro ao guardar líderes", e);
      setErro("Não foi possível guardar. Verifica a ligação e tenta de novo.");
    } finally {
      setAGuardar(false);
    }
  }

  const ids = lideres.map((l) => l.id);

  return (
    <div>
      <div style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, marginBottom: 6 }}>Líder(es)</div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
        {lideres.map((l) => (
          <div key={l.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, background: COLORS.missao, borderRadius: 8, paddingLeft: 12 }}>
            <span style={{ fontWeight: 600, fontSize: "0.88rem", minWidth: 0, overflowWrap: "anywhere" }}>{l.nome}</span>
            <button
              type="button" disabled={aGuardar} aria-label={`Retirar ${l.nome} de líder`}
              onClick={() => {
                if (window.confirm(`Retirar "${l.nome}" de líder de ${dep.nome}?`)) {
                  guardar(ids.filter((id) => id !== l.id), `Retirou "${l.nome}" de líder do departamento "${dep.nome}".`);
                }
              }}
              style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
            >
              <X size={16} />
            </button>
          </div>
        ))}
        {lideres.length === 0 && (
          <span style={{ fontSize: "0.82rem", color: COLORS.textSoft }}>
            {nomesAntigos.length > 0
              ? `Escrito antes: ${nomesAntigos.join(", ")}. Escolhe a pessoa na lista.`
              : "Sem líder definido."}
          </span>
        )}
      </div>

      <Field label="Adicionar líder">
        <Select value={pessoa ? pessoaId : ""} disabled={aGuardar} onChange={(e) => { setPessoaId(e.target.value); setErro(""); }} style={{ width: "100%", minHeight: 44 }}>
          <option value="">Selecionar pessoa...</option>
          {doDept.length > 0 && (
            <optgroup label={`Pessoas de ${dep.nome}`}>
              {doDept.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </optgroup>
          )}
          {outras.length > 0 && (
            <optgroup label="Outras pessoas">
              {outras.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </optgroup>
          )}
        </Select>
      </Field>

      {(pessoa || erro) && <div style={{ height: 10 }} />}

      {pessoa && incompativel && (
        <Aviso tone="danger">
          <strong>Tipo de conta incompatível com a função.</strong> A conta de {pessoa.nome} é de membro. Primeiro, muda-a para líder na página Utilizadores.
          <div style={{ marginTop: 8 }}>
            <Button variant="danger" onClick={() => navigate("/utilizadores")} style={{ minHeight: 44 }}>Abrir Utilizadores</Button>
          </div>
        </Aviso>
      )}
      {pessoa && liderNoutroDept && (
        <Aviso>
          A conta de {pessoa.nome} é de líder em {nomeDeptDaConta || "outro departamento"}. Podes adicionar, mas só consegue gerir as escalas desse departamento.
        </Aviso>
      )}
      {pessoa && conta?.papel === "pastor" && (
        <Aviso>A conta de {pessoa.nome} é de Pastor. Podes adicionar, mas essa conta só vê: não consegue gerir as escalas.</Aviso>
      )}
      {pessoa && contas && !conta && (
        <Aviso>Não há nenhuma conta ligada a {pessoa.nome}. Podes adicionar, mas só consegue gerir as escalas se tiver conta de líder ou de administrador.</Aviso>
      )}
      {erro && <Aviso tone="danger">{erro}</Aviso>}

      {pessoa && !incompativel && (
        <Button
          disabled={!contas || aGuardar}
          onClick={() => guardar([...ids, pessoa.id], `Definiu "${pessoa.nome}" como líder do departamento "${dep.nome}".`)}
          style={{ width: "100%", minHeight: 44, justifyContent: "center" }}
        >
          <Plus size={16} /> {aGuardar ? "A guardar..." : "Adicionar líder"}
        </Button>
      )}
    </div>
  );
}
