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

  let body: { action?: unknown; username?: unknown; password?: unknown };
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

  if (action !== "sign-in") return json(origin, 400, { error: "Invalid request" });
  const password = typeof body.password === "string" ? body.password : "";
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
