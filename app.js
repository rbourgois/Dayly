const DEFAULT_SUBJECTS = [
  "Français",
  "Histoire Géographie",
  "EMC",
  "Anglais",
  "Sport",
  "Enseignement Scientifique",
  "Maths",
  "Physique Chimie",
  "NSI",
];

const ASSIGNMENTS_KEY = "mon-espace-scolaire:devoirs";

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
  poolCount: document.querySelector("#pool-count"),
  poolEmpty: document.querySelector("#pool-empty"),
  previousWeek: document.querySelector("#previous-week"),
  saveSubject: document.querySelector("#save-subject"),
  showSubjectForm: document.querySelector("#show-subject-form"),
  storageNotice: document.querySelector("#storage-notice"),
  taskCount: document.querySelector("#task-count"),
  taskList: document.querySelector("#task-list"),
  viewTabs: [...document.querySelectorAll("[data-view-tab]")],
  weekCalendar: document.querySelector("#week-calendar"),
  weekLabel: document.querySelector("#week-label"),
};

let assignments = readStoredArray(ASSIGNMENTS_KEY, isAssignment).map((assignment) => ({
  ...assignment,
  completed: assignment.completed ?? false,
  plannedDates: assignment.plannedDates ?? [],
}));
let weekOffset = 0;
let selectedAssignmentId = null;
const subjects = DEFAULT_SUBJECTS;
renderSubjects();
renderAssignments();

for (const button of elements.addButtons) {
  button.addEventListener("click", openForm);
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

function readStoredArray(key, isValidItem) {
  try {
    const storedValue = localStorage.getItem(key);
    if (storedValue === null) {
      return [];
    }

    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue) || !parsedValue.every(isValidItem)) {
      throw new Error("Le format des données enregistrées n’est pas reconnu.");
    }
    return parsedValue;
  } catch (error) {
    elements.storageNotice.hidden = false;
    elements.storageNotice.textContent =
      "Certaines données enregistrées n’ont pas pu être lues. Elles seront conservées dans le navigateur, mais ne peuvent pas être affichées.";
    console.error(`Impossible de lire les données « ${key} ».`, error);
    return [];
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    elements.storageNotice.hidden = true;
    return true;
  } catch (error) {
    elements.storageNotice.hidden = false;
    elements.storageNotice.textContent =
      "L’enregistrement a échoué. Vérifie que le stockage du navigateur est activé.";
    console.error(`Impossible d’enregistrer les données « ${key} ».`, error);
    return false;
  }
}

function renderSubjects() {
  const selectedSubject = elements.assignmentSubject.value;
  elements.assignmentSubject.replaceChildren();

  for (const subject of subjects) {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    elements.assignmentSubject.append(option);
  }

  if (subjects.includes(selectedSubject)) {
    elements.assignmentSubject.value = selectedSubject;
  }
}

