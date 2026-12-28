import React, { useMemo, useState } from "react";
import { Network, Plus, Trash2, AlertTriangle, Check } from "lucide-react";
import { Card, SectionTitle, Button, Modal, Field, Select } from "../components/ui";
import { COLORS, userLabel, initials } from "../lib/constants";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";
import { AdicionarExterno, EtiquetaExterno } from "../components/pessoas/Externo";

const NODE_W = 128;
const NODE_H = 64;
const H_GAP = 20;
const V_GAP = 64;

const GERACOES = [
  { bg: COLORS.comunidade, fg: "#FFFFFF" },
  { bg: COLORS.valores, fg: "#1D2926" },
  { bg: "#C9D9C0", fg: "#1D2926" },
];

function connectorPath(px, py, cx, cy) {
  const midY = (py + cy) / 2;
  return `M ${px} ${py} C ${px} ${midY}, ${cx} ${midY}, ${cx} ${cy}`;
}

function TreeNode({ node, isRoot, depth, t, eExterno }) {
  const px = node.x * (NODE_W + H_GAP) + NODE_W / 2;
  const py = node.y * (NODE_H + V_GAP);
  const geracao = GERACOES[(depth - 1) % GERACOES.length] || GERACOES[0];
  const avatarBg = isRoot ? "#F3EFE3" : geracao.bg;
  const avatarFg = isRoot ? COLORS.info : geracao.fg;
  const iniciais = initials(node.pessoa?.nome);

  return (
    <React.Fragment>
      {node.children.map((c) => {
        const cx = c.x * (NODE_W + H_GAP) + NODE_W / 2;
        const cy = c.y * (NODE_H + V_GAP);
        return (
          <path
            key={`ln-${c.id}`}
            d={connectorPath(px, py + NODE_H, cx, cy)}
            fill="none" stroke="#C7CBB8" strokeWidth="1.75" strokeLinecap="round"
          />
        );
      })}
      {node.children.map((c) => <TreeNode key={c.id} node={c} depth={depth + 1} t={t} eExterno={eExterno} />)}
      <g>
        <rect
          x={px - NODE_W / 2} y={py} width={NODE_W} height={NODE_H} rx={14}
          fill={isRoot ? COLORS.info : "#fff"} stroke={isRoot ? "none" : COLORS.border}
          style={{ filter: "drop-shadow(0 1px 2px rgba(23,63,62,0.08))" }}
        />
        {eExterno(node.id) && (
          <text x={px + NODE_W / 2 - 8} y={py + 14} textAnchor="end" fontSize="8.5" fontWeight="600" fill={isRoot ? "#F3EFE3" : COLORS.textSoft}>{t("pessoas.external")}</text>
        )}
        <circle cx={px} cy={py + 20} r={14} fill={avatarBg} />
        <text x={px} y={py + 24} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={avatarFg}>{iniciais}</text>
        <text x={px} y={py + 46} textAnchor="middle" fontSize="12" fontWeight="600" fill={isRoot ? "#F3EFE3" : COLORS.text}>
          {node.pessoa?.nome || "?"}
        </text>
        {node.children.length > 0 && (
          <g>
            <rect x={px - 40} y={py + 52} width={80} height={15} rx={7.5} fill={isRoot ? "rgba(255,255,255,0.16)" : COLORS.missaoDark} />
            <text x={px} y={py + 62.5} textAnchor="middle" fontSize="8.5" fontWeight="600" fill={isRoot ? "#F3EFE3" : COLORS.info}>
              {t("discipulado.childrenCount", { n: node.children.length })}
            </text>
          </g>
        )}
      </g>
    </React.Fragment>
  );
}

// Constrói a floresta (várias árvores) a partir da lista plana de relações.
// Uma "raiz" é qualquer pessoa que discipula alguém mas que ninguém, no
// sistema, regista como discipulando dela.
function buildForest(pessoas, discipulados) {
  const pessoaById = new Map(pessoas.map((p) => [p.id, p]));
  const childrenOf = new Map();
  const temDiscipulador = new Set(discipulados.map((d) => d.discipulando_id));
  const todosIds = new Set();

  discipulados.forEach((d) => {
    todosIds.add(d.discipulador_id);
    todosIds.add(d.discipulando_id);
    if (!childrenOf.has(d.discipulador_id)) childrenOf.set(d.discipulador_id, []);
    childrenOf.get(d.discipulador_id).push(d.discipulando_id);
  });

  const rootIds = [...todosIds].filter((id) => !temDiscipulador.has(id));

  function buildNode(id) {
    const filhos = (childrenOf.get(id) || []).map(buildNode);
    return { id, pessoa: pessoaById.get(id), children: filhos };
  }
  return rootIds.map(buildNode);
}

