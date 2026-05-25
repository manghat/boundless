// PROTOTYPE - throwaway UI for exploring the learner loop. No persistence.
const state = {
  resource: {
    title: "Algorithms: Big-O Notation, Big-Theta, and Big-Omega",
    source: "Video, 18 min",
    fit: "high",
  },
  resources: [
    {
      title: "Algorithms: Big-O Notation, Big-Theta, and Big-Omega",
      type: "Video",
      fit: "high",
      contribution: "Clear intuition for Big-O, Big-Theta, and Big-Omega.",
      gap: "Limited practice transferring notation to unseen algorithms.",
    },
  ],
  resourceLibraryCursor: 0,
  selectedOutcome: "Apply asymptotic notation to classify common algorithm complexities",
  progress: "developing",
  pendingCommand: null,
  statusMessage: "Ready to test the learning loop.",
  synthesis: {
    status: "needs-more-context",
    summary: "One resource supports the selected outcome, but the learner still needs practice applying the idea beyond the original examples.",
    sharedStrengths: ["Notation intuition", "Worked examples"],
    remainingGaps: ["Transfer to unseen algorithms", "Bound choice explanation"],
  },
  practiceOutcome: {
    label: "Classify a fresh algorithm using asymptotic notation and justify the bound choice.",
    refinement: "Needs another resource before refinement can separate concept recall from transfer practice.",
  },
  version: 8,
  currentOutcomeIndex: 1,
  outcomes: [
    {
      label: "Explain Big-O, Big-Theta, and Big-Omega notation with examples",
      bloom: "understand",
      status: "demonstrated",
    },
    {
      label: "Apply asymptotic notation to classify common algorithm complexities",
      bloom: "apply",
      status: "selected",
    },
    {
      label: "Compare worst-case and average-case complexity for a given algorithm",
      bloom: "analyze",
      status: "locked",
    },
    {
      label: "Design an algorithm with provably optimal complexity for a novel problem",
      bloom: "create",
      status: "extension",
    },
  ],
  progression: [
    {
      outcome: "Explain Big-O, Big-Theta, and Big-Omega notation with examples",
      evidence: "Original explanation with examples",
      result: "demonstrated",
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

const resourceLibrary = [
  {
    title: "Visual Guide to Merge Sort Complexity",
    type: "Article",
    fit: "medium",
    contribution: "Shows why divide-and-conquer algorithms often land at O(n log n).",
    gap: "Focuses on merge sort, so it can overfit the learner to one pattern.",
  },
  {
    title: "Interactive Complexity Table",
    type: "Tool",
    fit: "high",
    contribution: "Lets the learner compare O(1), O(log n), O(n), O(n log n), and O(n^2) growth.",
    gap: "Does not ask the learner to explain why a bound applies.",
  },
  {
    title: "Worst Case vs Average Case Walkthrough",
    type: "Note",
    fit: "medium",
    contribution: "Adds the judgment layer of which bound to communicate in context.",
    gap: "Assumes the learner already understands tight bounds.",
  },
];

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
    state.currentOutcomeIndex = 2;
    state.selectedOutcome = state.outcomes[state.currentOutcomeIndex].label;
    state.statusMessage = "Outcome refined toward deeper analysis.";
    state.progress = "exploring";
    state.outcomes = state.outcomes.map((outcome, index) => ({
      ...outcome,
      status:
        index === state.currentOutcomeIndex
          ? "selected"
          : outcome.status === "selected"
            ? "available"
            : outcome.status,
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
    state.outcomes = state.outcomes.map((outcome, index) => ({
      ...outcome,
      status:
        index === state.currentOutcomeIndex
          ? "demonstrated"
          : index === state.currentOutcomeIndex + 1 && outcome.status !== "extension"
            ? "available"
            : outcome.status,
    }));
    state.progression = [
      {
        outcome: state.selectedOutcome,
        evidence: state.evidence.draft,
        result: "demonstrated",
      },
      ...state.progression.filter((step) => step.outcome !== state.selectedOutcome),
    ].slice(0, 4);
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

  if (command === "AdvanceOutcome") {
    const nextIndex = state.outcomes.findIndex((outcome, index) => index > state.currentOutcomeIndex && outcome.status === "available");
    if (nextIndex === -1) {
      state.statusMessage = "No unlocked outcome yet. Submit evidence to open the next step.";
      return;
    }

    state.currentOutcomeIndex = nextIndex;
    state.selectedOutcome = state.outcomes[nextIndex].label;
    state.progress = "exploring";
    state.statusMessage = "Advanced into the next unlocked outcome.";
    state.outcomes = state.outcomes.map((outcome, index) => ({
      ...outcome,
      status: index === nextIndex ? "selected" : outcome.status === "selected" ? "available" : outcome.status,
    }));
    state.evidence.prompt = promptForOutcome(state.selectedOutcome);
    state.evidence.draft = "";
    state.evidence.assessment = "New outcome selected. Evidence has not been assessed yet.";
    state.queue = queueForOutcome(state.selectedOutcome);
    state.events = ["PrimaryOutcomeSelected", "LearningQueueUpdated", ...state.events].slice(0, 8);
  }

  if (command === "AddLearningResource") {
    const nextResource = resourceLibrary[state.resourceLibraryCursor % resourceLibrary.length];
    state.resourceLibraryCursor += 1;
    state.resources = [...state.resources, nextResource];
    state.statusMessage = "Learning resource added to the current outcome.";
    state.synthesis.status = "stale";
    state.synthesis.summary = "New resource added. Synthesize again to update strengths, gaps, and practice refinement.";
    state.events = ["LearningResourceImported", ...state.events].slice(0, 8);
  }

  if (command === "SynthesizeResources") {
    const strengths = [...new Set(state.resources.flatMap((resource) => resource.contribution.split(".").filter(Boolean)))];
    const gaps = [...new Set(state.resources.map((resource) => resource.gap))];
    state.synthesis = {
      status: "synthesized",
      summary: `${state.resources.length} resources now support this outcome. Together they cover notation intuition, growth comparison, and at least one transfer path; the remaining work is turning that support into learner-owned practice.`,
      sharedStrengths: strengths.slice(0, 4),
      remainingGaps: gaps.slice(0, 4),
    };
    state.practiceOutcome.refinement =
      "Use the combined resources to require classification, explanation, and transfer: the learner must choose a bound for a new algorithm and defend why that bound matters.";
    state.statusMessage = "Resources synthesized in context of the selected outcome.";
    state.events = ["ResourceFitComputed", "LearningQueueUpdated", ...state.events].slice(0, 8);
  }

  if (command === "RefinePracticeOutcome") {
    state.practiceOutcome.label =
      "Given a new algorithm, classify its complexity, distinguish O from Theta when possible, and explain which bound you would communicate to a user.";
    state.practiceOutcome.refinement =
      "Refined from the synthesis: combines notation accuracy, transfer to an unseen example, and practical communication of worst-case versus tight bounds.";
    state.evidence.prompt =
      "Pick an algorithm not covered by the resources. Classify its complexity, say whether the claim is O or Theta, and explain which bound you would communicate to someone relying on the algorithm.";
    state.queue = [
      { kind: "practice", label: "Classify an unseen algorithm", state: "next" },
      { kind: "evidence", label: "Defend O vs Theta wording", state: "ready" },
      { kind: "reflection", label: "Explain the user-facing bound", state: "later" },
      { kind: "gap", label: "Average-case nuance if needed", state: "later" },
    ];
    state.statusMessage = "Practice outcome refined from synthesized resources.";
    state.events = ["RefineOutcome", "LearningQueueUpdated", ...state.events].slice(0, 8);
  }
}

function promptForOutcome(outcome) {
  if (outcome.includes("worst-case")) {
    return "Compare two algorithms that solve the same problem. Explain one worst-case and one average-case tradeoff, then say which bound you would show a user.";
  }

  if (outcome.includes("Design an algorithm")) {
    return "Sketch an algorithm for a novel problem, justify the complexity you are targeting, and name the tradeoff you are choosing.";
  }

  return "Explain the selected concept in your own words, then include a new example that was not in the original resource.";
}

function queueForOutcome(outcome) {
  if (outcome.includes("worst-case")) {
    return [
      { kind: "segment", label: "Worst-case vs average-case comparison", state: "next" },
      { kind: "evidence", label: "Analyze a tradeoff with a new algorithm pair", state: "ready" },
      { kind: "gap", label: "Theta/O distinction check", state: "later" },
      { kind: "repair", label: "Bound choice explanation", state: "later" },
    ];
  }

  return [
    { kind: "gap", label: "Algorithm design beyond the resource", state: "next" },
    { kind: "evidence", label: "Create and defend a complexity target", state: "ready" },
    { kind: "reflection", label: "Name the tradeoff you accepted", state: "later" },
    { kind: "extension", label: "Optimality proof pocket", state: "later" },
  ];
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

  document.querySelector("[data-copy-state]")?.addEventListener("click", async () => {
    const stateJson = JSON.stringify(state, null, 2);
    await navigator.clipboard.writeText(stateJson);
    state.statusMessage = "Visible JSON copied to clipboard.";
    render();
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
          <button data-command="AdvanceOutcome">Next outcome</button>
        </div>
      </section>
      ${progressionPanel()}
      ${resourceSynthesisPanel()}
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
          <div class="rail-actions">
            <button data-command="AddLearningResource">Add resource</button>
            <button data-command="SynthesizeResources">Synthesize</button>
            <button class="primary" data-command="RefinePracticeOutcome">Refine practice</button>
          </div>
        </aside>
        <section class="constellation" aria-label="Learning map">
          ${node("Asymptotic Analysis", 44, 38, "core")}
          ${node("Big-O", 22, 22)}
          ${node("Big-Theta", 67, 18)}
          ${node("Worst case", 28, 68)}
          ${node("Average case", 70, 66)}
          ${node("Formal proof", 49, 82, "gap")}
          ${resourceMapNodes()}
          ${practiceMapNode()}
        </section>
      </section>
      ${mapSynthesisPanel()}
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

function progressionPanel() {
  return `
    <section class="progression-panel" aria-label="Outcome progression">
      ${state.outcomes.map((outcome, index) => progressionStep(outcome, index)).join("")}
    </section>
    <section class="progression-history" aria-label="Progression history">
      <h2>How progression works</h2>
      <p>Evidence promotes the current outcome to demonstrated, unlocks the next reachable outcome, and rebuilds the queue around that next target.</p>
      <div class="history-list">
        ${state.progression.map((step) => `
          <article>
            <strong>${step.outcome}</strong>
            <span>${step.result}</span>
            <small>${step.evidence}</small>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function progressionStep(outcome, index) {
  const marker = index + 1;
  return `
    <article class="progression-step ${outcome.status}">
      <span>${marker}</span>
      <strong>${outcome.bloom}</strong>
      <p>${outcome.label}</p>
      <em>${outcome.status}</em>
    </article>
  `;
}

function resourceSynthesisPanel() {
  return `
    <section class="resource-workbench" aria-label="Learning resources for selected outcome">
      <article class="resource-panel">
        <div class="panel-heading">
          <div>
            <h2>Resources for this outcome</h2>
            <p>${state.resources.length} resource${state.resources.length === 1 ? "" : "s"} attached to the selected outcome</p>
          </div>
          <button data-command="AddLearningResource">Add resource</button>
        </div>
        <div class="resource-list">
          ${state.resources.map(resourceCard).join("")}
        </div>
      </article>
      <article class="resource-panel synthesis-card">
        <div class="panel-heading">
          <div>
            <h2>Synthesis</h2>
            <p>${state.synthesis.status}</p>
          </div>
          <button data-command="SynthesizeResources">Synthesize</button>
        </div>
        <p>${state.synthesis.summary}</p>
        <div class="synthesis-grid">
          <div>
            <strong>Strengths</strong>
            <ul>${state.synthesis.sharedStrengths.map((item) => `<li>${item}</li>`).join("")}</ul>
          </div>
          <div>
            <strong>Remaining gaps</strong>
            <ul>${state.synthesis.remainingGaps.map((item) => `<li>${item}</li>`).join("")}</ul>
          </div>
        </div>
      </article>
      <article class="resource-panel practice-card">
        <div class="panel-heading">
          <div>
            <h2>Practice outcome refinement</h2>
            <p>Outcome-aware practice target</p>
          </div>
          <button class="primary" data-command="RefinePracticeOutcome">Refine practice</button>
        </div>
        <strong>${state.practiceOutcome.label}</strong>
        <p>${state.practiceOutcome.refinement}</p>
      </article>
    </section>
  `;
}

function resourceCard(resource) {
  return `
    <article class="resource-card">
      <span>${resource.type} - ${resource.fit} fit</span>
      <strong>${resource.title}</strong>
      <p>${resource.contribution}</p>
      <small>Gap: ${resource.gap}</small>
    </article>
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

function resourceMapNodes() {
  return state.resources.map((resource, index) => {
    const positions = [
      [13, 46],
      [82, 38],
      [16, 84],
      [84, 78],
    ];
    const [left, top] = positions[index % positions.length];
    return `
      <article class="map-resource-node" style="left:${left}%;top:${top}%;">
        <span>${resource.type} - ${resource.fit}</span>
        <strong>${resource.title}</strong>
      </article>
    `;
  }).join("");
}

function practiceMapNode() {
  return `
    <article class="map-practice-node ${state.synthesis.status === "synthesized" ? "ready" : ""}">
      <span>Practice outcome</span>
      <strong>${state.practiceOutcome.label}</strong>
    </article>
  `;
}

function mapSynthesisPanel() {
  return `
    <section class="map-synthesis-panel" aria-label="Map synthesis">
      <article>
        <span>Resources attached</span>
        <strong>${state.resources.length}</strong>
        <p>Resource nodes orbit the selected outcome and show what learning context is feeding the map.</p>
      </article>
      <article>
        <span>Synthesis state</span>
        <strong>${state.synthesis.status}</strong>
        <p>${state.synthesis.summary}</p>
      </article>
      <article>
        <span>Practice refinement</span>
        <strong>${state.practiceOutcome.label}</strong>
        <p>${state.practiceOutcome.refinement}</p>
      </article>
    </section>
  `;
}

function bubble(who, text) {
  return `<p class="bubble ${who}">${text}</p>`;
}

function statePanel() {
  return `
    <details class="state-panel" open>
      <summary>
        <span>Visible prototype state ${state.pendingCommand ? `- pending ${state.pendingCommand}` : ""}</span>
        <button type="button" data-copy-state>Copy JSON</button>
      </summary>
      <pre>${JSON.stringify(state, null, 2)}</pre>
    </details>
  `;
}

render();
