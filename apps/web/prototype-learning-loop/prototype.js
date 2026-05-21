// PROTOTYPE - throwaway UI for exploring the learner loop. No persistence.
const state = {
  resource: {
    title: "Algorithms: Big-O Notation, Big-Theta, and Big-Omega",
    source: "Video, 18 min",
    fit: "high",
  },
  selectedOutcome: "Apply asymptotic notation to classify common algorithm complexities",
  progress: "developing",
  pendingCommand: null,
  statusMessage: "Ready to test the learning loop.",
  version: 8,
  outcomes: [
    {
      label: "Explain Big-O, Big-Theta, and Big-Omega notation with examples",
      bloom: "understand",
      status: "supported",
    },
    {
      label: "Apply asymptotic notation to classify common algorithm complexities",
      bloom: "apply",
      status: "selected",
    },
    {
      label: "Compare worst-case and average-case complexity for a given algorithm",
      bloom: "analyze",
      status: "supported",
    },
    {
      label: "Design an algorithm with provably optimal complexity for a novel problem",
      bloom: "create",
      status: "extension",
    },
  ],
  queue: [
    { kind: "segment", label: "Big-O definition and worked examples", state: "done" },
    { kind: "segment", label: "Big-Theta and Big-Omega comparison", state: "next" },
    { kind: "evidence", label: "Explain merge sort with a fresh example", state: "ready" },
    { kind: "gap", label: "Formal proof pocket", state: "later" },
  ],
  gaps: [
    "Theta/O conflation",
    "Transfer outside sorting examples",
    "Average-case tradeoff reasoning",
  ],
  evidence: {
    prompt:
      "Pick an algorithm you already know. Explain its complexity using asymptotic notation, then say why that bound matters.",
    draft:
      "Merge sort is O(n log n) because it splits the list and merges each level. That bound helps because it stays predictable as inputs grow.",
    assessment:
      "Solid apply-level evidence. Needs a clearer distinction between O and Theta before it can be marked demonstrated.",
  },
  events: [
    "LearningResourceImported",
    "OutcomeCandidatesGenerated",
    "PrimaryOutcomeSelected",
    "LearningQueueUpdated",
    "EvidenceAssessed",
    "ProgressUpdateProposed",
  ],
};

const variants = {
  studio: renderStudio,
  map: renderMap,
  coach: renderCoach,
};

function activeVariant() {
  const requested = new URLSearchParams(window.location.search).get("variant") ?? "studio";
  return variants[requested] ? requested : "studio";
}

function setCommand(command, payload = {}) {
  state.pendingCommand = command;
  state.version += 1;
  state.events = [command, ...state.events].slice(0, 8);
  applyCommand(command, payload);
  render();
  window.setTimeout(() => {
    state.pendingCommand = null;
    state.version += 1;
    render();
  }, 700);
}

function applyCommand(command, payload) {
  if (command === "RefineOutcome") {
    state.selectedOutcome = "Compare worst-case and average-case complexity for a given algorithm";
    state.statusMessage = "Outcome refined toward deeper analysis.";
    state.progress = "exploring";
    state.outcomes = state.outcomes.map((outcome) => ({
      ...outcome,
      status: outcome.label === state.selectedOutcome ? "selected" : outcome.status === "selected" ? "supported" : outcome.status,
    }));
    state.evidence.prompt =
      "Compare two algorithms that solve the same problem. Explain one worst-case and one average-case tradeoff, then say which bound you would show a user.";
    state.evidence.assessment = "Refined outcome is ready. Submit fresh evidence against the analyze-level target.";
    state.queue = [
      { kind: "segment", label: "Worst-case vs average-case comparison", state: "next" },
      { kind: "evidence", label: "Analyze a tradeoff with a new algorithm pair", state: "ready" },
      { kind: "gap", label: "Theta/O distinction check", state: "later" },
      { kind: "repair", label: "Bound choice explanation", state: "later" },
    ];
  }

  if (command === "SubmitLearningEvidence") {
    state.evidence.draft = payload.draft?.trim() || state.evidence.draft;
    state.statusMessage = "Evidence submitted and assessed.";
    state.progress = "demonstrated";
    state.evidence.assessment =
      "Evidence accepted for this prototype pass. The learner explains the bound choice clearly enough to promote progress to demonstrated.";
    state.queue = state.queue.map((item) =>
      item.kind === "evidence" ? { ...item, state: "done" } : item.state === "next" ? { ...item, state: "done" } : item,
    );
    state.events = ["ProgressUpdateAccepted", "EvidenceAssessed", ...state.events].slice(0, 8);
  }

  if (command === "ConfirmMapRefinement") {
    state.statusMessage = "Map refinement confirmed. Queue reordered around the selected outcome.";
    state.queue = [
      { kind: "evidence", label: "Analyze a tradeoff with a new algorithm pair", state: "next" },
      { kind: "segment", label: "Worst-case vs average-case comparison", state: "ready" },
      { kind: "gap", label: "Formal proof pocket", state: "later" },
      { kind: "reflection", label: "Explain which bound you would publish", state: "later" },
    ];
  }

  if (command === "SelectPrimaryOutcome") {
    applyCommand("RefineOutcome", payload);
    state.events = ["PrimaryOutcomeSelected", ...state.events].slice(0, 8);
  }

  if (command === "AcceptProgressUpdate") {
    state.statusMessage = "Progress update accepted.";
    state.progress = "demonstrated";
    state.events = ["ProgressUpdateAccepted", ...state.events].slice(0, 8);
  }
}

