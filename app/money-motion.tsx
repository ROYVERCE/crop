export default function MoneyMotion(){
 const routes=["M70 190 Q190 30 330 120","M330 120 Q440 200 540 80","M70 190 Q300 300 540 80"];
 const cities=[[70,190,"Dar es Salaam"],[330,120,"Dubai"],[540,80,"London"]] as const;
 return <section className="money-motion" aria-label="Illustration of money moving between countries">
  <div className="coin3d" role="img" aria-label="cTZS coin, front and back"><img src="/ctzs-coin.svg" alt=""/><img src="/ctzs-coin-back.svg" alt=""/></div>
  <svg viewBox="0 0 600 300">{routes.map((d,i)=><g key={d}><path d={d} className="route"/><g><image href="/ctzs-coin.svg" x="-14" y="-14" width="28" height="28"/><animateMotion dur={`${3.5+i}s`} repeatCount="indefinite" path={d} calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1"/></g></g>)}
  {cities.map(([x,y,n])=><g key={n}><circle cx={x} cy={y} r="6"/><text x={x} y={y+24} textAnchor="middle">{n}</text></g>)}</svg>
  <p>Where CROP is heading. Cross-border transfers are not live yet.</p>
 </section>;
}
