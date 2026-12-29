"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSite } from "./site";

function BrandIcon({ kind }: { kind: "x" | "instagram" | "mail" }) {
  if (kind === "x") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.4L1.8 2h6.5l4.5 6.8L18.9 2Zm-1.1 17.8h1.7L7.3 4.1H5.5l12.3 15.7Z"/></svg>;
  if (kind === "instagram") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.9"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.9"/><circle cx="17.7" cy="6.6" r="1.2" fill="currentColor"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function SiteHeader() {
  const { t, language, setLanguage, theme, toggleTheme } = useSite();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [{ href: "/", label: t("navHome") }, { href: "/ctzs", label: t("navCtzs") }, { href: "/wallet", label: t("navWallet") }, { href: "/convert", label: t("navConvert") }, { href: "/create", label: t("navRequest") }];
  return <header className="site-header">
    <div className="header-inner">
      <Link href="/" className="brand" aria-label="CROP home"><img src="/crop-mark.svg" width="38" height="38" alt=""/><span>CROP<small>PAYMENT INFRASTRUCTURE</small></span></Link>
      <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}><span/><span/><span/></button>
      <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
        {links.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</Link>)}
      </nav>
      <div className="header-actions">
        <button className="utility-button" onClick={() => setLanguage(language === "en" ? "sw" : "en")} aria-label="Change language" title={t("language")}>{language === "en" ? "SW" : "EN"}</button>
        <button className="utility-button theme-button" onClick={toggleTheme} aria-label={theme === "dark" ? t("light") : t("dark")} title={theme === "dark" ? t("light") : t("dark")}>{theme === "dark" ? "☼" : "◐"}</button>
        <Link className="header-cta" href="/wallet">{t("launch")} <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  </header>;
}

export function SiteFooter() {
  const { t } = useSite();
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand"><Link href="/" className="brand"><img src="/crop-mark.svg" width="38" height="38" alt=""/><span>CROP<small>PAYMENT INFRASTRUCTURE</small></span></Link><p>{t("footerLine")}</p></div>
      <div className="footer-links"><span>EXPLORE</span><Link href="/ctzs">cTZS</Link><Link href="/wallet">{t("navWallet")}</Link><Link href="/convert">{t("navConvert")}</Link><Link href="/create">{t("navRequest")}</Link></div>
      <div className="footer-social"><span>CONNECT</span><div>
        <a href="https://x.com/crop_bridge" target="_blank" rel="noopener noreferrer" aria-label="CROP on X" title="X"><BrandIcon kind="x"/></a>
        <a href="https://instagram.com/crop_network" target="_blank" rel="noopener noreferrer" aria-label="CROP on Instagram" title="Instagram"><BrandIcon kind="instagram"/></a>
        <a href="mailto:classicroykizzy@gmail.com" aria-label="Email CROP" title="Email"><BrandIcon kind="mail"/></a>
      </div></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} CROP. All rights reserved.</span><span>{t("testnet")}</span></div>
  </footer>;
}
