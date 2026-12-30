"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../auth-client";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\\\")) {
    return "/wallet";
  }

  try {
    const parsed = new URL(value, window.location.origin);
    if (parsed.origin !== window.location.origin) return "/wallet";
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return "/wallet";
  }
}

export default function AuthCallback() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function completeSignIn() {
      const url = new URL(window.location.href);
      const params = url.searchParams;
      const next = safeNextPath(params.get("next"));
      const oauthError = params.get("error_description") || params.get("error");

      if (oauthError) {
        setError(oauthError);
        return;
      }

      const code = params.get("code");
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      const hashError = hashParams.get("error_description") || hashParams.get("error");

      if (hashError) {
        setError(hashError);
        return;
      }

      if (!code && (!accessToken || !refreshToken)) {
        setError("The sign-in callback did not include a valid authorization code or session tokens.");
        return;
      }

      try {
        const supabase = getSupabaseBrowserClient();
        const result = code
          ? await supabase.auth.exchangeCodeForSession(code)
          : await supabase.auth.setSession({
              access_token: accessToken as string,
              refresh_token: refreshToken as string,
            });

        if (result.error) {
          setError(result.error.message);
          return;
        }

        // Remove OAuth credentials from the address bar as soon as the session is established.
        window.history.replaceState({}, document.title, window.location.pathname + (params.get("next") ? `?next=${encodeURIComponent(params.get("next") as string)}` : ""));

        const { error: legalError } = await supabase.auth.updateUser({
          data: {
            accepted_legal_version: "2026-12-30",
            accepted_legal_at: new Date().toISOString(),
          },
        });

        if (legalError) {
          setError(legalError.message);
          return;
        }

        if (!cancelled) router.replace(next);
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Could not complete sign in.");
        }
      }
    }

    void completeSignIn();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="wl">
      <div className="wl-card">
        <h1>Completing sign in…</h1>
        {error && <p className="wl-note" role="alert">{error}</p>}
      </div>
    </div>
  );
}
