/* المشهد الحيّ: لوحة الغلاف بعمق وحركة، ثم عيون العنكبوت. WebGL خام بلا مكتبات. */
const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const COMMON = `precision highp float;
uniform vec2 R;uniform float T;uniform sampler2D W;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.1)*.27+ns(p*4.1+3.7)*.15+ns(p*8.2)*.08;}
float ember(vec2 p,float s,float sp){p.y+=T*sp;p.x+=sin(p.y*1.7+T*.35)*.18;p*=s;vec2 i=floor(p),f=fract(p)-.5;float k=h1(i);
 vec2 o=(vec2(h1(i+3.1),h1(i+8.7))-.5)*.7;float d=length((f-o)*vec2(1.,.8));
 return step(.8,k)*smoothstep(.03+.035*h1(i+1.),.0,d)*(.45+.55*sin(T*(2.+k*5.)+k*40.));}
vec3 finish(vec3 c,vec2 s){c+=(h1(s*R+fract(T)*61.)-.5)*.035;return c;}`;

/* اللوحة: x = العمق، y = السماء، z = البرق */
const WORLD = COMMON + `
uniform sampler2D D;uniform vec3 cam;uniform vec2 ptr;uniform float shot,flash,dark;
void main(){
 vec2 s=gl_FragCoord.xy/R;vec2 v=vec2(s.x-.5,.5-s.y);
 float ar=R.x/R.y;vec2 uv=cam.xy+v*vec2(cam.z*ar/1.5094,cam.z);
 vec2 par=vec2(ptr.x*.013+(cam.x-.5)*.03,ptr.y*.006)*min(1.,.55/cam.z+.3);
 vec2 q=uv;for(int i=0;i<4;i++)q=uv+par*(texture2D(D,q).r-.3);
 q=clamp(q,.001,.999);
 vec3 m=texture2D(D,q).rgb;
 float fl=smoothstep(.700,.712,q.y),wet=fl*m.b,bolt=(1.-fl)*m.b;
 vec2 w=(vec2(fb(q*vec2(5.,7.)+1.),fb(q*vec2(5.,7.)+9.))-.47)*vec2(.05,.026);
 float p1=fract(T*.045),p2=fract(p1+.5);
 vec2 sk=w*m.g;
 vec2 rf=vec2((ns(vec2(q.x*70.,q.y*160.-T*1.1))-.5)*.0036*wet,0.);
 vec3 o=texture2D(W,q+rf).rgb,a=mix(o,texture2D(W,q+sk*p1).rgb,texture2D(D,q+sk*p1).g),b=mix(o,texture2D(W,q+sk*p2).rgb,texture2D(D,q+sk*p2).g);
 vec3 c=mix(a,b,abs(p1-.5)*2.);
 c=mix(o,c,m.g);
 float heat=fb(vec2(q.x*4.-T*.05,q.y*6.+T*.03));
 c*=mix(1.,.72+heat*.62,m.g);
 c+=c*bolt*(flash*2.6-.25)*1.2;
 c+=vec3(.55,.13,.05)*flash*m.g*(.25+heat)*.5;
 c+=c*fl*flash*.7;
 vec2 g=(q-vec2(.8745,.3825))*vec2(1.5094,1.);float gd=length(g);
 float fk=.75+.25*sin(T*31.)*sin(T*17.3);
 c+=vec3(1.,.42,.12)*exp(-gd*46.)*.55*fk;
 c+=vec3(1.,.55,.24)*shot*(exp(-gd*7.)*1.7+exp(-abs(g.y)*90.)*exp(-abs(g.x)*5.)*.9);
 c+=vec3(.9,.3,.1)*shot*fl*.35*exp(-abs(q.x-.87)*4.);
 vec2 e=v*vec2(ar,-1.)*2.+vec2(cam.x*2.5,-cam.y);
 float em=ember(e,3.2,-.13)+ember(e*1.3+4.,5.,-.2)*.8+ember(e*.8+9.,3.,-.1)*.8;
 c+=vec3(1.,.38,.1)*em*(1.-fl*.2);
 float pd=length((v-ptr*vec2(.5,-.5))*vec2(ar,1.));
 c+=c*exp(-pd*4.5)*.5;
 c*=1.-smoothstep(.35,.95,length(v*vec2(.9,1.05)))*.75;
 gl_FragColor=vec4(finish(c*(1.-dark),s),1.);
}`;

