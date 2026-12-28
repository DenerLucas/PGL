import React, { useState, useEffect } from "react";
import { Check, AlertTriangle } from "lucide-react";
import { Button, Modal, Field, TextInput, Select } from "../ui";
import { COLORS, PERIODOS, hojeLisboa } from "../../lib/constants";
import { permiteVariasFuncoes } from "../../lib/escalas";
import { useLanguage } from "../../lib/i18n";
import { calcularAvisos } from "./comum";

// Pessoa e função(ões). No Louvor escolhem-se várias funções; nos outros, uma.
// "itensDoCulto" são as linhas já gravadas para esse culto.
function CamposPessoaFuncoes({ dep, funcoes, pessoas, itensDoCulto, pessoaId, funcaoIds, onPessoa, onFuncoes }) {
  const { t } = useLanguage();
  const varias = permiteVariasFuncoes(dep);
  const funcoesDoDept = funcoes.filter((f) => f.departamentoId === dep?.id);
  const pessoasDoDept = pessoas.filter((p) => p.atribuicoes.some((a) => a.departamentoId === dep?.id));
  const jaTem = (pId, fId) => itensDoCulto.some((e) => e.pessoaId === pId && e.funcaoId === fId);
  const jaEscalada = (pId) => itensDoCulto.some((e) => e.pessoaId === pId);

  return (
    <>
      <Field label={t("fields.person")}>
        <Select value={pessoaId} onChange={(e) => onPessoa(e.target.value)} style={{ minHeight: 44 }}>
          <option value="">{t("common.select")}</option>
          {pessoasDoDept.map((p) => {
            const completa = varias
              ? funcoesDoDept.length > 0 && funcoesDoDept.every((f) => jaTem(p.id, f.id))
              : jaEscalada(p.id);
            return (
              <option key={p.id} value={p.id} disabled={completa}>
                {p.nome}{jaEscalada(p.id) ? ` ${t("escalas.alreadyScheduled")}` : ""}
              </option>
            );
          })}
        </Select>
      </Field>

      {varias ? (
        <div role="group" aria-label={t("escalas.rolesMultiple")}>
          <div style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, marginBottom: 6 }}>{t("escalas.rolesMultiple")}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {funcoesDoDept.map((f) => {
              const gravada = pessoaId && jaTem(pessoaId, f.id);
              const ativa = gravada || funcaoIds.includes(f.id);
              return (
                <Button
                  key={f.id} variant={ativa ? "primary" : "secondary"} disabled={!!gravada} aria-pressed={!!ativa}
                  onClick={() => onFuncoes(funcaoIds.includes(f.id) ? funcaoIds.filter((id) => id !== f.id) : [...funcaoIds, f.id])}
                  style={{ minHeight: 44, padding: "8px 14px", fontSize: "0.84rem" }}
                >
                  {ativa && <Check size={14} />} {f.nome}
                </Button>
              );
            })}
          </div>
        </div>
      ) : (
        <Field label={t("fields.role")}>
          <Select value={funcaoIds[0] || ""} onChange={(e) => onFuncoes(e.target.value ? [e.target.value] : [])} style={{ minHeight: 44 }}>
            <option value="">{t("common.select")}</option>
            {funcoesDoDept.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </Select>
        </Field>
      )}
    </>
  );
}

function CaixaAvisos({ avisos }) {
  const { t } = useLanguage();
  if (avisos.length === 0) return null;
  return (
    <div style={{ background: "#F4E3C1", borderRadius: 10, padding: 12, display: "flex", gap: 8 }}>
      <AlertTriangle size={18} color="#7A4E12" style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ fontSize: "0.82rem", color: "#7A4E12" }}>
        {avisos.map((c, i) => <div key={i}>{c}</div>)}
        <div style={{ marginTop: 4, fontWeight: 600 }}>{t("escalas.canProceed")}</div>
      </div>
    </div>
  );
}

function CaixaErro({ children }) {
  if (!children) return null;
  return <div role="alert" style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem" }}>{children}</div>;
}

// Evita toques repetidos em "Guardar" e mostra o erro sem perder o que foi escolhido.
// O erro desaparece quando muda alguma das "escolhas".
function useGuardar(onSave, escolhas) {
  const { t } = useLanguage();
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState("");
  useEffect(() => { setErro(""); }, escolhas);
  async function guardar(dados) {
    if (aGuardar) return;
    setErro("");
    setAGuardar(true);
    try {
      await onSave(dados);
    } catch (e) {
      console.error("Erro ao guardar escala", e);
      setErro(t(e?.code === "23505" ? "escalas.duplicateRole" : "escalas.saveError"));
    } finally {
      setAGuardar(false);
    }
  }
  return { aGuardar, erro, guardar };
}

