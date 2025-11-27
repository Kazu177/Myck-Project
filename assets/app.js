const storageKey = "campus-classroom-state";

const uid = () => crypto.randomUUID?.() ?? `id-${Date.now()}-${Math.random()}`;

const defaultState = {
  classes: [
    {
      id: uid(),
      name: "Modern Biology",
      section: "Period 3",
      term: "Fall 2025",
      status: "current",
      color: "#c7d2fe",
      announcements: [
        {
          id: uid(),
          message: "Lab report feedback posted in Drive.",
          createdAt: Date.now() - 1000 * 60 * 60 * 5,
        },
      ],
      assignments: [
        {
          id: uid(),
          title: "Microscopy Lab",
          due: new Date().toISOString().slice(0, 10),
          points: 50,
        },
      ],
      people: ["Dr. Long", "Amelia W.", "Luis K."],
    },
    {
      id: uid(),
      name: "Intro to Design",
      section: "Cohort Blue",
      term: "Spring 2025",
      status: "current",
      color: "#fde68a",
      announcements: [
        {
          id: uid(),
          message: "Mood board inspiration deck uploaded.",
          createdAt: Date.now() - 1000 * 60 * 60 * 24,
        },
      ],
      assignments: [
        {
          id: uid(),
          title: "Portfolio Sprint",
          due: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5)
            .toISOString()
            .slice(0, 10),
          points: 100,
        },
      ],
      people: ["Prof. Waters", "Mina P.", "Harvey S."],
    },
    {
      id: uid(),
      name: "Data Structures",
      section: "CS204",
      term: "Archived",
      status: "archived",
      color: "#bbf7d0",
      announcements: [],
      assignments: [],
      people: ["Dr. Patel", "Grace B.", "Theo L."],
    },
  ],
  schedule: [
    { id: uid(), title: "CS code review", date: "2025-11-30" },
    { id: uid(), title: "Design critique", date: "2025-12-02" },
  ],
  selectedClassId: null,
};

function loadState() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { ...defaultState, selectedClassId: defaultState.classes[0].id };
    const parsed = JSON.parse(raw);
    if (!parsed.classes?.length) parsed.classes = defaultState.classes;
    if (!parsed.schedule) parsed.schedule = defaultState.schedule;
    if (!parsed.selectedClassId) parsed.selectedClassId = parsed.classes[0].id;
    return parsed;
  } catch {
    return { ...defaultState, selectedClassId: defaultState.classes[0].id };
  }
}

const state = loadState();

function persist() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

const dom = {
  classGrid: document.getElementById("class-grid"),
  classTitle: document.getElementById("class-title"),
  classSubtitle: document.getElementById("class-subtitle"),
  classStatus: document.getElementById("class-status"),
  announcementList: document.getElementById("announcement-list"),
  assignmentList: document.getElementById("assignment-list"),
  peopleList: document.getElementById("people-list"),
  scheduleList: document.getElementById("schedule-list"),
  classForm: document.getElementById("class-form"),
  announcementForm: document.getElementById("announcement-form"),
  assignmentForm: document.getElementById("assignment-form"),
  peopleForm: document.getElementById("people-form"),
  scheduleForm: document.getElementById("schedule-form"),
  quickPostForm: document.getElementById("quick-post-form"),
  quickPostSelect: document.getElementById("quick-post-class"),
  quickPostToggle: document.getElementById("quick-post-toggle"),
  newClassToggle: document.getElementById("new-class-toggle"),
  dialogs: document.querySelectorAll("dialog"),
  classFilter: document.getElementById("class-filter"),
  searchInput: document.getElementById("search"),
};

