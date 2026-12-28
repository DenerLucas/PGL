import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Network, Building2, Church, ChevronDown, ArrowUp, LayoutGrid } from "lucide-react";
import { COLORS, dayMonth, hojeLisboa, horaLisboa, verDiscipulado } from "../lib/constants";
import { agruparPresencas, nomesFuncoes } from "../lib/escalas";
import { construirArvores } from "../lib/discipulado";
import { groupSessions, compararSessoes } from "../components/escalas/comum";
import { useChurchData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../lib/i18n";

// Entrada simples, para quem tem "modo_simples" ligado em Utilizadores.
// Só mostra informação: letra mínima de 18px, botões grandes, sem tabelas.

const CSS = `
  body { margin: 0; background: ${COLORS.missao}; }
  .si { min-height: 100vh; background: ${COLORS.missao}; color: ${COLORS.text}; font: 400 19px/1.45 'Inter', system-ui, sans-serif; }
  .si *, .si *::before, .si *::after { box-sizing: border-box; }
  .si h1, .si h2 { font-family: 'Lora', serif; color: ${COLORS.info}; margin: 0; line-height: 1.2; text-wrap: balance; overflow-wrap: break-word; }
  .si h1 { font-size: 32px; } .si h2 { font-size: 26px; }
  .si p { margin: 0; } .si ul { list-style: none; margin: 0; padding: 0; }
  .si button { font: inherit; color: inherit; cursor: pointer; text-align: left; border: 0; background: none; }
  .si button:focus-visible, .si section:focus-visible { outline: 4px solid ${COLORS.comunidade}; outline-offset: 3px; }
  .si section:focus { outline: none; } .si strong { font-weight: 650; }
  .si-topo { display: flex; align-items: center; gap: 12px; font-family: 'Lora', serif; font-weight: 600; padding: 16px 20px 0; max-width: 1120px; margin: auto; }
  .si-topo img { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; }
  .si main { padding: 18px 20px 40px; display: grid; gap: 22px; max-width: 1120px; margin: auto; grid-template-columns: minmax(0, 1fr); }
  .si-cartao { background: #fff; border-radius: 16px; padding: 22px 20px; scroll-margin-top: 12px; }
  .si-destaque { background: ${COLORS.info}; color: #fff; border-radius: 16px; padding: 22px 20px; }
  .si .si-destaque h2 { color: #fff; font-size: 32px; margin: 4px 0; }
  .si-atalhos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .si .si-atalhos button { background: #256760; color: #fff; border-radius: 14px; min-height: 104px; padding: 14px 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-weight: 650; font-size: 18px; line-height: 1.25; text-align: center; }
  .si-nota { color: #43504B; margin-top: 4px !important; }
  .si-lista { margin-top: 14px !important; }
  .si-lista li { padding: 14px 0; border-top: 1px solid #D3CCB4; overflow-wrap: break-word; }
  .si-lista strong, .si-lista span { display: block; } .si-lista strong { font-size: 20px; color: ${COLORS.info}; }
  .si-dep { border-top: 1px solid #D3CCB4; }
  .si .si-dep button { display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%; min-height: 76px; padding: 12px 0; }
  .si-dep button strong, .si-dep button span span { display: block; } .si-dep strong { font-size: 20px; color: ${COLORS.info}; }
  .si-dep button svg { flex-shrink: 0; }
  .si-dep ul { padding: 0 0 16px 18px !important; } .si-dep li { padding: 6px 0; }
  .si-arvore { margin-top: 16px !important; } .si-arvore + .si-arvore { margin-top: 26px !important; }
  .si-arvore ul { margin-left: 14px; border-left: 3px solid ${COLORS.valores}; }
  .si-arvore ul > li { position: relative; padding: 12px 0 0 18px; }
  .si-arvore ul > li::before { content: ""; position: absolute; left: -3px; top: 0; width: 18px; height: 42px; border-bottom: 3px solid ${COLORS.valores}; }
  .si-arvore ul > li:last-child::after { content: ""; position: absolute; left: -3px; top: 42px; bottom: 0; width: 3px; background: #fff; }
  .si-no { background: ${COLORS.missao}; border-radius: 10px; padding: 10px 14px; min-height: 60px; display: flex; flex-direction: column; justify-content: center; position: relative; overflow-wrap: break-word; }
  .si-no span { font-size: 18px; color: #43504B; } .si-no.eu, .si-no.eu span { background: ${COLORS.info}; color: #fff; }
  .si .si-cima { display: flex; align-items: center; gap: 10px; min-height: 52px; margin-top: 12px; font-weight: 650; color: ${COLORS.info}; }
  .si .si-completa { display: flex; gap: 12px; align-items: center; justify-content: center; width: 100%; min-height: 64px; padding: 10px 16px; border: 2px solid ${COLORS.info}; border-radius: 14px; color: ${COLORS.info}; font-weight: 650; font-size: 20px; }
  .si-erro { background: #F3DAD2; color: #7A2F1F; border-radius: 14px; padding: 16px 18px; }
  @media (min-width: 900px) {
    .si main { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; padding-top: 26px; }
    .si h1 { font-size: 40px; } .si h1, .si-completa, .si-erro { grid-column: 1 / -1; }
    .si-destaque { align-self: stretch; display: flex; flex-direction: column; justify-content: center; }
    .si-disc { grid-row: span 3; } .si .si-cima { display: none; }
  }
`;

const LOCALES = { pt: "pt-PT", en: "en-GB", fr: "fr-FR", es: "es-ES" };
const FIM_DO_PERIODO = { "Manhã": 14, "Tarde": 20, "Noite": 24 };

// Hoje conta até o período acabar: ao domingo à tarde, o culto da manhã já não é o próximo.
function aindaVem(e, hoje, hora) {
  return e.data > hoje || (e.data === hoje && hora < (FIM_DO_PERIODO[e.periodo] ?? 24));
}

export default function InicioSimples() {
  const { profile } = useAuth();
  const { t, trOption, lang } = useLanguage();
  const { departamentos, funcoes, pessoas, escalas, discipulados, loading, error } = useChurchData();
  const navigate = useNavigate();
  const raiz = useRef(null);
  const hoje = hojeLisboa();
  const hora = horaLisboa();
  const euId = profile.pessoaId;

  const nome = (id) => pessoas.find((p) => p.id === id)?.nome || "?";
  const nomeDep = (id) => departamentos.find((d) => d.id === id)?.nome || "?";

  const futuras = escalas.filter((e) => aindaVem(e, hoje, hora));
  const ordenar = compararSessoes(departamentos);
  const minhas = euId ? agruparPresencas(futuras.filter((e) => e.pessoaId === euId)).sort(ordenar) : [];
  const sessoes = groupSessions(futuras).sort(ordenar);
  const culto = sessoes.filter((s) => s.data === sessoes[0].data && s.periodo === sessoes[0].periodo);
  const ePregacao = (e) => nomeDep(e.departamentoId) === "Pregação";
  const proximas = minhas
    .filter((e) => e.data === minhas[0].data && e.periodo === minhas[0].periodo)
    .sort((a, b) => ePregacao(b) - ePregacao(a));
  const arvores = useMemo(() => construirArvores(pessoas, discipulados, euId), [pessoas, discipulados, euId]);
  const mostraDiscipulado = verDiscipulado(profile);

  function dataPorExtenso(data, periodo) {
    const { day, month, diaSemana } = dayMonth(data);
    const dia = LOCALES[lang]
      ? new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", day: "numeric", month: "long" }).format(new Date(data + "T12:00:00"))
      : `${trOption("diasSemana", diaSemana)}, ${day} ${trOption("mesesAbrev", month)}`;
    return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} · ${trOption("periodos", periodo)}`;
  }

  function tarefa(e) {
    if (ePregacao(e)) return t("simples.preach");
    return t("simples.serve", { dept: nomeDep(e.departamentoId), roles: nomesFuncoes(e, funcoes) || "—" });
  }

  function saudacao() {
    const texto = t(hora < 5 || hora >= 20 ? "simples.goodEvening" : hora < 13 ? "simples.goodMorning" : "simples.goodAfternoon");
    // O nome da conta pode já trazer o título ("Pst. Albino Ferreira").
    const primeiro = profile.nome.replace(/^(pastor|pst|pr)\.?\s+/i, "").trim().split(/\s+/)[0];
    return `${texto}, ${profile.papel === "pastor" ? `${t("common.rolePastor")} ` : ""}${primeiro}`;
  }

  function ir(id) {
    const alvo = raiz.current?.querySelector(`#si-${id}`);
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    alvo?.focus({ preventScroll: true });
    alvo?.scrollIntoView({ behavior: calmo ? "auto" : "smooth" });
  }

  const cima = (
    <button type="button" className="si-cima" onClick={() => ir("inicio")}><ArrowUp size={22} aria-hidden /> {t("simples.backToTop")}</button>
  );
  const atalhos = [
    ["culto", Church, t("simples.nextService")],
    mostraDiscipulado && ["disc", Network, t("discipulado.title")],
    ["deps", Building2, t("departamentos.title")],
    ["meus", CalendarDays, t("simples.mySchedule")],
  ].filter(Boolean);

  if (loading) return <div className="si"><style>{CSS}</style><main><p role="status">{t("simples.loading")}</p></main></div>;

  return (
    <div className="si" ref={raiz}>
      <style>{CSS}</style>
      <header className="si-topo"><img src="/logo-ccea.png" alt="" /><span>CCEA Famalicão</span></header>
      <main>
        <h1 id="si-inicio" tabIndex={-1} style={{ outline: "none", scrollMarginTop: 80 }}>{saudacao()}</h1>
        {error && <div className="si-erro" role="alert">{t("simples.loadError")}</div>}

        <div className="si-destaque">
          {proximas.length > 0 ? (
            <>
              <p>{t("simples.nextDuty")}</p>
              {proximas.map((e) => <h2 key={e.chave}>{tarefa(e)}</h2>)}
              <p>{dataPorExtenso(proximas[0].data, proximas[0].periodo)}</p>
            </>
          ) : (
            <><h2>{t("simples.nothing")}</h2><p>{t(euId ? "simples.nothingHint" : "simples.notLinked")}</p></>
          )}
        </div>

        <nav className="si-atalhos" aria-label={t("app.menu")}>
          {atalhos.map(([id, Icone, texto]) => (
            <button key={id} type="button" onClick={() => ir(id)}><Icone size={32} aria-hidden />{texto}</button>
          ))}
        </nav>

        {mostraDiscipulado && (
          <section id="si-disc" tabIndex={-1} className="si-cartao si-disc">
            <h2>{t("simples.whoDisciples")}</h2>
            {arvores.length === 0 && <p className="si-nota">{t("discipulado.noData")}</p>}
            {arvores.map((no) => <ul key={no.id} className="si-arvore"><Ramo no={no} euId={euId} t={t} /></ul>)}
            {cima}
          </section>
        )}

        <section id="si-culto" tabIndex={-1} className="si-cartao">
          <h2>{t("simples.nextService")}</h2>
          <p className="si-nota">{culto.length > 0 ? dataPorExtenso(culto[0].data, culto[0].periodo) : t("simples.noService")}</p>
          <ul className="si-lista">
            {culto.map((s) => (
              <li key={s.key}>
                <strong>{nomeDep(s.departamentoId)}</strong>
                <span>{agruparPresencas(s.itens).map((e) => nome(e.pessoaId) + (e.pessoaId === euId ? ` (${t("simples.you")})` : "")).join(", ")}</span>
              </li>
            ))}
          </ul>
          {cima}
        </section>

        <section id="si-deps" tabIndex={-1} className="si-cartao">
          <h2>{t("departamentos.title")}</h2>
          <p className="si-nota" style={{ marginBottom: 14 }}>{t("simples.tapDept")}</p>
          <Departamentos departamentos={departamentos} pessoas={pessoas} t={t} />
          {cima}
        </section>

        <section id="si-meus" tabIndex={-1} className="si-cartao">
          <h2>{t("simples.mySchedule")}</h2>
          {minhas.length === 0 && <p className="si-nota">{t(euId ? "simples.nothing" : "simples.notLinked")}</p>}
          <ul className="si-lista">
            {minhas.map((e) => <li key={e.chave}><strong>{tarefa(e)}</strong><span>{dataPorExtenso(e.data, e.periodo)}</span></li>)}
          </ul>
          {cima}
        </section>

        <button type="button" className="si-completa" onClick={() => { navigate("/painel"); window.scrollTo(0, 0); }}>
          <LayoutGrid size={24} aria-hidden style={{ flexShrink: 0 }} /> {t("simples.fullPlatform")}
        </button>
      </main>
    </div>
  );
}

