import { supabase } from "../supabase-client.js?v=1";

const $ = (id) => document.getElementById(id);
const forms = { login: $("loginForm"), signup: $("signupForm") };
const feedback = $("authFeedback");
const state = { view: "login", language: "en", busy: false };
const USERNAME_PATTERN = /^[a-z0-9_-]{3,24}$/;
let usernameCheckTimer = 0;
let usernameCheckSequence = 0;

const COPY = {
  en: {
    title: { login: "Welcome back", signup: "Create your account" },
    intro: { login: "Sign in with your username and password.", signup: "Create a private account with a username and password." },
    storyKicker: "A calmer space to think", storyTitle: "Your ideas,<br>all in one place.",
    storyDescription: "Pick up where you left off with your conversations, books, and personal notes.",
    overline: "YOUR PRIVATE WORKSPACE", loginTab: "Sign in", signupTab: "Create account",
    password: "Password", username: "Username", usernameHint: "Choose a unique username.",
    passwordHint: "At least 8 characters", signIn: "Sign in", create: "Create account",
    footnote: "No email is required. Keep your username and password safe.",
    legal: "Your conversations and reading notes belong to your account.",
    home: "← Back to Infinite Learning", languageButton: "العربية", working: "Please wait…",
    invalid: "Username or password is incorrect.",
    created: "Your account is ready. You can sign in with your username and password.",
    connection: "Could not reach the account service. Check your connection and try again.",
    createFailed: "Could not create the account. Try again.",
  },
  ar: {
    title: { login: "مرحبًا بعودتك", signup: "أنشئ حسابك" },
    intro: { login: "سجّل الدخول باسم المستخدم وكلمة المرور.", signup: "أنشئ حسابًا خاصًا باسم مستخدم وكلمة مرور." },
    storyKicker: "مساحة أهدأ للتفكير", storyTitle: "أفكارك،<br>كلها في مكان واحد.",
    storyDescription: "كمّل من حيث توقفت في محادثاتك وكتبك وملاحظاتك الشخصية.",
    overline: "مساحتك الخاصة", loginTab: "تسجيل الدخول", signupTab: "إنشاء حساب",
    password: "كلمة المرور", username: "اسم المستخدم", usernameHint: "اختر اسم مستخدم فريدًا.",
    passwordHint: "8 أحرف على الأقل", signIn: "تسجيل الدخول", create: "إنشاء حساب",
    footnote: "إنشاء الحساب لا يحتاج إلى بريد إلكتروني. احتفظ باسم المستخدم وكلمة المرور.",
    legal: "محادثاتك وملاحظات القراءة محفوظة ضمن حسابك.",
    home: "← العودة إلى Infinite Learning", languageButton: "English", working: "لحظة من فضلك…",
    invalid: "اسم المستخدم أو كلمة المرور غير صحيحة.",
    created: "حسابك جاهز. سجّل الدخول باسم المستخدم وكلمة المرور.",
    connection: "تعذّر الاتصال بخدمة الحساب. تحقّق من الاتصال وحاول مجددًا.",
    createFailed: "تعذّر إنشاء الحساب. حاول مرة أخرى.",
  },
};

COPY.en.usernameRule = "3–24 letters, numbers, underscores, or hyphens.";
COPY.en.usernameChecking = "Checking availability…";
COPY.en.usernameAvailable = "Username is available.";
COPY.en.usernameTaken = "That username is already in use.";
COPY.en.usernameInvalid = "Use 3–24 letters, numbers, underscores, or hyphens.";
COPY.en.usernameCheckError = "Could not check availability. Try again.";
COPY.ar.usernameRule = "من 3 إلى 24 حرفًا أو رقمًا أو شرطة سفلية أو واصلة.";
COPY.ar.usernameChecking = "جارٍ التحقق من الاسم…";
COPY.ar.usernameAvailable = "اسم المستخدم متاح.";
COPY.ar.usernameTaken = "اسم المستخدم مستخدم بالفعل.";
COPY.ar.usernameInvalid = "استخدم من 3 إلى 24 حرفًا أو رقمًا أو _ أو -.";
COPY.ar.usernameCheckError = "تعذّر التحقق من الاسم. حاول مرة أخرى.";

function t(key) { return COPY[state.language][key]; }
function normalizeUsername(value) { return String(value || "").trim().toLowerCase(); }

function safeDestination() {
  const fallback = new URL("home.html", window.location.href);
  try {
    const raw = new URLSearchParams(window.location.search).get("next");
    if (!raw) return fallback;
    const candidate = new URL(raw, window.location.href);
    if (candidate.origin !== window.location.origin || !candidate.pathname.startsWith("/infinite-learning/") || candidate.pathname.endsWith("/auth.html")) return fallback;
    return candidate;
  } catch { return fallback; }
}

function navigateAfterLogin() { window.location.replace(safeDestination().href); }
function showFeedback(message = "", error = false) {
  feedback.textContent = message;
  feedback.dataset.error = String(error);
}

