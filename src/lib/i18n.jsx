import React, { createContext, useContext, useState, useEffect } from "react";

export const LANGUAGES = [
  { code: "pt", label: "Português" },
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "cv", label: "Kriolu" },
];

const STORAGE_KEY = "ccea-lang-v1";

const dict = {
  common: {
    pt: { save: "Guardar", saving: "A guardar...", cancel: "Cancelar", close: "Fechar", edit: "Editar", remove: "Remover", add: "Adicionar", confirm: "Confirmar", back: "Voltar", all: "Todos", department: "Departamento", role: "Papel", name: "Nome", email: "Email", password: "Password", roleAdmin: "Administrador", roleLider: "Líder", roleMembro: "Membro", rolePastor: "Pastor", select: "Selecionar..." },
    en: { save: "Save", saving: "Saving...", cancel: "Cancel", close: "Close", edit: "Edit", remove: "Remove", add: "Add", confirm: "Confirm", back: "Back", all: "All", department: "Department", role: "Role", name: "Name", email: "Email", password: "Password", roleAdmin: "Administrator", roleLider: "Leader", roleMembro: "Member", rolePastor: "Pastor", select: "Select..." },
    fr: { save: "Enregistrer", saving: "Enregistrement...", cancel: "Annuler", close: "Fermer", edit: "Modifier", remove: "Retirer", add: "Ajouter", confirm: "Confirmer", back: "Retour", all: "Tous", department: "Département", role: "Rôle", name: "Nom", email: "Email", password: "Mot de passe", roleAdmin: "Administrateur", roleLider: "Responsable", roleMembro: "Membre", rolePastor: "Pasteur", select: "Sélectionner..." },
    es: { save: "Guardar", saving: "Guardando...", cancel: "Cancelar", close: "Cerrar", edit: "Editar", remove: "Quitar", add: "Añadir", confirm: "Confirmar", back: "Volver", all: "Todos", department: "Departamento", role: "Rol", name: "Nombre", email: "Correo electrónico", password: "Contraseña", roleAdmin: "Administrador", roleLider: "Líder", roleMembro: "Miembro", rolePastor: "Pastor", select: "Seleccionar..." },
    cv: { save: "Guarda", saving: "Ta guarda...", cancel: "Kansela", close: "Fecha", edit: "Edita", remove: "Tira", add: "Adisiona", confirm: "Konfirma", back: "Volta", all: "Tudu", department: "Dipartamentu", role: "Papel", name: "Nomi", email: "Email", password: "Palavra-passi", roleAdmin: "Administradô", roleLider: "Líder", roleMembro: "Menbru", rolePastor: "Pastor", select: "Skolhe..." },
  },
  nav: {
    pt: { dashboard: "Painel", people: "Pessoas", departments: "Departamentos", roles: "Funções", schedules: "Escalas", discipleship: "Discipulado", inventory: "Inventário", expenses: "Gastos", reports: "Relatórios", auditLog: "Log de auditoria", users: "Utilizadores", tagline: "DEPARTAMENTOS" },
    en: { dashboard: "Dashboard", people: "People", departments: "Departments", roles: "Roles", schedules: "Schedules", discipleship: "Discipleship", inventory: "Inventory", expenses: "Expenses", reports: "Reports", auditLog: "Audit Log", users: "Users", tagline: "DEPARTMENTS" },
    fr: { dashboard: "Tableau de bord", people: "Personnes", departments: "Départements", roles: "Fonctions", schedules: "Plannings", discipleship: "Discipulat", inventory: "Inventaire", expenses: "Dépenses", reports: "Rapports", auditLog: "Journal d'audit", users: "Utilisateurs", tagline: "DÉPARTEMENTS" },
    es: { dashboard: "Panel", people: "Personas", departments: "Departamentos", roles: "Funciones", schedules: "Horarios", discipleship: "Discipulado", inventory: "Inventario", expenses: "Gastos", reports: "Informes", auditLog: "Registro de auditoría", users: "Usuarios", tagline: "DEPARTAMENTOS" },
    cv: { dashboard: "Painel", people: "Pesoas", departments: "Dipartamentus", roles: "Funson", schedules: "Skala", discipleship: "Disipuladu", inventory: "Inventáriu", expenses: "Gastu", reports: "Relatóriu", auditLog: "Registu di auditoria", users: "Utilizadô", tagline: "DIPARTAMENTUS" },
  },
  login: {
    pt: { title: "Plataforma de Departamentos", subtitle: "CCEA Famalicão", email: "Email", emailPlaceholder: "o-teu-email@exemplo.com", password: "Password", enter: "Entrar", entering: "A entrar...", noAccount: "Não tens conta? Pede ao Administrador para te criar um acesso.", invalidCredentials: "Email ou password incorretos.", language: "Idioma", sharedNote: "Os dados desta plataforma são partilhados entre todos os utilizadores (Supabase)." },
    en: { title: "Department Management Platform", subtitle: "CCEA Famalicão", email: "Email", emailPlaceholder: "your-email@example.com", password: "Password", enter: "Log in", entering: "Logging in...", noAccount: "Don't have an account? Ask the Administrator to create one for you.", invalidCredentials: "Incorrect email or password.", language: "Language", sharedNote: "Data on this platform is shared between all users (Supabase)." },
    fr: { title: "Plateforme de Gestion des Départements", subtitle: "CCEA Famalicão", email: "Email", emailPlaceholder: "ton-email@exemple.com", password: "Mot de passe", enter: "Se connecter", entering: "Connexion...", noAccount: "Pas de compte ? Demande à l'Administrateur de t'en créer un.", invalidCredentials: "Email ou mot de passe incorrect.", language: "Langue", sharedNote: "Les données de cette plateforme sont partagées entre tous les utilisateurs (Supabase)." },
    es: { title: "Plataforma de Gestión de Departamentos", subtitle: "CCEA Famalicão", email: "Correo electrónico", emailPlaceholder: "tu-email@ejemplo.com", password: "Contraseña", enter: "Entrar", entering: "Entrando...", noAccount: "¿No tienes cuenta? Pide al Administrador que te cree un acceso.", invalidCredentials: "Correo o contraseña incorrectos.", language: "Idioma", sharedNote: "Los datos de esta plataforma son compartidos entre todos los usuarios (Supabase)." },
    cv: { title: "Plataforma di Jestão di Dipartamentus", subtitle: "CCEA Famalicão", email: "Email", emailPlaceholder: "bu-email@izemplu.com", password: "Palavra-passi", enter: "Entra", entering: "Ta entra...", noAccount: "Bu ka tem konta? Pidi Administradô kria un asesu pa bu.", invalidCredentials: "Email ô palavra-passi errado.", language: "Lingua", sharedNote: "Dadus di es plataforma é partilhadu entri tudu utilizadô (Supabase)." },
  },
  sidebar: {
    pt: { changePassword: "Mudar password", signOut: "Sair", newPassword: "Nova password", confirmPassword: "Confirmar nova password", passwordUpdated: "Password atualizada com sucesso.", passwordTooShort: "A password deve ter pelo menos 6 caracteres.", passwordsDontMatch: "As passwords não coincidem.", passwordMin: "Mínimo 6 caracteres" },
    en: { changePassword: "Change password", signOut: "Sign out", newPassword: "New password", confirmPassword: "Confirm new password", passwordUpdated: "Password updated successfully.", passwordTooShort: "Password must be at least 6 characters.", passwordsDontMatch: "Passwords don't match.", passwordMin: "Minimum 6 characters" },
    fr: { changePassword: "Changer le mot de passe", signOut: "Se déconnecter", newPassword: "Nouveau mot de passe", confirmPassword: "Confirmer le nouveau mot de passe", passwordUpdated: "Mot de passe mis à jour avec succès.", passwordTooShort: "Le mot de passe doit contenir au moins 6 caractères.", passwordsDontMatch: "Les mots de passe ne correspondent pas.", passwordMin: "Minimum 6 caractères" },
    es: { changePassword: "Cambiar contraseña", signOut: "Cerrar sesión", newPassword: "Nueva contraseña", confirmPassword: "Confirmar nueva contraseña", passwordUpdated: "Contraseña actualizada con éxito.", passwordTooShort: "La contraseña debe tener al menos 6 caracteres.", passwordsDontMatch: "Las contraseñas no coinciden.", passwordMin: "Mínimo 6 caracteres" },
    cv: { changePassword: "Muda palavra-passi", signOut: "Sai", newPassword: "Palavra-passi nobu", confirmPassword: "Konfirma palavra-passi nobu", passwordUpdated: "Palavra-passi atualizadu ku susesu.", passwordTooShort: "Palavra-passi tem ki tem pilu menus 6 karakter.", passwordsDontMatch: "Palavra-passi ka ta kombina.", passwordMin: "Mínimu 6 karakter" },
  },
  app: {
    pt: { checkingSession: "A verificar sessão...", noProfile: "A tua conta ainda não tem um perfil atribuído nesta plataforma.", noProfileDetail: "Pede ao Administrador para te atribuir um papel e departamento na página \"Utilizadores\".", error: "Erro", loadingProfile: "A carregar perfil...", menu: "Menu" },
    en: { checkingSession: "Checking session...", noProfile: "Your account doesn't have a profile assigned on this platform yet.", noProfileDetail: "Ask the Administrator to assign you a role and department on the \"Users\" page.", error: "Error", loadingProfile: "Loading profile...", menu: "Menu" },
    fr: { checkingSession: "Vérification de la session...", noProfile: "Ton compte n'a pas encore de profil attribué sur cette plateforme.", noProfileDetail: "Demande à l'Administrateur de t'attribuer un rôle et un département dans la page \"Utilisateurs\".", error: "Erreur", loadingProfile: "Chargement du profil...", menu: "Menu" },
    es: { checkingSession: "Verificando sesión...", noProfile: "Tu cuenta aún no tiene un perfil asignado en esta plataforma.", noProfileDetail: "Pide al Administrador que te asigne un rol y departamento en la página \"Usuarios\".", error: "Error", loadingProfile: "Cargando perfil...", menu: "Menú" },
    cv: { checkingSession: "Ta verifika sesãu...", noProfile: "Bu konta inda ka tem un perfil atribuídu na es plataforma.", noProfileDetail: "Pidi Administradô atribuí-u un papel y dipartamentu na página \"Utilizadô\".", error: "Erru", loadingProfile: "Ta karega perfil...", menu: "Menu" },
  },
  dashboard: {
    pt: { title: "Painel geral", subtitle: "Visão rápida da gestão dos departamentos", statPeople: "Pessoas cadastradas", statDepartments: "Departamentos", statSchedules: "Escalas futuras", statExpenses: "Gastos pendentes", upcoming: "Próximas escalas", noUpcoming: "Sem escalas futuras registadas ainda.", viewAllSchedules: "Ver todas as escalas", pendingApprovals: "Aprovações pendentes", noPending: "Nenhum gasto à espera de aprovação.", viewExpenses: "Ver gastos" },
    en: { title: "Overview", subtitle: "A quick look at department management", statPeople: "People registered", statDepartments: "Departments", statSchedules: "Upcoming schedules", statExpenses: "Pending expenses", upcoming: "Upcoming schedules", noUpcoming: "No upcoming schedules yet.", viewAllSchedules: "View all schedules", pendingApprovals: "Pending approvals", noPending: "No expenses waiting for approval.", viewExpenses: "View expenses" },
    fr: { title: "Vue d'ensemble", subtitle: "Aperçu rapide de la gestion des départements", statPeople: "Personnes enregistrées", statDepartments: "Départements", statSchedules: "Plannings à venir", statExpenses: "Dépenses en attente", upcoming: "Prochains plannings", noUpcoming: "Aucun planning à venir pour le moment.", viewAllSchedules: "Voir tous les plannings", pendingApprovals: "Approbations en attente", noPending: "Aucune dépense en attente d'approbation.", viewExpenses: "Voir les dépenses" },
    es: { title: "Panel general", subtitle: "Vista rápida de la gestión de departamentos", statPeople: "Personas registradas", statDepartments: "Departamentos", statSchedules: "Próximos horarios", statExpenses: "Gastos pendientes", upcoming: "Próximos horarios", noUpcoming: "Aún no hay horarios próximos registrados.", viewAllSchedules: "Ver todos los horarios", pendingApprovals: "Aprobaciones pendientes", noPending: "No hay gastos esperando aprobación.", viewExpenses: "Ver gastos" },
    cv: { title: "Painel jeral", subtitle: "Vison rápidu di jestão di dipartamentus", statPeople: "Pesoas kadastradu", statDepartments: "Dipartamentus", statSchedules: "Skala futuru", statExpenses: "Gastu pendenti", upcoming: "Skala ki ta bin", noUpcoming: "Inda ka tem skala futuru rejistradu.", viewAllSchedules: "Odja tudu skala", pendingApprovals: "Aprovason pendenti", noPending: "Nenhun gastu ta spera aprovason.", viewExpenses: "Odja gastu" },
  },
  simples: {
    pt: { goodMorning: "Bom dia", goodAfternoon: "Boa tarde", goodEvening: "Boa noite", nextDuty: "A tua próxima responsabilidade", preach: "Vais pregar", serve: "{dept}: {roles}", nothing: "Não tens nada marcado", nothingHint: "Quando te escalarem, aparece aqui.", notLinked: "A tua conta ainda não está ligada ao teu nome. Pede ao administrador.", nextService: "Próximo culto", noService: "Ainda não há culto marcado.", mySchedule: "A minha escala", whoDisciples: "Quem discipula quem", you: "tu", disciplesOne: "Discipula 1 pessoa", disciplesMany: "Discipula {n} pessoas", tapDept: "Toca num departamento para ver as pessoas.", leader: "Líder: {names}", noLeader: "Sem líder definido", noOthers: "Sem mais pessoas", backToTop: "Voltar ao topo", fullPlatform: "Ver plataforma completa", backHome: "Voltar ao início simples", loading: "A carregar...", loadError: "Parte da informação não carregou. Verifica a internet e abre a página de novo." },
    en: { goodMorning: "Good morning", goodAfternoon: "Good afternoon", goodEvening: "Good evening", nextDuty: "Your next responsibility", preach: "You are preaching", serve: "{dept}: {roles}", nothing: "You have nothing scheduled", nothingHint: "When you are scheduled, it shows here.", notLinked: "Your account isn't linked to your name yet. Ask the administrator.", nextService: "Next service", noService: "No service scheduled yet.", mySchedule: "My schedule", whoDisciples: "Who disciples whom", you: "you", disciplesOne: "Disciples 1 person", disciplesMany: "Disciples {n} people", tapDept: "Tap a department to see its people.", leader: "Leader: {names}", noLeader: "No leader set", noOthers: "No other people", backToTop: "Back to top", fullPlatform: "See the full platform", backHome: "Back to the simple home", loading: "Loading...", loadError: "Some information did not load. Check your internet and open the page again." },
    fr: { goodMorning: "Bonjour", goodAfternoon: "Bonjour", goodEvening: "Bonsoir", nextDuty: "Ta prochaine responsabilité", preach: "Tu vas prêcher", serve: "{dept} : {roles}", nothing: "Tu n'as rien de prévu", nothingHint: "Quand tu seras au planning, ça apparaîtra ici.", notLinked: "Ton compte n'est pas encore lié à ton nom. Demande à l'administrateur.", nextService: "Prochain culte", noService: "Aucun culte prévu pour le moment.", mySchedule: "Mon planning", whoDisciples: "Qui discipule qui", you: "toi", disciplesOne: "Discipule 1 personne", disciplesMany: "Discipule {n} personnes", tapDept: "Touche un département pour voir les personnes.", leader: "Responsable : {names}", noLeader: "Aucun responsable défini", noOthers: "Pas d'autres personnes", backToTop: "Retour en haut", fullPlatform: "Voir la plateforme complète", backHome: "Retour à l'accueil simple", loading: "Chargement...", loadError: "Une partie des informations n'a pas chargé. Vérifie ta connexion et rouvre la page." },
    es: { goodMorning: "Buenos días", goodAfternoon: "Buenas tardes", goodEvening: "Buenas noches", nextDuty: "Tu próxima responsabilidad", preach: "Vas a predicar", serve: "{dept}: {roles}", nothing: "No tienes nada programado", nothingHint: "Cuando te programen, aparecerá aquí.", notLinked: "Tu cuenta aún no está vinculada a tu nombre. Pídeselo al administrador.", nextService: "Próximo culto", noService: "Aún no hay culto programado.", mySchedule: "Mi horario", whoDisciples: "Quién discipula a quién", you: "tú", disciplesOne: "Discipula a 1 persona", disciplesMany: "Discipula a {n} personas", tapDept: "Toca un departamento para ver las personas.", leader: "Líder: {names}", noLeader: "Sin líder definido", noOthers: "No hay más personas", backToTop: "Volver arriba", fullPlatform: "Ver la plataforma completa", backHome: "Volver al inicio sencillo", loading: "Cargando...", loadError: "Parte de la información no se cargó. Comprueba internet y abre la página de nuevo." },
    cv: { goodMorning: "Bon dia", goodAfternoon: "Boa tardi", goodEvening: "Boa noti", nextDuty: "Bu prósimu responsabilidadi", preach: "Bu ta bai prega", serve: "{dept}: {roles}", nothing: "Bu ka ten nada markadu", nothingHint: "Kantu bu skaladu, ta parse li.", notLinked: "Bu konta inda ka sta ligadu ku bu nomi. Pidi administradô.", nextService: "Prósimu kultu", noService: "Inda ka ten kultu markadu.", mySchedule: "Nha skala", whoDisciples: "Ken ki ta disipula ken", you: "bo", disciplesOne: "Ta disipula 1 pesoa", disciplesMany: "Ta disipula {n} pesoa", tapDept: "Toka na un dipartamentu pa odja pesoas.", leader: "Líder: {names}", noLeader: "Sen líder", noOthers: "Ka ten más pesoa", backToTop: "Volta pa riba", fullPlatform: "Odja plataforma kompletu", backHome: "Volta pa inísiu sinplis", loading: "Ta karega...", loadError: "Parti di informason ka karega. Odja internet y abri página di nobu." },
  },
  pessoas: {
    pt: { title: "Pessoas", subtitle: "Contactos, disponibilidade e funções por departamento", editPerson: "Editar pessoa", external: "Externo", addExternal: "Adicionar pessoa externa", externalHint: "Para quem não tem conta na app. Fica como \"Externo\" até o administrador lhe ligar uma conta em Utilizadores.", sameName: "Já existe uma pessoa com este nome. Confirma que não é a mesma.", otherDeptLocked: "Só o líder desse departamento ou o administrador pode alterar.", saveError: "Não foi possível guardar. Verifica a ligação e tenta de novo.", noDept: "Sem departamento", noPeople: "Ainda não há pessoas registadas.", removeConfirm: "Apagar \"{name}\"? Apaga também as suas {n} escala(s) e relações de discipulado. Não é possível desfazer." },
    en: { title: "People", subtitle: "Contacts, availability and roles per department", editPerson: "Edit person", external: "External", addExternal: "Add external person", externalHint: "For people without an account in the app. They show as \"External\" until the administrator links an account to them in Users.", sameName: "There is already a person with this name. Check it isn't the same one.", otherDeptLocked: "Only that department's leader or the administrator can change this.", saveError: "Could not save. Check your connection and try again.", noDept: "No department", noPeople: "No people registered yet.", removeConfirm: "Delete \"{name}\"? This also deletes their {n} schedule(s) and discipleship relations. This can't be undone." },
    fr: { title: "Personnes", subtitle: "Contacts, disponibilités et fonctions par département", editPerson: "Modifier la personne", external: "Externe", addExternal: "Ajouter une personne externe", externalHint: "Pour les personnes sans compte dans l'app. Elles restent « Externe » jusqu'à ce que l'administrateur leur lie un compte dans Utilisateurs.", sameName: "Une personne porte déjà ce nom. Vérifie que ce n'est pas la même.", otherDeptLocked: "Seul le responsable de ce département ou l'administrateur peut modifier.", saveError: "Impossible d'enregistrer. Vérifie ta connexion et réessaie.", noDept: "Sans département", noPeople: "Aucune personne enregistrée pour le moment.", removeConfirm: "Supprimer « {name} » ? Ses {n} planning(s) et ses relations de discipulat seront aussi supprimés. Action irréversible." },
    es: { title: "Personas", subtitle: "Contactos, disponibilidad y funciones por departamento", editPerson: "Editar persona", external: "Externo", addExternal: "Añadir persona externa", externalHint: "Para quien no tiene cuenta en la app. Aparece como \"Externo\" hasta que el administrador le vincule una cuenta en Usuarios.", sameName: "Ya existe una persona con este nombre. Confirma que no es la misma.", otherDeptLocked: "Solo el líder de ese departamento o el administrador puede cambiarlo.", saveError: "No se pudo guardar. Comprueba la conexión e inténtalo de nuevo.", noDept: "Sin departamento", noPeople: "Aún no hay personas registradas.", removeConfirm: "¿Eliminar a \"{name}\"? También se eliminan sus {n} horario(s) y relaciones de discipulado. No se puede deshacer." },
    cv: { title: "Pesoas", subtitle: "Kontatu, disponibilidadi y funson pa dipartamentu", editPerson: "Edita pesoa", external: "Esternu", addExternal: "Adisiona pesoa esternu", externalHint: "Pa ken ka ten konta na app. Ta fika \"Esternu\" ti administradô liga-l un konta na Utilizadô.", sameName: "Dja ten un pesoa ku es nomi. Konfirma ma e ka mesmu.", otherDeptLocked: "Só líder di es dipartamentu ô administradô pode muda.", saveError: "Ka da pa guarda. Odja ligason y tenta di nobu.", noDept: "Sen dipartamentu", noPeople: "Inda ka ten pesoa rejistradu.", removeConfirm: "Apaga \"{name}\"? Ta apaga tanbe se {n} skala y relason di disipuladu. Ka ta da pa disfaze." },
  },
  departamentos: {
    pt: { title: "Departamentos", subtitle: "Os 12 departamentos da CCEA Famalicão e os seus líderes" },
    en: { title: "Departments", subtitle: "CCEA Famalicão's 12 departments and their leaders" },
    fr: { title: "Départements", subtitle: "Les 12 départements de la CCEA Famalicão et leurs responsables" },
    es: { title: "Departamentos", subtitle: "Los 12 departamentos de CCEA Famalicão y sus líderes" },
    cv: { title: "Dipartamentus", subtitle: "12 dipartamentu di CCEA Famalicão y se líderes" },
  },
  funcoes: {
    pt: { title: "Funções", subtitle: "Só o Administrador pode criar ou editar funções por departamento", newRole: "Criar função" },
    en: { title: "Roles", subtitle: "Only the Administrator can create or edit roles per department", newRole: "Create role" },
    fr: { title: "Fonctions", subtitle: "Seul l'Administrateur peut créer ou modifier des fonctions par département", newRole: "Créer une fonction" },
    es: { title: "Funciones", subtitle: "Solo el Administrador puede crear o editar funciones por departamento", newRole: "Crear función" },
    cv: { title: "Funson", subtitle: "Sô Administradô pode kria ô edita funson pa dipartamentu", newRole: "Kria funson" },
  },
  escalas: {
    pt: {
      title: "Escalas", subtitle: "Montagem mensal de escalas por departamento", titleMembro: "A minha escala", subtitleMembro: "Os dias em que estás escalado", newSchedule: "Nova escala", filterMonth: "Filtrar por mês", tabUpcoming: "Próximas", tabPast: "Passadas", noneUpcoming: "Não há próximas escalas.", nonePast: "Não há escalas passadas.", removePersonConfirm: "Remover \"{name}\" desta escala?", removeSongConfirm: "Remover \"{name}\" das músicas deste culto?", removeError: "Não foi possível remover. Verifica a ligação e tenta de novo.",
      notLinked1: "A tua conta ainda não está ligada a uma pessoa da escala, por isso estás a ver a escala de todo o departamento.", notLinked2: "Pede ao Administrador para te ligar na página \"Utilizadores\".",
      details: "Detalhes da escala", participants: "Participantes ({n})", addPerson: "Adicionar pessoa", pastDayNote: "Este dia já passou — não é possível adicionar novos participantes.", noParticipants: "Sem participantes.",
      canProceed: "Pode continuar — a decisão final é do líder.",
      conflictNamed: "Esta pessoa já está escalada em \"{dept}\" nesta mesma data/período.",
      unavailable: "Esta pessoa indicou não ter disponibilidade neste dia da semana ({day}).", overload: "Esta pessoa ficaria escalada em {count} departamentos diferentes neste mesmo dia — confirma que não está sobrecarregada.",
      pastDateError: "Não é possível marcar uma escala para um dia que já passou.", saveSchedule: "Guardar escala", alreadyScheduled: "Já escalado: {roles}", addPersonTitle: "Adicionar pessoas a esta escala", choosePeople: "Pessoas", pickDateHint: "Escolhe a data para veres os avisos de cada pessoa.", searchPerson: "Procurar pessoa", noPeopleInDept: "Este departamento ainda não tem pessoas.", otherExternals: "Outras pessoas externas", noRolesInDept: "Este departamento ainda não tem funções.", nobodyFound: "Ninguém encontrado.", roleSingle: "Função", missingRole: "Falta escolher a função de {n} pessoa(s).", selectedCount: "{n} pessoa(s) por guardar", existingService: "Já existe escala para este culto. As pessoas que escolheres são acrescentadas a essa.", discardConfirm: "Sair sem guardar as pessoas que escolheste?", rolesMultiple: "Funções (podes escolher várias)", duplicateRole: "Alguém já gravou uma destas pessoas com a mesma função neste culto. Atualiza a página e tenta de novo.", removeRoleConfirm: "Retirar a função \"{role}\" a \"{name}\"?", saveError: "Não foi possível guardar. Verifica a ligação e tenta de novo.",
      songsTitle: "Músicas do culto", addSong: "Adicionar música", noSongs: "Sem músicas adicionadas ainda.", songTone: "Tom", cifraLink: "Cifra", videoLink: "Vídeo", repertoireButton: "Repertório de músicas", openCifra: "Abrir cifra", openVideo: "Abrir vídeo",
    },
    en: {
      title: "Schedules", subtitle: "Monthly scheduling per department", titleMembro: "My schedule", subtitleMembro: "The days you're scheduled", newSchedule: "New schedule", filterMonth: "Filter by month", tabUpcoming: "Upcoming", tabPast: "Past", noneUpcoming: "No upcoming schedules.", nonePast: "No past schedules.", removePersonConfirm: "Remove \"{name}\" from this schedule?", removeSongConfirm: "Remove \"{name}\" from this service's songs?", removeError: "Could not remove. Check your connection and try again.",
      notLinked1: "Your account isn't linked to a schedule person yet, so you're seeing the whole department's schedule.", notLinked2: "Ask the Administrator to link you on the \"Users\" page.",
      details: "Schedule details", participants: "Participants ({n})", addPerson: "Add person", pastDayNote: "This day has already passed — new participants can't be added.", noParticipants: "No participants.",
      canProceed: "You can proceed — the final call is the leader's.",
      conflictNamed: "This person is already scheduled in \"{dept}\" for this same date/period.",
      unavailable: "This person indicated they're not available on {day}s.", overload: "This person would be scheduled in {count} different departments on this same day — please confirm they're not overloaded.",
      pastDateError: "You can't schedule something for a day that has already passed.", saveSchedule: "Save schedule", alreadyScheduled: "Already scheduled: {roles}", addPersonTitle: "Add people to this schedule", choosePeople: "People", pickDateHint: "Choose the date to see each person's warnings.", searchPerson: "Search person", noPeopleInDept: "This department has no people yet.", otherExternals: "Other external people", noRolesInDept: "This department has no roles yet.", nobodyFound: "Nobody found.", roleSingle: "Role", missingRole: "Choose a role for {n} person(s).", selectedCount: "{n} person(s) to save", existingService: "There is already a schedule for this service. The people you choose will be added to it.", discardConfirm: "Leave without saving the people you chose?", rolesMultiple: "Roles (you can choose several)", duplicateRole: "Someone has already saved one of these people with the same role in this service. Refresh the page and try again.", removeRoleConfirm: "Remove the role \"{role}\" from \"{name}\"?", saveError: "Could not save. Check your connection and try again.",
      songsTitle: "Songs for this service", addSong: "Add song", noSongs: "No songs added yet.", songTone: "Key", cifraLink: "Chord chart", videoLink: "Video", repertoireButton: "Song repertoire", openCifra: "Open chord chart", openVideo: "Open video",
    },
    fr: {
      title: "Plannings", subtitle: "Planification mensuelle par département", titleMembro: "Mon planning", subtitleMembro: "Les jours où tu es planifié(e)", newSchedule: "Nouveau planning", filterMonth: "Filtrer par mois", tabUpcoming: "À venir", tabPast: "Passés", noneUpcoming: "Aucun planning à venir.", nonePast: "Aucun planning passé.", removePersonConfirm: "Retirer « {name} » de ce planning ?", removeSongConfirm: "Retirer « {name} » des chants de ce culte ?", removeError: "Impossible de retirer. Vérifie ta connexion et réessaie.",
      notLinked1: "Ton compte n'est pas encore lié à une personne du planning, tu vois donc le planning de tout le département.", notLinked2: "Demande à l'Administrateur de te lier dans la page \"Utilisateurs\".",
      details: "Détails du planning", participants: "Participants ({n})", addPerson: "Ajouter une personne", pastDayNote: "Ce jour est déjà passé — impossible d'ajouter de nouveaux participants.", noParticipants: "Aucun participant.",
      canProceed: "Tu peux continuer — la décision finale revient au responsable.",
      conflictNamed: "Cette personne est déjà planifiée dans \"{dept}\" à cette même date/période.",
      unavailable: "Cette personne a indiqué ne pas être disponible le {day}.", overload: "Cette personne serait planifiée dans {count} départements différents ce même jour — vérifie qu'elle n'est pas surchargée.",
      pastDateError: "Impossible de planifier un jour déjà passé.", saveSchedule: "Enregistrer le planning", alreadyScheduled: "Déjà planifié : {roles}", addPersonTitle: "Ajouter des personnes à ce planning", choosePeople: "Personnes", pickDateHint: "Choisis la date pour voir les avertissements de chaque personne.", searchPerson: "Chercher une personne", noPeopleInDept: "Ce département n'a pas encore de personnes.", otherExternals: "Autres personnes externes", noRolesInDept: "Ce département n'a pas encore de fonctions.", nobodyFound: "Aucune personne trouvée.", roleSingle: "Fonction", missingRole: "Il manque la fonction de {n} personne(s).", selectedCount: "{n} personne(s) à enregistrer", existingService: "Il existe déjà un planning pour ce culte. Les personnes choisies y seront ajoutées.", discardConfirm: "Quitter sans enregistrer les personnes choisies ?", rolesMultiple: "Fonctions (tu peux en choisir plusieurs)", duplicateRole: "Quelqu'un a déjà enregistré une de ces personnes avec la même fonction pour ce culte. Actualise la page et réessaie.", removeRoleConfirm: "Retirer la fonction « {role} » à « {name} » ?", saveError: "Impossible d'enregistrer. Vérifie ta connexion et réessaie.",
      songsTitle: "Chants du culte", addSong: "Ajouter un chant", noSongs: "Aucun chant ajouté pour le moment.", songTone: "Tonalité", cifraLink: "Grille d'accords", videoLink: "Vidéo", repertoireButton: "Répertoire de chants", openCifra: "Ouvrir la grille", openVideo: "Ouvrir la vidéo",
    },
    es: {
      title: "Horarios", subtitle: "Programación mensual por departamento", titleMembro: "Mi horario", subtitleMembro: "Los días en que estás programado", newSchedule: "Nuevo horario", filterMonth: "Filtrar por mes", tabUpcoming: "Próximos", tabPast: "Pasados", noneUpcoming: "No hay horarios próximos.", nonePast: "No hay horarios pasados.", removePersonConfirm: "¿Quitar a \"{name}\" de este horario?", removeSongConfirm: "¿Quitar \"{name}\" de las canciones de este culto?", removeError: "No se pudo quitar. Comprueba la conexión e inténtalo de nuevo.",
      notLinked1: "Tu cuenta aún no está vinculada a una persona del horario, por eso ves el horario de todo el departamento.", notLinked2: "Pide al Administrador que te vincule en la página \"Usuarios\".",
      details: "Detalles del horario", participants: "Participantes ({n})", addPerson: "Añadir persona", pastDayNote: "Este día ya pasó — no se pueden añadir nuevos participantes.", noParticipants: "Sin participantes.",
      canProceed: "Puedes continuar — la decisión final es del líder.",
      conflictNamed: "Esta persona ya está programada en \"{dept}\" en esta misma fecha/período.",
      unavailable: "Esta persona indicó no tener disponibilidad los {day}.", overload: "Esta persona quedaría programada en {count} departamentos diferentes este mismo día — confirma que no está sobrecargada.",
      pastDateError: "No es posible programar un día que ya pasó.", saveSchedule: "Guardar horario", alreadyScheduled: "Ya programado: {roles}", addPersonTitle: "Añadir personas a este horario", choosePeople: "Personas", pickDateHint: "Elige la fecha para ver los avisos de cada persona.", searchPerson: "Buscar persona", noPeopleInDept: "Este departamento aún no tiene personas.", otherExternals: "Otras personas externas", noRolesInDept: "Este departamento aún no tiene funciones.", nobodyFound: "No se encontró a nadie.", roleSingle: "Función", missingRole: "Falta elegir la función de {n} persona(s).", selectedCount: "{n} persona(s) por guardar", existingService: "Ya existe un horario para este culto. Las personas que elijas se añadirán a ese.", discardConfirm: "¿Salir sin guardar las personas que elegiste?", rolesMultiple: "Funciones (puedes elegir varias)", duplicateRole: "Alguien ya guardó a una de estas personas con la misma función en este culto. Actualiza la página e inténtalo de nuevo.", removeRoleConfirm: "¿Quitar la función \"{role}\" a \"{name}\"?", saveError: "No se pudo guardar. Comprueba la conexión e inténtalo de nuevo.",
      songsTitle: "Canciones del culto", addSong: "Añadir canción", noSongs: "Aún no hay canciones añadidas.", songTone: "Tono", cifraLink: "Cifra", videoLink: "Vídeo", repertoireButton: "Repertorio de canciones", openCifra: "Abrir cifra", openVideo: "Abrir vídeo",
    },
    cv: {
      title: "Skala", subtitle: "Monta skala pa mes pa dipartamentu", titleMembro: "Nha skala", subtitleMembro: "Dia ki bu ta skaladu", newSchedule: "Skala nobu", filterMonth: "Filtra pa mes", tabUpcoming: "Prósimu", tabPast: "Pasadu", noneUpcoming: "Ka ten prósimu skala.", nonePast: "Ka ten skala pasadu.", removePersonConfirm: "Tra \"{name}\" di es skala?", removeSongConfirm: "Tra \"{name}\" di muzika di es kultu?", removeError: "Ka da pa tra. Odja ligason y tenta di nobu.",
      notLinked1: "Bu konta inda ka sta ligadu ku un pesoa di skala, pur isu bu sta odja skala di tudu dipartamentu.", notLinked2: "Pidi Administradô liga-u na página \"Utilizadô\".",
      details: "Detalhi di skala", participants: "Partisipanti ({n})", addPerson: "Adisiona pesoa", pastDayNote: "Es dia dja pasa — ka ta pode adisiona más partisipanti.", noParticipants: "Sen partisipanti.",
      canProceed: "Bu pode kontinua — disison final é di líder.",
      conflictNamed: "Es pesoa dja sta skaladu na \"{dept}\" na mesmu data/períodu.",
      unavailable: "Es pesoa flâ ma e ka ten disponibilidadi na {day}.", overload: "Es pesoa fika skaladu na {count} dipartamentu diferenti na mesmu dia — konfirma ma e ka sta sobrekargadu.",
      pastDateError: "Ka ta pode marka skala pa un dia ki dja pasa.", saveSchedule: "Guarda skala", alreadyScheduled: "Dja skaladu: {roles}", addPersonTitle: "Adisiona pesoas na es skala", choosePeople: "Pesoas", pickDateHint: "Skodje data pa bu odja avizu di kada pesoa.", searchPerson: "Buska pesoa", noPeopleInDept: "Es dipartamentu inda ka ten pesoa.", otherExternals: "Otus pesoa esternu", noRolesInDept: "Es dipartamentu inda ka ten funson.", nobodyFound: "Ningen ka atxadu.", roleSingle: "Funson", missingRole: "Falta skodje funson di {n} pesoa.", selectedCount: "{n} pesoa pa guarda", existingService: "Dja ten skala pa es kultu. Pesoas ki bu skodje ta adisionadu na el.", discardConfirm: "Sai sen guarda pesoas ki bu skodje?", rolesMultiple: "Funsons (bu pode skodje txeu)", duplicateRole: "Algen dja guarda un di kes pesoa li ku mesmu funson na es kultu. Atualiza página y tenta di nobu.", removeRoleConfirm: "Tra funson \"{role}\" di \"{name}\"?", saveError: "Ka da pa guarda. Odja ligason y tenta di nobu.",
      songsTitle: "Muzika di kultu", addSong: "Adisiona muzika", noSongs: "Inda ka tem muzika adisionadu.", songTone: "Tom", cifraLink: "Cifra", videoLink: "Vídiu", repertoireButton: "Repertóriu di muzika", openCifra: "Abri cifra", openVideo: "Abri vídiu",
    },
  },
  musicas: {
    pt: {
      repertoireTitle: "Repertório de músicas", repertoireSubtitle: "Biblioteca de músicas do Louvor — nome, cifra, vídeo e tom",
      newSong: "Nova música", editSong: "Editar música", noSongsYet: "Nenhuma música no repertório ainda.",
      name: "Nome da música", artist: "Artista/autor", originalTone: "Tom", cifraLinkField: "Link da cifra", videoLinkField: "Link do vídeo (YouTube)",
      addSongTitle: "Adicionar música ao culto", pickExisting: "Escolher do repertório", createNew: "Criar nova música", selectSong: "Selecionar música...",
      toneForThisService: "Tom nesta apresentação", cifraForThisService: "Link da cifra nesta apresentação (opcional, substitui o do repertório)",
      addToService: "Adicionar ao culto", deleteConfirm: "Remover esta música do repertório?",
    },
    en: {
      repertoireTitle: "Song repertoire", repertoireSubtitle: "Worship team's song library — name, chord chart, video and key",
      newSong: "New song", editSong: "Edit song", noSongsYet: "No songs in the repertoire yet.",
      name: "Song name", artist: "Artist/author", originalTone: "Key", cifraLinkField: "Chord chart link", videoLinkField: "Video link (YouTube)",
      addSongTitle: "Add song to this service", pickExisting: "Pick from repertoire", createNew: "Create new song", selectSong: "Select song...",
      toneForThisService: "Key for this service", cifraForThisService: "Chord chart link for this service (optional, overrides the repertoire one)",
      addToService: "Add to service", deleteConfirm: "Remove this song from the repertoire?",
    },
    fr: {
      repertoireTitle: "Répertoire de chants", repertoireSubtitle: "Bibliothèque de chants de la louange — nom, grille d'accords, vidéo et tonalité",
      newSong: "Nouveau chant", editSong: "Modifier le chant", noSongsYet: "Aucun chant dans le répertoire pour le moment.",
      name: "Nom du chant", artist: "Artiste/auteur", originalTone: "Tonalité", cifraLinkField: "Lien de la grille d'accords", videoLinkField: "Lien vidéo (YouTube)",
      addSongTitle: "Ajouter un chant à ce culte", pickExisting: "Choisir dans le répertoire", createNew: "Créer un nouveau chant", selectSong: "Sélectionner un chant...",
      toneForThisService: "Tonalité pour ce culte", cifraForThisService: "Lien de la grille pour ce culte (optionnel, remplace celui du répertoire)",
      addToService: "Ajouter au culte", deleteConfirm: "Retirer ce chant du répertoire ?",
    },
    es: {
      repertoireTitle: "Repertorio de canciones", repertoireSubtitle: "Biblioteca de canciones de Alabanza — nombre, cifra, vídeo y tono",
      newSong: "Nueva canción", editSong: "Editar canción", noSongsYet: "Aún no hay canciones en el repertorio.",
      name: "Nombre de la canción", artist: "Artista/autor", originalTone: "Tono", cifraLinkField: "Enlace de la cifra", videoLinkField: "Enlace del vídeo (YouTube)",
      addSongTitle: "Añadir canción a este culto", pickExisting: "Elegir del repertorio", createNew: "Crear nueva canción", selectSong: "Seleccionar canción...",
      toneForThisService: "Tono para este culto", cifraForThisService: "Enlace de la cifra para este culto (opcional, sustituye al del repertorio)",
      addToService: "Añadir al culto", deleteConfirm: "¿Quitar esta canción del repertorio?",
    },
    cv: {
      repertoireTitle: "Repertóriu di muzika", repertoireSubtitle: "Biblioteka di muzika di Louvor — nomi, cifra, vídiu y tom",
      newSong: "Muzika nobu", editSong: "Edita muzika", noSongsYet: "Inda ka tem muzika na repertóriu.",
      name: "Nomi di muzika", artist: "Artista/autor", originalTone: "Tom", cifraLinkField: "Link di cifra", videoLinkField: "Link di vídiu (YouTube)",
      addSongTitle: "Adisiona muzika na kultu", pickExisting: "Skolhe di repertóriu", createNew: "Kria muzika nobu", selectSong: "Skolhe muzika...",
      toneForThisService: "Tom des apresentason", cifraForThisService: "Link di cifra des apresentason (opsional, ta substituí kel di repertóriu)",
      addToService: "Adisiona na kultu", deleteConfirm: "Tira es muzika di repertóriu?",
    },
  },
  inventario: {
    pt: { title: "Inventário", subtitle: "Itens por departamento — equipamentos não são partilhados entre departamentos", newItem: "Novo item", noItems: "Sem itens registados.", editItem: "Editar item" },
    en: { title: "Inventory", subtitle: "Items per department — equipment is not shared between departments", newItem: "New item", noItems: "No items registered.", editItem: "Edit item" },
    fr: { title: "Inventaire", subtitle: "Articles par département — le matériel n'est pas partagé entre départements", newItem: "Nouvel article", noItems: "Aucun article enregistré.", editItem: "Modifier l'article" },
    es: { title: "Inventario", subtitle: "Artículos por departamento — el equipo no se comparte entre departamentos", newItem: "Nuevo artículo", noItems: "No hay artículos registrados.", editItem: "Editar artículo" },
    cv: { title: "Inventáriu", subtitle: "Item pa dipartamentu — ekipamentu ka ta partilhadu entri dipartamentus", newItem: "Item nobu", noItems: "Nenhun item rejistradu.", editItem: "Edita item" },
  },
  discipulado: {
    pt: {
      title: "Discipulado", subtitle: "Quem discipula quem — toda a igreja", manageButton: "Gerir relações",
      root: "raiz", childrenCount: "{n} discipulando(s)", noData: "Ainda não há relações de discipulado registadas.",
      addRelation: "Nova relação de discipulado", discipulador: "Discipulador", discipulando: "Discipulando",
      alreadyHasDiscipulador: "(já tem discipulador)", cycleError: "Esta escolha criaria um ciclo — {name} já está na corrente de {other}.",
      selfError: "Uma pessoa não pode discipular-se a si própria.", saveRelation: "Guardar relação",
      existingRelations: "Relações atuais", removeConfirm: "Remover esta relação de discipulado?", noRelationsYet: "Sem relações ainda.",
      scrollHint: "Deslize para os lados para ver a árvore completa.",
    },
    en: {
      title: "Discipleship", subtitle: "Who's discipling whom — across the whole church", manageButton: "Manage relationships",
      root: "root", childrenCount: "{n} disciple(s)", noData: "No discipleship relationships registered yet.",
      addRelation: "New discipleship relationship", discipulador: "Discipler", discipulando: "Disciple",
      alreadyHasDiscipulador: "(already has a discipler)", cycleError: "This would create a cycle — {name} is already in {other}'s chain.",
      selfError: "A person can't disciple themselves.", saveRelation: "Save relationship",
      existingRelations: "Current relationships", removeConfirm: "Remove this discipleship relationship?", noRelationsYet: "No relationships yet.",
      scrollHint: "Scroll sideways to see the whole tree.",
    },
    fr: {
      title: "Discipulat", subtitle: "Qui accompagne qui — dans toute l'église", manageButton: "Gérer les relations",
      root: "racine", childrenCount: "{n} disciple(s)", noData: "Aucune relation de discipulat enregistrée pour le moment.",
      addRelation: "Nouvelle relation de discipulat", discipulador: "Accompagnateur", discipulando: "Disciple",
      alreadyHasDiscipulador: "(a déjà un accompagnateur)", cycleError: "Ce choix créerait un cycle — {name} fait déjà partie de la chaîne de {other}.",
      selfError: "Une personne ne peut pas s'accompagner elle-même.", saveRelation: "Enregistrer la relation",
      existingRelations: "Relations actuelles", removeConfirm: "Retirer cette relation de discipulat ?", noRelationsYet: "Aucune relation pour le moment.",
      scrollHint: "Faites défiler latéralement pour voir l'arbre complet.",
    },
    es: {
      title: "Discipulado", subtitle: "Quién discipula a quién — en toda la iglesia", manageButton: "Gestionar relaciones",
      root: "raíz", childrenCount: "{n} discípulo(s)", noData: "Aún no hay relaciones de discipulado registradas.",
      addRelation: "Nueva relación de discipulado", discipulador: "Discipulador", discipulando: "Discípulo",
      alreadyHasDiscipulador: "(ya tiene discipulador)", cycleError: "Esto crearía un ciclo — {name} ya está en la cadena de {other}.",
      selfError: "Una persona no puede discipularse a sí misma.", saveRelation: "Guardar relación",
      existingRelations: "Relaciones actuales", removeConfirm: "¿Quitar esta relación de discipulado?", noRelationsYet: "Aún no hay relaciones.",
      scrollHint: "Desliza hacia los lados para ver el árbol completo.",
    },
    cv: {
      title: "Disipuladu", subtitle: "Ken ki ta disipula ken — na tudu igreja", manageButton: "Jere relason",
      root: "raiz", childrenCount: "{n} disipuladu(s)", noData: "Inda ka tem relason di disipuladu rejistradu.",
      addRelation: "Relason di disipuladu nobu", discipulador: "Disipuladô", discipulando: "Disipuladu",
      alreadyHasDiscipulador: "(dja tem disipuladô)", cycleError: "Es skolha ta kria un siklu — {name} dja sta na kadena di {other}.",
      selfError: "Un pesoa ka pode disipula-l própi.", saveRelation: "Guarda relason",
      existingRelations: "Relason atual", removeConfirm: "Tira es relason di disipuladu?", noRelationsYet: "Inda ka tem relason.",
      scrollHint: "Dizliza pa ladu pa odja tudu árvi.",
    },
  },
  gastos: {
    pt: { title: "Gastos", subtitle: "Todo gasto fica pendente até aprovação do Administrador", newExpense: "Registar gasto", noExpenses: "Nenhum gasto registado.", filterState: "Filtrar por estado", statePending: "Pendente", stateApproved: "Aprovado", stateRejected: "Rejeitado", colDate: "Data", colValue: "Valor", submitForApproval: "Enviar para aprovação" },
    en: { title: "Expenses", subtitle: "Every expense stays pending until approved by the Administrator", newExpense: "Log expense", noExpenses: "No expenses logged.", filterState: "Filter by status", statePending: "Pending", stateApproved: "Approved", stateRejected: "Rejected", colDate: "Date", colValue: "Amount", submitForApproval: "Submit for approval" },
    fr: { title: "Dépenses", subtitle: "Chaque dépense reste en attente jusqu'à l'approbation de l'Administrateur", newExpense: "Enregistrer une dépense", noExpenses: "Aucune dépense enregistrée.", filterState: "Filtrer par statut", statePending: "En attente", stateApproved: "Approuvé", stateRejected: "Rejeté", colDate: "Date", colValue: "Montant", submitForApproval: "Soumettre pour approbation" },
    es: { title: "Gastos", subtitle: "Todo gasto queda pendiente hasta la aprobación del Administrador", newExpense: "Registrar gasto", noExpenses: "No hay gastos registrados.", filterState: "Filtrar por estado", statePending: "Pendiente", stateApproved: "Aprobado", stateRejected: "Rechazado", colDate: "Fecha", colValue: "Valor", submitForApproval: "Enviar para aprobación" },
    cv: { title: "Gastu", subtitle: "Tudu gastu ta fika pendenti tê aprovason di Administradô", newExpense: "Rejista gastu", noExpenses: "Nenhun gastu rejistradu.", filterState: "Filtra pa estadu", statePending: "Pendenti", stateApproved: "Aprovadu", stateRejected: "Rejeitadu", colDate: "Data", colValue: "Valor", submitForApproval: "Manda pa aprovason" },
  },
  relatorios: {
    pt: { title: "Relatórios", subtitle: "Escalas, financeiro e inventário", tabSchedules: "Histórico de escalas", tabFinance: "Financeiro por departamento", tabInventory: "Estado do inventário", colMonth: "Mês", colApprovedTotal: "Total aprovado", noHistory: "Sem histórico.", noApproved: "Sem gastos aprovados ainda.", noItems: "Sem itens." },
    en: { title: "Reports", subtitle: "Schedules, finance and inventory", tabSchedules: "Schedule history", tabFinance: "Finance by department", tabInventory: "Inventory status", colMonth: "Month", colApprovedTotal: "Approved total", noHistory: "No history.", noApproved: "No approved expenses yet.", noItems: "No items." },
    fr: { title: "Rapports", subtitle: "Plannings, finances et inventaire", tabSchedules: "Historique des plannings", tabFinance: "Finances par département", tabInventory: "État de l'inventaire", colMonth: "Mois", colApprovedTotal: "Total approuvé", noHistory: "Aucun historique.", noApproved: "Aucune dépense approuvée pour le moment.", noItems: "Aucun article." },
    es: { title: "Informes", subtitle: "Horarios, finanzas e inventario", tabSchedules: "Historial de horarios", tabFinance: "Finanzas por departamento", tabInventory: "Estado del inventario", colMonth: "Mes", colApprovedTotal: "Total aprobado", noHistory: "Sin historial.", noApproved: "Aún no hay gastos aprobados.", noItems: "Sin artículos." },
    cv: { title: "Relatóriu", subtitle: "Skala, finansa y inventáriu", tabSchedules: "Istóriku di skala", tabFinance: "Finansa pa dipartamentu", tabInventory: "Estadu di inventáriu", colMonth: "Mes", colApprovedTotal: "Total aprovadu", noHistory: "Sen istóriku.", noApproved: "Inda ka tem gastu aprovadu.", noItems: "Sen item." },
  },
  auditoria: {
    pt: { title: "Log de auditoria", subtitle: "Quem cadastrou ou editou o quê, e quando", when: "Quando", who: "Quem", action: "Ação", noRecords: "Sem registos ainda." },
    en: { title: "Audit Log", subtitle: "Who created or edited what, and when", when: "When", who: "Who", action: "Action", noRecords: "No records yet." },
    fr: { title: "Journal d'audit", subtitle: "Qui a créé ou modifié quoi, et quand", when: "Quand", who: "Qui", action: "Action", noRecords: "Aucun enregistrement pour le moment." },
    es: { title: "Registro de auditoría", subtitle: "Quién creó o editó qué, y cuándo", when: "Cuándo", who: "Quién", action: "Acción", noRecords: "Aún no hay registros." },
    cv: { title: "Registu di auditoria", subtitle: "Ken ki kadastra ô edita kê, y kandu", when: "Kandu", who: "Ken", action: "Ason", noRecords: "Inda ka tem registu." },
  },
  utilizadores: {
    pt: { title: "Utilizadores", subtitle: "Cria contas de login e atribui papel/departamento — tudo pela app", newUser: "Criar utilizador", colName: "Nome", colRole: "Papel", colDept: "Departamento", colPerson: "Pessoa ligada", noUsers: "Nenhum utilizador ainda." },
    en: { title: "Users", subtitle: "Create login accounts and assign role/department — all from the app", newUser: "Create user", colName: "Name", colRole: "Role", colDept: "Department", colPerson: "Linked person", noUsers: "No users yet." },
    fr: { title: "Utilisateurs", subtitle: "Crée des comptes de connexion et attribue rôle/département — tout depuis l'application", newUser: "Créer un utilisateur", colName: "Nom", colRole: "Rôle", colDept: "Département", colPerson: "Personne liée", noUsers: "Aucun utilisateur pour le moment." },
    es: { title: "Usuarios", subtitle: "Crea cuentas de acceso y asigna rol/departamento — todo desde la app", newUser: "Crear usuario", colName: "Nombre", colRole: "Rol", colDept: "Departamento", colPerson: "Persona vinculada", noUsers: "Aún no hay usuarios." },
    cv: { title: "Utilizadô", subtitle: "Kria konta di login y atribuí papel/dipartamentu — tudu na app", newUser: "Kria utilizadô", colName: "Nomi", colRole: "Papel", colDept: "Dipartamentu", colPerson: "Pesoa ligadu", noUsers: "Inda ka tem utilizadô." },
  },
  fields: {
    pt: { fullName: "Nome completo", contact: "Contacto", contactPlaceholder: "Telefone ou email", availability: "Disponibilidade (dias em que pode servir)", deptsAndRoles: "Departamentos e funções", noRolesInDept: "Sem funções cadastradas neste departamento.", leaders: "Líder(es) — separados por vírgula", leadersPlaceholder: "Ex: João Silva", peopleCount: "pessoa(s)", itemsCount: "item(ns)", roleName: "Nome da função", noRoles: "Sem funções.", role: "Função", person: "Pessoa", date: "Data", period: "Período", itemName: "Nome do item", location: "Localização", conservation: "Estado de conservação", value: "Valor (€)", category: "Categoria", description: "Descrição", descriptionPlaceholder: "Detalhes do gasto...", state: "Estado" },
    en: { fullName: "Full name", contact: "Contact", contactPlaceholder: "Phone or email", availability: "Availability (days available to serve)", deptsAndRoles: "Departments and roles", noRolesInDept: "No roles registered in this department yet.", leaders: "Leader(s) — comma separated", leadersPlaceholder: "e.g. John Smith", peopleCount: "people", itemsCount: "item(s)", roleName: "Role name", noRoles: "No roles.", role: "Role", person: "Person", date: "Date", period: "Period", itemName: "Item name", location: "Location", conservation: "Condition", value: "Amount (€)", category: "Category", description: "Description", descriptionPlaceholder: "Expense details...", state: "State" },
    fr: { fullName: "Nom complet", contact: "Contact", contactPlaceholder: "Téléphone ou email", availability: "Disponibilité (jours disponibles pour servir)", deptsAndRoles: "Départements et fonctions", noRolesInDept: "Aucune fonction enregistrée dans ce département.", leaders: "Responsable(s) — séparés par une virgule", leadersPlaceholder: "ex : Jean Dupont", peopleCount: "personne(s)", itemsCount: "article(s)", roleName: "Nom de la fonction", noRoles: "Aucune fonction.", role: "Fonction", person: "Personne", date: "Date", period: "Période", itemName: "Nom de l'article", location: "Emplacement", conservation: "État de conservation", value: "Montant (€)", category: "Catégorie", description: "Description", descriptionPlaceholder: "Détails de la dépense...", state: "État" },
    es: { fullName: "Nombre completo", contact: "Contacto", contactPlaceholder: "Teléfono o correo", availability: "Disponibilidad (días disponibles para servir)", deptsAndRoles: "Departamentos y funciones", noRolesInDept: "Aún no hay funciones registradas en este departamento.", leaders: "Líder(es) — separados por coma", leadersPlaceholder: "ej: Juan Pérez", peopleCount: "persona(s)", itemsCount: "artículo(s)", roleName: "Nombre de la función", noRoles: "Sin funciones.", role: "Función", person: "Persona", date: "Fecha", period: "Período", itemName: "Nombre del artículo", location: "Ubicación", conservation: "Estado de conservación", value: "Valor (€)", category: "Categoría", description: "Descripción", descriptionPlaceholder: "Detalles del gasto...", state: "Estado" },
    cv: { fullName: "Nomi kompletu", contact: "Kontatu", contactPlaceholder: "Telefoni ô email", availability: "Disponibilidadi (dia ki pode sirbi)", deptsAndRoles: "Dipartamentu y funson", noRolesInDept: "Inda ka tem funson rejistradu na es dipartamentu.", leaders: "Líder(s) — separadu pa vírgula", leadersPlaceholder: "Iz: João Silva", peopleCount: "pesoa(s)", itemsCount: "item(s)", roleName: "Nomi di funson", noRoles: "Sen funson.", role: "Funson", person: "Pesoa", date: "Data", period: "Períodu", itemName: "Nomi di item", location: "Lokalizason", conservation: "Estadu di konservason", value: "Valor (€)", category: "Kategoria", description: "Deskrison", descriptionPlaceholder: "Detalhi di gastu...", state: "Estadu" },
  },
  diasSemana: {
    pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    fr: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    es: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
    cv: ["Dumingu", "Sigunda", "Tersa", "Kuarta", "Kinta", "Sesta", "Sábadu"],
  },
  periodos: {
    pt: ["Manhã", "Tarde", "Noite"],
    en: ["Morning", "Afternoon", "Evening"],
    fr: ["Matin", "Après-midi", "Soir"],
    es: ["Mañana", "Tarde", "Noche"],
    cv: ["Manhan", "Tardi", "Noti"],
  },
  diasSemana: {
    pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    fr: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    es: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
    cv: ["Dumingu", "Sigunda", "Tersa", "Kuarta", "Kinta", "Sesta", "Sábadu"],
  },
  mesesAbrev: {
    pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    fr: ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"],
    es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    cv: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Agu", "Set", "Otu", "Nuv", "Diz"],
  },
  categoriasGasto: {
    pt: ["Manutenção", "Evento", "Material", "Outro"],
    en: ["Maintenance", "Event", "Material", "Other"],
    fr: ["Entretien", "Événement", "Matériel", "Autre"],
    es: ["Mantenimiento", "Evento", "Material", "Otro"],
    cv: ["Manutenson", "Evento", "Material", "Otu"],
  },
};

function buildTranslations() {
  const langs = LANGUAGES.map(l => l.code);
  const out = {};
  langs.forEach(l => { out[l] = {}; });
  Object.entries(dict).forEach(([section, byLang]) => {
    langs.forEach(l => {
      out[l][section] = byLang[l] || byLang.pt;
    });
  });
  return out;
}

const translations = buildTranslations();

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && translations[stored]) return stored;
    } catch {}
    return "pt";
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
  }, [lang]);

  function setLang(code) {
    if (translations[code]) setLangState(code);
  }

  function t(path, vars) {
    const [section, key] = path.split(".");
    let str = translations[lang]?.[section]?.[key] ?? translations.pt?.[section]?.[key] ?? path;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replaceAll(`{${k}}`, v);
      });
    }
    return str;
  }

  function trOption(listName, ptValue) {
    const ptList = dict[listName]?.pt;
    if (!ptList) return ptValue;
    const idx = ptList.indexOf(ptValue);
    if (idx === -1) return ptValue;
    return dict[listName]?.[lang]?.[idx] ?? ptValue;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, trOption }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage deve ser usado dentro de <LanguageProvider>");
  return ctx;
}
