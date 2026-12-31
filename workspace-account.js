import { supabase, SUPABASE_SITE_URL } from "./supabase-client.js?v=1";

const USERNAME_PATTERN = /^[a-z0-9_-]{3,24}$/;
const normalizedUsername = (value) => String(value || "").trim().toLowerCase();

const host = document.createElement("div");
host.className = "account-mount";
host.innerHTML = `
  <button class="account-toggle" id="accountToggle" type="button" aria-haspopup="dialog">
    <span class="account-avatar" id="accountAvatar" aria-hidden="true">M</span>
    <span class="account-label" id="accountLabel">Sign in</span>
  </button>
  <div class="account-scrim" id="accountScrim" hidden>
    <section class="account-dialog" id="accountDialog" role="dialog" aria-modal="true" aria-labelledby="accountTitle">
      <h2 id="accountTitle">Your account</h2>
      <p id="accountIntro">Sign in to save chats, reading progress, and notes.</p>
      <div id="accountForm"></div>
      <p class="account-feedback" id="accountFeedback" role="status" aria-live="polite"></p>
    </section>
  </div>`;
const topbar = document.querySelector(".main .topbar");
if (topbar) {
  topbar.append(host);
  document.documentElement.dataset.accountLoaded = "true";
}

const toggle = host.querySelector("#accountToggle");
const scrim = host.querySelector("#accountScrim");
const dialog = host.querySelector("#accountDialog");
const formHost = host.querySelector("#accountForm");
const feedback = host.querySelector("#accountFeedback");
const title = host.querySelector("#accountTitle");
const intro = host.querySelector("#accountIntro");
const label = host.querySelector("#accountLabel");
const avatar = host.querySelector("#accountAvatar");
let session = null;
let profile = null;
let view = "login";
let applyingRemotePreferences = false;
let preferenceWrite = Promise.resolve();

const isArabic = () => document.documentElement.lang === "ar";
const text = (en, ar) => isArabic() ? ar : en;
const destination = () => SUPABASE_SITE_URL;

function showFeedback(message, isError = false) {
  feedback.textContent = message;
  feedback.style.color = isError ? "#ffb6b6" : "";
}

function closeDialog() {
  scrim.hidden = true;
  showFeedback("");
  toggle.focus();
}

function openDialog(nextView) {
  view = nextView || (session ? "profile" : "login");
  scrim.hidden = false;
  renderDialog();
  dialog.querySelector("input,button,select")?.focus();
}

function openAuthenticationPage() {
  const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const url = new URL("auth.html", window.location.href);
  if (returnTo && !returnTo.endsWith("auth.html")) url.searchParams.set("next", returnTo);
  window.location.assign(url.href);
}

function field(id, name, type, value = "", autocomplete = "") {
  const labelNode = document.createElement("label");
  labelNode.htmlFor = id;
  labelNode.textContent = name;
  const input = document.createElement("input");
  input.id = id;
  input.name = id;
  input.type = type;
  input.value = value || "";
  if (autocomplete) input.autocomplete = autocomplete;
  if (type === "password") input.minLength = 8;
  labelNode.append(input);
  return labelNode;
}

function actionButton(name, action, primary = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.dataset.action = action;
  if (primary) button.dataset.primary = "true";
  return button;
}

function selectField(id, name, options, selected) {
  const labelNode = document.createElement("label");
  labelNode.htmlFor = id;
  labelNode.textContent = name;
  const select = document.createElement("select");
  select.id = id;
  for (const [value, optionName] of options) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = optionName;
    select.append(option);
  }
  select.value = selected;
  labelNode.append(select);
  return labelNode;
}

