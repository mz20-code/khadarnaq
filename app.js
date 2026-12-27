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
function unit(n,one,two,few,many){var m=n%100;return n===1?one:n===2?two:m>=3&&m<=10?few:many}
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
  if(S.r<0)hT.innerHTML='<span class="k">قبل أن تفتح الكتاب</span><h3>ادخل الشبكة</h3><p>كلّما أنهيت فصلًا، اضغط الزرّ في الأسفل، فتنفتح لك بطاقات الشخصيات واحدةً بعد أخرى. لا شيء يُكشف قبل وقته.</p>';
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
var ROLE={"الملك":["king","♚","القلب الذي تدور حوله اللعبة. إن سقط، انتهت."],"الوزير":["queen","♛","أقوى قطعة وأوسعها حركة، تصل إلى حيث تشاء."],"الرخّ":["rook","♜","حارس الأطراف، يمضي في خطوط مستقيمة لا يوقفه إلّا ما يعترضه."],"الفيل":["bishop","♝","يرى من بعيد ويتحرّك في الأقطار، قريبٌ من الأسرار."],"الحصان":["knight","♞","الوحيد الذي يقفز فوق الجميع، حركته لا يتوقّعها أحد."],"الجنديّ":["pawn","♟","يتقدّم أوّلًا ويُضحّى به أوّلًا، لكنّه قد يبلغ آخر الرقعة."]};
function roleOf(p){var k=Object.keys(ROLE).filter(function(r){return p.indexOf(r)===0})[0];return k?{k:k,g:ROLE[k][1],t:ROLE[k][2]}:null}
function sideOf(p){return p.indexOf("الأبيض")>-1?"w":p.indexOf("الأسود")>-1?"b":""}
function glyph(p){var r=roleOf(p);if(!r)return "";var w={"♚":"♔","♛":"♕","♜":"♖","♝":"♗","♞":"♘","♟":"♙"};return (sideOf(p)==="w"?w[r.g]:r.g)+"︎"}
/* r[3] و g2: قيمة أحدث تحلّ محلّ الأولى بعد فصلها، [الفصل، النصّ] */
function rowAts(c,r){var a=[r[2]==null?c.at:r[2]];if(r[3])a.push(r[3][0]);return a}
function cardAts(c){return c.idn.reduce(function(a,r){return a.concat(rowAts(c,r))},c.g2?[c.g2[0]]:[])}
function tagOf(c){return c.g2&&S.r>=c.g2[0]?c.g2[1]:c.g}
function firstName(c){return c.n.split("،")[0]}
function renderPeople(){
  var h="",open=0;
  D.p.forEach(function(c,i){
    var on=S.r>=c.at;if(on)open++;
    var fresh=on&&(isNew(c.at)||cardAts(c).some(isNew));
    var blur=S.r<c.clear;
    h+='<div class="fc rv'+(on?"":" off")+'" data-i="'+i+'"><div class="fi">'+
      '<div class="ff'+(blur?" blur":"")+'"><img loading="lazy" src="'+(on?img(c):"img/p/"+c.id+"-b.webp")+'" alt="">'+
      '<div class="top2"><span>بطاقة رقم '+c.no+'</span><i class="chip"></i></div>'+
      (fresh?'<span class="nw">'+(isNew(c.at)?"جديد":"تحديث")+'</span>':'')+
      (on?'<div class="bot"><b>'+esc(firstName(c))+'</b><small>«'+esc(tagOf(c))+'»</small><div class="mrz">'+mrz(c,1)+'</div></div><span class="tapme">'+ico("flip")+'</span><i class="holo"></i>'
         :'<div class="lockmsg">'+ico("lock")+'<span>'+afterN(c.at)+'</span></div>')+'</div>';
    if(on){
      var rows=c.idn.map(function(r){return r[3]&&S.r>=r[3][0]?[r[0],r[3][1],r[3][0]]:r}).filter(function(r){return ["العمر","المهنة","العمل","المدينة"].indexOf(r[0])>-1}).map(function(r){return r[0]==="المدينة"&&r[1].indexOf("،")>-1?[r[0],r[1].split("،")[0],r[2]]:r}).map(function(r){var at=r[2]==null?c.at:r[2];
        return at<=S.r?'<div class="row"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>':'<div class="row lk"><span>'+esc(r[0])+'</span><i class="redact"></i><small>'+afterN(at)+'</small></div>'}).join("");
      h+='<div class="fb"><div class="hd"><span>سلسلة الخدرنق · بطاقة رقم '+c.no+'</span><i class="chip"></i></div>'+
        '<h3>'+esc(firstName(c))+'</h3><div class="tg">«'+esc(tagOf(c))+'»</div>'+
        
        '<div class="rows">'+rows+'</div><div class="mrz">'+mrz(c,1)+'</div><span class="stamp">سرّيّ</span></div>';
    }
    h+='</div></div>';
  });
  $("#pGrid").innerHTML=h;
  $$("#pGrid .fc:not(.off)").forEach(function(el){el.onclick=function(){buzz(10);el.classList.toggle("flip")}});
  $("#pSub").textContent=open?("عدد البطاقات المفتوحة: "+n2a(open)+" من "+n2a(D.p.length)+". المس البطاقة لتقلبها."):"تنفتح البطاقات واحدة بعد أخرى مع القراءة.";
  observe();
}
/* 3D tilt on touch / mouse */
function tilt(el,strong){
  var m=strong?10:7;
  function mv(e){var r=el.getBoundingClientRect(),p=e.touches?e.touches[0]:e,x=(p.clientX-r.left)/r.width-.5,y=(p.clientY-r.top)/r.height-.5;
    if(strong){el.style.setProperty("--ry",(x*m*2)+"deg");el.style.setProperty("--rx",(-y*m*2)+"deg")}else el.style.transform="rotateY("+(x*m*2)+"deg) rotateX("+(-y*m*2)+"deg)"}
  function out(){if(strong){el.style.setProperty("--ry","0deg");el.style.setProperty("--rx","0deg")}else el.style.transform=""}
  el.addEventListener("pointermove",mv);el.addEventListener("pointerleave",out);el.addEventListener("touchmove",mv,{passive:true});el.addEventListener("touchend",out);
}