export function AdicionarParticipanteModal({ sessao, departamentos, funcoes, pessoas, escalas, onClose, onSave }) {
  const { t, trOption } = useLanguage();
  const [pessoaId, setPessoaId] = useState("");
  const [funcaoIds, setFuncaoIds] = useState([]);
  const { aGuardar, erro, guardar } = useGuardar(onSave, [pessoaId, funcaoIds]);

  const { data, periodo, departamentoId } = sessao;
  const avisos = calcularAvisos({ pessoaId, data, periodo, departamentoId, escalas, pessoas, departamentos, t, trOption });

  return (
    <Modal title={t("escalas.addPersonTitle")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <CamposPessoaFuncoes
          dep={departamentos.find((d) => d.id === departamentoId)} funcoes={funcoes} pessoas={pessoas} itensDoCulto={sessao.itens}
          pessoaId={pessoaId} funcaoIds={funcaoIds}
          onPessoa={(id) => { setPessoaId(id); setFuncaoIds([]); }} onFuncoes={setFuncaoIds}
        />
        <CaixaAvisos avisos={avisos} />
        <CaixaErro>{erro}</CaixaErro>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!pessoaId || funcaoIds.length === 0 || aGuardar} onClick={() => guardar({ departamentoId, funcaoIds, pessoaId, data, periodo })} style={{ minHeight: 44 }}>
            <Check size={16} /> {t("common.add")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function EscalaModal({ departamentos, funcoes, pessoas, escalas, isAdmin, myDeptId, onClose, onSave }) {
  const { t, trOption } = useLanguage();
  const departamentosDisponiveis = isAdmin ? departamentos : departamentos.filter(d => d.id === myDeptId);
  const [depId, setDepId] = useState(departamentosDisponiveis[0]?.id || "");
  const [funcaoIds, setFuncaoIds] = useState([]);
  const [pessoaId, setPessoaId] = useState("");
  const [dataEsc, setDataEsc] = useState("");
  const [periodo, setPeriodo] = useState(PERIODOS[0]);
  const { aGuardar, erro, guardar } = useGuardar(onSave, [depId, pessoaId, funcaoIds, dataEsc, periodo]);
  const hoje = hojeLisboa();

  const dep = departamentos.find((d) => d.id === depId);
  const itensDoCulto = dataEsc
    ? escalas.filter((e) => e.departamentoId === depId && e.data === dataEsc && e.periodo === periodo)
    : [];
  const dataNoPassado = dataEsc && dataEsc < hoje;
  const avisos = calcularAvisos({ pessoaId, data: dataEsc, periodo, departamentoId: depId, escalas, pessoas, departamentos, t, trOption });

  // A data pode ser escolhida depois da pessoa: volta a verificar o que já está gravado.
  const daPessoa = itensDoCulto.filter((e) => e.pessoaId === pessoaId);
  const varias = permiteVariasFuncoes(dep);
  const novasFuncoes = funcaoIds.filter((id) => !daPessoa.some((e) => e.funcaoId === id));
  const repetida = pessoaId && daPessoa.length > 0 && (!varias || (funcaoIds.length > 0 && novasFuncoes.length === 0));

  const podeGuardar = depId && pessoaId && novasFuncoes.length > 0 && dataEsc && periodo && !dataNoPassado && !repetida && !aGuardar;

  return (
    <Modal title={t("escalas.newSchedule")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("common.department")}>
          <Select value={depId} onChange={(e) => { setDepId(e.target.value); setFuncaoIds([]); setPessoaId(""); }} style={{ minHeight: 44 }}>
            {departamentosDisponiveis.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </Select>
        </Field>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Field label={t("fields.date")}><TextInput type="date" min={hoje} value={dataEsc} onChange={(e) => setDataEsc(e.target.value)} style={{ minHeight: 44 }} /></Field>
          <Field label={t("fields.period")}>
            <Select value={periodo} onChange={(e) => setPeriodo(e.target.value)} style={{ minHeight: 44 }}>
              {PERIODOS.map((p) => <option key={p} value={p}>{trOption("periodos", p)}</option>)}
            </Select>
          </Field>
        </div>
        <CamposPessoaFuncoes
          dep={dep} funcoes={funcoes} pessoas={pessoas} itensDoCulto={itensDoCulto}
          pessoaId={pessoaId} funcaoIds={funcaoIds}
          onPessoa={(id) => { setPessoaId(id); setFuncaoIds([]); }} onFuncoes={setFuncaoIds}
        />

        <CaixaErro>{dataNoPassado ? t("escalas.pastDateError") : ""}</CaixaErro>
        <CaixaErro>{repetida ? t(varias ? "escalas.duplicateRole" : "escalas.alreadyInService") : ""}</CaixaErro>
        <CaixaAvisos avisos={avisos} />
        <CaixaErro>{erro}</CaixaErro>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!podeGuardar} onClick={() => guardar({ departamentoId: depId, funcaoIds: novasFuncoes, pessoaId, data: dataEsc, periodo })} style={{ minHeight: 44 }}>
            <Check size={16} /> {t("escalas.saveSchedule")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