function setView(view) {
  window.clearTimeout(usernameCheckTimer);
  usernameCheckSequence += 1;
  state.view = view;
  for (const [name, form] of Object.entries(forms)) form.hidden = name !== view;
  $("authTitle").textContent = t("title")[view];
  $("authIntro").textContent = t("intro")[view];
  $("loginTab").classList.toggle("is-active", view === "login");
  $("signupTab").classList.toggle("is-active", view === "signup");
  $("loginTab").setAttribute("aria-pressed", String(view === "login"));
  $("signupTab").setAttribute("aria-pressed", String(view === "signup"));
  $("authOverline").textContent = t("overline");
  $("storyKicker").textContent = t("storyKicker");
  $("storyTitle").innerHTML = t("storyTitle");
  $("storyDescription").textContent = t("storyDescription");
  $("loginTab").textContent = t("loginTab");
  $("signupTab").textContent = t("signupTab");
  $("loginUsernameLabel").textContent = t("username");
  $("signupNameLabel").textContent = t("username");
  $("signupName").placeholder = t("usernameHint");
  $("loginUsername").placeholder = t("usernameHint");
  $("usernameStatus").textContent = t("usernameRule");
  $("usernameStatus").dataset.state = "";
  $("loginPasswordLabel").textContent = t("password");
  $("signupPasswordLabel").textContent = t("password");
  $("loginPassword").placeholder = t("passwordHint");
  $("signupPassword").placeholder = t("passwordHint");
  $("loginSubmit").textContent = t("signIn");
  $("signupSubmit").textContent = t("create");
  $("signupFootnote").textContent = t("footnote");
  $("authLegal").textContent = t("legal");
  $("backHome").textContent = t("home");
  $("languageToggle").textContent = t("languageButton");
  document.title = `${t("title")[view]} — INFINITE LEARNING`;
  showFeedback();
}

function setLanguage(language) {
  state.language = language === "ar" ? "ar" : "en";
  document.documentElement.lang = state.language;
  document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";
  try { localStorage.setItem("mai-ui-language", state.language); } catch {}
  setView(state.view);
}

function setBusy(form, busy) {
  state.busy = busy;
  const button = form.querySelector(".auth-primary");
  const action = form === forms.login ? "signIn" : "create";
  button.disabled = busy;
  button.textContent = busy ? t("working") : t(action);
}

async function lookupUsername(username) {
  const { data, error } = await supabase.functions.invoke("mai-auth", { body: { action: "check-username", username } });
  if (error) throw error;
  return Boolean(data?.available);
}

$("loginTab").addEventListener("click", () => setView("login"));
$("signupTab").addEventListener("click", () => setView("signup"));
$("languageToggle").addEventListener("click", () => setLanguage(state.language === "ar" ? "en" : "ar"));

$("signupName").addEventListener("input", () => {
  const username = normalizeUsername($("signupName").value);
  const status = $("usernameStatus");
  const sequence = ++usernameCheckSequence;
  window.clearTimeout(usernameCheckTimer);
  if (!username) {
    status.textContent = t("usernameRule");
    status.dataset.state = "";
    return;
  }
  if (!USERNAME_PATTERN.test(username)) {
    status.textContent = t("usernameInvalid");
    status.dataset.state = "invalid";
    return;
  }
  status.textContent = t("usernameChecking");
  status.dataset.state = "checking";
  usernameCheckTimer = window.setTimeout(async () => {
    try {
      const available = await lookupUsername(username);
      if (sequence !== usernameCheckSequence || normalizeUsername($("signupName").value) !== username) return;
      status.textContent = available ? t("usernameAvailable") : t("usernameTaken");
      status.dataset.state = available ? "available" : "taken";
    } catch {
      if (sequence !== usernameCheckSequence) return;
      status.textContent = t("usernameCheckError");
      status.dataset.state = "error";
    }
  }, 350);
});

forms.login.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.busy) return;
  const form = event.currentTarget;
  setBusy(form, true);
  try {
    const data = new FormData(form);
    const { data: tokens, error } = await supabase.functions.invoke("mai-auth", {
      body: { action: "sign-in", username: normalizeUsername(data.get("username")), password: String(data.get("password")) },
    });
    if (error || !tokens?.access_token || !tokens?.refresh_token) throw new Error(error ? t("invalid") : t("connection"));
    const { error: sessionError } = await supabase.auth.setSession({ access_token: tokens.access_token, refresh_token: tokens.refresh_token });
    if (sessionError) throw sessionError;
    navigateAfterLogin();
  } catch (error) {
    showFeedback(error?.message || t("connection"), true);
  } finally { setBusy(form, false); }
});

forms.signup.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.busy) return;
  const form = event.currentTarget;
  setBusy(form, true);
  try {
    const data = new FormData(form);
    const username = normalizeUsername(data.get("username"));
    const password = String(data.get("password") || "");
    if (!USERNAME_PATTERN.test(username)) throw new Error(t("usernameInvalid"));
    if (password.length < 8) throw new Error(t("createFailed"));
    const available = await lookupUsername(username);
    if (!available) throw new Error(t("usernameTaken"));
    const { data: tokens, error } = await supabase.functions.invoke("mai-auth", {
      body: { action: "sign-up", username, password },
    });
    if (error || !tokens?.access_token || !tokens?.refresh_token) {
      const status = Number(error?.context?.status);
      if (status === 409) throw new Error(t("usernameTaken"));
      if (status === 503) throw new Error(t("createFailed"));
      throw error || new Error(t("createFailed"));
    }
    const { error: sessionError } = await supabase.auth.setSession({ access_token: tokens.access_token, refresh_token: tokens.refresh_token });
    if (sessionError) throw sessionError;
    showFeedback(t("created"));
    window.setTimeout(navigateAfterLogin, 700);
  } catch (error) {
    showFeedback(error?.message || t("connection"), true);
  } finally { setBusy(form, false); }
});

const { data: sessionData } = await supabase.auth.getSession();
if (sessionData.session) navigateAfterLogin();
else {
  let language = "en";
  try { language = localStorage.getItem("mai-ui-language") === "ar" ? "ar" : "en"; } catch {}
  setLanguage(language);
}
