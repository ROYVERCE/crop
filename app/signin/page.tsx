"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../auth-client";
import { useSite } from "../site";

function safeDestination(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/wallet";
  try {
    const target = new URL(value, window.location.origin);
    return target.origin === window.location.origin && target.pathname.startsWith("/wallet")
      ? target.pathname + target.search + target.hash
      : "/wallet";
  } catch {
    return "/wallet";
  }
}

function CropMark() { return <img className="signin-mark" src="/crop-mark.svg" width="48" height="48" alt="CROP"/>; }

export default function SignIn() {
  const { language } = useSite();
  const sw = language === "sw";
  const router = useRouter();
  const destination = safeDestination(typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") : null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const validEmail = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), [email]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accepted) { setMessage("Please accept the Terms of Service and Privacy Policy to continue."); return; }
    setBusy(true); setMessage("");
    try {
      const supabase = getSupabaseBrowserClient();
      const result = mode === "signin"
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signUp({ email: email.trim(), password, options: {
            emailRedirectTo: location.origin + "/auth/callback?next=" + encodeURIComponent(destination),
            data: { accepted_legal_version: "2026-12-30", accepted_legal_at: new Date().toISOString() },
          } });
      if (result.error) throw result.error;
      if (mode === "signin") {
        const { error } = await supabase.auth.updateUser({ data: {
          accepted_legal_version: "2026-12-30", accepted_legal_at: new Date().toISOString(),
        } });
        if (error) throw error;
      }
      if (mode === "signup" && !result.data.session) {
        setMessage(sw ? "Angalia barua pepe yako ili kuthibitisha akaunti." : "Check your inbox for the confirmation link. Your wallet stays protected until your email is verified.");
      } else router.replace(destination);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "We couldn't complete sign in. Please try again.");
    } finally { setBusy(false); }
  }

  async function google() {
    if (!accepted) { setMessage("Please accept the Terms of Service and Privacy Policy to continue."); return; }
    setBusy(true); setMessage("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: {
        redirectTo: location.origin + "/auth/callback?next=" + encodeURIComponent(destination),
      } });
      if (error) throw error;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Google sign in is unavailable right now.");
      setBusy(false);
    }
  }

  return (
    <main className="signin-page">
      <div className="signin-atmosphere" aria-hidden="true"><span/><span/><span/></div>
      <section className="signin-layout">
        <aside className="signin-story">
          <Link href="/" className="signin-brand"><CropMark/><span>CROP<small>PAYMENT INFRASTRUCTURE</small></span></Link>
          <div className="signin-story-copy">
            <span className="signin-kicker"><i/> YOUR MONEY. YOUR WALLET.</span>
            <h1>One account.<br/><em>Your wallet,</em><br/>your control.</h1>
            <p>Sign in to your CROP account, then connect the external wallet you control. Your keys stay with you.</p>
          </div>
          <div className="signin-proof"><span className="signin-proof-icon">↗</span><div><b>Built around self-custody</b><small>CROP never asks for your seed phrase or private key.</small></div></div>
          <div className="signin-orbit" aria-hidden="true"><span/><span/><span/></div>
        </aside>

        <section className="signin-panel" aria-labelledby="signin-title">
          <div className="signin-panel-head"><span className="signin-step">ACCOUNT ACCESS / 01</span><span className="signin-secure"><i/> SECURE CONNECTION</span></div>
          <div className="signin-heading">
            <span className="signin-eyebrow">{mode === "signin" ? "WELCOME BACK" : "GET STARTED"}</span>
            <h2 id="signin-title">{mode === "signin" ? "Good to see you." : "Create your account."}</h2>
            <p>{mode === "signin" ? "Enter your details to continue to your wallet." : "All you need is an email. No crypto wallet required."}</p>
          </div>

          <div className="signin-mode" role="tablist" aria-label="Account access mode">
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => {setMode("signin");setMessage("");}}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => {setMode("signup");setMessage("");}}>Create account</button>
          </div>

          <ul className="signin-facts">
            <li>No wallet is needed to sign in or create an account.</li>
            <li>This is a test version. No real money moves.</li>
            <li>CROP never asks for your recovery phrase.</li>
          </ul>

          <form className="signin-form" onSubmit={submit}>
            <label className={"signin-field " + (emailFocused ? "is-focused " : "") + (email && validEmail ? "is-valid" : "")}>
              <span>Email address</span>
              <div className="signin-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setEmailFocused(true)} onBlur={() => setEmailFocused(false)} placeholder="you@example.com"/></div>
              <small className="signin-field-hint">{email ? (validEmail ? "Email format looks good" : "Enter a complete email address") : "Use an email address you can access."}</small>
              {email && <span className="signin-field-state" aria-hidden="true">{validEmail ? "✓" : "·"}</span>}
            </label>

            <label className="signin-field">
              <span>Password</span>
              <div className="signin-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><input type={show ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "signin" ? "Your password" : "At least 8 characters"}/><button type="button" className="signin-show" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button></div>
              {mode === "signup" && <small className="signin-field-hint">Use at least 8 characters. Never reuse a wallet recovery phrase.</small>}
            </label>

            <label className="signin-accept"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)}/><span>I agree to CROP’s <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.</span></label>
            <button className="signin-submit" type="submit" disabled={busy || !accepted}>{busy ? <><i className="signin-spinner"/> Securing your session…</> : mode === "signin" ? "Sign in to CROP " : "Create CROP account "}</button>
          </form>

          <div className="signin-divider"><span>OR CONTINUE WITH</span></div>
          <button className="signin-google" type="button" disabled={busy || !accepted} onClick={google}><b>G</b> Continue with Google</button>
          {message && <p className="signin-message" role="status">{message}</p>}
          <p className="signin-switch">{mode === "signin" ? "New to CROP?" : "Already have an account?"} <button type="button" onClick={() => {setMode(mode === "signin" ? "signup" : "signin");setMessage("");}}>{mode === "signin" ? "Create an account" : "Sign in instead"}</button></p>
          <p className="signin-security">Your CROP account is separate from your blockchain wallet. Never share passwords, private keys or recovery phrases.</p>
          <Link className="signin-home" href="/">← Back to CROP website</Link>
        </section>
      </section>
      <footer className="signin-footer"><span>© {new Date().getFullYear()} CROP</span><nav><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href="mailto:classicroykizzy@gmail.com">Support</a></nav><span>AVALANCHE FUJI / TESTNET</span></footer>
    </main>
  );
}
