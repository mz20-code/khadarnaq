(function(){
"use strict";
var IG="https://www.instagram.com/mohammad_zaidan_20/";
var KEY="khd-part1";
var LAST=27;

/* ---------- data ---------- */
function decode(s){
  var bin=atob(s),k="khadarnaq-1",u=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i)^k.charCodeAt(i%k.length);
  return JSON.parse(new TextDecoder("utf-8").decode(u));
}
var D=decode(window.__K);

/* ---------- state ---------- */
var S;
try{S=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){S=null}
var firstVisit=!S;
if(!S)S={r:-1,prev:-1,start:Date.now(),done:0,opened:0,theory:"",fs:1,theme:"dark",snd:0,newTabs:{}};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- helpers ---------- */
var AR="٠١٢٣٤٥٦٧٨٩";
function n2a(n){return String(n).replace(/[0-9]/g,function(d){return AR[d]})}
function chLabel(i){return i===0?"التمهيد":"الفصل "+n2a(i)}
function $(s,r){return (r||document).querySelector(s)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function plural(n,one,two,few,many){n=Math.abs(n);if(n===1)return one;if(n===2)return two;if(n>=3&&n<=10)return n2a(n)+" "+few;return n2a(n)+" "+many}
function inN(at){var d=at-S.r;return "بعد "+plural(d,"فصل","فصلين","فصول","فصل")}
function toast(t){var el=$("#toast");el.textContent=t;el.style.display="block";clearTimeout(toast._t);toast._t=setTimeout(function(){el.style.display="none"},2200)}
function days(){return Math.max(1,Math.floor((Date.now()-S.start)/864e5)+1)}

/* ---------- prefs ---------- */
function applyPrefs(){
  document.documentElement.style.setProperty("--fs",S.fs);
  document.documentElement.setAttribute("data-theme",S.theme==="paper"?"paper":"dark");
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=S.theme==="paper"?"#efe6d4":"#070202";
  
}

/* ---------- render ---------- */
function firstAt(p){return p.L[0].a}
function visibleLayers(o){return o.L.filter(function(l){return l.a<=S.r})}
function isNew(at){return at>S.prev&&at<=S.r}

function renderTop(){
  var pct=Math.round((S.r+1)/(LAST+1)*100);
  $("#progBar").style.width=pct+"%";
  var t;
  if(S.r<0)t="ما بلّشت بعد";
  else if(S.r>=LAST)t="خلّصت الجزء الأول";
  else t="وصلت لآخر "+chLabel(S.r);
  $("#progTxt").textContent=t+" · "+n2a(pct)+"٪";
}

function renderChapters(){
  var h="";
  var next=S.r+1;
  if(S.r<0){
    h+='<div class="card"><b class="gold title" style="font-size:1.3em">قبل ما تفتح الكتاب</b><p class="muted">هالصفحة بتمشي معك. كلّ ما تخلّص فصل، اكبس «خلّصته» وبينفتح شي جديد: وجوه، ملفّات، وأسئلة. ولا شي بينفتح قبل وقتو.</p></div>';
  }
  for(var i=0;i<D.ch.length;i++){
    var c=D.ch[i];
    if(i<=S.r){
      var heat="";for(var k=1;k<=5;k++)heat+='<i class="'+(k<=c.h?"on":"")+'"></i>';
      h+='<div class="card ch"><div class="no">'+(i===0?"✦":n2a(i))+'</div><div class="bd"><h4>'+esc(c.t)+'</h4><p>'+esc(c.l)+'</p><span class="heat" title="النبض">'+heat+'</span></div></div>';
    }else if(i===next){
      h+='<div class="card ch next"><div class="no">'+(i===0?"✦":n2a(i))+'</div><div class="bd"><span class="pill">اللي عم تقراه هلّق</span><h4 style="margin-top:6px">'+esc(c.t)+'</h4><p>'+chLabel(i)+'. خلّصتو؟</p><button class="btn donebtn" id="doneBtn">خلّصت '+(i===0?"التمهيد":"هالفصل")+' ✓</button></div></div>';
    }else{
      var w=40+((i*37)%45);
      h+='<div class="card ch lock"><div class="no">'+n2a(i)+'</div><div class="bd"><h4><span class="redact" style="width:'+w+'%"></span></h4><p class="small">مختوم</p></div></div>';
    }
  }
  if(S.r>=LAST){
    h+='<div class="card" style="text-align:center"><b class="gold title" style="font-size:1.4em">آخر صفحة.</b><p class="muted">في ملف ناطرك بآخر تبويبة.</p><button class="btn red" onclick="location.hash=\'#black\'">⬛ الملف الأسود</button></div>';
  }
  $("#chList").innerHTML=h;
  var b=$("#doneBtn");if(b)b.onclick=advance;
}

function bars(b){
  var lab=["الخطر","الثقة","الغموض"],h='<div class="cvbars">';
  b.forEach(function(v,i){if(!v&&i!==2&&b[0]===0&&b[1]===0)v=0;var w=v?v*20:0;h+='<div class="cb"><span>'+lab[i]+'</span><i><b style="width:'+(v?w:4)+'%"'+(v?'':' class="unk"')+'></b></i><em>'+(v?n2a(v)+"/٥":"؟")+'</em></div>'});
  return h+'</div>';
}
function renderPeople(){
  var h="",locked=[];
  D.p.forEach(function(p,idx){
    var fa=firstAt(p),cv=p.cv;
    if(fa<=S.r){
      var fresh=p.L.some(function(l){return isNew(l.a)});
      var nw=fresh?(fa>S.prev?"جديد":"تحديث"):"";
      h+='<div class="idc" data-p="'+idx+'">'+(nw?'<span class="nw">'+nw+'</span>':"")+
        '<div class="idh"><span>ملفّ رقم '+cv.no+'</span><span class="cf">سرّي</span></div>'+
        '<div class="idb"><div class="ph"><i>'+(p.c==="?"?"؟":p.c+"︎")+'</i></div><div class="idt"><b>'+esc(p.n)+'</b><small>'+esc(cv.job!=="؟"?cv.job:p.g)+'</small></div></div>'+
        '<div class="mini">'+cv.bars.map(function(v,i){return '<i class="m'+i+'"><b style="width:'+(v?v*20:6)+'%"></b></i>'}).join("")+'</div></div>';
    }else locked.push(fa);
  });
  locked.sort(function(a,b){return a-b});
  locked.forEach(function(fa){
    h+='<div class="idc lock"><div class="idh"><span>ملفّ مختوم</span><span class="cf">؟</span></div><div class="idb"><div class="ph"><i>؟</i></div><div class="idt"><b><span class="redact" style="width:70%"></span></b><small>'+inN(fa)+'</small></div></div></div>';
  });
  $("#pGrid").innerHTML=h;
  Array.prototype.forEach.call(document.querySelectorAll("[data-p]"),function(el){el.onclick=function(){openPerson(+el.getAttribute("data-p"))}});
  var cnt=D.p.filter(function(p){return firstAt(p)<=S.r}).length;
  $("#pSub").textContent=cnt?("فتحت "+plural(cnt,"ملفّ واحد","ملفّين","ملفّات","ملفّ")+" من "+n2a(D.p.length)+". كلّ ملفّ بيكبر مع الفصول."):"الملفّات بتنفتح وحدة وحدة مع القراءة.";
}

function openPerson(i){
  var p=D.p[i],cv=p.cv;
  var row=function(k,v){return v&&v!=="—"?'<div class="cvr"><span>'+k+'</span><b>'+esc(v)+'</b></div>':''};
  var h='<button class="iconbtn x" data-close>✕</button><div class="cv">'+
   '<div class="cvtop"><div class="ph big"><i>'+(p.c==="?"?"؟":p.c+"︎")+'</i><span class="scan"></span></div>'+
   '<div><span class="cvno">ملفّ رقم '+cv.no+'</span><h3 class="gold title">'+esc(p.n)+'</h3><span class="pill">'+esc(p.g)+'</span></div><span class="stampx">سرّي</span></div>'+
   '<div class="cvrows">'+row("العمر",cv.age)+row("الشغل",cv.job)+row("المكان",cv.place)+row("أوّل ظهور",chLabel(firstAt(p)))+'</div>'+
   '<div class="cvlab">صفات</div><div class="chips">'+cv.traits.map(function(t){return '<span>'+esc(t)+'</span>'}).join("")+'</div>'+
   '<div class="cvlab">قراءة الملفّ</div>'+bars(cv.bars);
  if(cv.q&&cv.q[0]<=S.r)h+='<blockquote class="cvq">«'+esc(cv.q[1])+'»</blockquote>';
  else if(cv.q)h+='<blockquote class="cvq lk">جملة مختومة · بتنفتح '+inN(cv.q[0])+'</blockquote>';
  h+='<div class="cvsec"><span>شو بيخبّي؟</span>'+esc(cv.sec)+'</div>';
  h+='<div class="cvlab">سجلّ الملفّ</div><div class="tl">';
  visibleLayers(p).forEach(function(l){h+='<div class="tli'+(isNew(l.a)?" fresh":"")+'"><small>'+chLabel(l.a)+(isNew(l.a)?" · جديد":"")+'</small>'+esc(l.t)+'</div>'});
  var more=p.L.filter(function(l){return l.a>S.r}).length;
  if(more)h+='<div class="tli lk"><small>مختوم</small><span class="redact" style="width:80%"></span></div>';
  h+='</div></div>';
  sheet(h);
}

function renderFiles(){
  var h="",locked=[];
  D.f.forEach(function(f){
    var vis=visibleLayers(f);
    if(vis.length){
      var fresh=f.L.some(function(l){return isNew(l.a)});
      h+='<div class="doc"><span class="tab">'+chLabel(f.L[0].a)+'</span>'+(fresh?'<span class="stamp" style="border-color:#e2ba62;color:#e2ba62">جديد</span>':'')+'<h4 class="gold">'+esc(f.n)+'</h4>';
      vis.forEach(function(l,j){
        h+=(j?'<div class="lay"><small>'+chLabel(l.a)+'</small>':'<div>')+'<p>'+esc(l.t)+'</p></div>';
      });
      var more=f.L.filter(function(l){return l.a>S.r}).length;
      if(more)h+='<div class="bars"><span style="width:70%"></span><span style="width:45%"></span></div>';
      h+='</div>';
    }else locked.push(f.L[0].a);
  });
  locked.sort(function(a,b){return a-b});
  locked.slice(0,3).forEach(function(a){
    h+='<div class="doc sealed"><span class="stamp">مختوم</span><h4 class="muted">ملفّ</h4><div class="bars"><span style="width:80%"></span><span style="width:60%"></span><span style="width:35%"></span></div><p class="small muted">بينفتح '+inN(a)+'</p></div>';
  });
  if(locked.length>3)h+='<p class="muted small" style="text-align:center">و'+plural(locked.length-3,"ملفّ تاني","ملفّين تانيين","ملفّات تانية","ملفّ تاني")+' مختومين.</p>';
  $("#fList").innerHTML=h;
}

function renderQ(){
  var open=[],solved=[];
  D.q.forEach(function(q){
    if(q.a>S.r)return;
    if(q.r!==null&&q.r<=S.r)solved.push(q);else open.push(q);
  });
  var h="";
  open.forEach(function(q){h+='<div class="card q"><span class="m">؟</span><div><span class="qt">'+esc(q.t)+'</span>'+(isNew(q.a)?' <span class="pill" style="border-color:var(--red);color:#ff8a7a">جديد</span>':'')+'</div></div>'});
  if(solved.length){
    h+='<h3 class="gold" style="margin:22px 0 4px">انحلّت</h3>';
    solved.forEach(function(q){h+='<div class="card q solved"><span class="m">✓</span><div><span class="qt">'+esc(q.t)+'</span><span class="ans">'+esc(q.x)+' <span class="muted small">('+chLabel(q.r)+')</span></span></div></div>'});
  }
  $("#qList").innerHTML=h||'<p class="muted">الأسئلة بتبلّش من أوّل ورقة.</p>';
  $("#qSub").textContent=open.length?(plural(open.length,"سؤال واحد","سؤالين","أسئلة","سؤال")+" بلا جواب لهلّق."):"";
}

function renderBlack(){
  var el=$("#blackBox"),h="";
  if(S.r<LAST){
    var left=LAST-S.r;
    h='<div class="black"><div class="seal lk">⬛</div><h2 class="gold title" style="font-size:1.8em;margin:6px 0">الملفّ الأسود</h2><p class="muted">مختوم بالشمع. ما بينفتح إلّا بعد آخر صفحة.</p><div class="counter"><div><b>'+n2a(left)+'</b><span>'+(left===1?"فصل باقي":"فصول باقية")+'</span></div><div><b>'+n2a(days())+'</b><span>'+(days()===1?"يوم":"يوم")+' بالشبكة</span></div></div></div>';
    el.innerHTML=h;return;
  }
  if(!S.opened){
    h='<div class="black"><div class="seal" id="sealBtn" style="cursor:pointer">⬛</div><h2 class="gold title" style="font-size:1.8em;margin:6px 0">الملفّ الأسود</h2><p class="muted">خلّصت. بس قبل ما تكسر الختم: متأكّد إنّك قريت آخر سطر بالكتاب؟</p><button class="btn red" id="openBlack">إيه، اكسر الختم</button></div>';
    el.innerHTML=h;
    $("#openBlack").onclick=$("#sealBtn").onclick=function(){S.opened=1;if(!S.done)S.done=Date.now();save();flash();buzz([60,40,120]);renderBlack()};
    return;
  }
  var B=D.b;
  var d=Math.max(1,Math.round(((S.done||Date.now())-S.start)/864e5));
  h='<div class="black bf"><p class="small muted" style="text-align:center;margin:0">سرّي · الدفعة الثالثة</p><h2 class="gold title" style="font-size:1.9em;text-align:center;margin:4px 0 10px">الملفّ الأسود</h2>';
  h+='<h3 class="gold">الدفعة الثالثة</h3><table class="bt">';
  B.batch.forEach(function(r){h+='<tr'+(r[0]==="٠٩"?' class="hot"':'')+'><td>'+r[0]+'</td><td>'+esc(r[1])+'</td></tr>'});
  h+='</table>';
  h+='<h3 class="gold">الأذرع</h3><p>'+esc(B.arms)+'</p>';
  h+='<h3 class="gold">الرأس</h3><p>'+esc(B.head)+'</p>';
  h+='<h3 class="gold">يوسف</h3><p>'+esc(B.youssef)+'</p>';
  h+='<h3 class="gold">آسر</h3><p>'+esc(B.aser)+'</p>';
  var open=D.q.filter(function(q){return q.r===null});
  h+='<h3 class="gold">بعدها مفتوحة</h3><ul style="padding-right:18px;margin:4px 0">';
  open.forEach(function(q){h+='<li>'+esc(q.t)+'</li>'});
  h+='</ul>';
  h+='<h3 class="gold">رحلتك</h3><div class="counter"><div><b>'+n2a(d)+'</b><span>يوم قراءة</span></div><div><b>'+n2a(LAST)+'</b><span>فصل</span></div><div><b>'+n2a(D.f.length)+'</b><span>ملفّ انفتح</span></div></div>';
  h+='<h3 class="gold">نظريتك</h3><p class="small muted">مين ٠٩؟ مين الرأس؟ ليش اسم آسر بآخر صفحة؟ اكتب نظريتك هون. بتضلّ محفوظة على تلفونك، وفيك تبعتها للكاتب.</p><textarea id="theory" placeholder="أنا بظنّ إنّو…"></textarea><div class="row2"><button class="btn ghost" id="copyTh">انسخ النظريّة</button><a class="btn" href="'+IG+'" target="_blank" rel="noopener">ابعتها على إنستغرام</a></div>';
  h+='<div style="text-align:center;margin-top:26px"><p class="small muted" style="margin:0">سلسلة الخَدَرْنَق</p><h3 class="gold title" style="font-size:1.5em;margin:0">الجزء الثاني</h3><p class="muted">الخيط ما انقطع. قريبًا.</p><a class="btn" href="'+IG+'" target="_blank" rel="noopener">تابع لتعرف أوّل واحد</a></div></div>';
  el.innerHTML=h;
  var ta=$("#theory");ta.value=S.theory||"";ta.oninput=function(){S.theory=ta.value;save()};
  $("#copyTh").onclick=function(){var t=ta.value.trim();if(!t){toast("اكتب شي أوّل");return}
    var txt="نظريتي عن «خلف عيون العنكبوت»:\n"+t;
    if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){toast("انتسخت ✓")},function(){toast("ما زبط النسخ")});else toast("ما زبط النسخ")};
}

