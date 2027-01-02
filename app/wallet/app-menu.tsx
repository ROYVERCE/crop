"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDisconnect } from "@reown/appkit/react";
import { useSite } from "../site";
import { logout } from "./logout";

export type MenuProfile = { handle?: string; display_name?: string; avatar_color?: string; avatar_url?: string | null } | null;

const LINKS = [
  ["/wallet", "Home", "⌂"], ["/wallet?tab=send", "Send", "↗"], ["/wallet?tab=receive", "Receive", "↙"],
  ["/wallet/convert", "Convert", "⇄"], ["/wallet/request", "Request payment", "▣"], ["/wallet/profile", "Profile", "◉"],
  ["/wallet/refer", "Refer a friend", "♡"], ["/wallet/settings", "Settings", "⚙"],
];

export default function AppMenu({ profile, trigger }: { profile: MenuProfile; trigger: "avatar" | "dots" }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname(); const search = useSearchParams();
  const { themePref, setThemePref } = useSite();
  const { disconnect } = useDisconnect();
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", esc); };
  }, [open]);
  const name = profile?.handle || profile?.display_name || "Wallet user";
  const avatar = <span className="am-avatar" style={{ background: profile?.avatar_color || "#92704d" }}>
    {profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : name.slice(0, 1).toUpperCase()}</span>;
  return <div className="am" ref={box}>
    <button type="button" className={"am-trigger " + trigger} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}>
      {trigger === "avatar" ? avatar : "⋮"}
    </button>
    {open && <div className="am-panel">
      <div className="am-user">{avatar}<div><b>{name}</b><small>Signed in</small></div></div>
      <nav aria-label="App pages">{LINKS.map(([href, label, icon]) =>
        <Link key={href} href={href} onClick={() => setOpen(false)}><i aria-hidden="true">{icon}</i>{label}</Link>)}
        <a href="mailto:classicroykizzy@gmail.com?subject=CROP%20feedback"><i aria-hidden="true">✉</i>Send feedback</a>
      </nav>
      <button type="button" className="am-out" onClick={() => logout(disconnect)}><i aria-hidden="true">⇥</i>Sign out</button>
      <div className="am-theme"><small>Theme</small><div role="group" aria-label="Theme">
        {(["light", "dark", "system"] as const).map(v =>
          <button key={v} type="button" aria-pressed={themePref === v} onClick={() => setThemePref(v)}>
            {v === "light" ? "☀ Light" : v === "dark" ? "☾ Dark" : "▯ Auto"}</button>)}
      </div></div>
    </div>}
  </div>;
}