function renderDialog() {
  formHost.replaceChildren();
  const actions = document.createElement("div");
  actions.className = "account-dialog-actions";
  if (view === "profile" && session) {
    title.textContent = text("Profile", "الملف الشخصي");
    intro.textContent = text(session.user.email || "Signed in", session.user.email || "تم تسجيل الدخول");
    const profileBox = document.createElement("div");
    profileBox.className = "account-signed-in";
    const usernameField = field("profileUsername", text("Username", "اسم المستخدم"), "text", profile?.username || "", "username");
    const usernameInput = usernameField.querySelector("input");
    usernameInput.minLength = 3;
    usernameInput.maxLength = 24;
    usernameInput.pattern = "[A-Za-z0-9_-]{3,24}";
    usernameInput.autocapitalize = "none";
    usernameInput.spellcheck = false;
    profileBox.append(
      usernameField,
      field("profileName", text("Display name", "الاسم الظاهر"), "text", profile?.display_name || session.user.user_metadata?.display_name || "", "name"),
      selectField("profileLanguage", text("Default language", "اللغة الافتراضية"), [["en", "English"], ["ar", "العربية"]], profile?.preferences?.language || localStorage.getItem("mai-ui-language") || "en"),
      selectField("profileTheme", text("Default appearance", "المظهر الافتراضي"), [["dark", text("Dark", "داكن")], ["light", text("Light", "فاتح")]], profile?.preferences?.theme || localStorage.getItem("infinite-learning-theme") || "dark"),
    );
    formHost.append(profileBox);
    actions.append(actionButton(text("Save profile", "حفظ الملف الشخصي"), "save-profile", true), actionButton(text("Sign out", "تسجيل الخروج"), "sign-out"));
    actions.append(actionButton(text("Close", "إغلاق"), "close"));
    formHost.append(actions);
    return;
  }

  if (view === "password-update") {
    title.textContent = text("Choose a new password", "اختَر كلمة مرور جديدة");
    intro.textContent = text("Use at least 8 characters.", "استخدم 8 أحرف على الأقل.");
    const form = document.createElement("form");
    form.append(field("authPassword", text("New password", "كلمة المرور الجديدة"), "password", "", "new-password"));
    form.append(field("authPasswordConfirm", text("Confirm password", "تأكيد كلمة المرور"), "password", "", "new-password"));
    form.addEventListener("submit", handleSubmit);
    formHost.append(form);
    actions.append(actionButton(text("Update password", "تحديث كلمة المرور"), "submit", true), actionButton(text("Close", "إغلاق"), "close"));
    formHost.append(actions);
    actions.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (action === "submit") form.requestSubmit();
      else if (action === "close") closeDialog();
    });
    return;
  }

  title.textContent = view === "signup" ? text("Create your account", "إنشاء حساب") : view === "reset" ? text("Reset password", "استعادة كلمة المرور") : text("Sign in", "تسجيل الدخول");
  intro.textContent = text("Your chats, profile, and book notes stay with your account.", "محادثاتك وملفك وملاحظات كتبك محفوظة في حسابك.");
  const form = document.createElement("form");
  form.autocomplete = "on";
  if (view === "login" || view === "signup") {
    const usernameField = field("authUsername", text("Username", "اسم المستخدم"), "text", "", "username");
    const usernameInput = usernameField.querySelector("input");
    usernameInput.minLength = 3;
    usernameInput.maxLength = 24;
    usernameInput.pattern = "[A-Za-z0-9_-]{3,24}";
    usernameInput.autocapitalize = "none";
    usernameInput.spellcheck = false;
    form.append(usernameField);
  }
  if (view === "signup" || view === "reset") form.append(field("authEmail", text("Email", "البريد الإلكتروني"), "email", "", "email"));
  if (view !== "reset") form.append(field("authPassword", text("Password", "كلمة المرور"), "password", "", view === "signup" ? "new-password" : "current-password"));
  form.addEventListener("submit", handleSubmit);
  formHost.append(form);
  if (view === "login") actions.append(actionButton(text("Create account", "إنشاء حساب"), "signup"), actionButton(text("Forgot password?", "نسيت كلمة المرور؟"), "reset"));
  if (view !== "login") actions.append(actionButton(text("Back to sign in", "العودة لتسجيل الدخول"), "login"));
  actions.append(actionButton(view === "reset" ? text("Send reset link", "إرسال رابط الاستعادة") : view === "signup" ? text("Create account", "إنشاء حساب") : text("Sign in", "تسجيل الدخول"), "submit", true));
  actions.append(actionButton(text("Close", "إغلاق"), "close"));
  formHost.append(actions);
  actions.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    if (action === "submit") form.requestSubmit();
    else if (action === "close") closeDialog();
    else { view = action; showFeedback(""); renderDialog(); }
  });
}

window.addEventListener("mai-language-change", () => {
  if (!session) {
    label.textContent = text("Sign in", "تسجيل الدخول");
    toggle.setAttribute("aria-label", text("Sign in", "تسجيل الدخول"));
  }
  if (!scrim.hidden) renderDialog();
});

