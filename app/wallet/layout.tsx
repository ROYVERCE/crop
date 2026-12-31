"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {getSupabaseBrowserClient} from "../auth-client";
import "./wallet.css";

export default function WalletLayout({children}:{children:React.ReactNode}){
 const pathname=usePathname();const router=useRouter();const [ready,setReady]=useState(false);
 useEffect(()=>{const supabase=getSupabaseBrowserClient();let active=true;
  supabase.auth.getSession().then(({data})=>{if(!active)return;const session=data.session;if(!session||session.user.user_metadata?.accepted_legal_version!=="2026-12-30"){router.replace("/signin?next="+encodeURIComponent(pathname+window.location.search)+"&legal=required");return;}setReady(true);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(!session)router.replace("/signin?next="+encodeURIComponent(pathname+window.location.search));else if(active&&session.user.user_metadata?.accepted_legal_version==="2026-12-30")setReady(true);else if(active)router.replace("/signin?next="+encodeURIComponent(pathname+window.location.search)+"&legal=required");});
  return()=>{active=false;subscription.unsubscribe();};
 },[pathname,router]);
 if(!ready)return <div className="wallet-boot"><img src="/crop-mark.svg" width="48" height="48" alt="CROP"/><span>SECURE WALLET WORKSPACE</span><p>Checking your CROP account…</p></div>;
 const home=pathname==="/wallet";
 return <div className="wallet-standalone">{!home&&<header className="wallet-routebar"><Link href="/wallet" className="wallet-routebrand"><img src="/crop-mark.svg" width="34" height="34" alt=""/>CROP <small>WALLET</small></Link><nav aria-label="Wallet navigation"><Link href="/wallet">Overview</Link><Link href="/wallet/convert">Convert</Link><Link href="/wallet/profile">Identity</Link><Link href="/wallet/settings">Settings</Link></nav><Link href="/wallet" className="wallet-route-back">Workspace ↗</Link></header>}<div className="wallet-route-content">{children}</div>{!home&&<nav className="wallet-mobile-nav" aria-label="Mobile wallet navigation"><Link href="/wallet">Home</Link><Link href="/wallet/convert">Convert</Link><Link href="/wallet/profile">Identity</Link><Link href="/wallet/settings">Settings</Link></nav>}</div>;
}
