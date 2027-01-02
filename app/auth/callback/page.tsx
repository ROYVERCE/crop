"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../auth-client";
import CropLoader from "../../crop-loader";
import { legalData } from "../../../lib/legal";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/wallet";
  }

  try {
    const target = new URL(value, window.location.origin);
    return target.origin === window.location.origin
      ? target.pathname + target.search + target.hash
      : "/wallet";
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
      const callbackUrl = new URL(window.location.href);
      const query = callbackUrl.searchParams;
      const next = safeNextPath(query.get("next"));
      const queryError = query.get("error_description") || query.get("error");

      if (queryError) {
        setError(queryError);
        return;
      }

      const code = query.get("code");
      const hash = new URLSearchParams(callbackUrl.hash.replace(/^#/, ""));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      const hashError = hash.get("error_description") || hash.get("error");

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
        const { error: sessionError } = code
          ? await supabase.auth.exchangeCodeForSession(code)
          : await supabase.auth.setSession({
              access_token: accessToken as string,
              refresh_token: refreshToken as string,
            });

        if (sessionError) {
          setError("We could not sign you in from this link (" + sessionError.message + "). If it was a confirmation email, your address may already be confirmed: sign in with your password.");
          return;
        }

        // The session is now established; remove OAuth codes and tokens from the URL.
        window.history.replaceState({}, document.title, window.location.pathname);

        // Record acceptance only when the person ticked the box while creating the account.
        // Anyone else is asked once inside the wallet.
        if (query.get("agreed") === "1") {
          const { error: legalError } = await supabase.auth.updateUser({ data: legalData() });
          if (legalError) { setError(legalError.message); return; }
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
    error ? <div className="agree"><div><p role="alert">{error}</p><a className="wallet-primary" href="/signin">Go to sign in</a></div></div> : <CropLoader />
  );
}