async function handleSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const email = String(data.get("authEmail") || "").trim();
  const username = normalizedUsername(data.get("authUsername"));
  const password = String(data.get("authPassword") || "");
  const submit = formHost.querySelector('[data-action="submit"]');
  submit.disabled = true;
  showFeedback(text("Working…", "جارٍ التنفيذ…"));
  try {
    if (view === "password-update") {
      const confirmation = String(data.get("authPasswordConfirm") || "");
      if (password !== confirmation) throw new Error(text("Passwords do not match.", "كلمتا المرور غير متطابقتين."));
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      view = "profile";
      renderDialog();
      showFeedback(text("Password updated.", "تم تحديث كلمة المرور."));
    } else if (view === "signup") {
      if (!USERNAME_PATTERN.test(username)) throw new Error(text("Use 3–24 letters, numbers, underscores, or hyphens.", "استخدم من 3 إلى 24 حرفًا أو رقمًا أو _ أو -."));
      const { data: usernameResult, error: usernameError } = await supabase.functions.invoke("mai-auth", { body: { action: "check-username", username } });
      if (usernameError) throw usernameError;
      if (!usernameResult?.available) throw new Error(text("That username is already in use.", "اسم المستخدم مستخدم بالفعل."));
      const { data: result, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username, display_name: username }, emailRedirectTo: destination() },
      });
      if (error) throw error;
      if (result.session) {
        session = result.session;
        await refreshSession(session);
        view = "profile";
        renderDialog();
        showFeedback(text("Account created.", "تم إنشاء الحساب."));
      } else {
        showFeedback(text("Check your email to confirm your account, then sign in.", "افتح بريدك لتأكيد الحساب، ثم سجّل الدخول."));
      }
    } else if (view === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: destination() });
      if (error) throw error;
      showFeedback(text("If this address has an account, a reset link is on its way.", "إذا كان البريد مسجلًا، أرسلنا إليه رابط الاستعادة."));
    } else {
      const { data: tokens, error: signInError } = await supabase.functions.invoke("mai-auth", { body: { action: "sign-in", username, password } });
      if (signInError || !tokens?.access_token || !tokens?.refresh_token) throw new Error(text("Username or password is incorrect.", "اسم المستخدم أو كلمة المرور غير صحيحة."));
      const { data: result, error } = await supabase.auth.setSession({ access_token: tokens.access_token, refresh_token: tokens.refresh_token });
      if (error) throw error;
      session = result.session;
      await refreshSession(session);
      view = "profile";
      renderDialog();
      showFeedback(text("Signed in.", "تم تسجيل الدخول."));
    }
  } catch (error) {
    showFeedback(error?.message || text("Authentication failed.", "تعذّر تسجيل الدخول."), true);
  } finally {
    if (submit.isConnected) submit.disabled = false;
  }
}

async function refreshSession(nextSession) {
  session = nextSession;
  if (!session?.user) {
    profile = null;
    label.textContent = text("Sign in", "تسجيل الدخول");
    toggle.setAttribute("aria-label", text("Sign in", "تسجيل الدخول"));
    avatar.textContent = "M";
    document.documentElement.dataset.userSignedIn = "false";
    window.dispatchEvent(new CustomEvent("mai-auth-changed", { detail: { user: null } }));
    return;
  }
  document.documentElement.dataset.userSignedIn = "true";
  const { data, error } = await supabase.from("mai_profiles").select("username,display_name,preferences").eq("user_id", session.user.id).maybeSingle();
  if (error) throw error;
  profile = data;
  if (!profile) {
    const initialUsername = normalizedUsername(session.user.user_metadata?.username || `user_${session.user.id.replaceAll("-", "").slice(0, 10)}`);
    const initialName = session.user.user_metadata?.display_name || initialUsername;
    const { data: created, error: insertError } = await supabase.from("mai_profiles").insert({ user_id: session.user.id, username: initialUsername, display_name: initialName }).select("username,display_name,preferences").single();
    if (insertError) throw insertError;
    profile = created;
  }
  const name = profile.display_name || session.user.user_metadata?.display_name || session.user.email || "M";
  label.textContent = name;
  toggle.setAttribute("aria-label", text(`Profile: ${name}`, `الملف الشخصي: ${name}`));
  avatar.textContent = Array.from(name)[0]?.toUpperCase() || "M";
  const prefs = profile.preferences || {};
  applyingRemotePreferences = true;
  if (prefs.theme && window.setTheme) window.setTheme(prefs.theme);
  if (prefs.language && window.setLanguage) window.setLanguage(prefs.language);
  applyingRemotePreferences = false;
  window.dispatchEvent(new CustomEvent("mai-auth-changed", { detail: { user: session.user, profile } }));
}

