import { N8N_WEBHOOK_URL, N8N_PROGRESS_URL, N8N_HEALTH_URL, N8N_REQUEST_TIMEOUT_MS, getAgentReply, readN8nResponse } from "./modules/api.js";
import { configureMarkdown, refreshMarkdownLanguage, copyCodeText, renderActivities, renderMarkdown, renderSources } from "./modules/markdown.js";
import { createSessionId, getSessionId, renewChatSession } from "./modules/storage.js";
const input = document.getElementById("promptInput");
const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const conversation = document.getElementById("conversation");
const toast = document.getElementById("toast");
const themeBtn = document.getElementById("themeBtn");
const voiceOverlay = document.getElementById("voiceOverlay");
const voiceStatus = document.getElementById("voiceStatus");
const voiceLiveReply = document.getElementById("voiceLiveReply");
const n8nStatusDot = document.querySelector(".status-dot");
const LANGUAGE_KEY = "mai-ui-language";
const UI_TEXT = {
  en: { eyebrow:"IDEAS WITHOUT LIMITS", headline:"Think Infinite", suggestionPython:"Help me build a Python project", suggestionExplain:"Explain a complex idea simply", suggestionExplore:"Help me explore a new idea", messageLabel:"Message M.AI", inputPlaceholder:"Ask M.AI anything...", voiceInput:"Voice input", sendMessage:"Send message", disclaimer:"A place where ideas grow, curiosity thrives, and possibilities unfold.", tryPrompt:"Try a prompt", conversation:"Conversation", footerCenter:"Designed for curiosity.", footerRight:"Private workspace", colorTheme:"Color theme", assistant:"M.AI assistant", voiceConversation:"M.AI voice conversation", listening:"Listening…", endVoice:"End voice conversation", thinking:"M.AI is thinking…", speaking:"M.AI is speaking…", waiting:"Waiting for M.AI…", writing:"Writing your reply…", waitingProgress:"Waiting for progress from n8n…", requestProgress:"Request progress", searching:"Searching the web", reading:"Reading reference materials", preparing:"Preparing your answer", working:"Working", completed:"Completed", failed:"Failed", waitingStatus:"Waiting", sources:"Sources & References", activity:"Activity", toolUsed:"Tool used", copy:"Copy", copied:"Copied", copyFailed:"Copy failed", n8nUrl:"M.AI requires a configured backend in this public edition.", emptyReply:"n8n returned an empty response.", unreachable:"I couldn’t reach M.AI.", requestTimeout:"The request timed out. Please try again.", voiceNoText:"Voice reply received, but n8n did not include the reply text.", voiceFailed:"M.AI couldn’t complete this voice reply.", voiceEnded:"Voice conversation ended before the reply arrived.", reachError:"Couldn’t reach M.AI", voiceWebhookError:"Voice request failed. Check the n8n webhook response.", micPermission:"Allow microphone and speech recognition access, then try again.", oneLane:"One speech language is unavailable. Continuing with the other language.", speechNetwork:"Speech recognition needs an internet connection. Check your connection and try again.", browserSpeech:"This browser could not start speech recognition. Try the latest desktop Chrome.", unsupportedVoice:"Live voice input is not supported in this browser. Try the latest Chrome.", micAccess:"Allow microphone access for this website, then try again.", micStart:"Could not start the microphone. Check that it is connected.", noMicrophone:"This browser does not provide microphone audio tracks.", voiceOnlyAudio:"The voice response needs reply text or audio data.", voiceNoReply:"The webhook returned no reply or audio.", audioEmpty:"n8n returned an empty audio response.", playAudio:"The returned audio could not be played.", switchTheme:"Switch to {mode} mode", dark:"dark", light:"light", sessionError:"n8n returned HTTP {status}: {detail}", replyFieldError:"n8n response must include a text field such as output, response, or message." },
  ar: { eyebrow:"أفكار بلا حدود", headline:"فكّر بلا حدود", suggestionPython:"ساعدني في بناء مشروع بايثون", suggestionExplain:"اشرح فكرة معقدة ببساطة", suggestionExplore:"ساعدني في استكشاف فكرة جديدة", messageLabel:"أرسل رسالة إلى M.AI", inputPlaceholder:"اسأل M.AI أي شيء...", voiceInput:"إدخال صوتي", sendMessage:"إرسال الرسالة", disclaimer:"مساحة تنمو فيها الأفكار ويزدهر الفضول وتتسع الاحتمالات.", tryPrompt:"جرّب أحد الاقتراحات", conversation:"المحادثة", footerCenter:"صُمم بدافع الفضول.", footerRight:"مساحة خاصة", colorTheme:"السمة اللونية", assistant:"مساعد M.AI", voiceConversation:"محادثة صوتية مع M.AI", listening:"أستمع إليك…", endVoice:"إنهاء المحادثة الصوتية", thinking:"يفكر M.AI…", speaking:"يتحدث M.AI…", waiting:"بانتظار M.AI…", writing:"يكتب الرد…", waitingProgress:"بانتظار تحديث من n8n…", requestProgress:"تقدّم الطلب", searching:"يبحث في الويب", reading:"يقرأ المواد المرجعية", preparing:"يحضّر إجابتك", working:"جارٍ العمل", completed:"اكتمل", failed:"تعذّر التنفيذ", waitingStatus:"بانتظار البدء", sources:"المصادر والمراجع", activity:"النشاط", toolUsed:"استخدم أداة", copy:"نسخ", copied:"تم النسخ", copyFailed:"تعذّر النسخ", n8nUrl:"تحتاج M.AI إلى خادم متصل في النسخة العامة.", emptyReply:"أعاد n8n استجابة فارغة.", unreachable:"تعذّر الاتصال بـ M.AI.", requestTimeout:"انتهت مهلة الطلب. حاول مرة أخرى.", voiceNoText:"وصل الرد الصوتي، لكن n8n لم يرفق نص الرد.", voiceFailed:"تعذّر على M.AI إكمال هذا الرد الصوتي.", voiceEnded:"انتهت المحادثة الصوتية قبل وصول الرد.", reachError:"تعذّر الاتصال بـ M.AI", voiceWebhookError:"فشل الطلب الصوتي. تحقق من استجابة n8n webhook.", micPermission:"اسمح باستخدام الميكروفون والتعرّف على الكلام، ثم حاول مجددًا.", oneLane:"لغة واحدة غير متاحة؛ سنواصل باللغة الأخرى.", speechNetwork:"يتطلب التعرّف على الكلام اتصالًا بالإنترنت. تحقق من اتصالك.", browserSpeech:"تعذّر بدء التعرّف على الكلام في هذا المتصفح. جرّب أحدث إصدار من Chrome للحاسوب.", unsupportedVoice:"الإدخال الصوتي المباشر غير مدعوم في هذا المتصفح. جرّب أحدث إصدار من Chrome.", micAccess:"اسمح للموقع باستخدام الميكروفون، ثم حاول مجددًا.", micStart:"تعذّر تشغيل الميكروفون. تحقق من اتصاله.", noMicrophone:"لا يوفّر هذا المتصفح مسارًا صوتيًا من الميكروفون.", voiceOnlyAudio:"يحتاج الرد الصوتي إلى نص أو بيانات صوتية.", voiceNoReply:"لم يُرجع webhook نصًا أو صوتًا.", audioEmpty:"أعاد n8n ملفًا صوتيًا فارغًا.", playAudio:"تعذّر تشغيل الملف الصوتي المُعاد.", switchTheme:"التبديل إلى الوضع {mode}", dark:"الداكن", light:"الفاتح", sessionError:"أعاد n8n خطأ HTTP {status}: {detail}", replyFieldError:"يجب أن تتضمن استجابة n8n حقلًا نصيًا مثل output أو response أو message." }
};
Object.assign(UI_TEXT.en, {startVoice:"Start voice conversation"});
Object.assign(UI_TEXT.ar, {startVoice:"بدء المحادثة الصوتية"});
Object.assign(UI_TEXT.en, {online:"Online", offline:"Offline"});
Object.assign(UI_TEXT.ar, {online:"Online", offline:"Offline"});
Object.assign(UI_TEXT.en, {connecting:"Connecting to M.AI…",processing:"M.AI is processing your request…",receiving:"Receiving response…"});
Object.assign(UI_TEXT.ar, {connecting:"جارٍ الاتصال بـ M.AI…",processing:"يعالج M.AI طلبك…",receiving:"يصل الرد…"});
Object.assign(UI_TEXT.en, {editMessage:"Edit", regenerate:"Regenerate", editing:"Editing previous message — send to update", cancelEdit:"Cancel edit", updateMessage:"Update message"});
Object.assign(UI_TEXT.ar, {editMessage:"تعديل", regenerate:"إعادة التوليد", editing:"تعديل رسالة سابقة — أرسلها للتحديث", cancelEdit:"إلغاء التعديل", updateMessage:"تحديث الرسالة"});
Object.assign(UI_TEXT.en, {language:"Language", home:"M.AI home", scrollableTable:"Scrollable table"});
Object.assign(UI_TEXT.ar, {language:"اللغة", home:"الصفحة الرئيسية لـ M.AI", online:"متصل", offline:"غير متصل", scrollableTable:"جدول قابل للتمرير أفقيًا"});
Object.assign(UI_TEXT.en, {voiceCancelled:"Voice conversation ended before the reply arrived."});
Object.assign(UI_TEXT.ar, {voiceCancelled:"انتهت المحادثة الصوتية قبل وصول الرد."});
const PROMPT_OPTIONS = [
  { en:"Help me build a Python project", ar:"ساعدني في بناء مشروع بايثون" },
  { en:"Explain a complex idea simply", ar:"اشرح فكرة معقدة ببساطة" },
  { en:"Help me explore a new idea", ar:"ساعدني في استكشاف فكرة جديدة" },
  { en:"Plan a focused study session", ar:"خطط لجلسة مذاكرة مركزة" },
  { en:"Explain solar panels with an example", ar:"اشرح الألواح الشمسية مع مثال" },
  { en:"Help me write a clear email", ar:"ساعدني في كتابة بريد واضح" },
  { en:"Suggest a simple weekend project", ar:"اقترح مشروعًا بسيطًا لعطلة نهاية الأسبوع" },
  { en:"Break a big goal into small steps", ar:"قسّم هدفًا كبيرًا إلى خطوات صغيرة" },
  { en:"Create a simple weekly plan", ar:"أنشئ خطة أسبوعية بسيطة" },
  { en:"Give me a creative writing idea", ar:"اقترح فكرة للكتابة الإبداعية" },
  { en:"Explain a new concept with an example", ar:"اشرح مفهومًا جديدًا مع مثال" },
  { en:"Help me prepare for a presentation", ar:"ساعدني في الاستعداد لعرض تقديمي" },
  { en:"Suggest a book based on my interests", ar:"اقترح كتابًا يناسب اهتماماتي" },
  { en:"Make my writing clearer", ar:"اجعل كتابتي أوضح" },
  { en:"Suggest ways to learn Python", ar:"اقترح طرقًا لتعلّم بايثون" }
];
const promptSuggestions = document.querySelector(".prompt-suggestions");
if (!N8N_WEBHOOK_URL) {
  document.getElementById("publicModeNotice").hidden = false;
  for (const control of [input, sendBtn, micBtn, ...document.querySelectorAll(".prompt-suggestion")]) control.disabled = true;
}
let currentLanguage = "en";
function t(key, values = {}) {
  return (UI_TEXT[currentLanguage][key] || UI_TEXT.en[key] || key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}
function renderPromptSuggestions(language = currentLanguage) {
  if (!N8N_WEBHOOK_URL) { if (promptSuggestions) promptSuggestions.hidden = true; return; }
  if (!promptSuggestions) return;
  const shuffled = [...PROMPT_OPTIONS];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const fragment = document.createDocumentFragment();
  shuffled.slice(0, 3).forEach(({ en, ar }) => {
    const button = document.createElement("button");
    button.className = "prompt-suggestion";
    button.type = "button";
    button.dataset.promptEn = en;
    button.dataset.promptAr = ar;
    button.dataset.promptSuggestion = language === "ar" ? ar : en;
    button.lang = language;
    button.dir = language === "ar" ? "rtl" : "ltr";
    button.textContent = button.dataset.promptSuggestion;
    fragment.append(button);
  });
  promptSuggestions.replaceChildren(fragment);
}
configureMarkdown(t);
function renderConnectionStatus() {
  const hintText = document.getElementById("hintText");
  const composerHint = document.querySelector(".composer-hint");
  const isOnline = n8nStatusDot?.classList.contains("is-online") || false;
  composerHint?.classList.toggle("is-online", isOnline);
  if (!hintText || requestInProgress || editingTurnId || voiceModeActive) return;
  hintText.textContent = t(isOnline ? "online" : "offline");
}

function setN8nStatus(isOnline) {
  if (!n8nStatusDot) return;
  n8nStatusDot.classList.toggle("is-online", isOnline);
  n8nStatusDot.title = t(isOnline ? "online" : "offline");
  renderConnectionStatus();
}

function applyLanguage(language) {
  currentLanguage = language === "ar" ? "ar" : "en";
  const isArabic = currentLanguage === "ar";
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = isArabic ? "rtl" : "ltr";
  document.body.dataset.language = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); el.dir = isArabic ? "rtl" : "ltr"; });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  document.querySelectorAll("[data-i18n-title]").forEach((el) => el.title = t(el.dataset.i18nTitle));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); el.dir = isArabic ? "rtl" : "ltr"; });
  document.querySelectorAll("[data-prompt-en]").forEach((el) => {
    const prompt = el.dataset[`prompt${isArabic ? "Ar" : "En"}`];
    el.dataset.promptSuggestion = prompt;
    el.textContent = prompt;
    el.lang = currentLanguage;
    el.dir = isArabic ? "rtl" : "ltr";
  });
  document.querySelectorAll(".message-action").forEach((button) => {
    const labelKey = button.dataset.messageAction === "edit" ? "editMessage" : button.dataset.messageAction === "regenerate" ? "regenerate" : "copy";
    button.setAttribute("aria-label", t(labelKey));
    button.title = t(labelKey);
  });
  document.title = isArabic ? "M.AI — أفكار بلا حدود" : "M.AI — Ideas without limits";
  refreshMarkdownLanguage();
  if (themeBtn) {
    themeBtn.setAttribute("aria-label", t("switchTheme", {mode:t(document.body.classList.contains("light") ? "dark" : "light")}));
    themeBtn.title = themeBtn.getAttribute("aria-label");
  }
  syncMicLabel();
  if (voiceModeActive && ["listening", "speaking"].includes(voiceOverlay.dataset.state)) {
    voiceStatus.textContent = t(voiceOverlay.dataset.state);
  }
  renderConnectionStatus();
  try { localStorage.setItem(LANGUAGE_KEY, currentLanguage); } catch {}
}
// Restore the workspace's saved M.AI language when embedded.
window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type !== "INFINITE_LEARNING_LANGUAGE") return;
  applyLanguage(event.data.language === "ar" ? "ar" : "en");
});
let voiceModeActive = false;

