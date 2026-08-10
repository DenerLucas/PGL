import React from "react";
import { Building2 } from "lucide-react";
import { Card, SectionTitle, Field, TextInput } from "../components/ui";
import { COLORS, userLabel } from "../lib/constants";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

export default function Departamentos() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { departamentos, pessoas, inventario, departamentosActions } = useChurchData();
  const currentUserName = userLabel(profile, departamentos, t);

  async function updateLideres(dep, lideresStr) {
    const lideres = lideresStr.split(",").map(s => s.trim()).filter(Boolean);
    await departamentosActions.update(
      dep.id, { ...dep, lideres }, currentUserName,
      `Atualizou líder(es) do departamento "${dep.nome}".`
    );
  }

  return (
    <div>
      <SectionTitle icon={Building2} title={t("departamentos.title")} subtitle={t("departamentos.subtitle")} />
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
              <Field label={t("fields.leaders")}>
                <TextInput
                  defaultValue={dep.lideres.join(", ")}
                  onBlur={(e) => updateLideres(dep, e.target.value)}
                  placeholder={t("fields.leadersPlaceholder")}
                />
              </Field>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
