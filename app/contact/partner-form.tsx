"use client";
import { useState } from "react";

const partnerTypes = [
  "Payment provider / mobile money",
  "Bank / financial institution",
  "Merchant / business",
  "Liquidity / stablecoin infrastructure",
  "Technology / developer",
  "Investor / ecosystem",
  "Other",
];

export default function PartnerForm() {
  const [form,setForm]=useState({name:"",email:"",organization:"",role:"",type:"",website:"",idea:"",consent:false,websiteTrap:""});
  const [status,setStatus]=useState(""); const [busy,setBusy]=useState(false);
  function change(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>){setForm(v=>({...v,[e.target.name]:e.target.value}));}
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setStatus("");
    try{
      const response=await fetch("/api/partnerships",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Your enquiry could not be submitted.");
      setStatus("Thank you. Your partnership enquiry has been received. The CROP team can now review your proposal.");
      setForm({name:"",email:"",organization:"",role:"",type:"",website:"",idea:"",consent:false,websiteTrap:""});
    }catch(error){setStatus(error instanceof Error?error.message:"Something went wrong. Please try again.");}
    finally{setBusy(false);}
  }
  return <form className="partner-form" onSubmit={submit}>
    <div className="partner-form-heading"><span className="eyebrow">PARTNERSHIP INTAKE</span><h2>Tell us what you want to build together.</h2><p>Share a little about your organisation, the opportunity and the problem you believe CROP could help solve. This is an expression of interest, not a commitment or approval.</p></div>
    <div className="partner-form-grid">
      <label>Full name<input name="name" value={form.name} onChange={change} autoComplete="name" required maxLength={100} placeholder="Your full name"/></label>
      <label>Work email<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required maxLength={254} placeholder="you@company.com"/></label>
      <label>Organisation<input name="organization" value={form.organization} onChange={change} maxLength={140} placeholder="Company or project name"/></label>
      <label>Your role<input name="role" value={form.role} onChange={change} maxLength={100} placeholder="Founder, product lead, developer..."/></label>
      <label>Partnership area<select name="type" value={form.type} onChange={change} required><option value="">Choose an area</option>{partnerTypes.map(type=><option key={type} value={type}>{type}</option>)}</select></label>
      <label>Website or profile <span className="optional-label">Optional</span><input name="website" type="url" value={form.website} onChange={change} maxLength={300} placeholder="https://"/></label>
      <label className="partner-full">Your idea or proposal<textarea name="idea" value={form.idea} onChange={change} required minLength={20} maxLength={4000} rows={6} placeholder="What are you proposing? What problem would it solve? What would you need from CROP, and what could you contribute?"/></label>
      <label className="partner-consent"><input type="checkbox" name="consent" checked={form.consent} onChange={e=>setForm(v=>({...v,consent:e.target.checked}))} required/><span>I agree that CROP may use these details to review and respond to this partnership enquiry. I will not submit passwords, private keys, seed phrases or confidential customer data.</span></label><label className="partner-honeypot" aria-hidden="true">Leave this field empty<input name="websiteTrap" value={form.websiteTrap} onChange={change} tabIndex={-1} autoComplete="off"/></label>
    </div>
    <div className="partner-submit-row"><button className="button button-primary" disabled={busy}>{busy?"Submitting…":"Submit partnership enquiry"} ↗</button><p role="status" aria-live="polite">{status||"Please do not include passwords, private keys, seed phrases or confidential customer data."}</p></div>
  </form>;
}