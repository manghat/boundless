"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useChat, useObject } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { X } from "lucide-react";
import { heldUp, reopenProposal } from "@/lib/learning/follow-ups";
import { evidenceAssessment } from "@/lib/learning/schemas";
import { completeProposals, normalizeAssessment, STATE_RANK, type PartialAssessment, type ProgressUpdate } from "./assessment";
import { AssessmentView, type AssessPhase, type FollowUpOutcome, type SaveState } from "./assessment-view";
import { Conversation } from "./conversation";
import { KIND_LABEL } from "./copy";
import { friendlyError, readError } from "./errors";
import { loadChat, loadDraft, messageText, saveChat, saveDraft } from "./storage";
import type { CoachPanelProps } from "./coach-panel";

type SavedEvidence = {
  id: string;
  messages: { role: "coach" | "learner"; text: string }[];
  assessment: PartialAssessment;
  acceptedAt: string | null;
};

type Props = CoachPanelProps & {
  onClose: () => void;
  titleId: string;
  /** Desktop only: move the cursor into the composer when the panel opens. */
  focusComposerOnOpen: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const JSON_HEADERS = { "content-type": "application/json" };

const postAccept = (evidenceId: string, updates: ProgressUpdate[]) =>
  fetch(`/api/evidence/${evidenceId}/accept`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ updates }) });

/**
 * One Evidence Conversation: the coach chat, the streamed read of what the
 * learner showed, and the learner's choice about what moves on their map.
 * Lives as long as the panel is mounted (even while closed), so closing it to
 * keep watching never loses your place.
 */