// Atribui posições x/y a cada nó (em "unidades de folha"), mutando os nós.
function layoutForest(roots) {
  let leafIndex = 0;
  let maxDepth = 0;
  function assign(node, depth) {
    maxDepth = Math.max(maxDepth, depth);
    if (node.children.length === 0) {
      node.x = leafIndex;
      leafIndex += 1;
    } else {
      node.children.forEach((c) => assign(c, depth + 1));
      const xs = node.children.map((c) => c.x);
      node.x = (Math.min(...xs) + Math.max(...xs)) / 2;
    }
    node.y = depth;
  }
  roots.forEach((r) => assign(r, 0));
  return { leafCount: Math.max(leafIndex, 1), maxDepth };
}

// Devolve o conjunto de ids que são descendentes (diretos ou indiretos) de "id".
function getDescendentes(id, discipulados) {
  const childrenOf = new Map();
  discipulados.forEach((d) => {
    if (!childrenOf.has(d.discipulador_id)) childrenOf.set(d.discipulador_id, []);
    childrenOf.get(d.discipulador_id).push(d.discipulando_id);
  });
  const resultado = new Set();
  const pilha = [...(childrenOf.get(id) || [])];
  while (pilha.length) {
    const atual = pilha.pop();
    if (resultado.has(atual)) continue;
    resultado.add(atual);
    pilha.push(...(childrenOf.get(atual) || []));
  }
  return resultado;
}

export default function Discipulado() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { departamentos, pessoas, discipulados, discipuladosActions, eExterno } = useChurchData();
  const [manageOpen, setManageOpen] = useState(false);

  const isAdmin = profile.papel === "admin";
  const currentUserName = userLabel(profile, departamentos, t);

  const forest = useMemo(() => buildForest(pessoas, discipulados), [pessoas, discipulados]);
  const { leafCount, maxDepth } = useMemo(() => layoutForest(forest), [forest]);

  const svgWidth = Math.max(leafCount * (NODE_W + H_GAP) - H_GAP, NODE_W);
  const svgHeight = (maxDepth + 1) * (NODE_H + V_GAP) - V_GAP + NODE_H;

  async function addRelacao(discipuladorId, discipulandoId) {
    const discipulador = pessoas.find((p) => p.id === discipuladorId);
    const discipulando = pessoas.find((p) => p.id === discipulandoId);
    await discipuladosActions.create(
      { discipulador_id: discipuladorId, discipulando_id: discipulandoId },
      currentUserName,
      `Registou que "${discipulador?.nome}" discipula "${discipulando?.nome}".`
    );
  }

  async function removerRelacao(rel) {
    const discipulador = pessoas.find((p) => p.id === rel.discipulador_id);
    const discipulando = pessoas.find((p) => p.id === rel.discipulando_id);
    await discipuladosActions.remove(
      rel.id, currentUserName,
      `Removeu a relação de discipulado entre "${discipulador?.nome}" e "${discipulando?.nome}".`
    );
  }

  return (
    <div>
      <SectionTitle
        icon={Network}
        title={t("discipulado.title")}
        subtitle={t("discipulado.subtitle")}
        action={isAdmin && <Button onClick={() => setManageOpen(true)}><Plus size={16} /> {t("discipulado.manageButton")}</Button>}
      />

      {forest.length === 0 ? (
        <Card><p style={{ textAlign: "center", color: COLORS.textSoft, margin: 0, padding: 12 }}>{t("discipulado.noData")}</p></Card>
      ) : (
        <>
          <Card style={{ padding: 16, overflowX: "auto" }}>
            <svg width={svgWidth} height={svgHeight} style={{ display: "block" }}>
              {forest.map((root) => <TreeNode key={root.id} node={root} isRoot depth={0} t={t} eExterno={eExterno} />)}
            </svg>
          </Card>
          <p style={{ fontSize: "0.78rem", color: COLORS.textSoft, marginTop: 8 }}>{t("discipulado.scrollHint")}</p>
        </>
      )}

      {manageOpen && (
        <GerirDiscipuladoModal
          pessoas={pessoas}
          discipulados={discipulados}
          onClose={() => setManageOpen(false)}
          onAdd={addRelacao}
          onRemove={removerRelacao}
        />
      )}
    </div>
  );
}