async function checkN8nStatus() {
  if (!N8N_WEBHOOK_URL) { setN8nStatus(false); return; }
  if (!n8nStatusDot) return;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 2500);

  try {
    try {
      const response = await fetch(N8N_HEALTH_URL, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });
      setN8nStatus(response.ok);
      return;
    } catch {
      // A CORS restriction can hide the status. Retry as an opaque request to
      // distinguish a reachable local server from a connection failure.
      await fetch(N8N_HEALTH_URL, {
        method: "GET",
        mode: "no-cors",
        cache: "no-store",
        signal: controller.signal,
      });
    }

    setN8nStatus(true);
  } catch {
    setN8nStatus(false);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

let healthTimer = 0;
function setWorkspaceActive(active) {
  window.clearInterval(healthTimer);
  healthTimer = 0;
  if (active) {
    checkN8nStatus();
    healthTimer = window.setInterval(checkN8nStatus, 15000);
  }
}
setWorkspaceActive(true);
window.addEventListener("message", event => {
  if (event.source === window.parent && event.data?.type === "INFINITE_LEARNING_ACTIVE") {
    setWorkspaceActive(Boolean(event.data.active));
  }
});
window.addEventListener("online", checkN8nStatus);
window.addEventListener("offline", () => setN8nStatus(false));
let voiceAudioContext = null;
let voiceRequestController = null;
const VOICE_TRANSCRIPTION_LANES = [
  { key: "ar", language: "ar-EG" },
  { key: "en", language: "en-US" },
];
let voiceRecognitions = new Map();
let voiceRecognitionTracks = new Map();
let voiceDisabledLanes = new Set();
let voiceMicStream = null;
let voiceTranscriptBuffer = { ar: "", en: "" };
let voiceTurnTimer = null;
let voiceRestartTimer = null;
let voiceTurnInFlight = false;
let voiceCaptionFrame = null;
let voiceCaptionSentence = -1;
let voiceCaptionWord = -1;
let voiceCaptionActiveWord = null;
let voiceCaptionActiveText = "";
let voiceCaptionActiveLength = -1;
let activeVoiceAudio = null;
let activeVoiceObjectUrl = null;
let activeVoiceSourceNode = null;
let voicePlaybackAnalyser = null;
let finishVoicePlayback = null;
let voiceOrbAnimationFrame = null;
let voiceOrbLevel = 0;
let voicePulseUntil = 0;
let toastTimer;
let requestInProgress = false;
let editingTurnId = "";
const textTurns = new Map();
let nextTurnId = 0;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function addMessage(text, type) {
  const item = document.createElement("div");
  item.className = `message ${type}`;
  item.dir = "auto";
  if (type === "system" && !item.classList.contains("pending")) renderMarkdown(item, text);
  else item.textContent = text;
  conversation.appendChild(item);
  requestAnimationFrame(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  return item;
}

function addTurnActions(message, actions) {
  message.querySelector(".message-actions")?.remove();
  const toolbar = document.createElement("div");
  toolbar.className = "message-actions";
  const icons = {
    edit: "M3 17.25V21h3.75L18.81 8.94l-3.75-3.75L3 17.25Zm17.71-10.04a1 1 0 0 0 0-1.42l-2.5-2.5a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 2-1.66Z",
    regenerate: "M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5M4 13a8.1 8.1 0 0 0 15.5 2M20 20v-5h-5",
    copy: "M8 8.5A1.5 1.5 0 0 1 9.5 7h9A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 8 17.5v-9ZM5 16H4.5A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4h9A1.5 1.5 0 0 1 15 5.5V6"
  };
  const labelKeys = { edit: "editMessage", regenerate: "regenerate", copy: "copy" };
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "message-action";
    button.dataset.messageAction = action;
    button.setAttribute("aria-label", t(labelKeys[action]));
    button.title = t(labelKeys[action]);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", icons[action]);
    svg.append(path);
    button.append(svg);
    toolbar.append(button);
  });
  message.append(toolbar);
}

