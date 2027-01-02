"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDisconnect } from "@reown/appkit/react";
import { useSite } from "../site";
import { logout } from "./logout";
import Icon, { type IconName } from "../icons";

export type MenuProfile = { handle?: string; display_name?: string; avatar_color?: string; avatar_url?: string | null } | null;

const LINKS: [string, string, IconName][] = [
  ["/wallet/profile", "Profile", "profile"], ["/wallet/request", "Request payment", "request"], ["/wallet/settings", "Settings", "settings"], ["/wallet/refer", "Refer a friend", "gift"],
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
        <Link key={href} href={href} onClick={() => setOpen(false)}><Icon name={icon} size={18} />{label}</Link>)}
        <a href="tel:+255614303771"><Icon name="phone" size={18} />Call support</a>
        <a href="mailto:classicroykizzy@gmail.com?subject=CROP%20feedback"><Icon name="mail" size={18} />Send feedback</a>
      </nav>
      <button type="button" className="am-out" onClick={() => logout(disconnect)}><Icon name="out" size={18} />Sign out</button>
      <div className="am-theme"><small>Theme</small><div role="group" aria-label="Theme">
        {(["light", "dark", "system"] as const).map(v =>
          <button key={v} type="button" aria-pressed={themePref === v} onClick={() => setThemePref(v)}>
            {v === "light" ? "☀ Light" : v === "dark" ? "☾ Dark" : "▯ Auto"}</button>)}
      </div></div>
    </div>}
  </div>;
}
