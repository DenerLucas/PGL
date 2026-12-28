import React, { useState } from "react";
import { Plus, Trash2, Music, ExternalLink } from "lucide-react";
import { Card, Button, Pill, Modal } from "../ui";
import { COLORS, fmtDate, dayMonth, hojeLisboa } from "../../lib/constants";
import { useLanguage } from "../../lib/i18n";
import { Avatar, BlocoData, linkExterno } from "./comum";
import { AdicionarMusicaModal } from "./MusicasModais";
import { AdicionarParticipanteModal } from "./EscalaModais";

const botaoRemover = {
  background: "none", border: "none", color: COLORS.danger, cursor: "pointer", flexShrink: 0,
  width: 44, height: 44, margin: "-6px -8px -6px 0", display: "flex", alignItems: "center", justifyContent: "center",
};

export function SessaoDetalheModal({
  sessao, dep, funcoes, pessoas, escalas, canManage, onClose, onRemove, onAdd,
  musicas, musicasDoEvento, onAddMusica, onCreateMusica, onRemoveMusica,
}) {
  const { t, trOption } = useLanguage();
  const [addOpen, setAddOpen] = useState(false);
  const [addMusicaOpen, setAddMusicaOpen] = useState(false);
  const { day, month, diaSemana } = dayMonth(sessao.data);
  const jaPassou = sessao.data < hojeLisboa();
  const isLouvor = dep?.nome === "Louvor";
  const [aRemover, setARemover] = useState(false);
  const [erro, setErro] = useState("");

  // Pede confirmação, evita toques repetidos e mostra o erro se falhar.
  async function remover(mensagem, acao) {
    if (aRemover || !window.confirm(mensagem)) return;
    setErro("");
    setARemover(true);
    try {
      await acao();
    } catch (e) {
      console.error("Erro ao remover", e);
      setErro(t("escalas.removeError"));
    } finally {
      setARemover(false);
    }
  }

  const musicasDesteEvento = (musicasDoEvento || [])
    .filter(m => m.evento_id === sessao.eventoId)
    .sort((a, b) => a.ordem - b.ordem)
    .map(m => ({ ...m, _musica: (musicas || []).find(x => x.id === m.musica_id) }));

  const musicasDoRepertorio = (musicas || []).filter(m => m.departamento_id === sessao.departamentoId);

  return (
    <Modal title={t("escalas.details")} onClose={onClose} wide>
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 18 }}>
        <BlocoData day={day} month={trOption("mesesAbrev", month)} size={60} />
        <div>
          <h3 style={{ margin: 0, fontFamily: "'Lora', serif", color: COLORS.info, fontSize: "1.15rem" }}>{dep?.nome}</h3>
          <div style={{ fontSize: "0.82rem", color: COLORS.textSoft }}>{trOption("diasSemana", diaSemana)} · {fmtDate(sessao.data)} <Pill tone="comunidade">{trOption("periodos", sessao.periodo)}</Pill></div>
        </div>
      </div>

      {erro && (
        <div role="alert" style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem", marginBottom: 14 }}>{erro}</div>
      )}

      {isLouvor && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: "0.82rem", color: COLORS.textSoft, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <Music size={14} /> {t("escalas.songsTitle")}
            </span>
            {canManage && (
              <Button variant="secondary" onClick={() => setAddMusicaOpen(true)} disabled={jaPassou} style={{ padding: "5px 12px", fontSize: "0.8rem", minHeight: 44 }}>
                <Plus size={13} /> {t("escalas.addSong")}
              </Button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {musicasDesteEvento.map((m, i) => {
              const nome = m._musica?.nome || "?";
              const artista = m._musica?.artista;
              const tom = m.tom || m._musica?.tom_original;
              const linkCifra = linkExterno(m.link_cifra || m._musica?.link_cifra);
              const linkVideo = linkExterno(m._musica?.link_video);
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
                    <button disabled={aRemover} aria-label={t("escalas.removeSongConfirm", { name: nome })} onClick={() => remover(t("escalas.removeSongConfirm", { name: nome }), () => onRemoveMusica(m))} style={botaoRemover}>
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
          <Button variant="secondary" onClick={() => setAddOpen(true)} disabled={jaPassou} style={{ padding: "5px 12px", fontSize: "0.8rem", minHeight: 44 }}>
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
                <button disabled={aRemover} aria-label={t("escalas.removePersonConfirm", { name: pessoa?.nome || "?" })} onClick={() => remover(t("escalas.removePersonConfirm", { name: pessoa?.nome || "?" }), () => onRemove(e))} style={botaoRemover}>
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
