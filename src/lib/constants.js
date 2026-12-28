export const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const PERIODOS = ["Manhã", "Tarde", "Noite"];
export const CATEGORIAS_GASTO = ["Manutenção", "Evento", "Material", "Outro"];

export const COLORS = {
  info: "#173F3E",
  infoDark: "#0E2B2A",
  comunidade: "#2F7A73",
  valores: "#93AD87",
  valoresDark: "#6F8E64",
  missao: "#F3EFE3",
  missaoDark: "#E7E0CC",
  card: "#FFFFFF",
  text: "#1D2926",
  textSoft: "#54615C",
  border: "#E1DCC9",
  danger: "#B4543C",
};

// Data de hoje (AAAA-MM-DD) em Portugal continental, seja qual for o fuso do
// aparelho. Evita que, no verão, entre a meia-noite e a 1h ainda conte como ontem.
export function hojeLisboa(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Lisbon", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(agora);
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

export function horaLisboa(agora = new Date()) {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", hourCycle: "h23" }).format(agora));
}

// O pastor vê o mesmo que o administrador, mas só o administrador altera.
export const veTudo = (profile) => profile.papel === "admin" || profile.papel === "pastor";
export const verDiscipulado = (profile) => veTudo(profile) || profile.papel === "lider";

const PAPEIS = { admin: ["common.roleAdmin", "Administrador"], lider: ["common.roleLider", "Líder"], pastor: ["common.rolePastor", "Pastor"] };
export function nomePapel(papel, t) {
  const [chave, pt] = PAPEIS[papel] || ["common.roleMembro", "Membro"];
  return t ? t(chave) : pt;
}

export function weekdayNameFromDateStr(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  return DIAS_SEMANA[d.getDay()];
}

export function fmtDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function fmtDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-PT") + " " + d.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

export function fmtMoney(v) {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(Number(v) || 0);
}

export const MESES_ABREV = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export function dayMonth(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return { day: d.getDate(), month: MESES_ABREV[d.getMonth()], diaSemana: DIAS_SEMANA[d.getDay()] };
}

export function initials(nome) {
  if (!nome) return "?";
  const partes = nome.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

const AVATAR_TONES = ["#173F3E", "#2F7A73", "#93AD87", "#B4543C", "#7A4E12", "#54615C"];
export function avatarTone(id) {
  let hash = 0;
  for (let i = 0; i < (id || "").length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}
export function userLabel(profile, departamentos, t) {
  if (!profile) return "";
  const papelLabel = nomePapel(profile.papel, t);
  const dep = departamentos.find((d) => d.id === profile.departamentoId)?.nome;
  return dep ? `${profile.nome} (${papelLabel} — ${dep})` : `${profile.nome} (${papelLabel})`;
}