function renderTabsBadges(){
  ["ch","people","files","q","black"].forEach(function(t){
    var b=document.querySelector('[data-tab="'+t+'"]');b.classList.toggle("new",!!S.newTabs[t]);
  });
}

function renderAll(){renderTop();renderChapters();renderPeople();renderFiles();renderQ();renderBlack();renderTabsBadges()}

/* ---------- unlocking ---------- */
function collectNew(from,to){
  var out=[];
  D.p.forEach(function(p){p.L.forEach(function(l,j){if(l.a>from&&l.a<=to){out.push({k:"people",t:(j===0||firstAt(p)>from)?"وجه جديد: "+p.n:"سطر جديد بملفّ "+p.n})}})});
  D.f.forEach(function(f){f.L.forEach(function(l,j){if(l.a>from&&l.a<=to)out.push({k:"files",t:(j===0||f.L[0].a>from)?"ملفّ: "+f.n:"إضافة على: "+f.n})})});
  D.q.forEach(function(q){if(q.a>from&&q.a<=to)out.push({k:"q",t:"سؤال: "+q.t});if(q.r!==null&&q.r>from&&q.r<=to)out.push({k:"q",t:"انحلّ: "+q.t})});
  var seen={},res=[];out.forEach(function(o){if(!seen[o.t]){seen[o.t]=1;res.push(o)}});
  return res;
}
function setReached(n,quiet){
  var from=S.r;
  S.prev=Math.min(from,n);S.r=n;
  if(n>=LAST&&!S.done)S.done=Date.now();
  S.newTabs={};
  if(n>from){collectNew(from,n).forEach(function(o){S.newTabs[o.k]=1});if(n>=LAST)S.newTabs.black=1}
  save();renderAll();
  if(!quiet&&n>from)showUnlock(from,n);
}
function advance(){if(S.r<LAST)setReached(S.r+1)}

