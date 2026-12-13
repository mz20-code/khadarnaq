(function(){
"use strict";
var IG="https://www.instagram.com/mohammad_zaidan_20/", KEY="khd-part1", LAST=27;

/* ---------- data ---------- */
function decode(s){var b=atob(s),k="khadarnaq-1",u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i)^k.charCodeAt(i%k.length);return JSON.parse(new TextDecoder("utf-8").decode(u))}
var D=decode(window.__K);

/* ---------- state ---------- */
var S;try{S=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){S=null}
var firstVisit=!S;
if(!S)S={r:-1,prev:-1,start:Date.now(),done:0,opened:0,theory:"",fs:1,newTabs:{}};
if(!S.newTabs)S.newTabs={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- helpers ---------- */
var AR="٠١٢٣٤٥٦٧٨٩";
function n2a(n){return String(n).replace(/[0-9]/g,function(d){return AR[d]})}
function chLabel(i){return i===0?"التمهيد":"الفصل "+n2a(i)}
function $(s,r){return(r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ico(id){return '<svg><use href="#i-'+id+'"/></svg>'}
function afterN(at){var d=at-S.r;if(d<=0)return"";if(d===1)return"يُفتح بعد الفصل القادم";if(d===2)return"يُفتح بعد فصلين";if(d<=10)return"يُفتح بعد "+n2a(d)+" فصول";return"يُفتح بعد "+n2a(d)+" فصلًا"}
function toast(t){var el=$("#toast");el.textContent=t;el.style.display="block";clearTimeout(toast._t);toast._t=setTimeout(function(){el.style.display="none"},2200)}
function days(a,b){return Math.max(1,Math.round(((b||Date.now())-a)/864e5)+1)}
function isNew(at){return at>S.prev&&at<=S.r}
function img(c){return "img/p/"+(S.r>=c.clear?c.img+".webp":c.id+"-b.webp")}
function mrz(c,open){var lat={aser:"ASER",raed:"RAED",jumana:"JUMANA",kenan:"KENAN",fuad:"FUAD",shirin:"SHIRIN",kayan:"KAYAN",iyad:"IYAD",sakhr:"SAKHR",salim:"SALIM",raouf:"RAOUF",yusuf:"YUSUF",karim:"KARIM"}[c.id];
  var s=open?("KHD<<"+lat+"<<"+(D.p.indexOf(c)+1)+"<<<<<<<<<<<<<<<<<<<<"):"KHD<<<<<<<<<<<<<<<<<<<<<<<<<<<<";return esc(s.slice(0,30))}

function applyPrefs(){document.documentElement.style.setProperty("--fs",S.fs)}

/* ---------- top ---------- */
function renderTop(){
  var pct=Math.round((S.r+1)/(LAST+1)*100);
  $("#ringBar").style.strokeDashoffset=String(119.4*(1-pct/100));
  $("#ringTxt").textContent=n2a(pct)+"٪";
  $("#progTxt").textContent=S.r<0?"لم تبدأ القراءة بعد":S.r>=LAST?"أنهيت الجزء الأوّل":"أنهيت "+chLabel(S.r);
  var fab=$("#fab");
  if(S.r<LAST){$("#fabTxt").textContent=S.r<0?"أنهيتُ التمهيد":"أنهيتُ "+chLabel(S.r+1);}
}
function updateFab(){var t=(location.hash||"#ch").slice(1);$("#fab").classList.toggle("show",S.r<LAST&&S.r>=-1&&(t==="ch"||t===""))}

/* ---------- chapters ---------- */
function renderChapters(){
  var next=S.r+1,hT=$("#heroTxt");
  if(S.r<0)hT.innerHTML='<span class="k">قبل أن تفتح الكتاب</span><h3>ادخل الشبكة</h3><p>كلّما أنهيت فصلًا، اضغط الزرّ في الأسفل، فتنفتح لك بطاقات الشخصيات والملفّات والأسئلة. لا شيء يُكشف قبل وقته.</p>';
  else if(S.r>=LAST)hT.innerHTML='<span class="k">آخر صفحة</span><h3>الملفّ الأسود ينتظرك</h3><p>افتحه من الزرّ الأخير في الأسفل.</p>';
  else hT.innerHTML='<span class="k">تقرأ الآن · '+chLabel(next)+'</span><h3>'+esc(D.ch[next].t)+'</h3><p>'+esc(D.ch[next].l)+'</p>';
  var h='<div class="tlc">';
  for(var i=0;i<D.ch.length;i++){
    var c=D.ch[i],lab=i===0?"التمهيد":"الفصل "+n2a(i);
    if(i<=S.r){var heat="";for(var k=1;k<=5;k++)heat+='<i class="'+(k<=c.h?"on":"")+'"></i>';
      h+='<div class="chi rv"><span class="no">'+lab+'</span><h4>'+esc(c.t)+'</h4><p>'+esc(c.l)+'</p><span class="heat" title="حدّة الفصل">'+heat+'</span></div>';}
    else if(i===next)h+='<div class="chi now rv"><span class="no">'+lab+' · تقرؤه الآن</span><h4>'+esc(c.t)+'</h4></div>';
    else h+='<div class="chi lock rv"><span class="no">'+lab+'</span><h4><span class="redact" style="width:'+(40+(i*37)%45)+'%"></span></h4></div>';
  }
  h+='</div>';
  $("#chList").innerHTML=h;observe();
}

/* ---------- characters ---------- */
function renderPeople(){
  var h="",open=0;
  D.p.forEach(function(c,i){
    var on=S.r>=c.at;if(on)open++;
    var fresh=on&&(isNew(c.at)||allLines(c).some(function(l){return isNew(l[0])}));
    var cls="idc rv"+(S.r>=c.clear?"":" blur");
    h+='<div class="'+cls+'" data-i="'+i+'"><img loading="lazy" src="'+(on?img(c):"img/p/"+c.id+"-b.webp")+'" alt="">'+
      '<div class="top2"><span>بطاقة رقم '+c.no+'</span><i class="chip"></i></div>'+
      (fresh?'<span class="nw">'+(isNew(c.at)?"جديد":"تحديث")+'</span>':'')+
      (on?'<div class="bot"><b>'+esc(c.n.split("،")[0])+'</b><small>«'+esc(c.g)+'»</small><div class="mrz">'+mrz(c,1)+'</div></div>'
         :'<div class="lockmsg">'+ico("lock")+'<span>'+afterN(c.at)+'</span></div>')+'</div>';
  });
  $("#pGrid").innerHTML=h;
  $$("#pGrid .idc").forEach(function(el){var i=+el.getAttribute("data-i");if(S.r>=D.p[i].at)el.onclick=function(){openCard(i)};tilt(el)});
  $("#pSub").textContent=open?("فُتحت "+n2a(open)+" بطاقة من "+n2a(D.p.length)+". كلّ بطاقة تكبر مع الفصول."):"تنفتح البطاقات واحدة بعد أخرى مع القراءة.";
  observe();
}
function allLines(c){var a=[].concat(c.tr,c.hd,c.rv);if(c.q)a.push(c.q);return a}
function lines(arr){
  var h="",locked=0;
  arr.forEach(function(l){if(l[0]<=S.r)h+='<div class="li'+(isNew(l[0])?" fresh":"")+'">'+esc(l[1])+(l[0]>0?'<small>'+chLabel(l[0])+(isNew(l[0])?" · جديد":"")+'</small>':'')+'</div>';else locked++});
  arr.filter(function(l){return l[0]>S.r}).slice(0,1).forEach(function(l){h+='<div class="li lk"><span class="redact" style="width:70%"></span><small>'+afterN(l[0])+(locked>1?" · وغيرها "+n2a(locked-1):"")+'</small></div>'});
  return h||'<p class="muted small">لا شيء بعد.</p>';
}
function openCard(i){
  var c=D.p[i],clear=S.r>=c.clear;
  var name=c.n.split("،")[0];
  var dl=c.idn.filter(function(r){return r[0]!=="الاسم"}).slice(0,3).map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1].length>38?r[1].slice(0,36)+"…":r[1])+'</dd>'}).join("");
  var h='<button class="x" data-close aria-label="إغلاق">'+ico("x")+'</button>'+
  '<div class="card3d"><div class="idcard" id="idcard"><div class="ph'+(clear?"":" blur")+'"><img src="'+img(c)+'" alt=""><span class="scan"></span></div>'+
  '<div><div class="hd"><span>سلسلة الخدرنق · بطاقة رقم '+c.no+'</span><i class="chip"></i></div><h3>'+esc(name)+'</h3><div class="tg">«'+esc(c.g)+'» · '+esc(c.piece)+'</div><dl>'+dl+'</dl></div>'+
  '<div class="mrz">'+mrz(c,1)+'</div><span class="stamp">سرّيّ</span></div></div>';
  var P=[
    ["الهويّة",'<h4>الهويّة</h4>'+c.idn.map(function(r){return '<div class="row"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join("")],
    ["الملامح والطباع",'<h4>الملامح والطباع</h4>'+lines(c.tr)],
    [c.id==="jumana"||c.id==="shirin"?"بصوتها":"بصوته",'<h4>'+(c.id==="jumana"||c.id==="shirin"?"بصوتها":"بصوته")+'</h4>'+(c.q?(c.q[0]<=S.r?'<div class="quote">'+esc(c.q[1])+'<small>'+chLabel(c.q[0])+'</small></div>':'<div class="li lk"><span class="redact" style="width:80%"></span><small>'+afterN(c.q[0])+'</small></div>'):'<p class="muted small">لا شيء بعد.</p>')],
    [c.id==="jumana"||c.id==="shirin"?"ما تُخفيه":"ما يُخفيه",'<h4>'+(c.id==="jumana"||c.id==="shirin"?"ما تُخفيه":"ما يُخفيه")+'</h4>'+(c.hq?'<div class="hq"><span>السؤال</span>'+esc(c.hq)+'</div>':'')+(c.hd.length?lines(c.hd):'')],
    ["ما كشفته الفصول",'<h4>ما كشفته الفصول</h4>'+lines(c.rv)]
  ];
  h+='<div class="pgtabs">'+P.map(function(p,j){return '<button data-pg="'+j+'" class="'+(j?"":"on")+'">'+p[0]+'</button>'}).join("")+'</div>';
  h+='<div class="pages" id="pages">'+P.map(function(p){return '<div class="pg">'+p[1]+'</div>'}).join("")+'</div>';
  h+='<div class="dots">'+P.map(function(p,j){return '<i class="'+(j?"":"on")+'"></i>'}).join("")+'</div>';
  sheet(h);buzz(15);
  var pages=$("#pages"),btns=$$(".pgtabs button"),dots=$$(".dots i");
  function setOn(j){btns.forEach(function(b,k){b.classList.toggle("on",k===j)});dots.forEach(function(d,k){d.classList.toggle("on",k===j)});if(btns[j])btns[j].scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}
  btns.forEach(function(b,j){b.onclick=function(){pages.children[j].scrollIntoView({behavior:"smooth",block:"nearest",inline:"start"});setOn(j)}});
  pages.addEventListener("scroll",function(){var j=Math.round(Math.abs(pages.scrollLeft)/pages.clientWidth);setOn(j)},{passive:true});
  tilt($("#idcard"),true);
}

/* 3D tilt on touch / mouse */
function tilt(el,strong){
  var m=strong?10:7;
  function mv(e){var r=el.getBoundingClientRect(),p=e.touches?e.touches[0]:e,x=(p.clientX-r.left)/r.width-.5,y=(p.clientY-r.top)/r.height-.5;
    if(strong){el.style.setProperty("--ry",(x*m*2)+"deg");el.style.setProperty("--rx",(-y*m*2)+"deg")}else el.style.transform="rotateY("+(x*m*2)+"deg) rotateX("+(-y*m*2)+"deg)"}
  function out(){if(strong){el.style.setProperty("--ry","0deg");el.style.setProperty("--rx","0deg")}else el.style.transform=""}
  el.addEventListener("pointermove",mv);el.addEventListener("pointerleave",out);el.addEventListener("touchmove",mv,{passive:true});el.addEventListener("touchend",out);
}

/* ---------- files ---------- */
function renderFiles(){
  var h="",locked=[];
  D.f.forEach(function(f){
    var vis=f.L.filter(function(l){return l.a<=S.r});
    if(!vis.length){locked.push(f.L[0].a);return}
    var fresh=f.L.some(function(l){return isNew(l.a)});
    h+='<div class="doc rv"><span class="tab">'+chLabel(f.L[0].a)+'</span>'+(fresh?'<span class="new">جديد</span>':'')+'<h4>'+esc(f.n)+'</h4>';
    vis.forEach(function(l,j){h+=j?'<div class="lay"><small>'+chLabel(l.a)+'</small><p>'+esc(l.t)+'</p></div>':'<p>'+esc(l.t)+'</p>'});
    if(f.L.length>vis.length)h+='<div class="bars"><span style="width:72%"></span><span style="width:44%"></span></div>';
    h+='</div>';
  });
  locked.sort(function(a,b){return a-b});
  locked.slice(0,2).forEach(function(a){h+='<div class="doc sealed rv"><span class="tab">مختوم</span><div class="bars"><span style="width:80%"></span><span style="width:58%"></span><span style="width:34%"></span></div><p class="small muted">'+afterN(a)+'</p></div>'});
  if(locked.length>2)h+='<p class="muted small" style="text-align:center">و'+n2a(locked.length-2)+' ملفّات أخرى مختومة.</p>';
  $("#fList").innerHTML=h;observe();
}

/* ---------- questions ---------- */
function renderQ(){
  var open=[],solved=[];
  D.q.forEach(function(q){if(q.a>S.r)return;if(q.r!==null&&q.r<=S.r)solved.push(q);else open.push(q)});
  var h="";
  open.forEach(function(q){h+='<div class="qq rv"><span class="m">؟</span><div><span class="qt">'+esc(q.t)+'</span>'+(isNew(q.a)?' <span class="pill">جديد</span>':'')+'</div></div>'});
  if(solved.length){h+='<h2 class="sh" style="font-size:1.25em;margin:22px 0 10px">أُجيب عنها</h2>';
    solved.forEach(function(q){h+='<div class="qq solved rv"><span class="m">'+ico("check")+'</span><div><span class="qt">'+esc(q.t)+'</span><span class="ans">'+esc(q.x)+' <span class="muted small">('+chLabel(q.r)+')</span></span></div></div>'})}
  $("#qList").innerHTML=h||'<p class="muted">تبدأ الأسئلة من الورقة الأولى.</p>';
  $("#qSub").textContent=open.length?("أسئلة بلا جواب حتى الآن: "+n2a(open.length)):"";
  observe();
}

/* ---------- black file ---------- */
function renderBlack(){
  var el=$("#blackBox"),h;
  if(S.r<LAST){var left=LAST-S.r;
    el.innerHTML='<div class="black"><div class="seal lk">'+ico("lock")+'</div><h2>الملفّ الأسود</h2><p class="muted">مختومٌ بالشمع الأحمر. لا يُفتح إلّا بعد الصفحة الأخيرة.</p><div class="counter"><div><b>'+n2a(left)+'</b><span>فصول متبقّية</span></div><div><b>'+n2a(days(S.start))+'</b><span>يومًا في الشبكة</span></div></div></div>';return}
  if(!S.opened){
    el.innerHTML='<div class="black"><div class="seal" id="sealBtn" style="cursor:pointer">'+ico("lock")+'</div><h2>الملفّ الأسود</h2><p class="muted">أنهيت الجزء الأوّل. قبل أن تكسر الختم: هل قرأت السطر الأخير؟</p><button class="btn red" id="openBlack" style="width:100%;margin-top:10px">نعم، اكسر الختم</button></div>';
    $("#openBlack").onclick=$("#sealBtn").onclick=function(){S.opened=1;if(!S.done)S.done=Date.now();save();shot();renderBlack()};return}
  var B=D.b;
  h='<div class="black bf"><p class="small muted" style="text-align:center;margin:0">سرّيّ · الدفعة الثالثة</p><h2 style="text-align:center">الملفّ الأسود</h2>';
  h+='<h3>الدفعة الثالثة</h3><div class="bt">';
  B.batch.forEach(function(r){h+='<div class="'+(r[0]==="٠٩"?"hot":"")+'"><b>'+r[0]+'</b><span>'+esc(r[1])+'</span></div>'});
  h+='</div><h3>الأذرع</h3><p>'+esc(B.arms)+'</p><h3>الرأس</h3><p>'+esc(B.head)+'</p><h3>يوسف</h3><p>'+esc(B.youssef)+'</p><h3>آسر</h3><p>'+esc(B.aser)+'</p>';
  h+='<h3>ما زال مفتوحًا</h3><ul>'+D.q.filter(function(q){return q.r===null}).map(function(q){return '<li>'+esc(q.t)+'</li>'}).join("")+'</ul>';
  h+='<h3>رحلتك</h3><div class="counter"><div><b>'+n2a(days(S.start,S.done))+'</b><span>يوم قراءة</span></div><div><b>'+n2a(LAST)+'</b><span>فصلًا</span></div><div><b>'+n2a(D.p.length)+'</b><span>بطاقة</span></div></div>';
  h+='<h3>نظريّتك</h3><p class="small muted">مَن ٠٩؟ مَن الرأس؟ ولماذا اسم آسر في الصفحة الأخيرة؟ اكتب نظريّتك هنا؛ تُحفظ على هاتفك، ويمكنك أن ترسلها إلى الكاتب.</p><textarea id="theory" placeholder="أظنّ أنّ…"></textarea><div class="btns"><button class="btn ghost" id="copyTh">انسخ النظريّة</button><a class="btn" href="'+IG+'" target="_blank" rel="noopener">أرسلها على إنستغرام</a></div>';
  h+='<div style="text-align:center;margin-top:26px"><p class="small muted" style="margin:0">سلسلة الخَدَرْنَق</p><h2 style="font-size:1.5em">الجزء الثاني</h2><p class="muted">الخيط لم ينقطع. قريبًا.</p><a class="btn" href="'+IG+'" target="_blank" rel="noopener">تابِع لتكون أوّل من يعرف</a></div></div>';
  el.innerHTML=h;
  var ta=$("#theory");ta.value=S.theory||"";ta.oninput=function(){S.theory=ta.value;save()};
  $("#copyTh").onclick=function(){var t=ta.value.trim();if(!t){toast("اكتب شيئًا أوّلًا");return}
    var txt="نظريّتي عن «خلف عيون العنكبوت»:\n"+t;if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){toast("نُسخت")},function(){toast("تعذّر النسخ")});else toast("تعذّر النسخ")};
}

function renderBadges(){$$(".tabs button").forEach(function(b){b.classList.toggle("new",!!S.newTabs[b.getAttribute("data-tab")])})}
function renderAll(){renderTop();renderChapters();renderPeople();renderFiles();renderQ();renderBlack();renderBadges();updateFab()}

/* ---------- unlocking ---------- */
function collectNew(from,to){
  var out=[],faces=[];
  D.p.forEach(function(c){var nm=c.n.split("،")[0];
    if(c.at>from&&c.at<=to){faces.push(c);out.push({k:"people",i:"id",t:"بطاقة جديدة: "+nm})}
    else if(c.at<=to&&allLines(c).some(function(l){return l[0]>from&&l[0]<=to}))out.push({k:"people",i:"id",t:"سطر جديد في بطاقة "+nm});
    if(c.clear!==c.at&&c.clear>from&&c.clear<=to&&c.at<=from)faces.push(c);
  });
  D.f.forEach(function(f){var a=f.L.filter(function(l){return l.a>from&&l.a<=to});if(a.length)out.push({k:"files",i:"folder",t:(f.L[0].a>from?"ملفّ جديد: ":"إضافة إلى: ")+f.n})});
  D.q.forEach(function(q){if(q.a>from&&q.a<=to)out.push({k:"q",i:"q",t:"سؤال: "+q.t});if(q.r!==null&&q.r>from&&q.r<=to)out.push({k:"q",i:"check",t:"أُجيب: "+q.t})});
  return {items:out,faces:faces};
}
function setReached(n,quiet){
  var from=S.r;S.prev=Math.min(from,n);S.r=n;
  if(n>=LAST&&!S.done)S.done=Date.now();
  S.newTabs={};
  if(n>from){collectNew(from,n).items.forEach(function(o){S.newTabs[o.k]=1});if(n>=LAST)S.newTabs.black=1}
  save();renderAll();
  if(!quiet&&n>from)showUnlock(from,n);
}
function advance(){if(S.r<LAST){shot();setTimeout(function(){setReached(S.r+1)},380)}}
function shot(){var f=$("#flash");f.classList.remove("go");void f.offsetWidth;f.classList.add("go");var h=$("#hero");if(h){h.classList.remove("shot");void h.offsetWidth;h.classList.add("shot")}buzz([30,40,90]);if(window.__scene)window.__scene.pulse()}
function showUnlock(from,to){
  var r=collectNew(from,to);
  var h='<div class="unlock"><div class="big">'+(to===0?"✓":n2a(to))+'</div><h3 class="gold">'+(to-from===1?"أنهيت "+chLabel(to):"وصلت إلى "+chLabel(to))+'</h3>';
  if(to-from===1)h+='<p class="muted small">'+esc(D.ch[to].l)+'</p>';
  if(r.faces.length)h+='<div class="faces">'+r.faces.slice(0,6).map(function(c){return '<div><img src="'+img(c)+'" alt="">'+esc(c.n.split("،")[0].split(" ")[0])+'</div>'}).join("")+'</div>';
  if(r.items.length){h+='<ul>';r.items.slice(0,7).forEach(function(o,i){h+='<li style="animation-delay:'+(.35+i*.1)+'s">'+ico(o.i)+'<span>'+esc(o.t)+'</span></li>'});h+='</ul>';
    if(r.items.length>7)h+='<p class="small muted">و'+n2a(r.items.length-7)+' أخرى…</p>'}
  else h+='<p class="muted">لم ينفتح شيء هذه المرّة. لكنّ الخيط يشتدّ.</p>';
  h+=to>=LAST?'<button class="btn red" data-close data-go="black" style="width:100%">افتح الملفّ الأسود</button>':(r.faces.length?'<button class="btn" data-close data-go="people" style="width:100%">شاهد البطاقات</button>':'<button class="btn" data-close style="width:100%">تابع القراءة</button>');
  h+='</div>';
  sheet(h);
}

/* ---------- sheet ---------- */
function sheet(html){var ov=$("#ov");$("#sheet").innerHTML=html;$("#sheet").scrollTop=0;ov.classList.add("show");document.body.style.overflow="hidden";
  $$("[data-close]",ov).forEach(function(b){b.addEventListener("click",function(){closeSheet();var g=b.getAttribute("data-go");if(g)location.hash="#"+g})})}
function closeSheet(){$("#ov").classList.remove("show");document.body.style.overflow=""}
function buzz(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}

function picker(title,note,cb,closable){
  var h=(closable?'<button class="x" data-close aria-label="إغلاق">'+ico("x")+'</button>':'')+'<h3 class="gold" style="margin:0;font-size:1.4em">'+title+'</h3><p class="muted small">'+note+'</p><div class="picker">';
  h+='<button class="wide'+(S.r===-1?" sel":"")+'" data-n="-1">لم أبدأ بعد</button><button class="wide'+(S.r===0?" sel":"")+'" data-n="0">أنهيت التمهيد (الورقة ١٧)</button>';
  for(var i=1;i<=LAST;i++)h+='<button class="'+(S.r===i?"sel":"")+'" data-n="'+i+'">'+n2a(i)+'</button>';
  h+='</div><p class="small muted">الرقم هو آخر فصل أنهيته.</p>';
  sheet(h);
  $$(".picker button").forEach(function(b){b.onclick=function(){closeSheet();cb(+b.getAttribute("data-n"))}});
}
function gate(){
  sheet('<div class="unlock"><div class="seal" style="width:84px;height:84px;font-size:34px;margin:4px auto 10px">'+ico("web")+'</div><h3 class="gold" style="font-size:1.6em">مرحبًا بك في الشبكة</h3>'+
  '<p>هذه الصفحة رفيقة الكتاب لا بديلته. كلّما أنهيت فصلًا ضغطت «أنهيت»، فتنفتح لك بطاقات الشخصيات والملفّات والأسئلة بقدر ما قرأت. لا حرف يُكشف قبل وقته.</p>'+
  '<p class="muted small">وفي الصفحة الأخيرة، ملفٌّ أسود مختوم ينتظرك.</p><button class="btn" id="gGo" style="width:100%">أين وصلت؟</button></div>');
  $("#gGo").onclick=function(){picker("أين وصلت في الكتاب؟","اختر آخر ما أنهيته. يمكنك تغييره لاحقًا من الإعدادات.",function(n){S.start=Date.now();setReached(n,n<=0)})};
}
function settings(){
  sheet('<button class="x" data-close aria-label="إغلاق">'+ico("x")+'</button><h3 class="gold" style="margin:0 0 6px;font-size:1.4em">الإعدادات</h3>'+
  '<div class="set"><span>حجم الخطّ</span><div class="seg"><button id="fsM">أ−</button><button id="fsP">أ+</button></div></div>'+
  '<div class="set"><span>أين وصلت</span><button class="btn ghost" id="chg">غيّر الفصل</button></div>'+
  '<div class="set"><span>شارك الصفحة</span><button class="btn ghost" id="shr">'+ico("share")+'مشاركة</button></div>'+
  '<p class="small muted" style="margin-top:16px">كلّ شيء محفوظ على هاتفك فقط، بلا حساب ولا تسجيل.</p>');
  $("#fsM").onclick=function(){S.fs=Math.max(.85,+(S.fs-.1).toFixed(2));save();applyPrefs()};
  $("#fsP").onclick=function(){S.fs=Math.min(1.4,+(S.fs+.1).toFixed(2));save();applyPrefs()};
  $("#chg").onclick=function(){picker("أين وصلت؟","إن رجعت إلى الوراء، يُغلق ما بعده من جديد.",function(n){setReached(n)},true)};
  $("#shr").onclick=function(){var u=location.href.split("#")[0];if(navigator.share)navigator.share({title:"خلف عيون العنكبوت · رفيق القارئ",url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast("نُسخ الرابط")})};
}

/* ---------- reveal on scroll ---------- */
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px"}):null;
function observe(){$$(".rv:not(.in)").forEach(function(el,i){if(io){el.style.transitionDelay=Math.min(i%8,7)*45+"ms";io.observe(el)}else el.classList.add("in")})}

/* ---------- tabs ---------- */
function route(){
  var t=(location.hash||"#ch").slice(1);if(!document.getElementById("sec-"+t))t="ch";
  $$(".sec").forEach(function(s){s.classList.toggle("act",s.id==="sec-"+t)});
  $$(".tabs button").forEach(function(b){b.classList.toggle("act",b.getAttribute("data-tab")===t)});
  if(S.newTabs[t]){delete S.newTabs[t];save();renderBadges()}
  window.scrollTo(0,0);updateFab();observe();
}

/* hero parallax */
function parallax(){var hero=$("#hero");if(!hero)return;var im=hero.querySelector("img");
  addEventListener("pointermove",function(e){im.style.setProperty("--px",((e.clientX/innerWidth-.5)*-14)+"px");im.style.setProperty("--py",((e.clientY/innerHeight-.5)*-10)+"px")},{passive:true});
  addEventListener("deviceorientation",function(e){if(e.gamma==null)return;im.style.setProperty("--px",(Math.max(-1,Math.min(1,e.gamma/30))*-14)+"px")},{passive:true});}

document.addEventListener("DOMContentLoaded",function(){
  applyPrefs();renderAll();route();parallax();
  addEventListener("hashchange",route);
  $$(".tabs button").forEach(function(b){b.onclick=function(){buzz(8);location.hash="#"+b.getAttribute("data-tab")}});
  $("#ov").addEventListener("click",function(e){if(e.target.id==="ov")closeSheet()});
  $("#setBtn").onclick=settings;$("#fab").onclick=advance;$("#igLink").href=IG;
  if(firstVisit)gate();
});
})();
