import { supabase, SUPABASE_SITE_URL } from "../supabase-client.js?v=1";

const $ = (id) => document.getElementById(id);
const forms = { login: $("loginForm"), signup: $("signupForm"), reset: $("resetForm") };
const feedback = $("authFeedback");
const state = { view: "login", language: "en", busy: false };
const COPY = {
  en: {
    title: { login: "Welcome back", signup: "Create your account", reset: "Reset your password" },
    intro: { login: "Sign in to continue to your workspace.", signup: "Keep your conversations, reading progress, and notes together.", reset: "Enter your email and we’ll send a secure reset link." },
    storyKicker: "A calmer space to think", storyTitle: "Your ideas,<br>all in one place.", storyDescription: "Pick up where you left off with your conversations, books, and personal notes.",
    overline: "YOUR PRIVATE WORKSPACE", loginTab: "Sign in", signupTab: "Create account", email: "Email", password: "Password", username: "Username", usernameHint: "How should we call you?", passwordHint: "At least 8 characters", signIn: "Sign in", create: "Create account", forgot: "Forgot password?", resetLink: "Send reset link", back: "Back to sign in", footnote: "We’ll email you a confirmation link before your account is ready.", legal: "Your conversations and reading notes belong to your account.", home: "← Back to Infinite Learning", languageButton: "العربية", working: "Please wait…", invalid: "Email or password is incorrect.", created: "Account created. Check your email to confirm it, then sign in.", sent: "If this email has an account, a reset link is on its way.", connection: "Could not reach the account service. Check your connection and try again.",
  },
  ar: {
    title: { login: "مرحبًا بعودتك", signup: "أنشئ حسابك", reset: "استعادة كلمة المرور" },
    intro: { login: "سجّل الدخول للمتابعة إلى مساحتك.", signup: "اجمع محادثاتك وتقدّمك في القراءة وملاحظاتك في مكان واحد.", reset: "اكتب بريدك وسنرسل رابطًا آمنًا لإعادة تعيين كلمة المرور." },
    storyKicker: "مساحة أهدأ للتفكير", storyTitle: "أفكارك،<br>كلها في مكان واحد.", storyDescription: "كمّل من حيث توقفت في محادثاتك وكتبك وملاحظاتك الشخصية.",
    overline: "مساحتك الخاصة", loginTab: "تسجيل الدخول", signupTab: "إنشاء حساب", email: "البريد الإلكتروني", password: "كلمة المرور", username: "اسم المستخدم", usernameHint: "كيف تحب أن نناديك؟", passwordHint: "8 أحرف على الأقل", signIn: "تسجيل الدخول", create: "إنشاء حساب", forgot: "نسيت كلمة المرور؟", resetLink: "إرسال رابط الاستعادة", back: "العودة لتسجيل الدخول", footnote: "سنرسل رابط تأكيد إلى بريدك قبل تفعيل الحساب.", legal: "محادثاتك وملاحظات القراءة محفوظة ضمن حسابك.", home: "← العودة إلى Infinite Learning", languageButton: "English", working: "لحظة من فضلك…", invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", created: "تم إنشاء الحساب. افتح بريدك لتأكيده ثم سجّل الدخول.", sent: "إذا كان البريد مسجلًا، أرسلنا إليه رابط الاستعادة.", connection: "تعذّر الاتصال بخدمة الحساب. تحقّق من الاتصال وحاول مجددًا.",
  },
};

function t(key) { return COPY[state.language][key]; }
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
  $("loginEmailLabel").textContent = t("email");
  $("signupEmailLabel").textContent = t("email");
  $("resetEmailLabel").textContent = t("email");
  $("loginPasswordLabel").textContent = t("password");
  $("signupPasswordLabel").textContent = t("password");
  $("signupNameLabel").textContent = t("username");
  $("signupName").placeholder = t("usernameHint");
  $("loginPassword").placeholder = t("passwordHint");
  $("signupPassword").placeholder = t("passwordHint");
  $("loginSubmit").textContent = t("signIn");
  $("signupSubmit").textContent = t("create");
  $("resetSubmit").textContent = t("resetLink");
  $("forgotButton").textContent = t("forgot");
  $("backToLogin").textContent = t("back");
  $("signupFootnote").textContent = t("footnote");
  $("authLegal").textContent = t("legal");
  $("backHome").textContent = t("home");
  $("languageToggle").textContent = t("languageButton");
  document.title = `${t("title")[view]} — M.AI`;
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
  button.disabled = busy;
  button.textContent = busy ? t("working") : t(state.view === "login" ? "signIn" : state.view === "signup" ? "create" : "resetLink");
}

$("loginTab").addEventListener("click", () => setView("login"));
$("signupTab").addEventListener("click", () => setView("signup"));
$("forgotButton").addEventListener("click", () => setView("reset"));
$("backToLogin").addEventListener("click", () => setView("login"));
$("languageToggle").addEventListener("click", () => setLanguage(state.language === "ar" ? "en" : "ar"));

forms.login.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.busy) return;
  const form = event.currentTarget;
  setBusy(form, true);
  try {
    const formData = new FormData(form);
    const { data, error } = await supabase.auth.signInWithPassword({ email: String(formData.get("email")).trim(), password: String(formData.get("password")) });
    if (error) throw error;
    if (!data.session) throw new Error(t("connection"));
    navigateAfterLogin();
  } catch (error) {
    const invalid = /invalid login credentials|invalid email or password/i.test(error?.message || "");
    showFeedback(invalid ? t("invalid") : error?.message || t("connection"), true);
  } finally { setBusy(form, false); }
});

forms.signup.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.busy) return;
  const form = event.currentTarget;
  setBusy(form, true);
  try {
    const formData = new FormData(form);
    const name = String(formData.get("display_name") || "").trim();
    const { data, error } = await supabase.auth.signUp({
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password")),
      options: { data: { display_name: name }, emailRedirectTo: SUPABASE_SITE_URL },
    });
    if (error) throw error;
    if (data.session) navigateAfterLogin();
    else showFeedback(t("created"));
  } catch (error) { showFeedback(error?.message || t("connection"), true); }
  finally { setBusy(form, false); }
});

forms.reset.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.busy) return;
  const form = event.currentTarget;
  setBusy(form, true);
  try {
    const email = String(new FormData(form).get("email") || "").trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: SUPABASE_SITE_URL });
    if (error) throw error;
    showFeedback(t("sent"));
  } catch (error) { showFeedback(error?.message || t("connection"), true); }
  finally { setBusy(form, false); }
});

const { data: sessionData } = await supabase.auth.getSession();
if (sessionData.session) navigateAfterLogin();
else {
  let language = "en";
  try { language = localStorage.getItem("mai-ui-language") === "ar" ? "ar" : "en"; } catch {}
  setLanguage(language);
}
