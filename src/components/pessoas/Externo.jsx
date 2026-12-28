import React, { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button, Pill } from "../ui";
import { userLabel } from "../../lib/constants";
import { useChurchData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../lib/i18n";
import { PessoaModal, PESSOA_VAZIA } from "./PessoaModal";

// Etiqueta discreta para quem não tem conta ligada na app.
export function EtiquetaExterno({ pessoaId }) {
  const { eExterno } = useChurchData();
  const { t } = useLanguage();
  return eExterno(pessoaId) ? <Pill tone="missao">{t("pessoas.external")}</Pill> : null;
}

// Botão + formulário para registar alguém sem conta. Só para admin e líderes.
export function AdicionarExterno({ variant = "secondary", style, onCriada }) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { departamentos, pessoasActions } = useChurchData();
  const [aberto, setAberto] = useState(false);
  if (!["admin", "lider"].includes(profile.papel)) return null;

  async function criar(dados) {
    const criada = await pessoasActions.create(dados, userLabel(profile, departamentos, t), `Cadastrou a pessoa externa "${dados.nome}".`);
    setAberto(false);
    onCriada?.(criada);
  }

  return (
    <>
      <Button variant={variant} onClick={() => setAberto(true)} style={{ minHeight: 44, ...style }}>
        <UserPlus size={16} /> {t("pessoas.addExternal")}
      </Button>
      {aberto && <PessoaModal pessoa={PESSOA_VAZIA} onClose={() => setAberto(false)} onSave={criar} />}
    </>
  );
}