function removeMessagesAfter(message) {
  let next = message.nextElementSibling;
  while (next) {
    const following = next.nextElementSibling;
    next.remove();
    next = following;
  }
}

function normalizeExecutionStage(value) {
  const key = String(value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  const aliases = {
    search: "searching_web", web_search: "searching_web", search_web: "searching_web", search_the_web: "searching_web", searching_the_web: "searching_web", search_the_web_in_tavily: "searching_web", tavily: "searching_web", tavily_search: "searching_web",
    reading_reference_materials: "reading_references", read_references: "reading_references", reference_materials: "reading_references", book_reader: "reading_references",
    preparing_your_answer: "preparing_answer", preparing: "preparing_answer", answer_generation: "preparing_answer", generating_answer: "preparing_answer",
  };
  const normalized = aliases[key] || key;
  return EXECUTION_STAGES[normalized] ? normalized : "";
}

function extractProgressEvents(payload) {
  if (Array.isArray(payload)) return payload.flatMap(extractProgressEvents);
  if (!payload || typeof payload !== "object") return [];
  for (const key of ["events", "updates", "progress"]) {
    if (Array.isArray(payload[key])) return payload[key].flatMap(extractProgressEvents);
  }
  if (payload.event && typeof payload.event === "object") return extractProgressEvents(payload.event);
  if (payload.stage || payload.step) return [payload];
  for (const key of ["json", "body", "data", "result", "items"]) {
    if (payload[key] && typeof payload[key] === "object") {
      const events = extractProgressEvents(payload[key]);
      if (events.length) return events;
    }
  }
  if (payload.progress && typeof payload.progress === "object") return extractProgressEvents(payload.progress);
  return [];
}

function showExecutionProgress(container, onStageChange) {
  const progress = document.createElement("div");
  progress.className = "execution-progress";
  progress.setAttribute("role", "status");
  progress.setAttribute("aria-live", "polite");
  progress.setAttribute("aria-label", t("requestProgress"));
  const empty = document.createElement("div");
  empty.className = "execution-progress-empty";
  empty.textContent = t("waitingProgress");
  progress.append(empty);
  const rows = new Map();

  const applyEvent = (event) => {
    const stageKey = normalizeExecutionStage(event.stage || event.step || event.name);
    if (!stageKey) return;
    const rawStatus = String(event.status || event.state || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
    const status = ["working", "started", "running", "in_progress", "processing"].includes(rawStatus)
      ? t("working")
      : ["completed", "complete", "done", "success", "succeeded"].includes(rawStatus)
        ? t("completed")
        : ["failed", "error", "errored"].includes(rawStatus)
          ? t("failed")
          : rawStatus === "waiting" || rawStatus === "pending"
            ? t("waitingStatus")
            : "";
    if (!status) return;

    let rowParts = rows.get(stageKey);
    if (!rowParts) {
      empty.remove();
      const row = document.createElement("div");
      row.className = "execution-step";
      const indicator = document.createElement("span");
      indicator.className = "execution-step-indicator";
      indicator.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "execution-step-label";
      label.textContent = t(EXECUTION_STAGES[stageKey]);
      const state = document.createElement("span");
      state.className = "execution-step-status";
      row.append(indicator, label, state);
      progress.append(row);
      rowParts = { row, state };
      rows.set(stageKey, rowParts);
    }

    rowParts.row.classList.toggle("is-working", status === "Working");
    rowParts.row.classList.toggle("is-complete", status === "Completed");
    rowParts.row.classList.toggle("is-failed", status === "Failed");
    rowParts.row.classList.toggle("is-waiting", status === "Waiting");
    rowParts.state.textContent = status;
    onStageChange?.(t(EXECUTION_STAGES[stageKey]), status);
  };

  container.replaceChildren(progress);
  return { update: (payload) => extractProgressEvents(payload).forEach(applyEvent) };
}

function monitorN8nProgress(requestId, progress, requestSignal) {
  let stopped = false;
  let timer = 0;
  let activeController = null;
  const endpoint = new URL(N8N_PROGRESS_URL);
  endpoint.searchParams.set("requestId", requestId);

  const poll = async () => {
    if (stopped || requestSignal?.aborted) return;
    const controller = new AbortController();
    activeController = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 2500);
    const abortWithRequest = () => controller.abort();
    requestSignal?.addEventListener("abort", abortWithRequest, { once: true });
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller.signal,
      });
      if (response.ok) progress.update(await response.json());
    } catch {
      // Progress is optional until the matching n8n progress workflow is configured.
    } finally {
      window.clearTimeout(timeoutId);
      requestSignal?.removeEventListener("abort", abortWithRequest);
      if (activeController === controller) activeController = null;
    }
    if (!stopped && !requestSignal?.aborted) timer = window.setTimeout(poll, 1200);
  };

  poll();
  return () => {
    stopped = true;
    window.clearTimeout(timer);
    activeController?.abort();
  };
}

