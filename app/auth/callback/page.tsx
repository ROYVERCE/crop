"use client";
import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../auth-client";
export default function AuthCallback(){const router=useRouter();const [error,setError]=useState("");useEffect(()=>{getSupabaseBrowserClient().auth.exchangeCodeForSession(location.href).then(({error})=>{if(error)setError(error.message);else router.replace("/wallet");});},[router]);return <div className="wl"><div className="wl-card"><h1>Completing sign in…</h1>{error&&<p className="wl-note">{error}</p>}</div></div>}