import React from "react";
import { ScrollText } from "lucide-react";
import { Card, SectionTitle, TableScroll } from "../components/ui";
import { fmtDateTime } from "../lib/constants";
import { useChurchData } from "../context/DataContext";
import { useLanguage } from "../lib/i18n";

export default function Auditoria() {
  const { logs } = useChurchData();
  const { t } = useLanguage();

  return (
    <div>
      <SectionTitle icon={ScrollText} title={t("auditoria.title")} subtitle={t("auditoria.subtitle")} />
      <Card>
        <TableScroll><table>
          <thead><tr><th>{t("auditoria.when")}</th><th>{t("auditoria.who")}</th><th>{t("auditoria.action")}</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}><td style={{ whiteSpace: "nowrap" }}>{fmtDateTime(l.quando)}</td><td style={{ fontWeight: 600 }}>{l.quem}</td><td>{l.acao}</td></tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={3} style={{ textAlign: "center", padding: 20 }}>{t("auditoria.noRecords")}</td></tr>}
          </tbody>
        </table></TableScroll>
      </Card>
    </div>
  );
}
