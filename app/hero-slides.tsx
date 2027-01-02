"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSite } from "./site";

const SLIDES = [
  { art: "coin", tone: "cocoa", href: "/ctzs", pills: ["cTZS", "Testnet"],
    en: ["Hold", "Meet the cTZS coin", "See the coin"], sw: ["Tunza", "Ijue sarafu ya cTZS", "Ona sarafu"] },
  { art: "world", tone: "slate", href: "/about", pills: ["Tanzania", "Planned"],
    en: ["Cross", "Borders are our next step", "Our plan"], sw: ["Vuka", "Mipaka ni hatua inayofuata", "Mpango wetu"] },
  { art: "scan", tone: "bronze", href: "/wallet/request", pills: ["QR", "Link"],
    en: ["Scan", "Request money with one code", "Request"], sw: ["Skani", "Omba pesa kwa msimbo mmoja", "Omba"] },
  { art: "swap", tone: "stone", href: "/wallet/convert", pills: ["USDC", "cTZS"],
    en: ["Swap", "Test USDC to cTZS", "Convert"], sw: ["Badili", "USDC ya majaribio kuwa cTZS", "Badilisha"] },
] as const;

function Coin({ x, y, r, className }: { x: number; y: number; r: number; className?: string }) {
  return <g className={className}><image href="/ctzs-coin.svg" x={x - r} y={y - r} width={r * 2} height={r * 2} /></g>;
}
function Mark({ x, y, s }: { x: number; y: number; s: number }) {
  return <image href="/crop-mark.svg" x={x} y={y} width={s} height={s} />;
}
function Art({ kind }: { kind: string }) {
  return <svg className="card-art" viewBox={kind === "scan" ? "0 -30 200 230" : "0 0 200 200"} aria-hidden="true">
    {kind === "coin" && <>
      <circle cx="100" cy="104" r="86" fill="#fff" opacity=".07" />
      <ellipse className="art-dash" cx="100" cy="104" rx="92" ry="34" fill="none" stroke="#fff" strokeOpacity=".45" strokeDasharray="4 8" />
      <ellipse className="art-shadow" cx="100" cy="180" rx="44" ry="7" opacity=".3" />
      <Coin x={100} y={100} r={58} className="art-float" />
      <g className="art-float late"><Mark x={14} y={138} s={34} /></g>
    </>}
    {kind === "world" && <>
      <g fill="none" stroke="#fff" strokeOpacity=".28"><circle cx="100" cy="104" r="80" /><ellipse cx="100" cy="104" rx="36" ry="80" /><path d="M20 104h160M32 66h136M32 142h136" /></g>
      <path className="art-dash" d="M52 140Q70 40 156 66M52 140Q120 120 162 146M52 140Q20 90 66 52" fill="none" stroke="#f1d9c0" strokeWidth="2.5" strokeDasharray="6 7" />
      {[[156, 66], [162, 146], [66, 52]].map(([cx, cy]) => <circle key={cx} className="art-ping" cx={cx} cy={cy} r="6" fill="#f1d9c0" />)}
      <circle cx="52" cy="140" r="17" fill="#fff" /><Mark x={40} y={128} s={24} />
      <image className="art-travel" href="/ctzs-coin.svg" width="28" height="28" />
    </>}
    {kind === "scan" && <>
      <rect x="46" y="14" width="108" height="176" rx="22" fill="#2c241e" /><rect x="53" y="22" width="94" height="160" rx="16" fill="#f2eee9" />
      <g fill="#3a2d22">{["64,48", "112,48", "64,96"].map(p => { const [x, y] = p.split(",").map(Number); return <g key={p}><rect x={x} y={y} width="24" height="24" rx="5" /><rect x={x + 6} y={y + 6} width="12" height="12" rx="2" fill="#f2eee9" /></g>; })}
        {[[94, 52], [100, 64], [94, 78], [66, 78], [82, 86], [112, 80], [126, 90], [118, 104], [100, 112], [130, 112], [94, 100]].map(([x, y]) => <rect key={x + "-" + y} x={x} y={y} width="8" height="8" rx="1.5" />)}</g>
      <rect className="art-scan" x="60" y="44" width="80" height="3" rx="1.5" fill="#b08763" />
      <Coin x={100} y={152} r={20} className="art-float" />
    </>}
    {kind === "swap" && <>
      <g className="art-orbit" fill="none" stroke="#6b4f3b" strokeWidth="5" strokeLinecap="round"><path d="M38 70a70 70 0 0 1 118-10" /><path d="M156 38v24h-24" /><path d="M162 138a70 70 0 0 1-118 10" /><path d="M44 170v-24h24" /></g>
      <g className="art-float"><image href="/usdc-coin.svg" x="36" y="74" width="62" height="62" /></g>
      <Coin x={132} y={105} r={34} className="art-float late" />
    </>}
  </svg>;
}

export default function HeroSlides() {
  const { language } = useSite();
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const startX = useRef<number | null>(null);
  const count = SLIDES.length;
  useEffect(() => {
    if (hold || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex(i => (i + 1) % count), 4500);
    return () => clearTimeout(t);
  }, [index, hold, count]);
  return <div className="cards" aria-roledescription="carousel" aria-label="What CROP is building"
    onPointerEnter={e => e.pointerType === "mouse" && setHold(true)} onPointerLeave={() => setHold(false)}>
    <div className="cards-window"
      onTouchStart={e => { startX.current = e.touches[0].clientX; setHold(true); }}
      onTouchEnd={e => {
        const d = e.changedTouches[0].clientX - (startX.current ?? 0); setHold(false);
        if (Math.abs(d) > 40) setIndex(i => (i + (d < 0 ? 1 : count - 1)) % count);
      }}>
      <div className="cards-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {SLIDES.map((s, i) => { const [word, line, cta] = s[language]; return <div key={s.art} className="cards-cell" inert={i !== index}>
          <article className={`card-slide ${s.tone}${i === index ? " on" : ""}`}>
            <div className="card-text">
              <img src="/crop-mark.svg" alt="CROP" width="26" height="26" />
              <h3>{word}<i>.</i></h3><p>{line}</p>
              <Link href={s.href}>{cta} →</Link>
            </div>
            <Art kind={s.art} />
            <div className="card-pills">{s.pills.map(p => <span key={p} className={p === "Planned" ? "planned" : undefined}>{p}</span>)}</div>
          </article>
        </div>; })}
      </div>
    </div>
    <div className="cards-dots">{SLIDES.map((s, i) => <button key={s.art} type="button" aria-label={"Card " + (i + 1)} aria-current={i === index} onClick={() => setIndex(i)} />)}</div>
  </div>;
}
