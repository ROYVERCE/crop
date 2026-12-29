"use client";
import PartnerForm from "./partner-form";
import {useSite} from "../site";
export default function Contact(){
 const {language}=useSite();const sw=language==="sw";
 return <div className="info-page contact-page">
  <section className="contact-hero"><span className="eyebrow">CROP / PARTNER WITH US</span><h1>{sw?"Tujenge miundombinu ya malipo pamoja.":"Let's build better payment infrastructure together."}</h1><p>{sw?"Tunakaribisha benki, watoa huduma za malipo, wafanyabiashara, watengenezaji wa teknolojia na washirika wa ukwasi.":"CROP welcomes conversations with banks, payment providers, merchants, developers, liquidity partners and ecosystem organisations. Tell us what you are exploring and where collaboration could make sense."}</p></section>
  <PartnerForm/>
  <section className="contact-direct"><div><h2>Prefer a direct conversation?</h2><p>For general enquiries, you can also reach the team by email. Partnership proposals are best submitted through the form above so the team can review them consistently.</p></div><a className="button button-ghost" href="mailto:classicroykizzy@gmail.com?subject=CROP%20general%20enquiry">Email the team ↗</a></section>
 </div>;
}