import React, { useState } from "react";
import { Users, Trash2 } from "lucide-react";
import { Card, SectionTitle, Button, Pill } from "../components/ui";
import { COLORS, userLabel, veTudo } from "../lib/constants";
import { agruparPresencas } from "../lib/escalas";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";
import { PessoaModal } from "../components/pessoas/PessoaModal";
import { AdicionarExterno, EtiquetaExterno } from "../components/pessoas/Externo";

export default function Pessoas() {
  const { profile } = useAuth();
  const { t, trOption } = useLanguage();
  const { pessoas, contactos, departamentos, funcoes, escalas, pessoasActions } = useChurchData();
  const [aEditar, setAEditar] = useState(null);
  const [erro, setErro] = useState("");

  const isAdmin = profile.papel === "admin";
  const canManage = isAdmin || profile.papel === "lider";
  const myDeptId = profile.departamentoId;
  const currentUserName = userLabel(profile, departamentos, t);

  async function guardar(dados) {
    await pessoasActions.update(aEditar.id, dados, currentUserName, `Editou a pessoa "${dados.nome}".`);
    setAEditar(null);
  }

  async function remover(p) {
    const n = agruparPresencas(escalas.filter((e) => e.pessoaId === p.id)).length;
    if (!window.confirm(t("pessoas.removeConfirm", { name: p.nome, n }))) return;
    setErro("");
    try {
      await pessoasActions.remove(p.id, currentUserName, `Removeu a pessoa "${p.nome}".`);
    } catch (e) {
      console.error("Erro ao remover pessoa", e);
      setErro(t("escalas.removeError"));
    }
  }

  // O líder também vê quem ainda não tem departamento, para poder escalar ou completar a ficha.
  const visiveis = (veTudo(profile)
    ? pessoas
    : pessoas.filter((p) => p.atribuicoes.some((a) => a.departamentoId === myDeptId) || (canManage && p.atribuicoes.length === 0))
  ).slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt"));

  return (
    <div>
      <SectionTitle
        icon={Users}
        title={t("pessoas.title")}
        subtitle={t("pessoas.subtitle")}
        action={<AdicionarExterno variant="primary" />}
      />
      {erro && <div role="alert" style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem", marginBottom: 14 }}>{erro}</div>}
      {visiveis.length === 0 && (
        <Card><p style={{ textAlign: "center", color: COLORS.textSoft, margin: 0, padding: 12 }}>{t("pessoas.noPeople")}</p></Card>
      )}

      <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {visiveis.map((p) => (
          <Card key={p.id} style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <h3 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.02rem", overflowWrap: "anywhere" }}>{p.nome}</h3>
                <EtiquetaExterno pessoaId={p.id} />
              </div>
              {contactos?.[p.id] && <div style={{ fontSize: "0.84rem", color: COLORS.textSoft, marginTop: 4, overflowWrap: "anywhere" }}>{contactos[p.id]}</div>}
            </div>

            <div style={{ fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: 4 }}>
              {p.atribuicoes.map((a) => {
                const dep = departamentos.find((x) => x.id === a.departamentoId);
                const funs = a.funcaoIds.map((fid) => funcoes.find((f) => f.id === fid)?.nome).filter(Boolean);
                return <div key={a.departamentoId}><strong>{dep?.nome}</strong>{funs.length ? `: ${funs.join(", ")}` : ""}</div>;
              })}
              {p.atribuicoes.length === 0 && <span style={{ color: COLORS.textSoft }}>{t("pessoas.noDept")}</span>}
            </div>

            {p.disponibilidade.length > 0 && (
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {p.disponibilidade.map((d) => <Pill key={d} tone="valores">{trOption("diasSemana", d)}</Pill>)}
              </div>
            )}

            {canManage && (
              <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                <Button variant="secondary" onClick={() => setAEditar(p)} style={{ minHeight: 44, flex: 1, justifyContent: "center" }}>{t("common.edit")}</Button>
                {isAdmin && (
                  <Button variant="danger" onClick={() => remover(p)} aria-label={`${t("common.remove")} ${p.nome}`} style={{ minHeight: 44, minWidth: 44, justifyContent: "center" }}>
                    <Trash2 size={15} />
                  </Button>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      {aEditar && (
        <PessoaModal pessoa={aEditar} contacto={contactos ? contactos[aEditar.id] : undefined} onClose={() => setAEditar(null)} onSave={guardar} />
      )}
    </div>
  );
}
