import React from "react";
import { Users } from "lucide-react";
import { Card, Pill } from "../ui";
import { COLORS, fmtDate, dayMonth } from "../../lib/constants";
import { useLanguage } from "../../lib/i18n";
import { Avatar, BlocoData } from "./comum";

// Um cartão por culto e departamento: um toque abre a escala completa.
export function SessaoCard({ sessao, dep, onClick }) {
  const { t, trOption } = useLanguage();
  const { day, month, diaSemana } = dayMonth(sessao.data);
  const pessoasUnicas = [...new Map(sessao.itens.map((e) => [e.pessoaId, e])).values()];
  const visiveis = pessoasUnicas.slice(0, 5);
  const extra = pessoasUnicas.length - visiveis.length;

  return (
    <Card
      role="button" tabIndex={0} onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
      style={{ cursor: "pointer", padding: 0, overflow: "hidden" }}
    >
      <div style={{ display: "flex", gap: 14, padding: 16 }}>
        <BlocoData day={day} month={trOption("mesesAbrev", month)} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.02rem" }}>{dep?.nome}</h3>
          <div style={{ fontSize: "0.78rem", color: COLORS.textSoft, marginTop: 2 }}>{trOption("diasSemana", diaSemana)} · {fmtDate(sessao.data)}</div>
          <div style={{ marginTop: 6 }}><Pill tone="comunidade">{trOption("periodos", sessao.periodo)}</Pill></div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 16px", borderTop: `1px solid ${COLORS.border}`, background: "#FBF9F2" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {visiveis.map((e, i) => (
            <div key={e.pessoaId} style={{ marginLeft: i === 0 ? 0 : -8 }}>
              <Avatar nome={e._pessoaNome} id={e.pessoaId} size={28} />
            </div>
          ))}
          {extra > 0 && <span style={{ marginLeft: 6, fontSize: "0.76rem", fontWeight: 700, color: COLORS.info }}>+{extra}</span>}
        </div>
        <span style={{ fontSize: "0.78rem", color: COLORS.textSoft, display: "flex", alignItems: "center", gap: 4 }}>
          <Users size={13} /> {t("escalas.participants", { n: pessoasUnicas.length })}
        </span>
      </div>
    </Card>
  );
}
