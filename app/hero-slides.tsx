"use client";
import Icon, { type IconName } from "./icons";
import { useSite } from "./site";

const CARDS: { icon: IconName; tone: string; en: [string, string]; sw: [string, string] }[] = [
  { icon: "send", tone: "cocoa", en: ["Send", "Move test cTZS to a wallet or a CROP username."], sw: ["Tuma", "Tuma cTZS ya majaribio kwa pochi au jina la CROP."] },
  { icon: "receive", tone: "stone", en: ["Receive", "Show your QR code and get paid in seconds."], sw: ["Pokea", "Onyesha QR yako na upokee kwa sekunde."] },
  { icon: "convert", tone: "bronze", en: ["Convert", "Swap test USDC and cTZS on Avalanche Fuji."], sw: ["Badilisha", "Badilisha USDC na cTZS za majaribio kwenye Fuji."] },
  { icon: "request", tone: "slate", en: ["Request", "Share one link with the amount already filled in."], sw: ["Omba", "Shiriki kiungo kimoja chenye kiasi tayari."] },
];

export default function HeroSlides() {
  const { language } = useSite();
  // The list is doubled so the loop has no visible seam.
  return <div className="slides" aria-label="What you can do with CROP"><div className="slides-track">
    {[...CARDS, ...CARDS].map((c, i) => <article key={i} className={"slide " + c.tone} aria-hidden={i >= CARDS.length}>
      <span className="slide-icon"><Icon name={c.icon} size={40} /></span>
      <h3>{c[language][0]}</h3><p>{c[language][1]}</p>
    </article>)}
  </div></div>;
}