function renderAssignments() {
  const sortedAssignments = [...assignments].sort((first, second) =>
    first.dueDate.localeCompare(second.dueDate),
  );
  elements.taskList.replaceChildren();
  elements.emptyState.hidden = sortedAssignments.length > 0;
  elements.taskCount.textContent = `${sortedAssignments.length} ${sortedAssignments.length === 1 ? "devoir" : "devoirs"}`;

  for (const assignment of sortedAssignments) {
    const card = document.createElement("article");
    card.className = "task-card";
    card.classList.toggle("is-completed", assignment.completed);

    const details = document.createElement("div");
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
    date.textContent = formatDate(assignment.dueDate);

    const controls = document.createElement("div");
    controls.className = "task-controls";

    const completionLabel = document.createElement("label");
    completionLabel.className = "completion-control";
    const completionCheckbox = document.createElement("input");
    completionCheckbox.type = "checkbox";
    completionCheckbox.checked = assignment.completed;
    completionCheckbox.setAttribute("aria-label", `Marquer « ${assignment.title} » comme terminé`);
    completionCheckbox.addEventListener("change", () => {
      setAssignmentCompleted(assignment.id, completionCheckbox.checked);
    });
    const completionText = document.createElement("span");
    completionText.textContent = "Terminé";
    completionLabel.append(completionCheckbox, completionText);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.type = "button";
    deleteButton.textContent = "Supprimer";
    deleteButton.setAttribute("aria-label", `Supprimer le devoir « ${assignment.title} »`);
    deleteButton.addEventListener("click", () => deleteAssignment(assignment.id));

    controls.append(date, completionLabel, deleteButton);
    card.append(details, controls);
    elements.taskList.append(card);
  }

  renderPlanning();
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
    dayButton.addEventListener("click", () => {
      if (selectedAssignmentId) {
        scheduleAssignment(selectedAssignmentId, dateString);
      }
    });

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

function openForm() {
  elements.formError.hidden = true;
  elements.assignmentForm.reset();
  elements.newSubjectRow.hidden = true;
  elements.assignmentDate.value = "";
  elements.assignmentDialog.showModal();
  elements.assignmentTitle.focus();
}

function closeForm() {
  elements.assignmentDialog.close();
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

function saveAssignment(event) {
  event.preventDefault();

  const assignment = {
    id: crypto.randomUUID(),
    title: elements.assignmentTitle.value.trim(),
    dueDate: elements.assignmentDate.value,
    subject: elements.assignmentSubject.value,
    isEvaluation: document.querySelector("#assignment-evaluation").checked,
    plannedDates: [],
  };

  if (!assignment.title || !assignment.dueDate || !assignment.subject) {
    elements.formError.textContent = "Renseigne le devoir, la date et la matière.";
    elements.formError.hidden = false;
    return;
  }

  const updatedAssignments = [...assignments, assignment];
  if (!persist(ASSIGNMENTS_KEY, updatedAssignments)) {
    elements.formError.textContent =
      "Le devoir n’a pas pu être enregistré. Vérifie le stockage de ton navigateur puis réessaie.";
    elements.formError.hidden = false;
    return;
  }

  assignments = updatedAssignments;
  renderAssignments();
  closeForm();
}

function setAssignmentCompleted(assignmentId, completed) {
  const updatedAssignments = assignments.map((assignment) =>
    assignment.id === assignmentId ? { ...assignment, completed } : assignment,
  );

  if (!persist(ASSIGNMENTS_KEY, updatedAssignments)) {
    renderAssignments();
    return;
  }

  assignments = updatedAssignments;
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

function confirmDeleteAssignment() {
  const assignmentId = elements.confirmDelete.dataset.assignmentId;
  const updatedAssignments = assignments.filter((item) => item.id !== assignmentId);

  if (updatedAssignments.length === assignments.length) {
    elements.deleteDialog.close();
    return;
  }

  if (!persist(ASSIGNMENTS_KEY, updatedAssignments)) return;

  assignments = updatedAssignments;
  if (selectedAssignmentId === assignmentId) {
    selectedAssignmentId = null;
  }
  elements.deleteDialog.close();
  renderAssignments();
}

function scheduleAssignment(assignmentId, plannedDate) {
  elements.planningError.hidden = true;
  const assignment = assignments.find((item) => item.id === assignmentId);

  if (!assignment) {
    elements.planningError.textContent = "Ce devoir n’existe plus dans ta liste.";
    elements.planningError.hidden = false;
    return;
  }

  if (assignment.plannedDates.includes(plannedDate)) {
    elements.planningError.textContent = "Ce devoir est déjà prévu ce jour-là.";
    elements.planningError.hidden = false;
    return;
  }

  const updatedAssignments = assignments.map((item) =>
    item.id === assignmentId
      ? { ...item, plannedDates: [...item.plannedDates, plannedDate].sort() }
      : item,
  );

  if (!persist(ASSIGNMENTS_KEY, updatedAssignments)) {
    elements.planningError.textContent =
      "Le planning n’a pas pu être enregistré. Vérifie le stockage de ton navigateur puis réessaie.";
    elements.planningError.hidden = false;
    return;
  }

  assignments = updatedAssignments;
  selectedAssignmentId = null;
  renderAssignments();
  elements.planningHelp.textContent = `« ${assignment.title} » ajouté au ${formatLongDate(plannedDate)}.`;
}

function removeFromPlanning(assignmentId, plannedDate) {
  const updatedAssignments = assignments.map((assignment) =>
    assignment.id === assignmentId
      ? {
          ...assignment,
          plannedDates: assignment.plannedDates.filter((date) => date !== plannedDate),
        }
      : assignment,
  );

  if (!persist(ASSIGNMENTS_KEY, updatedAssignments)) {
    return;
  }

  assignments = updatedAssignments;
  renderAssignments();
}