async function submitToN8n(displayText, requestBody, isFormData = false, options = {}) {
  if (requestInProgress) return;
  if (!N8N_WEBHOOK_URL) {
    showToast(t("n8nUrl"));
    return;
  }

  const turnId = options.turnId || `text-${++nextTurnId}`;
  const userMessage = options.userMessage || addMessage(displayText, "user");
  userMessage.dataset.turnId = turnId;
  userMessage.dataset.messageText = displayText;
  if (!options.userMessage) addTurnActions(userMessage, ["copy", "edit"]);
  document.body.classList.add("has-conversation");
  requestInProgress = true;
  sendBtn.disabled = true;
  micBtn.disabled = true;
  const hintText = document.getElementById("hintText");
  hintText.textContent = t("connecting");
  const pendingReply = options.assistantMessage || addMessage(t("thinking"), "system pending");
  pendingReply.classList.add("pending");
  pendingReply.replaceChildren();
  pendingReply.dataset.turnId = turnId;
  let turnSessionId = getSessionId();
  if (!isFormData && typeof requestBody === "string") {
    try { turnSessionId = JSON.parse(requestBody).sessionId || turnSessionId; } catch {}
  }
  textTurns.set(turnId, { question: displayText, userMessage, assistantMessage: pendingReply, sessionId: turnSessionId });
  const requestId = createSessionId();
  const progress = showExecutionProgress(pendingReply, (stage, status) => {
    hintText.textContent = `${stage} · ${status}`;
  });
  const stopProgressWatch = monitorN8nProgress(requestId, progress);
  let outgoingBody = requestBody;
  if (isFormData && requestBody instanceof FormData) {
    requestBody.set("requestId", requestId);
    requestBody.set("language", currentLanguage);
  } else if (typeof requestBody === "string") {
    try {
      outgoingBody = JSON.stringify({ ...JSON.parse(requestBody), requestId, language: currentLanguage });
    } catch {
      // Leave non-JSON request bodies as supplied.
    }
  }

  const requestController = new AbortController();
  const requestTimeout = window.setTimeout(() => requestController.abort(), N8N_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: isFormData
        ? { Accept: "text/event-stream, application/x-ndjson, application/json, text/plain, audio/*" }
        : { "Content-Type": "application/json", Accept: "text/event-stream, application/x-ndjson, application/json, text/plain" },
      body: outgoingBody,
      signal: requestController.signal,
    });
    hintText.textContent = t("processing");
    let hasStreamedText = false;
    const result = await readN8nResponse(response, (chunk) => {
      if (!hasStreamedText) {
        hasStreamedText = true;
        pendingReply.classList.remove("pending");
        hintText.textContent = t("receiving");
      }
      pendingReply.textContent += chunk;
    });
    stopProgressWatch();
    renderMarkdown(pendingReply, result.reply);
    renderActivities(pendingReply, result.activities);
    pendingReply.classList.remove("pending");
    renderSources(pendingReply, result.sources);
    const completedTurn = textTurns.get(turnId);
    if (completedTurn) completedTurn.reply = result.reply;
    addTurnActions(pendingReply, ["regenerate", "copy"]);
    addTurnActions(userMessage, ["copy", "edit"]);
  } catch (error) {
    stopProgressWatch();
    console.error("M.AI n8n request failed:", error);
    pendingReply.textContent = t(error?.name === "AbortError" ? "requestTimeout" : "unreachable");
    pendingReply.classList.remove("pending");
    addTurnActions(userMessage, ["copy", "edit"]);
  } finally {
    window.clearTimeout(requestTimeout);
    stopProgressWatch();
    requestInProgress = false;
    sendBtn.disabled = false;
    micBtn.disabled = false;
    sendBtn.setAttribute("aria-label", t("sendMessage"));
    renderConnectionStatus();
  }
}

function sendMessage() {
  const text = input.value.trim();
  if (!text || requestInProgress || voiceModeActive) return;
  input.value = "";
  input.style.height = "auto";
  input.dispatchEvent(new Event("input"));
  if (editingTurnId) {
    const turnId = editingTurnId;
    const turn = textTurns.get(turnId);
    editingTurnId = "";
    if (!turn) return;
    removeMessagesAfter(turn.userMessage);
    for (const [id, item] of textTurns) if (!item.userMessage.isConnected) textTurns.delete(id);
    turn.userMessage.textContent = text;
    turn.userMessage.dataset.messageText = text;
    addTurnActions(turn.userMessage, ["copy", "edit"]);
    turn.assistantMessage = null;
    const sessionId = renewChatSession();
    return submitToN8n(text, JSON.stringify({ chatInput: text, sessionId, mode: "text" }), false, { turnId, userMessage: turn.userMessage });
  }
  return submitToN8n(text, JSON.stringify({ chatInput: text, sessionId: getSessionId(), mode: "text" }));
}

sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && editingTurnId) {
    editingTurnId = "";
    input.value = "";
    renderConnectionStatus();
    sendBtn.setAttribute("aria-label", t("sendMessage"));
    return;
  }
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
conversation.addEventListener("click", (event) => {
  const button = event.target.closest("[data-message-action]");
  if (!button || requestInProgress || voiceModeActive) return;
  const message = button.closest(".message");
  const turnId = message?.dataset.turnId;
  const turn = turnId && textTurns.get(turnId);
  if (!turn) return;

  if (button.dataset.messageAction === "copy") {
    const text = message.classList.contains("user") ? turn.question : turn.reply || "";
    if (!text) return;
    copyCodeText(text).then(() => showToast(t("copied"))).catch(() => showToast(t("copyFailed")));
    return;
  }

  if (button.dataset.messageAction === "edit") {
    editingTurnId = turnId;
    input.value = turn.question;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.getElementById("hintText").textContent = t("editing");
    sendBtn.setAttribute("aria-label", t("updateMessage"));
    input.focus();
    return;
  }

  if (button.dataset.messageAction === "regenerate") {
    const startsNewBranch = Boolean(turn.assistantMessage.nextElementSibling);
    removeMessagesAfter(turn.assistantMessage);
    for (const [id, item] of textTurns) if (!item.userMessage.isConnected) textTurns.delete(id);
    if (startsNewBranch) turn.sessionId = renewChatSession();
    return submitToN8n(turn.question, JSON.stringify({ chatInput: turn.question, sessionId: turn.sessionId || getSessionId(), mode: "text" }), false, turn);
  }
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
});