function render() {
  const variant = activeVariant();
  document.body.dataset.variant = variant;
  document.querySelectorAll(".variant-bar a").forEach((link) => {
    link.classList.toggle("active", link.dataset.variant === variant);
  });
  document.querySelector("#app").innerHTML = variants[variant]();
  wireActions();
}

function wireActions() {
  document.querySelectorAll("[data-command]").forEach((button) => {
    button.addEventListener("click", () => {
      const draft = document.querySelector("[data-evidence-draft]")?.value;
      setCommand(button.dataset.command, { draft });
    });
  });
}

function renderStudio() {
  return `
    <section class="shell studio-shell">
      ${prototypeFlag("Variant A", "Outcome studio")}
      <section class="hero-panel">
        <div>
          <p class="eyebrow">Resource fit: ${state.resource.fit}</p>
          <h1>${state.selectedOutcome}</h1>
          <p class="lede">${state.resource.title}</p>
          <p class="status-message">${state.statusMessage}</p>
        </div>
        <div class="hero-actions">
          <button data-command="RefineOutcome">Refine outcome</button>
          <button class="primary" data-command="SubmitLearningEvidence">Submit evidence</button>
        </div>
      </section>
      <section class="grid two">
        <article class="panel">
          <h2>Outcome candidates</h2>
          ${state.outcomes.map(outcomeCard).join("")}
        </article>
        <article class="panel focus-panel">
          <h2>Evidence prompt</h2>
          <p>${state.evidence.prompt}</p>
          <textarea aria-label="Evidence draft" data-evidence-draft>${state.evidence.draft}</textarea>
          <div class="assessment">${state.evidence.assessment}</div>
        </article>
      </section>
      ${statePanel()}
    </section>
  `;
}

function renderMap() {
  return `
    <section class="shell map-shell">
      ${prototypeFlag("Variant B", "Map-first cockpit")}
      <section class="map-layout">
        <aside class="rail">
          <h1>Learning Map</h1>
          <p>${state.resource.source}</p>
          <p class="status-message">${state.statusMessage}</p>
          <button class="primary" data-command="ConfirmMapRefinement">Confirm map</button>
        </aside>
        <section class="constellation" aria-label="Learning map">
          ${node("Asymptotic Analysis", 44, 38, "core")}
          ${node("Big-O", 22, 22)}
          ${node("Big-Theta", 67, 18)}
          ${node("Worst case", 28, 68)}
          ${node("Average case", 70, 66)}
          ${node("Formal proof", 49, 82, "gap")}
        </section>
      </section>
      <section class="grid three">
        ${state.queue.map(queueCard).join("")}
      </section>
      ${statePanel()}
    </section>
  `;
}

function renderCoach() {
  return `
    <section class="shell coach-shell">
      ${prototypeFlag("Variant C", "Coach conversation")}
      <section class="coach-frame">
        <aside class="coach-sidebar">
          <h1>Broadly</h1>
          <p>Progress: ${state.progress}</p>
          <p class="status-message">${state.statusMessage}</p>
          <button data-command="AcceptProgressUpdate">Accept progress</button>
        </aside>
        <section class="conversation">
          ${bubble("coach", "You have the right instinct on merge sort. Want to tighten the difference between O and Theta?")}
          ${bubble("learner", state.evidence.draft)}
          ${bubble("coach", "Good. Now say whether merge sort is also Theta(n log n), and what makes that claim stronger.")}
          <form class="composer">
            <input aria-label="Reply" data-evidence-draft value="It is Theta because the upper and lower bounds match..." />
            <button type="button" class="primary" data-command="SubmitLearningEvidence">Send</button>
          </form>
        </section>
      </section>
      ${statePanel()}
    </section>
  `;
}

function prototypeFlag(variant, label) {
  return `
    <header class="topline">
      <span>PROTOTYPE - wipe me</span>
      <strong>${variant}: ${label}</strong>
      <span>Projection v${state.version}</span>
    </header>
  `;
}

function outcomeCard(outcome) {
  return `
    <div class="row-card ${outcome.status}">
      <span>${outcome.bloom}</span>
      <strong>${outcome.label}</strong>
      <em>${outcome.status}</em>
    </div>
  `;
}

function queueCard(item) {
  return `
    <article class="queue-card ${item.state}">
      <span>${item.kind}</span>
      <strong>${item.label}</strong>
      <small>${item.state}</small>
    </article>
  `;
}

function node(label, left, top, tone = "") {
  return `<button class="map-node ${tone}" style="left:${left}%;top:${top}%;" data-command="SelectPrimaryOutcome">${label}</button>`;
}

function bubble(who, text) {
  return `<p class="bubble ${who}">${text}</p>`;
}

function statePanel() {
  return `
    <details class="state-panel" open>
      <summary>Visible prototype state ${state.pendingCommand ? `- pending ${state.pendingCommand}` : ""}</summary>
      <pre>${JSON.stringify(state, null, 2)}</pre>
    </details>
  `;
}

render();
