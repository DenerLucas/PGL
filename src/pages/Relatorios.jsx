import React, { useState, useMemo } from "react";
import { FileBarChart } from "lucide-react";
import { Card, SectionTitle, Button, Pill, TableScroll } from "../components/ui";
import { COLORS, fmtDate, fmtMoney } from "../lib/constants";
import { agruparPresencas, nomesFuncoes } from "../lib/escalas";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

export default function Relatorios() {
  const { profile } = useAuth();
  const { t, trOption } = useLanguage();
  const { departamentos, pessoas, funcoes, escalas, inventario, gastos } = useChurchData();
  const [aba, setAba] = useState("escalas");

  const isAdmin = profile.papel === "admin";
  const myDeptId = profile.departamentoId;

  const gastosVisiveis = isAdmin ? gastos : gastos.filter(g => g.departamentoId === myDeptId);
  const inventarioVisivel = inventario.filter(i => isAdmin || i.departamentoId === myDeptId);
  const escalasVisiveis = isAdmin ? escalas : escalas.filter(e => e.departamentoId === myDeptId);

  // Várias funções no mesmo culto contam como uma só presença.
  const presencas = agruparPresencas(escalasVisiveis).sort((a, b) => b.data.localeCompare(a.data));

  const financeiroPorDept = useMemo(() => {
    const aprovados = gastosVisiveis.filter(g => g.estado === "aprovado");
    const map = {};
    aprovados.forEach(g => {
      const dep = departamentos.find(d => d.id === g.departamentoId)?.nome || "—";
      const mes = g.data.slice(0, 7);
      const key = dep + "|" + mes;
      map[key] = (map[key] || 0) + g.valor;
    });
    return Object.entries(map).map(([key, total]) => {
      const [dep, mes] = key.split("|");
      return { dep, mes, total };
    }).sort((a, b) => b.mes.localeCompare(a.mes));
  }, [gastosVisiveis, departamentos]);

  return (
    <div>
      <SectionTitle icon={FileBarChart} title={t("relatorios.title")} subtitle={t("relatorios.subtitle")} />
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {[
          ["escalas", t("relatorios.tabSchedules")],
          ["financeiro", t("relatorios.tabFinance")],
          ["inventario", t("relatorios.tabInventory")],
        ].map(([key, label]) => (
          <Button key={key} variant={aba === key ? "primary" : "secondary"} onClick={() => setAba(key)}>{label}</Button>
        ))}
      </div>

      {aba === "escalas" && (
        <Card>
          <TableScroll><table>
            <thead><tr><th>{t("fields.date")}</th><th>{t("fields.period")}</th><th>{t("common.department")}</th><th>{t("fields.role")}</th><th>{t("fields.person")}</th></tr></thead>
            <tbody>
              {presencas.map((e) => {
                const dep = departamentos.find(d => d.id === e.departamentoId);
                const pessoa = pessoas.find(p => p.id === e.pessoaId);
                return (
                  <tr key={e.chave}>
                    <td>{fmtDate(e.data)}</td><td>{trOption("periodos", e.periodo)}</td><td>{dep?.nome}</td>
                    <td style={{ color: COLORS.textSoft }}>{nomesFuncoes(e, funcoes)}</td><td style={{ fontWeight: 600 }}>{pessoa?.nome}</td>
                  </tr>
                );
              })}
              {presencas.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: COLORS.textSoft, padding: 20 }}>{t("relatorios.noHistory")}</td></tr>}
            </tbody>
          </table></TableScroll>
        </Card>
      )}

      {aba === "financeiro" && (
        <Card>
          <TableScroll><table>
            <thead><tr><th>{t("common.department")}</th><th>{t("relatorios.colMonth")}</th><th>{t("relatorios.colApprovedTotal")}</th></tr></thead>
            <tbody>
              {financeiroPorDept.map((row, i) => (
                <tr key={i}><td>{row.dep}</td><td>{row.mes}</td><td style={{ fontWeight: 700, color: COLORS.info }}>{fmtMoney(row.total)}</td></tr>
              ))}
              {financeiroPorDept.length === 0 && <tr><td colSpan={3} style={{ textAlign: "center", color: COLORS.textSoft, padding: 20 }}>{t("relatorios.noApproved")}</td></tr>}
            </tbody>
          </table></TableScroll>
        </Card>
      )}

      {aba === "inventario" && (
        <Card>
          <TableScroll><table>
            <thead><tr><th>{t("fields.itemName")}</th><th>{t("common.department")}</th><th>{t("fields.location")}</th><th>{t("fields.state")}</th></tr></thead>
            <tbody>
              {inventarioVisivel.map((i) => {
                const dep = departamentos.find(d => d.id === i.departamentoId);
                const tone = i.estado >= 4 ? "ok" : i.estado === 3 ? "warn" : "danger";
                return (
                  <tr key={i.id}><td style={{ fontWeight: 600 }}>{i.nome}</td><td>{dep?.nome}</td><td>{i.localizacao || "—"}</td><td><Pill tone={tone}>{i.estado} / 5</Pill></td></tr>
                );
              })}
              {inventarioVisivel.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", color: COLORS.textSoft, padding: 20 }}>{t("relatorios.noItems")}</td></tr>}
            </tbody>
          </table></TableScroll>
        </Card>
      )}
    </div>
  );
}
