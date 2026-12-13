const DEFAULT_SUBJECTS = [
  "Français",
  "Histoire Géographie",
  "EMC",
  "Anglais",
  "Espagnol",
  "Sport",
  "Enseignement Scientifique",
  "Maths",
  "Physique Chimie",
  "NSI",
];

const SUPABASE_URL = "https://wkqsfaedgereikpnmxwn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wqUMltzHfUMFhmBEhe90Rg_HLYMdcaG";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
let currentUser = null;
let viewOnlyOwnerId = null;
let activeDataOwnerId = null;
let guestAccessCode = null;
let guestRefreshTimer = null;
let authMode = "login";

const elements = {
  addButtons: [document.querySelector("#open-form"), document.querySelector("#empty-add")],
  assignmentDate: document.querySelector("#assignment-date"),
  assignmentDialog: document.querySelector("#assignment-dialog"),
  deleteDialog: document.querySelector("#delete-dialog"),
  deleteMessage: document.querySelector("#delete-message"),
  cancelDelete: document.querySelector("#cancel-delete"),
  confirmDelete: document.querySelector("#confirm-delete"),
  assignmentForm: document.querySelector("#assignment-form"),
  assignmentSubject: document.querySelector("#assignment-subject"),
  assignmentTitle: document.querySelector("#assignment-title"),
  assignmentPanel: document.querySelector("#assignments-panel"),
  assignmentPool: document.querySelector("#assignment-pool"),
  cancelForm: document.querySelector("#cancel-form"),
  closeForm: document.querySelector("#close-form"),
  emptyState: document.querySelector("#empty-state"),
  formError: document.querySelector("#form-error"),
  newSubject: document.querySelector("#new-subject"),
  newSubjectRow: document.querySelector("#new-subject-row"),
  currentWeek: document.querySelector("#current-week"),
  nextWeek: document.querySelector("#next-week"),
  planningHelp: document.querySelector("#planning-help"),
  planningError: document.querySelector("#planning-error"),
  planningPanel: document.querySelector("#planning-panel"),
  statisticsPanel: document.querySelector("#statistics-panel"),
  dashboardSection: document.querySelector("#dashboard-section"),
  dashboardDate: document.querySelector("#dashboard-date"),
  dashboardTaskTotal: document.querySelector("#dashboard-task-total"),
  dashboardTaskNote: document.querySelector("#dashboard-task-note"),
  dashboardAverage: document.querySelector("#dashboard-average"),
  dashboardTasks: document.querySelector("#dashboard-tasks"),
  dashboardEvents: document.querySelector("#dashboard-events"),
  dashboardResults: document.querySelector("#dashboard-results"),
  dashboardAddAssignment: document.querySelector("#dashboard-add-assignment"),
  dashboardAddGrade: document.querySelector("#dashboard-add-grade"),
  dashboardAddEvent: document.querySelector("#dashboard-add-event"),
  dashboardAddMatch: document.querySelector("#dashboard-add-match"),
  notesSection: document.querySelector("#notes-section"),
  personalNotesSection: document.querySelector("#bloc-notes-section"),
  personalNotesList: document.querySelector("#personal-notes-list"),
  personalNotesEmpty: document.querySelector("#personal-notes-empty"),
  personalNoteCount: document.querySelector("#personal-note-count"),
  openPersonalNote: document.querySelector("#open-personal-note"),
  emptyPersonalNote: document.querySelector("#empty-personal-note"),
  personalNoteDialog: document.querySelector("#personal-note-dialog"),
  personalNoteForm: document.querySelector("#personal-note-form"),
  personalNoteFormTitle: document.querySelector("#personal-note-form-title"),
  personalNoteTitle: document.querySelector("#personal-note-title"),
  personalNoteBody: document.querySelector("#personal-note-body"),
  personalNoteColor: document.querySelector("#personal-note-color"),
  personalNoteError: document.querySelector("#personal-note-error"),
  closePersonalNote: document.querySelector("#close-personal-note"),
  cancelPersonalNote: document.querySelector("#cancel-personal-note"),
  homeworkHeatmap: document.querySelector("#homework-heatmap"),
  homeworkHeatmapTotal: document.querySelector("#homework-heatmap-total"),
  agendaSection: document.querySelector("#agenda-section"),
  volleySection: document.querySelector("#volley-section"),
  projectsSection: document.querySelector("#projects-section"),
  projectsList: document.querySelector("#projects-list"),
  projectsEmpty: document.querySelector("#projects-empty"),
  projectsEmptyAdd: document.querySelector("#projects-empty-add"),
  projectsCount: document.querySelector("#projects-count"),
  projectFilter: document.querySelector("#project-filter"),
  openProjectForm: document.querySelector("#open-project-form"),
  projectDialog: document.querySelector("#project-dialog"),
  projectForm: document.querySelector("#project-form"),
  projectFormTitle: document.querySelector("#project-form-title"),
  projectName: document.querySelector("#project-name"),
  projectDescription: document.querySelector("#project-description"),
  projectDueDate: document.querySelector("#project-due-date"),
  projectColor: document.querySelector("#project-color"),
  projectError: document.querySelector("#project-error"),
  projectCancel: document.querySelector("#project-cancel"),
  budgetSection: document.querySelector("#budget-section"),
  budgetToggleForm: document.querySelector("#budget-toggle-form"),
  budgetForm: document.querySelector("#budget-form"),
  budgetFormTitle: document.querySelector("#budget-form-title"),
  budgetType: document.querySelector("#budget-type"),
  budgetAmount: document.querySelector("#budget-amount"),
  budgetCategory: document.querySelector("#budget-category"),
  budgetDate: document.querySelector("#budget-date"),
  budgetDescription: document.querySelector("#budget-description"),
  budgetError: document.querySelector("#budget-error"),
  budgetCancel: document.querySelector("#budget-cancel"),
  budgetSubmit: document.querySelector("#budget-submit"),
  budgetFilter: document.querySelector("#budget-filter"),
  budgetCategoryFilter: document.querySelector("#budget-category-filter"),
  budgetSearch: document.querySelector("#budget-search"),
  budgetSort: document.querySelector("#budget-sort"),
  budgetTransactions: document.querySelector("#budget-transactions"),
  budgetEntryCount: document.querySelector("#budget-entry-count"),
  budgetEmpty: document.querySelector("#budget-empty"),
  budgetEmptyAdd: document.querySelector("#budget-empty-add"),
  budgetBalance: document.querySelector("#budget-balance"),
  budgetIncomeTotal: document.querySelector("#budget-income-total"),
  budgetExpenseTotal: document.querySelector("#budget-expense-total"),
  budgetViewTabs: [...document.querySelectorAll("[data-budget-view]")],
  budgetOperationsPanel: document.querySelector("#budget-operations-panel"),
  budgetCategoriesPanel: document.querySelector("#budget-categories-panel"),
  budgetStatisticsPanel: document.querySelector("#budget-statistics-panel"),
  budgetGoalsPanel: document.querySelector("#budget-goals-panel"),
  budgetAddCategory: document.querySelector("#budget-add-category"),
  budgetCategoryForm: document.querySelector("#budget-category-form"),
  budgetCategoryFormTitle: document.querySelector("#budget-category-form-title"),
  budgetCategoryName: document.querySelector("#budget-category-name"),
  budgetCategoryColor: document.querySelector("#budget-category-color"),
  budgetCategoryIcon: document.querySelector("#budget-category-icon"),
  budgetCategoryBudget: document.querySelector("#budget-category-budget"),
  budgetRubriques: document.querySelector("#budget-rubriques-list"),
  budgetCategoryError: document.querySelector("#budget-category-error"),
  budgetCategoryCancel: document.querySelector("#budget-category-cancel"),
  budgetCategorySubmit: document.querySelector("#budget-category-submit"),

  budgetStatPeriod: document.querySelector("#budget-stat-period"),
  budgetStatYear: document.querySelector("#budget-stat-year"),
  budgetStatMonth: document.querySelector("#budget-stat-month"),
  budgetStatMonthWrap: document.querySelector("#budget-stat-month-wrap"),
  budgetStatIncome: document.querySelector("#budget-stat-income"),
  budgetStatExpense: document.querySelector("#budget-stat-expense"),
  budgetStatBalance: document.querySelector("#budget-stat-balance"),
  budgetStatChartTitle: document.querySelector("#budget-stat-chart-title"),
  budgetStatChart: document.querySelector("#budget-stat-chart"),
  budgetStatBalanceChart: document.querySelector("#budget-stat-balance-chart"),
  budgetStatCategoryList: document.querySelector("#budget-stat-category-list"),
  budgetAddGoal: document.querySelector("#budget-add-goal"),
  budgetGoalForm: document.querySelector("#budget-goal-form"),
  budgetGoalFormTitle: document.querySelector("#budget-goal-form-title"),
  budgetGoalName: document.querySelector("#budget-goal-name"),
  budgetGoalTarget: document.querySelector("#budget-goal-target"),
  budgetGoalSaved: document.querySelector("#budget-goal-saved"),
  budgetGoalDate: document.querySelector("#budget-goal-date"),
  budgetGoalError: document.querySelector("#budget-goal-error"),
  budgetGoalCancel: document.querySelector("#budget-goal-cancel"),
  budgetGoalSubmit: document.querySelector("#budget-goal-submit"),
  budgetGoalsList: document.querySelector("#budget-goals-list"),
  budgetGoalHistory: document.querySelector("#budget-goal-history"),
  budgetGoalsEmpty: document.querySelector("#budget-goals-empty"),
  budgetEmptyGoalAdd: document.querySelector("#budget-empty-goal-add"),
  openVolleyForm: document.querySelector("#open-volley-form"),
  emptyVolleyAdd: document.querySelector("#empty-volley-add"),
  volleyDialog: document.querySelector("#volley-dialog"),
  openVolleyResult: document.querySelector("#open-volley-result"),
  volleyScheduleDialog: document.querySelector("#volley-schedule-dialog"),
  volleyScheduleForm: document.querySelector("#volley-schedule-form"),
  closeVolleySchedule: document.querySelector("#close-volley-schedule"),
  cancelVolleySchedule: document.querySelector("#cancel-volley-schedule"),
  volleyScheduleCategory: document.querySelector("#volley-schedule-category"),
  volleyScheduleCompetition: document.querySelector("#volley-schedule-competition"),
  volleyCompetition: document.querySelector("#volley-competition"),
  volleyScheduleDate: document.querySelector("#volley-schedule-date"),
  volleyScheduleTime: document.querySelector("#volley-schedule-time"),
  volleyScheduleVenue: document.querySelector("#volley-schedule-venue"),
  volleyScheduleTeam: document.querySelector("#volley-schedule-team"),
  volleyScheduleOpponent: document.querySelector("#volley-schedule-opponent"),
  volleyScheduleError: document.querySelector("#volley-schedule-error"),
  closeVolleyForm: document.querySelector("#close-volley-form"),
  cancelVolleyForm: document.querySelector("#cancel-volley-form"),
  volleyForm: document.querySelector("#volley-form"),
  volleyFormTitle: document.querySelector("#volley-form-title"),
  volleyCategory: document.querySelector("#volley-category"),
  volleyDate: document.querySelector("#volley-date"),
  volleyAdultFields: document.querySelector("#volley-adult-fields"),
  volleyCadetFields: document.querySelector("#volley-cadet-fields"),
  volleyTeam: document.querySelector("#volley-team"),
  volleyOpponent: document.querySelector("#volley-opponent"),
  volleyResult: document.querySelector("#volley-result"),
  volleySetsFor: document.querySelector("#volley-sets-for"),
  volleySetsAgainst: document.querySelector("#volley-sets-against"),
  volleyTournament: document.querySelector("#volley-tournament"),
  volleyPlacement: document.querySelector("#volley-placement"),
  volleyTeamsCount: document.querySelector("#volley-teams-count"),
  volleyError: document.querySelector("#volley-error"),
  volleyMatchList: document.querySelector("#volley-match-list"),
  volleyMatchCount: document.querySelector("#volley-match-count"),
  volleyEmpty: document.querySelector("#volley-empty"),
  volleyViewTabs: [...document.querySelectorAll("[data-volley-view]")],
  volleyCategoryTabs: [...document.querySelectorAll("[data-volley-category]")],
  volleyCompetitionStatistics: document.querySelector("#volley-competition-statistics"),
  openEventForm: document.querySelector("#open-event-form"),
  emptyEventAdd: document.querySelector("#empty-event-add"),
  eventDialog: document.querySelector("#event-dialog"),
  eventForm: document.querySelector("#event-form"),
  eventFormTitle: document.querySelector("#event-form-title"),
  eventTitle: document.querySelector("#event-title"),
  eventDescription: document.querySelector("#event-description"),
  eventLocation: document.querySelector("#event-location"),
  eventDate: document.querySelector("#event-date"),
  eventStartTime: document.querySelector("#event-start-time"),
  eventEndTime: document.querySelector("#event-end-time"),
  eventGoogleCalendar: document.querySelector("#event-google-calendar"),
  eventError: document.querySelector("#event-error"),
  eventList: document.querySelector("#event-list"),
  eventCount: document.querySelector("#event-count"),
  eventsEmpty: document.querySelector("#events-empty"),
  agendaWeekLabel: document.querySelector("#agenda-week-label"),
  agendaPreviousWeek: document.querySelector("#agenda-previous-week"),
  agendaNextWeek: document.querySelector("#agenda-next-week"),
  agendaToday: document.querySelector("#agenda-today"),
  closeEventForm: document.querySelector("#close-event-form"),
  cancelEventForm: document.querySelector("#cancel-event-form"),
  mainTabs: [...document.querySelectorAll("[data-main-tab]")],
  settingsSection: document.querySelector("#settings-section"),
  openSettings: document.querySelector("#open-settings"),
  themeToggle: document.querySelector("#theme-toggle"),
  closeSettings: document.querySelector("#close-settings"),
  preferencesForm: document.querySelector("#preferences-form"),
  profileType: document.querySelector("#profile-type"),
  preferenceModules: Object.fromEntries(["devoirs","notes","bloc-notes","agenda","volley","projects","tasks","objectives"].map(name => [name, document.querySelector("#module-" + name)])),
  preferencesFeedback: document.querySelector("#preferences-feedback"),
  savePreferences: document.querySelector("#save-preferences"),
  openGradeForm: document.querySelector("#open-grade-form"),
  gradeDialog: document.querySelector("#grade-dialog"),
  gradeForm: document.querySelector("#grade-form"),
  gradeFormTitle: document.querySelector("#grade-form-title"),
  gradeTitle: document.querySelector("#grade-title"),
  gradeSubject: document.querySelector("#grade-subject"),
  gradeValue: document.querySelector("#grade-value"),
  gradeMax: document.querySelector("#grade-max"),
  gradeCoefficient: document.querySelector("#grade-coefficient"),
  gradeError: document.querySelector("#grade-error"),
  closeGradeForm: document.querySelector("#close-grade-form"),
  cancelGradeForm: document.querySelector("#cancel-grade-form"),
  gradeList: document.querySelector("#grade-list"),
  gradesEmpty: document.querySelector("#grades-empty"),
  gradeCount: document.querySelector("#grade-count"),
  gradeListCount: document.querySelector("#grade-list-count"),
  generalAverage: document.querySelector("#general-average"),
  subjectAverages: document.querySelector("#subject-averages"),
  statsTotal: document.querySelector("#stats-total"),
  statsCompleted: document.querySelector("#stats-completed"),
  statsRemaining: document.querySelector("#stats-remaining"),
  statsEvaluations: document.querySelector("#stats-evaluations"),
  statsRate: document.querySelector("#stats-rate"),
  statsProgress: document.querySelector("#stats-progress"),
  statsProgressFill: document.querySelector("#stats-progress-fill"),
  statsProgressCaption: document.querySelector("#stats-progress-caption"),
  subjectStatList: document.querySelector("#subject-stat-list"),
  homeworkChart: document.querySelector("#homework-chart"),
  homeworkChartEmpty: document.querySelector("#homework-chart-empty"),
  gradeChart: document.querySelector("#grade-chart"),
  gradeChartEmpty: document.querySelector("#grade-chart-empty"),
  statsSubjectsEmpty: document.querySelector("#stats-subjects-empty"),
  statsPlanned: document.querySelector("#stats-planned"),
  poolCount: document.querySelector("#pool-count"),
  poolEmpty: document.querySelector("#pool-empty"),
  previousWeek: document.querySelector("#previous-week"),
  saveSubject: document.querySelector("#save-subject"),
  showSubjectForm: document.querySelector("#show-subject-form"),
  storageNotice: document.querySelector("#storage-notice"),
  taskCount: document.querySelector("#task-count"),
  taskList: document.querySelector("#task-list"),
  homeworkSearch: document.querySelector("#homework-search"),
  homeworkSubjectFilter: document.querySelector("#homework-subject-filter"),
  homeworkStatusFilter: document.querySelector("#homework-status-filter"),
  homeworkSort: document.querySelector("#homework-sort"),
  statsOverdue: document.querySelector("#stats-overdue"),
  viewTabs: [...document.querySelectorAll("[data-view-tab]")],
  weekCalendar: document.querySelector("#week-calendar"),
  weekLabel: document.querySelector("#week-label"),
  authPanel: document.querySelector("#auth-panel"),
  appMain: document.querySelector("#app-main"),
  authForm: document.querySelector("#auth-form"),
  authEmail: document.querySelector("#auth-email"),
  authPassword: document.querySelector("#auth-password"),
  passwordToggle: document.querySelector("#password-toggle"),
  authError: document.querySelector("#auth-error"),
  authSubmit: document.querySelector("#auth-submit"),
  authSwitch: document.querySelector("#auth-switch"),
  authTitle: document.querySelector("#auth-title"),
  authDescription: document.querySelector("#auth-description"),
  accountEmail: document.querySelector("#account-email"),
  signOut: document.querySelector("#sign-out"),
  openSharing: document.querySelector("#open-sharing"),
  sharingDialog: document.querySelector("#sharing-dialog"),
  closeSharing: document.querySelector("#close-sharing"),
  sharingOwnerTools: document.querySelector("#sharing-owner-tools"),
  sharingRevokeTools: document.querySelector("#sharing-revoke-tools"),
  createViewCode: document.querySelector("#create-view-code"),
  sharingCode: document.querySelector("#sharing-code"),
  claimViewForm: document.querySelector("#claim-view-form"),
  viewAccessCode: document.querySelector("#view-access-code"),
  sharingError: document.querySelector("#sharing-error"),
  guestDialog: document.querySelector("#guest-dialog"),
  openGuestAccess: document.querySelector("#open-guest-access"),
  closeGuest: document.querySelector("#close-guest"),
  guestAccessForm: document.querySelector("#guest-access-form"),
  guestAccessCode: document.querySelector("#guest-access-code"),
  guestAccessError: document.querySelector("#guest-access-error"),
  revokeViewCodes: document.querySelector("#revoke-view-codes"),
};

// Délégation du clic : le formulaire reste accessible même si le bouton est recréé.
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("#open-project-form, #projects-empty-add");
  if (!trigger) return;
  event.preventDefault();
  openProjectForm();
}, true);

let assignments = [];
let grades = [];
let personalNotes = [];
let budgetEntries = [];
let budgetCategories = [];
let budgetGoals = [];
let budgetGoalContributions = [];
let editingBudgetCategoryId = null;
let editingBudgetGoalId = null;
let activeBudgetView = "operations";
let editingBudgetEntryId = null;
let editingPersonalNoteId = null;
let agendaEvents = [];
let agendaWeekOffset = 0;
let volleyMatches = [];
let projects = [];
let projectTasks = [];
let editingProjectId = null;
let activeProjectFilter = "all";
let activeVolleyView = "matches";
let activeVolleyCategory = "all";
let editingVolleyMatchId = null;
let editingVolleyScheduleId = null;
let editingGradeId = null;
let editingAssignmentId = null;
let editingAgendaEventId = null;
let weekOffset = 0;
let selectedAssignmentId = null;

const DAYLY_THEME_KEY = "dayly_theme";

function applyDaylyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  if (elements.themeToggle) {
    elements.themeToggle.setAttribute("aria-pressed", String(isDark));
    elements.themeToggle.setAttribute("aria-label", isDark ? "Activer le mode clair" : "Activer le mode sombre");
    elements.themeToggle.innerHTML = isDark
      ? '<span aria-hidden="true">☀</span><span>Mode clair</span>'
      : '<span aria-hidden="true">☾</span><span>Mode sombre</span>';
  }
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", isDark ? "#090a0c" : "#f5f4ef");
}

function initializeDaylyTheme() {
  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem(DAYLY_THEME_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    console.warn("Dayly theme preference unavailable:", error);
  }
  applyDaylyTheme(savedTheme);
}
const subjects = DEFAULT_SUBJECTS;
renderSubjects();
renderGradeSubjects();
renderAssignments();
initializeDaylyTheme();
initializeAuthentication();

