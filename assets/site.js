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
})();