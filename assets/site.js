(()=>{"use strict";
const script=document.currentScript,base=new URL("../",script.src),to=p=>new URL(p,base).href,root=document.documentElement,body=document.body,meta=body.dataset,catalog=window.MICRO_CATALOG||{courses:[]};
const page=meta.page||"home",currentCourse=catalog.courses.find(c=>c.id===meta.course),currentGroups=currentCourse?.groups.flatMap(g=>[g,...(g.groups||[])])||[],currentGroup=currentGroups.find(g=>g.id===meta.group),currentParent=currentCourse?.groups.find(g=>g.groups?.includes(currentGroup)),currentQuestion=currentGroup?.questions?.find(q=>q.id===meta.question);
const $=id=>document.getElementById(id);
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function link(title,path,cls,active){const a=node("a",cls,title);a.href=to(path);if(active){a.classList.add("active");a.setAttribute("aria-current","page")}return a}
function label(s){return node("div","label",s)}
const side=$("sidebar"),nav=$("navigation"),theme=$("theme");
try{root.dataset.theme=localStorage.getItem("micro-theme")||"light"}catch(e){}
function syncTheme(){theme.textContent=root.dataset.theme==="dark"?"浅色模式":"深色模式"}syncTheme();
theme.onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("micro-theme",root.dataset.theme)}catch(e){}syncTheme()};
$("navtoggle").onclick=()=>side.classList.toggle("open");
const navLinks=[];function add(a){nav.append(a);if(a.tagName==="A")navLinks.push(a)}
add(link("知识库首页","index.html","navcourse",page==="home"));
add(link("术语速查","glossary.html","navcourse",page==="glossary"));
catalog.courses.forEach(c=>{
add(label(c.title));add(link(c.subtitle,c.path,"navcourse",page==="course"&&c===currentCourse));
if(c===currentCourse||page==="home"&&c.id==="micro-1"){c.groups.forEach(g=>{
function renderGroup(group,depth){
const cls=depth?"navsubgroup":"navgroup";
if(group.path)add(link(group.title,group.path,cls,page==="group"&&group===currentGroup));else add(node("div","pending "+cls,group.title+" · "+(group.status||"待整理")));
if(group.groups&&(group===currentGroup||group===currentParent))group.groups.forEach(child=>renderGroup(child,depth+1));
if(group===currentGroup){(group.questions||[]).forEach(q=>{
const qcls="navquestion"+(depth?" navnestedquestion":"");
if(q.path)add(link(q.title,q.path,qcls,q===currentQuestion));else add(node("div","pending "+qcls,q.title+" · "+(q.status||"待整理")));
if(q===currentQuestion){document.querySelectorAll("article section[id], article div#geometry").forEach(sec=>{const h=sec.querySelector("h2,h3");if(h){const a=node("a","navsection"+(depth?" navnestedsection":""),h.textContent);a.href="#"+sec.id;add(a)}})}
})}
}
renderGroup(g,0);
})}
});
if(currentQuestion)add(node("div","navnote","课程导航与当前题目小节均可直接跳转。"));
navLinks.forEach(a=>a.addEventListener("click",()=>side.classList.remove("open")));
const search=$("search"),results=$("searchresults");
search.addEventListener("input",()=>{const s=search.value.toLowerCase().trim();let n=0;navLinks.forEach(a=>{const samePage=a.getAttribute("href")?.startsWith("#"),sec=samePage?$(a.hash.slice(1)):null;const ok=!s||a.textContent.toLowerCase().includes(s)||(sec&&sec.textContent.toLowerCase().includes(s));a.hidden=!ok;if(ok)n++});results.textContent=s?"匹配 "+n+" 个导航条目":""});
function card(item,sub){const el=node("div","catalog-card");const h=node("h3");if(item.path)h.append(link(item.title,item.path));else h.textContent=item.title;if(item.status)h.append(node("span","status",item.status));el.append(h);const desc=item.description||sub;if(desc)el.append(node("p","",desc));return el}
document.querySelectorAll("[data-catalog]").forEach(el=>{const kind=el.dataset.catalog;if(kind==="courses")catalog.courses.forEach(c=>el.append(card(c,c.subtitle)));if(kind==="groups")currentCourse?.groups.forEach(g=>el.append(card(g)));if(kind==="subgroups")currentGroup?.groups?.forEach(g=>el.append(card(g)));if(kind==="questions")currentGroup?.questions?.forEach(q=>el.append(card(q)));if(!el.children.length)el.append(node("p","muted","尚未整理内容。"));});
const p=$("prob");if(p){function calc(){const t=+p.value/100,y=10*t,c1=4000*t,c2=y<=1?1000*y:y<=9?1000+250*(y-1):3000+1000*(y-9),fmt=x=>x.toLocaleString("en-US",{maximumFractionDigits:2});$("probLabel").textContent=p.value+"%";$("ce1").textContent=fmt(c1);$("ce2").textContent=fmt(c2);$("mince").textContent=fmt(Math.min(c1,c2));$("which").textContent=Math.abs(c1-c2)<1e-8?"两套标准相同":c1<c2?"第一套标准更谨慎":"第二套标准更谨慎"}p.addEventListener("input",calc);calc()}
if(page==="home"&&location.hash&&location.hash!=="#top"){const oldIds=["setup","a","b","c","d","e","f","geometry","oral","mixture"];if(oldIds.includes(location.hash.slice(1)))location.replace(to("courses/micro-1/psets/ps2/q1.html")+location.hash)}


