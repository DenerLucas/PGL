import React, { useState, useEffect } from "react";
import { Check, AlertTriangle, Info } from "lucide-react";
import { Button, Modal, Field, TextInput, Select } from "../ui";
import { COLORS, PERIODOS, hojeLisboa } from "../../lib/constants";
import { permiteVariasFuncoes } from "../../lib/escalas";
import { useLanguage } from "../../lib/i18n";
import { useChurchData } from "../../context/DataContext";
import { AdicionarExterno, EtiquetaExterno } from "../pessoas/Externo";
import { calcularAvisos, Avatar } from "./comum";

// A seleção é um objeto { [pessoaId]: [funcaoId, ...] }: uma chave por pessoa marcada.

// Retira da seleção o que já está gravado neste culto (a data pode mudar depois de escolher).
function selecaoPorGravar(selecao, dep, itensDoCulto) {
  const varias = permiteVariasFuncoes(dep);
  const resultado = {};
  Object.entries(selecao).forEach(([pessoaId, funcaoIds]) => {
    const gravadas = itensDoCulto.filter((e) => e.pessoaId === pessoaId).map((e) => e.funcaoId);
    if (gravadas.length > 0 && !varias) return;
    resultado[pessoaId] = funcaoIds.filter((id) => !gravadas.includes(id));
  });
  return resultado;
}