promptSuggestions?.addEventListener("click", (event) => {
  const suggestion = event.target.closest(".prompt-suggestion");
  if (!suggestion || !promptSuggestions.contains(suggestion)) return;
  input.value = suggestion.dataset.promptSuggestion || "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.focus();
});

function setVoiceState(state, message) {
  voiceOverlay.dataset.state = state;
  const key = { listening:"listening", thinking:"thinking", speaking:"speaking" }[state];
  voiceStatus.textContent = state === "error" ? t("reachError") : key && !message.includes(" · ") ? t(key) : message;
  if (state === "speaking") startVoiceOrbAnimation();
  else stopVoiceOrbAnimation();
}

function startSpeechRecognition() {
  if (!voiceModeActive || voiceTurnInFlight || !voiceMicStream) return;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const sourceTrack = voiceMicStream.getAudioTracks()[0];
  if (!Recognition || !sourceTrack || sourceTrack.readyState !== "live") return;

  for (const lane of VOICE_TRANSCRIPTION_LANES) {
    if (!voiceModeActive || !voiceMicStream) return;
    if (voiceRecognitions.has(lane.key) || voiceDisabledLanes.has(lane.key)) continue;

    const recognition = new Recognition();
    const audioTrack = sourceTrack.clone();
    voiceRecognitions.set(lane.key, recognition);
    voiceRecognitionTracks.set(lane.key, audioTrack);
    recognition.lang = lane.language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let receivedFinalText = false;
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript?.trim();
        if (result.isFinal && transcript) {
          voiceTranscriptBuffer[lane.key] = `${voiceTranscriptBuffer[lane.key]} ${transcript}`.trim();
          receivedFinalText = true;
        }
      }
      if (receivedFinalText) {
        window.clearTimeout(voiceTurnTimer);
        voiceTurnTimer = window.setTimeout(flushVoiceTranscript, 1700);
      }
    };

    recognition.onerror = (event) => {
      if (["not-allowed", "service-not-allowed", "audio-capture"].includes(event.error)) {
        voiceDisabledLanes.add(lane.key);
        const remainingLane = VOICE_TRANSCRIPTION_LANES.some((candidate) =>
          candidate.key !== lane.key && !voiceDisabledLanes.has(candidate.key)
        );
        if (!remainingLane) {
          showToast(t("micPermission"));
          endVoiceConversation();
        } else {
          showToast(t("oneLane"));
        }
      } else if (event.error === "network") {
        voiceDisabledLanes.add(lane.key);
        const remainingLane = VOICE_TRANSCRIPTION_LANES.some((candidate) =>
          candidate.key !== lane.key && !voiceDisabledLanes.has(candidate.key)
        );
        if (!remainingLane) {
          showToast(t("speechNetwork"));
          endVoiceConversation();
        } else {
          showToast(t("oneLane"));
        }
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        console.warn(`Speech recognition issue (${lane.key}):`, event.error);
      }
    };

    recognition.onend = () => {
      if (voiceRecognitions.get(lane.key) === recognition) voiceRecognitions.delete(lane.key);
      const endedTrack = voiceRecognitionTracks.get(lane.key);
      if (endedTrack === audioTrack) voiceRecognitionTracks.delete(lane.key);
      audioTrack.stop();
      if (!voiceModeActive || voiceTurnInFlight) return;
      if ((voiceTranscriptBuffer.ar || voiceTranscriptBuffer.en) && !voiceTurnTimer) {
        voiceTurnTimer = window.setTimeout(flushVoiceTranscript, 1700);
      }
      scheduleSpeechRecognition();
    };

    try {
      recognition.start(audioTrack);
      micBtn.classList.add("listening");
      setVoiceState("listening", "Listening…");
    } catch (error) {
      if (voiceRecognitions.get(lane.key) === recognition) voiceRecognitions.delete(lane.key);
      if (voiceRecognitionTracks.get(lane.key) === audioTrack) voiceRecognitionTracks.delete(lane.key);
      audioTrack.stop();
      voiceDisabledLanes.add(lane.key);
      console.warn(`Speech recognition could not start (${lane.key}):`, error);
      const remainingLane = VOICE_TRANSCRIPTION_LANES.some((candidate) =>
        candidate.key !== lane.key && !voiceDisabledLanes.has(candidate.key)
      );
      if (!remainingLane) {
        showToast(t("browserSpeech"));
        endVoiceConversation();
      }
    }
  }
}

function scheduleSpeechRecognition(delay = 350) {
  window.clearTimeout(voiceRestartTimer);
  if (!voiceModeActive || voiceTurnInFlight || !voiceMicStream) return;
  voiceRestartTimer = window.setTimeout(() => {
    voiceRestartTimer = null;
    startSpeechRecognition();
  }, delay);
}

function flushVoiceTranscript() {
  window.clearTimeout(voiceTurnTimer);
  voiceTurnTimer = null;
  const transcripts = {
    ar: voiceTranscriptBuffer.ar.trim(),
    en: voiceTranscriptBuffer.en.trim(),
  };
  voiceTranscriptBuffer = { ar: "", en: "" };
  if ((!transcripts.ar && !transcripts.en) || !voiceModeActive || voiceTurnInFlight) return;
  voiceLiveReply.replaceChildren();
  voiceLiveReply.hidden = true;
  voiceCaptionSentence = -1;
  voiceCaptionWord = -1;
  voiceCaptionActiveWord = null;
  for (const recognition of voiceRecognitions.values()) recognition.stop();
  submitVoiceTurn(transcripts);
}

function extractVoiceAudio(data) {
  if (!data || typeof data !== "object") return null;
  if (Array.isArray(data)) return extractVoiceAudio(data[0]);
  const nested = [data.json, data.body, data.data, data.result].find((value) => value && typeof value === "object");
  if (nested) {
    const found = extractVoiceAudio(nested);
    if (found) return found;
  }

  const mimeType = data.audioMimeType || data.mimeType || data.contentType || "audio/mpeg";
  const url = data.audioUrl || data.audio_url;
  if (typeof url === "string" && /^(https?:|blob:|data:)/i.test(url)) return { url };

  const audioObject = data.audio && typeof data.audio === "object" ? data.audio : null;
  if (audioObject) {
    const found = extractVoiceAudio(audioObject);
    if (found) return found;
  }
  const encoded = data.audioBase64 || data.audioData || data.base64 || data.data || (typeof data.audio === "string" ? data.audio : "");
  if (typeof encoded !== "string" || !encoded.trim()) return null;
  if (/^(https?:|blob:|data:)/i.test(encoded)) return { url: encoded };

  const payload = encoded.replace(/^data:[^,]*;base64,/i, "").replace(/\s/g, "");
  try {
    const binary = atob(payload);
    const chunks = [];
    for (let offset = 0; offset < binary.length; offset += 8192) {
      const slice = binary.slice(offset, offset + 8192);
      const bytes = new Uint8Array(slice.length);
      for (let index = 0; index < slice.length; index++) bytes[index] = slice.charCodeAt(index);
      chunks.push(bytes);
    }
    return { blob: new Blob(chunks, { type: mimeType }) };
  } catch {
    return null;
  }
}

