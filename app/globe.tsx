"use client";
import {useEffect,useRef} from "react";
import {geoOrthographic,geoPath,geoInterpolate,geoDistance} from "d3-geo";
import {feature} from "topojson-client";
const HUB:[number,number]=[39.28,-6.8];
const P:Record<string,[number,number]>={ng:[3.4,6.5],ke:[36.8,-1.3],ug:[32.6,.35],cd:[15.3,-4.3],za:[28,-26.2],sl:[-13.2,8.5],eg:[31.2,30],ma:[-6.8,34],dz:[3,36.7],tn:[10.2,36.8],ly:[13.2,32.9]};
const WORLD:[number,number][]=[[55.3,25.2],[-.1,51.5],[72.9,19],[121.5,31.2],[-74,40.7],[-46.6,-23.5],[103.8,1.35],[2.35,48.9]];
export default function Globe(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=ref.current!,x=c.getContext("2d")!;let raf=0,seen=false,land:any;
  const S=600;c.width=c.height=S;
  const flags=Object.fromEntries(["tz",...Object.keys(P)].map(k=>{const i=new Image();i.src=`/flags/${k}.svg`;return [k,i];}));
  import("world-atlas/countries-110m.json").then((w:any)=>{const d=w.default??w;land=feature(d,d.objects.countries);});
  const pr=geoOrthographic().translate([S/2,S/2]).clipAngle(90),path=geoPath(pr,x);
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches;let t=0,last=0;
  function draw(now:number){if(seen&&!still&&now-last<32){raf=requestAnimationFrame(draw);return;}if(seen&&!still)t+=Math.min(now-last,50)/1000;last=now;
   // 0-9s: Africa. 9-12s: zoom out. Then the world turns, then back.
   const u=t%30,k=Math.min(1,Math.max(0,u<24?(u-9)/3:(30-u)/6)),e=k*k*(3-2*k);
   const lon=18+(u>9?Math.sin((u-9)/21*Math.PI*2)*110:0);
   pr.scale(470-200*e).rotate([-lon,-2-12*e]);x.clearRect(0,0,S,S);
   x.beginPath();path({type:"Sphere"});x.strokeStyle="rgba(128,128,128,.35)";x.lineWidth=1;x.stroke();
   if(land){x.beginPath();path(land);x.fillStyle="rgba(140,130,120,.28)";x.fill();x.strokeStyle="rgba(120,108,98,.75)";x.lineWidth=.7;x.stroke();}
   const centre=pr.invert!([S/2,S/2])!;
   const ends=[...Object.values(P),...(e>.3?WORLD:[])];
   ends.forEach((b,i)=>{const g=geoInterpolate(HUB,b);x.beginPath();path({type:"LineString",coordinates:[HUB,b]});
    x.strokeStyle="rgba(138,100,70,.75)";x.lineWidth=2;x.setLineDash([8,8]);x.lineDashOffset=-t*28;x.stroke();x.setLineDash([]);
    const q=g((t/3+i*.13)%1);if(geoDistance(q,centre)<1.5){const [px,py]=pr(q)!;x.beginPath();x.arc(px,py,4,0,7);x.fillStyle="#b98a5e";x.fill();}});
   for(const [code,at] of [["tz",HUB],...Object.entries(P)] as [string,[number,number]][]){if(geoDistance(at,centre)>1.4)continue;const [px,py]=pr(at)!,w=28-10*e;if(flags[code].complete)x.drawImage(flags[code],px-w/2,py-w*.375,w,w*.75);}
   raf=requestAnimationFrame(draw);}
  const io=new IntersectionObserver(([v])=>{seen=v.isIntersecting;cancelAnimationFrame(raf);if(seen){last=performance.now();raf=requestAnimationFrame(draw);}});io.observe(c);
  return()=>{io.disconnect();cancelAnimationFrame(raf);};
 },[]);
 return <canvas ref={ref} className="globe" role="img" aria-label="Animation of money routes from Tanzania across Africa and the world"/>;
}
