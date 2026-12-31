"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {useAccount} from "wagmi";
import {getSupabaseBrowserClient} from "../../auth-client";
import "../wallet.css";
export default function RequestPayment(){
 const {address}=useAccount();const [p,setP]=useState<{handle?:string;wallet_address?:string}|null>(null);
 const [amount,setAmount]=useState("");const [link,setLink]=useState("");const [qr,setQr]=useState("");const [copied,setCopied]=useState(false);
 useEffect(()=>{(async()=>{try{const t=(await getSupabaseBrowserClient().auth.getSession()).data.session?.access_token;if(!t)return;const r=await fetch("/api/profile",{headers:{Authorization:"Bearer "+t}});if(r.ok)setP((await r.json()).profile);}catch{}})();},[]);
 const to=(p?.handle&&p.wallet_address)||address||p?.wallet_address;const valid=!!to&&/^\d+(\.\d{1,6})?$/.test(amount)&&Number(amount)>0;
 const name=p?.handle?p.handle+"@"+(process.env.NEXT_PUBLIC_PAYMENT_HANDLE_DOMAIN||"crop-ctzs.vercel.app"):to;
 const wallet=to;const [done,setDone]=useState("");
 const rows=[["Name + address",p?.handle&&p.wallet_address?name+" · "+wallet:undefined],["Address only",wallet]].filter(x=>x[1]) as string[][];
 const ids=<div className="req-ids">{rows.map(([k,v])=><div key={k}><span><small>{k}</small>{v}</span><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(v);setDone(k);}catch{}}}>{done===k?"Copied":"Copy"}</button></div>)}</div>;
 async function create(){const l=`${location.origin}/wallet?${new URLSearchParams({to:to!,amount,...(p?.handle&&p.wallet_address?{name:p.handle}:{})})}`;setLink(l);setQr(await QRCode.toDataURL(l,{width:440,margin:1}));}
 async function share(){try{if(navigator.share)await navigator.share({title:"Pay me on CROP",url:link});else{await navigator.clipboard.writeText(link);setCopied(true);}}catch{}}
 return <main className="req"><Link href="/wallet">← Wallet</Link>
  <section>{!link?<>
   <h1>Request money</h1>
   <label className="req-amount"><input autoFocus inputMode="decimal" placeholder="0" aria-label="Amount in cTZS" value={amount} onChange={e=>setAmount(e.target.value.replace(/[^\d.]/g,""))}/><span>cTZS</span></label>
   <div className="req-chips">{[1000,5000,10000,50000].map(n=><button key={n} onClick={()=>setAmount(String(n))}>{n.toLocaleString()}</button>)}</div>
   {rows.length?ids:<p>Connect your wallet or <Link href="/wallet/profile">create your CROP name</Link>.</p>}
   <button className="req-go" disabled={!valid} onClick={create}>Create request</button>
  </>:<>
   <h1>{Number(amount).toLocaleString()} cTZS</h1>{ids}<img src={qr} alt="Payment request QR code" width="220" height="220"/>
   <button className="req-go" onClick={share}>{copied?"Link copied":"Share link"}</button>
   <button onClick={()=>{setLink("");setCopied(false);}}>New request</button>
  </>}</section>
 </main>;
}
