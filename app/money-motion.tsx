"use client";
import {useState} from "react";
import dynamic from "next/dynamic";
const Globe=dynamic(()=>import("./globe"),{ssr:false,loading:()=><div className="globe"/>});
// Example rates per 1 TZS, for illustration.
const TO=[["ng","Nigeria","NGN",.57],["ke","Kenya","KES",.05],["ug","Uganda","UGX",1.4],["za","South Africa","ZAR",.0069],["cd","DR Congo","CDF",1.1],["sl","Sierra Leone","SLE",.0093],["eg","Egypt","EGP",.019],["ma","Morocco","MAD",.0038],["dz","Algeria","DZD",.052],["tn","Tunisia","TND",.0012],["ly","Libya","LYD",.0021]] as const;
export default function MoneyMotion(){
 const [i,setI]=useState(0);const [code,name,cur,rate]=TO[i];
 return <section className="money-motion">
  <h2>From Tanzania to Africa and the world</h2>
  <Globe/>
  <div className="mm-picks">{TO.map((c,n)=><button key={c[0]} aria-pressed={n===i} onClick={()=>setI(n)}><img src={`/flags/${c[0]}.svg`} alt="" width="20" height="15"/> {c[1]}</button>)}</div>
  <p key={code} className="mm-receipt"><img src="/flags/tz.svg" alt="" width="20" height="15"/> <b>10,000 cTZS</b> → <img src={`/flags/${code}.svg`} alt="" width="20" height="15"/> {name} receives <b>{(10000*rate).toLocaleString()} {cur}</b></p>
  <small>Illustrative preview with example rates.</small>
 </section>;
}
