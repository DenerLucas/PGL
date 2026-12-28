import React from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import { Card, SectionTitle, StatCard, Pill, Button, TableScroll } from "../components/ui";
import { COLORS, fmtDate, fmtMoney, hojeLisboa } from "../lib/constants";
import { agruparPresencas, nomesFuncoes } from "../lib/escalas";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

export default function Dashboard() {
  const { profile } = useAuth();
  const { departamentos, pessoas, escalas, funcoes, gastos } = useChurchData();
  const { t, trOption } = useLanguage();
  const navigate = useNavigate();
  const hoje = hojeLisboa();

  // Várias funções no mesmo culto contam como uma só presença.
  const presencasFuturas = agruparPresencas(escalas.filter((e) => e.data >= hoje));
  const proximasEscalas = [...presencasFuturas]
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, 6);
  const pendentes = gastos.filter((g) => g.estado === "pendente");

  return (
    <div>
      <SectionTitle icon={LayoutDashboard} title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} />
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
        <StatCard label={t("dashboard.statPeople")} value={pessoas.length} />
        <StatCard label={t("dashboard.statDepartments")} value={departamentos.length} />
        <StatCard label={t("dashboard.statSchedules")} value={presencasFuturas.length} />
        <StatCard label={t("dashboard.statExpenses")} value={pendentes.length} tone={pendentes.length ? COLORS.danger : COLORS.info} />
      </div>

      <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18 }}>
        <Card>
          <h3 style={{ marginTop: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.05rem" }}>{t("dashboard.upcoming")}</h3>
          {proximasEscalas.length === 0 && <p style={{ color: COLORS.textSoft, fontSize: "0.87rem" }}>{t("dashboard.noUpcoming")}</p>}
          <TableScroll><table>
            <tbody>
              {proximasEscalas.map((e) => {
                const dep = departamentos.find(d => d.id === e.departamentoId);
                const pessoa = pessoas.find(p => p.id === e.pessoaId);
                return (
                  <tr key={e.chave}>
                    <td>{fmtDate(e.data)}</td>
                    <td><Pill tone="comunidade">{trOption("periodos", e.periodo)}</Pill></td>
                    <td>{dep?.nome}</td>
                    <td style={{ color: COLORS.textSoft }}>{nomesFuncoes(e, funcoes)}</td>
                    <td style={{ fontWeight: 600 }}>{pessoa?.nome || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table></TableScroll>
          <Button variant="secondary" onClick={() => navigate("/escalas")} style={{ marginTop: 14 }}>{t("dashboard.viewAllSchedules")}</Button>
        </Card>

        <Card>
          <h3 style={{ marginTop: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.05rem" }}>{t("dashboard.pendingApprovals")}</h3>
          {pendentes.length === 0 && <p style={{ color: COLORS.textSoft, fontSize: "0.87rem" }}>{t("dashboard.noPending")}</p>}
          {pendentes.slice(0, 5).map((g) => {
            const dep = departamentos.find(d => d.id === g.departamentoId);
            return (
              <div key={g.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.86rem" }}>{g.descricao}</div>
                  <div style={{ fontSize: "0.76rem", color: COLORS.textSoft }}>{dep?.nome} · {fmtDate(g.data)}</div>
                </div>
                <div style={{ fontWeight: 700, color: COLORS.info }}>{fmtMoney(g.valor)}</div>
              </div>
            );
          })}
          {(profile.papel === "admin" || profile.papel === "lider") && (
            <Button variant="secondary" onClick={() => navigate("/gastos")} style={{ marginTop: 14 }}>{t("dashboard.viewExpenses")}</Button>
          )}
        </Card>
      </div>
    </div>
  );
}