function showUnlock(from,to){
  var items=collectNew(from,to);
  var ttl=to-from===1?("خلّصت "+chLabel(to)):("وصلت لـ"+chLabel(to));
  var h='<div class="unlock"><div class="burst">🕸️</div><h3 class="gold title">'+ttl+'</h3>';
  if(to-from===1)h+='<p class="muted">'+esc(D.ch[to].l)+'</p>';
  if(items.length){
    var shown=items.slice(0,8);
    h+='<ul>';shown.forEach(function(o,i){var ic={people:"♟︎",files:"🗂",q:"؟"}[o.k];h+='<li style="animation-delay:'+(i*.12)+'s">'+ic+' '+esc(o.t)+'</li>'});h+='</ul>';
    if(items.length>8)h+='<p class="small muted">و'+n2a(items.length-8)+' غيرهن…</p>';
  }else h+='<p class="muted">ولا شي انفتح هالمرّة. بس الخيط عم يشدّ.</p>';
  if(to>=LAST)h+='<button class="btn red" data-close onclick="location.hash=\'#black\'">⬛ الملف الأسود ناطرك</button>';
  else h+='<button class="btn" data-close>كمّل القراءة</button>';
  h+='</div>';
  sheet(h);flash();buzz([40,30,80]);
  
}

/* ---------- sheet / overlay ---------- */
function sheet(html){
  var ov=$("#ov");$("#sheet").innerHTML=html;ov.classList.add("show");
  Array.prototype.forEach.call(ov.querySelectorAll("[data-close]"),function(b){b.addEventListener("click",closeSheet)});
}
function closeSheet(){$("#ov").classList.remove("show")}
function flash(){var f=$("#flash");f.classList.remove("go");void f.offsetWidth;f.classList.add("go")}
function buzz(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}

