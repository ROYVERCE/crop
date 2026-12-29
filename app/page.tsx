"use client";
import Link from "next/link";
import { useSite } from "./site";

export default function Home() {
  const { t } = useSite();
  const solutions = [[t("localTitle"),t("localBody"),"01"],[t("crossTitle"),t("crossBody"),"02"],[t("developerTitle"),t("developerBody"),"03"]];
  const steps = [[t("step1"),t("step1Body")],[t("step2"),t("step2Body")],[t("step3"),t("step3Body")]];
  return <div className="page-shell home-page">
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow"><span className="live-dot"/>{t("heroEyebrow")}</div>
        <h1>{t("heroTitle")}</h1>
        <p className="hero-lede">{t("heroBody")}</p>
        <div className="hero-actions"><Link className="button button-primary" href="/wallet">{t("launch")} <span>↗</span></Link><Link className="button button-ghost" href="/ctzs">{t("explore")}</Link></div>
        <div className="hero-proof"><span className="proof-mark">A</span><span>{t("buildStatus")}</span><span className="proof-separator">·</span><span>Avalanche Fuji</span></div>
      </div>
      <div className="hero-visual" aria-label="Abstract digital payment network illustration"><div className="visual-glow"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><div className="visual-core"><img src="/ctzs-coin.svg" alt="cTZS test token symbol"/></div><span className="node node-one">USDC</span><span className="node node-two">cTZS</span><span className="node node-three">AVAX</span><span className="visual-caption">AVALANCHE · FUJI TESTNET</span></div>
    </section>
    <div className="notice-strip"><span className="notice-icon">i</span><p>{t("disclaimer")}</p><Link href="/ctzs">Learn more ↗</Link></div>
    <section className="content-section"><div className="section-heading"><div><div className="eyebrow">01 / OUR DIRECTION</div><h2>{t("sectionSolutions")}</h2></div><p>{t("sectionSolutionsBody")}</p></div><div className="solution-grid">{solutions.map(([title,body,n])=><article className="solution-card" key={n}><div className="card-top"><span>{n}</span><span className="card-arrow">↗</span></div><h3>{title}</h3><p>{body}</p><div className="card-line"/></article>)}</div></section>
    <section className="content-section process-section"><div className="section-heading"><div><div className="eyebrow">02 / GET STARTED</div><h2>{t("sectionHow")}</h2></div></div><div className="steps-grid">{steps.map(([title,body],i)=><article className="step-card" key={title}><span className="step-number">0{i+1}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>
    <section className="closing-cta"><div><div className="eyebrow">03 / BUILD WITH US</div><h2>{t("ctaTitle")}</h2><p>{t("ctaBody")}</p></div><div className="hero-actions"><Link className="button button-primary" href="/wallet">{t("openWallet")} ↗</Link><Link className="button button-ghost" href="/convert">{t("tryConvert")}</Link></div></section>
  </div>;
}
