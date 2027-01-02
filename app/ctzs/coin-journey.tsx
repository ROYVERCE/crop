"use client";
import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "../icons";

const SPOTS: [IconName, string, string][] = [["friend", "Friends", ""], ["shop", "Shops", ""], ["phone", "Mobile money", "planned"], ["bank", "Banks", "planned"]];

export default function CoinJourney() {
  const box = useRef<HTMLDivElement>(null);
  // Runs from the first paint (server rendered); paused only while scrolled out of view.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(box.current!); return () => io.disconnect();
  }, []);
  return <figure className="journey-wrap">
    <div ref={box} className={paused ? "journey paused" : "journey"} role="img" aria-label="A cTZS coin spins, lands on a phone, then travels to friends, shops, and in future mobile money and banks">
      <div className="jr-phone"><span /><b>cTZS</b><small>CROP wallet</small></div>
      {SPOTS.map(([icon, name, tag], i) => <div key={name} className={"jr-spot s" + i}><Icon name={icon} size={24} /><b>{name}</b>{tag && <small>{tag}</small>}</div>)}
      {SPOTS.map((s, i) => <img key={s[1]} className={"jr-mini m" + i} src="/ctzs-coin.svg" alt="" />)}
      <div className="jr-coin"><div className="jr-spin">
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ transform: `translateZ(${i - 4}px)` }} />)}
        <img src="/ctzs-coin.svg" alt="" /><img src="/ctzs-coin-back.svg" alt="" />
      </div></div>
    </div>
    <figcaption>Illustration. Mobile money and bank routes are planned and not connected yet.</figcaption>
  </figure>;
}