elements.authForm.addEventListener("submit", handleAuthentication);
elements.openSettings.addEventListener("click", () => setMainSection("parametres"));
elements.themeToggle?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyDaylyTheme(nextTheme);
  try {
    localStorage.setItem(DAYLY_THEME_KEY, nextTheme);
  } catch (error) {
    console.warn("Dayly theme preference could not be saved:", error);
  }
});
elements.closeSettings.addEventListener("click", (event) => {
  event.preventDefault();
  setMainSection("accueil");
});
document.addEventListener("click", (event) => {
  const closeButton = event.target.closest("#close-settings");
  if (!closeButton) return;
  event.preventDefault();
  setMainSection("accueil");
});
elements.preferencesForm.addEventListener("submit", saveUserPreferences);
elements.projectCancel.addEventListener("click", closeProjectForm);
elements.projectForm.addEventListener("submit", saveProject);
elements.projectFilter.addEventListener("change", () => { activeProjectFilter = elements.projectFilter.value; renderProjects(); });
document.querySelector("#project-cancel-secondary")?.addEventListener("click", closeProjectForm);
elements.budgetToggleForm.addEventListener("click", () => openBudgetForm());
elements.budgetEmptyAdd.addEventListener("click", () => openBudgetForm());
elements.budgetCancel.addEventListener("click", closeBudgetForm);
elements.budgetType.addEventListener("change", updateBudgetCategories);
elements.budgetForm.addEventListener("submit", saveBudgetEntry);
elements.budgetFilter.addEventListener("change", renderBudgetTransactions);
elements.budgetCategoryFilter.addEventListener("change", renderBudgetTransactions);
elements.budgetSearch.addEventListener("input", renderBudgetTransactions);
elements.budgetSort.addEventListener("change", renderBudgetTransactions);
for (const tab of elements.budgetViewTabs) tab.addEventListener("click", () => setBudgetView(tab.dataset.budgetView));
elements.budgetAddCategory.addEventListener("click", () => openBudgetCategoryForm());
elements.budgetCategoryCancel.addEventListener("click", closeBudgetCategoryForm);
elements.budgetCategoryForm.addEventListener("submit", saveBudgetCategory);
elements.budgetStatPeriod.addEventListener("change", renderBudgetStatistics);
elements.budgetStatYear.addEventListener("change", renderBudgetStatistics);
elements.budgetStatMonth.addEventListener("change", renderBudgetStatistics);
elements.budgetAddGoal.addEventListener("click", () => openBudgetGoalForm());
elements.budgetEmptyGoalAdd.addEventListener("click", () => openBudgetGoalForm());
elements.budgetGoalCancel.addEventListener("click", closeBudgetGoalForm);
elements.budgetGoalForm.addEventListener("submit", saveBudgetGoal);
elements.dashboardAddAssignment.addEventListener("click", () => openForm());
elements.dashboardAddGrade.addEventListener("click", () => openGradeForm());
elements.dashboardAddEvent.addEventListener("click", () => openEventForm());
elements.dashboardAddMatch.addEventListener("click", openVolleyScheduleForm);
for (const button of document.querySelectorAll("[data-dashboard-open]")) {
  button.addEventListener("click", () => setMainSection(button.dataset.dashboardOpen));
}
elements.openGradeForm.addEventListener("click", () => openGradeForm());
elements.closeGradeForm.addEventListener("click", closeGradeForm);
elements.cancelGradeForm.addEventListener("click", closeGradeForm);
elements.gradeForm.addEventListener("submit", saveGrade);
elements.openPersonalNote.addEventListener("click", () => openPersonalNoteForm());
elements.emptyPersonalNote.addEventListener("click", () => openPersonalNoteForm());
elements.closePersonalNote.addEventListener("click", closePersonalNoteForm);
elements.cancelPersonalNote.addEventListener("click", closePersonalNoteForm);
elements.personalNoteForm.addEventListener("submit", savePersonalNote);
elements.homeworkSearch.addEventListener("input", renderAssignments);
elements.homeworkSubjectFilter.addEventListener("change", renderAssignments);
elements.homeworkStatusFilter.addEventListener("change", renderAssignments);
elements.homeworkSort.addEventListener("change", renderAssignments);
elements.openEventForm.addEventListener("click", () => openEventForm());
elements.emptyEventAdd.addEventListener("click", () => openEventForm());
elements.closeEventForm.addEventListener("click", closeEventForm);
elements.cancelEventForm.addEventListener("click", closeEventForm);
elements.eventForm.addEventListener("submit", saveAgendaEvent);
elements.agendaPreviousWeek.addEventListener("click", () => { agendaWeekOffset -= 7; renderAgenda(); });
elements.agendaNextWeek.addEventListener("click", () => { agendaWeekOffset += 7; renderAgenda(); });
elements.agendaToday.addEventListener("click", () => { agendaWeekOffset = 0; renderAgenda(); });
elements.openVolleyForm.addEventListener("click", openVolleyScheduleForm);
elements.openVolleyResult.addEventListener("click", () => openVolleyForm());
elements.closeVolleySchedule.addEventListener("click", closeVolleyScheduleForm);
elements.cancelVolleySchedule.addEventListener("click", closeVolleyScheduleForm);
elements.volleyScheduleForm.addEventListener("submit", saveScheduledVolleyMatch);
elements.emptyVolleyAdd.addEventListener("click", openVolleyScheduleForm);
elements.closeVolleyForm.addEventListener("click", closeVolleyForm);
elements.cancelVolleyForm.addEventListener("click", closeVolleyForm);
elements.volleyForm.addEventListener("submit", saveVolleyMatch);
elements.volleyCategory.addEventListener("change", updateVolleyFormFields);
for (const tab of elements.volleyViewTabs) tab.addEventListener("click", () => setVolleyView(tab.dataset.volleyView));
for (const tab of elements.volleyCategoryTabs) tab.addEventListener("click", () => setVolleyCategory(tab.dataset.volleyCategory));
for (const tab of elements.mainTabs) tab.addEventListener("click", () => setMainSection(tab.dataset.mainTab));
elements.passwordToggle.addEventListener("click", () => {
  const isVisible = elements.authPassword.type === "text";
  elements.authPassword.type = isVisible ? "password" : "text";
  elements.passwordToggle.textContent = isVisible ? "Afficher" : "Masquer";
  elements.passwordToggle.setAttribute("aria-pressed", String(!isVisible));
});
elements.authSwitch.addEventListener("click", () => {
  authMode = authMode === "login" ? "signup" : "login";
  renderAuthenticationMode();
});
elements.openSharing.addEventListener("click", () => {
  elements.sharingError.hidden = true;
  elements.sharingCode.hidden = true;
  elements.sharingOwnerTools.hidden = Boolean(viewOnlyOwnerId);
  elements.sharingRevokeTools.hidden = Boolean(viewOnlyOwnerId);
  if (!elements.sharingDialog.open) {
    if (typeof elements.sharingDialog.showModal === "function") {
      elements.sharingDialog.showModal();
    } else {
      elements.sharingDialog.setAttribute("open", "");
    }
  }
});
elements.closeSharing.addEventListener("click", () => elements.sharingDialog.close());
elements.createViewCode.addEventListener("click", createViewAccessCode);
elements.revokeViewCodes.addEventListener("click", revokeViewAccessCodes);
elements.openGuestAccess.addEventListener("click", () => { elements.guestAccessError.hidden = true; elements.guestDialog.showModal(); });
elements.closeGuest.addEventListener("click", () => elements.guestDialog.close());
elements.guestAccessForm.addEventListener("submit", activateGuestAccess);
elements.signOut.addEventListener("click", async () => {
  if (guestAccessCode) {
    localStorage.removeItem("dayly_guest_code");
    guestAccessCode = null;
    if (guestRefreshTimer) window.clearInterval(guestRefreshTimer);
    guestRefreshTimer = null;
    elements.appMain.classList.remove("is-view-only");
    elements.appMain.hidden = true;
    elements.signOut.hidden = true;
    elements.authPanel.hidden = false;
    elements.accountEmail.textContent = "";
    elements.signOut.textContent = "Déconnexion";
    return;
  }
  const { error } = await supabaseClient.auth.signOut();
  if (error) showStorageError("La déconnexion n’a pas fonctionné. Réessaie.");
});

for (const button of elements.addButtons) {
  button.addEventListener("click", () => openForm());
}

elements.closeForm.addEventListener("click", closeForm);
elements.cancelForm.addEventListener("click", closeForm);
elements.cancelDelete.addEventListener("click", () => elements.deleteDialog.close());
elements.confirmDelete.addEventListener("click", confirmDeleteAssignment);
elements.showSubjectForm.addEventListener("click", () => {
  elements.newSubjectRow.hidden = false;
  elements.newSubject.focus();
});
elements.saveSubject.addEventListener("click", addSubject);
elements.newSubject.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addSubject();
  }
});
elements.assignmentForm.addEventListener("submit", saveAssignment);
elements.previousWeek.addEventListener("click", () => {
  weekOffset -= 1;
  renderPlanning();
});
elements.nextWeek.addEventListener("click", () => {
  weekOffset += 1;
  renderPlanning();
});
elements.currentWeek.addEventListener("click", () => {
  weekOffset = 0;
  renderPlanning();
});
for (const tab of elements.viewTabs) {
  tab.addEventListener("click", () => setActiveView(tab.dataset.viewTab));
}

function isAssignment(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.subject === "string" &&
    typeof value.dueDate === "string" &&
    typeof value.isEvaluation === "boolean" &&
    (value.completed === undefined || typeof value.completed === "boolean") &&
    (value.plannedDates === undefined ||
      (Array.isArray(value.plannedDates) && value.plannedDates.every(isDateString)))
  );
}

function isDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

async function createViewAccessCode() {
  elements.sharingError.hidden = true;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  const code = Array.from(bytes, value => alphabet[value % alphabet.length]).join("");
  const { error } = await supabaseClient.from("dayly_view_invites").insert({ owner_id: currentUser.id, code });
  if (error) {
    elements.sharingError.textContent = "Impossible de créer le code : " + error.message;
    elements.sharingError.hidden = false;
    return;
  }
  elements.sharingCode.textContent = code;
  elements.sharingCode.hidden = false;
}
async function revokeViewAccessCodes() {
  if (!window.confirm("Révoquer tous les codes d'accès invités ?")) return;
  const { error } = await supabaseClient.from("dayly_view_invites").delete().eq("owner_id", currentUser.id);
  if (error) {
    elements.sharingError.textContent = "Impossible de révoquer les codes : " + error.message;
    elements.sharingError.hidden = false;
    return;
  }
  elements.sharingCode.hidden = true;
  elements.sharingCode.textContent = "";
  elements.sharingError.textContent = "Tous les codes ont été révoqués.";
  elements.sharingError.hidden = false;
}
async function activateGuestAccess(event) {
  event.preventDefault();
  elements.guestAccessError.hidden = true;
  const code = elements.guestAccessCode.value.trim().toUpperCase().replace(/\s+/g, "");
  const { data, error } = await supabaseClient.rpc("get_dayly_guest_data", { invite_code: code });
  if (error || !data) {
    elements.guestAccessError.textContent = "Code invalide ou révoqué. Vérifie-le puis réessaie.";
    elements.guestAccessError.hidden = false;
    return;
  }
  guestAccessCode = code;
  localStorage.setItem("dayly_guest_code", code);
  elements.guestDialog.close();
  await showGuestWorkspace(data);
}
async function showGuestWorkspace(data) {
  if (!guestRefreshTimer) guestRefreshTimer = window.setInterval(() => { if (guestAccessCode) void refreshGuestWorkspace(); }, 30000);
  currentUser = null;
  viewOnlyOwnerId = "guest";
  activeDataOwnerId = null;
  assignments = (data.assignments ?? []).map(row => ({
    id: row.id, title: row.title, subject: row.subject, dueDate: row.due_date,
    isEvaluation: row.is_evaluation, completed: row.completed === true,
    completedAt: row.completed_at ?? null,
    plannedDates: row.planned_dates ?? []
  }));
  grades = data.grades ?? [];
  personalNotes = data.personal_notes ?? [];
  agendaEvents = data.agenda_events ?? [];
  volleyMatches = data.volley_matches ?? [];
  projects = data.projects ?? [];
  projectTasks = data.project_tasks ?? [];
  budgetEntries = data.budget_entries ?? [];
  budgetCategories = data.budget_categories ?? [];
  budgetGoals = data.budget_goals ?? [];
  budgetGoalContributions = data.budget_goal_contributions ?? [];
  elements.authPanel.hidden = true;
  elements.appMain.hidden = false;
  elements.signOut.hidden = false;
  elements.signOut.textContent = "Quitter l'accès invité";
  elements.accountEmail.textContent = "Consultation invitée";
  elements.openSharing.hidden = true;
  elements.openSettings.hidden = true;
  elements.appMain.classList.add("is-view-only");
  setMainSection("accueil");
  renderAssignments();
  renderGradeSubjects();
  renderGrades();
  renderPersonalNotes();
  renderAgenda();
  renderVolley();
  renderProjects();
  if (window.setGuestTasksObjectives) window.setGuestTasksObjectives(data);
}
async function refreshGuestWorkspace() {
  const { data, error } = await supabaseClient.rpc("get_dayly_guest_data", { invite_code: guestAccessCode });
  if (error || !data) {
    localStorage.removeItem("dayly_guest_code");
    guestAccessCode = null;
    elements.appMain.hidden = true;
    elements.signOut.hidden = true;
    elements.authPanel.hidden = false;
    elements.authError.textContent = "Cet accès invité a été révoqué ou le code n'est plus valide.";
    elements.authError.hidden = false;
    return;
  }
  await showGuestWorkspace(data);
}

function showStorageError(message) {
  elements.storageNotice.textContent = message;
  elements.storageNotice.hidden = false;
}


const formatEuro = value => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
const budgetDateParts = value => { const [y,m,d] = value.split("-").map(Number); return { year:y, month:m, day:d }; };

async function loadBudgetData() {
  // Les opérations et catégories sont le cœur du Budget : les objectifs ne doivent
  // jamais empêcher leur affichage si leur migration facultative est absente.
  const [entryResult, categoryResult] = await Promise.all([
    supabaseClient.from("budget_entries").select("id,type,category,amount,description,entry_date,created_at").eq("user_id", activeDataOwnerId).order("entry_date", { ascending: false }).order("created_at", { ascending: false }),
    supabaseClient.from("budget_categories").select("id,type,name,color,icon,budget_amount,created_at").eq("user_id", activeDataOwnerId).order("name")
  ]);
  if (entryResult.error || categoryResult.error) {
    const failed = entryResult.error
      ? { label: "opérations (budget_entries)", error: entryResult.error }
      : { label: "catégories (budget_categories)", error: categoryResult.error };
    showStorageError("Chargement du Budget impossible — " + failed.label + " : " + failed.error.message);
    console.error("Dayly Budget loading error:", failed.label, failed.error);
    return;
  }
  budgetEntries = entryResult.data ?? [];
  budgetCategories = categoryResult.data ?? [];

  // Les objectifs et leur historique sont chargés indépendamment.
  const [goalResult, contributionResult] = await Promise.all([
    supabaseClient.from("budget_goals").select("id,name,target_amount,saved_amount,target_date,created_at").eq("user_id", activeDataOwnerId).order("created_at", { ascending: false }),
    supabaseClient.from("budget_goal_contributions").select("id,goal_id,amount,created_at").eq("user_id", activeDataOwnerId).order("created_at", { ascending: false })
  ]);
  budgetGoals = goalResult.error ? [] : (goalResult.data ?? []);
  budgetGoalContributions = contributionResult.error ? [] : (contributionResult.data ?? []);
  if (goalResult.error || contributionResult.error) {
    console.warn("Dayly Budget: objectifs ou historique indisponibles.", goalResult.error || contributionResult.error);
  }

  // Les rubriques sont indépendantes du type d'opération : une même rubrique
  // peut accueillir des revenus et des dépenses.
  const known = new Set(budgetCategories.map(item => item.name.toLocaleLowerCase("fr")));
  const toCreate = [];
  for (const item of budgetEntries.map(entry => ({name:entry.category}))) {
    const key = item.name.toLocaleLowerCase("fr");
    if (!known.has(key)) { known.add(key); toCreate.push({ user_id: currentUser.id, type:"expense", name:item.name }); }
  }
  if (toCreate.length) {
    const { data, error } = await supabaseClient.from("budget_categories").insert(toCreate).select("id,type,name,color,icon,budget_amount,created_at");
    if (error) {
      showStorageError("Les opérations sont chargées, mais certaines catégories n'ont pas pu être recréées : " + error.message);
      console.error("Dayly Budget category recovery error:", error);
    } else budgetCategories = [...budgetCategories, ...(data ?? [])];
  }
  renderBudget();
}

function setBudgetView(view) {
  activeBudgetView = view;
  const panels = { operations: elements.budgetOperationsPanel, categories: elements.budgetCategoriesPanel, statistics: elements.budgetStatisticsPanel, goals: elements.budgetGoalsPanel };
  for (const [name,panel] of Object.entries(panels)) panel.hidden = name !== view;
  for (const tab of elements.budgetViewTabs) {
    const active = tab.dataset.budgetView === view;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-pressed", String(active));
  }
  if (view === "categories") renderBudgetCategories();
  if (view === "statistics") renderBudgetStatistics();
  if (view === "goals") renderBudgetGoals();
}

function updateBudgetCategories() {
  const categories = budgetCategories.slice().sort((a,b)=>a.name.localeCompare(b.name,"fr"));
  const previous = elements.budgetCategory.value;
  elements.budgetCategory.replaceChildren();
  for (const category of categories) {
    const option = document.createElement("option"); option.value = category.name; option.textContent = category.name;
    elements.budgetCategory.append(option);
  }
  if (categories.some(item => item.name === previous)) elements.budgetCategory.value = previous;
  else if (categories[0]) elements.budgetCategory.value = categories[0].name;
  elements.budgetCategory.disabled = categories.length === 0;
  if (!categories.length) {
    const option = document.createElement("option"); option.value = ""; option.textContent = "Crée d'abord une catégorie";
    elements.budgetCategory.append(option);
  }
}

function openBudgetForm(entry = null) {
  if (viewOnlyOwnerId) return;
  editingBudgetEntryId = entry?.id ?? null;
  elements.budgetForm.reset();
  elements.budgetFormTitle.textContent = entry ? "Modifier l'opération" : "Ajouter une opération";
  elements.budgetType.value = entry?.type ?? "expense";
  updateBudgetCategories();
  elements.budgetCategory.value = entry?.category ?? elements.budgetCategory.value;
  elements.budgetAmount.value = entry?.amount ?? "";
  elements.budgetDate.value = entry?.entry_date ?? toIsoDate(new Date());
  elements.budgetDescription.value = entry?.description ?? "";
  elements.budgetError.hidden = true;
  elements.budgetForm.hidden = false;
  elements.budgetToggleForm.hidden = true;
  if (activeBudgetView !== "operations") setBudgetView("operations");
  if (!budgetCategories.length) {
    elements.budgetError.textContent = "Crée d'abord une rubrique dans l'onglet Rubriques.";
    elements.budgetError.hidden = false;
  }
  elements.budgetAmount.focus();
}
function closeBudgetForm() {
  elements.budgetForm.hidden = true; elements.budgetToggleForm.hidden = false;
  editingBudgetEntryId = null; elements.budgetForm.reset();
}