// Lista de pessoas do departamento, com os avisos visíveis antes de escolher.
function ListaPessoas({ dep, data, periodo, funcoes, pessoas, escalas, departamentos, itensDoCulto, selecao, onSelecao }) {
  const { t, trOption } = useLanguage();
  const { eExterno } = useChurchData();
  const [procura, setProcura] = useState("");
  const varias = permiteVariasFuncoes(dep);
  const funcoesDoDept = funcoes.filter((f) => f.departamentoId === dep?.id);
  const ordenadas = [...pessoas].sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
  const pessoasDoDept = ordenadas.filter((p) => p.atribuicoes.some((a) => a.departamentoId === dep?.id));
  // Externos podem ser escalados em qualquer departamento, mesmo sem lhe pertencerem.
  const externosDeFora = ordenadas.filter((p) => !pessoasDoDept.includes(p) && eExterno(p.id));
  const simplificar = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const corresponde = (p) => simplificar(p.nome).includes(simplificar(procura.trim()));
  const visiveis = pessoasDoDept.filter(corresponde);
  const externosVisiveis = externosDeFora.filter(corresponde);

  // Ao marcar alguém que só tem uma função possível, essa função fica logo escolhida.
  function funcoesIniciais(pessoa, gravadas) {
    const atribuidas = pessoa.atribuicoes.find((a) => a.departamentoId === dep.id)?.funcaoIds || [];
    const candidatas = funcoesDoDept.filter((f) => atribuidas.includes(f.id));
    const unica = candidatas.length === 1 ? candidatas[0] : funcoesDoDept.length === 1 ? funcoesDoDept[0] : null;
    return unica && !gravadas.includes(unica.id) ? [unica.id] : [];
  }

  function alternarPessoa(pessoa, gravadas) {
    const nova = { ...selecao };
    if (nova[pessoa.id]) delete nova[pessoa.id];
    else nova[pessoa.id] = funcoesIniciais(pessoa, gravadas);
    onSelecao(nova);
  }

  function alternarFuncao(pessoaId, funcaoId) {
    const atuais = selecao[pessoaId];
    const ativa = atuais.includes(funcaoId);
    onSelecao({ ...selecao, [pessoaId]: ativa ? atuais.filter((id) => id !== funcaoId) : varias ? [...atuais, funcaoId] : [funcaoId] });
  }

  function linhaPessoa(p) {
    const gravadas = itensDoCulto.filter((e) => e.pessoaId === p.id).map((e) => e.funcaoId);
    const completa = gravadas.length > 0 && (!varias || funcoesDoDept.every((f) => gravadas.includes(f.id)));
    const marcada = !completa && !!selecao[p.id];
    const avisos = calcularAvisos({ pessoaId: p.id, data, periodo, departamentoId: dep.id, escalas, pessoas, departamentos, t, trOption });
    const nomesGravadas = gravadas.map((id) => funcoes.find((f) => f.id === id)?.nome).filter(Boolean).join(", ");
    return (
      <div key={p.id} style={{ background: COLORS.card, borderRadius: 12, border: `1.5px solid ${marcada ? COLORS.info : COLORS.border}` }}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", minHeight: 44, cursor: completa ? "default" : "pointer", opacity: completa ? 0.7 : 1 }}>
          <input
            type="checkbox" checked={marcada || completa} disabled={completa}
            onChange={() => alternarPessoa(p, gravadas)}
            style={{ width: 22, height: 22, accentColor: COLORS.info, flexShrink: 0, margin: 0 }}
          />
          <Avatar nome={p.nome} id={p.id} size={30} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontWeight: 600, fontSize: "0.9rem", color: COLORS.text, overflowWrap: "anywhere" }}>{p.nome} <EtiquetaExterno pessoaId={p.id} /></span>
            {gravadas.length > 0 && (
              <span style={{ display: "block", fontSize: "0.76rem", color: COLORS.textSoft }}>{t("escalas.alreadyScheduled", { roles: nomesGravadas || "—" })}</span>
            )}
            {avisos.map((aviso, i) => (
              <span key={i} style={{ display: "flex", gap: 5, fontSize: "0.76rem", color: "#7A4E12", marginTop: 3 }}>
                <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 2 }} /> <span>{aviso}</span>
              </span>
            ))}
            {marcada && avisos.length > 0 && (
              <span style={{ display: "block", fontSize: "0.76rem", fontWeight: 600, color: "#7A4E12", marginTop: 3 }}>{t("escalas.canProceed")}</span>
            )}
          </span>
        </label>

        {marcada && (
          <div role="group" aria-label={`${t("fields.role")}: ${p.nome}`} style={{ padding: "0 12px 12px" }}>
            <div style={{ fontSize: "0.78rem", color: COLORS.textSoft, fontWeight: 600, marginBottom: 6 }}>
              {t(varias ? "escalas.rolesMultiple" : "escalas.roleSingle")}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {funcoesDoDept.map((f) => {
                const gravada = gravadas.includes(f.id);
                const ativa = gravada || selecao[p.id].includes(f.id);
                return (
                  <Button
                    key={f.id} variant={ativa ? "primary" : "secondary"} disabled={gravada} aria-pressed={ativa}
                    onClick={() => alternarFuncao(p.id, f.id)} style={{ minHeight: 44, padding: "8px 14px", fontSize: "0.84rem" }}
                  >
                    {ativa && <Check size={14} />} {f.nome}
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (funcoesDoDept.length === 0) {
    return <p style={{ margin: 0, fontSize: "0.85rem", color: COLORS.textSoft }}>{t("escalas.noRolesInDept")}</p>;
  }

  return (
    <div role="group" aria-label={t("escalas.choosePeople")}>
      <div style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, marginBottom: 6 }}>{t("escalas.choosePeople")}</div>
      {!data && <p style={{ margin: "0 0 8px", fontSize: "0.8rem", color: COLORS.textSoft }}>{t("escalas.pickDateHint")}</p>}
      {pessoasDoDept.length + externosDeFora.length > 8 && (
        <TextInput
          type="search" value={procura} onChange={(e) => setProcura(e.target.value)}
          placeholder={t("escalas.searchPerson")} aria-label={t("escalas.searchPerson")}
          style={{ width: "100%", minHeight: 44, marginBottom: 8 }}
        />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {visiveis.map(linhaPessoa)}
        {visiveis.length === 0 && (
          <p style={{ margin: 0, fontSize: "0.85rem", color: COLORS.textSoft }}>{t(pessoasDoDept.length === 0 ? "escalas.noPeopleInDept" : "escalas.nobodyFound")}</p>
        )}
        {externosVisiveis.length > 0 && (
          <div style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, marginTop: 6 }}>{t("escalas.otherExternals")}</div>
        )}
        {externosVisiveis.map(linhaPessoa)}
        {/* Quem é criado aqui fica logo marcado, só falta escolher a função. */}
        <AdicionarExterno
          style={{ justifyContent: "center" }}
          onCriada={(p) => { setProcura(""); onSelecao({ ...selecao, [p.id]: funcoesIniciais(p, []) }); }}
        />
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

// Um só botão grava todas as pessoas. Fica sempre visível no fundo da janela.
function RodapeGuardar({ porGravar, bloqueado, aGuardar, erro, rotulo, onCancelar, onGuardar }) {
  const { t } = useLanguage();
  const total = Object.keys(porGravar).length;
  const semFuncao = Object.values(porGravar).filter((ids) => ids.length === 0).length;
  return (
    <div style={{ position: "sticky", bottom: -24, background: COLORS.missao, margin: "0 -24px -24px", padding: "12px 24px 20px", borderTop: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", gap: 10 }}>
      <CaixaErro>{erro}</CaixaErro>
      <div aria-live="polite" style={{ fontSize: "0.82rem", fontWeight: 600, color: semFuncao > 0 ? "#8A3A28" : COLORS.textSoft }}>
        {semFuncao > 0 ? t("escalas.missingRole", { n: semFuncao }) : t("escalas.selectedCount", { n: total })}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <Button variant="ghost" onClick={onCancelar} style={{ minHeight: 44 }}>{t("common.cancel")}</Button>
        <Button disabled={bloqueado || total === 0 || semFuncao > 0 || aGuardar} onClick={onGuardar} style={{ minHeight: 44 }}>
          <Check size={16} /> {rotulo}
        </Button>
      </div>
    </div>
  );
}

function emLinhas(porGravar) {
  return Object.entries(porGravar).flatMap(([pessoaId, ids]) => ids.map((funcaoId) => ({ pessoaId, funcaoId })));
}

// Um toque fora da janela não deve deitar fora as escolhas sem perguntar.
function useFechar(selecao, onClose) {
  const { t } = useLanguage();
  return () => {
    if (Object.keys(selecao).length === 0 || window.confirm(t("escalas.discardConfirm"))) onClose();
  };
}

// Acrescenta pessoas a um culto que já existe.
export function AdicionarParticipanteModal({ sessao, departamentos, funcoes, pessoas, escalas, onClose, onSave }) {
  const { t } = useLanguage();
  const [selecao, setSelecao] = useState({});
  const { aGuardar, erro, guardar } = useGuardar(onSave, [selecao]);
  const fechar = useFechar(selecao, onClose);

  const { data, periodo, departamentoId } = sessao;
  const dep = departamentos.find((d) => d.id === departamentoId);
  const porGravar = selecaoPorGravar(selecao, dep, sessao.itens);

  return (
    <Modal title={t("escalas.addPersonTitle")} onClose={fechar} wide>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <ListaPessoas
          dep={dep} data={data} periodo={periodo} funcoes={funcoes} pessoas={pessoas} escalas={escalas} departamentos={departamentos}
          itensDoCulto={sessao.itens} selecao={selecao} onSelecao={setSelecao}
        />
        <RodapeGuardar
          porGravar={porGravar} aGuardar={aGuardar} erro={erro} rotulo={t("common.add")}
          onCancelar={fechar} onGuardar={() => guardar({ departamentoId, data, periodo, linhas: emLinhas(porGravar) })}
        />
      </div>
    </Modal>
  );
}

// Cria a escala de um culto já com várias pessoas. Se o culto já tiver escala, acrescenta-as a essa.
export function EscalaModal({ departamentos, funcoes, pessoas, escalas, isAdmin, myDeptId, onClose, onSave }) {
  const { t, trOption } = useLanguage();
  const departamentosDisponiveis = isAdmin ? departamentos : departamentos.filter(d => d.id === myDeptId);
  const [depId, setDepId] = useState(departamentosDisponiveis[0]?.id || "");
  const [selecao, setSelecao] = useState({});
  const [dataEsc, setDataEsc] = useState("");
  const [periodo, setPeriodo] = useState(PERIODOS[0]);
  const { aGuardar, erro, guardar } = useGuardar(onSave, [depId, selecao, dataEsc, periodo]);
  const fechar = useFechar(selecao, onClose);
  const hoje = hojeLisboa();

  const dep = departamentos.find((d) => d.id === depId);
  const itensDoCulto = dataEsc
    ? escalas.filter((e) => e.departamentoId === depId && e.data === dataEsc && e.periodo === periodo)
    : [];
  const dataNoPassado = !!dataEsc && dataEsc < hoje;
  const porGravar = selecaoPorGravar(selecao, dep, itensDoCulto);

  return (
    <Modal title={t("escalas.newSchedule")} onClose={fechar} wide>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Field label={t("fields.date")}><TextInput type="date" min={hoje} value={dataEsc} onChange={(e) => setDataEsc(e.target.value)} style={{ minHeight: 44 }} /></Field>
          <Field label={t("fields.period")}>
            <Select value={periodo} onChange={(e) => setPeriodo(e.target.value)} style={{ minHeight: 44 }}>
              {PERIODOS.map((p) => <option key={p} value={p}>{trOption("periodos", p)}</option>)}
            </Select>
          </Field>
        </div>
        <Field label={t("common.department")}>
          <Select value={depId} onChange={(e) => { setDepId(e.target.value); setSelecao({}); }} style={{ minHeight: 44 }}>
            {departamentosDisponiveis.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </Select>
        </Field>

        <CaixaErro>{dataNoPassado ? t("escalas.pastDateError") : ""}</CaixaErro>
        {itensDoCulto.length > 0 && (
          <div style={{ background: COLORS.missaoDark, color: COLORS.info, borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem", display: "flex", gap: 8 }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} /> {t("escalas.existingService")}
          </div>
        )}

        <ListaPessoas
          key={depId} dep={dep} data={dataEsc} periodo={periodo} funcoes={funcoes} pessoas={pessoas} escalas={escalas} departamentos={departamentos}
          itensDoCulto={itensDoCulto} selecao={selecao} onSelecao={setSelecao}
        />
        <RodapeGuardar
          porGravar={porGravar} bloqueado={!dep || !dataEsc || dataNoPassado} aGuardar={aGuardar} erro={erro} rotulo={t("escalas.saveSchedule")}
          onCancelar={fechar} onGuardar={() => guardar({ departamentoId: depId, data: dataEsc, periodo, linhas: emLinhas(porGravar) })}
        />
      </div>
    </Modal>
  );
}
