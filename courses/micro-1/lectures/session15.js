(()=>{"use strict";
const $=id=>document.getElementById(id);
const number=id=>Number($(id).value);
const write=(id,v)=>{$(id).textContent=String(v);};
const attr=(id,k,v)=>{$(id).setAttribute(k,String(v));};
const fmt=(v,d=2)=>(Math.abs(v)<0.5*10**(-d)?0:v).toFixed(d);
const svgNS="http://www.w3.org/2000/svg";
function el(tag,attrs={},text){const e=document.createElementNS(svgNS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(text!==undefined)e.textContent=String(text);return e;}
function replaceSVG(svg,nodes){svg.replaceChildren(...nodes);}
function watch(ids,callback){ids.forEach(id=>$(id).addEventListener("input",callback));callback();}
function pstate(t){
  const profits=[0,t-0.5,2*t-2],profit=Math.max(...profits);
  const outputs=profits.map((p,i)=>({p,i})).filter(x=>Math.abs(x.p-profit)<1e-9).map(x=>x.i);
  const area=Math.max(0,Math.min(t,1.5)-0.5)+2*Math.max(0,t-1.5);
  return {profit,outputs,area};
}
if($("producer-price")){
 const draw=()=>{
  const t=number("producer-price"),s=pstate(t),x1=44+112*t,x2=382+112*t,yp=218-66*s.profit;
  write("producer-price-value",fmt(t));write("producer-profit",fmt(s.profit));write("producer-output","{"+s.outputs.join(", ")+"}");write("producer-area",fmt(s.area));
  write("producer-explain",s.outputs.length>1?"折点：两个离散活动同为最优，不能假定两者之间的所有产出可行；供给积分不受这个单点的取值影响。":("产出 "+s.outputs[0]+" 的活动最优；供给积分等于利润变化。"));
  attr("producer-profit-guide","d","M"+x1+" 218V"+yp);
  attr("producer-profit-dot","cx",x1);attr("producer-profit-dot","cy",yp);
  attr("producer-supply-guide","d","M"+x2+" 218V"+(218-86*Math.max(...s.outputs)));
  const nodes=s.outputs.map(v=>el("circle",{cx:x2,cy:218-86*v,r:6,class:"pt"}));
  $("producer-supply-dots").replaceChildren(...nodes);
 };
 watch(["producer-price"],draw);
 document.querySelectorAll("[data-producer-price]").forEach(button=>button.addEventListener("click",()=>{$("producer-price").value=button.dataset.producerPrice;draw();}));
}
function wstate(p,q,a,y=10){
 const s=a*Math.log(p/q);
 const cv=-y*Math.expm1(-s),cs=y*s,ev=y*Math.expm1(s);
 return {cv,cs,ev,d:t=>a*y/t,ho:t=>a*y*t**(a-1)/p**a,hn:t=>a*y*t**(a-1)/q**a};
}
if($("welfare-old")){
 const draw=()=>{
  const p=number("welfare-old"),q=number("welfare-new"),a=number("welfare-share"),s=wstate(p,q,a);
  write("welfare-old-value",fmt(p));write("welfare-new-value",fmt(q));write("welfare-share-value",fmt(a));
  write("welfare-cv",fmt(s.cv,3));write("welfare-cs",fmt(s.cs,3));write("welfare-ev",fmt(s.ev,3));
  write("welfare-explain",Math.abs(p-q)<1e-9?"价格不变：CV = CS = EV = 0。":p>q?"价格下降：三者为正，CV ≤ CS ≤ EV；新效用 Hicksian 曲线在右侧。":"价格上涨：三者为负，CV ≤ CS ≤ EV；旧效用 Hicksian 曲线在右侧。");
  const svg=$("welfare-graph"),L=64,R=654,T=28,B=276;
  const low=Math.min(p,q),high=Math.max(p,q);
  const pLo=Math.max(0.3,low-0.22),pHi=high+0.25;
  const maxX=1.15*Math.max(s.d(pLo),s.ho(pLo),s.hn(pLo),1);
  const X=x=>L+(R-L)*x/maxX,Y=t=>B-(B-T)*(t-pLo)/(pHi-pLo);
  const ns=[];
  // The shaded band is between the two Hicksian curves over the integration interval.
  if(high-low>1e-10){
   const samples=Array.from({length:101},(_,i)=>low+(high-low)*i/100);
   const pts=samples.map(t=>[X(s.ho(t)),Y(t)]).concat([...samples].reverse().map(t=>[X(s.hn(t)),Y(t)]));
   ns.push(el("polygon",{points:pts.map(pt=>pt.join(",")).join(" "),fill:"var(--blue)","fill-opacity":".11",stroke:"none"}));
  }
  for(let i=0;i<=4;i++){
   const x=i*maxX/4,y=pLo+i*(pHi-pLo)/4;
   ns.push(el("path",{d:"M"+X(x)+" "+T+"V"+B,class:"grid"}),el("path",{d:"M"+L+" "+Y(y)+"H"+R,class:"grid"}));
   ns.push(el("text",{x:X(x),y:B+20,"text-anchor":"middle",class:"quiet"},fmt(x,1)));
   ns.push(el("text",{x:L-10,y:Y(y)+4,"text-anchor":"end",class:"quiet"},fmt(y,2)));
  }
  ns.push(el("path",{d:"M"+L+" "+T+"V"+B+"H"+R,class:"axis"}),el("text",{x:L-16,y:18},"p₁"),el("text",{x:R,y:319,"text-anchor":"end"},"数量 x₁"));
  function curve(f,color,dash){
   const points=Array.from({length:121},(_,i)=>{const t=pLo+(pHi-pLo)*i/120;return X(f(t))+","+Y(t);});
   return el("polyline",{points:points.join(" "),stroke:color,"stroke-width":2.6,fill:"none",...(dash?{"stroke-dasharray":dash}:{})});
  }
  ns.push(curve(s.ho,"var(--muted)","7 4"),curve(s.hn,"var(--orange)","4 3"),curve(s.d,"var(--blue)"));
  // The Marshallian and corresponding compensated curves meet at each endpoint.
  const endpoint=(t,label,color,dy)=>{const y=Y(t),x=X(s.d(t));ns.push(el("path",{d:"M"+L+" "+y+"H"+R,stroke:color,"stroke-width":1.3,"stroke-dasharray":"3 4",opacity:".65"}),el("circle",{cx:x,cy:y,r:5,fill:color,stroke:"var(--paper)","stroke-width":1.4}));const align=x>R-100?"end":"start",xx=x+(align==="end"?-9:9);ns.push(el("text",{x:xx,y:y+dy,"text-anchor":align,fill:color},label));};
  if(Math.abs(p-q)<1e-9){endpoint(p,"旧价 = 新价","var(--blue)",-9);}
  else{endpoint(p,"旧价 p","var(--muted)",-9);endpoint(q,"新价 q","var(--orange)",Math.abs(Y(p)-Y(q))<30?15:-9);}
  replaceSVG(svg,ns);
 };
 watch(["welfare-old","welfare-new","welfare-share"],draw);
 $("welfare-swap").addEventListener("click",()=>{const p=$("welfare-old").value;$("welfare-old").value=$("welfare-new").value;$("welfare-new").value=p;draw();});
 $("welfare-reset").addEventListener("click",()=>{$("welfare-old").value="2";$("welfare-new").value="1";$("welfare-share").value="0.4";draw();});
}
function astate(theta,a1,a2,Y=20){const y1=Y*theta,y2=Y*(1-theta),x11=y1*a1,x12=y1*(1-a1),x21=y2*a2,x22=y2*(1-a2);return{x11,x12,x21,x22,x1:x11+x21,x2:x12+x22,a:theta*a1+(1-theta)*a2};}
if($("agg-share")){
 const draw=()=>{
  const theta=number("agg-share"),a1=number("agg-a1"),a2=number("agg-a2"),s=astate(theta,a1,a2);
  write("agg-share-value",fmt(theta));write("agg-a1-value",fmt(a1));write("agg-a2-value",fmt(a2));
  write("agg-x1",fmt(s.x1));write("agg-x2",fmt(s.x2));write("agg-average",fmt(s.a));
  write("agg-svg-label","总需求 ("+fmt(s.x1)+", "+fmt(s.x2)+")");
  const scale=31;
  attr("agg-x1-h1","width",s.x11*scale);attr("agg-x1-h2","x",20+s.x11*scale);attr("agg-x1-h2","width",s.x21*scale);
  attr("agg-x2-h1","width",s.x12*scale);attr("agg-x2-h2","x",20+s.x12*scale);attr("agg-x2-h2","width",s.x22*scale);
  write("agg-explain",Math.abs(a1-a2)<1e-9?"偏好相同：改变收入分配只改变个体需求，总需求不变。":"偏好不同：总收入不变，改变分配会改变总需求。");
 };
 watch(["agg-share","agg-a1","agg-a2"],draw);
 $("agg-identical").addEventListener("click",()=>{$("agg-a2").value=$("agg-a1").value;draw();});
 $("agg-heterogeneous").addEventListener("click",()=>{$("agg-a1").value="0.3";$("agg-a2").value="0.7";draw();});
}
if($("convex-n")){
 const draw=()=>{
  const n=Number($("convex-n").value);
  write("convex-n-value",n);write("convex-count",n+1);write("convex-spacing",fmt(100/n,1)+"%");write("convex-error",fmt(50/n,1)+"%");
  $("convex-points").replaceChildren(...Array.from({length:n+1},(_,j)=>el("circle",{cx:80+540*j/n,cy:116-76*j/n,r:n>25?2.8:4})));
 };
 watch(["convex-n"],draw);
}
if($("smd-curve")){
 const g=t=>-(t-.75)*(t-1.5)*(t-2.5),t0=.25,t1=3;
 const pts=Array.from({length:201},(_,i)=>{const t=t0+(t1-t0)*i/200;return[t,g(t)];});
 const m=Math.max(...pts.map(p=>Math.abs(p[1]))),X=t=>55+(660-55)*(t-t0)/(t1-t0),Y=z=>119-96*z/m;
 attr("smd-curve","d",pts.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(2)+" "+Y(p[1]).toFixed(2)).join(" "));
 [.75,1.5,2.5].forEach((t,i)=>{attr("smd-root-"+(i+1),"cx",X(t));attr("smd-root-"+(i+1),"cy",Y(0));attr("smd-label-"+(i+1),"x",X(t));});
}
})();