async function saveBudgetEntry(event) {
  event.preventDefault();
  if (!currentUser || viewOnlyOwnerId) return;
  const amount = Number(elements.budgetAmount.value), type = elements.budgetType.value;
  const category = elements.budgetCategory.value, entryDate = elements.budgetDate.value;
  if (!Number.isFinite(amount) || amount <= 0 || !entryDate || !budgetCategories.some(item => item.name === category)) {
    elements.budgetError.textContent = "Vérifie le montant, la date et la rubrique. Crée une rubrique si nécessaire.";
    elements.budgetError.hidden = false; return;
  }
  elements.budgetSubmit.disabled = true;
  const payload = { type, category, amount: Math.round(amount*100)/100, description:elements.budgetDescription.value.trim(), entry_date:entryDate, user_id:currentUser.id };
  const result = editingBudgetEntryId
    ? await supabaseClient.from("budget_entries").update(payload).eq("id",editingBudgetEntryId).eq("user_id",currentUser.id).select("id,type,category,amount,description,entry_date,created_at").single()
    : await supabaseClient.from("budget_entries").insert(payload).select("id,type,category,amount,description,entry_date,created_at").single();
  elements.budgetSubmit.disabled = false;
  if (result.error) { elements.budgetError.textContent = "Impossible d'enregistrer : " + result.error.message; elements.budgetError.hidden = false; return; }
  if (editingBudgetEntryId) budgetEntries = budgetEntries.map(item => item.id === editingBudgetEntryId ? result.data : item);
  else budgetEntries.unshift(result.data);
  closeBudgetForm(); renderBudget();
}
async function duplicateBudgetEntry(entry){
  if(!currentUser||viewOnlyOwnerId)return;
  const payload={user_id:currentUser.id,type:entry.type,category:entry.category,amount:entry.amount,description:entry.description||"",entry_date:toIsoDate(new Date())};
  const {data,error}=await supabaseClient.from("budget_entries").insert(payload).select("id,type,category,amount,description,entry_date,created_at").single();
  if(error){showStorageError("Impossible de dupliquer cette opération : "+error.message);return;}
  budgetEntries.unshift(data);renderBudget();
}
async function deleteBudgetEntry(id) {
  const entry = budgetEntries.find(item => item.id === id);
  if (!entry || !window.confirm("Supprimer cette opération ?")) return;
  const { data,error } = await supabaseClient.from("budget_entries").delete().eq("id",id).eq("user_id",currentUser.id).select("id");
  if (error || !data?.length) { showStorageError("La suppression a échoué. " + (error?.message ?? "")); return; }
  budgetEntries = budgetEntries.filter(item => item.id !== id); renderBudget();
}
function renderBudget() {
  if (!elements.budgetTransactions) return;
  const income = budgetEntries.filter(x=>x.type==="income").reduce((s,x)=>s+Number(x.amount),0);
  const expense = budgetEntries.filter(x=>x.type==="expense").reduce((s,x)=>s+Number(x.amount),0);
  elements.budgetBalance.textContent = formatEuro(income-expense);
  elements.budgetIncomeTotal.textContent = formatEuro(income);
  elements.budgetExpenseTotal.textContent = formatEuro(expense);
  updateBudgetCategories(); renderBudgetCategoryFilter(); renderBudgetTransactions();
  renderBudgetCategories(); renderBudgetStatistics(); renderBudgetGoals();
}
function renderBudgetCategoryFilter() {
  const selected = elements.budgetCategoryFilter.value;
  elements.budgetCategoryFilter.replaceChildren();
  const all = document.createElement("option"); all.value="all"; all.textContent="Toutes"; elements.budgetCategoryFilter.append(all);
  for (const item of budgetCategories) {
    const option=document.createElement("option"); option.value=item.name; option.textContent=item.name; elements.budgetCategoryFilter.append(option);
  }
  elements.budgetCategoryFilter.value = [...elements.budgetCategoryFilter.options].some(o=>o.value===selected) ? selected : "all";
}
function renderBudgetTransactions() {
  const typeFilter=elements.budgetFilter.value, categoryFilter=elements.budgetCategoryFilter.value;
  const search=(elements.budgetSearch?.value??"").trim().toLocaleLowerCase("fr");
  const entries=budgetEntries.filter(item=>(typeFilter==="all"||item.type===typeFilter)&&(categoryFilter==="all"||item.category===categoryFilter)&&(!search||[item.description,item.category].some(value=>(value??"").toLocaleLowerCase("fr").includes(search))));
  const sort=elements.budgetSort?.value??"newest";
  entries.sort((a,b)=>sort==="oldest"?a.entry_date.localeCompare(b.entry_date):sort==="amount-desc"?Number(b.amount)-Number(a.amount):sort==="amount-asc"?Number(a.amount)-Number(b.amount):b.entry_date.localeCompare(a.entry_date)||String(b.created_at??"").localeCompare(String(a.created_at??"")));
  elements.budgetTransactions.replaceChildren();
  elements.budgetEntryCount.textContent=entries.length+(entries.length===1?" opération":" opérations");
  elements.budgetEmpty.hidden=entries.length>0;
  for (const entry of entries) {
    const row=document.createElement("article"); row.className="budget-entry "+(entry.type==="income"?"is-income":"is-expense");
    const marker=document.createElement("span"); marker.className="budget-entry-marker"; marker.textContent=entry.type==="income"?"+":"−";
    const categoryStyle=budgetCategories.find(c=>c.name===entry.category); if(categoryStyle?.color)marker.style.background=categoryStyle.color+"22"; if(categoryStyle?.color)marker.style.color=categoryStyle.color;
    const details=document.createElement("div"); details.className="budget-entry-details";
    const title=document.createElement("strong"); title.textContent=entry.description||entry.category;
    const meta=document.createElement("span"); meta.textContent=entry.category+" · "+formatDate(entry.entry_date); details.append(title,meta);
    const amount=document.createElement("strong"); amount.className="budget-entry-amount"; amount.textContent=(entry.type==="income"?"+":"−")+formatEuro(entry.amount);
    const actions=document.createElement("div"); actions.className="budget-entry-actions";
    if(currentUser&&!viewOnlyOwnerId) {
      const edit=document.createElement("button"); edit.type="button"; edit.className="edit-item"; edit.textContent="✎"; edit.setAttribute("aria-label","Modifier l'opération");
      edit.addEventListener("click",()=>openBudgetForm(entry));
      const duplicate=document.createElement("button"); duplicate.type="button"; duplicate.className="duplicate-item"; duplicate.setAttribute("aria-label","Dupliquer l’opération"); duplicate.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/></svg>'; duplicate.addEventListener("click",()=>duplicateBudgetEntry(entry));
      const remove=document.createElement("button"); remove.type="button"; remove.className="delete-item"; remove.setAttribute("aria-label","Supprimer l'opération");
      remove.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>';
      remove.addEventListener("click",()=>deleteBudgetEntry(entry.id)); actions.append(edit,duplicate,remove);
    }
    row.append(marker,details,amount,actions); elements.budgetTransactions.append(row);
  }
  if(viewOnlyOwnerId){elements.budgetToggleForm.hidden=true;elements.budgetEmptyAdd.hidden=true;}
}

function openBudgetCategoryForm(category=null) {
  if(viewOnlyOwnerId)return;
  editingBudgetCategoryId=category?.id??null; elements.budgetCategoryForm.reset();
  elements.budgetCategoryFormTitle.textContent=category?"Modifier la rubrique":"Nouvelle rubrique";
  elements.budgetCategoryName.value=category?.name??"";
  elements.budgetCategoryColor.value=category?.color??"#8da77b"; elements.budgetCategoryIcon.value=category?.icon??"●";
  elements.budgetCategoryBudget.value=category?.budget_amount??"0";
  elements.budgetCategoryError.hidden=true; elements.budgetCategoryForm.hidden=false; elements.budgetCategoryName.focus();
}
function closeBudgetCategoryForm(){elements.budgetCategoryForm.hidden=true;editingBudgetCategoryId=null;elements.budgetCategoryForm.reset();}
async function saveBudgetCategory(event) {
  event.preventDefault(); if(!currentUser||viewOnlyOwnerId)return;
  const name=elements.budgetCategoryName.value.trim(), color=elements.budgetCategoryColor.value, icon=elements.budgetCategoryIcon.value, budgetAmount=Number(elements.budgetCategoryBudget.value||0);
  if(!Number.isFinite(budgetAmount)||budgetAmount<0){elements.budgetCategoryError.textContent="Le budget doit être un montant positif ou nul.";elements.budgetCategoryError.hidden=false;return;}
  if(!name){elements.budgetCategoryError.textContent="Donne un nom à la catégorie.";elements.budgetCategoryError.hidden=false;return;}
  if(budgetCategories.some(c=>c.name.toLocaleLowerCase("fr")===name.toLocaleLowerCase("fr")&&c.id!==editingBudgetCategoryId)){
    elements.budgetCategoryError.textContent="Cette rubrique existe déjà.";elements.budgetCategoryError.hidden=false;return;
  }
  elements.budgetCategorySubmit.disabled=true;
  const payload={name,type:"expense",color,icon,budget_amount:Math.round(budgetAmount*100)/100,user_id:currentUser.id};
  let result;
  if(editingBudgetCategoryId) {
    result=await supabaseClient.rpc("rename_budget_rubric",{
      p_rubric_id:String(editingBudgetCategoryId),
      p_new_name:name,
      p_color:color,
      p_icon:icon,
      p_budget_amount:payload.budget_amount
    });
  } else {
    result=await supabaseClient.from("budget_categories").insert(payload).select("id,type,name,color,icon,budget_amount,created_at").single();
  }
  elements.budgetCategorySubmit.disabled=false;
  if(result.error){elements.budgetCategoryError.textContent="Impossible d'enregistrer : "+result.error.message;elements.budgetCategoryError.hidden=false;return;}
  if(editingBudgetCategoryId) {
    const old=budgetCategories.find(c=>c.id===editingBudgetCategoryId);
    const updated=Array.isArray(result.data)?result.data[0]:result.data;
    if(!updated){elements.budgetCategoryError.textContent="La rubrique n'a pas été renvoyée par la base de données. Recharge la page avant de réessayer.";elements.budgetCategoryError.hidden=false;return;}
    budgetCategories=budgetCategories.map(c=>c.id===editingBudgetCategoryId?updated:c);
    if(old&&old.name!==name)budgetEntries=budgetEntries.map(e=>e.category===old.name?{...e,category:name}:e);
  } else budgetCategories.push(result.data);
  closeBudgetCategoryForm();renderBudget();
}
async function deleteBudgetCategory(id) {
  const category=budgetCategories.find(c=>c.id===id); if(!category)return;
  if(budgetEntries.some(e=>e.category===category.name)){window.alert("Cette rubrique contient des opérations. Modifie ou supprime d'abord ces opérations.");return;}
  if(!window.confirm("Supprimer la catégorie « "+category.name+" » ?"))return;
  const {error}=await supabaseClient.from("budget_categories").delete().eq("id",id).eq("user_id",currentUser.id);
  if(error){showStorageError("Impossible de supprimer la catégorie : "+error.message);return;}
  budgetCategories=budgetCategories.filter(c=>c.id!==id);renderBudget();
}
function renderBudgetCategories() {
  const container=elements.budgetRubriques;
  if(!container)return;
  container.replaceChildren();
  const list=budgetCategories.slice().sort((a,b)=>a.name.localeCompare(b.name,"fr"));
  if(!list.length){
    const empty=document.createElement("p");empty.className="budget-category-empty";
    empty.textContent="Aucune rubrique pour le moment. Crée ta première enveloppe de budget.";
    container.append(empty);
  }
  for(const category of list) {
    const row=document.createElement("article");row.className="budget-category-row";
    const label=document.createElement("div");label.className="budget-category-label";
    const name=document.createElement("strong");name.textContent=category.name;
    const categoryEntries=budgetEntries.filter(e=>e.category===category.name);
    const expenses=categoryEntries.filter(e=>e.type==="expense");
    const income=categoryEntries.filter(e=>e.type==="income");
    const spent=expenses.reduce((sum,e)=>sum+Number(e.amount),0);
    const received=income.reduce((sum,e)=>sum+Number(e.amount),0);
    const opening=Number(category.budget_amount)||0;
    const available=opening+received-spent;
    const sub=document.createElement("span");
    sub.textContent=expenses.length+" dépense(s) · "+formatEuro(spent)+" dépensés"+(income.length?" · "+formatEuro(received)+" de revenus liés":"");
    const icon=document.createElement("span");icon.className="budget-category-icon";icon.textContent=category.icon||"●";icon.style.background=(category.color||"#8da77b")+"22";icon.style.color=category.color||"#8da77b";
    const availableLine=document.createElement("span");availableLine.className="budget-category-available";availableLine.textContent="Disponible : "+formatEuro(available);
    const progress=document.createElement("div");progress.className="budget-category-progress";
    const fill=document.createElement("span");fill.style.width=(opening>0?Math.max(0,Math.min(100,available/opening*100)):0)+"%";fill.style.background=category.color||"#8da77b";progress.append(fill);
    const shareText=document.createElement("span");shareText.className="budget-category-share";shareText.textContent="Budget attribué : "+formatEuro(opening)+" · "+categoryEntries.length+" opération(s)";
    label.append(icon,name,sub,availableLine,progress,shareText);
    const actions=document.createElement("div");actions.className="budget-category-actions";
    const view=document.createElement("button");view.type="button";view.className="budget-category-view";view.textContent="Voir les opérations";
    view.addEventListener("click",()=>{elements.budgetFilter.value="all";elements.budgetCategoryFilter.value=category.name;setBudgetView("operations");renderBudgetTransactions();});
    actions.append(view);
    if(currentUser&&!viewOnlyOwnerId){
      const edit=document.createElement("button");edit.type="button";edit.className="edit-item";edit.textContent="✎";edit.setAttribute("aria-label","Modifier "+category.name);edit.addEventListener("click",()=>openBudgetCategoryForm(category));
      const remove=document.createElement("button");remove.type="button";remove.className="delete-item";remove.setAttribute("aria-label","Supprimer "+category.name);remove.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>';remove.addEventListener("click",()=>deleteBudgetCategory(category.id));
      actions.append(edit,remove);
    }
    row.append(label,actions);container.append(row);
  }
  if(viewOnlyOwnerId)elements.budgetAddCategory.hidden=true;
}

function renderBudgetStatistics() {
  if(!elements.budgetStatChart)return;
  const years=[...new Set(budgetEntries.map(e=>budgetDateParts(e.entry_date).year))].sort((a,b)=>b-a);
  const currentYear=new Date().getFullYear(); if(!years.includes(currentYear))years.unshift(currentYear);
  const selectedYear=Number(elements.budgetStatYear.value)||currentYear;
  const selectedMonth=Number(elements.budgetStatMonth.value)||new Date().getMonth()+1;
  elements.budgetStatYear.replaceChildren();for(const year of years){const o=document.createElement("option");o.value=year;o.textContent=year;elements.budgetStatYear.append(o);}
  elements.budgetStatYear.value=String(years.includes(selectedYear)?selectedYear:currentYear);
  if(!elements.budgetStatMonth.options.length){for(let m=1;m<=12;m++){const o=document.createElement("option");o.value=m;o.textContent=new Intl.DateTimeFormat("fr-FR",{month:"long"}).format(new Date(2020,m-1,1));elements.budgetStatMonth.append(o);}}
  elements.budgetStatMonth.value=String(selectedMonth);
  const period=elements.budgetStatPeriod.value;elements.budgetStatMonthWrap.hidden=period==="year";
  const selected=budgetEntries.filter(e=>{const p=budgetDateParts(e.entry_date);return p.year===Number(elements.budgetStatYear.value)&&(period==="year"||p.month===Number(elements.budgetStatMonth.value));});
  const income=selected.filter(e=>e.type==="income").reduce((s,e)=>s+Number(e.amount),0);
  const expense=selected.filter(e=>e.type==="expense").reduce((s,e)=>s+Number(e.amount),0);
  elements.budgetStatIncome.textContent=formatEuro(income);elements.budgetStatExpense.textContent=formatEuro(expense);elements.budgetStatBalance.textContent=formatEuro(income-expense);
  elements.budgetStatChartTitle.textContent=period==="year"?"Détail des 12 mois":"Détail des jours du mois";
  elements.budgetStatChart.replaceChildren();
  const count=period==="year"?12:new Date(Number(elements.budgetStatYear.value),Number(elements.budgetStatMonth.value),0).getDate();
  const points=Array.from({length:count},(_,i)=>({label:period==="year"?new Intl.DateTimeFormat("fr-FR",{month:"short"}).format(new Date(2020,i,1)):String(i+1),income:0,expense:0}));
  for(const e of selected){const p=budgetDateParts(e.entry_date);const index=period==="year"?p.month-1:p.day-1;points[index][e.type]+=Number(e.amount);}
  const max=Math.max(1,...points.flatMap(p=>[p.income,p.expense]));
  for(const point of points){
    const group=document.createElement("div");group.className="budget-stat-bar-group";
    const bars=document.createElement("div");bars.className="budget-stat-bars";
    for(const [kind,value] of [["income",point.income],["expense",point.expense]]){const bar=document.createElement("span");bar.className="budget-stat-bar "+kind;bar.style.height=Math.max(value?3:0,value/max*100)+"%";bar.title=(kind==="income"?"Revenus":"Dépenses")+" : "+formatEuro(value);bars.append(bar);}
    const label=document.createElement("small");label.textContent=point.label;group.append(bars,label);elements.budgetStatChart.append(group);
  }
  if(elements.budgetStatBalanceChart){
    elements.budgetStatBalanceChart.replaceChildren();
    const periodStart=period==="year"?String(elements.budgetStatYear.value)+"-01-01":String(elements.budgetStatYear.value)+"-"+String(elements.budgetStatMonth.value).padStart(2,"0")+"-01";
    let running=budgetEntries.filter(entry=>entry.entry_date<periodStart).reduce((sum,entry)=>sum+(entry.type==="income"?1:-1)*Number(entry.amount),0);
    const balances=points.map(point=>(running+=point.income-point.expense));
    const balanceMax=Math.max(1,...balances.map(value=>Math.abs(value)));
    balances.forEach((value,index)=>{const group=document.createElement("div");group.className="budget-balance-point";const bar=document.createElement("span");bar.className=value>=0?"positive":"negative";bar.style.height=Math.max(Math.abs(value)?3:0,Math.abs(value)/balanceMax*100)+"%";bar.title=points[index].label+" · "+formatEuro(value);const label=document.createElement("small");label.textContent=points[index].label;group.append(bar,label);elements.budgetStatBalanceChart.append(group);});
  }
  const byCategory=new Map();for(const e of selected.filter(x=>x.type==="expense"))byCategory.set(e.category,(byCategory.get(e.category)||0)+Number(e.amount));
  elements.budgetStatCategoryList.replaceChildren();
  const cats=[...byCategory.entries()].sort((a,b)=>b[1]-a[1]);
   const expenseTotal=selected.filter(e=>e.type==="expense").reduce((sum,e)=>sum+Number(e.amount),0);
  if(!cats.length){const empty=document.createElement("p");empty.className="budget-category-empty";empty.textContent="Aucune dépense sur cette période.";elements.budgetStatCategoryList.append(empty);}
  for(const [name,total] of cats){const row=document.createElement("div");row.className="budget-stat-category-row";const label=document.createElement("span");label.textContent=name+" · "+(expenseTotal?Math.round(total/expenseTotal*100):0)+" %";const amount=document.createElement("strong");amount.textContent=formatEuro(total);row.append(label,amount);elements.budgetStatCategoryList.append(row);}
}

