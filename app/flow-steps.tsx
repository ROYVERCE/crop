const ICONS=[
 "M8 16h32v24H8zM8 16l24-8v8M30 28h10",
 "M24 22a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM10 40c2-18 26-18 28 0",
 "M6 24l36-16-12 34-7-13zM23 29l19-21",
 "M10 18h28l-8-8M38 30H10l8 8"];
export default function FlowSteps({frames}:{frames:readonly (readonly string[])[]}){
 return <ol className="flow">{frames.map((f,i)=><li key={f[0]} style={{"--d":i*2+"s"} as React.CSSProperties}>
  <div className="flow-icon"><svg viewBox="0 0 48 48" aria-hidden="true"><path d={ICONS[i]} pathLength="1"/></svg></div>
  <div><small>Step {i+1}</small><b>{f[0]}</b><p>{f[1]}</p></div>
 </li>)}</ol>;
}