/* ثماني عيون كعيون العنكبوت القافز، تعكس سماء الغلاف وتتبع المؤشّر */
const EYES = COMMON + `
uniform vec2 gaze;uniform float open,scl,fade;
vec4 E(int i){
 if(i==0)return vec4(-.205,-.02,.182,0.);if(i==1)return vec4(.205,-.02,.182,.09);
 if(i==2)return vec4(-.49,.05,.104,.3);if(i==3)return vec4(.49,.05,.104,.36);
 if(i==4)return vec4(-.375,.245,.046,.52);if(i==5)return vec4(.375,.245,.046,.58);
 if(i==6)return vec4(-.575,.265,.078,.72);return vec4(.575,.265,.078,.8);}
void main(){
 vec2 s=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y*.92)*scl;
 p.y+=sin(T*.5)*.004-.07;
 vec3 c=vec3(0.),fur=vec3(0.);float near=9.,lit=0.;vec2 wb=(vec2(ns(p*13.),ns(p*13.+7.))-.5);
 for(int i=0;i<8;i++){vec4 e=E(i);vec2 d=p-e.xy;float r=length(d)/e.z;
  float o=smoothstep(e.w*.8,e.w*.8+.2,open);
  near=min(near,r-1.);
  lit+=o*exp(-max(r-1.,0.)*2.2)*.5;
  if(r>=1.&&r<4.5){
   float l=length(d),a=atan(d.x,-d.y)+wb.x*.16;float k=e.z/.18;
   float hr=ns(vec2(a*34.*sqrt(k)+e.x*50.,l*15.+wb.y*4.))*.62+ns(vec2(a*88.*sqrt(k)+e.x*20.,l*24.))*.5;
   hr=pow(hr,3.4);float up=.5+.5*dot(d/l,vec2(.2,-.97));
   fur+=mix(vec3(.10,.03,.022),vec3(.95,.27,.07),up*up*up)*hr*exp(-(r-1.)*1.7)*(.3+up)*o*1.9;
  }
  if(r<1.){
   vec3 n=vec3(d/e.z,sqrt(1.-r*r));
   vec2 lag=gaze-e.xy*.55;lag/=max(1.,length(lag)*1.25);
   lag+=.03*vec2(sin(T*.9+e.x*9.),cos(T*.7+e.y*9.));
   vec3 g=normalize(vec3(lag*.85,.85));
   float dp=dot(normalize(n+vec3(0.,0.,.25)),g);
   float pu=smoothstep(.945,.972,dp);
   float ir=smoothstep(.80,.95,dp)*(1.-pu);
   float an=atan(n.y-g.y,n.x-g.x);
   float st=.55+.45*ns(vec2(an*9.,dp*22.));
   vec3 k=vec3(.012,.004,.004);
   k+=mix(vec3(.30,.015,.005),vec3(1.,.36,.05),smoothstep(.80,.955,dp))*ir*st*.8;
   k*=1.-pu;
   vec3 rv=reflect(vec3(0.,0.,-1.),n);
   vec2 ru=vec2(.70+rv.x*.30,.50-rv.y*.46);
   vec3 rf=texture2D(W,clamp(ru,.01,.99)).rgb;
   float fr=.10+.9*pow(1.-n.z,2.6);
   k+=rf*rf*fr*1.9+rf*.10;
   vec3 lp=normalize(vec3(gaze*.7+vec2(-.25,.45),.8));
   float sp=pow(max(dot(rv,lp),0.),160.);
   k+=vec3(1.,.9,.78)*sp*1.5+vec3(1.,.5,.25)*pow(max(dot(rv,normalize(vec3(.5,-.35,.7))),0.),60.)*.35;
   k*=smoothstep(1.,.955,r);
   c+=k*o;
  }
 }
 if(near>0.){c+=fur*smoothstep(.0,.12,near)*(.45+.9*ns(p*6.+3.));c+=vec3(.9,.25,.06)*smoothstep(.06,.0,near)*min(lit,1.)*.07;}
 vec2 e=p*2.;c+=vec3(1.,.38,.1)*(ember(e,3.2,-.12)+ember(e+5.,5.,-.18)*.7)*.7*(.3+open);
 c*=1.-smoothstep(.45,1.15,length(s-.5)*1.45)*.8;
 gl_FragColor=vec4(finish(c*fade,s),1.);
}`;

const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

