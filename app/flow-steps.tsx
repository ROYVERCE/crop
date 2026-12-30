const SHAPES=["M20 30L100 30L100 90L20 90L20 60L60 60","M60 20L90 45L75 90L45 90L30 45L60 20","M20 60L70 60L60 30L105 60L60 90L70 60","M60 15L100 40L100 80L60 105L20 80L20 40"];
export default function FlowSteps({frames}:{frames:readonly (readonly string[])[]}){
 const loop=[...SHAPES,SHAPES[0]].join(";");
 return <div className="flow">
  <svg viewBox="0 0 120 120" className="flow-morph" aria-hidden="true"><path d={SHAPES[0]}><animate attributeName="d" dur="8s" repeatCount="indefinite" values={loop}/></path></svg>
  <ol>{frames.map((f,i)=><li key={f[0]} style={{animationDelay:i*2+"s"}}>
   <span>{i+1}</span><b>{f[0]}</b><p>{f[1]}</p>
   {i<frames.length-1&&<svg viewBox="0 0 20 40" aria-hidden="true"><path d="M10 0Q0 20 10 40"><animate attributeName="d" dur="2s" repeatCount="indefinite" values="M10 0Q0 20 10 40;M10 0Q20 20 10 40;M10 0Q0 20 10 40"/></path></svg>}
  </li>)}</ol>
 </div>;
}