function Ramo({ no, euId, t }) {
  const n = no.children.length;
  return (
    <li>
      <div className={`si-no${no.id === euId ? " eu" : ""}`}>
        <strong>{no.pessoa?.nome || "?"}{no.id === euId ? ` (${t("simples.you")})` : ""}</strong>
        {n > 0 && <span>{n === 1 ? t("simples.disciplesOne") : t("simples.disciplesMany", { n })}</span>}
      </div>
      {n > 0 && <ul>{no.children.map((c) => <Ramo key={c.id} no={c} euId={euId} t={t} />)}</ul>}
    </li>
  );
}

function Departamentos({ departamentos, pessoas, t }) {
  const [aberto, setAberto] = useState(null);
  const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt");
  return [...departamentos].sort(porNome).map((dep) => {
    const ids = dep.lideres_ids || [];
    const lideres = ids.map((id) => pessoas.find((p) => p.id === id)?.nome).filter(Boolean);
    // Departamentos ainda com os líderes escritos à mão.
    const nomes = lideres.length > 0 ? lideres : dep.lideres || [];
    const membros = pessoas.filter((p) => !ids.includes(p.id) && p.atribuicoes.some((a) => a.departamentoId === dep.id)).sort(porNome);
    const ativo = aberto === dep.id;
    return (
      <div key={dep.id} className="si-dep">
        <button type="button" aria-expanded={ativo} onClick={() => setAberto(ativo ? null : dep.id)}>
          <span>
            <strong>{dep.nome}</strong>
            <span>{nomes.length > 0 ? t("simples.leader", { names: nomes.join(", ") }) : t("simples.noLeader")}</span>
          </span>
          <ChevronDown size={28} aria-hidden style={{ transform: ativo ? "rotate(180deg)" : "none" }} />
        </button>
        {ativo && (
          <ul>
            {membros.map((p) => <li key={p.id}>{p.nome}</li>)}
            {membros.length === 0 && <li>{t("simples.noOthers")}</li>}
          </ul>
        )}
      </div>
    );
  });
}
