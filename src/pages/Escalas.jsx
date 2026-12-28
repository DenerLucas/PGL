import React, { useState, useMemo } from "react";
import { CalendarDays, Plus, Check, AlertTriangle, Trash2, Users, Info, Music, ExternalLink, Pencil, ListMusic } from "lucide-react";
import { Card, SectionTitle, Button, Pill, Modal, Field, TextInput, Select } from "../components/ui";
import { COLORS, PERIODOS, fmtDate, weekdayNameFromDateStr, userLabel, dayMonth, initials, avatarTone, hojeLisboa } from "../lib/constants";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";
import { escalaEventosApi } from "../lib/api";

function groupSessions(escalas) {
  const map = new Map();
  escalas.forEach((e) => {
    const key = `${e.data}|${e.periodo}|${e.departamentoId}`;
    if (!map.has(key)) map.set(key, { key, data: e.data, periodo: e.periodo, departamentoId: e.departamentoId, eventoId: e.eventoId, itens: [] });
    const sessao = map.get(key);
    // Se a primeira linha for antiga (sem evento), usa o evento de outra linha da mesma sessão
    if (!sessao.eventoId && e.eventoId) sessao.eventoId = e.eventoId;
    sessao.itens.push(e);
  });
  return Array.from(map.values());
}

function groupByDay(escalas) {
  const map = new Map();
  escalas.forEach((e) => {
    if (!map.has(e.data)) map.set(e.data, []);
    map.get(e.data).push(e);
  });
  return Array.from(map.entries()).map(([data, itens]) => ({
    data,
    itens,
    sessoes: groupSessions(itens),
  }));
}

function Avatar({ nome, id, size = 30 }) {
  return (
    <div title={nome} style={{
      width: size, height: size, borderRadius: "50%", background: avatarTone(id),
      color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 700, flexShrink: 0, border: "2px solid #fff",
      boxShadow: "0 0 0 1px " + COLORS.border
    }}>
      {initials(nome)}
    </div>
  );
}

function usarSobrecarga(escalas, pessoaId, data, departamentoIdAtual, t) {
  if (!pessoaId || !data) return null;
  const deps = new Set(
    escalas.filter(e => e.pessoaId === pessoaId && e.data === data).map(e => e.departamentoId)
  );
  deps.add(departamentoIdAtual);
  if (deps.size > 2) return t("escalas.overload", { count: deps.size });
  return null;
}

// ---------- Cartão de dia ----------
function DayCard({ dia, departamentos, onClick, t }) {
  const { day, month, diaSemana } = dayMonth(dia.data);
  const totalPessoas = new Set(dia.itens.map(e => e.pessoaId)).size;
  const deps = [...new Set(dia.itens.map(e => e.departamentoId))].map(id => departamentos.find(d => d.id === id)?.nome).filter(Boolean);
  const depsVisiveis = deps.slice(0, 3);
  const extra = deps.length - depsVisiveis.length;

  return (
    <Card style={{ cursor: "pointer", padding: 0, overflow: "hidden" }} onClick={onClick}>
      <div style={{ display: "flex", gap: 14, padding: 16 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 12, background: COLORS.info, flexShrink: 0,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#F3EFE3"
        }}>
          <div style={{ fontFamily: "'Lora', serif", fontSize: "1.35rem", lineHeight: 1 }}>{day}</div>
          <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>{month}</div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.02rem" }}>{diaSemana}</h3>
          <div style={{ fontSize: "0.78rem", color: COLORS.textSoft, marginTop: 2 }}>{fmtDate(dia.data)}</div>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
            {depsVisiveis.map((n) => <Pill key={n} tone="comunidade">{n}</Pill>)}
            {extra > 0 && <Pill tone="missao">+{extra}</Pill>}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderTop: `1px solid ${COLORS.border}`, background: "#FBF9F2" }}>
        <span style={{ fontSize: "0.76rem", color: COLORS.textSoft }}>{t("escalas.sessionsCount", { n: dia.sessoes.length })}</span>
        <div style={{ fontSize: "0.76rem", color: COLORS.textSoft, display: "flex", alignItems: "center", gap: 4 }}>
          <Users size={13} /> {totalPessoas}
        </div>
      </div>
    </Card>
  );
}

