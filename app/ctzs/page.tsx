"use client";
import Link from "next/link";
import { useSite } from "../site";

export default function Ctzs() {
  const { t } = useSite();
  const sections = [
    {id:"overview",number:"01",title:t("tokenOverview"),body:t("tokenOverviewBody")},
    {id:"flow",number:"02",title:t("howTitle"),body:t("howBody")},
    {id:"technical",number:"03",title:t("technicalTitle"),body:t("technicalBody")},
    {id:"safety",number:"04",title:t("safetyTitle"),body:t("safetyBody")},
    {id:"roadmap",number:"05",title:t("roadmapTitle"),body:t("roadmapBody")},
    {id:"faq",number:"06",title:t("faqTitle"),body:""},
  ];
  const flow = [[t("flow1"),t("flow1Body")],[t("flow2"),t("flow2Body")],[t("flow3"),t("flow3Body")],[t("flow4"),t("flow4Body")]];
  const roadmap = [[t("road1"),t("road1Body")],[t("road2"),t("road2Body")],[t("road3"),t("road3Body")]];
  const faqs = [[t("faq1"),t("faq1Body")],[t("faq2"),t("faq2Body")],[t("faq3"),t("faq3Body")],[t("faq4"),t("faq4Body")]];
  return <div className="page-shell ctzs-page">
    <section className="ctzs-hero"><div className="ctzs-hero-copy"><div className="eyebrow"><span className="live-dot"/>{t("ctzsEyebrow")}</div><div className="ctzs-title-row"><h1>{t("ctzsTitle")}</h1><span className="status-pill">{t("ctzsStatus")}</span></div><p className="hero-lede">{t("ctzsIntro")}</p><div className="hero-actions"><Link className="button button-primary" href="/wallet">{t("openWallet")} ↗</Link><Link className="button button-ghost" href="/convert">{t("tryConvert")}</Link></div></div><div className="ctzs-coin-stage"><div className="coin-ring"/><img src="/ctzs-coin.svg" alt="cTZS test token coin"/></div></section>
    <nav className="section-nav" aria-label="cTZS sections">{sections.map(s=><a key={s.id} href={"#"+s.id}><span>{s.number}</span>{s.title}</a>)}</nav>
    <section className="ctzs-block" id="overview"><div className="block-heading"><span>01</span><div><h2>{t("tokenOverview")}</h2><p>{t("tokenOverviewBody")}</p></div></div><div className="spec-grid"><div><span>{t("tokenNetwork")}</span><strong>{t("tokenNetworkValue")}</strong></div><div><span>{t("tokenStandard")}</span><strong>{t("tokenStandardValue")}</strong></div><div><span>{t("tokenDecimals")}</span><strong>{t("tokenDecimalsValue")}</strong></div><div><span>{t("tokenValue")}</span><strong>{t("tokenValueValue")}</strong></div></div></section>
    <section className="ctzs-block" id="flow"><div className="block-heading"><span>02</span><div><h2>{t("howTitle")}</h2><p>{t("howBody")}</p></div></div><div className="flow-grid">{flow.map(([title,body],i)=><article key={title}><span className="flow-number">0{i+1}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section>
    <section className="ctzs-block technical-block" id="technical"><div className="block-heading"><span>03</span><div><h2>{t("technicalTitle")}</h2><p>{t("technicalBody")}</p></div></div><div className="technical-list"><div><span>{t("techChain")}</span><strong>{t("techChainValue")}</strong></div><div><span>{t("techAsset")}</span><strong>{t("techAssetValue")}</strong></div><div><span>{t("techWallet")}</span><strong>{t("techWalletValue")}</strong></div><div><span>{t("techExplorer")}</span><a href="https://testnet.snowtrace.io/" target="_blank" rel="noopener noreferrer">Snowtrace ↗</a></div></div></section>
    <section className="ctzs-block safety-block" id="safety"><div className="block-heading"><span>04</span><div><h2>{t("safetyTitle")}</h2><p>{t("safetyBody")}</p></div></div><ul className="safety-list">{[t("safety1"),t("safety2"),t("safety3"),t("safety4")].map(item=><li key={item}><span>!</span>{item}</li>)}</ul></section>
    <section className="ctzs-block" id="roadmap"><div className="block-heading"><span>05</span><div><h2>{t("roadmapTitle")}</h2><p>{t("roadmapBody")}</p></div></div><div className="roadmap-list">{roadmap.map(([title,body],i)=><article key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{body}</p></div><b>{i===0?"IN PROGRESS":i===1?"PLANNED":"FUTURE"}</b></article>)}</div></section>
    <section className="ctzs-block faq-block" id="faq"><div className="block-heading"><span>06</span><div><h2>{t("faqTitle")}</h2></div></div><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>
    <section className="closing-cta"><div><div className="eyebrow">cTZS / TESTNET</div><h2>{t("ctaTitle")}</h2><p>{t("ctaBody")}</p></div><div className="hero-actions"><Link className="button button-primary" href="/wallet">{t("openWallet")} ↗</Link><Link className="button button-ghost" href="/convert">{t("tryConvert")}</Link></div></section>
  </div>;
}