export async function startStage(cv,opt){
  const gl=cv.getContext("webgl",{antialias:false,alpha:false,powerPreference:"high-performance"});
  if(!gl)throw Error("no webgl");
  const hp=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!hp||!hp.precision)throw Error("low precision");
  const mk=fs=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
    gl.bindAttribLocation(p,0,"a");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
  const world=mk(WORLD),eyes=mk(EYES);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
  const tex=(n,im)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
    for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)};
  const[a,b]=await Promise.all([load(gl.getParameter(gl.MAX_TEXTURE_SIZE)<3072?"img/world-s.jpg":"img/world.webp"),load("img/depth.webp")]);
  tex(0,a);tex(1,b);

  let q=1,w=0,h=0;
  const size=()=>{const r=cv.getBoundingClientRect();const cap=Math.sqrt(1.9e6/(r.width*r.height));const d=Math.min(devicePixelRatio||1,2,cap)*q;w=Math.max(2,Math.round(r.width*d));h=Math.max(2,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
  size();addEventListener("resize",size);

  /* مسار الكاميرا: مركز x، مركز y، ارتفاع الكادر */
  const path=()=>{const ar=w/h,n=cl((1.85-ar)/.5);return ar<1.2
    ?[[0,.735,.5,1],[.5,.72,.5,.98],[1.35,.236,.6,.74],[2.3,.236,.62,.46],[3,.236,.6,.13]]
    :[[0,.72-.085*n,.515,.6+.06*n],[.5,.7-.065*n,.515,.62+.04*n],[1.35,.24,.56,.66],[2.3,.235,.62,.42],[3,.235,.6,.1]]};
  const camAt=p=>{const K=path();let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const A=K[i],B=K[i+1],t=ss(0,1,cl((p-A[0])/(B[0]-A[0])));
    const ar=w/h/1.5094;let z=Math.min(lerp(A[3],B[3],t),.97,.97/ar);const hx=z*ar/2+.012,hy=z/2+.004;
    return[cl(lerp(A[1],B[1],t),hx,1-hx),cl(lerp(A[2],B[2],t),hy,1-hy),z]};

  let P=0,px=0,py=0,tx=0,ty=0,shotT=-9,flT=5,last=0,slow=0,running=false,touched=0;
  const move=(x,y)=>{tx=x/innerWidth*2-1;ty=-(y/innerHeight*2-1);touched=performance.now()};
  addEventListener("pointermove",e=>move(e.clientX,e.clientY),{passive:true});
  addEventListener("pointerdown",e=>move(e.clientX,e.clientY),{passive:true});
  addEventListener("touchmove",e=>move(e.touches[0].clientX,e.touches[0].clientY),{passive:true});

  function render(t,p){
    const isE=p>2.92,S=isE?eyes:world,u=S.u;gl.viewport(0,0,w,h);gl.useProgram(S.p);
    gl.uniform2f(u.R,w,h);gl.uniform1f(u.T,t%600);gl.uniform1i(u.W,0);
    if(isE){gl.uniform2f(u.gaze,px*1.1,py*.9);gl.uniform1f(u.open,ss(2.95,4.15,p)*1.05);
      gl.uniform1f(u.scl,(w<h?1.18:1.22)*lerp(1.12,.96,ss(3,5,p)));gl.uniform1f(u.fade,ss(2.92,3.1,p)*(1-ss(4.75,5.15,p)))}
    else{const c=camAt(p),q2=t-shotT;gl.uniform1i(u.D,1);gl.uniform3f(u.cam,...c);gl.uniform2f(u.ptr,px,py);
      gl.uniform1f(u.shot,q2<0?0:Math.exp(-q2*4.2)*(q2<.04?q2/.04:1));
      const f=t-flT;gl.uniform1f(u.flash,f<0?0:Math.exp(-f*5)+(f>.16?Math.exp(-(f-.16)*3.4)*.8:0));
      gl.uniform1f(u.dark,ss(2.45,2.92,p))}
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function frame(ms){
    if(!running)return;const t=ms/1000,dt=Math.min(.05,t-last||.016);
    if(last&&t-last>.034&&t-last<.5){if(++slow>40&&q>.55){q*=.8;slow=0;size()}}else slow=Math.max(0,slow-.5);
    last=t;P=lerp(P,opt.progress(),1-Math.exp(-dt*7));
    if(ms-touched>4000&&matchMedia("(hover:none)").matches){tx=Math.sin(t*.45)*.7;ty=Math.sin(t*.31)*.4}
    const k=1-Math.exp(-dt*5);px=lerp(px,tx,k);py=lerp(py,ty,k);
    if(t>flT+2.2)flT=t+3+Math.random()*6;
    render(t,P);opt.onFrame&&opt.onFrame(P);requestAnimationFrame(frame);
  }
  return{
    run(on){if(on&&!running){running=true;last=0;requestAnimationFrame(frame)}else if(!on)running=false},
    fire(){shotT=performance.now()/1000;flT=shotT+.12},
    still(p,o={}){running=false;P=p;px=o.x||0;py=o.y||0;const t=o.t||20;shotT=t-(o.shot??9);flT=t-(o.flash??9);size();render(t,p);opt.onFrame&&opt.onFrame(p)}
  };
}