function GerirDiscipuladoModal({ pessoas, discipulados, onClose, onAdd, onRemove }) {
  const { t } = useLanguage();
  const [discipuladorId, setDiscipuladorId] = useState("");
  const [discipulandoId, setDiscipulandoId] = useState("");

  const { eExterno } = useChurchData();
  const comEtiqueta = (p) => `${p.nome}${eExterno(p.id) ? ` · ${t("pessoas.external")}` : ""}`;

  const jaTemDiscipulador = new Set(discipulados.map((d) => d.discipulando_id));

  const erro = useMemo(() => {
    if (!discipuladorId || !discipulandoId) return null;
    if (discipuladorId === discipulandoId) return t("discipulado.selfError");
    const descendentes = getDescendentes(discipulandoId, discipulados);
    if (descendentes.has(discipuladorId)) {
      const nomeA = pessoas.find((p) => p.id === discipuladorId)?.nome;
      const nomeB = pessoas.find((p) => p.id === discipulandoId)?.nome;
      return t("discipulado.cycleError", { name: nomeA, other: nomeB });
    }
    return null;
  }, [discipuladorId, discipulandoId, discipulados, pessoas, t]);

  const podeGuardar = discipuladorId && discipulandoId && !erro;

  async function guardar() {
    await onAdd(discipuladorId, discipulandoId);
    setDiscipuladorId("");
    setDiscipulandoId("");
  }

  return (
    <Modal title={t("discipulado.addRelation")} onClose={onClose} wide>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 22 }}>
        <Field label={t("discipulado.discipulador")}>
          <Select value={discipuladorId} onChange={(e) => setDiscipuladorId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {pessoas.map((p) => <option key={p.id} value={p.id}>{comEtiqueta(p)}</option>)}
          </Select>
        </Field>
        <AdicionarExterno onCriada={(p) => setDiscipuladorId(p.id)} style={{ alignSelf: "flex-start" }} />
        <Field label={t("discipulado.discipulando")}>
          <Select value={discipulandoId} onChange={(e) => setDiscipulandoId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {pessoas.map((p) => (
              <option key={p.id} value={p.id} disabled={jaTemDiscipulador.has(p.id)}>
                {comEtiqueta(p)}{jaTemDiscipulador.has(p.id) ? ` ${t("discipulado.alreadyHasDiscipulador")}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <AdicionarExterno onCriada={(p) => setDiscipulandoId(p.id)} style={{ alignSelf: "flex-start" }} />

        {erro && (
          <div style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem", display: "flex", gap: 8 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} /> {erro}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button disabled={!podeGuardar} onClick={guardar}><Check size={16} /> {t("discipulado.saveRelation")}</Button>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 16 }}>
        <div style={{ fontSize: "0.82rem", fontWeight: 600, color: COLORS.textSoft, marginBottom: 10 }}>{t("discipulado.existingRelations")}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 260, overflowY: "auto" }}>
          {discipulados.map((rel) => {
            const disc = pessoas.find((p) => p.id === rel.discipulador_id);
            const disc2 = pessoas.find((p) => p.id === rel.discipulando_id);
            return (
              <Card key={rel.id} style={{ padding: "8px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: "0.85rem", flex: 1 }}>{disc?.nome} <EtiquetaExterno pessoaId={rel.discipulador_id} /> → {disc2?.nome} <EtiquetaExterno pessoaId={rel.discipulando_id} /></span>
                <button
                  onClick={async () => { if (window.confirm(t("discipulado.removeConfirm"))) await onRemove(rel); }}
                  style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer" }}
                >
                  <Trash2 size={15} />
                </button>
              </Card>
            );
          })}
          {discipulados.length === 0 && <p style={{ color: COLORS.textSoft, fontSize: "0.85rem" }}>{t("discipulado.noRelationsYet")}</p>}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <Button variant="ghost" onClick={onClose}>{t("common.close")}</Button>
      </div>
    </Modal>
  );
}