function picker(title,note,cb){
  var h='<button class="iconbtn x" data-close>✕</button><h3 class="gold title">'+title+'</h3><p class="muted small">'+note+'</p><div class="picker">';
  h+='<button class="wide'+(S.r===-1?" sel":"")+'" data-n="-1">لسّا ما بلّشت</button>';
  h+='<button class="wide'+(S.r===0?" sel":"")+'" data-n="0">خلّصت التمهيد (الورقة ١٧)</button>';
  for(var i=1;i<=LAST;i++)h+='<button class="'+(S.r===i?"sel":"")+'" data-n="'+i+'">'+n2a(i)+'</button>';
  h+='</div><p class="small muted">الرقم = آخر فصل خلّصتو.</p>';
  sheet(h);
  Array.prototype.forEach.call(document.querySelectorAll(".picker button"),function(b){b.onclick=function(){closeSheet();cb(+b.getAttribute("data-n"))}});
}

function gate(){
  var h='<h3 class="gold title" style="font-size:1.6em">أهلا فيك بالشبكة</h3>'+
  '<p>هالصفحة رفيقة الكتاب، مش بديلتو. كلّ ما تخلّص فصل بتكبس «خلّصته»، وبتنفتحلك وجوه وملفّات وأسئلة على قدّ ما وصلت. ولا حرف بيطلع قبل وقتو.</p>'+
  '<p class="muted small">وبآخر صفحة، في «ملفّ أسود» مختوم ناطرك.</p>'+
  '<button class="btn" id="gGo" style="width:100%">قلّي وين وصلت</button>';
  sheet(h);
  $("#gGo").onclick=function(){picker("وين وصلت بالكتاب؟","اختار آخر شي خلّصتو. فيك تغيّرو بعدين من ⚙︎.",function(n){S.start=Date.now();setReached(n,n<=0)})};
}

