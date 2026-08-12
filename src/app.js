const FILTERS = ["All", "P0", "P1", "P2", "Camera", "Battery", "Connectivity", "Foldable UX", "UI", "Performance"];
let triagedIssues = [];
let activeFilter = "All";

const byId = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;",
}[character]));

function renderFilters() {
  const bar = byId("filter-bar");
  bar.replaceChildren();
  FILTERS.forEach((filter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button" + (filter === activeFilter ? " active" : "");
    button.textContent = filter;
    button.setAttribute("aria-pressed", String(filter === activeFilter));
    button.addEventListener("click", () => {
      activeFilter = filter;
      renderFilters();
      renderBoard();
    });
    bar.appendChild(button);
  });
}

function renderSummary() {
  ["P0", "P1", "P2"].forEach((priority) => {
    byId("summary-" + priority.toLowerCase()).textContent = String(
      triagedIssues.filter(({ result }) => result.priority === priority).length,
    );
  });
  byId("summary-review").textContent = String(
    triagedIssues.filter(({ result }) => result.ownerReview === true).length,
  );
}

function renderBoard() {
  const board = byId("issue-board");
  board.replaceChildren();
  const visible = triagedIssues.filter(({ issue, result }) =>
    activeFilter === "All" || result.priority === activeFilter || issue.area === activeFilter,
  );
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "placeholder";
    empty.textContent = "No issues match this filter.";
    board.appendChild(empty);
    return;
  }
  visible.forEach(({ issue, result }) => {
    const card = document.createElement("article");
    card.className = "card card-" + String(result.priority).toLowerCase();
    if (result.priority === "P0") card.classList.add("card-p0");
    card.innerHTML = `
      <div class="card-heading"><span class="issue-id">${escapeHtml(issue.id)}</span><span class="priority priority-${escapeHtml(result.priority.toLowerCase())}">${escapeHtml(result.priority)}</span></div>
      <h2>${escapeHtml(issue.title)}</h2>
      <p class="issue-meta">${escapeHtml(issue.device)} · ${escapeHtml(issue.area)}</p>
      <dl class="issue-details">
        <div><dt>Severity</dt><dd>${escapeHtml(issue.severity)}</dd></div>
        <div><dt>Repro rate</dt><dd>${escapeHtml(String(issue.reproRate))}%</dd></div>
        <div><dt>Impact</dt><dd>${escapeHtml(issue.impactScope)}</dd></div>
      </dl>
      <div class="tests"><span class="detail-label">Required tests</span><div class="tag-list">${result.requiredTests.map((test) => `<span class="tag">${escapeHtml(test)}</span>`).join("")}</div></div>
      <div class="card-footer"><span>Owner: ${escapeHtml(result.owner)}</span><span class="review ${result.ownerReview ? "review-needed" : ""}">${result.ownerReview ? "Owner review" : "No review"}</span></div>`;
    board.appendChild(card);
  });
}

async function loadIssues() {
  const res = await fetch("/api/issues");
  if (!res.ok) throw new Error("failed to fetch issues: " + res.status);
  const issues = await res.json();
  triagedIssues = await Promise.all(issues.map(async (issue) => {
    const triageResponse = await fetch("/api/triage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(issue),
    });
    if (!triageResponse.ok) throw new Error("failed to triage " + issue.id + ": " + triageResponse.status);
    return { issue, result: await triageResponse.json() };
  }));
  renderFilters();
  renderSummary();
  renderBoard();
}

loadIssues().catch((err) => {
  console.error(err);
  const panel = byId("error-panel");
  if (panel) panel.textContent = "Unable to load issues. Check that the server is running.";
});
