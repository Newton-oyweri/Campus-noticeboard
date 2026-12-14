// 1. Data Store Module
const STARTER_NOTICES = [
  {
    id: 1,
    title: "Semester unit registration now open",
    category: "Academic",
    author: "Office of the Registrar",
    body: "All continuing and first-year students are reminded to complete their semester unit registration via the student portal before the deadline to avoid late registration penalties.",
    date: "2026-12-18",
    posted: "2026-12-14T08:30:00Z",
    media: "Student.jpeg",
    sets: ["Year 1–4", "Student Portal", "Mandatory"]
  },
  {
    id: 2,
    title: "Inter-Faculty Football Tournament Trials",
    category: "Events",
    author: "Directorate of Sports & Games",
    body: "Selection trials for the upcoming Inter-Faculty Football Championship will be held at the Main Pitch. Carry your student ID and full training kit.",
    date: "2026-12-17",
    posted: "2026-12-13T14:15:00Z",
    media: "football.jpeg",
    sets: ["Main Pitch", "3:30 PM", "Student ID Required"]
  },
  {
    id: 3,
    title: "ICT Club: Web & Cloud Systems Workshop",
    category: "Academic",
    author: "Department of Computer Science",
    body: "Join the Campus ICT Club for a hands-on technical session covering modern web architecture and deployment workflows. Bring your laptop.",
    date: "2026-12-16",
    posted: "2026-12-12T11:00:00Z",
    media: "technology.jpeg",
    sets: ["ICT Lab 2", "2:00 PM", "Open to All"]
  },
  {
    id: 4,
    title: "Industrial attachment placement listings",
    category: "Careers",
    author: "Career & Alumni Services",
    body: "Updated attachment openings for Engineering, Business, and Computing students are now available. Submit your CV and introductory letter to the Career Office.",
    date: "2026-12-21",
    posted: "2026-12-11T09:45:00Z"
  },
  {
    id: 5,
    title: "Main Library extended study hours",
    category: "General",
    author: "University Library",
    body: "To support end-of-semester revision, the Main Reading Hall and E-Resource Center will remain open until 11:00 PM on weekdays and 6:00 PM on Saturdays.",
    date: "2026-12-15",
    posted: "2026-12-10T16:00:00Z",
    media: "library.jpeg",
    sets: ["Quiet Zone", "Valid Smartcard"]
  },
  {
    id: 6,
    title: "Fee balance clearance & exam cards",
    category: "Finance",
    author: "Student Finance Office",
    body: "Students are advised to verify their fee statements on the portal and clear any pending balances ahead of examination card generation.",
    date: "",
    posted: "2026-12-09T10:20:00Z",
    sets: ["Portal Verification"]
  }
];


function getNotices() {
  try {
    return JSON.parse(localStorage.getItem("campus-notices-v1")) || STARTER_NOTICES;
  } catch {
    return STARTER_NOTICES;
  }
}

// 2. Formatting Helpers
const escapeHTML = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric"
  });

// 3. Component Template
function createNoticeCard(notice) {
  const hasMedia = typeof notice.media === "string" && notice.media.trim() !== "";
  const hasSets = Array.isArray(notice.sets) && notice.sets.length > 0;

  const mediaHTML = hasMedia
    ? `
      <figure class="notice-media">
        <img src="${escapeHTML(notice.media)}" alt="${escapeHTML(notice.title)}" loading="lazy" onerror="this.parentElement.style.display='none'">
      </figure>
    `
    : "";

  const setsHTML = hasSets
    ? `
      <hr class="notice-hr">
      <div class="notice-sets">
        ${notice.sets.map((item) => `<span class="set-badge">${escapeHTML(item)}</span>`).join("")}
      </div>
    `
    : "";

  const relevantDateHTML = notice.date
    ? `<span>◷ Relevant: ${formatDate(notice.date + "T00:00:00")}</span>`
    : "";

  return `
    <article class="notice">
      <div class="notice-head">
        <span class="tag ${escapeHTML(notice.category)}">${escapeHTML(notice.category)}</span>
        <span class="date">${formatDate(notice.posted)}</span>
      </div>
      ${mediaHTML}
      <h3>${escapeHTML(notice.title)}</h3>
      <p>${escapeHTML(notice.body)}</p>
      ${setsHTML}
      <div class="meta">
        <span> ${escapeHTML(notice.author)}</span>
        ${relevantDateHTML}
      </div>
    </article>
  `;
}


// 4. App Controller
const state = {
  notices: getNotices(),
  activeCategory: "All"
};

const feedEl = document.getElementById("feed");
const countEl = document.getElementById("count");
const filtersEl = document.getElementById("filters");

function render() {
  const visible = state.notices
    .filter((n) => state.activeCategory === "All" || n.category === state.activeCategory)
    .sort((a, b) => new Date(b.posted) - new Date(a.posted));

  countEl.textContent = `${visible.length} announcement${visible.length === 1 ? "" : "s"}`;

  if (!visible.length) {
    feedEl.innerHTML = `<div class="empty"><strong>No announcements found</strong>Try another category.</div>`;
    return;
  }

  feedEl.innerHTML = visible.map(createNoticeCard).join("");
}

filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-category]");
  if (!btn) return;

  state.activeCategory = btn.dataset.category;
  filtersEl.querySelectorAll(".filter").forEach((b) => b.classList.toggle("active", b === btn));
  render();
});

render();

