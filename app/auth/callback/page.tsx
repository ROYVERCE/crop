"use client";
import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../auth-client";
export default function AuthCallback(){
 const router=useRouter();const [error,setError]=useState("");
 useEffect(()=>{
  const code=new URLSearchParams(location.search).get("code");
  if(!code){setError("The sign-in callback did not include an authorization code.");return;}
  getSupabaseBrowserClient().auth.exchangeCodeForSession(code).then(async ({error})=>{
   if(error)setError(error.message);else {const client=getSupabaseBrowserClient();const {error:legalError}=await client.auth.updateUser({data:{accepted_legal_version:"2026-12-30",accepted_legal_at:new Date().toISOString()}});if(legalError)setError(legalError.message);else {const next=new URLSearchParams(location.search).get("next");router.replace(next?.startsWith("/wallet")&&!next.startsWith("//")?next:"/wallet");}}
  }).catch((e)=>setError(e instanceof Error?e.message:"Could not complete sign in."));
 },[router]);
 return <div className="wl"><div className="wl-card"><h1>Completing sign in…</h1>{error&&<p className="wl-note" role="alert">{error}</p>}</div></div>;
}