async function readVoiceResponse(response) {
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`n8n returned HTTP ${response.status}: ${detail.slice(0, 220)}`);
  }
  const contentType = response.headers.get("content-type") || "";
  if (contentType.startsWith("audio/") || contentType.includes("application/octet-stream")) {
    const blob = await response.blob();
    if (!blob.size) throw new Error("n8n returned an empty audio response.");
    return { audio: { blob } };
  }

  const raw = await response.text();
  if (!raw.trim()) throw new Error("n8n returned an empty response.");
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { reply: raw.trim(), activities: [], sources: [] };
  }

  const audio = extractVoiceAudio(data);
  const segments = data.segments || data.alignment?.segments || data.data?.segments || [];
  const transcript = extractUserTranscript(data);
  let reply = "";
  let activities = [];
  let sources = [];
  try {
    const result = await getAgentReply(new Response(raw));
    reply = typeof result === "string" ? result : result.reply;
    activities = typeof result === "object" ? result.activities || [] : [];
    sources = typeof result === "object" ? result.sources || [] : [];
  } catch (error) {
    if (!audio) throw error;
  }
  if (!reply && !audio) throw new Error("The voice response needs reply text or audio data.");
  return { reply, activities, sources, audio, segments, transcript };
}

function extractUserTranscript(data) {
  if (!data || typeof data !== "object") return "";
  if (Array.isArray(data)) return extractUserTranscript(data[0]);
  const transcript = [
    data.correctedTranscript,
    data.corrected_transcript,
    data.mergedTranscript,
    data.merged_transcript,
    data.userTranscript,
    data.user_transcript,
    data.transcript,
    data.recognizedText,
    data.chatInput,
    data.message,
  ]
    .find((value) => typeof value === "string" && value.trim());
  if (transcript) return transcript.trim();
  for (const nested of [data.json, data.body, data.data, data.result, data.response]) {
    if (nested && typeof nested === "object") {
      const found = extractUserTranscript(nested);
      if (found) return found;
    }
  }
  return "";
}