function openBudgetGoalForm(goal=null){
  if(viewOnlyOwnerId)return;editingBudgetGoalId=goal?.id??null;elements.budgetGoalForm.reset();
  elements.budgetGoalFormTitle.textContent=goal?"Modifier l'objectif":"Nouvel objectif";
  elements.budgetGoalName.value=goal?.name??"";elements.budgetGoalTarget.value=goal?.target_amount??"";
  elements.budgetGoalSaved.value=goal?.saved_amount??0;elements.budgetGoalDate.value=goal?.target_date??"";
  elements.budgetGoalError.hidden=true;elements.budgetGoalForm.hidden=false;elements.budgetGoalName.focus();
}
function closeBudgetGoalForm(){elements.budgetGoalForm.hidden=true;editingBudgetGoalId=null;elements.budgetGoalForm.reset();}
async function saveBudgetGoal(event){
  event.preventDefault();if(!currentUser||viewOnlyOwnerId)return;
  const name=elements.budgetGoalName.value.trim(),target=Number(elements.budgetGoalTarget.value),saved=Number(elements.budgetGoalSaved.value),date=elements.budgetGoalDate.value||null;
  if(!name||!Number.isFinite(target)||target<=0||!Number.isFinite(saved)||saved<0||saved>target){elements.budgetGoalError.textContent="Vérifie le nom et les montants : la somme déjà économisée ne peut pas dépasser le montant cible.";elements.budgetGoalError.hidden=false;return;}
  elements.budgetGoalSubmit.disabled=true;const payload={name,target_amount:Math.round(target*100)/100,saved_amount:Math.round(saved*100)/100,target_date:date,user_id:currentUser.id};
  const result=editingBudgetGoalId?await supabaseClient.from("budget_goals").update(payload).eq("id",editingBudgetGoalId).eq("user_id",currentUser.id).select("id,name,target_amount,saved_amount,target_date,created_at").single():await supabaseClient.from("budget_goals").insert(payload).select("id,name,target_amount,saved_amount,target_date,created_at").single();
  elements.budgetGoalSubmit.disabled=false;if(result.error){elements.budgetGoalError.textContent="Impossible d'enregistrer : "+result.error.message;elements.budgetGoalError.hidden=false;return;}
  if(editingBudgetGoalId)budgetGoals=budgetGoals.map(g=>g.id===editingBudgetGoalId?result.data:g);else budgetGoals.unshift(result.data);
  closeBudgetGoalForm();renderBudgetGoals();
}
async function deleteBudgetGoal(id){
  if(!window.confirm("Supprimer cet objectif ?"))return;
  const {error}=await supabaseClient.from("budget_goals").delete().eq("id",id).eq("user_id",currentUser.id);
  if(error){showStorageError("Impossible de supprimer l'objectif : "+error.message);return;}
  budgetGoals=budgetGoals.filter(g=>g.id!==id);renderBudgetGoals();
}
function renderBudgetGoals(){
  if(!elements.budgetGoalsList)return;
  elements.budgetGoalsList.replaceChildren();elements.budgetGoalsEmpty.hidden=budgetGoals.length>0;
  const today=new Date();today.setHours(0,0,0,0);
  for(const goal of budgetGoals){
    const card=document.createElement("article");card.className="budget-goal-card";
    const head=document.createElement("div");head.className="budget-goal-head";
    const name=document.createElement("h3");name.textContent=goal.name;
    const remaining=Math.max(0,Number(goal.target_amount)-Number(goal.saved_amount));
    const percent=Math.min(100,Math.round(Number(goal.saved_amount)/Number(goal.target_amount)*100));
    const amount=document.createElement("strong");amount.textContent=percent+" %";head.append(name,amount);
    const track=document.createElement("div");track.className="budget-goal-track";
    const fill=document.createElement("span");fill.style.width=percent+"%";track.append(fill);
    const detail=document.createElement("p");detail.textContent=formatEuro(goal.saved_amount)+" économisés sur "+formatEuro(goal.target_amount)+(goal.target_date?" · échéance "+formatDate(goal.target_date):"");
    const remainingLine=document.createElement("p");remainingLine.className="budget-goal-remaining";remainingLine.textContent=remaining>0?"Encore "+formatEuro(remaining)+" à économiser":"Objectif atteint !";
    const status=document.createElement("span");status.className="budget-goal-status";let statusText="En cours",statusClass="in-progress";
    if(remaining<=0){statusText="Atteint";statusClass="achieved";}else if(goal.target_date&&new Date(goal.target_date+"T00:00:00")<today){statusText="En retard";statusClass="late";}
    status.textContent=statusText;status.classList.add(statusClass);
    const estimate=document.createElement("p");estimate.className="budget-goal-estimate";
    if(remaining>0&&goal.target_date){const days=Math.max(0,Math.ceil((new Date(goal.target_date+"T00:00:00")-today)/86400000));const months=Math.max(1,Math.ceil(days/30));estimate.textContent="À mettre de côté : environ "+formatEuro(remaining/months)+" / mois";}
    else if(remaining<=0)estimate.textContent="Tu as atteint ton objectif.";else estimate.textContent="Ajoute une date cible pour estimer l'effort mensuel.";
    const actions=document.createElement("div");actions.className="budget-goal-actions";
    if(currentUser&&!viewOnlyOwnerId){
      const addMoney=document.createElement("button");addMoney.type="button";addMoney.className="budget-goal-add-money";addMoney.textContent="+ Ajouter de l'argent";addMoney.disabled=remaining<=0;addMoney.addEventListener("click",()=>{amountForm.hidden=!amountForm.hidden;if(!amountForm.hidden)amountInput.focus();});
      const edit=document.createElement("button");edit.type="button";edit.className="edit-item";edit.textContent="✎";edit.setAttribute("aria-label","Modifier "+goal.name);edit.addEventListener("click",()=>openBudgetGoalForm(goal));
      const remove=document.createElement("button");remove.type="button";remove.className="delete-item";remove.setAttribute("aria-label","Supprimer "+goal.name);remove.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>';remove.addEventListener("click",()=>deleteBudgetGoal(goal.id));actions.append(addMoney,edit,remove);
    }
    const amountForm=document.createElement("form");amountForm.className="budget-goal-contribution";amountForm.hidden=true;
    const amountInput=document.createElement("input");amountInput.type="number";amountInput.min="0.01";amountInput.step="0.01";amountInput.max=String(remaining);amountInput.placeholder="Montant en €";amountInput.setAttribute("aria-label","Somme à ajouter pour "+goal.name);amountInput.required=true;
    const amountSubmit=document.createElement("button");amountSubmit.type="submit";amountSubmit.className="primary-button";amountSubmit.textContent="Valider";amountForm.append(amountInput,amountSubmit);
    amountForm.addEventListener("submit",async event=>{event.preventDefault();const addition=Math.round(Number(amountInput.value)*100)/100;if(!Number.isFinite(addition)||addition<=0||addition>remaining){amountInput.setCustomValidity("Le montant doit être positif et ne pas dépasser le montant restant.");amountInput.reportValidity();return;}amountInput.setCustomValidity("");amountSubmit.disabled=true;const {data,error}=await supabaseClient.rpc("add_budget_goal_contribution",{p_goal_id:goal.id,p_amount:addition});amountSubmit.disabled=false;if(error){showStorageError("Impossible d'ajouter cette somme : "+error.message+" Vérifie que la migration Budget a été exécutée.");return;}if(data?.goal)budgetGoals=budgetGoals.map(item=>item.id===goal.id?data.goal:item);if(data?.contribution)budgetGoalContributions.unshift(data.contribution);renderBudgetGoals();});
    card.append(head,status,track,detail,remainingLine,estimate,actions,amountForm);elements.budgetGoalsList.append(card);
  }
  if(elements.budgetGoalHistory){elements.budgetGoalHistory.replaceChildren();const history=budgetGoalContributions.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));if(!history.length){const empty=document.createElement("p");empty.className="budget-category-empty";empty.textContent="Aucune contribution enregistrée pour le moment.";elements.budgetGoalHistory.append(empty);}for(const item of history.slice(0,30)){const row=document.createElement("div");row.className="budget-goal-history-row";const goal=budgetGoals.find(g=>g.id===item.goal_id);const label=document.createElement("span");label.textContent=(goal?.name??"Objectif supprimé")+" · "+new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(item.created_at));const value=document.createElement("strong");value.textContent="+"+formatEuro(item.amount);row.append(label,value);elements.budgetGoalHistory.append(row);}}
  if(viewOnlyOwnerId){elements.budgetAddGoal.hidden=true;elements.budgetEmptyGoalAdd.hidden=true;}
}
async function loadPersonalNotes() {
  const { data, error } = await supabaseClient.from("personal_notes")
    .select("id,title,content,color,created_at,updated_at")
    .eq("user_id", activeDataOwnerId).order("updated_at", { ascending: false });
  if (error) {
    showStorageError("Impossible de charger le bloc-notes. Vérifie que tu as exécuté le SQL du bloc-notes.");
    console.error(error);
    return;
  }
  personalNotes = data ?? [];
  renderPersonalNotes();
}
function renderPersonalNotes() {
  if (!elements.personalNotesList) return;
  elements.personalNotesList.replaceChildren();
  elements.personalNoteCount.textContent = personalNotes.length + (personalNotes.length === 1 ? " note" : " notes");
  elements.personalNotesEmpty.hidden = personalNotes.length > 0;
  for (const note of personalNotes) {
    const card = document.createElement("article");
    card.className = "personal-note-card note-" + (note.color || "blue");
    const heading = document.createElement("div");
    heading.className = "personal-note-card-heading";
    const title = document.createElement("h2");
    title.textContent = note.title;
    const date = document.createElement("time");
    date.textContent = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(note.updated_at || note.created_at));
    heading.append(title, date);
    const body = document.createElement("p");
    body.textContent = note.content;
    const actions = document.createElement("div");
    actions.className = "personal-note-actions";
    const edit = document.createElement("button");
    edit.type = "button"; edit.className = "edit-item"; edit.textContent = "✎"; edit.setAttribute("aria-label", "Modifier " + note.title);
    edit.addEventListener("click", () => openPersonalNoteForm(note));
    const remove = document.createElement("button");
    remove.type = "button"; remove.className = "delete-item"; remove.textContent = "Supprimer";
    remove.addEventListener("click", () => deletePersonalNote(note.id));
    actions.append(edit, remove);
    card.append(heading, body, actions);
    elements.personalNotesList.append(card);
  }
}
function openPersonalNoteForm(note = null) {
  editingPersonalNoteId = note?.id ?? null;
  elements.personalNoteForm.reset();
  elements.personalNoteFormTitle.textContent = note ? "Modifier la note" : "Nouvelle note";
  elements.personalNoteTitle.value = note?.title ?? "";
  elements.personalNoteBody.value = note?.content ?? "";
  elements.personalNoteColor.value = note?.color ?? "blue";
  elements.personalNoteError.hidden = true;
  elements.personalNoteDialog.showModal();
  elements.personalNoteTitle.focus();
}
function closePersonalNoteForm() {
  elements.personalNoteDialog.close();
  editingPersonalNoteId = null;
}
async function savePersonalNote(event) {
  event.preventDefault();
  const title = elements.personalNoteTitle.value.trim();
  const content = elements.personalNoteBody.value.trim();
  const color = elements.personalNoteColor.value;
  if (!title || !content) {
    elements.personalNoteError.textContent = "Ajoute un titre et du contenu.";
    elements.personalNoteError.hidden = false;
    return;
  }
  const submit = elements.personalNoteForm.querySelector('[type="submit"]');
  submit.disabled = true;
  const result = editingPersonalNoteId
    ? await supabaseClient.from("personal_notes").update({ title, content, color, updated_at: new Date().toISOString() }).eq("id", editingPersonalNoteId).eq("user_id", currentUser.id).select("id,title,content,color,created_at,updated_at").single()
    : await supabaseClient.from("personal_notes").insert({ title, content, color, user_id: currentUser.id }).select("id,title,content,color,created_at,updated_at").single();
  submit.disabled = false;
  if (result.error) {
    elements.personalNoteError.textContent = "Impossible d'enregistrer la note : " + result.error.message;
    elements.personalNoteError.hidden = false;
    return;
  }
  if (editingPersonalNoteId) personalNotes = personalNotes.map(item => item.id === editingPersonalNoteId ? result.data : item);
  else personalNotes = [result.data, ...personalNotes];
  closePersonalNoteForm();
  renderPersonalNotes();
}
async function deletePersonalNote(id) {
  const note = personalNotes.find(item => item.id === id);
  if (!note || !window.confirm('Supprimer la note « ' + note.title + ' » ?')) return;
  const { data, error } = await supabaseClient.from("personal_notes").delete().eq("id", id).eq("user_id", currentUser.id).select("id");
  if (error || !data?.length) {
    showStorageError("La suppression de la note a échoué. " + (error?.message ?? ""));
    return;
  }
  personalNotes = personalNotes.filter(item => item.id !== id);
  renderPersonalNotes();
}

async function loadGrades() {
  const { data, error } = await supabaseClient.from("grades")
    .select("id,title,subject,grade,grade_max,coefficient,created_at")
    .eq("user_id", activeDataOwnerId).order("created_at", { ascending: false });
  if (error) {
    showStorageError("Impossible de charger tes notes. Vérifie que tu as exécuté le SQL de configuration des notes.");
    console.error(error);
    return;
  }
  grades = data ?? [];
  renderGrades();
}
function getAvailableSubjects() {
  return [...new Set([...DEFAULT_SUBJECTS, ...assignments.map(item => item.subject).filter(Boolean)])];
}

function renderGradeSubjects() {
  const selectedSubject = elements.gradeSubject.value;
  elements.gradeSubject.replaceChildren();
  for (const subject of getAvailableSubjects()) {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    elements.gradeSubject.append(option);
  }
  if (getAvailableSubjects().includes(selectedSubject)) {
    elements.gradeSubject.value = selectedSubject;
  }
}

function renderDashboard() {
  if (!elements.dashboardSection) return;
  const today = toIsoDate(new Date());
  const todayDate = new Date();
  elements.dashboardDate.textContent = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long", day: "numeric", month: "long"
  }).format(todayDate).replace(/^./, letter => letter.toLocaleUpperCase("fr")) + " · Voici ce qui t’attend.";

  const pending = assignments.filter(item => !item.completed);
  const dueToday = pending.filter(item => item.dueDate === today);
  elements.dashboardTaskTotal.textContent = String(pending.length);
  elements.dashboardTaskNote.textContent = dueToday.length
    ? dueToday.length + " à rendre aujourd’hui"
    : pending.length ? "Aucun devoir à rendre aujourd’hui" : "Tous tes devoirs sont terminés";
  elements.dashboardAverage.textContent = formatAverage(weightedAverage(grades));

  const scheduledMatches = volleyMatches.filter(item => item.status === "scheduled" && item.match_date >= today);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowString = toIsoDate(tomorrow);
  const taskItems = [...pending]
    .filter(item => item.dueDate === tomorrowString)
    .sort((a,b) => a.title.localeCompare(b.title, "fr"));
  elements.dashboardTasks.replaceChildren();
  if (!taskItems.length) {
    appendDashboardEmpty(elements.dashboardTasks, "Aucun devoir prévu pour demain.");
  } else {
    for (const item of taskItems) {
      const row = createDashboardRow(item.isEvaluation ? "Évaluation · " + item.subject : item.subject,
        item.title, "À rendre demain · " + formatDate(item.dueDate), "");
      elements.dashboardTasks.append(row);
    }
  }

  const scheduledVolley = scheduledMatches.map(item => ({
    source: "volley", title: item.category === "Cadet"
      ? (item.tournament_name || "Tournoi cadet")
      : (item.team_name || "Mon équipe") + " vs " + (item.opponent || "Adversaire à définir"),
    subtitle: item.category + " · " + (item.competition || "Championnat"),
    date: item.match_date, time: item.scheduled_time
  }));
  const personalEvents = agendaEvents.map(item => ({
    source: "agenda", title: item.title,
    subtitle: item.location || item.description || "Événement personnel",
    date: item.event_date, time: item.start_time
  }));
  const nextSevenDays = toIsoDate(new Date(Date.now() + 7 * 86400000));
  const upcomingEvents = [...scheduledVolley, ...personalEvents]
    .filter(item => item.date >= today && item.date <= nextSevenDays)
    .sort((a,b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""))
    .slice(0,5);
  elements.dashboardEvents.replaceChildren();
  if (!upcomingEvents.length) {
    appendDashboardEmpty(elements.dashboardEvents, "Aucun événement ou match programmé.");
  } else {
    for (const item of upcomingEvents) {
      const dateLabel = formatDate(item.date) + (item.time ? " · " + item.time.slice(0,5) : "");
      const row = createDashboardRow(item.source === "volley" ? "🏐 " + item.subtitle : "Agenda",
        item.title, dateLabel, item.source === "volley" ? "is-volley" : "");
      elements.dashboardEvents.append(row);
    }
  }

  const recentResults = volleyMatches
    .filter(item => item.status !== "scheduled" && item.match_date <= today)
    .sort((a,b) => b.match_date.localeCompare(a.match_date))
    .slice(0,4);
  elements.dashboardResults.replaceChildren();
  if (!recentResults.length) {
    appendDashboardEmpty(elements.dashboardResults, "Tes résultats de volley apparaîtront ici.");
  } else {
    for (const item of recentResults) {
      const winnerSets = item.my_result === "win" ? item.sets_for : item.sets_against;
      const loserSets = item.my_result === "win" ? item.sets_against : item.sets_for;
      const title = item.category === "Cadet"
        ? (item.tournament_name || "Tournoi cadet")
        : (item.winner || "Résultat") + " · " + (winnerSets ?? "—") + "–" + (loserSets ?? "—") + " · " + (item.loser || "");
      const subtitle = item.category + " · " + (item.competition || "Championnat");
      const resultLabel = item.category === "Cadet"
        ? (item.placement ? item.placement + (Number(item.placement) === 1 ? "er" : "e") + " / " + item.teams_count + " équipes" : "Tournoi terminé")
        : (item.my_result === "win" ? "Victoire" : item.my_result === "loss" ? "Défaite" : "Résultat enregistré");
      const row = createDashboardRow(subtitle, title, formatDate(item.match_date) + " · " + resultLabel,
        item.my_result === "win" ? "is-win" : item.my_result === "loss" ? "is-loss" : "");
      elements.dashboardResults.append(row);
    }
  }
}

function createDashboardRow(label, titleText, detailText, stateClass = "") {
  const row = document.createElement("article");
  row.className = "dashboard-item " + stateClass;
  const content = document.createElement("div");
  content.className = "dashboard-item-content";
  const labelNode = document.createElement("span");
  labelNode.className = "dashboard-item-label";
  labelNode.textContent = label;
  const titleNode = document.createElement("strong");
  titleNode.className = "dashboard-item-title";
  titleNode.textContent = titleText;
  const detailNode = document.createElement("span");
  detailNode.className = "dashboard-item-detail";
  detailNode.textContent = detailText;
  content.append(labelNode, titleNode, detailNode);
  row.append(content);
  return row;
}

function appendDashboardEmpty(container, message) {
  const empty = document.createElement("p");
  empty.className = "dashboard-empty";
  empty.textContent = message;
  container.append(empty);
}

function setMainSection(section) {
  const dashboard = section === "accueil";
  const settings = section === "parametres";
  const devoirs = section === "devoirs";
  const notes = section === "notes";
  const blocNotes = section === "bloc-notes";
  const agenda = section === "agenda";
  const volley = section === "volley";
  elements.settingsSection.hidden = !settings;
  elements.dashboardSection.hidden = !dashboard;
  document.querySelector("#devoirs").hidden = !devoirs;
  elements.notesSection.hidden = !notes;
  elements.personalNotesSection.hidden = !blocNotes;
  elements.agendaSection.hidden = !agenda;
  elements.volleySection.hidden = !volley;
  const projectsPage = section === "projects";
  elements.projectsSection.hidden = !projectsPage;
  const tasksPage = section === "tasks";
  const objectivesPage = section === "objectives";
  document.querySelector("#tasks-section").hidden = !tasksPage;
  document.querySelector("#objectives-section").hidden = !objectivesPage;
  elements.budgetSection.hidden = true;
  const mainNavigation = document.querySelector(".tabs");
  if (mainNavigation) {
    mainNavigation.hidden = settings;
    mainNavigation.setAttribute("aria-hidden", String(settings));
  }
  for (const tab of elements.mainTabs) {
    const active = tab.dataset.mainTab === section;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-current", String(active));
  }
  if (dashboard) renderDashboard();
  if (notes) renderGrades();
  if (blocNotes) renderPersonalNotes();
  if (agenda) renderAgenda();

  if (projectsPage) renderProjects();
  if ((tasksPage || objectivesPage) && window.renderDaylyTasksObjectives) window.renderDaylyTasksObjectives();
}

async function loadProjects() {
  try {
    const { data: projectRows, error: projectError } = await supabaseClient.from("projects")
      .select("id,title,description,status,due_date,color,created_at,updated_at")
      .eq("user_id", activeDataOwnerId).order("created_at", { ascending: false });
    if (projectError) {
      showStorageError("Impossible de charger les projets. Vérifie que tu as exécuté le SQL de la rubrique Projets.");
      console.error("Dayly projects:", projectError);
      return;
    }
    const { data: taskRows, error: taskError } = await supabaseClient.from("project_tasks")
      .select("id,project_id,user_id,title,due_date,is_completed,position,created_at,completed_at")
      .eq("user_id", activeDataOwnerId).order("position", { ascending: true }).order("created_at", { ascending: true });
    if (taskError) {
      showStorageError("Les projets sont chargés, mais leurs étapes n'ont pas pu être récupérées. Vérifie le SQL de Projets.");
      console.error("Dayly project tasks:", taskError);
      return;
    }
    projects = projectRows ?? [];
    projectTasks = taskRows ?? [];
    renderProjects();
  } catch (error) {
    showStorageError("Une erreur réseau a empêché le chargement des projets. Vérifie ta connexion puis réessaie.");
    console.error("Dayly load projects:", error);
  }
}

