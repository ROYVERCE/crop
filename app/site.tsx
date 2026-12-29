"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Language = "en" | "sw";
type Theme = "dark" | "light";
type SiteValue = { language: Language; theme: Theme; setLanguage: (v: Language) => void; toggleTheme: () => void; t: (key: string) => string };
const dictionary: Record<Language, Record<string, string>> = {
  en: { home:"Home",ctzs:"cTZS",wallet:"Wallet",convert:"Convert",request:"Request",openWallet:"Open wallet",exploreCtzs:"Explore cTZS",footerNote:"Experimental testnet experience. Test tokens have no monetary value.",language:"Language",theme:"Theme",menu:"Open navigation",close:"Close navigation",contact:"Contact",noRealMoney:"No real money. No TZS redemption. Testnet only.",backToTop:"Back to top" },
  sw: { home:"Mwanzo",ctzs:"cTZS",wallet:"Pochi",convert:"Badilisha",request:"Omba malipo",openWallet:"Fungua pochi",exploreCtzs:"Jifunze kuhusu cTZS",footerNote:"Mfumo wa majaribio pekee. Tokeni za majaribio hazina thamani ya fedha.",language:"Lugha",theme:"Mwonekano",menu:"Fungua menyu",close:"Funga menyu",contact:"Mawasiliano",noRealMoney:"Hakuna fedha halisi. Hakuna ukombozi wa TZS. Testnet pekee.",backToTop:"Rudi juu" }
};
const SiteContext = createContext<SiteValue | null>(null);
export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [language,setLanguage] = useState<Language>("en");
  const [theme,setTheme] = useState<Theme>("dark");
  const [hydrated,setHydrated] = useState(false);
  useEffect(() => {
    try {
      const l=localStorage.getItem("crop-language"), t=localStorage.getItem("crop-theme");
      if(l==="sw"||l==="en") setLanguage(l);
      if(t==="light"||t==="dark") setTheme(t);
    } catch {}
    setHydrated(true);
  },[]);
  useEffect(() => {
    if(!hydrated) return;
    document.documentElement.lang=language;
    document.documentElement.dataset.theme=theme;
    try { localStorage.setItem("crop-language",language); localStorage.setItem("crop-theme",theme); } catch {}
  },[language,theme,hydrated]);
  const value=useMemo(()=>({language,theme,setLanguage,toggleTheme:()=>setTheme(v=>v==="dark"?"light":"dark"),t:(key:string)=>dictionary[language][key]??key}),[language,theme]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
export function useSite(){const value=useContext(SiteContext);if(!value)throw new Error("useSite must be used inside SiteProvider");return value;}
function SocialIcon({kind}:{kind:"x"|"instagram"|"email"}){
  if(kind==="x") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.45L5.52 22H2.4l7.25-8.29L1.8 2h6.4l4.43 6.82L18.9 2Zm-1.1 17.9h1.73L7.28 4H5.42L17.8 19.9Z" fill="currentColor"/></svg>;
  if(kind==="instagram") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="17.7" cy="6.5" r="1.2" fill="currentColor"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="m4 6 8 7 8-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
export function SiteChrome({children}:{children:React.ReactNode}){
  const {language,theme,setLanguage,toggleTheme,t}=useSite(); const [menuOpen,setMenuOpen]=useState(false);
  const links=[{href:"/",label:t("home")},{href:"/ctzs",label:t("ctzs")},{href:"/wallet",label:t("wallet")},{href:"/convert",label:t("convert")},{href:"/create",label:t("request")}];
  return <>
    <header className="site-header"><Link href="/" className="brand" aria-label="CROP home"><img src="/crop-mark.svg" alt="" width="36" height="36"/><span>CROP</span></Link>
      <button className="mobile-menu" aria-label={menuOpen?t("close"):t("menu")} aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?"×":"☰"}</button>
      <nav className={menuOpen?"site-nav is-open":"site-nav"} aria-label="Main navigation">{links.map(link=><Link key={link.href} href={link.href} onClick={()=>setMenuOpen(false)}>{link.label}</Link>)}</nav>
      <div className="site-controls"><button className="control-button language-button" onClick={()=>setLanguage(language==="en"?"sw":"en")} aria-label={t("language")}>{language==="en"?"EN":"SW"}</button><button className="control-button theme-button" onClick={toggleTheme} aria-label={theme==="dark"?"Switch to light theme":"Switch to dark theme"}>{theme==="dark"?"☼":"◐"}</button></div>
    </header>
    <main>{children}</main>
    <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><Link href="/" className="brand"><img src="/crop-mark.svg" alt="" width="34" height="34"/><span>CROP</span></Link><p>{t("footerNote")}</p></div><div className="footer-links">{links.slice(1).map(link=><Link href={link.href} key={link.href}>{link.label}</Link>)}</div>
      <div className="social-links" aria-label={t("contact")}><a href="https://x.com/crop_bridge" target="_blank" rel="noopener noreferrer" aria-label="CROP on X" title="X"><SocialIcon kind="x"/></a><a href="https://www.instagram.com/crop_network/" target="_blank" rel="noopener noreferrer" aria-label="CROP on Instagram" title="Instagram"><SocialIcon kind="instagram"/></a><a href="mailto:classicroykizzy@gmail.com" aria-label="Email CROP" title="Email"><SocialIcon kind="email"/></a></div></div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} CROP</span><span>{t("noRealMoney")}</span><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});}}>{t("backToTop")} ↑</a></div>
    </footer>
  </>;
}