const filters = {
  status: "all",
  search: "",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

const getSelectedClass = () =>
  state.classes.find((cls) => cls.id === state.selectedClassId) ??
  state.classes[0] ??
  null;

function closeDialogs() {
  dom.dialogs.forEach((dialog) => dialog.open && dialog.close());
}

document.addEventListener("click", (event) => {
  if (event.target.matches("[data-close]")) {
    closeDialogs();
  }
});

dom.newClassToggle?.addEventListener("click", () => {
  document.getElementById("new-class-dialog").showModal();
});

dom.quickPostToggle?.addEventListener("click", () => {
  populateClassSelect(dom.quickPostSelect);
  document.getElementById("quick-post-dialog").showModal();
});

function renderClasses() {
  const fragment = document.createDocumentFragment();
  const filtered = state.classes.filter((cls) => {
    const matchesStatus =
      filters.status === "all" ? true : cls.status === filters.status;
    const matchesSearch = cls.name
      .toLowerCase()
      .includes(filters.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  filtered.forEach((cls) => {
    const card = document.createElement("article");
    card.className = `class-card${
      cls.id === state.selectedClassId ? " active" : ""
    }`;
    card.style.background = `linear-gradient(135deg, ${cls.color}, #fff)`;
    card.innerHTML = `
      <h3>${cls.name}</h3>
      <p>${cls.section || "No section"}</p>
      <small>${cls.term || "Untitled term"}</small>
    `;
    card.addEventListener("click", () => {
      state.selectedClassId = cls.id;
      persist();
      render();
    });
    fragment.append(card);
  });

  dom.classGrid.innerHTML = "";
  dom.classGrid.append(fragment);
}

function renderClassDetails() {
  const cls = getSelectedClass();
  if (!cls) {
    dom.classTitle.textContent = "Create your first class";
    dom.classSubtitle.textContent = "Use the button above to get started.";
    dom.classStatus.textContent = "";
    dom.announcementList.innerHTML = "";
    dom.assignmentList.innerHTML = "";
    dom.peopleList.innerHTML = "";
    return;
  }

  dom.classTitle.textContent = cls.name;
  dom.classSubtitle.textContent = `${cls.section || "General"} · ${cls.term}`;
  dom.classStatus.textContent = cls.status === "current" ? "Active" : "Archived";
  dom.classStatus.style.display = "inline-flex";

  dom.announcementList.innerHTML =
    cls.announcements
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(
        (item) => `
        <li>
          <strong>${item.message}</strong>
          <small>${new Date(item.createdAt).toLocaleString()}</small>
        </li>`
      )
      .join("") || "<li>No announcements yet.</li>";

  dom.assignmentList.innerHTML =
    cls.assignments
      .slice()
      .sort((a, b) => new Date(a.due) - new Date(b.due))
      .map(
        (item) => `
        <li>
          <strong>${item.title}</strong>
          <small>Due ${formatDate(item.due)} · ${item.points} pts</small>
        </li>`
      )
      .join("") || "<li>No assignments yet.</li>";

  dom.peopleList.innerHTML =
    cls.people
      .map((person) => `<span class="pill">${person}</span>`)
      .join("") || "<div>No people yet.</div>";
}

function renderSchedule() {
  dom.scheduleList.innerHTML =
    state.schedule
      .slice()
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(
        (item) => `
      <li>
        <strong>${item.title}</strong>
        <small>${formatDate(item.date)}</small>
      </li>`
      )
      .join("") || "<li>No schedule items.</li>";
}

function populateClassSelect(selectEl) {
  selectEl.innerHTML = state.classes
    .map(
      (cls) => `<option value="${cls.id}" ${
        cls.id === state.selectedClassId ? "selected" : ""
      }>${cls.name}</option>`
    )
    .join("");
}

function render() {
  renderClasses();
  renderClassDetails();
  renderSchedule();
  populateClassSelect(dom.quickPostSelect);
}

dom.classForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const newClass = {
    id: uid(),
    name: data.get("name"),
    section: data.get("section"),
    term: data.get("term") || "Untitled term",
    status: data.get("status"),
    color: ["#c7d2fe", "#bbf7d0", "#fee2e2", "#fde68a"][Math.floor(Math.random() * 4)],
    announcements: [],
    assignments: [],
    people: [],
  };
  state.classes.unshift(newClass);
  state.selectedClassId = newClass.id;
  persist();
  event.currentTarget.reset();
  closeDialogs();
  render();
});

dom.announcementForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const cls = getSelectedClass();
  if (!cls) return;
  const data = new FormData(event.currentTarget);
  cls.announcements.push({
    id: uid(),
    message: data.get("message"),
    createdAt: Date.now(),
  });
  persist();
  event.currentTarget.reset();
  renderClassDetails();
});

dom.assignmentForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const cls = getSelectedClass();
  if (!cls) return;
  const data = new FormData(event.currentTarget);
  cls.assignments.push({
    id: uid(),
    title: data.get("title"),
    due: data.get("due"),
    points: Number(data.get("points")),
  });
  persist();
  event.currentTarget.reset();
  renderClassDetails();
});

dom.peopleForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const cls = getSelectedClass();
  if (!cls) return;
  const data = new FormData(event.currentTarget);
  cls.people.push(data.get("name"));
  persist();
  event.currentTarget.reset();
  renderClassDetails();
});

dom.scheduleForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  state.schedule.push({
    id: uid(),
    title: data.get("title"),
    date: data.get("date"),
  });
  persist();
  event.currentTarget.reset();
  renderSchedule();
});

dom.quickPostForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const cls = state.classes.find((item) => item.id === data.get("classId"));
  if (!cls) return;
  cls.announcements.push({
    id: uid(),
    message: data.get("message"),
    createdAt: Date.now(),
  });
  persist();
  event.currentTarget.reset();
  closeDialogs();
  renderClassDetails();
});

dom.classFilter?.addEventListener("change", (event) => {
  filters.status = event.target.value;
  renderClasses();
});

dom.searchInput?.addEventListener("input", (event) => {
  filters.search = event.target.value;
  renderClasses();
});

window.addEventListener("DOMContentLoaded", () => {
  if (!state.selectedClassId && state.classes.length) {
    state.selectedClassId = state.classes[0].id;
  }
  render();
});