function renderProjects() {
  if (!elements.projectsList) return;
  elements.projectsList.replaceChildren();
  const filtered = projects.filter(project => activeProjectFilter === "all" || project.status === activeProjectFilter);
  elements.projectsCount.textContent = filtered.length + (filtered.length === 1 ? " projet" : " projets");
  if (projects.length && !filtered.length) {
    const note = document.createElement("p"); note.className = "projects-filter-empty";
    note.textContent = "Aucun projet dans cette vue.";
    elements.projectsList.append(note);
  }
  for (const project of filtered) {
    const tasks = projectTasks.filter(task => task.project_id === project.id);
    const done = tasks.filter(task => task.is_completed).length;
    const progress = tasks.length ? Math.round(done / tasks.length * 100) : 0;
    const card = document.createElement("article"); card.className = "project-card";
    card.style.setProperty("--project-accent", project.color || "#668b75");
    const head = document.createElement("div"); head.className = "project-card-heading";
    const headingText = document.createElement("div"); headingText.className = "project-card-title-wrap";
    const title = document.createElement("h2"); title.textContent = project.title;
    const status = document.createElement("span"); status.className = "project-status project-status-" + project.status;
    status.textContent = project.status === "completed" ? "Terminé" : project.status === "archived" ? "Archivé" : "En cours";
    headingText.append(title, status); head.append(headingText);
    const actions = document.createElement("div"); actions.className = "project-card-actions";
    if (currentUser && !viewOnlyOwnerId) {
      const edit = document.createElement("button"); edit.type = "button"; edit.className = "edit-item"; edit.textContent = "✎"; edit.title = "Modifier le projet"; edit.setAttribute("aria-label", "Modifier " + project.title); edit.addEventListener("click", () => openProjectForm(project));
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "delete-item"; remove.title = "Supprimer le projet"; remove.setAttribute("aria-label", "Supprimer " + project.title); remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>'; remove.addEventListener("click", () => deleteProject(project.id));
      actions.append(edit, remove);
    }
    head.append(actions); card.append(head);
    if (project.description) { const description = document.createElement("p"); description.className = "project-description"; description.textContent = project.description; card.append(description); }
    const meta = document.createElement("div"); meta.className = "project-meta";
    const due = document.createElement("span"); due.textContent = project.due_date ? "Échéance · " + formatDate(project.due_date) : "Sans date limite";
    const count = document.createElement("span"); count.textContent = done + " / " + tasks.length + " étape" + (tasks.length > 1 ? "s" : "") + " terminée" + (tasks.length > 1 ? "s" : "");
    meta.append(due, count); card.append(meta);
    const progressTrack = document.createElement("div"); progressTrack.className = "project-progress-track"; progressTrack.setAttribute("role", "progressbar"); progressTrack.setAttribute("aria-valuenow", String(progress)); progressTrack.setAttribute("aria-valuemin", "0"); progressTrack.setAttribute("aria-valuemax", "100"); progressTrack.setAttribute("aria-label", "Avancement de " + project.title);
    const progressFill = document.createElement("span"); progressFill.style.width = progress + "%"; progressTrack.append(progressFill); card.append(progressTrack);
    if (currentUser && !viewOnlyOwnerId) {
      const statusWrap = document.createElement("label"); statusWrap.className = "project-status-control"; statusWrap.append(document.createTextNode("État"));
      const statusSelect = document.createElement("select");
      for (const [value,label] of [["active","En cours"],["completed","Terminé"],["archived","Archivé"]]) { const option = document.createElement("option"); option.value = value; option.textContent = label; statusSelect.append(option); }
      statusSelect.value = project.status; statusSelect.addEventListener("change", () => updateProject(project.id, { status: statusSelect.value })); statusWrap.append(statusSelect); card.append(statusWrap);
    }
    const taskHeading = document.createElement("div"); taskHeading.className = "project-task-heading";
    const taskTitle = document.createElement("h3"); taskTitle.textContent = "Étapes";
    const taskTotal = document.createElement("span"); taskTotal.textContent = tasks.length + (tasks.length === 1 ? " étape" : " étapes"); taskHeading.append(taskTitle, taskTotal); card.append(taskHeading);
    const taskList = document.createElement("div"); taskList.className = "project-task-list";
    if (!tasks.length) { const empty = document.createElement("p"); empty.className = "project-task-empty"; empty.textContent = "Ajoute une première étape pour structurer ce projet."; taskList.append(empty); }
    for (const task of tasks) {
      const row = document.createElement("div"); row.className = "project-task-row" + (task.is_completed ? " is-completed" : "");
      const label = document.createElement("label"); label.className = "project-task-label";
      const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = task.is_completed; checkbox.disabled = !currentUser || Boolean(viewOnlyOwnerId); checkbox.addEventListener("change", () => toggleProjectTask(task.id, checkbox.checked));
      const taskText = document.createElement("span"); taskText.textContent = task.title; label.append(checkbox, taskText); row.append(label);
      if (task.due_date) { const taskDate = document.createElement("time"); taskDate.textContent = formatDate(task.due_date); row.append(taskDate); }
      if (currentUser && !viewOnlyOwnerId) { const removeTask = document.createElement("button"); removeTask.type = "button"; removeTask.className = "project-task-delete"; removeTask.textContent = "×"; removeTask.title = "Supprimer cette étape"; removeTask.setAttribute("aria-label", "Supprimer l'étape " + task.title); removeTask.addEventListener("click", () => deleteProjectTask(task.id)); row.append(removeTask); }
      taskList.append(row);
    }
    card.append(taskList);
    if (currentUser && !viewOnlyOwnerId) {
      const taskForm = document.createElement("form"); taskForm.className = "project-task-form";
      const taskInput = document.createElement("input"); taskInput.type = "text"; taskInput.maxLength = 140; taskInput.placeholder = "Ajouter une étape…"; taskInput.setAttribute("aria-label", "Nouvelle étape pour " + project.title); taskInput.required = true;
      const dateField = document.createElement("label"); dateField.className = "project-task-date-field";
      const dateLabel = document.createElement("span"); dateLabel.textContent = "Date de l’étape (facultatif)";
      const taskDate = document.createElement("input"); taskDate.type = "date"; taskDate.setAttribute("aria-label", "Date de l'étape");
      dateField.append(dateLabel, taskDate);
      const add = document.createElement("button"); add.type = "submit"; add.className = "secondary-button"; add.textContent = "Ajouter";
      taskForm.append(taskInput, dateField, add); taskForm.addEventListener("submit", event => { event.preventDefault(); add.disabled = true; void addProjectTask(project.id, taskInput.value, taskDate.value).finally(() => { if (add.isConnected) add.disabled = false; }); }); card.append(taskForm);
    }
    elements.projectsList.append(card);
  }
  elements.projectsEmpty.hidden = projects.length > 0;
  elements.openProjectForm.hidden = Boolean(viewOnlyOwnerId);
  if (elements.projectsEmptyAdd) elements.projectsEmptyAdd.hidden = Boolean(viewOnlyOwnerId);
}

function openProjectForm(project = null) {
  if (!currentUser || viewOnlyOwnerId) {
    showStorageError(viewOnlyOwnerId ? "La consultation partagée est en lecture seule." : "Connecte-toi pour créer un projet.");
    return;
  }
  if (!elements.projectDialog || !elements.projectForm) {
    showStorageError("Le formulaire de projet n'a pas pu être chargé. Actualise Dayly.");
    return;
  }
  editingProjectId = project?.id ?? null;
  elements.projectForm.reset();
  elements.projectFormTitle.textContent = project ? "Modifier le projet" : "Nouveau projet";
  elements.projectName.value = project?.title ?? "";
  elements.projectDescription.value = project?.description ?? "";
  elements.projectDueDate.value = project?.due_date ?? "";
  elements.projectColor.value = project?.color ?? "#668b75";
  elements.projectError.hidden = true;
  if (typeof elements.projectDialog.showModal === "function") {
    if (!elements.projectDialog.open) elements.projectDialog.showModal();
  } else {
    elements.projectDialog.setAttribute("open", "");
  }
  elements.projectName.focus();
}
function closeProjectForm() {
  if (elements.projectDialog?.open) elements.projectDialog.close();
  else elements.projectDialog?.removeAttribute("open");
  editingProjectId = null;
}
async function saveProject(event) {
  event.preventDefault();
  if (!currentUser || viewOnlyOwnerId) {
    elements.projectError.textContent = "Connecte-toi avec ton compte pour enregistrer un projet.";
    elements.projectError.hidden = false;
    return;
  }
  const title = elements.projectName.value.trim();
  if (!title) { elements.projectError.textContent = "Donne un nom à ton projet."; elements.projectError.hidden = false; return; }
  const payload = { title, description: elements.projectDescription.value.trim(), due_date: elements.projectDueDate.value || null, color: elements.projectColor.value, updated_at: new Date().toISOString() };
  const submit = elements.projectForm.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    const result = editingProjectId
      ? await supabaseClient.from("projects").update(payload).eq("id", editingProjectId).eq("user_id", currentUser.id).select("id,title,description,status,due_date,color,created_at,updated_at").single()
      : await supabaseClient.from("projects").insert({ ...payload, user_id: currentUser.id }).select("id,title,description,status,due_date,color,created_at,updated_at").single();
    if (result.error) {
      elements.projectError.textContent = result.error.code === "42P01" || result.error.code === "PGRST205"
        ? "Les tables Projets ne sont pas encore installées dans Supabase. Exécute le SQL projects.sql."
        : "Impossible d'enregistrer le projet : " + result.error.message;
      elements.projectError.hidden = false;
      return;
    }
    if (editingProjectId) projects = projects.map(item => item.id === editingProjectId ? result.data : item);
    else projects = [result.data, ...projects];
    closeProjectForm();
    renderProjects();
  } catch (error) {
    elements.projectError.textContent = "Une erreur réseau a empêché l'enregistrement. Vérifie ta connexion et réessaie.";
    elements.projectError.hidden = false;
    console.error("Dayly save project:", error);
  } finally {
    submit.disabled = false;
  }
}
async function updateProject(id, changes) {
  if (!currentUser || viewOnlyOwnerId) return;
  try {
    const { data, error } = await supabaseClient.from("projects").update({ ...changes, updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", currentUser.id).select("id,title,description,status,due_date,color,created_at,updated_at").single();
    if (error) { showStorageError("Impossible de modifier le projet : " + error.message); await loadProjects(); return; }
    projects = projects.map(item => item.id === id ? data : item);
    renderProjects();
  } catch (error) {
    showStorageError("Une erreur réseau a empêché la modification du projet. Réessaie.");
    console.error("Dayly update project:", error);
    await loadProjects();
  }
}
async function deleteProject(id) {
  const project = projects.find(item => item.id === id);
  if (!project || !currentUser || viewOnlyOwnerId || !window.confirm("Supprimer le projet « " + project.title + " » et toutes ses étapes ?")) return;
  try {
    const { error } = await supabaseClient.from("projects").delete().eq("id", id).eq("user_id", currentUser.id);
    if (error) { showStorageError("Impossible de supprimer le projet : " + error.message); return; }
    projects = projects.filter(item => item.id !== id);
    projectTasks = projectTasks.filter(task => task.project_id !== id);
    renderProjects();
  } catch (error) {
    showStorageError("Une erreur réseau a empêché la suppression du projet. Réessaie.");
    console.error("Dayly delete project:", error);
  }
}
async function addProjectTask(projectId, rawTitle, dueDate) {
  if (!currentUser || viewOnlyOwnerId) return;
  const title = rawTitle.trim();
  if (!title) return;
  try {
    const siblings = projectTasks.filter(task => task.project_id === projectId);
    const nextPosition = siblings.reduce((max, task) => Math.max(max, Number(task.position) || 0), -1) + 1;
    const { data, error } = await supabaseClient.from("project_tasks").insert({ project_id: projectId, user_id: currentUser.id, title, due_date: dueDate || null, position: nextPosition }).select("id,project_id,user_id,title,due_date,is_completed,position,created_at,completed_at").single();
    if (error) { showStorageError("Impossible d'ajouter cette étape : " + error.message); return; }
    projectTasks = [...projectTasks, data];
    renderProjects();
  } catch (error) {
    showStorageError("Une erreur réseau a empêché l'ajout de l'étape. Réessaie.");
    console.error("Dayly add project task:", error);
  }
}
async function toggleProjectTask(id, completed) {
  if (!currentUser || viewOnlyOwnerId) return;
  try {
    const { data, error } = await supabaseClient.from("project_tasks").update({ is_completed: completed, completed_at: completed ? new Date().toISOString() : null }).eq("id", id).eq("user_id", currentUser.id).select("id,project_id,user_id,title,due_date,is_completed,position,created_at,completed_at").single();
    if (error) { showStorageError("Impossible de mettre à jour cette étape : " + error.message); await loadProjects(); return; }
    projectTasks = projectTasks.map(item => item.id === id ? data : item);
    renderProjects();
  } catch (error) {
    showStorageError("Une erreur réseau a empêché la mise à jour de l'étape. Réessaie.");
    console.error("Dayly toggle project task:", error);
    await loadProjects();
  }
}
async function deleteProjectTask(id) {
  if (!currentUser || viewOnlyOwnerId) return;
  try {
    const { error } = await supabaseClient.from("project_tasks").delete().eq("id", id).eq("user_id", currentUser.id);
    if (error) { showStorageError("Impossible de supprimer cette étape : " + error.message); return; }
    projectTasks = projectTasks.filter(item => item.id !== id);
    renderProjects();
  } catch (error) {
    showStorageError("Une erreur réseau a empêché la suppression de l'étape. Réessaie.");
    console.error("Dayly delete project task:", error);
  }
}

async function loadAgendaEvents() {
  const { data, error } = await supabaseClient.from("agenda_events")
    .select("id,title,description,location,event_date,start_time,end_time,created_at")
    .eq("user_id", activeDataOwnerId)
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true, nullsFirst: true });
  if (error) {
    showStorageError("Impossible de charger l'Agenda. Vérifie que tu as exécuté le SQL de configuration de l'Agenda.");
    console.error(error);
    return;
  }
  agendaEvents = data ?? [];
  renderAgenda();
}
function renderAgenda() {
  elements.eventList.replaceChildren();
  const scheduledVolleyEvents = volleyMatches
    .filter(match => match.status === "scheduled")
    .map(match => ({
      id: "volley-" + match.id,
      source: "volley",
      title: match.category === "Cadet"
        ? (match.tournament_name || "Tournoi cadet")
        : (match.team_name || "Mon équipe") + " vs " + (match.opponent || "Adversaire à définir"),
      category: match.category,
      competition: match.competition || "Championnat",
      location: match.venue || "",
      event_date: match.match_date,
      start_time: match.scheduled_time || null,
      end_time: null,
    }));
  const allEvents = [...agendaEvents, ...scheduledVolleyEvents];
  elements.eventCount.textContent = allEvents.length + (allEvents.length === 1 ? " événement au total" : " événements au total");

  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + agendaWeekOffset);
  const datesToShow = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });

  const dateFormatter = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const first = datesToShow[0];
  const last = datesToShow[6];
  const sameMonth = first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear();
  const range = sameMonth
    ? first.getDate() + " – " + new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(last)
    : dateFormatter.format(first) + " – " + dateFormatter.format(last);
  elements.agendaWeekLabel.textContent = range.charAt(0).toLocaleUpperCase("fr") + range.slice(1);
  elements.agendaPreviousWeek.setAttribute("aria-label", "Semaine précédente");
  elements.agendaNextWeek.setAttribute("aria-label", "Semaine suivante");

  elements.eventsEmpty.hidden = allEvents.length > 0;
  elements.eventList.hidden = allEvents.length === 0;
  const container = document.createElement("div");
  container.className = "agenda-day-view agenda-week-list-view";
  for (const date of datesToShow) {
    const dateString = toIsoDate(date);
    const dayEvents = allEvents
      .filter(item => item.event_date === dateString)
      .sort((a, b) => {
        if (!a.start_time && b.start_time) return -1;
        if (a.start_time && !b.start_time) return 1;
        return (a.start_time || "").localeCompare(b.start_time || "");
      });
    container.append(createAgendaDaySection(date, dayEvents, true));
  }
  elements.eventList.append(container);
  renderDashboard();
}

function createAgendaDaySection(date, dayEvents, showHeading) {
  const section = document.createElement("section");
  section.className = "agenda-day-section";
  if (showHeading) {
    const heading = document.createElement("h3");
    heading.className = "agenda-week-day-heading";
    const label = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(date);
    heading.textContent = label.charAt(0).toLocaleUpperCase("fr") + label.slice(1);
    section.append(heading);
  }

  const allDayEvents = dayEvents.filter(item => !item.start_time);
  if (allDayEvents.length) {
    const allDaySection = document.createElement("div");
    allDaySection.className = "agenda-day-all-day";
    const label = document.createElement("h4");
    label.textContent = "Toute la journée";
    allDaySection.append(label);
    for (const item of allDayEvents) allDaySection.append(createAgendaEventCard(item));
    section.append(allDaySection);
  }

  const timedEvents = dayEvents.filter(item => item.start_time);
  if (timedEvents.length) {
    const timeline = document.createElement("div");
    timeline.className = "agenda-day-event-list";
    for (const item of timedEvents) {
      const row = document.createElement("div");
      row.className = "agenda-day-event-row";
      const time = document.createElement("div");
      time.className = "agenda-day-event-time";
      const startTime = item.start_time.slice(0, 5);
      const endTime = item.end_time ? item.end_time.slice(0, 5) : "";
      time.textContent = endTime ? startTime + " – " + endTime : startTime;
      row.append(time, createAgendaEventCard(item));
      timeline.append(row);
    }
    section.append(timeline);
  } else if (!allDayEvents.length) {
    const hint = document.createElement("p");
    hint.className = "agenda-day-empty-hint";
    hint.textContent = "Aucun événement prévu ce jour.";
    section.append(hint);
  }
  return section;
}

function createAgendaEventCard(item) {
  const card = document.createElement("article");
  card.className = "agenda-event-card agenda-day-event-card";
  if (item.source === "volley") {
    card.classList.add("is-volley", getCompetitionClass(item.competition));
  }

  const content = document.createElement("div");
  content.className = "agenda-day-event-content";
  const title = document.createElement("strong");
  title.className = "agenda-event-title";
  title.textContent = item.title;
  content.append(title);

  if (item.source === "volley") {
    const category = document.createElement("span");
    category.className = "agenda-event-category";
    category.textContent = item.category + " · " + (item.competition || "Championnat");
    content.append(category);
  }

  if (item.location) {
    const location = document.createElement("span");
    location.className = "agenda-event-location";
    location.textContent = "⌖ " + item.location;
    content.append(location);
  }
  if (item.description && item.source !== "volley") {
    const description = document.createElement("span");
    description.className = "agenda-event-description";
    description.textContent = item.description;
    content.append(description);
  }

  const actions = document.createElement("div");
  actions.className = "event-actions agenda-event-actions";
  if (item.source !== "volley") {
    const edit = document.createElement("button");
    edit.className = "agenda-event-action edit-item";
    edit.type = "button";
    edit.textContent = "✎";
    edit.title = "Modifier cet événement";
    edit.setAttribute("aria-label", "Modifier l'événement " + item.title);
    edit.addEventListener("click", () => openEventForm(item));
    actions.append(edit);
  }

  const google = document.createElement("a");
  google.className = "agenda-event-action";
  google.href = buildGoogleCalendarUrl(item);
  google.target = "_blank";
  google.rel = "noopener noreferrer";
  google.textContent = "Google Agenda";
  actions.append(google);

  if (item.source !== "volley") {
    const remove = document.createElement("button");
    remove.className = "agenda-event-action";
    remove.type = "button";
    remove.textContent = "Supprimer";
    remove.addEventListener("click", () => deleteAgendaEvent(item.id));
    actions.append(remove);
  }

  card.append(content, actions);
  return card;
}

function getCompetitionClass(competition) {
  const classes = {
    "Championnat": "competition-championnat",
    "Coupe de France": "competition-coupe-de-france",
    "Coupe du Nord": "competition-coupe-du-nord",
  };
  return classes[competition] || "competition-championnat";
}

function addMinutesToTime(time, minutesToAdd) {
  const [hours, minutes] = time.slice(0, 5).split(":").map(Number);
  const total = hours * 60 + minutes + minutesToAdd;
  return String(Math.floor(total / 60) % 24).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

function getAgendaWeekDates(offset = 0) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + offset * 7);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}
function formatGoogleDate(date, time) {
  const [year, month, day] = date.split("-").map(Number);
  if (!time) return date.replace(/-/g, "");
  const [hours, minutes] = time.slice(0, 5).split(":").map(Number);
  const local = new Date(year, month - 1, day, hours, minutes);
  return local.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}
function buildGoogleCalendarUrl(item) {
  let start, end;
  if (item.start_time) {
    start = formatGoogleDate(item.event_date, item.start_time);
    if (item.end_time) end = formatGoogleDate(item.event_date, item.end_time);
    else {
      const [year, month, day] = item.event_date.split("-").map(Number);
      const [hours, minutes] = item.start_time.slice(0, 5).split(":").map(Number);
      const endDate = new Date(year, month - 1, day, hours + 1, minutes);
      end = endDate.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    }
  } else {
    start = formatGoogleDate(item.event_date);
    const [year, month, day] = item.event_date.split("-").map(Number);
    end = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: item.title,
    dates: start + "/" + end,
    details: item.description ?? "",
    location: item.location ?? "",
  });
  return "https://calendar.google.com/calendar/render?" + params.toString();
}
function openEventForm(item = null) {
  editingAgendaEventId = item?.id ?? null;
  elements.eventForm.reset();
  elements.eventFormTitle.textContent = item ? "Modifier un événement" : "Ajouter un événement";
  elements.eventTitle.value = item?.title ?? "";
  elements.eventDescription.value = item?.description ?? "";
  elements.eventLocation.value = item?.location ?? "";
  elements.eventDate.value = item?.event_date ?? new Date().toLocaleDateString("en-CA");
  elements.eventStartTime.value = item?.start_time?.slice(0, 5) ?? "";
  elements.eventEndTime.value = item?.end_time?.slice(0, 5) ?? "";
  elements.eventGoogleCalendar.checked = false;
  elements.eventError.hidden = true;
  elements.eventForm.querySelector('[type="submit"]').textContent = item ? "Enregistrer les modifications" : "Enregistrer l'événement";
  elements.eventDialog.showModal();
  elements.eventTitle.focus();
}
function closeEventForm() {
  elements.eventDialog.close();
  editingAgendaEventId = null;
  elements.eventForm.querySelector('[type="submit"]').textContent = "Enregistrer l'événement";
}
async function saveAgendaEvent(event) {
  event.preventDefault();
  elements.eventError.hidden = true;
  const title = elements.eventTitle.value.trim();
  const description = elements.eventDescription.value.trim();
  const location = elements.eventLocation.value.trim();
  const eventDate = elements.eventDate.value;
  const startTime = elements.eventStartTime.value || null;
  const endTime = elements.eventEndTime.value || null;
  if (!title || !eventDate || (endTime && (!startTime || endTime <= startTime))) {
    elements.eventError.textContent = "Vérifie le titre, la date et les heures de l'événement.";
    elements.eventError.hidden = false;
    return;
  }
  const addToGoogle = elements.eventGoogleCalendar.checked && !editingAgendaEventId;
  let googleWindow = null;
  if (addToGoogle) googleWindow = window.open("about:blank", "_blank");
  elements.eventForm.querySelector('[type="submit"]').disabled = true;
  const payload = { title, description:description || null, location:location || null, event_date:eventDate, start_time:startTime, end_time:endTime };
  const request = editingAgendaEventId
    ? supabaseClient.from("agenda_events").update(payload).eq("id", editingAgendaEventId).eq("user_id", currentUser.id)
    : supabaseClient.from("agenda_events").insert({ ...payload, user_id:currentUser.id });
  const { data, error } = await request.select("id,title,description,location,event_date,start_time,end_time,created_at").single();
  elements.eventForm.querySelector('[type="submit"]').disabled = false;
  if (error) {
    if (googleWindow) googleWindow.close();
    elements.eventError.textContent = "Impossible d'enregistrer l'événement : " + error.message;
    elements.eventError.hidden = false;
    return;
  }
  if (editingAgendaEventId) agendaEvents = agendaEvents.map(item => item.id === editingAgendaEventId ? data : item);
  else agendaEvents.push(data);
  closeEventForm(); renderAgenda();
  if (googleWindow) googleWindow.location.href = buildGoogleCalendarUrl(data);
}
async function deleteAgendaEvent(id) {
  const item = agendaEvents.find(event => event.id === id);
  if (!item || !window.confirm('Supprimer l’événement « ' + item.title + ' » ?')) return;
  const { data, error } = await supabaseClient.from("agenda_events")
    .delete().eq("id", id).eq("user_id", currentUser.id).select("id");
  if (error || !data?.length) {
    showStorageError("La suppression de l'événement a échoué. " + (error?.message ?? ""));
    return;
  }
  agendaEvents = agendaEvents.filter(event => event.id !== id);
  renderAgenda();
}