toggle.addEventListener("click", () => session ? openDialog("profile") : openAuthenticationPage());
scrim.addEventListener("click", (event) => { if (event.target === scrim) closeDialog(); });
dialog.addEventListener("click", async (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "close") closeDialog();
  if (action === "sign-out") {
    const { error } = await supabase.auth.signOut();
    if (error) showFeedback(error.message, true);
    else closeDialog();
  }
  if (action === "save-profile") {
    const save = event.target.closest("[data-action]");
    save.disabled = true;
    try {
      const displayName = dialog.querySelector("#profileName").value.trim();
      const username = normalizedUsername(dialog.querySelector("#profileUsername").value);
      if (!USERNAME_PATTERN.test(username)) throw new Error(text("Use 3–24 letters, numbers, underscores, or hyphens.", "استخدم من 3 إلى 24 حرفًا أو رقمًا أو _ أو -."));
      const preferences = { language: dialog.querySelector("#profileLanguage").value, theme: dialog.querySelector("#profileTheme").value };
      const { data, error } = await supabase.from("mai_profiles").update({ username, display_name: displayName, preferences, updated_at: new Date().toISOString() }).eq("user_id", session.user.id).select("username,display_name,preferences").single();
      if (error?.code === "23505") throw new Error(text("That username is already in use.", "اسم المستخدم مستخدم بالفعل."));
      if (error) throw error;
      profile = data;
      if (window.setTheme) window.setTheme(preferences.theme);
      if (window.setLanguage) window.setLanguage(preferences.language);
      label.textContent = displayName || session.user.email;
      avatar.textContent = Array.from(displayName || session.user.email || "M")[0]?.toUpperCase() || "M";
      window.dispatchEvent(new CustomEvent("mai-profile-changed", { detail: { user: session.user, profile } }));
      showFeedback(text("Profile saved.", "تم حفظ الملف الشخصي."));
    } catch (error) {
      showFeedback(error?.message || text("Could not save profile.", "تعذّر حفظ الملف الشخصي."), true);
    } finally { save.disabled = false; }
  }
});
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !scrim.hidden) closeDialog(); });
window.addEventListener("open-mai-account", () => session ? openDialog("profile") : openAuthenticationPage());
window.addEventListener("message", (event) => {
  const maiFrame = document.getElementById("maiFrame");
  if (event.origin !== window.location.origin || event.source !== maiFrame?.contentWindow) return;
  if (event.data?.type === "INFINITE_LEARNING_OPEN_ACCOUNT") session ? openDialog("profile") : openAuthenticationPage();
});
window.addEventListener("mai-preference-change", (event) => {
  if (applyingRemotePreferences || !session?.user || !profile) return;
  preferenceWrite = preferenceWrite.then(async () => {
    const preferences = { ...(profile?.preferences || {}), ...(event.detail || {}) };
    const { data, error } = await supabase.from("mai_profiles").update({ preferences, updated_at: new Date().toISOString() }).eq("user_id", session.user.id).select("username,display_name,preferences").single();
    if (error) throw error;
    profile = data;
  }).catch((error) => showFeedback(error?.message || text("Could not save settings.", "تعذّر حفظ الإعدادات."), true));
});

const { data: initial } = await supabase.auth.getSession();
try { await refreshSession(initial.session); }
catch (error) { showFeedback(error?.message || text("Could not load profile.", "تعذّر تحميل الملف الشخصي."), true); }
supabase.auth.onAuthStateChange((event, nextSession) => {
  void refreshSession(nextSession).catch((error) => showFeedback(error?.message || text("Could not refresh account.", "تعذّر تحديث الحساب."), true));
  if (event === "PASSWORD_RECOVERY") openDialog("password-update");
});