function settings(){
  var h='<button class="iconbtn x" data-close>✕</button><h3 class="gold title">الإعدادات</h3>'+
  '<div class="row2"><span>حجم الخطّ</span><div class="seg"><button id="fsM">أ−</button><button id="fsP">أ+</button></div></div>'+
  '<div class="row2"><span>الشكل</span><div class="seg"><button id="thD" class="'+(S.theme!=="paper"?"on":"")+'">عتمة</button><button id="thP" class="'+(S.theme==="paper"?"on":"")+'">ورق</button></div></div>'+
  '<div class="row2"><span>وين وصلت</span><button class="btn ghost" id="chg">غيّر الفصل</button></div>'+
  '<div class="row2"><span>الصفحة</span><button class="btn ghost" id="shr">شارك الرابط</button></div>'+
  '<p class="small muted" style="margin-top:18px">كلّ شي محفوظ على تلفونك بس. ما في حساب ولا تسجيل.</p>';
  sheet(h);
  $("#fsM").onclick=function(){S.fs=Math.max(.85,+(S.fs-.1).toFixed(2));save();applyPrefs()};
  $("#fsP").onclick=function(){S.fs=Math.min(1.5,+(S.fs+.1).toFixed(2));save();applyPrefs()};
  $("#thD").onclick=function(){S.theme="dark";save();applyPrefs();settings()};
  $("#thP").onclick=function(){S.theme="paper";save();applyPrefs();settings()};
  $("#chg").onclick=function(){picker("وين وصلت؟","إذا رجعت لورا، الأشياء اللي بعدها بترجع تتسكّر.",function(n){setReached(n)})};
  $("#shr").onclick=share;
}
function share(){
  var url=location.href.split("#")[0];
  if(navigator.share)navigator.share({title:"خلف عيون العنكبوت · رفيق القارئ",url:url}).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){toast("انتسخ الرابط ✓")});
}