function setVolleyView(view) {
  activeVolleyView = view;
  for (const tab of elements.volleyViewTabs) {
    const active = tab.dataset.volleyView === view;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-pressed", String(active));
  }
  document.querySelector("#volley-matches-panel").hidden = view !== "matches";
  document.querySelector("#volley-statistics-panel").hidden = view !== "statistics";
  renderVolley();
}
function setVolleyCategory(category) {
  activeVolleyCategory = category;
  for (const tab of elements.volleyCategoryTabs) {
    const active = tab.dataset.volleyCategory === category;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-pressed", String(active));
  }
  renderVolleyMatches();
}
function updateVolleyFormFields() {
  const isCadet = elements.volleyCategory.value === "Cadet";
  elements.volleyAdultFields.hidden = isCadet;
  elements.volleyCadetFields.hidden = !isCadet;
  elements.volleyTeam.required = !isCadet;
  elements.volleyOpponent.required = !isCadet;
  elements.volleyTournament.required = isCadet;
  elements.volleyPlacement.required = isCadet;
  elements.volleyTeamsCount.required = isCadet;
}
function openVolleyForm(match = null) {
  editingVolleyMatchId = match?.id ?? null;
  elements.volleyForm.reset();
  elements.volleyFormTitle.textContent = match ? (match.status === "scheduled" ? "Renseigner le résultat du match" : "Modifier le résultat") : "Ajouter un ancien résultat";
  elements.volleyCategory.value = activeVolleyCategory === "all" ? "Adulte M" : activeVolleyCategory;
  elements.volleyDate.value = match?.match_date ?? new Date().toLocaleDateString("en-CA");
  elements.volleyCompetition.value = match?.competition || "Championnat";
  if (match) {
    elements.volleyCategory.value = match.category;
    if (match.category === "Cadet") {
      elements.volleyTournament.value = match.tournament_name || "";
      elements.volleyPlacement.value = match.placement ?? "";
      elements.volleyTeamsCount.value = match.teams_count ?? "";
    } else {
      elements.volleyTeam.value = match.team_name || "";
      elements.volleyOpponent.value = match.opponent || "";
      elements.volleyResult.value = match.my_result || "win";
      elements.volleySetsFor.value = match.sets_for ?? 3;
      elements.volleySetsAgainst.value = match.sets_against ?? 0;
    }
  }
  elements.volleyError.hidden = true;
  updateVolleyFormFields();
  elements.volleyForm.querySelector('[type="submit"]').textContent = match ? "Enregistrer les modifications" : "Enregistrer le résultat";
  elements.volleyDialog.showModal();
  elements.volleyCategory.focus();
}
function openVolleyScheduleForm(match = null) {
  editingVolleyScheduleId = match?.id ?? null;
  elements.volleyScheduleForm.reset();
  elements.volleyScheduleDate.value = match?.match_date ?? new Date().toLocaleDateString("en-CA");
  elements.volleyScheduleCategory.value = match?.category ?? "Cadet";
  elements.volleyScheduleCompetition.value = match?.competition ?? "Championnat";
  elements.volleyScheduleTime.value = match?.scheduled_time?.slice(0, 5) ?? "";
  elements.volleyScheduleVenue.value = match?.venue ?? "Domicile";
  elements.volleyScheduleTeam.value = match?.category === "Cadet" ? (match?.tournament_name ?? "") : (match?.team_name ?? "");
  elements.volleyScheduleOpponent.value = match?.opponent ?? "";
  elements.volleyScheduleDialog.querySelector("#volley-schedule-title").textContent = match ? "Modifier le match programmé" : "Programmer un match";
  elements.volleyScheduleForm.querySelector('[type="submit"]').textContent = match ? "Enregistrer les modifications" : "Enregistrer le match";
  elements.volleyScheduleError.hidden = true;
  elements.volleyScheduleDialog.showModal();
}
function closeVolleyScheduleForm() {
  elements.volleyScheduleDialog.close();
  editingVolleyScheduleId = null;
  elements.volleyScheduleForm.querySelector('[type="submit"]').textContent = "Enregistrer le match";
}
async function saveScheduledVolleyMatch(event) {
  event.preventDefault();
  elements.volleyScheduleError.hidden = true;
  const category = elements.volleyScheduleCategory.value;
  const team = elements.volleyScheduleTeam.value.trim();
  if (!team) { elements.volleyScheduleError.textContent = "Indique ton équipe ou le nom du tournoi."; elements.volleyScheduleError.hidden = false; return; }
  const competition = elements.volleyScheduleCompetition.value;
  const payload = { user_id: currentUser.id, category, competition, match_date: elements.volleyScheduleDate.value, scheduled_time: elements.volleyScheduleTime.value, venue: elements.volleyScheduleVenue.value, team_name: category === "Cadet" ? null : team, opponent: category === "Cadet" ? null : (elements.volleyScheduleOpponent.value.trim() || "À définir"), tournament_name: category === "Cadet" ? team : null, status: "scheduled" };
  const submit = elements.volleyScheduleForm.querySelector('[type="submit"]'); submit.disabled = true;
  const request = editingVolleyScheduleId
    ? supabaseClient.from("volley_matches").update(payload).eq("id", editingVolleyScheduleId).eq("user_id", currentUser.id)
    : supabaseClient.from("volley_matches").insert(payload);
  const { data, error } = await request.select("id,category,competition,match_date,scheduled_time,venue,status,team_name,opponent,winner,loser,my_result,sets_for,sets_against,tournament_name,placement,teams_count,created_at").single();
  submit.disabled = false;
  if (error) { elements.volleyScheduleError.textContent = "Impossible d'enregistrer ce match : " + error.message; elements.volleyScheduleError.hidden = false; return; }
  if (editingVolleyScheduleId) volleyMatches = volleyMatches.map(item => item.id === editingVolleyScheduleId ? data : item);
  else volleyMatches.push(data);
  closeVolleyScheduleForm(); renderVolley(); renderAgenda();
}
function closeVolleyForm() {
  elements.volleyDialog.close();
  editingVolleyMatchId = null;
}
async function loadVolleyMatches() {
  const { data, error } = await supabaseClient.from("volley_matches")
    .select("id,category,competition,match_date,scheduled_time,venue,status,team_name,opponent,winner,loser,my_result,sets_for,sets_against,tournament_name,placement,teams_count,created_at")
    .eq("user_id", activeDataOwnerId).order("match_date", { ascending: false });
  if (error) {
    showStorageError("Impossible de charger les matchs de volley. Vérifie que tu as exécuté le SQL Volley.");
    console.error(error);
    return;
  }
  volleyMatches = data ?? [];
  renderVolley();
  renderAgenda();
}
function renderVolley() {
  renderVolleyMatches();
  renderVolleyStatistics();
  renderDashboard();
}
function renderVolleyMatches() {
  elements.volleyMatchList.replaceChildren();
  const matches = [...volleyMatches]
    .filter(item => activeVolleyCategory === "all" || item.category === activeVolleyCategory)
    .sort((a,b) => b.match_date.localeCompare(a.match_date));
  elements.volleyMatchCount.textContent = matches.length + (matches.length === 1 ? " match" : " matchs");
  elements.volleyEmpty.hidden = matches.length > 0;
  for (const item of matches) {
    const card = document.createElement("article");
    card.className = "volley-match-card " + getCompetitionClass(item.competition);
    const details = document.createElement("div");
    details.className = "volley-match-details";
    const heading = document.createElement("div");
    heading.className = "volley-match-heading";
    const title = document.createElement("h3");
    title.textContent = item.category === "Cadet" ? (item.tournament_name || "Tournoi cadet") : item.category;
    const category = document.createElement("span");
    category.className = "volley-category-label";
    category.textContent = item.category;
    const competition = document.createElement("span");
    competition.className = "volley-competition-badge " + getCompetitionClass(item.competition);
    competition.textContent = item.competition || "Championnat";
    heading.append(title, category, competition);
    const meta = document.createElement("p");
    meta.className = "volley-match-meta";
    meta.textContent = formatLongDate(item.match_date) + (item.scheduled_time ? " · " + item.scheduled_time.slice(0,5) : "") + (item.venue ? " · " + item.venue : "");
    details.append(heading, meta);
    if (item.status === "scheduled") {
      const fixture = document.createElement("p"); fixture.className = "volley-match-result";
      fixture.textContent = item.category === "Cadet" ? (item.tournament_name || "Tournoi cadet") : (item.team_name || "Mon équipe") + " vs " + (item.opponent || "Adversaire à définir");
      details.append(fixture);
      const actions = document.createElement("div"); actions.className = "volley-card-actions";
      const resultButton = document.createElement("button"); resultButton.className = "secondary-button"; resultButton.type = "button"; resultButton.textContent = "Renseigner le résultat"; resultButton.addEventListener("click", () => openVolleyForm(item));
      const edit = document.createElement("button"); edit.className = "edit-item"; edit.type = "button"; edit.textContent = "✎"; edit.title = "Modifier ce match programmé"; edit.setAttribute("aria-label", "Modifier ce match programmé"); edit.addEventListener("click", () => openVolleyScheduleForm(item));
      const remove = document.createElement("button"); remove.className = "delete-task"; remove.type = "button"; remove.textContent = "Supprimer"; remove.addEventListener("click", () => deleteVolleyMatch(item.id));
      actions.append(resultButton, edit, remove); card.append(details, actions); elements.volleyMatchList.append(card); continue;
    }
    const result = document.createElement("p");
    result.className = "volley-match-result";
    if (item.category === "Cadet") {
      result.textContent = (item.placement === 1 ? "1er" : item.placement + "e") + " sur " + item.teams_count + " équipes";
    } else {
      const winnerSets = item.my_result === "win" ? item.sets_for : item.sets_against;
      const loserSets = item.my_result === "win" ? item.sets_against : item.sets_for;
      result.textContent = item.winner + " " + winnerSets + "–" + loserSets + " " + item.loser;
      if (item.my_result) {
        const outcome = document.createElement("span");
        outcome.className = "volley-outcome " + (item.my_result === "win" ? "is-win" : "is-loss");
        outcome.textContent = item.my_result === "win" ? "Victoire" : "Défaite";
        details.append(outcome);
      }
    }
    details.append(result);
    const actions = document.createElement("div");
    actions.className = "volley-card-actions";
    const edit = document.createElement("button");
    edit.className = "edit-item"; edit.type = "button"; edit.textContent = "✎";
    edit.title = "Modifier ce résultat"; edit.setAttribute("aria-label", "Modifier ce résultat");
    edit.addEventListener("click", () => openVolleyForm(item));
    const remove = document.createElement("button");
    remove.className = "delete-task"; remove.type = "button"; remove.textContent = "Supprimer";
    remove.setAttribute("aria-label", "Supprimer ce résultat");
    remove.addEventListener("click", () => deleteVolleyMatch(item.id));
    actions.append(edit, remove);
    card.append(details, actions);
    elements.volleyMatchList.append(card);
  }
}
function renderVolleyStatistics() {
  const container = elements.volleyCompetitionStatistics;
  container.replaceChildren();

  const competitions = ["Championnat", "Coupe de France", "Coupe du Nord"];
  for (const competition of competitions) {
    const competitionMatches = volleyMatches.filter(item =>
      (item.competition || "Championnat") === competition && item.status !== "scheduled"
    );

    const group = document.createElement("section");
    group.className = "volley-stat-group volley-competition-stat-group";
    group.classList.add(getCompetitionClass(competition));

    const heading = document.createElement("div");
    heading.className = "volley-stat-competition-heading";
    const title = document.createElement("h2");
    title.textContent = competition;
    const total = document.createElement("span");
    total.className = "volley-stat-total";
    const adultTotal = competitionMatches.filter(item => item.category === "Adulte M" || item.category === "Adulte F").length;
    const cadetTotal = competitionMatches.filter(item => item.category === "Cadet").length;
    total.textContent = adultTotal + " match" + (adultTotal === 1 ? "" : "s") + " adulte · " + cadetTotal + " tournoi" + (cadetTotal === 1 ? "" : "s") + " cadet";
    heading.append(title, total);
    group.append(heading);

    const cadet = competitionMatches.filter(item => item.category === "Cadet" && Number.isInteger(Number(item.placement)));
    const first = cadet.filter(item => Number(item.placement) === 1).length;
    const podiums = cadet.filter(item => Number(item.placement) <= 3).length;
    const average = cadet.length ? cadet.reduce((sum, item) => sum + Number(item.placement), 0) / cadet.length : null;

    const cadetSection = document.createElement("div");
    cadetSection.className = "volley-stat-category";
    const cadetTitle = document.createElement("h3");
    cadetTitle.textContent = "Cadet · Tournois";
    cadetSection.append(cadetTitle);
    const cadetCards = document.createElement("div");
    cadetCards.className = "statistics-cards";
    const cadetStats = [
      ["Tournois joués", String(cadet.length)],
      ["Premières places", String(first)],
      ["Podiums", String(podiums)],
      ["Classement moyen", average === null ? "—" : average.toFixed(1).replace(".", ",") + "e"],
    ];
    for (const [label, value] of cadetStats) {
      const card = document.createElement("article");
      card.className = "stat-card";
      const caption = document.createElement("span");
      caption.className = "stat-label";
      caption.textContent = label;
      const number = document.createElement("strong");
      number.className = "stat-value";
      number.textContent = value;
      card.append(caption, number);
      cadetCards.append(card);
    }
    cadetSection.append(cadetCards);
    group.append(cadetSection);

    for (const category of ["Adulte M", "Adulte F"]) {
      const matches = competitionMatches.filter(item => item.category === category);
      const wins = matches.filter(item => item.my_result === "win").length;
      const losses = matches.filter(item => item.my_result === "loss").length;
      const categorySection = document.createElement("div");
      categorySection.className = "volley-stat-category";
      const categoryTitle = document.createElement("h3");
      categoryTitle.textContent = category;
      categorySection.append(categoryTitle);
      const cards = document.createElement("div");
      cards.className = "statistics-cards";
      const stats = [
        ["Matchs joués", String(matches.length)],
        ["Victoires", String(wins)],
        ["Défaites", String(losses)],
        ["Taux de victoire", matches.length ? Math.round(wins / matches.length * 100) + " %" : "—"],
      ];
      for (const [label, value] of stats) {
        const card = document.createElement("article");
        card.className = "stat-card";
        const caption = document.createElement("span");
        caption.className = "stat-label";
        caption.textContent = label;
        const number = document.createElement("strong");
        number.className = "stat-value";
        number.textContent = value;
        card.append(caption, number);
        cards.append(card);
      }
      categorySection.append(cards);
      group.append(categorySection);
    }

    container.append(group);
  }

  // Vue cumulée : additionne uniquement les trois compétitions suivies.
  const allCompetitionMatches = volleyMatches.filter(item =>
    ["Championnat", "Coupe de France", "Coupe du Nord"].includes(item.competition || "Championnat") &&
    item.status !== "scheduled"
  );
  const totalGroup = document.createElement("section");
  totalGroup.className = "volley-stat-group volley-competition-stat-group volley-total-stat-group";

  const totalHeading = document.createElement("div");
  totalHeading.className = "volley-stat-competition-heading";
  const totalTitle = document.createElement("h2");
  totalTitle.textContent = "Total des compétitions";
  const totalCaption = document.createElement("span");
  totalCaption.className = "volley-stat-total";
  totalCaption.textContent = "Championnat + Coupe de France + Coupe du Nord";
  totalHeading.append(totalTitle, totalCaption);
  totalGroup.append(totalHeading);

  const totalCadet = allCompetitionMatches.filter(item =>
    item.category === "Cadet" && Number.isInteger(Number(item.placement))
  );
  const totalFirst = totalCadet.filter(item => Number(item.placement) === 1).length;
  const totalPodiums = totalCadet.filter(item => Number(item.placement) <= 3).length;
  const totalAverage = totalCadet.length
    ? totalCadet.reduce((sum, item) => sum + Number(item.placement), 0) / totalCadet.length
    : null;

  const totalCadetSection = document.createElement("div");
  totalCadetSection.className = "volley-stat-category";
  const totalCadetTitle = document.createElement("h3");
  totalCadetTitle.textContent = "Cadet · Tous les tournois";
  totalCadetSection.append(totalCadetTitle);
  const totalCadetCards = document.createElement("div");
  totalCadetCards.className = "statistics-cards";
  const totalCadetStats = [
    ["Tournois joués", String(totalCadet.length)],
    ["Premières places", String(totalFirst)],
    ["Podiums", String(totalPodiums)],
    ["Classement moyen", totalAverage === null ? "—" : totalAverage.toFixed(1).replace(".", ",") + "e"],
  ];
  for (const [label, value] of totalCadetStats) {
    const card = document.createElement("article");
    card.className = "stat-card";
    const caption = document.createElement("span");
    caption.className = "stat-label";
    caption.textContent = label;
    const number = document.createElement("strong");
    number.className = "stat-value";
    number.textContent = value;
    card.append(caption, number);
    totalCadetCards.append(card);
  }
  totalCadetSection.append(totalCadetCards);
  totalGroup.append(totalCadetSection);

  for (const category of ["Adulte M", "Adulte F"]) {
    const matches = allCompetitionMatches.filter(item => item.category === category);
    const wins = matches.filter(item => item.my_result === "win").length;
    const losses = matches.filter(item => item.my_result === "loss").length;
    const section = document.createElement("div");
    section.className = "volley-stat-category";
    const title = document.createElement("h3");
    title.textContent = category + " · Toutes les compétitions";
    section.append(title);
    const cards = document.createElement("div");
    cards.className = "statistics-cards";
    const stats = [
      ["Matchs joués", String(matches.length)],
      ["Victoires", String(wins)],
      ["Défaites", String(losses)],
      ["Taux de victoire", matches.length ? Math.round(wins / matches.length * 100) + " %" : "—"],
    ];
    for (const [label, value] of stats) {
      const card = document.createElement("article");
      card.className = "stat-card";
      const caption = document.createElement("span");
      caption.className = "stat-label";
      caption.textContent = label;
      const number = document.createElement("strong");
      number.className = "stat-value";
      number.textContent = value;
      card.append(caption, number);
      cards.append(card);
    }
    section.append(cards);
    totalGroup.append(section);
  }
  container.append(totalGroup);
}
async function saveVolleyMatch(event) {
  event.preventDefault();
  elements.volleyError.hidden = true;
  const category = elements.volleyCategory.value;
  const matchDate = elements.volleyDate.value;
  const payload = { category, competition: elements.volleyCompetition.value, match_date: matchDate, user_id: currentUser.id, status: "completed" };
  if (!matchDate) {
    elements.volleyError.textContent = "Renseigne la date du match ou du tournoi.";
    elements.volleyError.hidden = false;
    return;
  }
  if (category === "Cadet") {
    const tournamentName = elements.volleyTournament.value.trim();
    const placement = Number(elements.volleyPlacement.value);
    const teamsCount = Number(elements.volleyTeamsCount.value);
    if (!tournamentName || !Number.isInteger(placement) || !Number.isInteger(teamsCount) || placement < 1 || teamsCount < 1 || placement > teamsCount) {
      elements.volleyError.textContent = "Vérifie le nom du tournoi et le classement (ex. 1 sur 6 équipes).";
      elements.volleyError.hidden = false;
      return;
    }
    Object.assign(payload, { tournament_name: tournamentName, placement, teams_count: teamsCount });
  } else {
    const team = elements.volleyTeam.value.trim();
    const opponent = elements.volleyOpponent.value.trim();
    const result = elements.volleyResult.value;
    const setsFor = Number(elements.volleySetsFor.value);
    const setsAgainst = Number(elements.volleySetsAgainst.value);
    if (!team || !opponent || !Number.isInteger(setsFor) || !Number.isInteger(setsAgainst) || setsFor < 0 || setsAgainst < 0 || setsFor > 5 || setsAgainst > 5 || setsFor === setsAgainst || (result === "win" && setsFor < setsAgainst) || (result === "loss" && setsFor > setsAgainst)) {
      elements.volleyError.textContent = "Vérifie les équipes, le résultat et le score en sets.";
      elements.volleyError.hidden = false;
      return;
    }
    Object.assign(payload, {
      team_name: team,
      opponent,
      winner: result === "win" ? team : opponent,
      loser: result === "win" ? opponent : team,
      my_result: result,
      sets_for: setsFor,
      sets_against: setsAgainst,
    });
  }
  const submit = elements.volleyForm.querySelector('[type="submit"]');
  submit.disabled = true;
  const request = editingVolleyMatchId
    ? supabaseClient.from("volley_matches").update(payload).eq("id", editingVolleyMatchId).eq("user_id", currentUser.id)
    : supabaseClient.from("volley_matches").insert(payload);
  const { data, error } = await request.select("id,category,competition,match_date,scheduled_time,venue,status,team_name,opponent,winner,loser,my_result,sets_for,sets_against,tournament_name,placement,teams_count,created_at").single();
  submit.disabled = false;
  if (error) {
    elements.volleyError.textContent = "Impossible d'enregistrer le résultat : " + error.message;
    elements.volleyError.hidden = false;
    console.error(error);
    return;
  }
  if (editingVolleyMatchId) { volleyMatches = volleyMatches.map(item => item.id === editingVolleyMatchId ? data : item); editingVolleyMatchId = null; }
  else volleyMatches.push(data);
  closeVolleyForm();
  renderVolley();
}
async function deleteVolleyMatch(id) {
  const item = volleyMatches.find(match => match.id === id);
  if (!item || !window.confirm("Supprimer définitivement ce résultat ?")) return;
  const { data, error } = await supabaseClient.from("volley_matches")
    .delete().eq("id", id).eq("user_id", currentUser.id).select("id");
  if (error || !data?.length) {
    showStorageError("La suppression du résultat a échoué. " + (error?.message ?? ""));
    return;
  }
  volleyMatches = volleyMatches.filter(match => match.id !== id);
  renderVolley();
}