export function CoachSession(props: Props) {
  const { outcomeId, attachmentId, challenge, source = "plan", nodes, nodeStates, segmentIndex, open, onProgressAccepted, onClose, titleId, headingRef } = props;
  const router = useRouter();
  // Plan conversations keep their original key so saved chats survive.
  const storageKey = source === "plan" ? `${outcomeId}:${challenge.id}` : `${source}:${outcomeId}:${challenge.id}`;

  // The server loads the challenge and map itself; we only say which and what was said.
  const request = useRef({ outcomeId, attachmentId, challengeId: challenge.id, source, segmentIndex: segmentIndex ?? null });
  useEffect(() => {
    request.current = { outcomeId, attachmentId, challengeId: challenge.id, source, segmentIndex: segmentIndex ?? null };
  }, [outcomeId, attachmentId, challenge.id, source, segmentIndex]);

  // ---- chat -----------------------------------------------------------------
  const [transport] = useState(
    () =>
      new DefaultChatTransport({
        api: "/api/coach",
        prepareSendMessagesRequest: ({ messages }) => ({ body: { ...request.current, messages } }),
      }),
  );
  const [initialMessages] = useState(() => loadChat(storageKey));
  const { messages, sendMessage, status, error, regenerate, stop, setMessages } = useChat({
    id: storageKey,
    messages: initialMessages,
    transport,
  });
  const busy = status === "submitted" || status === "streaming";
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    if (status === "ready" || status === "error") saveChat(storageKey, messages);
  }, [messages, status, storageKey]);

  const [draft, setDraft] = useState(() => loadDraft(storageKey));
  useEffect(() => {
    const t = setTimeout(() => saveDraft(storageKey, draft), 400);
    return () => clearTimeout(t);
  }, [draft, storageKey]);

  // ---- the read ---------------------------------------------------------------
  const [view, setView] = useState<"chat" | "assessment">("chat");
  const [phase, setPhase] = useState<AssessPhase>("idle");
  const [assessError, setAssessError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedEvidence | null>(null);
  const [evidenceId, setEvidenceId] = useState<string | null>(null);
  const [save, setSave] = useState<SaveState>("saved");
  const [assessedCount, setAssessedCount] = useState<number | null>(null);
  const [decisions, setDecisions] = useState<Record<string, boolean>>({});
  const [accepted, setAccepted] = useState<ProgressUpdate[] | null>(null);
  const [repairCleared, setRepairCleared] = useState(false);
  // A Follow-up Challenge's read: the learner opts in to moving its node back; it's never the default.
  const [reopenOn, setReopenOn] = useState(false);
  const [followUpOutcome, setFollowUpOutcome] = useState<FollowUpOutcome | null>(null);
  const [alreadyDecided, setAlreadyDecided] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);

  const run = useRef(0); // invalidates in-flight polling when a new read starts
  const latestKnownId = useRef<string | null>(null);
  const stopped = useRef(false);

  // The server names the evidence up front (x-evidence-id) and saves it under that id.
  const headerId = useRef<string | null>(null);
  const [assessFetch] = useState(
    () =>
      async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const res = await fetch(input, init);
        const id = res.headers.get("x-evidence-id");
        if (id) {
          headerId.current = id;
          setEvidenceId(id);
        }
        return res;
      },
  );

  const object = useObject({
    api: "/api/evidence/assess",
    schema: evidenceAssessment,
    fetch: assessFetch,
    onFinish: ({ object: final, error: invalid }) => {
      if (stopped.current) return;
      if (invalid || !final) {
        setPhase("failed");
        setAssessError("That read didn't come back in a shape I could use.");
        return;
      }
      setPhase("done");
      if (headerId.current) {
        latestKnownId.current = headerId.current;
        setSave("saved");
      } else {
        void resolveEvidence(run.current); // fallback: header missing, find the saved read instead
      }
    },
    onError: (e) => {
      if (stopped.current) return;
      setPhase("failed");
      setAssessError(friendlyError(e, "Something got in the way on my side."));
    },
  });

  const knownIds = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes]);
  const raw: PartialAssessment | undefined = phase === "idle" ? saved?.assessment : object.object;
  const assessment = useMemo(() => (raw ? normalizeAssessment(raw, knownIds) : undefined), [raw, knownIds]);
  const proposals = useMemo(
    () => completeProposals(assessment).filter((p) => STATE_RANK[nodeStates?.[p.nodeId] ?? "not-yet"] < STATE_RANK[p.to]),
    [assessment, nodeStates],
  );
  const followUpNodeId = source === "follow-up" ? (challenge.nodeIds[0] ?? null) : null;
  const followUp = useMemo(() => {
    if (!followUpNodeId) return null;
    const reopen = reopenProposal(followUpNodeId, assessment);
    // Only offer the move back from where the node actually is.
    return { nodeId: followUpNodeId, held: heldUp(followUpNodeId, assessment), reopen: nodeStates?.[followUpNodeId] === "engaged" ? null : reopen };
  }, [followUpNodeId, assessment, nodeStates]);

  const fetchLatest = useCallback(async (): Promise<SavedEvidence | null> => {
    const { outcomeId: o, challengeId: c, source: src } = request.current;
    const res = await fetch(`/api/evidence?outcomeId=${encodeURIComponent(o)}&challengeId=${encodeURIComponent(c)}&source=${src}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { evidence: SavedEvidence | null };
    return data.evidence;
  }, []);

  /** The assessment is saved server-side after it streams; wait for its id. */
  const resolveEvidence = useCallback(
    async (thisRun: number) => {
      setSave("pending");
      for (let i = 0; i < 10; i++) {
        await sleep(i === 0 ? 400 : 800);
        if (thisRun !== run.current) return;
        try {
          const ev = await fetchLatest();
          if (ev && ev.id !== latestKnownId.current) {
            latestKnownId.current = ev.id;
            setEvidenceId(ev.id);
            setSave("saved");
            return;
          }
        } catch {
          // keep trying — the connection may just be flickering
        }
      }
      if (thisRun === run.current) setSave("failed");
    },
    [fetchLatest],
  );

  // Pick an earlier read back up the first time the panel opens.
  const resumed = useRef<Promise<void> | null>(null);
  useEffect(() => {
    if (!open || resumed.current) return;
    resumed.current = (async () => {
      try {
        const ev = await fetchLatest();
        if (!ev) return;
        latestKnownId.current = ev.id;
        const local = messagesRef.current;
        const evTexts = ev.messages.map((m) => m.text);
        const sameConversation = local.length === evTexts.length && local.every((m, i) => messageText(m).trim() === evTexts[i]);
        if (local.length > 0 && !sameConversation) return; // the conversation has moved on since
        if (local.length === 0) {
          setMessages(ev.messages.map((m, i): UIMessage => ({ id: `${ev.id}-${i}`, role: m.role === "learner" ? "user" : "assistant", parts: [{ type: "text", text: m.text }] })));
          setView("assessment");
        }
        setAssessedCount(ev.messages.length);
        setSaved(ev);
        setEvidenceId(ev.id);
        setPhase("idle");
        setSave("saved");
        if (ev.acceptedAt) setAlreadyDecided(true);
      } catch {
        // resuming is a nicety; a fresh conversation is always fine
      }
    })();
  }, [open, fetchLatest, setMessages]);

  async function startAssess() {
    if (busy) return;
    const thisRun = ++run.current;
    stopped.current = false;
    setView("assessment");
    setPhase("reading");
    setAssessError(null);
    setAccepted(null);
    setRepairCleared(false);
    setReopenOn(false);
    setFollowUpOutcome(null);
    setAlreadyDecided(false);
    setDecisions({});
    setAcceptError(null);
    setEvidenceId(null);
    headerId.current = null;
    setSave("pending");
    setAssessedCount(messages.length);
    await resumed.current; // so we know which saved read is the old one
    if (thisRun !== run.current) return;
    object.clear();
    object.submit({
      ...request.current,
      messages: messages
        .map((m) => ({ role: m.role === "user" ? "learner" : "coach", text: messageText(m) }))
        .filter((m) => m.text.trim()),
    });
  }

  function stopAssess() {
    stopped.current = true;
    run.current++;
    object.stop();
    setPhase("failed");
    setAssessError(null);
  }

  async function accept() {
    if (!evidenceId || accepting) return;
    const updates = proposals.filter((p) => decisions[p.nodeId] !== false).map(({ nodeId, to }) => ({ nodeId, to }));
    const reopen = followUp?.reopen && reopenOn ? followUp.reopen : null;
    if (reopen) updates.push({ nodeId: reopen.nodeId, to: reopen.to });
    setAccepting(true);
    setAcceptError(null);
    try {
      // The row is saved just after the stream ends, so a very quick tap can beat it.
      let res = await postAccept(evidenceId, updates);
      for (let i = 0; i < 6 && res.status === 404; i++) {
        await sleep(600);
        res = await postAccept(evidenceId, updates);
      }
      if (res.status === 409) {
        setAlreadyDecided(true);
      } else if (!res.ok) {
        setAcceptError(await readError(res, "I couldn't move your map just now. Nothing changed — try again."));
      } else {
        const data = (await res.json()) as {
          accepted?: ProgressUpdate[];
          repairs?: { cleared: string | null; created: string[] } | null;
          followUps?: { settled: FollowUpOutcome | null };
        };
        const applied = data.accepted ?? updates;
        const settled = data.followUps?.settled ?? null;
        setAccepted(applied);
        setRepairCleared(Boolean(data.repairs?.cleared));
        setFollowUpOutcome(settled);
        // Moving back is the learner's call too, but it's no growth moment to celebrate.
        const grew = applied.filter((u) => !(settled?.result === "reopened" && u.nodeId === settled.nodeId));
        if (grew.length) onProgressAccepted?.(grew);
        // Repairs and follow-ups reorder the queue and the Desk even when the map stays as it is.
        if (applied.length || settled || data.repairs?.cleared || data.repairs?.created.length) router.refresh();
      }
    } catch {
      setAcceptError("The connection dropped before I could move your map. Nothing changed — try again.");
    } finally {
      setAccepting(false);
    }
  }

  function startOver() {
    run.current++;
    stop();
    object.clear();
    setMessages([]);
    saveChat(storageKey, []);
    setDraft("");
    setPhase("idle");
    setSaved(null);
    setEvidenceId(null);
    setAssessedCount(null);
    setAccepted(null);
    setRepairCleared(false);
    setReopenOn(false);
    setFollowUpOutcome(null);
    setAlreadyDecided(false);
    setView("chat");
  }

  const learnerChars = messages.filter((m) => m.role === "user").reduce((n, m) => n + messageText(m).length, 0);
  const learnerTurns = messages.filter((m) => m.role === "user").length;
  const hasAssessment = phase !== "idle" || saved !== null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-start gap-3 border-b border-rule-soft px-5 pb-4 pt-4 md:pt-5">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Evidence conversation · {KIND_LABEL[challenge.kind]}</p>
          <h2 id={titleId} ref={headingRef} tabIndex={-1} className="display mt-1 text-[1.125rem] leading-snug outline-none">
            {challenge.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the coach"
          className="-mr-1.5 grid size-7 shrink-0 place-items-center rounded-md text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
        >
          <X className="size-[1.125rem]" aria-hidden />
        </button>
      </header>

      {view === "chat" ? (
        <Conversation
          challenge={challenge}
          nodes={nodes}
          nodeStates={nodeStates}
          messages={messages}
          status={status}
          error={error ? friendlyError(error, "We lost the thread for a moment.") : null}
          draft={draft}
          onDraftChange={setDraft}
          onSend={(text) => {
            setDraft("");
            void sendMessage({ text });
          }}
          onStop={() => void stop()}
          onRetry={() => void regenerate()}
          onStartOver={startOver}
          focusComposer={open && props.focusComposerOnOpen}
          assess={{
            canAssess: learnerChars >= 24,
            emphasise: learnerTurns >= 2 && learnerChars >= 120,
            hasAssessment,
            stale: hasAssessment && assessedCount !== messages.length,
            onAssess: () => void startAssess(),
            onPeek: () => setView("assessment"),
          }}
        />
      ) : (
        <AssessmentView
          assessment={assessment}
          phase={phase}
          error={assessError}
          nodes={nodes}
          nodeStates={nodeStates}
          save={save}
          proposals={proposals}
          decisions={decisions}
          onToggle={(id) => setDecisions((d) => ({ ...d, [id]: d[id] === false }))}
          accepting={accepting}
          acceptError={acceptError}
          accepted={accepted}
          alreadyDecided={alreadyDecided}
          repairCleared={repairCleared}
          followUp={followUp ? { ...followUp, reopenOn, onToggleReopen: () => setReopenOn((on) => !on), outcome: followUpOutcome } : null}
          onAccept={() => void accept()}
          onRetryAssess={() => void startAssess()}
          onRetrySave={() => void resolveEvidence(run.current)}
          onStop={stopAssess}
          onBack={() => setView("chat")}
          onClose={onClose}
        />
      )}
    </div>
  );
}
