const CHAT_SESSION_KEY = "mai-chat-session-id";
let fallbackSessionId = "";

export function createSessionId() {
  return window.crypto?.randomUUID?.() || `mai-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getSessionId() {
  try {
    let sessionId = localStorage.getItem(CHAT_SESSION_KEY);
    if (!sessionId) {
      sessionId = createSessionId();
      localStorage.setItem(CHAT_SESSION_KEY, sessionId);
    }
    return sessionId;
  } catch {
    fallbackSessionId ||= createSessionId();
    return fallbackSessionId;
  }
}

export function renewChatSession() {
  const id = createSessionId();
  fallbackSessionId = id;
  try { localStorage.setItem(CHAT_SESSION_KEY, id); } catch {}
  return id;
}

