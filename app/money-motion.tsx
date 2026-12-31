"use client";
import {useEffect,useState} from "react";
import map from "./africa.json";
import Coin from "./coin";
// Made-up sample rates per 1 TZS. Illustration only.
const TO=[["NG","Nigeria","NGN",.57],["SL","Sierra Leone","SLE",.0093],["CD","DR Congo","CDF",1.1],["KE","Kenya","KES",.05],["UG","Uganda","UGX",1.4],["ZA","South Africa","ZAR",.0069]] as const;
export default function MoneyMotion(){
 const [i,setI]=useState(0),[auto,setAuto]=useState(true);
 useEffect(()=>{if(!auto)return;const t=setInterval(()=>setI(n=>(n+1)%TO.length),3500);return()=>clearInterval(t);},[auto]);
 const [code,country,cur,rate]=TO[i];const P=map.pts as unknown as Record<string,number[]>;
 const arc=(k:string)=>{const [a,b]=P.TZ,[x,y]=P[k];return `M${a} ${b}Q${(a+x)/2} ${Math.min(b,y)-70} ${x} ${y}`;};
 return <section className="money-motion">
  <Coin/>
  <h2>From Tanzania across Africa</h2>
  <svg viewBox="0 0 500 540" role="img" aria-label={"Simulated transfer from Tanzania to "+country}>
   {map.land.map((d,n)=><path key={n} d={d} className="land"/>)}
   {TO.map(([k])=><path key={k} d={arc(k)} className={k===code?"route on":"route"}/>)}
   <g key={code}><image href="/ctzs-coin.svg" x="-14" y="-14" width="28" height="28"/><animateMotion dur="3s" fill="freeze" path={arc(code)}/></g>
   {Object.entries(P).map(([k,[x,y]])=><g key={k}><circle cx={x} cy={y} r={k===code||k==="TZ"?7:4} className="city"/><text x={x+9} y={y+4}>{k}</text></g>)}
  </svg>
  <div className="mm-picks">{TO.map((c,n)=><button key={c[0]} aria-pressed={n===i} onClick={()=>{setI(n);setAuto(false);}}>{c[1]}</button>)}</div>
  <p key={"r"+code} className="mm-receipt">Send <b>10,000 cTZS</b> → {country} receives <b>{(10000*rate).toLocaleString()} {cur}</b></p>
  <small>Simulation with sample rates. Cross-border payouts are not live.</small>
 </section>;
}
