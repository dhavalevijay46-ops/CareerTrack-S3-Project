const STORAGE_KEY = "careertrack-v1";

const defaultData = {
  applications: [
    { id: 1, company: "Northstar Systems", role: "Java Developer", date: "2026-12-18", status: "Interview", notes: "Technical round scheduled" },
    { id: 2, company: "CloudNova", role: "AWS Cloud Associate", date: "2026-12-16", status: "Applied", notes: "Applied through careers page" },
    { id: 3, company: "BrightByte Tech", role: "Full Stack Developer", date: "2026-12-12", status: "Applied", notes: "Follow up next week" },
    { id: 4, company: "Vertex Digital", role: "Graduate Engineer Trainee", date: "2026-12-08", status: "Offer", notes: "Review offer details" },
    { id: 5, company: "PixelBridge", role: "Junior Software Engineer", date: "2026-12-03", status: "Rejected", notes: "Keep improving interview skills" }
  ],
  tasks: [
    { id: 1, text: "Revise Core Java fundamentals", done: true },
    { id: 2, text: "Practise SQL queries and joins", done: true },
    { id: 3, text: "Review Spring Boot and REST APIs", done: false },
    { id: 4, text: "Revise AWS EC2, S3 and IAM", done: false },
    { id: 5, text: "Prepare a clear project explanation", done: false },
    { id: 6, text: "Practise common HR interview questions", done: false },
    { id: 7, text: "Update resume and LinkedIn profile", done: false },
    { id: 8, text: "Complete one coding problem", done: false }
  ]
};

let data;
try {
  data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultData);
} catch {
  data = JSON.parse(JSON.stringify(defaultData));
}

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
const prettyDate = (date) => date ? new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "Not set";

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function setView(view) {
  $$(".view").forEach(el => el.classList.toggle("active", el.id === `${view}View`));
  $$(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.view === view));
  $("#pageName").textContent = view.charAt(0).toUpperCase() + view.slice(1);
  $("#sidebar").classList.remove("open");
  renderAll();
}

$$(".nav-link").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
$$("[data-goto]").forEach(button => button.addEventListener("click", () => setView(button.dataset.goto)));

function statusClass(status) { return `status status-${status}`; }
function companyCell(item) {
  return `<div class="company-cell"><strong>${escapeHTML(item.company)}</strong><small>${escapeHTML(item.role)}</small></div>`;
}

function renderOverview() {
  const apps = data.applications;
  const interviews = apps.filter(a => a.status === "Interview");
  const offers = apps.filter(a => a.status === "Offer");
  const completed = data.tasks.filter(t => t.done).length;
  const percent = data.tasks.length ? Math.round(completed / data.tasks.length * 100) : 0;
  $("#statTotal").textContent = apps.length;
  $("#statInterviews").textContent = interviews.length;
  $("#statOffers").textContent = offers.length;
  $("#statTasks").textContent = `${percent}%`;

  const statuses = ["Applied", "Interview", "Offer", "Rejected"];
  const max = Math.max(1, ...statuses.map(s => apps.filter(a => a.status === s).length));
  $("#pipeline").innerHTML = statuses.map(status => {
    const count = apps.filter(a => a.status === status).length;
    const width = count ? Math.max(7, count / max * 100) : 0;
    const cls = status.toLowerCase();
    return `<div class="pipe-row"><span>${status}</span><div class="bar-track"><div class="bar-fill bar-${cls}" style="width:${width}%"></div></div><b>${count}</b></div>`;
  }).join("");

  const upcoming = interviews.slice().sort((a,b) => a.date.localeCompare(b.date)).slice(0,3);
  $("#upcomingList").innerHTML = upcoming.length ? upcoming.map(item => {
    const d = new Date(`${item.date}T12:00:00`);
    return `<div class="upcoming-item"><div class="date-box"><b>${d.getDate()}</b><small>${d.toLocaleDateString("en-IN",{month:"short"})}</small></div><div><strong>${escapeHTML(item.company)}</strong><small>${escapeHTML(item.role)} · ${prettyDate(item.date)}</small></div></div>`;
  }).join("") : `<div class="no-data">No interviews tracked yet. Update an application status to Interview.</div>`;

  const recent = apps.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0,4);
  $("#recentTable").innerHTML = recent.length ? recent.map(item => `<tr><td>${companyCell(item)}</td><td>${prettyDate(item.date)}</td><td><span class="${statusClass(item.status)}">${item.status}</span></td></tr>`).join("") : `<tr><td colspan="3">No applications yet.</td></tr>`;
}