function updateVoiceCaption(segments, currentTime) {
  if (!Array.isArray(segments) || !segments.length) return;
  let wordIndex = -1;
  for (let index = 0; index < segments.length; index += 1) {
    if (currentTime >= Number(segments[index].start)) wordIndex = index;
    else break;
  }
  if (wordIndex < 0) return;

  const isSentenceEnd = (segment) => /[.!?؟。…]["'”’)}\]]*$/.test(String(segment.text ?? "").trim());
  let sentenceStart = wordIndex;
  while (sentenceStart > 0 && !isSentenceEnd(segments[sentenceStart - 1])) sentenceStart -= 1;
  let sentenceEnd = wordIndex;
  while (sentenceEnd < segments.length - 1 && !isSentenceEnd(segments[sentenceEnd])) sentenceEnd += 1;

  const currentSegment = segments[wordIndex];
  const start = Number(currentSegment.start) || 0;
  const end = Math.max(start + 0.01, Number(currentSegment.end) || start + 0.1);
  const progress = Math.min(1, Math.max(0, (currentTime - start) / (end - start)));
  if (sentenceStart !== voiceCaptionSentence) {
    voiceLiveReply.replaceChildren();
    voiceLiveReply.dir = "auto";
    voiceCaptionSentence = sentenceStart;
    voiceCaptionWord = sentenceStart - 1;
    voiceCaptionActiveWord = null;
    voiceCaptionActiveText = "";
    voiceCaptionActiveLength = -1;
  }
  for (let index = voiceCaptionWord + 1; index <= wordIndex && index <= sentenceEnd; index += 1) {
    if (voiceCaptionActiveWord) {
      voiceCaptionActiveWord.textContent = voiceCaptionActiveText;
      voiceCaptionActiveWord.classList.remove("is-current");
      voiceCaptionActiveWord = null;
    }
    const token = cleanCaptionToken(segments[index].text);
    if (index > sentenceStart) voiceLiveReply.append(document.createTextNode(" "));
    const word = document.createElement("span");
    word.className = "voice-live-word";
    word.textContent = token;
    if (index === wordIndex) {
      word.classList.add("is-current");
      voiceCaptionActiveWord = word;
      voiceCaptionActiveText = token;
      voiceCaptionActiveLength = -1;
    }
    voiceLiveReply.append(word);
    voiceCaptionWord = index;
  }
  if (voiceCaptionActiveWord) {
    const letters = window.Intl?.Segmenter
      ? Array.from(new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(voiceCaptionActiveText), (part) => part.segment)
      : Array.from(voiceCaptionActiveText);
    const visibleLength = Math.min(letters.length, Math.max(1, Math.ceil(letters.length * progress)));
    if (visibleLength !== voiceCaptionActiveLength) {
      voiceCaptionActiveWord.textContent = letters.slice(0, visibleLength).join("");
      voiceCaptionActiveLength = visibleLength;
    }
  }
  voiceLiveReply.hidden = false;
}

function cleanCaptionToken(value) {
  return String(value ?? "")
    .replace(/\*\*|__|[*_`~]/g, "")
    .replace(/^\s*[-+•]\s*/, "")
    .replace(/^\[(?:angry|sad|embarrassed|emphasis|whispering|soft|breathy|excited)\]\s*/i, "")
    .trim();
}

function estimateVoiceWordSegments(text, duration) {
  const words = String(text ?? "")
    .replace(/\*\*|__|[*_`~]/g, "")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*[-+•]\s+/gm, "")
    .trim().split(/\s+/).filter(Boolean);
  if (!words.length || !Number.isFinite(duration) || duration <= 0) return [];

  const weights = words.map((word) => {
    const letters = window.Intl?.Segmenter
      ? Array.from(new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(word)).length
      : Array.from(word).length;
    const punctuationPause = /[.!?؟。…]["'”’)}\]]*$/.test(word) ? 2.8 : /[,،;؛:]$/.test(word) ? 1.2 : 0;
    return Math.max(1, letters) + punctuationPause;
  });
  const usableDuration = Math.max(0.1, duration - 0.12);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = 0.06;
  return words.map((word, index) => {
    const slot = usableDuration * (weights[index] / totalWeight);
    const segment = { text: `${index ? " " : ""}${word}`, start: cursor, end: cursor + slot * 0.84 };
    cursor += slot;
    return segment;
  });
}

function startVoiceOrbAnimation() {
  if (voiceOrbAnimationFrame || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  voiceOrbAnimationFrame = window.requestAnimationFrame(animateVoiceOrb);
}

function animateVoiceOrb() {
  if (!voiceModeActive || voiceOverlay.dataset.state !== "speaking") {
    stopVoiceOrbAnimation();
    return;
  }

  const now = Date.now();
  let targetLevel;
  if (voicePlaybackAnalyser) {
    const samples = new Uint8Array(voicePlaybackAnalyser.fftSize);
    voicePlaybackAnalyser.getByteTimeDomainData(samples);
    let energy = 0;
    for (const sample of samples) {
      const centered = (sample - 128) / 128;
      energy += centered * centered;
    }
    targetLevel = Math.min(1, Math.sqrt(energy / samples.length) * 4.5);
  } else {
    targetLevel = now < voicePulseUntil ? 0.9 : 0.24 + (Math.sin(now / 105) + 1) * 0.1;
  }

  voiceOrbLevel += (targetLevel - voiceOrbLevel) * 0.28;
  voiceOverlay.style.setProperty("--voice-scale", (1.02 + voiceOrbLevel * 0.2).toFixed(3));
  voiceOverlay.style.setProperty("--voice-glow-opacity", (0.35 + voiceOrbLevel * 0.55).toFixed(3));
  voiceOverlay.style.setProperty("--voice-glow-blur", `${(30 - voiceOrbLevel * 12).toFixed(1)}px`);
  voiceOverlay.style.setProperty("--voice-layer-blur", `${(23 - voiceOrbLevel * 6).toFixed(1)}px`);
  voiceOrbAnimationFrame = window.requestAnimationFrame(animateVoiceOrb);
}

function stopVoiceOrbAnimation() {
  if (voiceOrbAnimationFrame) window.cancelAnimationFrame(voiceOrbAnimationFrame);
  voiceOrbAnimationFrame = null;
  voiceOrbLevel = 0;
  voiceOverlay.style.setProperty("--voice-scale", "1");
  voiceOverlay.style.setProperty("--voice-glow-opacity", ".4");
  voiceOverlay.style.setProperty("--voice-glow-blur", "30px");
  voiceOverlay.style.setProperty("--voice-layer-blur", "23px");
}

function playVoiceAudio(source, segments = [], reply = "") {
  const objectUrl = source.blob ? URL.createObjectURL(source.blob) : "";
  const src = objectUrl || source.url;
  return new Promise((resolve, reject) => {
    const audio = new Audio(src);
    activeVoiceAudio = audio;
    activeVoiceObjectUrl = objectUrl || null;
    try {
      const canAnalyzeAudio = objectUrl || src.startsWith("data:") || new URL(src, window.location.href).origin === window.location.origin;
      if (canAnalyzeAudio && voiceAudioContext && voiceAudioContext.state !== "closed") {
        voicePlaybackAnalyser = voiceAudioContext.createAnalyser();
        voicePlaybackAnalyser.fftSize = 256;
        voicePlaybackAnalyser.smoothingTimeConstant = 0.82;
        activeVoiceSourceNode = voiceAudioContext.createMediaElementSource(audio);
        activeVoiceSourceNode.connect(voicePlaybackAnalyser);
        voicePlaybackAnalyser.connect(voiceAudioContext.destination);
      }
    } catch (error) {
      console.warn("Voice orb audio analysis is unavailable:", error);
      activeVoiceSourceNode?.disconnect();
      activeVoiceSourceNode = null;
      voicePlaybackAnalyser?.disconnect();
      voicePlaybackAnalyser = null;
    }
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      audio.onplay = null;
      if (voiceCaptionFrame) window.cancelAnimationFrame(voiceCaptionFrame);
      voiceCaptionFrame = null;
      voiceLiveReply.replaceChildren();
      voiceLiveReply.hidden = true;
      if (activeVoiceAudio === audio) activeVoiceAudio = null;
      if (activeVoiceObjectUrl === objectUrl && objectUrl) {
        URL.revokeObjectURL(objectUrl);
        activeVoiceObjectUrl = null;
      }
      activeVoiceSourceNode?.disconnect();
      activeVoiceSourceNode = null;
      voicePlaybackAnalyser?.disconnect();
      voicePlaybackAnalyser = null;
      finishVoicePlayback = null;
      if (error) reject(error);
      else resolve();
    };
    finishVoicePlayback = () => {
      audio.pause();
      finish();
    };
    let captionSegments = Array.isArray(segments) ? segments : [];
    if (!captionSegments.length && reply) {
      audio.addEventListener("loadedmetadata", () => {
        captionSegments = estimateVoiceWordSegments(reply, audio.duration);
      }, { once: true });
    }
    if (captionSegments.length || reply) {
      voiceCaptionSentence = -1;
      voiceCaptionWord = -1;
      voiceCaptionActiveWord = null;
      voiceCaptionActiveText = "";
      voiceCaptionActiveLength = -1;
      const syncCaption = () => {
        if (audio.paused || audio.ended) return;
        if (!captionSegments.length && Number.isFinite(audio.duration)) {
          captionSegments = estimateVoiceWordSegments(reply, audio.duration);
        }
        updateVoiceCaption(captionSegments, audio.currentTime);
        voiceCaptionFrame = window.requestAnimationFrame(syncCaption);
      };
      audio.onplay = syncCaption;
    }
    audio.onended = () => finish();
    audio.onerror = () => finish(new Error("The returned audio could not be played."));
    audio.play().catch(finish);
  });
}

function speakVoiceText(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || !text) return Promise.resolve(false);
  window.speechSynthesis.cancel();
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0600-\u06FF]/.test(text) ? "ar-EG" : "en-US";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onboundary = () => { voicePulseUntil = Date.now() + 150; };
    utterance.onend = () => {
      finishVoicePlayback = null;
      resolve(true);
    };
    utterance.onerror = () => {
      finishVoicePlayback = null;
      resolve(false);
    };
    finishVoicePlayback = () => {
      window.speechSynthesis.cancel();
      finishVoicePlayback = null;
      resolve(false);
    };
    window.speechSynthesis.speak(utterance);
  });
}

