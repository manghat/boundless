/**
 * Per-learner conveniences kept in the browser: the conversation so far and an
 * unsent draft, so closing the panel to keep watching never loses your place.
 * Always wrapped in try/catch — storage can be blocked or empty.
 */
import type { UIMessage } from "ai";

const TTL_MS = 3 * 24 * 60 * 60 * 1000;
const chatKey = (key: string) => `broadly:coach:chat:${key}`;
const draftKey = (key: string) => `broadly:coach:draft:${key}`;

export function loadChat(key: string): UIMessage[] {
  try {
    const raw = localStorage.getItem(chatKey(key));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { at?: number; messages?: unknown };
    if (!parsed.at || Date.now() - parsed.at > TTL_MS || !Array.isArray(parsed.messages)) return [];
    return parsed.messages.flatMap((m): UIMessage[] => {
      const msg = m as { id?: unknown; role?: unknown; text?: unknown };
      if (typeof msg.id !== "string" || typeof msg.text !== "string" || !msg.text) return [];
      if (msg.role !== "user" && msg.role !== "assistant") return [];
      return [{ id: msg.id, role: msg.role, parts: [{ type: "text", text: msg.text }] }];
    });
  } catch {
    return [];
  }
}

export function saveChat(key: string, messages: UIMessage[]) {
  try {
    if (!messages.length) return localStorage.removeItem(chatKey(key));
    const slim = messages.map((m) => ({
      id: m.id,
      role: m.role,
      text: m.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
    }));
    localStorage.setItem(chatKey(key), JSON.stringify({ at: Date.now(), messages: slim }));
  } catch {
    // quota or blocked — the conversation just won't survive a reload
  }
}

export function loadDraft(key: string): string {
  try {
    return localStorage.getItem(draftKey(key)) ?? "";
  } catch {
    return "";
  }
}

export function saveDraft(key: string, text: string) {
  try {
    if (text) localStorage.setItem(draftKey(key), text);
    else localStorage.removeItem(draftKey(key));
  } catch {
    // ignore
  }
}

export function messageText(message: UIMessage): string {
  return message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}
