import React, { useState } from "react";
import { Plus, Check, Trash2, ExternalLink, Pencil } from "lucide-react";
import { Card, Button, Pill, Modal, Field, TextInput, Select } from "../ui";
import { COLORS } from "../../lib/constants";
import { useLanguage } from "../../lib/i18n";
import { linkExterno } from "./comum";

export function AdicionarMusicaModal({ musicasDoRepertorio, onClose, onAddExisting, onCreateAndAdd }) {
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

export function RepertorioModal({ departamentoId, musicas, onClose, onSave, onRemove }) {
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
                {m.link_cifra && <a href={linkExterno(m.link_cifra)} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}><Pill tone="comunidade"><ExternalLink size={11} /> {t("escalas.cifraLink")}</Pill></a>}
                {m.link_video && <a href={linkExterno(m.link_video)} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}><Pill tone="info"><ExternalLink size={11} /> {t("escalas.videoLink")}</Pill></a>}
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