async function submitVoiceTurn(transcripts) {
  if (!voiceModeActive || voiceTurnInFlight) return;
  voiceTurnInFlight = true;
  voiceRequestController = new AbortController();
  const fallbackTranscript = transcripts.ar || transcripts.en;
  const userMessage = addMessage(fallbackTranscript, "user");
  const turnId = `voice-${++nextTurnId}`;
  const turn = {
    turnId,
    question: fallbackTranscript,
    userMessage,
    assistantMessage: null,
    sessionId: getSessionId(),
    mode: "voice",
  };
  userMessage.dataset.turnId = turnId;
  userMessage.dataset.messageText = fallbackTranscript;
  addTurnActions(userMessage, ["copy", "edit"]);
  textTurns.set(turnId, turn);
  document.body.classList.add("has-conversation");
  const pendingReply = addMessage(t("thinking"), "system pending");
  pendingReply.dataset.turnId = turnId;
  turn.assistantMessage = pendingReply;
  setVoiceState("thinking", "M.AI is thinking…");
  const requestId = createSessionId();
  const progress = showExecutionProgress(pendingReply, (stage, status) => {
    if (voiceModeActive) setVoiceState("thinking", `${stage} · ${status}`);
  });
  const stopProgressWatch = monitorN8nProgress(requestId, progress, voiceRequestController.signal);

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {
        Accept: "audio/*, application/json, text/plain",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chatInput: fallbackTranscript,
        transcriptAr: transcripts.ar,
        transcriptEn: transcripts.en,
        sessionId: turn.sessionId,
        requestId,
        mode: "voice",
        responseMode: "audio",
        language: currentLanguage,
      }),
      signal: voiceRequestController.signal,
    });
    const result = await readVoiceResponse(response);
    stopProgressWatch();
    if (result.transcript) {
      turn.question = result.transcript;
      userMessage.textContent = result.transcript;
      userMessage.dataset.messageText = result.transcript;
      addTurnActions(userMessage, ["copy", "edit"]);
    }
    let revealPromise = Promise.resolve();
    if (result.reply) {
      renderMarkdown(pendingReply, result.reply);
      renderActivities(pendingReply, result.activities);
      renderSources(pendingReply, result.sources);
      pendingReply.classList.remove("pending");
      turn.reply = result.reply;
      addTurnActions(pendingReply, ["regenerate", "copy"]);
      voiceLiveReply.replaceChildren();
      voiceLiveReply.hidden = false;
    } else if (result.audio) {
      pendingReply.textContent = t("voiceNoText");
      pendingReply.classList.remove("pending");
      addTurnActions(pendingReply, ["regenerate"]);
    }
    if (!voiceModeActive) {
      await revealPromise;
      return;
    }

    if (result.audio) {
      setVoiceState("speaking", "M.AI is speaking…");
      try {
        await Promise.all([playVoiceAudio(result.audio, result.segments, result.reply), revealPromise]);
      } catch (error) {
        console.warn("Could not play n8n audio response:", error);
        if (result.reply) await Promise.all([speakVoiceText(result.reply), revealPromise]);
        else throw error;
      }
    } else if (result.reply) {
      setVoiceState("speaking", "M.AI is speaking…");
      await Promise.all([speakVoiceText(result.reply), revealPromise]);
    } else {
      throw new Error("The webhook returned no reply or audio.");
    }
  } catch (error) {
    stopProgressWatch();
    if (error?.name !== "AbortError" && voiceModeActive) {
      console.error("M.AI voice request failed:", error);
      pendingReply.textContent = t("voiceFailed");
      pendingReply.classList.remove("pending");
      setVoiceState("error", "Couldn’t reach M.AI");
      showToast(t("voiceWebhookError"));
      await new Promise((resolve) => window.setTimeout(resolve, 1300));
    } else if (error?.name === "AbortError") {
      pendingReply.textContent = t("voiceCancelled");
      pendingReply.classList.remove("pending");
    }
  } finally {
    stopProgressWatch();
    voiceRequestController = null;
    voiceTurnInFlight = false;
    if (voiceModeActive) {
      setVoiceState("listening", "Listening…");
      scheduleSpeechRecognition(500);
    }
  }
}

function endVoiceConversation() {
  const shouldRestoreFocus = voiceOverlay.contains(document.activeElement);
  voiceModeActive = false;
  window.clearTimeout(voiceTurnTimer);
  window.clearTimeout(voiceRestartTimer);
  voiceTurnTimer = null;
  voiceRestartTimer = null;
  voiceTranscriptBuffer = { ar: "", en: "" };
  voiceTurnInFlight = false;
  for (const recognition of voiceRecognitions.values()) recognition.abort();
  voiceRecognitions.clear();
  for (const track of voiceRecognitionTracks.values()) track.stop();
  voiceRecognitionTracks.clear();
  voiceDisabledLanes.clear();
  voiceMicStream?.getTracks().forEach((track) => track.stop());
  voiceMicStream = null;
  voiceRequestController?.abort();
  voiceRequestController = null;
  finishVoicePlayback?.();
  stopVoiceOrbAnimation();
  activeVoiceSourceNode?.disconnect();
  activeVoiceSourceNode = null;
  voicePlaybackAnalyser?.disconnect();
  voicePlaybackAnalyser = null;
  window.speechSynthesis?.cancel();
  if (activeVoiceAudio) activeVoiceAudio.pause();
  if (activeVoiceObjectUrl) URL.revokeObjectURL(activeVoiceObjectUrl);
  activeVoiceAudio = null;
  activeVoiceObjectUrl = null;
  if (voiceAudioContext && voiceAudioContext.state !== "closed") voiceAudioContext.close().catch(() => {});
  voiceAudioContext = null;
  voiceOverlay.hidden = true;
  if (shouldRestoreFocus) micBtn.focus();
  micBtn.classList.remove("listening");
  micBtn.disabled = false;
  syncMicLabel();
  sendBtn.disabled = requestInProgress;
  renderConnectionStatus();
}

async function startVoiceConversation() {
  if (requestInProgress || voiceModeActive) return;
  if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) {
    showToast(t("unsupportedVoice"));
    return;
  }

  micBtn.disabled = true;
  sendBtn.disabled = true;
  voiceOverlay.hidden = false;
  window.requestAnimationFrame(() => document.getElementById("endVoice").focus());
  voiceModeActive = true;
  voiceTranscriptBuffer = { ar: "", en: "" };
  voiceDisabledLanes.clear();
  voiceLiveReply.replaceChildren();
  voiceLiveReply.hidden = true;
  micBtn.classList.add("listening");
  micBtn.disabled = false;
  syncMicLabel();
  setVoiceState("listening", "Listening…");
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      voiceAudioContext = new AudioContextClass();
      void voiceAudioContext.resume().catch(() => {});
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("This browser does not provide microphone audio tracks.");
    }
    voiceMicStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    if (!voiceModeActive) {
      voiceMicStream.getTracks().forEach((track) => track.stop());
      voiceMicStream = null;
      return;
    }
    startSpeechRecognition();
  } catch (error) {
    console.error("Could not start the voice conversation:", error);
    endVoiceConversation();
    showToast(error?.name === "NotAllowedError" || error?.name === "SecurityError"
      ? t("micAccess")
      : t("micStart"));
  }
}

function syncMicLabel() {
  const label = t(voiceModeActive ? "endVoice" : "startVoice");
  micBtn.setAttribute("aria-label", label);
  micBtn.title = label;
}
syncMicLabel();
micBtn.addEventListener("click", () => {
  if (voiceModeActive) endVoiceConversation();
  else startVoiceConversation();
});
document.getElementById("endVoice").addEventListener("click", endVoiceConversation);

document.addEventListener("keydown", (event) => {
  const activeDialog = !voiceOverlay.hidden ? voiceOverlay : null;
  if (!activeDialog) return;
  if (event.key === "Escape") {
    event.preventDefault();
    endVoiceConversation();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = [...activeDialog.querySelectorAll('a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.hidden && element.getClientRects().length);
  if (!focusable.length) {
    event.preventDefault();
    activeDialog.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || !activeDialog.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !activeDialog.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
});

function syncThemeSwitch() {
  const lightMode = document.body.classList.contains("light");
  const destination = lightMode ? "dark" : "light";
  if (themeBtn) {
    themeBtn.setAttribute("aria-pressed", String(lightMode));
    const label = t("switchTheme", {mode:t(destination)});
    themeBtn.setAttribute("aria-label", label);
    themeBtn.title = label;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", lightMode ? "#eef4ff" : "#263047");
}

function applyWorkspaceTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  syncThemeSwitch();
}

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    syncThemeSwitch();
  });
}

// The containing INFINITE LEARNING workspace is the single source of truth for theme.
window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type === "INFINITE_LEARNING_THEME") {
    applyWorkspaceTheme(event.data.theme === "light" ? "light" : "dark");
  }
});

syncThemeSwitch();
try {
  const workspaceTheme = localStorage.getItem("infinite-learning-theme");
  if (workspaceTheme === "light" || workspaceTheme === "dark") applyWorkspaceTheme(workspaceTheme);
} catch {}
let savedLanguage = "en";
try { savedLanguage = localStorage.getItem(LANGUAGE_KEY) || "en"; } catch {}
renderPromptSuggestions(savedLanguage);
applyLanguage(savedLanguage);
