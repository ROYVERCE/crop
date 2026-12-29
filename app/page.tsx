"use client";

import Link from "next/link";
import { useSite } from "./site";

export default function Home() {
  const { language, t } = useSite();
  const sw = language === "sw";
  const solutions = sw ? [
    ["01", "Malipo ya kidijitali", "Tunachunguza namna ya kufanya malipo ya kidijitali yawe rahisi kwa watu na biashara.", "Katika majaribio"],
    ["02", "Miundombinu ya cTZS", "Tokeni ya majaribio inayotumika kuchunguza malipo ya thamani inayolengwa kuwakilisha TZS.", "Testnet pekee"],
    ["03", "Zana za watengenezaji", "Mwelekeo wa API na zana za kuunganisha programu na biashara.", "Inapangwa"],
  ] : [
    ["01", "Digital payments", "Exploring simpler digital payment experiences for people and businesses.", "In testing"],
    ["02", "cTZS infrastructure", "A test token prototype exploring a digital representation of TZS value.", "Testnet only"],
    ["03", "Developer tools", "A roadmap for APIs and tools that connect apps and merchants.", "Planned"],
  ];
  const steps = sw ? [
    ["Unganisha pochi", "Tumia pochi inayotumika kwenye Avalanche Fuji."],
    ["Pata tokeni za majaribio", "Tumia testnet faucet kupata AVAX na tokeni za majaribio."],
    ["Jaribu kutuma", "Tuma au pokea tokeni za majaribio bila kutumia fedha halisi."],
  ] : [
    ["Connect a wallet", "Use a compatible wallet on Avalanche Fuji."],
    ["Get test tokens", "Use testnet faucets to get AVAX and supported test tokens."],
    ["Try a transfer", "Send or receive test tokens without using real money."],
  ];

  return <div className="landing-page">
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow"><span className="live-dot"/> {sw ? "MIUNDOMBINU YA MALIPO · TANZANIA" : "PAYMENTS INFRASTRUCTURE · TANZANIA"}</div>
        <h1>{sw ? <>Mustakabali wa malipo, <em>unajengwa hapa.</em></> : <>The future of payments, <em>built from here.</em></>}</h1>
        <p className="hero-lede">{sw ? "Tunajenga na kujaribu miundombinu ya malipo inayotumia blockchain, tukianza Tanzania na Avalanche." : "We are exploring blockchain-powered payment infrastructure, starting in Tanzania and building on Avalanche."}</p>
        <div className="hero-actions"><Link className="button-primary" href="/wallet">{t("openWallet")} <span>↗</span></Link><Link className="button-quiet" href="/ctzs">{t("exploreCtzs")} <span>→</span></Link></div>
        <div className="hero-footnote"><span className="status-pill">FUJI TESTNET</span><span>{sw ? "Majaribio pekee · Hakuna fedha halisi" : "Experimental only · No real funds"}</span></div>
      </div>
      <div className="hero-art" aria-label="Abstract CROP cTZS token illustration">
        <div className="art-grid"/>
        <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
        <div className="art-glow"/>
        <div className="coin-stage"><img src="/ctzs-coin.svg" alt="cTZS test token" /></div>
        <div className="float-label label-top"><span>AVALANCHE</span><b>43113</b></div>
        <div className="float-label label-bottom"><span>ASSET</span><b>cTZS · TEST</b></div>
      </div>
    </section>

    <section className="trust-strip"><span>{sw ? "IMEJENGWA JUU YA" : "BUILT ON"}</span><strong><i className="avalanche-mark">▲</i> Avalanche C-Chain</strong><span className="strip-divider"/><span>{sw ? "HALI YA MRADI" : "PROJECT STATUS"}</span><strong className="test-status"><i/> {sw ? "Majaribio ya testnet" : "Testnet prototype"}</strong></section>

    <section className="content-section intro-section">
      <div className="section-heading"><div><span className="eyebrow">{sw ? "TUNACHOJENGA" : "WHAT WE ARE BUILDING"}</span><h2>{sw ? "Miundombinu ya fedha inayounganisha." : "Financial infrastructure that connects."}</h2></div><p>{sw ? "Lengo ni kufanya teknolojia ya blockchain iwe rahisi kutumia katika huduma za malipo za kila siku." : "Our goal is to make blockchain infrastructure useful in everyday payment experiences—not just another token to trade."}</p></div>
      <div className="solution-grid">{solutions.map(([n, title, body, state]) => <article className="solution-card" key={n}><div className="card-top"><span>{n}</span><span className="card-state">{state}</span></div><h3>{title}</h3><p>{body}</p><Link href="/ctzs">{sw ? "Jifunze zaidi" : "Explore the project"} <span>↗</span></Link></article>)}</div>
    </section>

    <section className="feature-band">
      <div className="feature-copy"><span className="eyebrow">{sw ? "TOKENI YA MAJARIBIO" : "THE TEST TOKEN"}</span><h2>cTZS<span>.</span></h2><p>{sw ? "cTZS ni tokeni ya majaribio kwenye Avalanche Fuji. Inasaidia kujaribu uhamishaji na ubadilishaji wa tokeni. Kwa sasa haina thamani ya fedha, haijaungwa mkono na akiba ya TZS na haiwezi kukombolewa kwa shilingi." : "cTZS is an experimental token on Avalanche Fuji. It helps us test token transfers and conversion flows. It currently has no monetary value, is not backed by TZS reserves and cannot be redeemed for shillings."}</p><Link className="button-outline" href="/ctzs">{sw ? "Soma kuhusu cTZS" : "Discover cTZS"} <span>↗</span></Link></div>
      <div className="token-panel"><div className="token-panel-top"><span>CROP / ASSET PREVIEW</span><span className="status-pill">TESTNET</span></div><img src="/ctzs-coin.svg" alt="cTZS coin illustration"/><div className="token-panel-bottom"><div><small>TOKEN</small><b>cTZS</b></div><div><small>NETWORK</small><b>Avalanche Fuji</b></div><div><small>DECIMALS</small><b>6</b></div></div></div>
    </section>

    <section className="content-section how-section"><div className="section-heading"><div><span className="eyebrow">{sw ? "ANZA KUJARIBU" : "GET STARTED"}</span><h2>{sw ? "Hatua tatu rahisi." : "Three simple steps."}</h2></div><p>{sw ? "Jaribu programu ya testnet bila kuweka fedha halisi." : "Explore the prototype safely without depositing real funds."}</p></div><div className="steps-grid">{steps.map(([title, body], i) => <article className="step-card" key={title}><span className="step-number">0{i + 1}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section>

    <section className="cta-section"><div><span className="eyebrow">{sw ? "JARIBIO LINAENDELEA" : "THE EXPERIMENT IS LIVE"}</span><h2>{sw ? "Chunguza kinachowezekana." : "Explore what is possible."}</h2><p>{sw ? "Fungua pochi ya majaribio na ujaribu huduma zilizopo." : "Open the test wallet and explore the features currently available."}</p></div><Link className="button-primary" href="/wallet">{t("openWallet")} <span>↗</span></Link></section>
    <div className="disclaimer-line"><span>ⓘ</span>{t("noRealMoney")}</div>
  </div>;
}