function weightedAverage(items) {
  const coefficientTotal = items.reduce((sum, item) => sum + Number(item.coefficient), 0);
  if (!coefficientTotal) return null;
  return items.reduce((sum, item) => sum + (Number(item.grade) / Number(item.grade_max ?? item.gradeMax ?? 20)) * 20 * Number(item.coefficient), 0) / coefficientTotal;
}
function renderGradeChart() {
  elements.gradeChart.replaceChildren();
  const entries = getAvailableSubjects()
    .map(subject => ({ subject, average: weightedAverage(grades.filter(item => item.subject === subject)) }))
    .filter(item => item.average !== null)
    .sort((a, b) => b.average - a.average);
  elements.gradeChartEmpty.hidden = entries.length > 0;
  for (const entry of entries) {
    const row = document.createElement("div");
    row.className = "chart-row";
    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = entry.subject;
    const track = document.createElement("div");
    track.className = "chart-track";
    const fill = document.createElement("div");
    fill.className = "chart-fill grade-chart-fill";
    fill.style.width = `${Math.max(0, Math.min(100, entry.average / 20 * 100))}%`;
    track.append(fill);
    const value = document.createElement("strong");
    value.className = "chart-value";
    value.textContent = entry.average.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " / 20";
    row.append(label, track, value);
    elements.gradeChart.append(row);
  }
}

function formatAverage(value) {
  return value === null ? "—" : value.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " / 20";
}
function renderGrades() {
  const general = weightedAverage(grades);
  elements.generalAverage.textContent = formatAverage(general);
  elements.generalAverage.closest(".grade-average-card")?.classList.toggle("has-average", general !== null);
  elements.gradeCount.textContent = String(grades.length);
  elements.gradeListCount.textContent = grades.length + (grades.length === 1 ? " note" : " notes");
  elements.gradeList.replaceChildren();
  elements.gradesEmpty.hidden = grades.length > 0;
  elements.subjectAverages.replaceChildren();
  for (const subject of getAvailableSubjects()) {
    const subjectGrades = grades.filter(item => item.subject === subject);
    const average = weightedAverage(subjectGrades);
    if (average === null) continue;
    const card = document.createElement("article");
    card.className = "subject-average";
    const name = document.createElement("div");
    name.className = "subject-average-name";
    const label = document.createElement("span");
    label.textContent = subject;
    name.append(label);
    if (["Maths", "Physique Chimie", "NSI"].includes(subject)) {
      const specialty = document.createElement("small");
      specialty.textContent = "SPÉCIALITÉ";
      name.append(specialty);
    }
    const averageDetails = document.createElement("div");
    averageDetails.className = "subject-average-details";
    const value = document.createElement("strong");
    value.className = "subject-average-value";
    value.textContent = formatAverage(average);
    const count = document.createElement("small");
    count.className = "subject-average-count";
    count.textContent = subjectGrades.length + (subjectGrades.length === 1 ? " note" : " notes");
    const track = document.createElement("span");
    track.className = "subject-average-track";
    const fill = document.createElement("span");
    fill.className = "subject-average-fill";
    fill.style.width = Math.max(0, Math.min(100, average / 20 * 100)) + "%";
    track.append(fill);
    averageDetails.append(value, count, track);
    card.append(name, averageDetails);
    elements.subjectAverages.append(card);
  }
  renderGradeChart();
  renderDashboard();
  for (const item of grades) {
    const card = document.createElement("article");
    card.className = "grade-card";
    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.title;
    const meta = document.createElement("div");
    meta.className = "grade-card-meta";
    const subject = document.createElement("span");
    subject.textContent = item.subject;
    const coefficient = document.createElement("span");
    coefficient.textContent = "Coef. " + Number(item.coefficient).toLocaleString("fr-FR");
    meta.append(subject, coefficient);
    if (["Maths", "Physique Chimie", "NSI"].includes(item.subject)) {
      const specialty = document.createElement("span");
      specialty.textContent = "Spécialité";
      meta.append(specialty);
    }
    details.append(title, meta);
    const value = document.createElement("strong");
    value.className = "grade-value";
    value.textContent = Number(item.grade).toLocaleString("fr-FR") + " / " + Number(item.grade_max ?? item.gradeMax ?? 20).toLocaleString("fr-FR");
    const actions = document.createElement("div");
    actions.className = "grade-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "edit-item";
    edit.textContent = "✎";
    edit.title = "Modifier cette note";
    edit.setAttribute("aria-label", "Modifier la note « " + item.title + " »");
    edit.addEventListener("click", () => openGradeForm(item));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Supprimer";
    remove.addEventListener("click", () => deleteGrade(item.id));
    actions.append(edit, remove);
    card.append(details, value, actions);
    elements.gradeList.append(card);
  }
}
function openGradeForm(item = null) {
  editingGradeId = item?.id ?? null;
  elements.gradeForm.reset();
  elements.gradeFormTitle.textContent = item ? "Modifier une note" : "Ajouter une note";
  elements.gradeTitle.value = item?.title ?? "";
  elements.gradeSubject.value = item?.subject ?? DEFAULT_SUBJECTS[0];
  elements.gradeValue.value = item ? item.grade : "";
  elements.gradeMax.value = item?.grade_max ?? item?.gradeMax ?? 20;
  elements.gradeCoefficient.value = item?.coefficient ?? 1;
  elements.gradeError.hidden = true;
  elements.gradeDialog.showModal();
  elements.gradeTitle.focus();
}
function closeGradeForm() {
  elements.gradeDialog.close();
  editingGradeId = null;
}
async function saveGrade(event) {
  event.preventDefault();
  const title = elements.gradeTitle.value.trim();
  const subject = elements.gradeSubject.value;
  const grade = Number(elements.gradeValue.value);
  const gradeMax = Number(elements.gradeMax.value);
  const coefficient = Number(elements.gradeCoefficient.value);
  if (!title || !subject || !Number.isFinite(grade) || !Number.isFinite(gradeMax) || gradeMax <= 0 || grade < 0 || grade > gradeMax || !Number.isFinite(coefficient) || coefficient <= 0 || coefficient > 20) {
    elements.gradeError.textContent = "Vérifie le titre, la matière, la note (entre 0 et le barème choisi) et le coefficient (supérieur à 0, maximum 20).";
    elements.gradeError.hidden = false;
    return;
  }
  const payload = { title, subject, grade, grade_max: gradeMax, coefficient, user_id: currentUser.id };
  elements.gradeForm.querySelector('[type="submit"]').disabled = true;
  const result = editingGradeId
    ? await supabaseClient.from("grades").update({ title, subject, grade, grade_max: gradeMax, coefficient }).eq("id", editingGradeId).eq("user_id", currentUser.id).select("id,title,subject,grade,grade_max,coefficient,created_at").single()
    : await supabaseClient.from("grades").insert(payload).select("id,title,subject,grade,grade_max,coefficient,created_at").single();
  elements.gradeForm.querySelector('[type="submit"]').disabled = false;
  if (result.error) {
    elements.gradeError.textContent = "Impossible d'enregistrer cette note : " + result.error.message;
    elements.gradeError.hidden = false;
    return;
  }
  if (editingGradeId) grades = grades.map(item => item.id === editingGradeId ? result.data : item);
  else grades = [result.data, ...grades];
  closeGradeForm();
  renderGrades();
}
async function deleteGrade(id) {
  const item = grades.find(note => note.id === id);
  if (!item || !window.confirm('Supprimer la note « ' + item.title + ' » ?')) return;
  const { data, error } = await supabaseClient.from("grades").delete().eq("id", id).eq("user_id", currentUser.id).select("id");
  if (error || !data?.length) {
    showStorageError("La suppression de la note a échoué. " + (error?.message ?? ""));
    return;
  }
  grades = grades.filter(note => note.id !== id);
  renderGrades();
}


const DEFAULT_DAYLY_PREFERENCES = {
  profile: "multi",
  modules: { devoirs: true, notes: true, "bloc-notes": true, agenda: true, volley: true, projects: true, tasks: true, objectives: true, budget: false }
};
let daylyPreferences = structuredClone(DEFAULT_DAYLY_PREFERENCES);

function loadPreferencesFromUser() {
  const saved = currentUser?.user_metadata?.dayly_preferences ?? {};
  daylyPreferences = {
    profile: ["multi","student","sport","work","personal"].includes(saved.profile) ? saved.profile : "multi",
    modules: { ...DEFAULT_DAYLY_PREFERENCES.modules, ...(saved.modules ?? {}) }
  };
  if (!elements.preferencesForm) return;
  elements.profileType.value = daylyPreferences.profile;
  for (const [name, input] of Object.entries(elements.preferenceModules)) {
    if (input) input.checked = daylyPreferences.modules[name] !== false;
  }
  applyModulePreferences();
}

function applyModulePreferences() {
  for (const node of document.querySelectorAll("[data-module]")) {
    const enabled = daylyPreferences.modules[node.dataset.module] !== false;
    node.hidden = !enabled;
  }
  const activeTab = elements.mainTabs.find(tab => tab.classList.contains("is-active"));
  if (activeTab && daylyPreferences.modules[activeTab.dataset.mainTab] === false) {
    setMainSection("accueil");
  }
}

async function saveUserPreferences(event) {
  event.preventDefault();
  if (!currentUser || viewOnlyOwnerId) return;
  const next = {
    profile: elements.profileType.value,
    modules: Object.fromEntries(Object.entries(elements.preferenceModules).map(([name,input]) => [name, Boolean(input?.checked)]))
  };
  elements.savePreferences.disabled = true;
  elements.preferencesFeedback.textContent = "Enregistrement…";
  const { data, error } = await supabaseClient.auth.updateUser({ data: { dayly_preferences: next } });
  elements.savePreferences.disabled = false;
  if (error) {
    elements.preferencesFeedback.textContent = "Impossible d'enregistrer tes préférences. Réessaie.";
    console.error("Dayly preferences:", error);
    return;
  }
  currentUser = data.user ?? currentUser;
  daylyPreferences = next;
  applyModulePreferences();
  elements.preferencesFeedback.textContent = "Préférences enregistrées sur ton compte.";
}

function renderAuthenticationMode() {
  const isSignup = authMode === "signup";
  elements.authTitle.textContent = isSignup ? "Créer mon compte" : "Connexion";
  elements.authDescription.textContent = isSignup
    ? "Crée un compte pour retrouver tes données sur tes appareils."
    : "Connecte-toi pour retrouver ton espace Dayly.";
  elements.authSubmit.textContent = isSignup ? "Créer mon compte" : "Se connecter";
  elements.authSwitch.textContent = isSignup
    ? "J’ai déjà un compte : me connecter"
    : "Créer un compte";
  elements.authError.hidden = true;
}

async function initializeAuthentication() {
  renderAuthenticationMode();
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    elements.authError.textContent = "Impossible de vérifier la session. Actualise la page.";
    elements.authError.hidden = false;
    return;
  }
  guestAccessCode = !data.session ? localStorage.getItem("dayly_guest_code") : null;
  if (guestAccessCode) {
    await refreshGuestWorkspace();
    return;
  }
  await handleSession(data.session);
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => {
      void handleSession(session);
    }, 0);
  });
}

async function handleSession(session) {
  currentUser = session?.user ?? null;
  if (window.clearDaylyTasksObjectives) window.clearDaylyTasksObjectives();
  loadPreferencesFromUser();
  elements.authPanel.hidden = Boolean(currentUser);
  elements.appMain.hidden = !currentUser;
  elements.signOut.hidden = !currentUser;
  elements.accountEmail.textContent = currentUser?.email ?? "";
  viewOnlyOwnerId = null;
  activeDataOwnerId = currentUser?.id ?? null;
  elements.openSharing.hidden = !currentUser;
  elements.openSettings.hidden = !currentUser;
  elements.appMain.classList.remove("is-view-only");
  if (currentUser) {
    setMainSection("accueil");
    const { data: ownerId, error: accessError } = await supabaseClient.rpc("get_dayly_view_owner");
    if (!accessError) viewOnlyOwnerId = ownerId;
    else console.warn("Consultation access lookup:", accessError.message);
    activeDataOwnerId = viewOnlyOwnerId || currentUser.id;
    elements.appMain.classList.toggle("is-view-only", Boolean(viewOnlyOwnerId));
    elements.openSharing.textContent = viewOnlyOwnerId ? "Accès consultation" : "Accès / partage";
    elements.openSettings.hidden = Boolean(viewOnlyOwnerId);
    applyModulePreferences();
  }
  if (!currentUser) {
    assignments = [];
    viewOnlyOwnerId = null;
    activeDataOwnerId = null;
    grades = [];
    personalNotes = [];
    budgetEntries = [];
    budgetCategories = [];
    budgetGoals = [];
    budgetGoalContributions = [];
    agendaEvents = [];
    volleyMatches = [];
    projects = [];
    projectTasks = [];
    renderProjects();
    renderVolley();
    renderAssignments();
    renderAgenda();
    return;
  }
  const workspaceLoads = [loadAssignments(), loadGrades(), loadAgendaEvents(), loadVolleyMatches(), loadPersonalNotes(), loadProjects()];
  await Promise.all(workspaceLoads);
  if (window.loadDaylyTasksObjectives) await window.loadDaylyTasksObjectives();
  renderGradeSubjects();
  renderGrades();
}

async function loadAssignments() {
  const { data, error } = await supabaseClient
    .from("assignments")
    .select("id,title,subject,due_date,is_evaluation,completed,completed_at,planned_dates")
    .eq("user_id", activeDataOwnerId).order("due_date", { ascending: true });
  if (error) {
    showStorageError("Impossible de charger tes devoirs depuis Supabase. Vérifie la configuration puis actualise.");
    console.error(error);
    return;
  }
  assignments = (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    subject: row.subject,
    dueDate: row.due_date,
    isEvaluation: row.is_evaluation,
    completed: row.completed === true,
    completedAt: row.completed_at ?? null,
    plannedDates: row.planned_dates ?? [],
  }));
  elements.storageNotice.hidden = true;
  renderAssignments();
  renderGradeSubjects();
  renderGrades();
}

async function handleAuthentication(event) {
  event.preventDefault();
  elements.authError.hidden = true;
  elements.authSubmit.disabled = true;
  const email = elements.authEmail.value.trim();
  const password = elements.authPassword.value;
  const result = authMode === "signup"
    ? await supabaseClient.auth.signUp({ email, password })
    : await supabaseClient.auth.signInWithPassword({ email, password });
  elements.authSubmit.disabled = false;
  if (result.error) {
    elements.authError.textContent = result.error.message.includes("Invalid login")
      ? "Adresse e-mail ou mot de passe incorrect."
      : result.error.message;
    elements.authError.hidden = false;
    return;
  }
  if (authMode === "signup" && !result.data.session) {
    elements.authError.textContent = "Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.";
    elements.authError.hidden = false;
    authMode = "login";
    renderAuthenticationMode();
    elements.authError.textContent = "Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.";
    elements.authError.hidden = false;
  }
}

async function persist(_key, value) {
  if (!currentUser) {
    showStorageError("Connecte-toi pour enregistrer tes modifications.");
    return false;
  }
  const rows = value.map((assignment) => ({
    id: assignment.id,
    user_id: currentUser.id,
    title: assignment.title,
    subject: assignment.subject,
    due_date: assignment.dueDate,
    is_evaluation: assignment.isEvaluation,
    completed: assignment.completed ?? false,
    completed_at: assignment.completedAt ?? null,
    planned_dates: assignment.plannedDates ?? [],
  }));
  if (rows.length) {
    const { error } = await supabaseClient.from("assignments").upsert(rows, { onConflict: "id" });
    if (error) {
      showStorageError("L’enregistrement en ligne a échoué. Vérifie ta connexion puis réessaie.");
      console.error(error);
      return false;
    }
  }
  const keptIds = value.map((assignment) => assignment.id);
  let deleteQuery = supabaseClient.from("assignments").delete();
  if (keptIds.length) {
    deleteQuery = deleteQuery.not("id", "in", `(${keptIds.join(",")})`);
  }
  const { error: deleteError } = await deleteQuery;
  if (deleteError) {
    showStorageError("La synchronisation des suppressions a échoué. Réessaie.");
    console.error(deleteError);
    return false;
  }
  elements.storageNotice.hidden = true;
  return true;
}

function renderSubjects() {
  const selectedSubject = elements.assignmentSubject.value;
  const selectedFilter = elements.homeworkSubjectFilter.value;
  elements.assignmentSubject.replaceChildren();
  elements.homeworkSubjectFilter.replaceChildren();

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "Toutes";
  elements.homeworkSubjectFilter.append(allOption);

  for (const subject of subjects) {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    elements.assignmentSubject.append(option);

    const filterOption = document.createElement("option");
    filterOption.value = subject;
    filterOption.textContent = subject;
    elements.homeworkSubjectFilter.append(filterOption);
  }

  if (subjects.includes(selectedSubject)) elements.assignmentSubject.value = selectedSubject;
  if (selectedFilter === "all" || subjects.includes(selectedFilter)) elements.homeworkSubjectFilter.value = selectedFilter;
}

