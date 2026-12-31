import { supabase } from "./supabase-client.js?v=1";

const USERNAME_PATTERN = /^[a-z0-9_-]{3,24}$/;
const normalizeUsername = (value) => String(value || "").trim().toLowerCase();
const isArabic = () => document.documentElement.lang === "ar";
const text = (en, ar) => isArabic() ? ar : en;

const host = document.createElement("div");
host.className = "account-mount";
host.innerHTML = `
  <button class="account-toggle" id="accountToggle" type="button" aria-label="Sign in">
    <span class="account-avatar" aria-hidden="true">∞</span>
    <span class="account-label" id="accountLabel">Sign in</span>
  </button>`;
const topbar = document.querySelector(".main .topbar");
if (topbar) {
  topbar.append(host);
  document.documentElement.dataset.accountLoaded = "true";
}

const toggle = host.querySelector("#accountToggle");
const label = host.querySelector("#accountLabel");
let session = null;
let profile = null;
let applyingRemotePreferences = false;
let preferenceWrite = Promise.resolve();

function openAuthenticationPage() {
  const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const url = new URL("auth.html", window.location.href);
  if (returnTo && !returnTo.endsWith("auth.html")) url.searchParams.set("next", returnTo);
  window.location.assign(url.href);
}

function settingField(id, labelText, value, options = {}) {
  const labelNode = document.createElement("label");
  labelNode.className = "account-setting-field";
  labelNode.htmlFor = id;
  labelNode.textContent = labelText;
  const input = document.createElement("input");
  input.id = id;
  input.name = id;
  input.className = "account-settings-input";
  input.value = value || "";
  input.type = options.type || "text";
  input.autocomplete = options.autocomplete || "off";
  if (options.minLength) input.minLength = options.minLength;
  if (options.maxLength) input.maxLength = options.maxLength;
  if (options.pattern) input.pattern = options.pattern;
  if (options.required) input.required = true;
  if (options.autocapitalize === false) input.autocapitalize = "none";
  labelNode.append(input);
  return labelNode;
}

function renderProfileSettings() {
  const panel = document.getElementById("accountSettingsPanel");
  if (!panel) return;
  panel.replaceChildren();

  const heading = document.createElement("div");
  heading.className = "settings-copy account-settings-heading";
  const title = document.createElement("h2");
  title.textContent = text("Account profile", "ملف الحساب");
  const description = document.createElement("p");
  description.textContent = text("Manage your username and profile details here.", "إدارة اسم المستخدم وتفاصيل الملف الشخصي من هنا.");
  heading.append(title, description);
  panel.append(heading);

  const feedback = document.createElement("p");
  feedback.className = "account-settings-feedback";
  feedback.id = "accountSettingsFeedback";
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");

  if (!session?.user) {
    const signIn = document.createElement("a");
    signIn.className = "account-settings-action account-settings-primary";
    signIn.href = new URL("auth.html", window.location.href).href;
    signIn.textContent = text("Sign in to manage your profile", "سجّل الدخول لإدارة ملفك الشخصي");
    panel.append(signIn, feedback);
    return;
  }

  const form = document.createElement("form");
  form.id = "profileSettingsForm";
  form.className = "account-settings-form";
  const username = settingField("profileSettingsUsername", text("Username", "اسم المستخدم"), profile?.username || "", {
    autocomplete: "username", minLength: 3, maxLength: 24, pattern: "[A-Za-z0-9_-]{3,24}", required: true, autocapitalize: false,
  });
  const displayName = settingField("profileSettingsName", text("Display name", "الاسم الظاهر"), profile?.display_name || profile?.username || "", {
    autocomplete: "name", maxLength: 120,
  });
  form.append(username, displayName);
  const actions = document.createElement("div");
  actions.className = "account-settings-actions";
  const save = document.createElement("button");
  save.type = "submit";
  save.className = "account-settings-action account-settings-primary";
  save.textContent = text("Save profile", "حفظ الملف الشخصي");
  const signOut = document.createElement("button");
  signOut.type = "button";
  signOut.className = "account-settings-action";
  signOut.dataset.action = "sign-out";
  signOut.textContent = text("Sign out", "تسجيل الخروج");
  actions.append(save, signOut);
  form.append(actions);
  form.addEventListener("submit", saveProfile);
  signOut.addEventListener("click", signOutAccount);
  panel.append(form);

  const passwordSection = document.createElement("section");
  passwordSection.className = "account-password-section";
  const passwordTitle = document.createElement("h3");
  passwordTitle.textContent = text("Change password", "تغيير كلمة المرور");
  const passwordNote = document.createElement("p");
  passwordNote.textContent = text("You can update your password while signed in.", "تقدر تغيّر كلمة المرور وأنت مسجّل الدخول.");
  const passwordForm = document.createElement("form");
  passwordForm.id = "profilePasswordForm";
  passwordForm.className = "account-settings-form";
  passwordForm.append(
    settingField("profileCurrentPassword", text("Current password", "كلمة المرور الحالية"), "", { type: "password", autocomplete: "current-password", minLength: 8, required: true }),
    settingField("profileNewPassword", text("New password", "كلمة المرور الجديدة"), "", { type: "password", autocomplete: "new-password", minLength: 8, required: true }),
    settingField("profileConfirmPassword", text("Confirm new password", "تأكيد كلمة المرور الجديدة"), "", { type: "password", autocomplete: "new-password", minLength: 8, required: true }),
  );
  const passwordSave = document.createElement("button");
  passwordSave.type = "submit";
  passwordSave.className = "account-settings-action account-settings-primary";
  passwordSave.textContent = text("Update password", "تحديث كلمة المرور");
  passwordForm.append(passwordSave);
  passwordForm.addEventListener("submit", changePassword);
  passwordSection.append(passwordTitle, passwordNote, passwordForm);

  const details = document.createElement("p");
  details.className = "account-settings-meta";
  const createdAt = session.user.created_at ? new Date(session.user.created_at) : null;
  details.textContent = createdAt && !Number.isNaN(createdAt.valueOf())
    ? text(`Account created ${createdAt.toLocaleDateString("en")}`, `تاريخ إنشاء الحساب ${createdAt.toLocaleDateString("ar")}`)
    : text("Signed in with a username", "تسجيل الدخول باسم مستخدم");
  panel.append(passwordSection, details, feedback);
}

