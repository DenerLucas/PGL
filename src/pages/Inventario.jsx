import React, { useState } from "react";
import { Package, Plus, Check, Trash2 } from "lucide-react";
import { Card, SectionTitle, Button, Pill, Modal, Field, TextInput, Select, TableScroll } from "../components/ui";
import { COLORS, userLabel, veTudo } from "../lib/constants";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

export default function Inventario() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { departamentos, inventario, inventarioActions } = useChurchData();
  const [modalOpen, setModalOpen] = useState(false);

  const isAdmin = profile.papel === "admin";
  const isLider = profile.papel === "lider";
  const myDeptId = profile.departamentoId;
  const canManage = isAdmin || isLider;
  const currentUserName = userLabel(profile, departamentos, t);

  async function save(item) {
    if (item.id) {
      await inventarioActions.update(item.id, item, currentUserName, `Editou o item de inventário "${item.nome}".`);
    } else {
      await inventarioActions.create(item, currentUserName, `Cadastrou o item de inventário "${item.nome}".`);
    }
    setModalOpen(false);
  }

  async function remove(item) {
    await inventarioActions.remove(item.id, currentUserName, `Removeu o item "${item.nome}" do inventário.`);
  }

  const visiveis = veTudo(profile) ? inventario : inventario.filter(i => i.departamentoId === myDeptId);
  const departamentosDisponiveis = isAdmin ? departamentos : departamentos.filter(d => d.id === myDeptId);

  return (
    <div>
      <SectionTitle
        icon={Package}
        title={t("inventario.title")}
        subtitle={t("inventario.subtitle")}
        action={canManage && <Button onClick={() => setModalOpen(true)}><Plus size={16} /> {t("inventario.newItem")}</Button>}
      />
      <Card>
        <TableScroll><table>
          <thead>
            <tr><th>{t("fields.itemName")}</th><th>{t("common.department")}</th><th>{t("fields.location")}</th><th>{t("fields.state")}</th>{canManage && <th></th>}</tr>
          </thead>
          <tbody>
            {visiveis.map((i) => {
              const dep = departamentos.find(d => d.id === i.departamentoId);
              const tone = i.estado >= 4 ? "ok" : i.estado === 3 ? "warn" : "danger";
              return (
                <tr key={i.id}>
                  <td style={{ fontWeight: 600 }}>{i.nome}</td>
                  <td>{dep?.nome}</td>
                  <td style={{ color: COLORS.textSoft }}>{i.localizacao || "—"}</td>
                  <td><Pill tone={tone}>{i.estado} / 5</Pill></td>
                  {canManage && (
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Button variant="secondary" style={{ padding: "6px 10px" }} onClick={() => setModalOpen({ edit: i })}>{t("common.edit")}</Button>
                        <Button variant="danger" style={{ padding: "6px 8px" }} onClick={() => remove(i)}><Trash2 size={14} /></Button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {visiveis.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", color: COLORS.textSoft, padding: 20 }}>{t("inventario.noItems")}</td></tr>}
          </tbody>
        </table></TableScroll>
      </Card>

      {modalOpen && (
        <ItemModal
          item={typeof modalOpen === "object" ? modalOpen.edit : { id: null, nome: "", departamentoId: departamentosDisponiveis[0]?.id || "", localizacao: "", estado: 5 }}
          departamentos={departamentosDisponiveis}
          onClose={() => setModalOpen(false)}
          onSave={save}
        />
      )}
    </div>
  );
}

function ItemModal({ item, departamentos, onClose, onSave }) {
  const { t } = useLanguage();
  const [nome, setNome] = useState(item.nome);
  const [departamentoId, setDepartamentoId] = useState(item.departamentoId);
  const [localizacao, setLocalizacao] = useState(item.localizacao);
  const [estado, setEstado] = useState(item.estado);

  return (
    <Modal title={item.id ? t("inventario.editItem") : t("inventario.newItem")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("fields.itemName")}><TextInput value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Microfone sem fio" /></Field>
        <Field label={t("common.department")}>
          <Select value={departamentoId} onChange={(e) => setDepartamentoId(e.target.value)}>
            {departamentos.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.location")}><TextInput value={localizacao} onChange={(e) => setLocalizacao(e.target.value)} placeholder="Ex: Armário do salão" /></Field>
        <Field label={`${t("fields.conservation")}: ${estado} / 5`}>
          <input type="range" min={1} max={5} value={estado} onChange={(e) => setEstado(Number(e.target.value))} />
        </Field>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!nome.trim()} onClick={() => onSave({ ...item, nome, departamentoId, localizacao, estado })}><Check size={16} /> {t("common.save")}</Button>
        </div>
      </div>
    </Modal>
  );
}
