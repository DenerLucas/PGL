import React, { useState, useMemo } from "react";
import { CalendarDays, Plus, Info, ListMusic } from "lucide-react";
import { SectionTitle, Card, Button, Field, TextInput } from "../components/ui";
import { COLORS, fmtDate, hojeLisboa, userLabel, veTudo } from "../lib/constants";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";
import { escalaEventosApi } from "../lib/api";
import { groupSessions, compararSessoes } from "../components/escalas/comum";
import { SessaoCard } from "../components/escalas/SessaoCard";
import { SessaoDetalheModal } from "../components/escalas/SessaoDetalheModal";
import { EscalaModal } from "../components/escalas/EscalaModais";
import { RepertorioModal } from "../components/escalas/MusicasModais";

export default function Escalas() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const {
    departamentos, funcoes, pessoas, escalas, escalasActions,
    musicas, escala_evento_musicas, musicasActions, escalaEventoMusicasActions,
  } = useChurchData();
  const [modalOpen, setModalOpen] = useState(false);
  const [sessaoAberta, setSessaoAberta] = useState(null);
  const [mesFiltro, setMesFiltro] = useState("");
  const [aba, setAba] = useState("proximas"); // "proximas" | "passadas"
  const [repertorioOpen, setRepertorioOpen] = useState(false);

  const isAdmin = profile.papel === "admin";
  const isLider = profile.papel === "lider";
  const isMembro = profile.papel === "membro";
  const myDeptId = profile.departamentoId;
  const canManage = isAdmin || isLider;
  const currentUserName = userLabel(profile, departamentos, t);

  // O módulo de repertório de músicas é, por agora, exclusivo do Louvor.
  const louvorDept = departamentos.find(d => d.nome === "Louvor");
  const isLouvorLider = isLider && louvorDept && myDeptId === louvorDept.id;
  const showRepertoire = !!louvorDept && (isAdmin || isLouvorLider);

  // Grava uma ou várias pessoas no mesmo culto: { departamentoId, data, periodo, linhas: [{ pessoaId, funcaoId }] }.
  async function addEscala({ departamentoId, data, periodo, linhas }) {
    const dep = departamentos.find(x => x.id === departamentoId);
    // Garante que existe um "evento" (culto) para esta data/período/departamento
    // antes de escalar, para que as músicas fiquem ligadas ao culto e partilhadas
    // por todos. Se já existir, as pessoas são acrescentadas a esse.
    const evento = await escalaEventosApi.getOrCreate(departamentoId, data, periodo);
    const resumo = [...new Set(linhas.map(l => l.pessoaId))].map(id => {
      const nomes = linhas.filter(l => l.pessoaId === id).map(l => funcoes.find(f => f.id === l.funcaoId)?.nome).filter(Boolean).join(", ");
      return `"${pessoas.find(p => p.id === id)?.nome}" (${nomes})`;
    }).join("; ");
    // Uma linha por pessoa e função, todas num só pedido: ou grava tudo, ou nada.
    await escalasActions.createMany(
      linhas.map(l => ({ ...l, departamentoId, data, periodo, eventoId: evento.id })), currentUserName,
      `Escalou para ${dep?.nome} em ${fmtDate(data)} (${periodo}): ${resumo}.`
    );
    setModalOpen(false);
  }

  // Recebe as linhas (funções) a remover, todas da mesma pessoa e do mesmo culto.
  async function removeEscalas(itens) {
    const [e] = itens;
    const dep = departamentos.find(x => x.id === e.departamentoId);
    const pessoa = pessoas.find(p => p.id === e.pessoaId);
    const nomes = itens.map(i => funcoes.find(f => f.id === i.funcaoId)?.nome).filter(Boolean).join(", ");
    await escalasActions.removeMany(
      itens.map(i => i.id), currentUserName,
      `Removeu "${pessoa?.nome}" da escala de ${dep?.nome} em ${fmtDate(e.data)} (${e.periodo}): ${nomes}.`
    );
  }

  async function addMusicaAoEvento(eventoId, musicaId, overrides) {
    const ordemAtual = escala_evento_musicas.filter(m => m.evento_id === eventoId).length + 1;
    await escalaEventoMusicasActions.create(
      { evento_id: eventoId, musica_id: musicaId, ordem: ordemAtual, tom: overrides?.tom || null, link_cifra: overrides?.link_cifra || null },
      currentUserName,
      "Adicionou uma música à escala."
    );
  }

  async function criarMusicaNoRepertorio(dados) {
    return musicasActions.create(dados, currentUserName, `Adicionou "${dados.nome}" ao repertório de músicas.`);
  }

  async function removerMusicaDoEvento(item) {
    await escalaEventoMusicasActions.remove(item.id, currentUserName, "Removeu uma música da escala.");
  }

  async function salvarMusicaRepertorio(dados, editId) {
    if (editId) {
      await musicasActions.update(editId, dados, currentUserName, `Editou a música "${dados.nome}".`);
    } else {
      await musicasActions.create(dados, currentUserName, `Adicionou "${dados.nome}" ao repertório de músicas.`);
    }
  }

  async function removerMusicaRepertorio(m) {
    await musicasActions.remove(m.id, currentUserName, `Removeu "${m.nome}" do repertório de músicas.`);
  }

  const semPessoaLigada = isMembro && !profile.pessoaId;

  // Sessões (data + período + departamento) em que a pessoa deste utilizador está escalada.
  // Quem está escalado numa sessão vê a sessão inteira, ou seja, todos os colegas escalados com ela.
  const minhasSessoes = new Set(
    profile.pessoaId
      ? escalas.filter(e => e.pessoaId === profile.pessoaId).map(e => `${e.data}|${e.periodo}|${e.departamentoId}`)
      : []
  );
  const naMinhaSessao = (e) => minhasSessoes.has(`${e.data}|${e.periodo}|${e.departamentoId}`);

  let visiveis;
  if (veTudo(profile)) visiveis = escalas;
  else if (isLider) visiveis = escalas.filter(e => e.departamentoId === myDeptId || naMinhaSessao(e));
  else if (isMembro && profile.pessoaId) visiveis = escalas.filter(naMinhaSessao);
  else visiveis = escalas.filter(e => e.departamentoId === myDeptId); // fallback: membro sem pessoa ligada

  if (mesFiltro) visiveis = visiveis.filter(e => e.data.startsWith(mesFiltro));

  const sessoes = useMemo(() => {
    const enriched = visiveis.map(e => ({ ...e, _pessoaNome: pessoas.find(p => p.id === e.pessoaId)?.nome || "?" }));
    return groupSessions(enriched).sort(compararSessoes(departamentos));
  }, [visiveis, pessoas, departamentos]);

  // Uma escala de hoje ainda conta como próxima.
  const hoje = hojeLisboa();
  const passadas = sessoes.filter(s => s.data < hoje);
  const sessoesPorAba = {
    proximas: sessoes.filter(s => s.data >= hoje),
    // Da data mais recente para a mais antiga; dentro do dia, a ordem mantém-se.
    passadas: passadas.sort((a, b) => b.data.localeCompare(a.data)),
  };
  const sessoesDaAba = sessoesPorAba[aba];

  const sessaoSelecionada = sessoes.find(s => s.key === sessaoAberta) || null;

  return (
    <div>
      <SectionTitle
        icon={CalendarDays}
        title={isMembro ? t("escalas.titleMembro") : t("escalas.title")}
        subtitle={isMembro ? t("escalas.subtitleMembro") : t("escalas.subtitle")}
        action={canManage && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {showRepertoire && (
              <Button variant="secondary" onClick={() => setRepertorioOpen(true)}>
                <ListMusic size={16} /> {t("escalas.repertoireButton")}
              </Button>
            )}
            <Button onClick={() => setModalOpen(true)}><Plus size={16} /> {t("escalas.newSchedule")}</Button>
          </div>
        )}
      />

      {semPessoaLigada && (
        <Card style={{ marginBottom: 16, background: "#F4E3C1", border: "none", display: "flex", gap: 10 }}>
          <Info size={18} color="#7A4E12" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ margin: 0, fontSize: "0.84rem", color: "#7A4E12" }}>
            {t("escalas.notLinked1")} {t("escalas.notLinked2")}
          </p>
        </Card>
      )}

      <Card style={{ marginBottom: 16 }}>
        <Field label={t("escalas.filterMonth")}>
          <TextInput type="month" value={mesFiltro} onChange={(e) => setMesFiltro(e.target.value)} style={{ maxWidth: 200 }} />
        </Field>
      </Card>

      <div role="group" aria-label={t("escalas.title")} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[["proximas", t("escalas.tabUpcoming")], ["passadas", t("escalas.tabPast")]].map(([key, label]) => (
          <Button
            key={key} variant={aba === key ? "primary" : "secondary"} aria-pressed={aba === key}
            onClick={() => setAba(key)} style={{ flex: "1 1 0", maxWidth: 200, minHeight: 44, justifyContent: "center" }}
          >
            {label} ({sessoesPorAba[key].length})
          </Button>
        ))}
      </div>

      {sessoesDaAba.length === 0 && (
        <Card><p style={{ textAlign: "center", color: COLORS.textSoft, margin: 0, padding: 12 }}>{t(aba === "proximas" ? "escalas.noneUpcoming" : "escalas.nonePast")}</p></Card>
      )}

      <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {sessoesDaAba.map((s) => (
          <SessaoCard key={s.key} sessao={s} dep={departamentos.find(d => d.id === s.departamentoId)} onClick={() => setSessaoAberta(s.key)} />
        ))}
      </div>

      {modalOpen && (
        <EscalaModal
          departamentos={departamentos} funcoes={funcoes} pessoas={pessoas} escalas={escalas}
          isAdmin={isAdmin} myDeptId={myDeptId}
          onClose={() => setModalOpen(false)}
          onSave={async (escala) => { await addEscala(escala); setAba("proximas"); }}
        />
      )}

      {sessaoSelecionada && (
        <SessaoDetalheModal
          sessao={sessaoSelecionada}
          dep={departamentos.find(d => d.id === sessaoSelecionada.departamentoId)}
          funcoes={funcoes}
          pessoas={pessoas}
          escalas={escalas}
          departamentos={departamentos}
          canManage={isAdmin || (isLider && sessaoSelecionada.departamentoId === myDeptId)}
          onClose={() => setSessaoAberta(null)}
          onRemove={removeEscalas}
          onAdd={addEscala}
          musicas={musicas}
          musicasDoEvento={escala_evento_musicas}
          onAddMusica={addMusicaAoEvento}
          onCreateMusica={criarMusicaNoRepertorio}
          onRemoveMusica={removerMusicaDoEvento}
        />
      )}

      {repertorioOpen && louvorDept && (
        <RepertorioModal
          departamentoId={louvorDept.id}
          musicas={musicas.filter(m => m.departamento_id === louvorDept.id)}
          onClose={() => setRepertorioOpen(false)}
          onSave={salvarMusicaRepertorio}
          onRemove={removerMusicaRepertorio}
        />
      )}
    </div>
  );
}