/* ---------- ambient sound (generated, no files) ---------- */
var Sound=(function(){
  var ctx=null,master=null,nodes=[],hbT=null;
  function start(){
    try{
      if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)()}
      if(ctx.state==="suspended")ctx.resume();
      stop(true);
      master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
      master.gain.linearRampToValueAtTime(.55,ctx.currentTime+2.5);
      // rain: brown noise -> lowpass
      var len=ctx.sampleRate*3,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0),last=0;
      for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}
      var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
      var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;
      var g1=ctx.createGain();g1.gain.value=.35;src.connect(lp);lp.connect(g1);g1.connect(master);src.start();
      // drone
      var o1=ctx.createOscillator();o1.type="sine";o1.frequency.value=55;
      var o2=ctx.createOscillator();o2.type="sine";o2.frequency.value=82.4;
      var g2=ctx.createGain();g2.gain.value=.05;
      var lfo=ctx.createOscillator();lfo.frequency.value=.07;var lg=ctx.createGain();lg.gain.value=.03;lfo.connect(lg);lg.connect(g2.gain);
      o1.connect(g2);o2.connect(g2);g2.connect(master);o1.start();o2.start();lfo.start();
      nodes=[src,o1,o2,lfo];
      loopHB();
    }catch(e){}
  }
  function loopHB(){clearTimeout(hbT);hbT=setTimeout(function(){thump();loopHB()},9000+Math.random()*14000)}
  function thump(){
    if(!ctx||!master)return;
    [0,.28].forEach(function(off,i){
      var t=ctx.currentTime+off,o=ctx.createOscillator(),g=ctx.createGain();
      o.type="sine";o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(38,t+.18);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?.35:.5,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+.35);
    });
  }
  function stop(quick){
    clearTimeout(hbT);
    if(master&&ctx){var m=master;m.gain.cancelScheduledValues(ctx.currentTime);m.gain.setValueAtTime(m.gain.value,ctx.currentTime);m.gain.linearRampToValueAtTime(0,ctx.currentTime+(quick?.05:.8));
      var ns=nodes;setTimeout(function(){ns.forEach(function(n){try{n.stop()}catch(e){}});try{m.disconnect()}catch(e){}},quick?80:900)}
    nodes=[];master=null;
  }
  return {start:start,stop:stop,thump:thump};
})();

/* ---------- tabs ---------- */
function route(){
  var t=(location.hash||"#ch").slice(1);
  if(!document.getElementById("sec-"+t))t="ch";
  Array.prototype.forEach.call(document.querySelectorAll(".sec"),function(s){s.classList.toggle("act",s.id==="sec-"+t)});
  Array.prototype.forEach.call(document.querySelectorAll(".tabs button"),function(b){b.classList.toggle("act",b.getAttribute("data-tab")===t)});
  if(S.newTabs[t]){delete S.newTabs[t];save();renderTabsBadges()}
  window.scrollTo(0,0);
}

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded",function(){
  applyPrefs();renderAll();route();
  window.addEventListener("hashchange",route);
  Array.prototype.forEach.call(document.querySelectorAll(".tabs button"),function(b){b.onclick=function(){location.hash="#"+b.getAttribute("data-tab")}});
  $("#ov").addEventListener("click",function(e){if(e.target.id==="ov")closeSheet()});
  $("#setBtn").onclick=settings;
  $("#igLink").href=IG;
  if(firstVisit)gate();
});
})();
