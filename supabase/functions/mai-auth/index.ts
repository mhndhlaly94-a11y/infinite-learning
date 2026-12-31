import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const SITE_ORIGIN = "https://mhndhlaly94-a11y.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const USERNAME_PATTERN = /^[a-z0-9_-]{3,24}$/;

const corsHeaders = (origin: string) => new Headers({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
  "Vary": "Origin",
});

function json(origin: string, status: number, payload: Record<string, unknown>) {
  const headers = corsHeaders(origin);
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(payload), { status, headers });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin") || "";
  if (origin !== SITE_ORIGIN) return new Response("Origin not allowed", { status: 403 });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (request.method !== "POST") return json(origin, 405, { error: "Method not allowed" });
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return json(origin, 503, { error: "Account service is unavailable" });
  }

  let body: { action?: unknown; username?: unknown; password?: unknown; current_password?: unknown; new_password?: unknown };
  try {
    body = await request.json();
  } catch {
    return json(origin, 400, { error: "Invalid request" });
  }

  const action = String(body.action || "");
  const username = String(body.username || "").trim().toLowerCase();
  if (!USERNAME_PATTERN.test(username)) return json(origin, 400, { error: "Invalid username" });

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (action === "check-username") {
    const { data, error } = await admin.from("mai_profiles").select("user_id").eq("username", username).maybeSingle();
    if (error) {
      console.error("mai-auth username lookup failed", error.code, error.message);
      return json(origin, 503, { error: "Could not check username" });
    }
    return json(origin, 200, { available: !data });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (action === "sign-up") {
    if (password.length < 8 || password.length > 1024) {
      return json(origin, 400, { error: "Use a password with at least 8 characters" });
    }

    const { data: existing, error: lookupError } = await admin
      .from("mai_profiles")
      .select("user_id")
      .eq("username", username)
      .maybeSingle();
    if (lookupError) {
      console.error("mai-auth signup lookup failed", lookupError.code, lookupError.message);
      return json(origin, 503, { error: "Could not create account" });
    }
    if (existing) return json(origin, 409, { error: "Username is already in use" });

    // Supabase password auth requires an email or phone identity. This reserved
    // .invalid address is generated from the username and is never shown or mailed.
    const internalEmail = `mai-${username}@accounts.invalid`;
    const { error: createError } = await admin.auth.admin.createUser({
      email: internalEmail,
      password,
      email_confirm: true,
      user_metadata: { username, display_name: username },
    });
    if (createError) {
      const code = String(createError.code || "").toLowerCase();
      const message = String(createError.message || "").toLowerCase();
      const duplicate = code.includes("exists") || message.includes("unique") || message.includes("duplicate") || message.includes("mai_profiles_username");
      if (!duplicate) console.error("mai-auth account creation failed", createError.code, createError.message);
      return json(origin, duplicate ? 409 : 503, {
        error: duplicate ? "Username is already in use" : "Could not create account",
      });
    }

    const auth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: authData, error: authError } = await auth.auth.signInWithPassword({ email: internalEmail, password });
    if (authError || !authData.session) {
      console.error("mai-auth new account sign-in failed", authError?.code, authError?.message);
      return json(origin, 503, { error: "Account created. Sign in with your username and password." });
    }
    return json(origin, 201, {
      access_token: authData.session.access_token,
      refresh_token: authData.session.refresh_token,
    });
  }

  if (action === "change-password") {
    const currentPassword = typeof body.current_password === "string" ? body.current_password : "";
    const newPassword = typeof body.new_password === "string" ? body.new_password : "";
    const bearer = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1] || "";
    if (!bearer) return json(origin, 401, { error: "Sign in again to change your password" });
    if (!currentPassword || currentPassword.length > 1024 || newPassword.length < 8 || newPassword.length > 1024) {
      return json(origin, 400, { error: "Check the current and new password" });
    }

    const { data: sessionData, error: sessionError } = await admin.auth.getUser(bearer);
    if (sessionError || !sessionData.user) return json(origin, 401, { error: "Sign in again to change your password" });
    const { data: profile, error: profileError } = await admin.from("mai_profiles")
      .select("user_id,username")
      .eq("user_id", sessionData.user.id)
      .maybeSingle();
    if (profileError) {
      console.error("mai-auth password profile lookup failed", profileError.code, profileError.message);
      return json(origin, 503, { error: "Could not update password" });
    }
    if (!profile || profile.username !== username) return json(origin, 403, { error: "Username does not match this account" });
    const { data: userData, error: userError } = await admin.auth.admin.getUserById(profile.user_id);
    const email = userData.user?.email;
    if (userError || !email) return json(origin, 401, { error: "Could not verify current password" });

    const auth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: verified, error: verifyError } = await auth.auth.signInWithPassword({ email, password: currentPassword });
    if (verifyError || verified.user?.id !== profile.user_id) return json(origin, 401, { error: "Current password is incorrect" });

    const { error: updateError } = await admin.auth.admin.updateUserById(profile.user_id, { password: newPassword });
    if (updateError) {
      console.error("mai-auth password update failed", updateError.code, updateError.message);
      return json(origin, 503, { error: "Could not update password" });
    }
    return json(origin, 200, { updated: true });
  }

  if (action !== "sign-in") return json(origin, 400, { error: "Invalid request" });
  if (!password || password.length > 1024) return json(origin, 401, { error: "Username or password is incorrect" });

  const { data: profile, error: profileError } = await admin
    .from("mai_profiles")
    .select("user_id")
    .eq("username", username)
    .maybeSingle();
  if (profileError || !profile) return json(origin, 401, { error: "Username or password is incorrect" });

  const { data: userData, error: userError } = await admin.auth.admin.getUserById(profile.user_id);
  const email = userData.user?.email;
  if (userError || !email) return json(origin, 401, { error: "Username or password is incorrect" });

  const auth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await auth.auth.signInWithPassword({ email, password });
  if (authError || !authData.session) return json(origin, 401, { error: "Username or password is incorrect" });

  return json(origin, 200, {
    access_token: authData.session.access_token,
    refresh_token: authData.session.refresh_token,
  });
});