/* Opt-in glossary links. Definitions live in glossary.html; no page prose is rewritten. */
function initTermGlossary(){
  const terms=[...document.querySelectorAll("a.term-link[data-term]")];
  if(!terms.length)return;
  let dictionary=null, active=null, card=null, pinned=false, closeTimer=null, serial=0;
  const request=fetch(to("glossary.html"),{credentials:"same-origin",cache:"no-cache"}).then(r=>{
    if(!r.ok)throw new Error("Glossary unavailable");
    return r.text();
  }).then(html=>{
    const doc=new DOMParser().parseFromString(html,"text/html");
    const map=new Map();
    doc.querySelectorAll("section.glossary-entry[id]").forEach(el=>{
      const heading=el.querySelector("h2"),definition=el.querySelector("[data-definition]");
      if(heading&&definition)map.set(el.id,{title:heading.textContent,body:definition.innerHTML});
    });
    dictionary=map;return map;
  }).catch(()=>null);
  function cancelClose(){if(closeTimer!==null){clearTimeout(closeTimer);closeTimer=null}}
  function hide(){
    cancelClose();serial++;
    if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
    if(card){if(window.MathJax?.typesetClear)window.MathJax.typesetClear([card]);card.remove()}
    active=null;card=null;pinned=false;
  }
  function deferClose(){
    cancelClose();
    if(!pinned)closeTimer=setTimeout(()=>{
      if(!pinned&&active&&!active.matches(":hover,:focus")&&card&&!card.matches(":hover")&&!card.contains(document.activeElement))hide();
    },180);
  }
  function position(){
    if(!active||!card)return;
    const rect=active.getBoundingClientRect(),margin=12,gap=8;
    if(rect.bottom<0||rect.top>window.innerHeight){hide();return}
    const w=card.offsetWidth,h=card.offsetHeight;
    const x=Math.max(margin,Math.min(rect.left,window.innerWidth-w-margin));
    let y=rect.bottom+gap;
    if(y+h>window.innerHeight-margin&&rect.top-gap-h>=margin)y=rect.top-gap-h;
    else if(y+h>window.innerHeight-margin)y=Math.max(margin,window.innerHeight-h-margin);
    card.style.left=x+"px";card.style.top=y+"px";
  }
  function renderMath(target,token){
    const mj=window.MathJax;
    if(!mj)return;
    Promise.resolve(mj.startup?.promise).then(()=>{
      if(token!==serial||!target.isConnected||!mj.typesetPromise)return;
      return mj.typesetPromise([target]);
    }).then(()=>{if(token===serial)position()}).catch(()=>{});
  }
  function show(term,lock=false,focusInside=false){
    cancelClose();
    if(active===term&&card){
      if(lock)pinned=true;
      if(focusInside)card.querySelector(".term-popup-full")?.focus();
      return;
    }
    hide();active=term;pinned=lock;
    const token=++serial;
    term.setAttribute("aria-expanded","true");
    card=node("div","term-popup");
    card.id="micro-term-popup";
    card.setAttribute("role","dialog");
    card.setAttribute("aria-label","术语定义");
    term.setAttribute("aria-describedby","micro-term-definition");
    const head=node("div","term-popup-head");
    const title=node("strong","term-popup-title",term.textContent);
    const close=node("button","term-popup-close","×");
    close.type="button";close.setAttribute("aria-label","关闭定义");
    close.addEventListener("click",()=>{
      const previous=active,hadFocus=card?.contains(document.activeElement);
      hide();if(hadFocus&&previous){previous.focus({preventScroll:true});hide()}
    });
    head.append(title,close);
    const body=node("div","term-popup-body","正在载入定义…");body.id="micro-term-definition";
    const full=node("a","term-popup-full","打开术语表");
    full.href=term.href;
    card.append(head,body,full);
    card.addEventListener("pointerenter",cancelClose);
    card.addEventListener("pointerleave",deferClose);
    card.addEventListener("focusin",cancelClose);
    card.addEventListener("focusout",deferClose);
    document.body.append(card);position();
    if(focusInside)full.focus();
    function fill(map){
      if(token!==serial||!card)return;
      const item=map?.get(term.dataset.term);
      if(item){title.textContent=item.title;body.innerHTML=item.body;renderMath(body,token)}
      else body.textContent="暂未加载定义，可打开术语表查看。";
      position();
    }
    if(dictionary)fill(dictionary);else request.then(fill);
  }
  terms.forEach(term=>{
    term.setAttribute("aria-haspopup","dialog");term.setAttribute("aria-expanded","false");
    term.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch"&&!pinned)show(term)});
    term.addEventListener("pointerleave",deferClose);
    term.addEventListener("focus",()=>{if(!pinned)show(term)});
    term.addEventListener("blur",deferClose);
    term.addEventListener("click",e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      if(active===term&&pinned){hide();return}
      show(term,true,e.detail===0);
    });
  });
  document.addEventListener("pointerdown",e=>{
    if(active&&!card?.contains(e.target)&&!active.contains(e.target)&&!e.target.closest("a.term-link"))hide();
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&active){
      const previous=active,hadFocus=card?.contains(document.activeElement);
      hide();if(hadFocus&&previous){previous.focus({preventScroll:true});hide()}
    }
  });
  window.addEventListener("scroll",position,{passive:true});
  window.addEventListener("resize",position);
}
initTermGlossary();

})();