function showFeedback(message, isError = false) {
  const feedback = document.getElementById("accountSettingsFeedback");
  if (!feedback) return;
  feedback.textContent = message;
  feedback.dataset.error = String(isError);
}

async function saveProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const username = normalizeUsername(form.elements.profileSettingsUsername.value);
    const displayName = form.elements.profileSettingsName.value.trim();
    if (!USERNAME_PATTERN.test(username)) throw new Error(text("Use 3–24 letters, numbers, underscores, or hyphens.", "استخدم من 3 إلى 24 حرفًا أو رقمًا أو _ أو -."));
    const { data, error } = await supabase.from("mai_profiles")
      .update({ username, display_name: displayName || username, updated_at: new Date().toISOString() })
      .eq("user_id", session.user.id)
      .select("username,display_name,preferences")
      .single();
    if (error?.code === "23505") throw new Error(text("That username is already in use.", "اسم المستخدم مستخدم بالفعل."));
    if (error) throw error;
    profile = data;
    label.textContent = profile.username;
    toggle.setAttribute("aria-label", text(`Account settings for ${profile.username}`, `إعدادات حساب ${profile.username}`));
    window.dispatchEvent(new CustomEvent("mai-profile-changed", { detail: { user: session.user, profile } }));
    showFeedback(text("Profile saved.", "تم حفظ الملف الشخصي."));
  } catch (error) {
    showFeedback(error?.message || text("Could not save your profile.", "تعذّر حفظ الملف الشخصي."), true);
  } finally { submit.disabled = false; }
}

async function changePassword(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const currentPassword = form.elements.profileCurrentPassword.value;
    const newPassword = form.elements.profileNewPassword.value;
    const confirmation = form.elements.profileConfirmPassword.value;
    if (newPassword.length < 8) throw new Error(text("Use at least 8 characters.", "استخدم 8 أحرف على الأقل."));
    if (newPassword !== confirmation) throw new Error(text("The new passwords do not match.", "كلمتا المرور الجديدتان غير متطابقتين."));
    const { error } = await supabase.functions.invoke("mai-auth", {
      body: { action: "change-password", username: profile.username, current_password: currentPassword, new_password: newPassword },
    });
    if (error) {
      const status = Number(error?.context?.status);
      if (status === 401) throw new Error(text("Current password is incorrect.", "كلمة المرور الحالية غير صحيحة."));
      throw error;
    }
    form.reset();
    showFeedback(text("Password updated.", "تم تحديث كلمة المرور."));
  } catch (error) {
    showFeedback(error?.message || text("Could not update the password.", "تعذّر تحديث كلمة المرور."), true);
  } finally { submit.disabled = false; }
}

