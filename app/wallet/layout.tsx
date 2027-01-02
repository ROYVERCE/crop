"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "../auth-client";
import CropLoader from "../crop-loader";
import { LEGAL_VERSION, legalData } from "../../lib/legal";
import { claimReferral } from "./claim-referral";
import AppMenu, { type MenuProfile } from "./app-menu";
import { isLeaving, logout } from "./logout";
import Icon, { type IconName } from "../icons";
import "./wallet.css";
import "./app.css";

const DOCK: [string, string, IconName][] = [["/wallet", "Home", "home"], ["/wallet?tab=send", "Send", "send"], ["/wallet?tab=receive", "Receive", "receive"], ["/wallet/convert", "Convert", "convert"], ["/wallet/profile", "Profile", "profile"]];
let splashShown = false;

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter(); const search = useSearchParams();
  const [session, setSession] = useState<Session | null>(null);
  const [splash, setSplash] = useState(!splashShown);
  const [pending, setPending] = useState("");
  const [agree, setAgree] = useState(false); const [error, setError] = useState("");
  const [profile, setProfile] = useState<MenuProfile>(null);
  const tab = search.get("tab") || (search.get("to") ? "send" : "");
  useEffect(() => { const t = setTimeout(() => { splashShown = true; setSplash(false); }, 600); return () => clearTimeout(t); }, []);
  useEffect(() => setPending(""), [pathname, tab]);
  useEffect(() => {
    const supabase = getSupabaseBrowserClient(); let active = true;
    const apply = (s: Session | null) => {
      if (!active || isLeaving()) return;
      if (!s) { router.replace("/signin?next=" + encodeURIComponent(window.location.pathname + window.location.search)); return; }
      setSession(s);
    };
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => apply(s));
    return () => { active = false; subscription.unsubscribe(); };
  }, [router]);
  const accepted = session?.user.user_metadata?.accepted_legal_version === LEGAL_VERSION;
  const token = session?.access_token;
  useEffect(() => {
    if (!token || !accepted) return;
    claimReferral(session!);
    fetch("/api/profile", { headers: { Authorization: "Bearer " + token } }).then(r => r.ok ? r.json() : null).then(d => d && setProfile(d.profile)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, accepted, pathname]);

  if (splash || !session) return <CropLoader />;
  if (!accepted) return <div className="agree"><div>
    <img src="/crop-mark.svg" width="52" height="52" alt="CROP" />
    <h1>One last step</h1><p>Read and accept our terms to finish setting up your account.</p>
    <label><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /><span>I agree to CROP’s <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.</span></label>
    <button className="wallet-primary wide" disabled={!agree} onClick={async () => {
      const { error: e } = await getSupabaseBrowserClient().auth.updateUser({ data: legalData() }); if (e) setError(e.message);
    }}>Continue</button>
    <button type="button" className="agree-out" onClick={() => logout()}>Sign out</button>
    {error && <p role="alert">{error}</p>}
  </div></div>;

  const home = pathname === "/wallet" && !tab;
  const active = (href: string) => href === pathname + (tab ? "?tab=" + tab : "");
  return <div className="wallet-standalone">
    {!home && <header className="app-topbar"><Link href="/wallet" aria-label="Back to home">←</Link><AppMenu profile={profile} trigger="dots" /></header>}
    <div className="wallet-route-content">{children}</div>
    <nav className="wallet-action-dock" aria-label="Wallet pages">{DOCK.map(([href, label, icon]) =>
      <Link key={href} href={href} className={(pending ? pending === href : active(href)) ? "active" : ""} aria-busy={pending === href}
        onClick={() => { if (!active(href)) setPending(href); }}><Icon name={icon} /><span>{label}</span></Link>)}</nav>
    {pending && <div className="nav-progress" role="status" aria-label="Loading page" />}
  </div>;
}

export default function WalletLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<CropLoader />}><Shell>{children}</Shell></Suspense>;
}