/* ---------- black file ---------- */
function mrow(k,v){return '<div class="mr"><span>'+k+'</span><b>'+v+'</b></div>'}
function mh(t){return '<div class="mh">'+t+'</div>'}
function note(t){return '<p class="nt">'+esc(t)+'</p>'}
function papers(){
  var P=[];
  P.push(['ملفّ مريض','يوسف','',mrow("العمر عند الإدخال","ثلاث ساعات")+mrow("الفحص العامّ","حديث الولادة، الحالة العامّة مستقرّة")+mrow("العينان","قزحيّة زرقاء في الجهتين")+mh("الانطباع")+note("لا شكوى حاليّة. يُراقَب.")]);
  P.push(['تقرير فحص حركيّ','يوسف','',mrow("بند الفحص","نمط المشي")+mrow("النتيجة","مطابق لنمط مشي كنان")+mh("المتابعة")+note("تتوقّف الآثار في منتصف الطريق، ولا يمكن تتبّعها أكثر.")+mh("التوصية")+note("إعادة الفحص.")]);
  P.push(['ملفّ مريض','آسر','',mrow("الشكوى","طنين في الأذن يوقظه من النوم، مع شعور جازم بوجود حريق")+mrow("الفحص اليدويّ","قبضة شديدة، يمسك الأشياء كأنّها ستهرب")+mh("الانطباع")+note("قلق ليليّ مزمن.")+mh("التوصية")+note("متابعة.")]);
  P.push(['تقرير ملاحظة سلوكيّة','آسر','',mrow("ملاحظة","يتعرّف عليه رجال لم يلتقوه، وينظرون إليه كأنّهم عرفوه صغيرًا")+mh("كلامه عند المقابلة")+'<div class="mq">«لست في ورقتي… أنت في ورقة غيري»</div>'+mh("الانطباع")+note("لا يوجد تشخيص مؤكّد.")]);
  P.push(['تقرير مجهول','الرأس','',mrow("الصورة","لا صورة، ولا وجه")+mrow("الصوت","هادئ، لا يمكن تحديد عمره")+mrow("العينان","زرقاوان، تلمعان بلا مصدر ضوء")+mh("ملاحظة مسجّلة")+'<div class="mq">«الشجرة التي تمدّ جذرًا نحو البئر تُقطع»</div>']);
  P.push(['موعد المراجعة','الجزء الثاني','fin','<p class="fu">الخيط لم ينقطع.</p><p class="fu s">كن أوّل من يعرف.</p><div style="text-align:center;margin-top:14px"><a class="btn" href="'+IG+'" target="_blank" rel="noopener">تابِع على إنستغرام</a></div>']);
  return P;
}
function paperHTML(p,i,fresh){var rot=((i*53)%7-3)*.6;
  var bar='';for(var k=0;k<34;k++)bar+='<i style="width:'+(1+(k*7)%3)+'px"></i>';
  return '<div class="paper med'+(fresh?" fresh":"")+(p[2]?" "+p[2]:"")+'" style="--rot:'+rot+'deg"><span class="clip"></span>'+
  '<div class="mhd"><svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor"/></svg><div><b>'+p[0]+'</b><small>سجلّ سرّيّ · رقم '+n2a(1000+i*37)+'</small></div></div>'+
  '<h3>'+esc(p[1])+'</h3>'+p[3]+'<div class="mbar">'+bar+'</div><span class="mstamp">سرّيّ</span></div>'}