function renderApplications() {
  const query = ($("#searchInput")?.value || "").toLowerCase();
  const status = $("#statusFilter")?.value || "all";
  const filtered = data.applications.filter(item =>
    (status === "all" || item.status === status) &&
    `${item.company} ${item.role} ${item.notes}`.toLowerCase().includes(query)
  ).sort((a,b) => b.date.localeCompare(a.date));
  $("#applicationsTable").innerHTML = filtered.map(item => `<tr>
    <td>${companyCell(item)}</td><td>${prettyDate(item.date)}</td>
    <td><span class="${statusClass(item.status)}">${item.status}</span></td>
    <td>${escapeHTML(item.notes || "—")}</td>
    <td><button class="delete-btn" data-delete="${item.id}" aria-label="Delete ${escapeHTML(item.company)}">Delete</button></td>
  </tr>`).join("");
  $("#emptyApps").classList.toggle("hidden", filtered.length !== 0);
  $("#applicationCount").textContent = `${filtered.length} of ${data.applications.length} applications`;
  $$("[data-delete]").forEach(btn => btn.addEventListener("click", () => {
    const id = Number(btn.dataset.delete);
    data.applications = data.applications.filter(item => item.id !== id);
    save(); renderAll(); showToast("Application removed");
  }));
}

function renderInterviews() {
  const items = data.applications.filter(a => a.status === "Interview").sort((a,b) => a.date.localeCompare(b.date));
  $("#interviewCards").innerHTML = items.length ? items.map(item => `<article class="interview-card">
    <h3>${escapeHTML(item.company)}</h3><p>${escapeHTML(item.role)}</p>
    <div class="interview-meta"><span>◷ ${prettyDate(item.date)}</span><span class="${statusClass("Interview")}">Interview</span></div>
    ${item.notes ? `<p style="margin:13px 0 0">Note: ${escapeHTML(item.notes)}</p>` : ""}
  </article>`).join("") : `<div class="panel no-data">No interviews yet. Add an application and set its status to Interview.</div>`;
}

function renderTasks() {
  const completed = data.tasks.filter(t => t.done).length;
  const percent = data.tasks.length ? Math.round(completed / data.tasks.length * 100) : 0;
  $("#prepProgress").textContent = `${percent}% complete`;
  $("#focusPercent").textContent = `${percent}%`;
  $("#focusCircle").style.background = `conic-gradient(#5475e4 ${percent * 3.6}deg,#e9edf6 0deg)`;
  $("#taskList").innerHTML = data.tasks.map(task => `<label class="task-item ${task.done ? "done" : ""}">
    <input type="checkbox" data-task="${task.id}" ${task.done ? "checked" : ""}>
    <span>${escapeHTML(task.text)}</span>
  </label>`).join("");
  $$("[data-task]").forEach(input => input.addEventListener("change", () => {
    const task = data.tasks.find(t => t.id === Number(input.dataset.task));
    if (task) task.done = input.checked;
    save(); renderTasks(); renderOverview();
  }));
}

function renderAll() {
  renderOverview();
  renderApplications();
  renderInterviews();
  renderTasks();
}

function openModal() {
  $("#applicationForm").reset();
  $("#applicationForm").elements.date.value = new Date().toISOString().slice(0,10);
  $("#appModal").classList.remove("hidden");
  $("#applicationForm").elements.company.focus();
}
function closeModal() { $("#appModal").classList.add("hidden"); }
$("#topAddBtn").addEventListener("click", openModal);
$("#addAppBtn").addEventListener("click", openModal);
$("#interviewAddBtn").addEventListener("click", openModal);
$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);
$("#appModal").addEventListener("click", e => { if (e.target === $("#appModal")) closeModal(); });

$("#applicationForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  data.applications.push({
    id: Date.now(),
    company: form.get("company").trim(),
    role: form.get("role").trim(),
    date: form.get("date"),
    status: form.get("status"),
    notes: form.get("notes").trim()
  });
  save(); closeModal(); renderAll(); setView("applications"); showToast("Application added successfully");
});

$("#searchInput").addEventListener("input", renderApplications);
$("#statusFilter").addEventListener("change", renderApplications);
$("#exportBtn").addEventListener("click", () => {
  const rows = [["Company","Role","Date Applied","Status","Notes"], ...data.applications.map(a => [a.company,a.role,a.date,a.status,a.notes])];
  const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "careertrack-applications.csv"; link.click();
  URL.revokeObjectURL(url);
  showToast("CSV export downloaded");
});

$("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#todayLabel").textContent = new Date().toLocaleDateString("en-IN", {weekday:"short",day:"2-digit",month:"short",year:"numeric"});
renderAll();
