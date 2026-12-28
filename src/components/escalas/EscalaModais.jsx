import React, { useState, useMemo } from "react";
import { Check, AlertTriangle } from "lucide-react";
import { Button, Modal, Field, TextInput, Select } from "../ui";
import { PERIODOS, weekdayNameFromDateStr, hojeLisboa } from "../../lib/constants";
import { useLanguage } from "../../lib/i18n";
import { usarSobrecarga } from "./comum";

export function AdicionarParticipanteModal({ sessao, funcoes, pessoas, escalas, onClose, onSave }) {
  const { t } = useLanguage();
  const funcoesDoDept = funcoes.filter(f => f.departamentoId === sessao.departamentoId);
  const pessoasDoDept = pessoas.filter(p => p.atribuicoes.some(a => a.departamentoId === sessao.departamentoId));
  const jaEscalados = new Set(sessao.itens.map(e => e.pessoaId));

  const [funcaoId, setFuncaoId] = useState("");
  const [pessoaId, setPessoaId] = useState("");

  const conflitos = useMemo(() => {
    if (!pessoaId) return [];
    const avisos = [];
    const outraEscala = escalas.find(e => e.pessoaId === pessoaId && e.data === sessao.data && e.periodo === sessao.periodo && e.departamentoId !== sessao.departamentoId);
    if (outraEscala) avisos.push(t("escalas.conflictGeneric"));
    const pessoa = pessoas.find(p => p.id === pessoaId);
    const diaSemana = weekdayNameFromDateStr(sessao.data);
    if (pessoa && pessoa.disponibilidade.length > 0 && diaSemana && !pessoa.disponibilidade.includes(diaSemana)) {
      avisos.push(t("escalas.unavailable", { day: diaSemana }));
    }
    const sobrecarga = usarSobrecarga(escalas, pessoaId, sessao.data, sessao.departamentoId, t);
    if (sobrecarga) avisos.push(sobrecarga);
    return avisos;
  }, [pessoaId, sessao, escalas, pessoas, t]);

  const podeGuardar = funcaoId && pessoaId;

  return (
    <Modal title={t("escalas.addPersonTitle")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("fields.role")}>
          <Select value={funcaoId} onChange={(e) => setFuncaoId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {funcoesDoDept.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.person")}>
          <Select value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {pessoasDoDept.map((p) => (
              <option key={p.id} value={p.id} disabled={jaEscalados.has(p.id)}>
                {p.nome}{jaEscalados.has(p.id) ? ` ${t("escalas.alreadyScheduled")}` : ""}
              </option>
            ))}
          </Select>
        </Field>

        {conflitos.length > 0 && (
          <div style={{ background: "#F4E3C1", borderRadius: 10, padding: 12, display: "flex", gap: 8 }}>
            <AlertTriangle size={18} color="#7A4E12" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ fontSize: "0.82rem", color: "#7A4E12" }}>
              {conflitos.map((c, i) => <div key={i}>{c}</div>)}
              <div style={{ marginTop: 4, fontWeight: 600 }}>{t("escalas.canProceed")}</div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!podeGuardar} onClick={() => onSave({ departamentoId: sessao.departamentoId, funcaoId, pessoaId, data: sessao.data, periodo: sessao.periodo })}>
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
  const [funcaoId, setFuncaoId] = useState("");
  const [pessoaId, setPessoaId] = useState("");
  const [dataEsc, setDataEsc] = useState("");
  const [periodo, setPeriodo] = useState(PERIODOS[0]);
  const hoje = hojeLisboa();

  const funcoesDoDept = funcoes.filter(f => f.departamentoId === depId);
  const pessoasDoDept = pessoas.filter(p => p.atribuicoes.some(a => a.departamentoId === depId));
  const jaEscalados = useMemo(() => {
    if (!depId || !dataEsc || !periodo) return new Set();
    return new Set(
      escalas.filter(e => e.departamentoId === depId && e.data === dataEsc && e.periodo === periodo).map(e => e.pessoaId)
    );
  }, [escalas, depId, dataEsc, periodo]);

  const dataNoPassado = dataEsc && dataEsc < hoje;

  const conflitos = useMemo(() => {
    if (!pessoaId || !dataEsc || !periodo) return [];
    const avisos = [];
    const outraEscala = escalas.find(e => e.pessoaId === pessoaId && e.data === dataEsc && e.periodo === periodo && e.departamentoId !== depId);
    if (outraEscala) {
      const dep2 = departamentos.find(d => d.id === outraEscala.departamentoId);
      avisos.push(t("escalas.conflictNamed", { dept: dep2?.nome }));
    }
    const pessoa = pessoas.find(p => p.id === pessoaId);
    const diaSemana = weekdayNameFromDateStr(dataEsc);
    if (pessoa && pessoa.disponibilidade.length > 0 && diaSemana && !pessoa.disponibilidade.includes(diaSemana)) {
      avisos.push(t("escalas.unavailable", { day: diaSemana }));
    }
    const sobrecarga = usarSobrecarga(escalas, pessoaId, dataEsc, depId, t);
    if (sobrecarga) avisos.push(sobrecarga);
    return avisos;
  }, [pessoaId, dataEsc, periodo, depId, escalas, departamentos, pessoas, t]);

  const podeGuardar = depId && funcaoId && pessoaId && dataEsc && periodo && !dataNoPassado && !jaEscalados.has(pessoaId);

  return (
    <Modal title={t("escalas.newSchedule")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("common.department")}>
          <Select value={depId} onChange={(e) => { setDepId(e.target.value); setFuncaoId(""); setPessoaId(""); }}>
            {departamentosDisponiveis.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.role")}>
          <Select value={funcaoId} onChange={(e) => setFuncaoId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {funcoesDoDept.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.person")}>
          <Select value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {pessoasDoDept.map((p) => (
              <option key={p.id} value={p.id} disabled={jaEscalados.has(p.id)}>
                {p.nome}{jaEscalados.has(p.id) ? ` ${t("escalas.alreadyScheduled")}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <div style={{ display: "flex", gap: 10 }}>
          <Field label={t("fields.date")}><TextInput type="date" min={hoje} value={dataEsc} onChange={(e) => setDataEsc(e.target.value)} /></Field>
          <Field label={t("fields.period")}>
            <Select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
              {PERIODOS.map((p) => <option key={p} value={p}>{trOption("periodos", p)}</option>)}
            </Select>
          </Field>
        </div>

        {dataNoPassado && (
          <div style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem" }}>
            {t("escalas.pastDateError")}
          </div>
        )}

        {conflitos.length > 0 && (
          <div style={{ background: "#F4E3C1", borderRadius: 10, padding: 12, display: "flex", gap: 8 }}>
            <AlertTriangle size={18} color="#7A4E12" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ fontSize: "0.82rem", color: "#7A4E12" }}>
              {conflitos.map((c, i) => <div key={i}>{c}</div>)}
              <div style={{ marginTop: 4, fontWeight: 600 }}>{t("escalas.canProceed")}</div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!podeGuardar} onClick={() => onSave({ departamentoId: depId, funcaoId, pessoaId, data: dataEsc, periodo })}>
            <Check size={16} /> {t("escalas.saveSchedule")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
