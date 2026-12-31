"use client";
import {useState} from "react";
export default function Partners(){
 const [state,setState]=useState<"idle"|"sending"|"done">("idle");const [error,setError]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setState("sending");setError("");
  const f=Object.fromEntries(new FormData(e.currentTarget));
  try{const r=await fetch("/api/partnerships",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...f,consent:f.consent==="on"})});
   if(!r.ok)throw new Error((await r.json()).error);setState("done");}catch(x){setError((x as Error).message||"Please try again.");setState("idle");}}
 return <main className="partners">
  <h1>Partner with CROP</h1><p>Help us build payments that start in Tanzania and reach further.</p>
  <div className="needs">{[["Mobile money & banks","Collection, payout and settlement partners."],["Liquidity & reserves","Qualified issuers, custodians and FX providers."],["Builders & merchants","Teams ready to integrate and test payments."],["Compliance & security","Legal advisers and smart contract auditors."]].map((n,i)=><article key={n[0]} style={{animationDelay:i*.12+"s"}}><b>{n[0]}</b><p>{n[1]}</p></article>)}</div>
  {state==="done"?<p className="needs" role="status"><b>Thank you. We have received your proposal.</b></p>:<form onSubmit={submit}>
   <label>Full name<input name="name" required minLength={2}/></label><label>Email<input name="email" type="email" required/></label>
   <label>Organisation<input name="organization"/></label><label>Your role<input name="role"/></label>
   <label>Partnership type<select name="type">{["Mobile money or bank","Liquidity or reserves","Developer or merchant","Compliance or security","Investor","Other"].map(o=><option key={o}>{o}</option>)}</select></label>
   <label>Website<input name="website"/></label>
   <label className="wide">What would you like to build with us?<textarea name="idea" rows={5} required minLength={20}/></label>
   <input name="websiteTrap" tabIndex={-1} autoComplete="off" hidden/>
   <label className="wide check"><input type="checkbox" name="consent" required/> CROP may use these details to reply to me.</label>
   {error&&<p className="wide" role="alert">{error}</p>}
   <button className="wide" disabled={state==="sending"}>{state==="sending"?"Sending…":"Send proposal"}</button>
  </form>}
 </main>;
}