function folderHTML(state,sub){
  return '<div class="folder '+state+'" id="folder"><div class="fback"></div><div class="fsheet"></div><div class="fsheet s2"></div><div class="fcover"><div class="emb"><svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width=".7"><circle cx="50" cy="50" r="6"/><circle cx="50" cy="50" r="14"/><circle cx="50" cy="50" r="23"/><circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="44"/><path d="M50 6V94M6 50H94M19 19L81 81M81 19L19 81"/></g></svg></div><h2>الملفّ الأسود</h2><div class="seal'+(state==="lock"?" lk":"")+'" id="sealBtn">'+ico("lock")+'</div>'+(sub||"")+'</div></div>';
}
function renderBlack(){
  var el=$("#blackBox");
  if(S.r<LAST){var left=LAST-S.r;
    el.innerHTML=folderHTML("lock",'<p class="fp">مختومٌ بالشمع الأحمر. لا يُفتح إلّا بعد الصفحة الأخيرة.</p><div class="counter"><div><b>'+n2a(left)+'</b><span>'+unit(left,"فصل متبقٍّ","فصلان متبقّيان","فصول متبقّية","فصلًا متبقّيًا")+'</span></div><div><b>'+n2a(days(S.start))+'</b><span>'+unit(days(S.start),"يوم","يومان","أيّام","يومًا")+' في الشبكة</span></div></div>');return}
  if(!S.opened){
    el.innerHTML=folderHTML("sealed",'<p class="fp">أنهيت الجزء الأوّل. المس الختم لتكسره.</p>');
    $("#folder").onclick=function(){buzz([20,30,60]);S.opened=1;S.bfDrawn=0;if(!S.done)S.done=Date.now();save();shot();renderBlack()};return}
  var P=papers(),n=Math.min(S.bfDrawn||0,P.length);
  var h=folderHTML("open")+'<p class="small muted" id="drawInfo" style="text-align:center;margin:0 0 12px"></p><div class="pile" id="pile">';
  for(var i=0;i<n;i++)h+=paperHTML(P[i],i,false);
  h+='</div>';
  el.innerHTML=h;bindPapers();
  function draw(){var k=S.bfDrawn||0;if(k>=P.length)return;buzz([14,20,30]);S.bfDrawn=k+1;save();
    var f=$("#folder");f.classList.remove("pulse");void f.offsetWidth;f.classList.add("pulse");
    $("#pile").insertAdjacentHTML("afterbegin",paperHTML(P[k],k,true));bindPapers();
    updInfo();
    var pp=$("#pile .paper");if(pp)setTimeout(function(){pp.scrollIntoView({behavior:"smooth",block:"center"})},350)}
  $("#folder").onclick=draw;updInfo();
}
function updInfo(){var el=$("#drawInfo");if(el)el.textContent=(S.bfDrawn||0)?n2a(S.bfDrawn)+" / "+n2a(papers().length):""}
function bindPapers(){
  $$("#pile .paper").forEach(function(p,i,all){p.style.zIndex=all.length-i;p.onclick=function(e){if(e.target.closest("textarea,a,button"))return;
    var top=$("#pile .paper:not(.back)");if(p!==top)return;
    p.classList.add("back");buzz(10);S.bfDrawn=Math.max(0,(S.bfDrawn||1)-1);save();updInfo();setTimeout(function(){p.style.display="none"},520)}});
  var ta=$("#theory");if(ta&&!ta._b){ta._b=1;ta.value=S.theory||"";ta.oninput=function(){S.theory=ta.value;save()};
    ta.onclick=function(e){e.stopPropagation()};
    $("#copyTh").onclick=function(){var t=ta.value.trim();if(!t){toast("اكتب شيئًا أوّلًا");return}
      var txt="نظريّتي عن «خلف عيون العنكبوت»:\n"+t;if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){toast("نُسخت")},function(){toast("تعذّر النسخ")});else toast("تعذّر النسخ")}}
}

function renderBadges(){$$(".tabs button").forEach(function(b){b.classList.toggle("new",!!S.newTabs[b.getAttribute("data-tab")])})}
function renderAll(){renderTop();renderChapters();renderPeople();renderBlack();renderBadges();updateFab()}

/* ---------- unlocking ---------- */
function collectNew(from,to){
  var out=[],faces=[];
  D.p.forEach(function(c){var nm=c.n.split("،")[0];
    if(c.at>from&&c.at<=to){faces.push(c);out.push({k:"people",i:"id",t:"بطاقة جديدة: "+nm})}
    else if(c.at<=to&&cardAts(c).some(function(q){return q>from&&q<=to}))out.push({k:"people",i:"id",t:"سطر جديد في بطاقة "+nm});
    if(c.clear!==c.at&&c.clear>from&&c.clear<=to&&c.at<=from)faces.push(c);
  });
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
  '<p>هذه الصفحة ترافق الكتاب ولا تحلّ محلّه. كلّما أنهيت فصلًا فاضغط «أنهيتُ»، فتنفتح لك بطاقات الشخصيات بقدر ما قرأت. لا حرف يُكشف قبل وقته.</p>'+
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
