"use client";
import {useState} from "react";
import {useSite} from "./site";
export default function WaitlistForm(){
 const {language}=useSite();const sw=language==="sw";
 const [email,setEmail]=useState("");const [status,setStatus]=useState("");const [busy,setBusy]=useState(false);const [joined,setJoined]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(busy||joined)return;setBusy(true);setStatus("");try{const r=await fetch("/api/waitlist",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not join waitlist");setJoined(true);setEmail("");}catch(err){setStatus((err as Error).message);}finally{setBusy(false);}}
 if(joined)return <div className="waitlist-success" role="status" aria-live="polite"><span className="waitlist-success-mark" aria-hidden="true">✓</span><div><b>{sw?"Hongera! Umejiunga.":"Congratulations — you’re on the list."}</b><p>{sw?"Tutakutumia taarifa muhimu za CROP.":"Thanks for joining CROP early access. We’ll email you when there’s something worth sharing."}</p><small>{sw?"Usajili umekamilika":"WAITLIST REGISTRATION COMPLETE"}</small></div></div>;
 return <form className="waitlist-form" onSubmit={submit}><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} placeholder={sw?"Barua pepe yako":"Your email address"} aria-label="Email address"/><button className="button button-primary" disabled={busy}>{busy?(sw?"Inatuma…":"Joining…"):(sw?"Jiunge":"Join waitlist")} ↗</button><small role="status" aria-live="polite">{status|| (sw?"Tutatumia barua pepe hii kwa taarifa za CROP.":"We’ll use this email for CROP launch updates.")}</small></form>;
}
