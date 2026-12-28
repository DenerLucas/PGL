import React, { useState, useEffect, useCallback } from "react";
import { UserCog, Plus, Trash2, Check, RefreshCw, Copy } from "lucide-react";
import { Card, SectionTitle, Button, Pill, Modal, Field, TextInput, Select, TableScroll } from "../components/ui";
import { COLORS, userLabel } from "../lib/constants";
import { supabase } from "../lib/supabaseClient";
import { criarUtilizador, gerarPasswordAleatoria, removerUtilizador } from "../lib/adminApi";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

export default function Utilizadores() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { departamentos, pessoas, addLog, refetchContas } = useChurchData();
  const [perfis, setPerfis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState(null);
  const currentUserName = userLabel(profile, departamentos, t);

  const carregar = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("perfis").select("*").order("created_at", { ascending: true });
    if (!error) setPerfis(data || []);
    setLoading(false);
    refetchContas(); // atualiza a etiqueta "Externo" no resto da app
  }, [refetchContas]);

  useEffect(() => { carregar(); }, [carregar]);

  async function removerPerfil(p) {
    if (!confirm(`Remover por completo o acesso de "${p.nome}" à plataforma? Isto apaga a conta de login — o email fica livre para ser usado de novo, se for preciso.`)) return;
    try {
      await removerUtilizador(p.id);
      addLog(currentUserName, `Removeu o acesso de "${p.nome}".`);
      carregar();
    } catch (e) {
      alert("Erro: " + e.message);
    }
  }

  return (
    <div>
      <SectionTitle
        icon={UserCog}
        title={t("utilizadores.title")}
        subtitle={t("utilizadores.subtitle")}
        action={<Button onClick={() => setModalOpen(true)}><Plus size={16} /> {t("utilizadores.newUser")}</Button>}
      />

      <Card>
        <TableScroll><table>
          <thead><tr><th>{t("utilizadores.colName")}</th><th>{t("utilizadores.colRole")}</th><th>{t("utilizadores.colDept")}</th><th>{t("utilizadores.colPerson")}</th><th></th></tr></thead>
          <tbody>
            {perfis.map((p) => {
              const dep = departamentos.find(d => d.id === p.departamento_id);
              const pessoaLigada = pessoas.find(ps => ps.id === p.pessoa_id);
              const tone = p.papel === "admin" ? "info" : p.papel === "lider" ? "comunidade" : "valores";
              const papelLabel = p.papel === "admin" ? t("common.roleAdmin") : p.papel === "lider" ? t("common.roleLider") : t("common.roleMembro");
              return (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.nome}</td>
                  <td><Pill tone={tone}>{papelLabel}</Pill></td>
                  <td>{dep?.nome || "—"}</td>
                  <td>{pessoaLigada?.nome || "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Button variant="secondary" onClick={() => setEditando(p)} style={{ padding: "6px 10px" }}>{t("common.edit")}</Button>
                      {p.id !== profile.id && (
                        <button onClick={() => removerPerfil(p)} style={{ background: "none", border: "none", color: COLORS.danger, cursor: "pointer" }}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!loading && perfis.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: "center", color: COLORS.textSoft, padding: 20 }}>{t("utilizadores.noUsers")}</td></tr>
            )}
          </tbody>
        </table></TableScroll>
      </Card>

      {modalOpen && (
        <NovoUtilizadorModal
          departamentos={departamentos}
          pessoas={pessoas}
          perfis={perfis}
          onClose={() => setModalOpen(false)}
          onCreated={(nome) => { addLog(currentUserName, `Criou o acesso de "${nome}".`); carregar(); }}
        />
      )}

      {editando && (
        <EditarUtilizadorModal
          perfil={editando}
          departamentos={departamentos}
          pessoas={pessoas}
          perfis={perfis}
          onClose={() => setEditando(null)}
          onSaved={(nome) => { addLog(currentUserName, `Editou o acesso de "${nome}".`); setEditando(null); carregar(); }}
        />
      )}
    </div>
  );
}

// Liga a conta ao registo já existente em Pessoas, sem perder o histórico de escalas.
function EscolherPessoa({ pessoas, perfis, perfilId, value, onChange }) {
  const ordenadas = [...pessoas].sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
  return (
    <Field label="Pessoa ligada a esta conta (para ver a própria escala e deixar de aparecer como Externo)">
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Não ligar a ninguém em "Pessoas"</option>
        {ordenadas.map((p) => {
          const outra = perfis.find((f) => f.pessoa_id === p.id && f.id !== perfilId);
          return <option key={p.id} value={p.id} disabled={!!outra}>{p.nome}{outra ? ` (já ligada à conta de ${outra.nome})` : ""}</option>;
        })}
      </Select>
    </Field>
  );
}

function EditarUtilizadorModal({ perfil, perfis, departamentos, pessoas, onClose, onSaved }) {
  const [nome, setNome] = useState(perfil.nome);
  const [papel, setPapel] = useState(perfil.papel);
  const [departamentoId, setDepartamentoId] = useState(perfil.departamento_id || departamentos[0]?.id || "");
  const [pessoaId, setPessoaId] = useState(perfil.pessoa_id || "");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  const podeGuardar = nome.trim() && papel && (papel === "admin" || departamentoId);

  async function handleSubmit() {
    setErro("");
    setLoading(true);
    const { error } = await supabase.from("perfis").update({
      nome: nome.trim(),
      papel,
      departamento_id: papel === "admin" ? null : departamentoId,
      pessoa_id: pessoaId || null,
    }).eq("id", perfil.id);
    setLoading(false);
    if (error) { setErro(error.message); return; }
    onSaved(nome.trim());
  }

  return (
    <Modal title="Editar utilizador" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="Nome da pessoa">
          <TextInput value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" />
        </Field>
        <Field label="Papel">
          <Select value={papel} onChange={(e) => setPapel(e.target.value)}>
            <option value="admin">Administrador</option>
            <option value="lider">Líder de departamento</option>
            <option value="membro">Voluntário / Membro</option>
          </Select>
        </Field>
        {papel !== "admin" && (
          <>
            <Field label="Departamento">
              <Select value={departamentoId} onChange={(e) => setDepartamentoId(e.target.value)}>
                {departamentos.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
              </Select>
            </Field>
          </>
        )}
        <EscolherPessoa pessoas={pessoas} perfis={perfis} perfilId={perfil.id} value={pessoaId} onChange={setPessoaId} />

        {erro && (
          <div style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem" }}>{erro}</div>
        )}

        <p style={{ fontSize: "0.76rem", color: COLORS.textSoft, margin: 0 }}>
          O email de login não pode ser mudado aqui — para isso, é preciso remover e criar de novo.
        </p>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button disabled={!podeGuardar || loading} onClick={handleSubmit}>
            <Check size={16} /> {loading ? "A guardar..." : "Guardar"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function NovoUtilizadorModal({ perfis, departamentos, pessoas, onClose, onCreated }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(gerarPasswordAleatoria());
  const [nome, setNome] = useState("");
  const [papel, setPapel] = useState("membro");
  const [departamentoId, setDepartamentoId] = useState(departamentos[0]?.id || "");
  const [pessoaId, setPessoaId] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(null); // { email, password }

  const podeGuardar = email.trim() && password.length >= 6 && nome.trim() && papel && (papel === "admin" || departamentoId);

  async function handleSubmit() {
    setErro("");
    setLoading(true);
    try {
      const criado = await criarUtilizador({ email: email.trim(), password, nome: nome.trim(), papel, departamentoId, pessoaId: pessoaId || null });
      // A função que cria contas não liga administradores a uma pessoa; liga-se aqui.
      if (papel === "admin" && pessoaId && criado.id) {
        const { error } = await supabase.from("perfis").update({ pessoa_id: pessoaId }).eq("id", criado.id);
        if (error) console.error("Conta criada, mas falhou a ligação à pessoa", error);
      }
      setSucesso({ email: email.trim(), password });
      onCreated(nome.trim());
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }

  function copiarCredenciais() {
    const texto = `Acesso à plataforma CCEA Famalicão\nEmail: ${sucesso.email}\nPassword: ${sucesso.password}`;
    navigator.clipboard?.writeText(texto);
  }

  if (sucesso) {
    return (
      <Modal title="Utilizador criado" onClose={onClose}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <p style={{ margin: 0, color: COLORS.text, fontSize: "0.88rem" }}>
            Conta criada com sucesso. Partilha estas credenciais com a pessoa (ela pode mudar a password depois de entrar):
          </p>
          <Card style={{ background: COLORS.missaoDark, border: "none" }}>
            <div style={{ fontSize: "0.85rem", marginBottom: 6 }}><strong>Email:</strong> {sucesso.email}</div>
            <div style={{ fontSize: "0.85rem" }}><strong>Password:</strong> {sucesso.password}</div>
          </Card>
          <Button variant="secondary" onClick={copiarCredenciais}><Copy size={14} /> Copiar credenciais</Button>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button onClick={onClose}>Fechar</Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Criar utilizador" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="Nome da pessoa">
          <TextInput value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" />
        </Field>
        <Field label="Email de login (real, para poder recuperar password)">
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pessoa@exemplo.com" />
        </Field>
        <Field label="Password inicial (a pessoa pode mudar depois)">
          <div style={{ display: "flex", gap: 8 }}>
            <TextInput value={password} onChange={(e) => setPassword(e.target.value)} style={{ flex: 1 }} />
            <Button variant="secondary" onClick={() => setPassword(gerarPasswordAleatoria())} style={{ padding: "9px 11px" }}>
              <RefreshCw size={15} />
            </Button>
          </div>
        </Field>
        <Field label="Papel">
          <Select value={papel} onChange={(e) => setPapel(e.target.value)}>
            <option value="admin">Administrador</option>
            <option value="lider">Líder de departamento</option>
            <option value="membro">Voluntário / Membro</option>
          </Select>
        </Field>
        {papel !== "admin" && (
          <>
            <Field label="Departamento">
              <Select value={departamentoId} onChange={(e) => setDepartamentoId(e.target.value)}>
                {departamentos.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
              </Select>
            </Field>
          </>
        )}
        <EscolherPessoa pessoas={pessoas} perfis={perfis} perfilId={null} value={pessoaId} onChange={setPessoaId} />

        {erro && (
          <div style={{ background: "#F3DAD2", color: "#8A3A28", borderRadius: 8, padding: "8px 12px", fontSize: "0.82rem" }}>{erro}</div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button disabled={!podeGuardar || loading} onClick={handleSubmit}>
            <Check size={16} /> {loading ? "A criar..." : "Criar utilizador"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
