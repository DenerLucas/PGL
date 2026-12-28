import React from "react";
import { COLORS, PERIODOS, initials, avatarTone, weekdayNameFromDateStr } from "../../lib/constants";
import { escalasPorVir } from "../../lib/escalas";

// Junta as linhas de escala por culto (data + período + departamento).
export function groupSessions(escalas) {
  const map = new Map();
  escalas.forEach((e) => {
    const key = `${e.data}|${e.periodo}|${e.departamentoId}`;
    if (!map.has(key)) map.set(key, { key, data: e.data, periodo: e.periodo, departamentoId: e.departamentoId, eventoId: e.eventoId, itens: [] });
    const sessao = map.get(key);
    // Se a primeira linha for antiga (sem evento), usa o evento de outra linha da mesma sessão
    if (!sessao.eventoId && e.eventoId) sessao.eventoId = e.eventoId;
    sessao.itens.push(e);
  });
  return Array.from(map.values());
}

// Mesmo dia: manhã antes da tarde e da noite; depois por nome do departamento.
export function compararSessoes(departamentos) {
  const nome = (id) => departamentos.find((d) => d.id === id)?.nome || "";
  return (a, b) =>
    a.data.localeCompare(b.data)
    || PERIODOS.indexOf(a.periodo) - PERIODOS.indexOf(b.periodo)
    || nome(a.departamentoId).localeCompare(nome(b.departamentoId), "pt");
}

// As sessões (uma por departamento) do próximo culto: a mesma data e o mesmo período.
export function proximoCulto(escalas, departamentos) {
  const sessoes = groupSessions(escalasPorVir(escalas)).sort(compararSessoes(departamentos));
  return sessoes.filter((s) => s.data === sessoes[0].data && s.periodo === sessoes[0].periodo);
}

// Links escritos sem "https://" abririam a própria aplicação.
export function linkExterno(url) {
  const limpo = (url || "").trim();
  if (!limpo) return null;
  return /^https?:\/\//i.test(limpo) ? limpo : `https://${limpo}`;
}

export function Avatar({ nome, id, size = 30 }) {
  return (
    <div title={nome} style={{
      width: size, height: size, borderRadius: "50%", background: avatarTone(id),
      color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 700, flexShrink: 0, border: "2px solid #fff",
      boxShadow: "0 0 0 1px " + COLORS.border
    }}>
      {initials(nome)}
    </div>
  );
}

function avisoSobrecarga(escalas, pessoaId, data, departamentoIdAtual, t) {
  if (!pessoaId || !data) return null;
  const deps = new Set(
    escalas.filter(e => e.pessoaId === pessoaId && e.data === data).map(e => e.departamentoId)
  );
  deps.add(departamentoIdAtual);
  if (deps.size > 2) return t("escalas.overload", { count: deps.size });
  return null;
}

export function BlocoData({ day, month, size = 56 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: 12, background: COLORS.info, flexShrink: 0,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#F3EFE3"
    }}>
      <div style={{ fontFamily: "'Lora', serif", fontSize: "1.35rem", lineHeight: 1 }}>{day}</div>
      <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>{month}</div>
    </div>
  );
}

// Avisos de conflito, indisponibilidade e sobrecarga. Só avisam, nunca bloqueiam.
// Várias funções no mesmo culto não são conflito: só conta outro departamento.
export function calcularAvisos({ pessoaId, data, periodo, departamentoId, escalas, pessoas, departamentos, t, trOption }) {
  if (!pessoaId || !data || !periodo) return [];
  const avisos = [];
  const outras = escalas.filter((e) => e.pessoaId === pessoaId && e.data === data && e.periodo === periodo && e.departamentoId !== departamentoId);
  [...new Set(outras.map((e) => e.departamentoId))].forEach((id) => {
    avisos.push(t("escalas.conflictNamed", { dept: departamentos.find((d) => d.id === id)?.nome || "?" }));
  });
  const disponibilidade = pessoas.find((p) => p.id === pessoaId)?.disponibilidade || [];
  const diaSemana = weekdayNameFromDateStr(data);
  if (disponibilidade.length > 0 && !disponibilidade.includes(diaSemana)) {
    avisos.push(t("escalas.unavailable", { day: trOption("diasSemana", diaSemana) }));
  }
  const sobrecarga = avisoSobrecarga(escalas, pessoaId, data, departamentoId, t);
  if (sobrecarga) avisos.push(sobrecarga);
  return avisos;
}
