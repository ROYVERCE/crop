"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount, useChainId } from "wagmi";
import { useAppKit, useDisconnect } from "@reown/appkit/react";
import { logout } from "../logout";
import { useSite } from "../../site";
import Icon, { type IconName } from "../../icons";

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="st-row"><span>{label}</span><div className="st-seg" role="group" aria-label={label}>
    {options.map(([v, text]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}</div></div>;
}
function Row({ href, icon, title, note }: { href: string; icon: IconName; title: string; note?: string }) {
  return <a className="st-row st-link" href={href}><i><Icon name={icon} size={18} /></i><span>{title}{note && <small>{note}</small>}</span><b aria-hidden="true">›</b></a>;
}

export default function WalletSettings() {
  const { language, setLanguage, themePref, setThemePref } = useSite();
  const { address } = useAccount(); const chainId = useChainId();
  const { open } = useAppKit(); const { disconnect } = useDisconnect();
  const [currency, setCurrency] = useState<"TZS" | "USD">("TZS");
  useEffect(() => { const v = localStorage.getItem("crop-display-currency"); if (v === "USD" || v === "TZS") setCurrency(v); }, []);
  return <div className="st">
    <h1>Settings</h1>
    <h2>Account</h2>
    <section><Link className="st-row st-link" href="/wallet/profile"><i><Icon name="profile" size={18} /></i><span>Profile and username</span><b aria-hidden="true">›</b></Link></section>
    <h2>Preferences</h2>
    <section>
      <Seg label="Currency" value={currency} options={[["TZS", "TZS"], ["USD", "USD"]]} onChange={v => { setCurrency(v); localStorage.setItem("crop-display-currency", v); }} />
      <Seg label="Theme" value={themePref} options={[["light", "Light"], ["dark", "Dark"], ["system", "Auto"]]} onChange={setThemePref} />
      <Seg label="Language" value={language} options={[["en", "English"], ["sw", "Kiswahili"]]} onChange={setLanguage} />
    </section>
    <h2>Wallet</h2>
    <section>
      <div className="st-row"><span>{address ? address.slice(0, 8) + "…" + address.slice(-6) : "No wallet connected"}<small>{!address ? "Connect to see your balance" : chainId === 43113 ? "Avalanche Fuji" : "Wrong network"}</small></span>
        <button type="button" className="st-btn" onClick={() => open({ view: address ? "Account" : "Connect" })}>{address ? "Manage" : "Connect"}</button></div>
      {address && <button type="button" className="st-row st-link" onClick={() => disconnect()}><span>Disconnect wallet</span></button>}
    </section>
    <h2>Customer care</h2>
    <section>
      <Row href="tel:+255614303771" icon="phone" title="Call support" note="+255 614 303 771" />
      <Row href="mailto:classicroykizzy@gmail.com?subject=CROP%20support" icon="mail" title="Email support" />
    </section>
    <p className="st-note">CROP never asks for your seed phrase or private key. This is a Fuji test app: never send real funds.</p>
    <p className="st-note"><Link href="/privacy">Privacy policy</Link> · <Link href="/terms">Terms of service</Link></p>
    <button type="button" className="st-out" onClick={() => logout(disconnect)}>Sign out</button>
  </div>;
}
