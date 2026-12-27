import {startStage} from "./stage.js?v=c3";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ar=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));

/* ---- المشهد المثبّت ---- */
const stage=$("#stage"),cv=$("#cv"),lines=$$("[data-in]");
const progress=()=>cl(-stage.getBoundingClientRect().top/innerHeight,0,5.3);
function text(p){
  for(const el of lines){const a=+el.dataset.in,b=+el.dataset.out;
    const o=Math.min(a<0?1:cl((p-a)/.28),cl((b-p)/.28));
    el.style.opacity=o;el.style.visibility=o<.02?"hidden":"visible";
    if(!calm)el.style.transform=`translateY(${(p<(a+b)/2?1-o:o-1)*26}px)`;}
}
let S=null;
const lift=()=>{document.documentElement.classList.remove("wait")};
if(calm){document.documentElement.classList.add("flat");lift()}
else startStage(cv,{progress,onFrame:text}).then(s=>{
  S=s;window.__stage=s;cv.classList.add("on");
  new IntersectionObserver(e=>s.run(e[0].isIntersecting&&!window.__hold)).observe(stage);
  if(!window.__hold)setTimeout(()=>{s.fire();lift()},350);else lift();
}).catch(e=>{console.warn("stage:",e.message);document.documentElement.classList.add("flat");lift()});
setTimeout(lift,4500);

/* ---- الخيط والعنكبوت ---- */
const th=$("#thread"),nav=$("#nav");
function onScroll(){
  const m=document.documentElement.scrollHeight-innerHeight,y=scrollY;
  th.style.setProperty("--y",(y/m*(innerHeight-70)).toFixed(1)+"px");
  th.classList.toggle("on",y>innerHeight*.6);nav.classList.toggle("solid",y>stage.offsetHeight-innerHeight*1.1);
  book();
}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);

/* ---- الكتاب ---- */
const bk=$("#bk"),bw=$("#book");let bx=0;
function book(){const r=bw.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const t=cl((innerHeight-r.top)/(innerHeight+r.height));bk.style.setProperty("--ry",(calm?28:52-t*48+bx).toFixed(2)+"deg");bk.style.setProperty("--rx",(calm?0:6-t*10).toFixed(2)+"deg")}
bw.addEventListener("pointermove",e=>{const r=bw.getBoundingClientRect();bx=((e.clientX-r.left)/r.width-.5)*16;book()});

/* ---- معنى الكلمة ---- */
$("#reveal").addEventListener("click",e=>{$("#mean").classList.add("open");e.currentTarget.setAttribute("aria-expanded","true");e.currentTarget.hidden=true;$("#mean").focus({preventScroll:true})});

/* ---- الوجوه ---- */
const N=["آسر","رؤوف","كيان","إياد","سليم","صخر","رائد","جومانة","فؤاد","شيرين","كنان","يوسف"],row=$("#row");
row.innerHTML=N.map((n,i)=>`<li><img src="img/f/${i+1}.webp" width="636" height="760" alt="${n}" loading="lazy"><b>${n}</b></li>`).join("");
const F=[...row.children];let lx=null;
function light(){const R=row.getBoundingClientRect(),x=lx??(R.left+R.width/2);let best=0,bi=0;
  F.forEach((f,i)=>{const r=f.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-x)/r.width;const l=calm?1:Math.exp(-(d*d)*1.5);f.style.setProperty("--l",l.toFixed(3));if(l>best){best=l;bi=i}});
  row.style.setProperty("--gx",(x-R.left)+"px");return bi}
row.addEventListener("scroll",()=>requestAnimationFrame(light),{passive:true});
row.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"){lx=e.clientX;light()}});
row.addEventListener("pointerleave",()=>{lx=null;light()});
addEventListener("resize",light);
const go=d=>{lx=null;const i=cl(light()+d,0,F.length-1);F[i].scrollIntoView({behavior:calm?"auto":"smooth",inline:"center",block:"nearest"})};
$("#fn").onclick=()=>go(1);$("#fp").onclick=()=>go(-1);
row.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){go(1);e.preventDefault()}if(e.key==="ArrowRight"){go(-1);e.preventDefault()}});
if(innerWidth>860)row.scrollLeft=-F[0].offsetWidth*2;
light();

/* ---- رفيق القارئ: ٢٨ عقدة على الخيط ---- */
let r=-1;try{const s=JSON.parse(localStorage.getItem("khd-part1")||"null");if(s&&s.r>=0)r=s.r}catch(e){}
const knots=$("#knots");knots.innerHTML=Array.from({length:28},(_,i)=>`<i class="${i<=r?"on":""}"></i>`).join("");
if(r>=0){const t=r>=27?"أنهيتَ الكتاب، والملفّ الأسود ينتظرك":r===0?"تابِع من الفصل ١":"تابِع من الفصل "+ar(r+1);$$("[data-cont]").forEach(e=>e.textContent=t)}
const card=$("#demo"),btn=$("#brk");
btn.onclick=()=>{const o=card.classList.toggle("open");btn.textContent=o?"أعِد الختم":"اكسر الختم";$("#dm").textContent=o?"هكذا يحدث كلّما أنهيتَ فصلًا.":"مختومة إلى أن تقرأ.";if(o&&navigator.vibrate)try{navigator.vibrate([18,30,50])}catch(e){}};

/* ---- نسخ الحساب والقائمة ---- */
$("#copy").onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText("@mohammad_zaidan_20");b.textContent="نُسخ اسم الحساب"}catch(_){b.textContent="انسخه يدويًّا من الأعلى"}setTimeout(()=>b.textContent="انسخ اسم الحساب",2200)};
const mb=$("#mb"),menu=$("#menu"),tog=o=>{menu.classList.toggle("open",o);menu.inert=!o;mb.setAttribute("aria-expanded",o);mb.setAttribute("aria-label",o?"إغلاق القائمة":"فتح القائمة")};
menu.inert=true;mb.onclick=()=>tog(!menu.classList.contains("open"));$$("a",menu).forEach(a=>a.addEventListener("click",()=>tog(false)));
addEventListener("keydown",e=>{if(e.key==="Escape")tog(false)});
onScroll();
