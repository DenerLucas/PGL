import React, { useState } from "react";
import { Plus, X, Check, AlertTriangle } from "lucide-react";
import { Card, Button, Modal, Field, TextInput, Select } from "../ui";
import { COLORS, DIAS_SEMANA } from "../../lib/constants";
import { useChurchData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../lib/i18n";

export const PESSOA_VAZIA = { id: null, nome: "", disponibilidade: [], atribuicoes: [] };

function Etiqueta({ ativa, cor, onClick, children }) {
  return (
    <button
      type="button" onClick={onClick} aria-pressed={ativa}
      style={{
        padding: "6px 14px", minHeight: 40, borderRadius: 999, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
        border: `1.5px solid ${ativa ? cor : COLORS.border}`, background: ativa ? cor : "transparent", color: ativa ? "#fff" : COLORS.textSoft
      }}
    >
      {children}
    </button>
  );
}

const rotulo = { fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, marginBottom: 6 };
const comparar = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

// Criar ou editar uma pessoa. Uma pessoa nova não tem conta: fica "Externo" até lhe ligarem uma.
// "contacto" é undefined quando esta conta não o pode ver ou quando não carregou; nesse caso não é gravado.
export function PessoaModal({ pessoa, contacto: contactoInicial, onClose, onSave }) {
  const { profile } = useAuth();
  const { t, trOption } = useLanguage();
  const { departamentos, funcoes, pessoas } = useChurchData();
  const isAdmin = profile.papel === "admin";
  const nova = !pessoa.id;
  const podeContacto = nova || contactoInicial !== undefined;

  const [nome, setNome] = useState(pessoa.nome);
  const [contacto, setContacto] = useState(contactoInicial || "");
  const [disponibilidade, setDisponibilidade] = useState(pessoa.disponibilidade);
  const [atribuicoes, setAtribuicoes] = useState(pessoa.atribuicoes);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState("");

  const editavel = (depId) => isAdmin || depId === profile.departamentoId;
  const livres = departamentos.filter((d) => editavel(d.id) && !atribuicoes.some((a) => a.departamentoId === d.id));
  const nomeRepetido = nova && nome.trim() && pessoas.some((p) => comparar(p.nome) === comparar(nome));

  const mudar = (idx, novaAtribuicao) => setAtribuicoes((cur) => cur.map((a, i) => (i === idx ? novaAtribuicao : a)));

  async function guardar() {
    if (aGuardar) return;
    setErro("");
    setAGuardar(true);
    try {
      await onSave({ nome: nome.trim(), disponibilidade, atribuicoes, ...(podeContacto ? { contacto: contacto.trim() } : {}) });
    } catch (e) {
      console.error("Erro ao guardar pessoa", e);
      setErro(t("pessoas.saveError"));
      setAGuardar(false);
    }
  }

  return (
    <Modal title={t(nova ? "pessoas.addExternal" : "pessoas.editPerson")} onClose={onClose} wide>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {nova && <p style={{ margin: 0, fontSize: "0.82rem", color: COLORS.textSoft }}>{t("pessoas.externalHint")}</p>}
        <Field label={t("common.name")}><TextInput value={nome} onChange={(e) => setNome(e.target.value)} placeholder={t("fields.fullName")} style={{ minHeight: 44 }} /></Field>
        {nomeRepetido && (
          <div style={{ background: "#F4E3C1", color: "#7A4E12", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem", display: "flex", gap: 8 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} /> {t("pessoas.sameName")}
          </div>
        )}
        {podeContacto && (
          <Field label={t("fields.contact")}><TextInput value={contacto} onChange={(e) => setContacto(e.target.value)} placeholder={t("fields.contactPlaceholder")} style={{ minHeight: 44 }} /></Field>
        )}

        <div role="group" aria-label={t("fields.availability")}>
          <div style={rotulo}>{t("fields.availability")}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {DIAS_SEMANA.map((dia) => (
              <Etiqueta
                key={dia} ativa={disponibilidade.includes(dia)} cor={COLORS.comunidade}
                onClick={() => setDisponibilidade((cur) => cur.includes(dia) ? cur.filter((d) => d !== dia) : [...cur, dia])}
              >
                {trOption("diasSemana", dia)}
              </Etiqueta>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ ...rotulo, marginBottom: 0 }}>{t("fields.deptsAndRoles")}</span>
            {livres.length > 0 && (
              <Button variant="secondary" onClick={() => setAtribuicoes((cur) => [...cur, { departamentoId: livres[0].id, funcaoIds: [] }])} style={{ padding: "5px 12px", fontSize: "0.8rem", minHeight: 44 }}>
                <Plus size={13} /> {t("common.add")}
              </Button>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {atribuicoes.map((a, idx) => {
              const dep = departamentos.find((d) => d.id === a.departamentoId);
              const funcoesDoDept = funcoes.filter((f) => f.departamentoId === a.departamentoId);
              // Um líder vê os outros departamentos da pessoa, mas não os pode alterar.
              if (!editavel(a.departamentoId)) {
                const nomes = a.funcaoIds.map((id) => funcoes.find((f) => f.id === id)?.nome).filter(Boolean).join(", ");
                return (
                  <div key={a.departamentoId} style={{ background: COLORS.missaoDark, borderRadius: 10, padding: "10px 12px", fontSize: "0.84rem", color: COLORS.info }}>
                    <strong>{dep?.nome || "?"}</strong>{nomes ? `: ${nomes}` : ""}
                    <div style={{ fontSize: "0.76rem", color: COLORS.textSoft }}>{t("pessoas.otherDeptLocked")}</div>
                  </div>
                );
              }
              return (
                <Card key={a.departamentoId} style={{ padding: 12 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                    <Select aria-label={t("common.department")} value={a.departamentoId} onChange={(e) => mudar(idx, { departamentoId: e.target.value, funcaoIds: [] })} style={{ flex: 1, minWidth: 0, minHeight: 44 }}>
                      {departamentos.filter((d) => d.id === a.departamentoId || livres.includes(d)).map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
                    </Select>
                    <button
                      type="button" aria-label={`${t("common.remove")} ${dep?.nome || ""}`}
                      onClick={() => setAtribuicoes((cur) => cur.filter((_, i) => i !== idx))}
                      style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer", width: 44, height: 44, flexShrink: 0 }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {funcoesDoDept.map((f) => {
                      const ativa = a.funcaoIds.includes(f.id);
                      return (
                        <Etiqueta key={f.id} ativa={ativa} cor={COLORS.comunidade} onClick={() => mudar(idx, { ...a, funcaoIds: ativa ? a.funcaoIds.filter((id) => id !== f.id) : [...a.funcaoIds, f.id] })}>
                          {f.nome}
                        </Etiqueta>
                      );
                    })}
                    {funcoesDoDept.length === 0 && <span style={{ fontSize: "0.78rem", color: COLORS.textSoft }}>{t("fields.noRolesInDept")}</span>}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {erro && <div role="alert" style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem" }}>{erro}</div>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose} style={{ minHeight: 44 }}>{t("common.cancel")}</Button>
          <Button disabled={!nome.trim() || aGuardar} onClick={guardar} style={{ minHeight: 44 }}>
            <Check size={16} /> {t(aGuardar ? "common.saving" : "common.save")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