async function signOutAccount() {
  const { error } = await supabase.auth.signOut();
  if (error) showFeedback(error.message, true);
}

async function refreshSession(nextSession) {
  session = nextSession;
  if (!session?.user) {
    profile = null;
    label.textContent = text("Sign in", "تسجيل الدخول");
    toggle.setAttribute("aria-label", text("Sign in", "تسجيل الدخول"));
    document.documentElement.dataset.userSignedIn = "false";
    renderProfileSettings();
    window.dispatchEvent(new CustomEvent("mai-auth-changed", { detail: { user: null } }));
    return;
  }
  document.documentElement.dataset.userSignedIn = "true";
  const { data, error } = await supabase.from("mai_profiles")
    .select("username,display_name,preferences")
    .eq("user_id", session.user.id)
    .maybeSingle();
  if (error) throw error;
  profile = data;
  if (!profile) {
    const initialUsername = normalizeUsername(session.user.user_metadata?.username || `user_${session.user.id.replaceAll("-", "").slice(0, 10)}`);
    const initialName = session.user.user_metadata?.display_name || initialUsername;
    const { data: created, error: insertError } = await supabase.from("mai_profiles")
      .insert({ user_id: session.user.id, username: initialUsername, display_name: initialName })
      .select("username,display_name,preferences")
      .single();
    if (insertError) throw insertError;
    profile = created;
  }
  label.textContent = profile.username;
  toggle.setAttribute("aria-label", text(`Account settings for ${profile.username}`, `إعدادات حساب ${profile.username}`));
  const prefs = profile.preferences || {};
  applyingRemotePreferences = true;
  if (prefs.theme && window.setTheme) window.setTheme(prefs.theme);
  if (prefs.language && window.setLanguage) window.setLanguage(prefs.language);
  applyingRemotePreferences = false;
  renderProfileSettings();
  window.dispatchEvent(new CustomEvent("mai-auth-changed", { detail: { user: session.user, profile } }));
}

toggle.addEventListener("click", () => {
  if (!session?.user) openAuthenticationPage();
  else if (typeof window.navigateTo === "function") window.navigateTo("settings");
  else window.location.assign(new URL("settings.html", window.location.href).href);
});

window.addEventListener("workspace-page-rendered", renderProfileSettings);
window.addEventListener("open-mai-account", () => {
  if (!session?.user) openAuthenticationPage();
  else if (typeof window.navigateTo === "function") window.navigateTo("settings");
});
window.addEventListener("message", (event) => {
  const maiFrame = document.getElementById("maiFrame");
  if (event.origin !== window.location.origin || event.source !== maiFrame?.contentWindow) return;
  if (event.data?.type === "INFINITE_LEARNING_OPEN_ACCOUNT") {
    if (!session?.user) openAuthenticationPage();
    else if (typeof window.navigateTo === "function") window.navigateTo("settings");
  }
});
window.addEventListener("mai-language-change", renderProfileSettings);
window.addEventListener("mai-preference-change", (event) => {
  if (applyingRemotePreferences || !session?.user || !profile) return;
  preferenceWrite = preferenceWrite.then(async () => {
    const preferences = { ...(profile?.preferences || {}), ...(event.detail || {}) };
    const { data, error } = await supabase.from("mai_profiles")
      .update({ preferences, updated_at: new Date().toISOString() })
      .eq("user_id", session.user.id)
      .select("username,display_name,preferences")
      .single();
    if (error) throw error;
    profile = data;
  }).catch((error) => showFeedback(error?.message || text("Could not save settings.", "تعذّر حفظ الإعدادات."), true));
});

const { data: initial } = await supabase.auth.getSession();
try { await refreshSession(initial.session); }
catch (error) { showFeedback(error?.message || text("Could not load your profile.", "تعذّر تحميل الملف الشخصي."), true); }
supabase.auth.onAuthStateChange((event, nextSession) => {
  void refreshSession(nextSession).catch((error) => showFeedback(error?.message || text("Could not refresh your account.", "تعذّر تحديث الحساب."), true));
});
