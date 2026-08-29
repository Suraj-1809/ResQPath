/* ==========================================================================
   ResQPath — Supabase Auth Client & Route Guard
   ========================================================================== */

/**
 * 1. Supabase Credentials Configuration
 * Replace placeholder values with your actual project credentials from the Supabase Dashboard.
 * When left as placeholders, ResQPath operates in offline/local preview mode.
 */
const SUPABASE_URL = "https://mqootzjazuvdbjkjgcbu.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_PvvW2O6bZS6G9xZmPG31HQ_n8VEL1ao";

/**
 * Global Supabase Instance
 */
let supabaseClient = null;

function isSupabaseConfigured() {
  return (
    SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
    SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY" &&
    SUPABASE_URL.trim().length > 0 &&
    SUPABASE_ANON_KEY.trim().length > 0
  );
}

// Initialize client if credentials are configured and Supabase script is loaded
if (isSupabaseConfigured()) {
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    console.warn("[ResQAuth] Supabase SDK script not found on window. Ensure CDN script tag is included.");
  }
} else {
  console.info("[ResQAuth] Preview Mode Active: Supabase credentials set to placeholders. Auth guards bypassed.");
}

/**
 * 2. ResQAuth — Authentication Wrapper
 */
const ResQAuth = (function() {
  async function signUp(name, email, password) {
    if (!isSupabaseConfigured() || !supabaseClient) {
      console.warn("[ResQAuth] Preview Mode: Simulating successful signup for", email);
      return {
        data: { user: { id: "preview-user-" + Date.now(), email, user_metadata: { full_name: name } }, session: null },
        error: null
      };
    }

    try {
      const response = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name }
        }
      });
      return response;
    } catch (err) {
      console.error("[ResQAuth] SignUp Exception:", err);
      return { data: null, error: err };
    }
  }

  async function signIn(email, password) {
    if (!isSupabaseConfigured() || !supabaseClient) {
      console.warn("[ResQAuth] Preview Mode: Simulating successful signin for", email);
      return {
        data: { user: { id: "preview-user-1", email }, session: { access_token: "preview-token" } },
        error: null
      };
    }

    try {
      const response = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });
      return response;
    } catch (err) {
      console.error("[ResQAuth] SignIn Exception:", err);
      return { data: null, error: err };
    }
  }

  async function signOut() {
    if (!isSupabaseConfigured() || !supabaseClient) {
      console.warn("[ResQAuth] Preview Mode: Signed out.");
      return { error: null };
    }

    try {
      const response = await supabaseClient.auth.signOut();
      return response;
    } catch (err) {
      console.error("[ResQAuth] SignOut Exception:", err);
      return { error: err };
    }
  }

  async function resetPassword(email) {
    if (!isSupabaseConfigured() || !supabaseClient) {
      console.warn("[ResQAuth] Preview Mode: Simulated password reset email sent to", email);
      return { data: {}, error: null };
    }

    try {
      const response = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/signin.html"
      });
      return response;
    } catch (err) {
      console.error("[ResQAuth] ResetPassword Exception:", err);
      return { data: null, error: err };
    }
  }

  async function getSession() {
    if (!isSupabaseConfigured() || !supabaseClient) {
      return { data: { session: null }, error: null };
    }

    try {
      const response = await supabaseClient.auth.getSession();
      return response;
    } catch (err) {
      console.error("[ResQAuth] GetSession Exception:", err);
      return { data: { session: null }, error: err };
    }
  }

  async function getUser() {
    if (!isSupabaseConfigured() || !supabaseClient) {
      return { data: { user: null }, error: null };
    }

    try {
      const response = await supabaseClient.auth.getUser();
      return response;
    } catch (err) {
      console.error("[ResQAuth] GetUser Exception:", err);
      return { data: { user: null }, error: err };
    }
  }

  return {
    signUp,
    signIn,
    signOut,
    resetPassword,
    getSession,
    getUser,
    isConfigured: isSupabaseConfigured
  };
})();

/**
 * 3. Route Guard — Anti-Flash Protection & Session Enforcement
 */
async function requireAuth() {
  function revealDocument() {
    if (document.documentElement) {
      document.documentElement.style.visibility = "visible";
    }
  }

  // Bypass guard if in preview mode (placeholder credentials)
  if (!ResQAuth.isConfigured()) {
    console.info("[requireAuth] Preview Mode: Bypassing auth check.");
    revealDocument();
    return true;
  }

  try {
    const { data: { session }, error } = await ResQAuth.getSession();

    if (error || !session) {
      console.warn("[requireAuth] Access denied: No active session found. Redirecting to signin.html.");
      window.location.href = "signin.html";
      return false;
    }

    // Authenticated successfully
    revealDocument();
    return true;
  } catch (err) {
    console.error("[requireAuth] Auth check failed unexpectedly:", err);
    window.location.href = "signin.html";
    return false;
  }
}