// ---------- Cartão de sessão (dentro do dia) ----------
function SessionRow({ sessao, dep, onClick, trOption }) {
  const visiveis = sessao.itens.slice(0, 6);
  const extra = sessao.itens.length - visiveis.length;
  return (
    <Card style={{ cursor: "pointer", padding: 12 }} onClick={onClick}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h4 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "0.95rem" }}>{dep?.nome}</h4>
          <Pill tone="comunidade">{trOption("periodos", sessao.periodo)}</Pill>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {visiveis.map((e, i) => (
            <div key={e.id} style={{ marginLeft: i === 0 ? 0 : -10 }}>
              <Avatar nome={e._pessoaNome} id={e.pessoaId} size={26} />
            </div>
          ))}
          {extra > 0 && (
            <div style={{
              marginLeft: -10, width: 26, height: 26, borderRadius: "50%", background: COLORS.missaoDark,
              color: COLORS.info, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.68rem", fontWeight: 700, border: "2px solid #fff"
            }}>+{extra}</div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function Escalas() {
  const { profile } = useAuth();
  const { t, trOption } = useLanguage();
  const {
    departamentos, funcoes, pessoas, escalas, escalasActions,
    musicas, escala_evento_musicas, musicasActions, escalaEventoMusicasActions,
  } = useChurchData();
  const [modalOpen, setModalOpen] = useState(false);
  const [diaAberto, setDiaAberto] = useState(null);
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

  async function addEscala(escala) {
    const dep = departamentos.find(x => x.id === escala.departamentoId);
    const pessoa = pessoas.find(p => p.id === escala.pessoaId);
    // Garante que existe um "evento" (culto) para esta data/período/departamento
    // antes de escalar a pessoa, para que as músicas fiquem ligadas ao culto
    // e partilhadas por todos os que forem escalados nele.
    const evento = await escalaEventosApi.getOrCreate(escala.departamentoId, escala.data, escala.periodo);
    await escalasActions.create(
      { ...escala, eventoId: evento.id }, currentUserName,
      `Escalou "${pessoa?.nome}" para ${dep?.nome} em ${fmtDate(escala.data)} (${escala.periodo}).`
    );
    setModalOpen(false);
  }

  async function removeEscala(e) {
    await escalasActions.remove(e.id, currentUserName, `Removeu escala de ${fmtDate(e.data)}.`);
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
  if (isAdmin) visiveis = escalas;
  else if (isLider) visiveis = escalas.filter(e => e.departamentoId === myDeptId || naMinhaSessao(e));
  else if (isMembro && profile.pessoaId) visiveis = escalas.filter(naMinhaSessao);
  else visiveis = escalas.filter(e => e.departamentoId === myDeptId); // fallback: membro sem pessoa ligada

  if (mesFiltro) visiveis = visiveis.filter(e => e.data.startsWith(mesFiltro));

  const dias = useMemo(() => {
    const enriched = visiveis.map(e => ({ ...e, _pessoaNome: pessoas.find(p => p.id === e.pessoaId)?.nome || "?" }));
    return groupByDay(enriched).sort((a, b) => a.data.localeCompare(b.data));
  }, [visiveis, pessoas]);

  // Uma escala de hoje ainda conta como próxima.
  const hoje = hojeLisboa();
  const diasPorAba = {
    proximas: dias.filter(d => d.data >= hoje),
    passadas: dias.filter(d => d.data < hoje).reverse(), // da mais recente para a mais antiga
  };
  const diasDaAba = diasPorAba[aba];

  const diaSelecionado = dias.find(d => d.data === diaAberto) || null;
  const sessaoSelecionada = diaSelecionado?.sessoes.find(s => s.key === sessaoAberta) || null;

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
            {label} ({diasPorAba[key].length})
          </Button>
        ))}
      </div>

      {diasDaAba.length === 0 && (
        <Card><p style={{ textAlign: "center", color: COLORS.textSoft, margin: 0, padding: 12 }}>{t(aba === "proximas" ? "escalas.noneUpcoming" : "escalas.nonePast")}</p></Card>
      )}

      <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {diasDaAba.map((d) => (
          <DayCard key={d.data} dia={d} departamentos={departamentos} onClick={() => setDiaAberto(d.data)} t={t} />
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

      {diaSelecionado && !sessaoSelecionada && (
        <DiaDetalheModal
          dia={diaSelecionado}
          departamentos={departamentos}
          onClose={() => setDiaAberto(null)}
          onAbrirSessao={(key) => setSessaoAberta(key)}
        />
      )}

      {sessaoSelecionada && (
        <SessaoDetalheModal
          sessao={sessaoSelecionada}
          dep={departamentos.find(d => d.id === sessaoSelecionada.departamentoId)}
          funcoes={funcoes}
          pessoas={pessoas}
          escalas={escalas}
          canManage={isAdmin || (isLider && sessaoSelecionada.departamentoId === myDeptId)}
          onClose={() => setSessaoAberta(null)}
          onRemove={removeEscala}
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

function DiaDetalheModal({ dia, departamentos, onClose, onAbrirSessao }) {
  const { t, trOption } = useLanguage();
  const { day, month, diaSemana } = dayMonth(dia.data);
  return (
    <Modal title={t("escalas.daySessions")} onClose={onClose} wide>
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 18 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 12, background: COLORS.info, flexShrink: 0,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#F3EFE3"
        }}>
          <div style={{ fontFamily: "'Lora', serif", fontSize: "1.35rem", lineHeight: 1 }}>{day}</div>
          <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>{month}</div>
        </div>
        <div>
          <h3 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.1rem" }}>{diaSemana}</h3>
          <div style={{ fontSize: "0.8rem", color: COLORS.textSoft }}>{fmtDate(dia.data)}</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {dia.sessoes.map((s) => (
          <SessionRow key={s.key} sessao={s} dep={departamentos.find(d => d.id === s.departamentoId)} onClick={() => onAbrirSessao(s.key)} trOption={trOption} />
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <Button variant="ghost" onClick={onClose}>{t("common.close")}</Button>
      </div>
    </Modal>
  );
}

function SessaoDetalheModal({
  sessao, dep, funcoes, pessoas, escalas, canManage, onClose, onRemove, onAdd,
  musicas, musicasDoEvento, onAddMusica, onCreateMusica, onRemoveMusica,
}) {
  const { t, trOption } = useLanguage();
  const [addOpen, setAddOpen] = useState(false);
  const [addMusicaOpen, setAddMusicaOpen] = useState(false);
  const { day, month, diaSemana } = dayMonth(sessao.data);
  const jaPassou = sessao.data < hojeLisboa();
  const isLouvor = dep?.nome === "Louvor";

  const musicasDesteEvento = (musicasDoEvento || [])
    .filter(m => m.evento_id === sessao.eventoId)
    .sort((a, b) => a.ordem - b.ordem)
    .map(m => ({ ...m, _musica: (musicas || []).find(x => x.id === m.musica_id) }));

  const musicasDoRepertorio = (musicas || []).filter(m => m.departamento_id === sessao.departamentoId);

  return (
    <Modal title={t("escalas.details")} onClose={onClose} wide>
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 18 }}>
        <div style={{
          width: 60, height: 60, borderRadius: 12, background: COLORS.info, flexShrink: 0,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#F3EFE3"
        }}>
          <div style={{ fontFamily: "'Lora', serif", fontSize: "1.4rem", lineHeight: 1 }}>{day}</div>
          <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>{month}</div>
        </div>
        <div>
          <h3 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.15rem" }}>{dep?.nome}</h3>
          <div style={{ fontSize: "0.82rem", color: COLORS.textSoft }}>{diaSemana} · {fmtDate(sessao.data)} <Pill tone="comunidade">{trOption("periodos", sessao.periodo)}</Pill></div>
        </div>
      </div>

      {isLouvor && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <Music size={14} /> {t("escalas.songsTitle")}
            </span>
            {canManage && (
              <Button variant="secondary" onClick={() => setAddMusicaOpen(true)} disabled={jaPassou} style={{ padding: "5px 10px", fontSize: "0.78rem" }}>
                <Plus size={13} /> {t("escalas.addSong")}
              </Button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {musicasDesteEvento.map((m, i) => {
              const nome = m._musica?.nome || "?";
              const artista = m._musica?.artista;
              const tom = m.tom || m._musica?.tom_original;
              const linkCifra = m.link_cifra || m._musica?.link_cifra;
              const linkVideo = m._musica?.link_video;
              return (
                <Card key={m.id} style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%", background: COLORS.missaoDark, color: COLORS.info,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0
                  }}>{i + 1}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{nome}</div>
                    {artista && <div style={{ fontSize: "0.76rem", color: COLORS.textSoft }}>{artista}</div>}
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                      {tom && <Pill tone="valores">{t("escalas.songTone")}: {tom}</Pill>}
                      {linkCifra && (
                        <a href={linkCifra} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                          <Pill tone="comunidade"><ExternalLink size={11} /> {t("escalas.cifraLink")}</Pill>
                        </a>
                      )}
                      {linkVideo && (
                        <a href={linkVideo} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
                          <Pill tone="info"><ExternalLink size={11} /> {t("escalas.videoLink")}</Pill>
                        </a>
                      )}
                    </div>
                  </div>
                  {canManage && (
                    <button onClick={() => onRemoveMusica(m)} style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer", flexShrink: 0 }}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </Card>
              );
            })}
            {musicasDesteEvento.length === 0 && <p style={{ color: COLORS.textSoft, fontSize: "0.85rem", margin: 0 }}>{t("escalas.noSongs")}</p>}
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600 }}>{t("escalas.participants", { n: sessao.itens.length })}</span>
        {canManage && (
          <Button variant="secondary" onClick={() => setAddOpen(true)} disabled={jaPassou} style={{ padding: "5px 10px", fontSize: "0.78rem" }}>
            <Plus size={13} /> {t("escalas.addPerson")}
          </Button>
        )}
      </div>
      {canManage && jaPassou && (
        <p style={{ fontSize: "0.76rem", color: COLORS.textSoft, marginTop: 0 }}>{t("escalas.pastDayNote")}</p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {sessao.itens.map((e) => {
          const pessoa = pessoas.find(p => p.id === e.pessoaId);
          const fun = funcoes.find(f => f.id === e.funcaoId);
          return (
            <Card key={e.id} style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar nome={pessoa?.nome} id={e.pessoaId} size={34} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{pessoa?.nome}</div>
                <div style={{ fontSize: "0.76rem", color: COLORS.textSoft }}>{fun?.nome}</div>
              </div>
              {canManage && (
                <button onClick={() => onRemove(e)} style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer" }}>
                  <Trash2 size={15} />
                </button>
              )}
            </Card>
          );
        })}
        {sessao.itens.length === 0 && <p style={{ color: COLORS.textSoft, fontSize: "0.85rem" }}>{t("escalas.noParticipants")}</p>}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <Button variant="ghost" onClick={onClose}>{t("common.close")}</Button>
      </div>

      {addOpen && (
        <AdicionarParticipanteModal
          sessao={sessao} funcoes={funcoes} pessoas={pessoas} escalas={escalas}
          onClose={() => setAddOpen(false)}
          onSave={async (payload) => { await onAdd(payload); setAddOpen(false); }}
        />
      )}

      {addMusicaOpen && (
        <AdicionarMusicaModal
          musicasDoRepertorio={musicasDoRepertorio}
          onClose={() => setAddMusicaOpen(false)}
          onAddExisting={async (musicaId, overrides) => { await onAddMusica(sessao.eventoId, musicaId, overrides); setAddMusicaOpen(false); }}
          onCreateAndAdd={async (dadosMusica, overrides) => {
            const criada = await onCreateMusica({ ...dadosMusica, departamento_id: sessao.departamentoId });
            await onAddMusica(sessao.eventoId, criada.id, overrides);
            setAddMusicaOpen(false);
          }}
        />
      )}
    </Modal>
  );
}

function AdicionarMusicaModal({ musicasDoRepertorio, onClose, onAddExisting, onCreateAndAdd }) {
  const { t } = useLanguage();
  const [modo, setModo] = useState(musicasDoRepertorio.length > 0 ? "existing" : "new");
  const [musicaId, setMusicaId] = useState("");
  const [tom, setTom] = useState("");
  const [linkCifra, setLinkCifra] = useState("");

  const [nome, setNome] = useState("");
  const [artista, setArtista] = useState("");
  const [novoLinkCifra, setNovoLinkCifra] = useState("");
  const [novoLinkVideo, setNovoLinkVideo] = useState("");
  const [tomOriginal, setTomOriginal] = useState("");

  const musicaSelecionada = musicasDoRepertorio.find(m => m.id === musicaId);

  function selecionarMusica(id) {
    setMusicaId(id);
    const m = musicasDoRepertorio.find(x => x.id === id);
    setTom(m?.tom_original || "");
    setLinkCifra("");
  }

  const podeGuardarExistente = modo === "existing" && musicaId;
  const podeGuardarNova = modo === "new" && nome.trim();

  async function guardar() {
    if (modo === "existing" && musicaId) {
      await onAddExisting(musicaId, { tom: tom || null, link_cifra: linkCifra || null });
    } else if (modo === "new" && nome.trim()) {
      await onCreateAndAdd(
        { nome: nome.trim(), artista: artista.trim() || null, link_cifra: novoLinkCifra.trim() || null, link_video: novoLinkVideo.trim() || null, tom_original: tomOriginal.trim() || null },
        { tom: tomOriginal.trim() || null, link_cifra: null }
      );
    }
  }

  return (
    <Modal title={t("musicas.addSongTitle")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {musicasDoRepertorio.length > 0 && (
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant={modo === "existing" ? "primary" : "secondary"} onClick={() => setModo("existing")} style={{ flex: 1, justifyContent: "center" }}>
              {t("musicas.pickExisting")}
            </Button>
            <Button variant={modo === "new" ? "primary" : "secondary"} onClick={() => setModo("new")} style={{ flex: 1, justifyContent: "center" }}>
              {t("musicas.createNew")}
            </Button>
          </div>
        )}

        {modo === "existing" && (
          <>
            <Field label={t("musicas.name")}>
              <Select value={musicaId} onChange={(e) => selecionarMusica(e.target.value)}>
                <option value="">{t("musicas.selectSong")}</option>
                {musicasDoRepertorio.map((m) => <option key={m.id} value={m.id}>{m.nome}{m.artista ? ` — ${m.artista}` : ""}</option>)}
              </Select>
            </Field>
            {musicaSelecionada && (
              <>
                <Field label={t("musicas.toneForThisService")}>
                  <TextInput value={tom} onChange={(e) => setTom(e.target.value)} placeholder={musicaSelecionada.tom_original || ""} />
                </Field>
                <Field label={t("musicas.cifraForThisService")}>
                  <TextInput value={linkCifra} onChange={(e) => setLinkCifra(e.target.value)} placeholder={musicaSelecionada.link_cifra || "https://..."} />
                </Field>
              </>
            )}
          </>
        )}

        {modo === "new" && (
          <>
            <Field label={t("musicas.name")}><TextInput value={nome} onChange={(e) => setNome(e.target.value)} /></Field>
            <Field label={t("musicas.artist")}><TextInput value={artista} onChange={(e) => setArtista(e.target.value)} /></Field>
            <div style={{ display: "flex", gap: 10 }}>
              <Field label={t("musicas.originalTone")}><TextInput value={tomOriginal} onChange={(e) => setTomOriginal(e.target.value)} style={{ maxWidth: 120 }} /></Field>
            </div>
            <Field label={t("musicas.cifraLinkField")}><TextInput value={novoLinkCifra} onChange={(e) => setNovoLinkCifra(e.target.value)} placeholder="https://..." /></Field>
            <Field label={t("musicas.videoLinkField")}><TextInput value={novoLinkVideo} onChange={(e) => setNovoLinkVideo(e.target.value)} placeholder="https://youtube.com/..." /></Field>
          </>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!podeGuardarExistente && !podeGuardarNova} onClick={guardar}>
            <Check size={16} /> {t("musicas.addToService")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function RepertorioModal({ departamentoId, musicas, onClose, onSave, onRemove }) {
  const { t } = useLanguage();
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [nome, setNome] = useState("");
  const [artista, setArtista] = useState("");
  const [linkCifra, setLinkCifra] = useState("");
  const [linkVideo, setLinkVideo] = useState("");
  const [tomOriginal, setTomOriginal] = useState("");

  function abrirNova() {
    setEditId(null); setNome(""); setArtista(""); setLinkCifra(""); setLinkVideo(""); setTomOriginal("");
    setFormOpen(true);
  }
  function abrirEdicao(m) {
    setEditId(m.id); setNome(m.nome || ""); setArtista(m.artista || ""); setLinkCifra(m.link_cifra || ""); setLinkVideo(m.link_video || ""); setTomOriginal(m.tom_original || "");
    setFormOpen(true);
  }
  async function guardar() {
    if (!nome.trim()) return;
    await onSave(
      { departamento_id: departamentoId, nome: nome.trim(), artista: artista.trim() || null, link_cifra: linkCifra.trim() || null, link_video: linkVideo.trim() || null, tom_original: tomOriginal.trim() || null },
      editId
    );
    setFormOpen(false);
  }
  async function remover(m) {
    if (window.confirm(t("musicas.deleteConfirm"))) await onRemove(m);
  }

  return (
    <Modal title={t("musicas.repertoireTitle")} onClose={onClose} wide>
      <p style={{ marginTop: -8, marginBottom: 16, fontSize: "0.84rem", color: COLORS.textSoft }}>{t("musicas.repertoireSubtitle")}</p>

      {!formOpen && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
          <Button onClick={abrirNova}><Plus size={16} /> {t("musicas.newSong")}</Button>
        </div>
      )}

      {formOpen && (
        <Card style={{ marginBottom: 16, background: "#FBF9F2" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label={t("musicas.name")}><TextInput value={nome} onChange={(e) => setNome(e.target.value)} /></Field>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><Field label={t("musicas.artist")}><TextInput value={artista} onChange={(e) => setArtista(e.target.value)} /></Field></div>
              <Field label={t("musicas.originalTone")}><TextInput value={tomOriginal} onChange={(e) => setTomOriginal(e.target.value)} style={{ maxWidth: 120 }} /></Field>
            </div>
            <Field label={t("musicas.cifraLinkField")}><TextInput value={linkCifra} onChange={(e) => setLinkCifra(e.target.value)} placeholder="https://..." /></Field>
            <Field label={t("musicas.videoLinkField")}><TextInput value={linkVideo} onChange={(e) => setLinkVideo(e.target.value)} placeholder="https://youtube.com/..." /></Field>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Button variant="ghost" onClick={() => setFormOpen(false)}>{t("common.cancel")}</Button>
              <Button disabled={!nome.trim()} onClick={guardar}><Check size={16} /> {t("common.save")}</Button>
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {musicas.map((m) => (
          <Card key={m.id} style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{m.nome}</div>
              <div style={{ fontSize: "0.78rem", color: COLORS.textSoft }}>{m.artista}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                {m.tom_original && <Pill tone="valores">{t("escalas.songTone")}: {m.tom_original}</Pill>}
                {m.link_cifra && <a href={m.link_cifra} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}><Pill tone="comunidade"><ExternalLink size={11} /> {t("escalas.cifraLink")}</Pill></a>}
                {m.link_video && <a href={m.link_video} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}><Pill tone="info"><ExternalLink size={11} /> {t("escalas.videoLink")}</Pill></a>}
              </div>
            </div>
            <button onClick={() => abrirEdicao(m)} style={{ background: "none", border: "none", color: COLORS.info, cursor: "pointer", flexShrink: 0 }}>
              <Pencil size={15} />
            </button>
            <button onClick={() => remover(m)} style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer", flexShrink: 0 }}>
              <Trash2 size={15} />
            </button>
          </Card>
        ))}
        {musicas.length === 0 && !formOpen && <p style={{ color: COLORS.textSoft, fontSize: "0.85rem" }}>{t("musicas.noSongsYet")}</p>}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <Button variant="ghost" onClick={onClose}>{t("common.close")}</Button>
      </div>
    </Modal>
  );
}

function AdicionarParticipanteModal({ sessao, funcoes, pessoas, escalas, onClose, onSave }) {
  const { t } = useLanguage();
  const funcoesDoDept = funcoes.filter(f => f.departamentoId === sessao.departamentoId);
  const pessoasDoDept = pessoas.filter(p => p.atribuicoes.some(a => a.departamentoId === sessao.departamentoId));
  const jaEscalados = new Set(sessao.itens.map(e => e.pessoaId));

  const [funcaoId, setFuncaoId] = useState("");
  const [pessoaId, setPessoaId] = useState("");

  const conflitos = useMemo(() => {
    if (!pessoaId) return [];
    const avisos = [];
    const outraEscala = escalas.find(e => e.pessoaId === pessoaId && e.data === sessao.data && e.periodo === sessao.periodo && e.departamentoId !== sessao.departamentoId);
    if (outraEscala) avisos.push(t("escalas.conflictGeneric"));
    const pessoa = pessoas.find(p => p.id === pessoaId);
    const diaSemana = weekdayNameFromDateStr(sessao.data);
    if (pessoa && pessoa.disponibilidade.length > 0 && diaSemana && !pessoa.disponibilidade.includes(diaSemana)) {
      avisos.push(t("escalas.unavailable", { day: diaSemana }));
    }
    const sobrecarga = usarSobrecarga(escalas, pessoaId, sessao.data, sessao.departamentoId, t);
    if (sobrecarga) avisos.push(sobrecarga);
    return avisos;
  }, [pessoaId, sessao, escalas, pessoas, t]);

  const podeGuardar = funcaoId && pessoaId;

  return (
    <Modal title={t("escalas.addPersonTitle")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("fields.role")}>
          <Select value={funcaoId} onChange={(e) => setFuncaoId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {funcoesDoDept.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.person")}>
          <Select value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {pessoasDoDept.map((p) => (
              <option key={p.id} value={p.id} disabled={jaEscalados.has(p.id)}>
                {p.nome}{jaEscalados.has(p.id) ? ` ${t("escalas.alreadyScheduled")}` : ""}
              </option>
            ))}
          </Select>
        </Field>

        {conflitos.length > 0 && (
          <div style={{ background: "#F4E3C1", borderRadius: 10, padding: 12, display: "flex", gap: 8 }}>
            <AlertTriangle size={18} color="#7A4E12" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ fontSize: "0.82rem", color: "#7A4E12" }}>
              {conflitos.map((c, i) => <div key={i}>{c}</div>)}
              <div style={{ marginTop: 4, fontWeight: 600 }}>{t("escalas.canProceed")}</div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!podeGuardar} onClick={() => onSave({ departamentoId: sessao.departamentoId, funcaoId, pessoaId, data: sessao.data, periodo: sessao.periodo })}>
            <Check size={16} /> {t("common.add")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function EscalaModal({ departamentos, funcoes, pessoas, escalas, isAdmin, myDeptId, onClose, onSave }) {
  const { t, trOption } = useLanguage();
  const departamentosDisponiveis = isAdmin ? departamentos : departamentos.filter(d => d.id === myDeptId);
  const [depId, setDepId] = useState(departamentosDisponiveis[0]?.id || "");
  const [funcaoId, setFuncaoId] = useState("");
  const [pessoaId, setPessoaId] = useState("");
  const [dataEsc, setDataEsc] = useState("");
  const [periodo, setPeriodo] = useState(PERIODOS[0]);
  const hoje = hojeLisboa();

  const funcoesDoDept = funcoes.filter(f => f.departamentoId === depId);
  const pessoasDoDept = pessoas.filter(p => p.atribuicoes.some(a => a.departamentoId === depId));
  const jaEscalados = useMemo(() => {
    if (!depId || !dataEsc || !periodo) return new Set();
    return new Set(
      escalas.filter(e => e.departamentoId === depId && e.data === dataEsc && e.periodo === periodo).map(e => e.pessoaId)
    );
  }, [escalas, depId, dataEsc, periodo]);

  const dataNoPassado = dataEsc && dataEsc < hoje;

  const conflitos = useMemo(() => {
    if (!pessoaId || !dataEsc || !periodo) return [];
    const avisos = [];
    const outraEscala = escalas.find(e => e.pessoaId === pessoaId && e.data === dataEsc && e.periodo === periodo && e.departamentoId !== depId);
    if (outraEscala) {
      const dep2 = departamentos.find(d => d.id === outraEscala.departamentoId);
      avisos.push(t("escalas.conflictNamed", { dept: dep2?.nome }));
    }
    const pessoa = pessoas.find(p => p.id === pessoaId);
    const diaSemana = weekdayNameFromDateStr(dataEsc);
    if (pessoa && pessoa.disponibilidade.length > 0 && diaSemana && !pessoa.disponibilidade.includes(diaSemana)) {
      avisos.push(t("escalas.unavailable", { day: diaSemana }));
    }
    const sobrecarga = usarSobrecarga(escalas, pessoaId, dataEsc, depId, t);
    if (sobrecarga) avisos.push(sobrecarga);
    return avisos;
  }, [pessoaId, dataEsc, periodo, depId, escalas, departamentos, pessoas, t]);

  const podeGuardar = depId && funcaoId && pessoaId && dataEsc && periodo && !dataNoPassado && !jaEscalados.has(pessoaId);

  return (
    <Modal title={t("escalas.newSchedule")} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label={t("common.department")}>
          <Select value={depId} onChange={(e) => { setDepId(e.target.value); setFuncaoId(""); setPessoaId(""); }}>
            {departamentosDisponiveis.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.role")}>
          <Select value={funcaoId} onChange={(e) => setFuncaoId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {funcoesDoDept.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
          </Select>
        </Field>
        <Field label={t("fields.person")}>
          <Select value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
            <option value="">{t("common.select")}</option>
            {pessoasDoDept.map((p) => (
              <option key={p.id} value={p.id} disabled={jaEscalados.has(p.id)}>
                {p.nome}{jaEscalados.has(p.id) ? ` ${t("escalas.alreadyScheduled")}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <div style={{ display: "flex", gap: 10 }}>
          <Field label={t("fields.date")}><TextInput type="date" min={hoje} value={dataEsc} onChange={(e) => setDataEsc(e.target.value)} /></Field>
          <Field label={t("fields.period")}>
            <Select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
              {PERIODOS.map((p) => <option key={p} value={p}>{trOption("periodos", p)}</option>)}
            </Select>
          </Field>
        </div>

        {dataNoPassado && (
          <div style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem" }}>
            {t("escalas.pastDateError")}
          </div>
        )}

        {conflitos.length > 0 && (
          <div style={{ background: "#F4E3C1", borderRadius: 10, padding: 12, display: "flex", gap: 8 }}>
            <AlertTriangle size={18} color="#7A4E12" style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ fontSize: "0.82rem", color: "#7A4E12" }}>
              {conflitos.map((c, i) => <div key={i}>{c}</div>)}
              <div style={{ marginTop: 4, fontWeight: 600 }}>{t("escalas.canProceed")}</div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={!podeGuardar} onClick={() => onSave({ departamentoId: depId, funcaoId, pessoaId, data: dataEsc, periodo })}>
            <Check size={16} /> {t("escalas.saveSchedule")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