function renderAssignments() {
  const query = elements.homeworkSearch.value.trim().toLocaleLowerCase("fr");
  const subjectFilter = elements.homeworkSubjectFilter.value;
  const statusFilter = elements.homeworkStatusFilter.value;
  const sortMode = elements.homeworkSort.value;
  let visibleAssignments = assignments.filter(assignment => {
    if (query && !assignment.title.toLocaleLowerCase("fr").includes(query)) return false;
    if (subjectFilter !== "all" && assignment.subject !== subjectFilter) return false;
    if (statusFilter === "todo" && assignment.completed) return false;
    if (statusFilter === "completed" && !assignment.completed) return false;
    if (statusFilter === "evaluation" && !assignment.isEvaluation) return false;
    return true;
  });

  visibleAssignments.sort((first, second) => {
    if (sortMode === "date-desc") return second.dueDate.localeCompare(first.dueDate);
    if (sortMode === "subject") return first.subject.localeCompare(second.subject, "fr") || first.dueDate.localeCompare(second.dueDate);
    return first.dueDate.localeCompare(second.dueDate);
  });

  elements.taskList.replaceChildren();
  elements.emptyState.hidden = assignments.length > 0;
  elements.taskCount.textContent = visibleAssignments.length === assignments.length
    ? `${assignments.length} ${assignments.length === 1 ? "devoir" : "devoirs"}`
    : `${visibleAssignments.length} / ${assignments.length} devoirs`;

  if (assignments.length > 0 && visibleAssignments.length === 0) {
    const empty = document.createElement("p");
    empty.className = "homework-filter-empty";
    empty.textContent = "Aucun devoir ne correspond à ces critères.";
    elements.taskList.append(empty);
  }

  const today = toIsoDate(new Date());
  for (const assignment of visibleAssignments) {
    const card = document.createElement("article");
    card.className = "task-card";
    card.classList.toggle("is-completed", assignment.completed);
    card.classList.toggle("is-overdue", !assignment.completed && assignment.dueDate < today);
    card.classList.toggle("is-due-soon", !assignment.completed && assignment.dueDate >= today && assignment.dueDate <= toIsoDate(new Date(Date.now() + 2 * 86400000)));

    const details = document.createElement("div");
    details.className = "task-details";
    const title = document.createElement("h3");
    title.textContent = assignment.title;

    const metadata = document.createElement("div");
    metadata.className = "task-meta";
    const subjectTag = document.createElement("span");
    subjectTag.className = "subject-tag";
    subjectTag.textContent = assignment.subject;
    metadata.append(subjectTag);
    if (assignment.isEvaluation) {
      const evaluationTag = document.createElement("span");
      evaluationTag.className = "evaluation-tag";
      evaluationTag.textContent = "Évaluation";
      metadata.append(evaluationTag);
    }
    details.append(title, metadata);

    const date = document.createElement("time");
    date.className = "task-date";
    date.dateTime = assignment.dueDate;
    date.textContent = assignment.completed
      ? "Terminé · " + formatDate(assignment.dueDate)
      : assignment.dueDate < today
        ? "En retard · " + formatDate(assignment.dueDate)
        : assignment.dueDate <= toIsoDate(new Date(Date.now() + 2 * 86400000))
          ? "Bientôt · " + formatDate(assignment.dueDate)
          : formatDate(assignment.dueDate);

    const controls = document.createElement("div");
    controls.className = "task-controls";
    const completionLabel = document.createElement("label");
    completionLabel.className = "completion-control";
    const completionCheckbox = document.createElement("input");
    completionCheckbox.type = "checkbox";
    completionCheckbox.checked = assignment.completed;
    completionCheckbox.setAttribute("aria-label", `Marquer « ${assignment.title} » comme terminé`);
    completionCheckbox.addEventListener("change", () => setAssignmentCompleted(assignment.id, completionCheckbox.checked));
    const completionText = document.createElement("span");
    completionText.textContent = "Terminé";
    completionLabel.append(completionCheckbox, completionText);

    const editButton = document.createElement("button");
    editButton.className = "edit-item";
    editButton.type = "button";
    editButton.textContent = "✎";
    editButton.title = "Modifier ce devoir";
    editButton.setAttribute("aria-label", "Modifier le devoir « " + assignment.title + " »");
    editButton.addEventListener("click", () => openForm(assignment));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.type = "button";
    deleteButton.textContent = "Supprimer";
    deleteButton.setAttribute("aria-label", `Supprimer le devoir « ${assignment.title} »`);
    deleteButton.addEventListener("click", () => deleteAssignment(assignment.id));

    controls.append(date, completionLabel, editButton, deleteButton);
    card.append(details, controls);
    elements.taskList.append(card);
  }

  renderPlanning();
  renderStatistics();
  renderDashboard();
}
function renderHomeworkHeatmap() {
  if (!elements.homeworkHeatmap) return;
  elements.homeworkHeatmap.replaceChildren();
  const counts = new Map();
  for (const item of assignments) {
    if (!item.completed) continue;
    const completedDate = item.completedAt ? item.completedAt.slice(0, 10) : item.dueDate;
    counts.set(completedDate, (counts.get(completedDate) ?? 0) + 1);
  }
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - 363);
  start.setDate(start.getDate() - start.getDay());
  const formatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  let total = 0;
  for (let week = 0; week < 53; week++) {
    const column = document.createElement("div");
    column.className = "heatmap-week";
    for (let day = 0; day < 7; day++) {
      const date = new Date(start);
      date.setDate(start.getDate() + week * 7 + day);
      const key = toIsoDate(date);
      const count = counts.get(key) ?? 0;
      const square = document.createElement("span");
      const level = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
      square.className = "heatmap-square heat-level-" + level;
      square.title = count + " devoir" + (count > 1 ? "s" : "") + " terminé" + (count > 1 ? "s" : "") + " · " + formatter.format(date);
      square.setAttribute("aria-hidden", "true");
      if (date > end) square.classList.add("heatmap-future");
      column.append(square);
      if (date <= end) total += count;
    }
    elements.homeworkHeatmap.append(column);
  }
  elements.homeworkHeatmapTotal.textContent = total + " terminé" + (total > 1 ? "s" : "");
}
function renderStatistics() {
  renderHomeworkHeatmap();
  const total = assignments.length;
  const completed = assignments.filter((assignment) => assignment.completed).length;
  const remaining = total - completed;
  const evaluations = assignments.filter((assignment) => assignment.isEvaluation).length;
  const planned = assignments.filter((assignment) => assignment.plannedDates?.length > 0).length;
  const today = toIsoDate(new Date());
  const overdue = assignments.filter(assignment => !assignment.completed && assignment.dueDate < today).length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  elements.statsTotal.textContent = String(total);
  elements.statsCompleted.textContent = String(completed);
  elements.statsRemaining.textContent = String(remaining);
  elements.statsEvaluations.textContent = String(evaluations);
  elements.statsOverdue.textContent = String(overdue);
  elements.statsPlanned.textContent = String(planned);
  elements.statsRate.textContent = `${rate} %`;
  elements.statsProgress.setAttribute("aria-valuenow", String(rate));
  elements.statsProgressFill.style.width = `${rate}%`;
  elements.statsProgressCaption.textContent = total === 0
    ? "Ajoute ton premier devoir pour commencer à suivre ta progression."
    : `${completed} devoir${completed > 1 ? "s" : ""} terminé${completed > 1 ? "s" : ""} sur ${total}.`;

  const countsBySubject = new Map();
  for (const assignment of assignments) {
    countsBySubject.set(assignment.subject, (countsBySubject.get(assignment.subject) ?? 0) + 1);
  }
  const subjectEntries = [...countsBySubject.entries()].sort((first, second) => second[1] - first[1]);
  elements.subjectStatList.replaceChildren();
  elements.statsSubjectsEmpty.hidden = subjectEntries.length > 0;

  elements.homeworkChart.replaceChildren();
  elements.homeworkChartEmpty.hidden = total > 0;
  for (const [subject, count] of subjectEntries) {
    const subjectItems = assignments.filter(item => item.subject === subject);
    const doneCount = subjectItems.filter(item => item.completed).length;
    const todoCount = subjectItems.length - doneCount;
    const row = document.createElement("div");
    row.className = "chart-row homework-chart-row";
    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = subject;
    const track = document.createElement("div");
    track.className = "chart-track chart-stack";
    const done = document.createElement("div");
    done.className = "chart-fill completed-fill";
    done.style.width = `${count ? doneCount / count * 100 : 0}%`;
    const todo = document.createElement("div");
    todo.className = "chart-fill remaining-fill";
    todo.style.width = `${count ? todoCount / count * 100 : 0}%`;
    track.append(done, todo);
    const value = document.createElement("strong");
    value.className = "chart-value";
    value.textContent = `${doneCount} / ${todoCount}`;
    value.setAttribute("aria-label", `${doneCount} terminés, ${todoCount} à faire`);
    row.append(label, track, value);
    elements.homeworkChart.append(row);
  }

  for (const [subject, count] of subjectEntries) {
    const row = document.createElement("div");
    row.className = "subject-stat-row";
    const header = document.createElement("div");
    header.className = "subject-stat-header";
    const name = document.createElement("span");
    name.textContent = subject;
    const value = document.createElement("strong");
    value.textContent = `${count} / ${total}`;
    header.append(name, value);
    const track = document.createElement("div");
    track.className = "subject-stat-track";
    const fill = document.createElement("div");
    fill.className = "subject-stat-fill";
    fill.style.width = `${Math.round((count / total) * 100)}%`;
    track.append(fill);
    row.append(header, track);
    elements.subjectStatList.append(row);
  }
}

function renderPlanning() {
  const weekDates = getWeekDates(weekOffset);
  elements.weekLabel.textContent = `${formatDate(toIsoDate(weekDates[0]))} – ${formatDate(toIsoDate(weekDates[6]))}`;
  const activeAssignments = assignments.filter((assignment) => !assignment.completed);
  elements.poolCount.textContent = String(activeAssignments.length);
  elements.poolEmpty.hidden = activeAssignments.length > 0;
  elements.assignmentPool.replaceChildren();
  elements.weekCalendar.replaceChildren();

  const sortedAssignments = [...activeAssignments].sort((first, second) =>
    first.dueDate.localeCompare(second.dueDate),
  );

  for (const assignment of sortedAssignments) {
    const card = document.createElement("button");
    card.className = "assignment-pool-card";
    card.type = "button";
    card.draggable = true;
    card.dataset.assignmentId = assignment.id;
    card.setAttribute("aria-pressed", String(selectedAssignmentId === assignment.id));

    const title = document.createElement("strong");
    title.textContent = assignment.title;
    const subject = document.createElement("span");
    subject.className = "pool-subject";
    subject.textContent = assignment.subject;
    const dueDate = document.createElement("span");
    dueDate.className = "pool-due-date";
    dueDate.textContent = `À rendre le ${formatDate(assignment.dueDate)}`;
    card.append(title, subject, dueDate);

    card.addEventListener("click", () => {
      setSelectedAssignment(
        selectedAssignmentId === assignment.id ? null : assignment.id,
      );
    });
    card.addEventListener("dragstart", (event) => {
      selectedAssignmentId = assignment.id;
      event.dataTransfer.setData("text/plain", assignment.id);
      event.dataTransfer.effectAllowed = "copy";
      setSelectedAssignment(assignment.id);
    });
    card.addEventListener("dragend", () => {
      for (const day of elements.weekCalendar.querySelectorAll(".week-day")) {
        day.classList.remove("is-drop-target");
      }
    });
    elements.assignmentPool.append(card);
  }

  const today = toIsoDate(new Date());
  for (const date of weekDates) {
    const dateString = toIsoDate(date);
    const day = document.createElement("section");
    day.className = "week-day";
    day.dataset.planningDate = dateString;
    if (dateString === today) {
      day.classList.add("is-today");
    }

    const dayButton = document.createElement("button");
    dayButton.className = "week-day-heading";
    dayButton.type = "button";
    dayButton.dataset.planningDate = dateString;
    dayButton.setAttribute("aria-label", `Planifier sur ${formatLongDate(dateString)}`);
    const weekday = document.createElement("span");
    weekday.className = "weekday-name";
    weekday.textContent = formatWeekday(date);
    const dayDate = document.createElement("span");
    dayDate.className = "weekday-date";
    dayDate.textContent = formatShortDate(date);
    dayButton.append(weekday, dayDate);


    const sessions = document.createElement("div");
    sessions.className = "week-day-sessions";
    const dayAssignments = sortedAssignments.filter((assignment) =>
      !assignment.completed && assignment.plannedDates.includes(dateString),
    );

    for (const assignment of dayAssignments) {
      const session = document.createElement("article");
      session.className = "planned-session";

      const title = document.createElement("h4");
      title.textContent = assignment.title;
      const subject = document.createElement("span");
      subject.className = "planned-session-subject";
      subject.textContent = assignment.subject;
      session.append(title, subject);

      const removeButton = document.createElement("button");
      removeButton.className = "remove-session";
      removeButton.type = "button";
      removeButton.textContent = "×";
      removeButton.setAttribute(
        "aria-label",
        `Retirer « ${assignment.title} » du ${formatLongDate(dateString)}`,
      );
      removeButton.addEventListener("click", () => removeFromPlanning(assignment.id, dateString));
      session.append(removeButton);
      sessions.append(session);
    }

    if (dayAssignments.length === 0) {
      const emptyDay = document.createElement("span");
      emptyDay.className = "day-drop-hint";
      emptyDay.textContent = "Déposer ici";
      sessions.append(emptyDay);
    }

    day.addEventListener("click", (event) => {
      if (event.target.closest(".remove-session")) return;
      if (selectedAssignmentId) {
        scheduleAssignment(selectedAssignmentId, dateString);
      }
    });
    day.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      day.classList.add("is-drop-target");
    });
    day.addEventListener("dragleave", (event) => {
      if (!day.contains(event.relatedTarget)) {
        day.classList.remove("is-drop-target");
      }
    });
    day.addEventListener("drop", (event) => {
      event.preventDefault();
      day.classList.remove("is-drop-target");
      const assignmentId = event.dataTransfer.getData("text/plain");
      if (assignmentId) {
        scheduleAssignment(assignmentId, dateString);
      }
    });

    day.append(dayButton, sessions);
    elements.weekCalendar.append(day);
  }

  setSelectedAssignment(selectedAssignmentId);
}

function setSelectedAssignment(assignmentId) {
  selectedAssignmentId = assignmentId;
  for (const card of elements.assignmentPool.querySelectorAll(".assignment-pool-card")) {
    const isSelected = card.dataset.assignmentId === assignmentId;
    card.classList.toggle("is-selected", isSelected);
    card.setAttribute("aria-pressed", String(isSelected));
  }

  const selectedAssignment = assignments.find((item) => item.id === assignmentId);
  elements.planningHelp.textContent = selectedAssignment
    ? `« ${selectedAssignment.title} » sélectionné. Choisis un jour dans la semaine.`
    : "Glisse un devoir dans un jour. Sur écran tactile, sélectionne un devoir puis touche le jour voulu.";
}

function setActiveView(view) {
  for (const tab of elements.viewTabs) {
    const isActive = tab.dataset.viewTab === view;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  }

  elements.assignmentPanel.hidden = view !== "assignments";
  elements.planningPanel.hidden = view !== "planning";
  elements.statisticsPanel.hidden = view !== "statistics";
  if (view === "statistics") renderStatistics();
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function formatLongDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const formattedDate = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));

  return formattedDate.charAt(0).toLocaleUpperCase("fr") + formattedDate.slice(1);
}

function getWeekDates(offset) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + offset * 7);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatWeekday(date) {
  const weekday = new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(date);
  return weekday.charAt(0).toLocaleUpperCase("fr") + weekday.slice(1);
}

function formatShortDate(date) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);
}

function openForm(assignment = null) {
  editingAssignmentId = assignment?.id ?? null;
  elements.formError.hidden = true;
  elements.assignmentForm.reset();
  elements.newSubjectRow.hidden = true;
  elements.assignmentDate.value = assignment?.dueDate ?? "";
  elements.assignmentTitle.value = assignment?.title ?? "";
  elements.assignmentSubject.value = assignment?.subject ?? DEFAULT_SUBJECTS[0];
  document.querySelector("#assignment-evaluation").checked = assignment?.isEvaluation ?? false;
  elements.assignmentForm.querySelector('[type="submit"]').textContent = assignment ? "Enregistrer les modifications" : "Enregistrer le devoir";
  elements.assignmentDialog.querySelector(".eyebrow").textContent = assignment ? "Modifier la tâche" : "Nouvelle tâche";
  elements.assignmentDialog.querySelector("#form-title").textContent = assignment ? "Modifier un devoir" : "Ajouter un devoir";
  elements.assignmentDialog.showModal();
  elements.assignmentTitle.focus();
}

function closeForm() {
  elements.assignmentDialog.close();
  editingAssignmentId = null;
  elements.assignmentForm.querySelector('[type="submit"]').textContent = "Enregistrer le devoir";
  renderSubjects();
}

function addSubject() {
  const subject = elements.newSubject.value.trim();
  if (!subject) {
    elements.newSubject.focus();
    return;
  }

  const existingSubject = [...elements.assignmentSubject.options].find(
    (option) => option.value.toLocaleLowerCase("fr") === subject.toLocaleLowerCase("fr"),
  );

  if (existingSubject) {
    elements.assignmentSubject.value = existingSubject.value;
    elements.newSubject.value = "";
    elements.newSubjectRow.hidden = true;
    return;
  }

  const option = document.createElement("option");
  option.value = subject;
  option.textContent = subject;
  elements.assignmentSubject.append(option);
  elements.assignmentSubject.value = subject;
  elements.newSubject.value = "";
  elements.newSubjectRow.hidden = true;
  elements.formError.hidden = true;
}

async function saveAssignment(event) {
  event.preventDefault();
  const values = {
    title: elements.assignmentTitle.value.trim(),
    subject: elements.assignmentSubject.value,
    due_date: elements.assignmentDate.value,
    is_evaluation: document.querySelector("#assignment-evaluation").checked,
  };
  if (!values.title || !values.due_date || !values.subject) {
    elements.formError.textContent = "Renseigne le devoir, la date et la matière.";
    elements.formError.hidden = false;
    return;
  }
  const submit = elements.assignmentForm.querySelector('[type="submit"]');
  submit.disabled = true;
  const request = editingAssignmentId
    ? supabaseClient.from("assignments").update(values).eq("id", editingAssignmentId).eq("user_id", currentUser.id)
    : supabaseClient.from("assignments").insert({ ...values, user_id: currentUser.id, completed: false, planned_dates: [] });
  const { data, error } = await request.select("id,title,subject,due_date,is_evaluation,completed,completed_at,planned_dates").single();
  submit.disabled = false;
  if (error) {
    elements.formError.textContent = "Le devoir n’a pas pu être enregistré. " + error.message;
    elements.formError.hidden = false;
    console.error(error);
    return;
  }
  const saved = { id:data.id, title:data.title, subject:data.subject, dueDate:data.due_date,
    isEvaluation:data.is_evaluation, completed:data.completed === true, completedAt:data.completed_at ?? null, plannedDates:data.planned_dates ?? [] };
  if (editingAssignmentId) assignments = assignments.map(item => item.id === editingAssignmentId ? saved : item);
  else assignments = [...assignments, saved];
  renderAssignments(); renderGradeSubjects(); renderGrades(); closeForm();
}

async function setAssignmentCompleted(assignmentId, completed) {
  const { error } = await supabaseClient
    .from("assignments")
    .update({ completed, completed_at: completed ? new Date().toISOString() : null })
    .eq("id", assignmentId)
    .eq("user_id", currentUser.id);

  if (error) {
    showStorageError("Impossible de modifier ce devoir. Vérifie ta connexion puis réessaie.");
    console.error(error);
    renderAssignments();
    return;
  }

  assignments = assignments.map((assignment) =>
    assignment.id === assignmentId ? { ...assignment, completed, completedAt: completed ? new Date().toISOString() : null } : assignment,
  );
  if (completed && selectedAssignmentId === assignmentId) {
    selectedAssignmentId = null;
  }
  renderAssignments();
}

function deleteAssignment(assignmentId) {
  const assignment = assignments.find((item) => item.id === assignmentId);
  if (!assignment) return;

  elements.deleteMessage.textContent = `Veux-tu vraiment supprimer définitivement « ${assignment.title} » ?`;
  elements.confirmDelete.dataset.assignmentId = assignmentId;
  elements.deleteDialog.showModal();
}

async function confirmDeleteAssignment() {
  const assignmentId = elements.confirmDelete.dataset.assignmentId;
  const updatedAssignments = assignments.filter((item) => item.id !== assignmentId);

  if (updatedAssignments.length === assignments.length) {
    elements.deleteDialog.close();
    return;
  }

  elements.confirmDelete.disabled = true;
  const { data, error } = await supabaseClient
    .from("assignments")
    .delete()
    .eq("id", assignmentId)
    .eq("user_id", currentUser.id)
    .select("id");
  elements.confirmDelete.disabled = false;

  if (error || !data?.length) {
    showStorageError(error
      ? "La suppression a échoué : " + error.message
      : "Aucun devoir n’a été supprimé. Vérifie que tu es connecté au bon compte.");
    if (error) console.error(error);
    return;
  }

  assignments = updatedAssignments;
  if (selectedAssignmentId === assignmentId) {
    selectedAssignmentId = null;
  }
  elements.deleteDialog.close();
  renderAssignments();
}

async function scheduleAssignment(assignmentId, plannedDate) {
  elements.planningError.hidden = true;
  const assignment = assignments.find((item) => item.id === assignmentId);

  if (!assignment || assignment.completed) {
    elements.planningError.textContent = "Ce devoir n’est pas disponible pour la planification.";
    elements.planningError.hidden = false;
    return;
  }

  if (assignment.plannedDates.includes(plannedDate)) {
    elements.planningError.textContent = "Ce devoir est déjà prévu ce jour-là.";
    elements.planningError.hidden = false;
    return;
  }

  const plannedDates = [...assignment.plannedDates, plannedDate].sort();
  const { error } = await supabaseClient
    .from("assignments")
    .update({ planned_dates: plannedDates })
    .eq("id", assignmentId)
    .eq("user_id", currentUser.id);

  if (error) {
    elements.planningError.textContent = "Le planning n’a pas pu être enregistré. Réessaie.";
    elements.planningError.hidden = false;
    console.error(error);
    return;
  }

  assignments = assignments.map((item) =>
    item.id === assignmentId ? { ...item, plannedDates } : item,
  );
  selectedAssignmentId = null;
  renderAssignments();
  elements.planningHelp.textContent = `« ${assignment.title} » ajouté au ${formatLongDate(plannedDate)}.`;
}

async function removeFromPlanning(assignmentId, plannedDate) {
  const assignment = assignments.find((item) => item.id === assignmentId);
  if (!assignment) return;

  const plannedDates = assignment.plannedDates.filter((date) => date !== plannedDate);
  const { error } = await supabaseClient
    .from("assignments")
    .update({ planned_dates: plannedDates })
    .eq("id", assignmentId)
    .eq("user_id", currentUser.id);

  if (error) {
    showStorageError("Impossible de modifier le planning. Réessaie.");
    console.error(error);
    return;
  }

  assignments = assignments.map((item) =>
    item.id === assignmentId ? { ...item, plannedDates } : item,
  );
  renderAssignments();
}
