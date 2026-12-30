(function(){
'use strict';
const el=id=>document.getElementById(id),zone=el('terrace'),main=el('scene'),sky=window.nightSky;
let canvas=el('river');
const reduce=!!(sky&&sky.reduced),pi=Math.PI,tau=2*pi;
const {sin,cos,atan2,min,max,hypot,sqrt,pow,exp}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),wrap=x=>atan2(sin(x),cos(x)),rad=pi/180;
const frame={x:0,y:0,z:0,ratio:1,sx:.4,sy:.83,eye:[0,1.66,.2],view:new Float32Array(9)};
const look={yaw:0,pitch:.101,zoom:1};
const goal={yaw:0,pitch:.101,zoom:1};
let W=0,H=0,dpr=1,quality=1,canvasWidth=0,canvasHeight=0;
let art=[],renderer=null,active=false,prepared=false,raf=0,time=0,prev=0,slow=0,showUntil=0;
let seed=4326532;
const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
const range=(l,h)=>l+random()*(h-l);
function camera(){
  const yaw=look.yaw,pitch=look.pitch,s=sin(yaw),c=cos(yaw),p=sin(pitch),q=cos(pitch);
  const view=frame.view;
  view.set([c,0,-s,-s*p,q,-c*p,q*s,p,q*c]);
  const neck=.157+(look.zoom-1)*.13;
  frame.eye=[s*neck,1.65+.023*p,c*neck];
  frame.ratio=W/H;
  frame.sy=clamp(.864-.204*clamp((W/H-.54)/.94,0,1),.61,.864)/look.zoom;
  frame.sx=frame.sy*frame.ratio;
}
function direction(x,y){
  const u=(2*x/W-1)*frame.sx,v=(1-2*y/H)*frame.sy,m=frame.view;
  return [m[0]*u+m[3]*v+m[6],m[1]*u+m[4]*v+m[7],m[2]*u+m[5]*v+m[8]];
}
function project(x,y,z){
  const m=frame.view,e=frame.eye;x-=e[0];y-=e[1];z-=e[2];
  const d=x*m[6]+y*m[7]+z*m[8];
  if(d<.1)return null;
  return [(1+(x*m[0]+y*m[1]+z*m[2])/d/frame.sx)*W*.5,(1-(x*m[3]+y*m[4]+z*m[5])/d/frame.sy)*H*.5,d];
}
function fit(){
  if(!active)return;
  W=Math.max(1,zone.clientWidth);H=Math.max(1,zone.clientHeight);
  dpr=quality*min(renderer&&renderer.name==='canvas'?1.65:2.4,window.devicePixelRatio||1,sqrt(2280000/(W*H)));
  canvasWidth=Math.round(W*dpr);canvasHeight=Math.round(H*dpr);
  if(canvas.width!==canvasWidth||canvas.height!==canvasHeight){canvas.width=canvasWidth;canvas.height=canvasHeight;}
  camera();
}
const lightPos=new Float32Array(16),lightColor=new Float32Array(12);
const dots=new Float32Array(7*56000),edges=new Float32Array(7*88000);
let nd=0,ne=0;
function dot(x,y,z,s,r,g,b){
  if(nd+7>dots.length)return;
  dots[nd++]=x;dots[nd++]=y;dots[nd++]=z;dots[nd++]=r;dots[nd++]=g;dots[nd++]=b;dots[nd++]=s;
}
function tip(x,y,z,r,g,b){
  if(ne+7>edges.length)return;
  edges[ne++]=x;edges[ne++]=y;edges[ne++]=z;edges[ne++]=r;edges[ne++]=g;edges[ne++]=b;edges[ne++]=1;
}

function makeDeck(){
  const opaque=[],panes=[],lamps=[];
  const radial=a=>[sin(a),0,cos(a)];
  function point(a,r,h){return [sin(a)*r,h,cos(a)*r];}
  function vtx(p,n,m){const d=(m===1||m===5)?panes:opaque;d.push(...p,...n,m);}
  function quad(a,b,c,d,n,m){
    vtx(a,n,m);vtx(b,n,m);vtx(c,n,m);vtx(a,n,m);vtx(c,n,m);vtx(d,n,m);
  }
  function box(a,x,r,y,w,depth,h,m){
    const sx=cos(a),sz=-sin(a),rx=sin(a),rz=cos(a);
    function p(i,j,k){return [(x+i*w)*sx+(r+j*depth)*rx,y+k*h,(x+i*w)*sz+(r+j*depth)*rz];}
    for(const t of [-.5,.5]){
      const q=t*2;
      quad(p(t,-.5,-.5),p(t,.5,-.5),p(t,.5,.5),p(t,-.5,.5),[q*sx,0,q*sz],m);
      quad(p(-.5,t,-.5),p(.5,t,-.5),p(.5,t,.5),p(-.5,t,.5),[q*rx,0,q*rz],m);
      quad(p(-.5,-.5,t),p(.5,-.5,t),p(.5,.5,t),p(-.5,.5,t),[0,q,0],m);
    }
  }
  function tube(a,r,y,radius,height,m,num=16){
    const cx=sin(a)*r,cz=cos(a)*r;
    for(let j=0;j<num;j++){
      const t=tau*j/num,t1=tau*(j+1)/num;
      const a0=[cx+sin(t)*radius,y,cz+cos(t)*radius],b=[cx+sin(t1)*radius,y,cz+cos(t1)*radius];
      const c=[b[0],y+height,b[2]],d=[a0[0],y+height,a0[2]];
      const n=radial(t),n1=radial(t1);
      vtx(a0,n,m);vtx(b,n1,m);vtx(c,n1,m);vtx(c,n1,m);vtx(d,n,m);vtx(a0,n,m);
      vtx([cx,y+height,cz],[0,1,0],m);vtx(c,[0,1,0],m);vtx(d,[0,1,0],m);
    }
  }
  function rail(r,y,rw,rh,m,steps=16){
    const pos=(a,j)=>point(a,r+rw*cos(j),y+rh*sin(j));
    const normal=(a,j)=>[sin(a)*cos(j),sin(j)*rw/rh,cos(a)*cos(j)];
    for(let i=0;i<120;i++){
      const a=i*tau/120,b=(i+1)*tau/120;
      for(let j=0;j<steps;j++){
        const f=tau*j/steps,g=tau*(j+1)/steps;
        const A=pos(a,f),B=pos(b,f),C=pos(b,g),D=pos(a,g);
        const na=normal(a,f),nb=normal(b,f),nc=normal(b,g),nd=normal(a,g);
        vtx(A,na,m);vtx(B,nb,m);vtx(C,nc,m);vtx(A,na,m);vtx(C,nc,m);vtx(D,nd,m);
      }
    }
  }
  for(let j=0;j<120;j++){
    const a=j*tau/120,b=(j+1)*tau/120;
    vtx([0,0,0],[0,1,0],0);vtx(point(a,3.4,0),[0,1,0],0);vtx(point(b,3.4,0),[0,1,0],0);
    quad(point(a,3.09,0),point(b,3.09,0),point(b,3.09,.12),point(a,3.09,.12),radial(a+Math.PI),4);
    quad(point(a,3.09,.12),point(b,3.09,.12),point(b,3.345,.12),point(a,3.345,.12),[0,1,0],2);
  }
  rail(3.29,1.069,.055,.038,6,20);
  rail(3.29,1.022,.041,.018,2,8);
  rail(3.29,1.001,.029,.006,3,6);
  rail(3.215,.148,.064,.03,2,8);
  rail(3.087,.117,.009,.01,6,8);
  rail(3.081,.079,.009,.007,3,6);
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12,mid=i*tau/12,L=3.29* Math.cos(Math.PI/12),w=2*3.29*sin(Math.PI/12)-.047;
    // Two separate glass leaves per rail span with ground edges.
    for(let side of [-1,1]){
      const x=side*(w/4+.003);
      box(mid,x,L,.58,w/2-.006,.007,.855,1);
      box(mid,x,L-.006,.184,w/2-.006,.007,.006,5);
      box(mid,x,L-.006,.965,w/2-.006,.008,.005,5);
    }
    box(mid,0,L-.002,.583,.005,.008,.83,5);
    tube(a,3.29,.127,.073,.046,6);
    tube(a,3.29,.173,.051,.043,2);
    tube(a,3.29,.216,.037,.749,2);
    tube(a,3.29,.963,.05,.063,6);
    tube(a,3.29,.958,.05,.008,3);
    box(a,0,3.251,.595,.018,.024,.695,6);
    box(a,0,3.232,.595,.006,.015,.647,3);
    for(const y of [.274,.902]){
      box(a,0,3.28,y,.183,.065,.041,6);
      box(a,0,3.245,y,.133,.018,.029,2);
    }
    for(const y of [.195,.942])lamps.push([3.224*sin(a),y,3.224*cos(a)]);
    for(let j=-1;j<2;j++) lamps.push(point(mid+.135*j,3.056,.082));
  }
  return {opaque:new Float32Array(opaque),panes:new Float32Array(panes),lamps};
}

// Turned metal, silk lanterns and pendant tassels. All measurements are in metres.
function makeLanterns(){
  const verts=[];
  function triangle(a,b,c,na,nb,nc,k){
    verts.push(...a,...na,k,...b,...nb,k,...c,...nc,k);
  }
  function band(x,y,z,r0,r1,h,k,n=20,n0=0,n1=0){
    for(let i=0;i<n;i++){
      const f=i*tau/n,g=(i+1)*tau/n;
      const a=[x+r0*sin(f),y,z+r0*cos(f)],b=[x+r0*sin(g),y,z+r0*cos(g)];
      const c=[x+r1*sin(g),y+h,z+r1*cos(g)],d=[x+r1*sin(f),y+h,z+r1*cos(f)];
      const normal=(a,b)=>[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
      const A=normal(f,n0),B=normal(g,n0),C=normal(g,n1),D=normal(f,n1);
      triangle(a,b,c,A,B,C,k);triangle(a,c,d,A,C,D,k);
    }
  }
  function ellipsoid(x,y,z,r,h,k,n=28,layers=12){
    for(let j=0;j<layers;j++){
      const a=(j/layers-.5)*pi,b=((j+1)/layers-.5)*pi;
      band(x,y+sin(a)*h,z,r*cos(a),r*cos(b),h*(sin(b)-sin(a)),k,n,a,b);
    }
  }
  function wire(a,b,r,k){
    const v=b.map((x,i)=>x-a[i]),l=hypot(...v);
    const [x,y,z]=v.map(c=>c/l),d=hypot(x,z)||1;
    const R=d===1&&x===0&&z===0?[1,0,0]:[z/d,0,-x/d];
    const U=[y*R[2],z*R[0]-x*R[2],-y*R[0]];
    const normal=t=>R.map((c,i)=>c*cos(t)+U[i]*sin(t));
    const offset=(p,n)=>p.map((q,i)=>q+r*n[i]);
    for(let i=0;i<6;i++){
      const p=normal(i*tau/6),q=normal((i+1)*tau/6);
      const A=offset(a,p),B=offset(a,q),C=offset(b,q),D=offset(b,p);
      triangle(A,B,C,p,q,q,k);triangle(A,C,D,p,q,p,k);
    }
  }
  function lantern(x,y,z,r,top){
    const h=r*.84;
    wire([x,y+h,z],[x,top,z],r*.021,8);
    ellipsoid(x,y,z,r,h,7,36,15);
    for(let s of [-1,1]){
      band(x,y+s*h*.957-h*.06,z,r*.354,r*.354,h*.125,8);
      band(x,y+s*h*.94-h*.016,z,r*.37,r*.37,h*.032,10);
    }
    const bot=y-h*1.06;
    band(x,bot-h*.38,z,r*.043,r*.043,h*.41,8);
    ellipsoid(x,bot-h*.22,z,r*.104,r*.10,8,12,6);
    band(x,bot-h*.92,z,r*.153,r*.091,h*.61,9);
    band(x,bot-h*.44,z,r*.111,r*.111,h*.054,10);
  }
  for(const side of [-1,1]){
    const a=.632*side,r=1.85;
    const x=sin(a)*r,z=cos(a)*r;
    band(x,0,z,.091,.064,2.75,2,20);
    band(x,2.75,z,.064,.116,.116,8);
    band(x,2.86,z,.113,.050,.13,2);
    ellipsoid(x,3.013,z,.052,.062,8,16,8);
    for(const y of [.12,.21,.89,1.35,1.76,2.22,2.68,2.745]){
      const b=.097-y*.009;
      band(x,y,z,b,b,.011,8);
      band(x,y+.026,z,b,b,.004,10);
    }
    const bx=side*.552,bz=1.691;
    wire([x,2.85,z],[x,3.68,z],.019,2);
    wire([x,3.68,z],[bx,3.54,bz],.012,8);
    wire([bx,3.54,bz],[0,3.498,1.75],.005,8);
    for(let i=0;i<7;i++)ellipsoid(bx*i/7,3.48+.042*i/7,1.75-.059*i/7,.012,.018,10,7,3);
    lantern(bx,side===1?2.056:2.014,bz,.082,3.54);
    lantern(x+side*.174,2.383,z,.125,2.873);
    wire([x,2.875,z],[x+side*.174,2.873,z],.014,8);
    let last=[x,2.83,z];
    for(let i=1;i<=39;i++){
      const a=side*(.632+i*.0601),r=1.85+i*.034;
      const pt=[sin(a)*r,2.847-.22*sin(i*.24),cos(a)*r];
      wire(last,pt,.0042,2);
      if(i%6===3)lantern(pt[0],pt[1]-.287,pt[2],.111,pt[1]);
      else ellipsoid(pt[0],pt[1]-.011,pt[2],.012,.02,10,8,4);
      last=pt;
    }
  }
  return new Float32Array(verts);
}

// A river launch, modelled in metres in its own local coordinate system.
function makeFerry(){
  const a=[];
  const vertex=(v,col)=>a.push(...v,...col,0);
  function plane(p,q,r,s,c){
    vertex(p,c);vertex(q,c);vertex(r,c);vertex(p,c);vertex(r,c);vertex(s,c);
  }
  function box(x,y,z,l,h,w,c){
    const b=x+l,d=y+h,f=z+w;
    plane([x,y,z],[b,y,z],[b,d,z],[x,d,z],c);
    plane([x,d,z],[x,d,f],[b,d,f],[b,d,z],c.map(v=>v*.62));
    plane([b,y,z],[b,y,f],[b,d,f],[b,d,z],c.map(v=>v*.78));
    plane([x,y,z],[x,y,f],[x,d,f],[x,d,z],c.map(v=>v*.53));
  }
  const white=[.74,.7,.62],black=[.024,.036,.088],chrome=[.34,.44,.56],amber=[1,.67,.22],gold=[1,.92,.66],ice=[.25,.73,.96];
  const hull=[[-16,3.7],[-11,4.2],[8,4.2],[12,3.5],[15,1.8],[17,0]];
  for(let i=1;i<hull.length;i++){
    const [x,r]=hull[i-1],[u,t]=hull[i];
    function panel(start,end,col){
      function p(xx,rr,f){return [xx*(.83+.17*f),1.97*f,-rr*(.8+f*.2)];}
      plane(p(x,r,start),p(u,t,start),p(u,t,end),p(x,r,end),col);
    }
    panel(-.1,.28,black);panel(.28,.43,ice);panel(.43,.83,chrome);
    panel(.83,.96,white);panel(.96,1.,gold);
    plane([x,2,-r],[x,2,r],[u,2,t],[u,2,-t],black);
  }
  for(let k=0;k<2;k++){
    const y=2+k*2.36,start=k?-11.8:-14,end=k?7:10,z=k?-3.08:-3.68;
    box(start,y,z,end-start,2.35,-z*2,white);
    box(start-.17,y+.18,z-.05,end-start+.31,1.85,.13,black);
    for(let j=start+.21;j<end-1.26;j+=1.46){
      box(j,y+.46,z-.09,1.13,1.35,.1,(Math.floor(j*10)%5===0)?[.46,.29,.19]:[1,.72,.36]);
      box(j,y+1.48,z-.11,1.13,.27,.05,gold);
    }
    box(start-.65,y+2.11,z-.36,end-start+1.19,.31,-z*2+.5,white);
    box(start-.67,y+2.27,z-.4,end-start+1.24,.16,-z*2+.68,gold);
    box(start-.12,y+.08,z-.25,end-start+.35,.1,.37,amber);
    for(let j=-15;j<(k?8:11);j+=1.63)box(j,y+.02,z-.41,.067,.78,.067,chrome);
    box(-15,y+.79,z-.41,k?23:26,.065,.068,white);
  }
  box(.1,6.8,-2.08,5.5,1.5,4.16,white);
  box(.42,7.23,-2.12,5,.79,.18,black);
  box(-.4,8.36,-2.42,6.6,.18,4.84,gold);
  box(-4.9,6.72,-.94,1.85,1.57,1.88,black);box(-4.9,7.45,-.97,1.85,.38,1.93,[.84,.16,.15]);
  box(2.6,8.41,0,.11,1.82,.12,chrome);box(2.41,10.25,-.12,.49,.34,.31,[1,.17,.14]);
  for(let j=-11;j<7;j+=.97)box(j,6.95+.013*(j+6)*(j+6),-2.65,.242,.26,.2,gold);
  return new Float32Array(a);
}

function makePrograms(gl){
  const worldVS='attribute vec2 p;varying vec2 screen;void main(){screen=p;gl_Position=vec4(p,0.,1.);}';
  const projection=[
    'precision highp float;attribute vec3 p,normalIn;attribute float kind;',
    'uniform vec3 eye;uniform mat3 view;uniform vec2 fov;',
    'vec4 projectWorld(vec3 v){vec3 r=(v-eye)*view;return vec4(r.xy/fov,r.z*1.00001-0.065,r.z);}'
  ].join('\n');
  const deckVS=projection+'varying vec3 normal,surface;varying float mat;void main(){normal=normalIn;surface=p;mat=kind;gl_Position=projectWorld(p);}';
  const sparkVS=projection+'varying vec3 tint;uniform float dpi;void main(){gl_Position=projectWorld(p);gl_PointSize=min(255.,kind*dpi);tint=normalIn;}';
  const pointFS='precision highp float;varying vec3 tint;void main(){vec2 u=gl_PointCoord*2.-1.;float k=dot(u,u);float amp=max(0.,1.-k);gl_FragColor=vec4(tint*amp*amp*(.22+.78*exp(-k*10.)),1.);}';
  const lineFS='precision highp float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}';
  const boatVS=projection+'varying vec3 tint;uniform vec2 heading;uniform float moment;void main(){vec2 q=(197.+p.z)*heading+p.x*vec2(heading.y,-heading.x);float y=p.y-14.+.072*sin(moment*1.5)+p.x*.005*sin(moment*1.34);gl_Position=projectWorld(vec3(q.x,y,q.y));tint=normalIn*.87+vec3(.073,.069,.102);}';
  const uniforms=['eye','view','fov','atlas','grain','moment','lights[0]','tints[0]','dpi','heading','guests'];
  function compile(kind,str){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,str);gl.compileShader(shader);
    return shader;
  }
  function build(v,f){
    const p=gl.createProgram();
    const vs=compile(gl.VERTEX_SHADER,v),fs=compile(gl.FRAGMENT_SHADER,f);
    gl.attachShader(p,vs);gl.attachShader(p,fs);
    ['p','normalIn','kind'].forEach((name,i)=>gl.bindAttribLocation(p,i,name));
    gl.linkProgram(p);
    gl.deleteShader(vs);gl.deleteShader(fs);
    return {p,u:{}};
  }
  const world=build(worldVS,"precision highp float;\nuniform mat3 view;\nuniform vec2 fov;\nuniform vec2 heading;\nuniform vec3 eye;\nuniform sampler2D atlas,grain;\nuniform vec4 lights[4];\nuniform vec3 tints[4];\nuniform float moment;\nvarying vec2 screen;\nconst float side=0.636619772;\nconst float pi=3.14159265;\n\nvec3 backdrop(float slot,float u,float h){\n  slot=mod(slot,4.);\n  float coast=slot<.5?.825:(slot<1.5?.505:(slot<2.5?.619:.522));\n  float ratio=slot<.5?.557:(slot<1.5?.75:(slot<2.5?.747:.732));\n  if(slot>.5)u=slot<1.5?.237+.757*u:(slot<2.5?.135+.738*u:.015+.832*u);\n  float row=coast-h/ratio;\n  if(slot>.5&&row>.84)row=.84+.158*(1.-exp(-6.33*(row-.84)));\n  row=clamp(row,.002,.998);\n  vec3 c=texture2D(atlas,vec2(clamp(u,.001,.999),(slot+row)*.25),-16.).rgb;\n  if(h>.219){\n    vec3 high=mix(vec3(.016,.049,.17),vec3(.002,.009,.052),smoothstep(.36,1.48,h));\n    float fade=smoothstep(coast*ratio-.085,coast*ratio-.002,h);\n    c=mix(c,high,fade);\n  }\n  if(slot>.5)c*=1.-.73*smoothstep(.23,.665,-h);\n  return c;\n}\nvec3 landscape(float a,float h){\n  float z=a*side+.5;\n  float u=fract(z), slot=floor(z);\n  float t=.034;\n  vec3 c=backdrop(slot,u*(1.-2.*t)+t,h);\n  if (u<t)c=mix(backdrop(slot-1.,u*(1.-2.*t)+1.-t,h),c,smoothstep(-t,t,u));\n  if (u>1.-t)c=mix(c,backdrop(slot+1.,(u-1.)*(1.-2.*t)+t,h),smoothstep(1.-t,1.+t,u));\n  return c;\n}\nvoid main(){\n  vec3 ray=normalize(view*vec3(screen*fov,1.));\n  float d=max(.00001,length(ray.xz)),slope=ray.y/d;\n  vec2 v=ray.xz/d;\n  float a=atan(v.x,v.y);\n  float h=slope+.022;\n  float wave=0.;\n  float s=-h;\n  vec3 c;\n  if(h>=0.||abs(a)>.815){\n    c=landscape(a,h);\n    if(h>.38){\n      vec3 moonDir=normalize(vec3(-.56,.72,-.62));\n      float m=distance(moonDir,ray);\n      c+=vec3(.23,.32,.53)*exp(-m*12.);\n      c+=vec3(.96,.94,.81)*(1.-smoothstep(.031,.033,m));\n      c+=vec3(.4,.47,.58)*exp(-60.*abs(.032-m));\n    }\n  }else{\n    // Water samples use the actual ray/river intersection, so ripples remain anchored while looking around.\n    vec2 p=v*(15.65/(s+.022));\n    vec2 w=p*.0024;\n    float l=log(1.+s*17.);\n    vec2 tm=vec2(moment*.004,moment*.005);\n    vec2 n=texture2D(grain,w*.32+tm).rg+texture2D(grain,w*.95-tm).gb-1.;\n    float fine=texture2D(grain,vec2(a*.31830989,l*.82)+tm).x-.5;\n    float jitter=n.x*.28+n.y*.18+fine*.88;\n    wave=clamp(.43+n.y*.17+jitter*.54,0.,1.);\n    float depth=1.-exp(-s*7.);\n    float theta=a+(.0005+depth*.012)*jitter;\n    float z=max(.0003,s*(1.+n.y*.13)+fine*.032*depth);\n    float q=clamp(1.-exp(-z*6.8)+jitter*depth*.14,.003,.99);\n    vec3 textureWater=landscape(theta,-.092*q);\n    vec3 mirror=landscape(theta+.004*n.y,clamp(z+jitter*(.018+depth*.26),.003,.58));\n    c=mix(textureWater*(.9+.31*jitter),mirror*(.57+wave*.41),.09+smoothstep(.035,.36,s)*.34);\n    c=mix(c,vec3(.008,.028,.081)+vec3(.04,.08,.14)*wave*wave,.08+.80*smoothstep(.08,.8,s));\n    c+=max(vec3(0.),textureWater-.36)*pow(wave,5.)*.67*(1.-smoothstep(.2,1.,s));\n    if(dot(v,heading)>.89){\n      vec2 local=vec2(dot(p,vec2(heading.y,-heading.x)),dot(p,heading)-197.);\n      float dx=local.x,dy=abs(local.y);\n      float trail=smoothstep(-81.,-8.,dx)*(1.-smoothstep(-9.,12.,dx));\n      float depthWave=dy-max(0.,(10.-dx)*.16)-2.;\n      c+=vec3(.48,.67,.86)*trail*exp(-.56*abs(depthWave))*(.14+wave*.82);\n      c*=1.-.66*(1.-smoothstep(14.,18.,abs(dx)))*(1.-smoothstep(2.,9.,dy));\n      float lengthAlong=dot(v,vec2(heading.y,-heading.x))*197.+jitter*3.;\n      float shine=(1.-smoothstep(11.,16.,abs(lengthAlong)))*smoothstep(.055,.059,s)*exp(-max(0.,s-.06)*23.);\n      c+=vec3(1.,.57,.14)*shine*wave*wave*1.74;\n    }\n  }\n  for(int i=0;i<4;i++){\n    vec4 b=lights[i];\n    if(b.w<.002) continue;\n    vec3 bdir=normalize(b.xyz);\n    if(h>=0.||abs(a)>.815){\n      vec3 diff=ray-bdir;\n      float k=dot(diff,diff);\n      c+=tints[i]*b.w*(.072/(1.+18.*k)+.32/(1.+435.*k));\n    }else{\n      vec2 offset=v-normalize(b.xz);\n      float k=dot(offset,offset);\n      float light=.9/(1.+k*1350.)+.37/(1.+k*104.);\n      c+=tints[i]*b.w*light*(.025+pow(wave,4.))*(.46+.54*exp(-abs(s-b.y/length(b.xz))*4.));\n    }\n  }\n  gl_FragColor=vec4(c,1.);\n}\n"),deck=build(deckVS,"precision highp float;\nvarying vec3 surface,normal;\nvarying float mat;\nuniform vec3 eye;\nuniform sampler2D grain,atlas;\nuniform vec4 lights[4];\nuniform vec3 tints[4];\nuniform float moment;\nconst float tau=6.2831853;\nvec3 imageReflection(vec3 ray){\n  float z=atan(ray.x,ray.z)*.63661977+.5;\n  float v=clamp(.802-ray.y*1.83,.012,.988);\n  vec3 col=texture2D(atlas,vec2(fract(z),(mod(floor(z),4.)+v)*.25),1.9).rgb;\n  return col;\n}\nvoid main(){\n  vec3 N=normalize(normal),V=normalize(eye-surface);\n  vec3 R=reflect(-V,N);\n  float r=length(surface.xz),a=atan(surface.x,surface.z);\n  vec3 c=vec3(0.);\n  float alpha=1.;\n  vec3 illumination=vec3(0.);\n  for(int i=0;i<4;i++){\n    vec4 b=lights[i];if (b.w<.001) continue;vec3 d=normalize(b.xyz);\n    illumination+=tints[i]*b.w*(max(dot(N,d),0.)*.12+pow(max(0.,dot(R,d)),24.)*.84+.055);\n  }\n  vec3 gold=vec3(1.,.64,.25);\n  float span=abs(fract(a*1.9098593)-.5)*2.;\n  float lamp=1./(1.+pow((1.-span)*8.,2.));\n  if(mat>9.5){\n    c=vec3(1.,.86,.48);\n  }else if(mat>8.5){\n    float ang=atan(N.x,N.z);\n    c=vec3(.87,.051,.016)*(.73+.23*cos(ang*28.))+.074*illumination;\n  }else if(mat>7.5){\n    float glint=pow(max(0.,dot(R,normalize(vec3(-.47,.32,.72)))),12.);\n    c=vec3(.97,.61,.18)*(.35+.73*abs(dot(V,N)))+vec3(.9,.72,.26)*glint+illumination*.16;\n  }else if(mat>6.5){\n    float angle=atan(N.x,N.z);\n    float core=max(0.,dot(N,V));\n    float cap=abs(N.y);\n    float lines=pow(.5+.5*cos(16.*angle),18.);\n    float silk=.96+.06*cos(16.*angle)+.036*sin(surface.y*1200.);\n    c=mix(vec3(.54,.006,.013),vec3(1.18,.112,.033),pow(core,.46))*silk;\n    c+=vec3(.32,.75,.34)*pow(core,12.)*.39;\n    c+=vec3(.10,.52,.19)*max(lines*.79,1.-smoothstep(.003,.022,abs(cap-.826)));\n    c*=1.-.5*smoothstep(.78,1.,cap);\n    c+=illumination*.125;\n  }else if(mat<.5){\n    // Dark slate tile deck, brass inlay and pools of warm light under each stanchion.\n    vec2 p=surface.xz;\n    vec2 cell=fract(p*vec2(1.65,.805));\n    float joint=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)*1.8);\n    float ao=1.-.76*exp(-abs(r-3.06)*12.);\n    float tile=.84+.25*texture2D(grain,floor(p*vec2(1.65,.805))*.273).r;\n    float stone=texture2D(grain,p*.52).r*.65+texture2D(grain,p*.035).g*.35;\n    vec3 c0=vec3(.055,.081,.139)+vec3(.062,.065,.073)*stone;\n    float fresnel=pow(1.-V.y,2.);\n    c=(c0+vec3(.07,.10,.16)*fresnel+illumination*.56)*tile;\n    c+=gold*exp(-max(0.,3.02-r)*5.)*(.27+lamp*1.08)*(.63+stone);\n    c+=gold*(.70+.1*stone)*lamp*exp(-abs(3.-r)*1.65)*.23;\n    c*=ao*(.32+.68*smoothstep(.001,.006,joint));\n    float brass=min(min(abs(r-2.31),abs(r-2.35)),min(abs(r-1.04),abs(r-.99)));\n    float star=abs(fract(a*1.27324+.5)-.5);\n    float edge=abs(.18+.8*pow(max(0.,1.-star*2.),2.8)-r);\n    float notches=step(.913,r)*step(r,.967)*step(.87,fract(a*15.27887));\n    float rays=(1.-smoothstep(.003,.009,edge))*step(r,1.);\n    float symbol=max(max(rays,notches),1.-smoothstep(.001,.006,brass));\n    c=mix(c,vec3(.61,.414,.214)*(.65+.3*stone)+illumination*.4,symbol);\n  }else if(mat<1.5){\n    // Laminated blue glass, grazing-angle reflections, LED spill at the edges.\n    float y=surface.y;\n    float f=pow(1.-abs(dot(N,V)),2.4);\n    vec3 reflection=imageReflection(R);\n    float seam=pow(span,66.);\n    float glow=exp(-abs(y-.12)*8.)+.51*exp(-abs(y-.989)*20.);\n    c=vec3(.014,.081,.167)+reflection*.58+illumination*.50+gold*glow*.74+vec3(.41,.57,.72)*seam;\n    alpha=clamp(.134+.53*f+.28*glow+.27*seam,.1,.68);\n    if(abs(a)>.789){\n      float wave=.365+.096*sin(24.*a)+.054*sin(48.*a);\n      float curve=.5+.5*cos(132.*(y-wave));\n      float filigree=pow(curve,8.)*(1.-smoothstep(.12,.49,y-wave));\n      vec3 red=vec3(.415,.039,.048)*(.64+.35*y+.08*cos(a*125.));\n      c=red+gold*(.33*glow+.37*filigree)+illumination*.33;\n      alpha=.94;\n    }\n  }else if(mat<2.5||mat>5.5){\n    float bright=step(5.5,mat);\n    float f=pow(1.-abs(dot(N,V)),3.);\n    float y=R.y;\n    vec3 chrome=imageReflection(R);\n    float high=exp(-95.*abs(y-.38))+.5*exp(-50.*abs(y+.28))+.67*exp(-66.*abs(y-.035));\n    vec3 bands=vec3(.035,.05,.091)+vec3(.34,.43,.62)*pow(max(0.,y),3.);\n    bands+=vec3(.88,.57,.25)*(.35+.68*lamp)*exp(-9.*abs(y+.55));\n    float sheen=pow(max(0.,dot(R,normalize(vec3(.36,.47,-.77)))),48.);\n    c=(.17+.25*bright)*chrome+(.52+bright*.36)*bands+(.18+.45*bright)*illumination;\n    c+=vec3(.96,.74,.49)*(high+sheen)*(.5+bright*.5)+vec3(.35,.41,.6)*f;\n    if(bright>.5)c=c*vec3(1.,.84,.6)+vec3(.17,.091,.035);\n    if(surface.y<.19)c+=gold*.18*lamp;\n  }else if(mat<3.5){\n    c=vec3(1.,.819,.494)+.10*illumination;\n  }else if(mat<4.5){\n    c=vec3(.027,.039,.068)+max(0.,N.y)*vec3(.10,.137,.19)+illumination*.26;\n    c+=gold*exp(-abs(surface.y-.07)*33.)*.43;\n  }else{\n    c=vec3(.50,.70,.94);\n    alpha=.42;\n  }\n  gl_FragColor=vec4(c,alpha);\n}\n"),people=build(worldVS,"precision highp float;\nuniform mat3 view;\nuniform vec2 fov;\nuniform vec3 eye;\nuniform sampler2D guests;\nuniform vec4 lights[4];\nuniform vec3 tints[4];\nvarying vec2 screen;\nvoid main(){\n  vec3 ray=normalize(view*vec3(screen*fov,1.));\n  // Intersect a cylindrical foreground spanning the two groups either side of the steps.\n  vec2 dir=normalize(ray.xz);\n  float a=dot(dir,eye.xz),distance=sqrt(1.85*1.85-dot(eye.xz,eye.xz)+a*a)-a;\n  vec2 hit=eye.xz+distance*dir;\n  float phi=atan(hit.x,hit.y);\n  float h=eye.y+ray.y*distance/max(.00001,length(ray.xz));\n  float u=(abs(phi)-.062)/1.14;\n  if(phi>0.)u+=.026*sin(u*6.283);\n  if(u<.001||u>.50||h>1.98||h<-.08)discard;\n  float f=(2.045-h)/1.27;\n  float v=f<.726?f:.726+.273*(1.-exp(-3.7*(f-.726)));\n  vec4 t=texture2D(guests,vec2(.5+sign(phi)*u,v));\n  if(t.a<.003)discard;\n  vec3 bounce=vec3(0.);\n  for(int i=0;i<4;i++){\n    vec4 l=lights[i];\n    if(l.w>.003)bounce+=l.w*tints[i]*(.2+.8*max(0.,dot(dir,normalize(l.xz))));\n  }\n  vec3 col=t.rgb*vec3(.82,.78,.87)+vec3(.012,.016,.046);\n  col+=bounce*(t.rgb*.097+vec3(.020,.012,.012))*smoothstep(.44,1.98,h);\n  col*=.48+.52*smoothstep(.02,.95,h);\n  float fade=smoothstep(.0,.22,h);\n  gl_FragColor=vec4(col,t.a*fade);\n}\n");
  const streak=build(sparkVS,lineFS),spark=build(sparkVS,pointFS),boat=build(boatVS,lineFS);
  return {world,deck,people,streak,spark,boat,uniforms,gl};
}
function getGPU(gl){
  const {world,deck,people,streak,spark,boat,uniforms}=programs&&programs.gl===gl?programs:makePrograms(gl);
  programs=null;
  for(const {p,u} of [world,deck,people,streak,spark,boat]){
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    for(const x of uniforms)u[x]=gl.getUniformLocation(p,x);
  }
  function bind(prog){
    const u=prog.u;
    gl.useProgram(prog.p);
    gl.uniform3fv(u.eye,frame.eye);gl.uniformMatrix3fv(u.view,false,frame.view);
    gl.uniform2f(u.fov,frame.sx,frame.sy);gl.uniform1f(u.moment,time%4096);
    gl.uniform1i(u.atlas,0);gl.uniform1i(u.grain,1);gl.uniform1i(u.guests,2);
    gl.uniform4fv(u['lights[0]'],lightPos);gl.uniform3fv(u['tints[0]'],lightColor);
    gl.uniform1f(u.dpi,dpr*sqrt(look.zoom));
    if(u.heading!==null){
      const bearing=.112+time*.017;
      gl.uniform2f(u.heading,sin(bearing),cos(bearing));
    }
  }
  function texture(i,wrapMode){
    const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrapMode);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrapMode);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===0?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    return tex;
  }
  const atlas=document.createElement('canvas');
  const size=min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  atlas.width=atlas.height=size;
  const c=atlas.getContext('2d',{alpha:false});c.imageSmoothingQuality='high';
  art.slice(0,4).forEach((im,i)=>c.drawImage(im,0,i*size/4,size,size/4));
  texture(0,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.generateMipmap(gl.TEXTURE_2D);
  atlas.width=atlas.height=1;
  const noise=new Uint8Array(256*256*4);
  for(let j=0;j<noise.length;j++)noise[j]=Math.random()*256;
  texture(1,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,noise);
  texture(2,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art[4]);
  const model=stagedDeck||makeDeck();
  function buf(array,live){
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,live?array.byteLength:array,live?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    return b;
  }
  const fsq=buf(new Float32Array([-1,-1,3,-1,-1,3]));
  const rail=buf(model.opaque),glass=buf(model.panes);
  const ornaments=stagedLights||makeLanterns(),festival=buf(ornaments);
  const hull=stagedFerry||makeFerry(),vessel=buf(hull);
  stagedDeck=stagedLights=stagedFerry=null;
  const trails=buf(edges,true),sparkles=buf(dots,true);
  function attrs(b){
    gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(2,1,gl.FLOAT,false,28,24);
  }
  const lamps=model.lamps;
  const opaqueCount=model.opaque.length/7,paneCount=model.panes.length/7;
  function paint(){
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);bind(world);
    gl.bindBuffer(gl.ARRAY_BUFFER,fsq);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    if(ne>0){
      bind(streak);attrs(trails);gl.bufferSubData(gl.ARRAY_BUFFER,0,edges.subarray(0,ne));
      gl.drawArrays(gl.LINES,0,Math.floor(ne/14)*2);
    }
    const number=nd/7;
    const angle=.112+time*.017,hs=sin(angle),hc=cos(angle);
    if(hc>.59){
    for(let j=-12;j<=8;j+=2){
      const x=192*hs+j*hc,z=192*hc-j*hs;
      dot(x,-10.5,z,13*sqrt(look.zoom),.265,.137,.032);
      if(j>-12)dot(x,-8.3,z,12*sqrt(look.zoom),.264,.17,.051);
    }
    dot(196*hs+2.5*hc,-3.76,196*hc-2.5*hs,8,.87,.08,.02);
    }
    for(const [x,y,z] of lamps){
      dot(x,y,z,62,.11,.048,.009);dot(x,y,z,14,.42,.23,.088);
    }
    bind(spark);attrs(sparkles);gl.bufferSubData(gl.ARRAY_BUFFER,0,dots.subarray(0,nd));
    gl.drawArrays(gl.POINTS,0,number);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
    if(hc>.59){bind(boat);attrs(vessel);gl.drawArrays(gl.TRIANGLES,0,hull.length/7);}
    bind(deck);attrs(rail);gl.drawArrays(gl.TRIANGLES,0,opaqueCount);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);attrs(glass);gl.drawArrays(gl.TRIANGLES,0,paneCount);
    gl.blendFunc(gl.ONE,gl.ONE);bind(spark);attrs(sparkles);gl.drawArrays(gl.POINTS,number,nd/7-number);
    if(Math.abs(wrap(look.yaw))<2.36){
      gl.disable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);bind(people);
      gl.bindBuffer(gl.ARRAY_BUFFER,fsq);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
    }
    gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    bind(deck);attrs(festival);gl.drawArrays(gl.TRIANGLES,0,ornaments.length/7);
  }
  return {paint,name:'webgl',triangles:(opaqueCount+paneCount+hull.length/7+ornaments.length/7)/3};
}

// The firework lettering is made from individual stars. Store their target
// positions in the direction of the original launch, so the viewer can pan away.
const inscription='HAPPY NEW YEAR';
let opening=null,glyphs=null;
const ease=x=>{const t=clamp(x,0,1);return t*t*(3-2*t);};
function typeStars(){
  if(glyphs)return glyphs;
  const tile=document.createElement('canvas');tile.width=256;tile.height=224;
  const cv=tile.getContext('2d',{willReadFrequently:true});
  cv.font='bold 176px "Times New Roman", "Noto Serif", Georgia, serif';
  cv.textBaseline='alphabetic';cv.fillStyle='#fff';cv.textAlign='center';
  const map={};
  for(const ch of new Set(inscription.replace(/ /g,''))){
    cv.clearRect(0,0,256,224);cv.fillText(ch,128,186);
    const d=cv.getImageData(0,0,256,224).data;
    let x0=256,x1=0,y0=224,y1=0;
    for(let y=0;y<224;y++)for(let x=0;x<256;x++)if(d[(y*256+x)*4+3]>120){
      x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1);
    }
    const r=y1-y0+1,width=(x1-x0+1)/r,samples=[];
    const isOn=(x,y)=>d[(Math.round(y)*256+Math.round(x))*4+3]>108;
    const step=r/30;
    for(let j=0;j<30;j++){
      const v=(j+.46)*step+y0;
      for(let u=x0+step*(j%2?.7:.22);u<=x1+1;u+=step){
        if(!isOn(u,v))continue;
        const edge=!(isOn(u-step,v)&&isOn(u+step,v)&&isOn(u,v-step)&&isOn(u,v+step));
        samples.push([(u-x0)/r+range(-.011,.011),(v-y0)/r+range(-.011,.011),edge]);
      }
    }
    map[ch]={width,samples};
  }
  tile.width=tile.height=1;glyphs=map;return map;
}
function stageSpace(yaw){
  const s=sin(yaw),c=cos(yaw),p=sin(.098),q=cos(.098);
  const sy=.864-.204*clamp((W/H-.54)/.94,0,1),sx=sy*W/H;
  return {yaw,s,c,p,q,sy,sx,w:W,h:H};
}
function stageRay(a,u,v){
  const x=(2*u-1)*a.sx,y=(1-2*v)*a.sy;
  return [a.c*x+a.s*(a.q-y*a.p),a.p+a.q*y,-a.s*x+a.c*(a.q-y*a.p)];
}
function lettering(stage){
  const letters=typeStars(),stars=[];
  const single=W/H>1.05;
  const center=single?.18:clamp(.203+(W/H-.46)*.035,.19,.218);
  const tracking=single?.125:.142;
  const advance=ch=>ch===' '?.44:letters[ch].width+tracking;
  const measure=str=>[...str].reduce((n,ch)=>n+advance(ch),-tracking);
  function line(str,size,targetY,tag){
    const total=measure(str)*size;
    let left=(W-total)*.5;
    for(const ch of str){
      if(ch!==' '){
        const shape=letters[ch];
        const originX=(left+shape.width*size*.5-W*.5)*.22;
        for(const sample of shape.samples){
          const x=left+sample[0]*size-W*.5,y=targetY+(sample[1]-.5)*size;
          const seed=range(0,1),edge=sample[2];
          const depth=range(235,257),a=range(0,tau),drag=range(.35,2.1);
          const ignition=.74+tag*.12+Math.abs(x)/(total*.5)*.098+seed*.092;
          stars.push({x,y,ox:originX,oy:center*H+tag*3,seed,edge,
            depth,phase:a,speed:range(5,15),size:clamp(size/40,.85,1.55),
            on:ignition,off:5.21+range(-.09,.69)+tag*.12,
            dx:cos(a)*drag*size*.88+x*.14,dy:sin(a)*drag*size*.79,
            fall:size*range(1.45,2.9)});
        }
      }
      left+=advance(ch)*size;
    }
  }
  {
    const low=min(.838*W/measure('NEW YEAR'),H*(single?.056:.049)),top=min(low*1.19,H*.068);
    line('HAPPY',top,center*H-low*.72,0);
    line('NEW YEAR',low,center*H+top*.72,1);
  }
  stage.stars=stars;stage.center=center;stage.single=single;
}
function spray(stage,t){
  if(t<.66||t>7.74)return;
  const s=stage.s,c=stage.c,p=stage.p,q=stage.q,basis=stage.sy*2/stage.h;
  const small=renderer.name!=='webgl',lite=quality<.85||small;
  const scale=stage.single?H/625:W/425;
  const base=clamp(scale,.83,1.52);
  let index=0;
  for(const star of stage.stars){
    index++;
    const life=t-star.on;
    if(life<0)continue;
    const fall=max(0,t-star.off),fade=1-ease((fall-.15)/(.75+star.seed*.88));
    if(fade<.003)continue;
    const mix=1-pow(max(0,1-life/(.64+.21*star.seed)),3.2);
    const drift=fall*(1.32-.26*fall),tail=1-mix;
    const pulse=sin(star.phase+star.speed*t);
    const x=star.ox+(star.x-star.ox)*mix+star.dx*(drift+.048*tail)+pulse*.21;
    const y=star.oy+(star.y-star.oy)*mix+star.dy*(drift+.046*tail)+star.fall*fall*fall+cos(star.phase+t*2)*.34;
    const depth=star.depth,rate=basis*depth,px=x*rate,py=(stage.h*.5-y)*rate;
    const forward=q*depth-p*py+.157;
    const X=s*forward+c*px,Y=1.652+p*depth+q*py,Z=c*forward-s*px;
    const hot=(.86+.23*pulse+.37*star.seed)*(star.edge?1.06:.86);
    const lum=fade*hot*min(1,.2+life*5.8);
    const w=base*(star.edge?4.15:3.52)*(.89+.28*star.seed)*min(1,star.size);
    const gold=.53+star.seed*.28;
    dot(X,Y,Z,w,lum*1.48,lum*(gold+.14),lum*(.26+star.seed*.2));
    if(!lite&&index%3===0)dot(X,Y,Z,13*base,lum*.153,lum*.067,lum*.008);
    if(!lite&&index%20===1){
      const twinkle=pow(max(0,pulse),9)*fade;
      if(twinkle>.04){
        dot(X,Y,Z,17*base,twinkle*.93,twinkle*.62,twinkle*.27);
        if(index%3===0){
          const d=rate*base*rangeStable(index)*twinkle;
          tip(X-c*d,Y,Z+s*d,0,0,0);tip(X,Y,Z,.97,.89,.56);
          tip(X+c*d,Y,Z-s*d,0,0,0);tip(X,Y,Z,.97,.89,.56);
          tip(X,Y-d*1.34,Z,0,0,0);tip(X,Y,Z,.94,.79,.41);
          tip(X,Y+d*1.34,Z,0,0,0);tip(X,Y,Z,.94,.79,.41);
        }
      }
    }
    if(index%(lite?9:4)===0&&(tail>.025||fall>.025)){
      const width=rate*(fall>.025?.065:.145);
      const vx=width*(fall>.025?star.dx:(star.x-star.ox)*tail);
      const vy=width*(fall>.025?star.dy+star.fall*fall*2:(star.y-star.oy)*tail);
      tip(X,Y,Z,lum*.67,lum*.37,lum*.14);tip(X-c*vx,Y+vy,Z+s*vx,0,0,0);
    }
    if(index%(lite?23:9)===0&&mix>.9&&fall<.18){
      const a=(t*.71+star.seed*11)%1,b=fade*(1-a)*.72;
      const r=a*star.dx*.078*rate;
      dot(X+r*c,Y-a*a*star.fall*.23*rate,Z-r*s,base*3.26,b,b*.61,b*.24);
    }
  }
}
function rangeStable(index){return 3.6+(index%13)*.33;}
function goldenFan(stage,t){
  if(t>1.42)return;
  const narrow=!stage.single,total=narrow?7:11;
  for(let j=0;j<total;j++){
    const f=(j/(total-1)-.5)*2;
    const age=t+.19-.13*Math.abs(f),travel=1.002-.077*Math.abs(f);
    for(let k=0;k<38;k++){
      const a=(age-.0125*k)/travel;if(a<0||a>1)continue;
      const x=.5+f*(.06+(narrow?.153:.22)*a)+sin(j*9+.87*k)*k*.00032;
      const y=stage.center+(.551-stage.center)*pow(1-a,1.54)+.018*f*f;
      const ray=stageRay(stage,x,y),r=240;
      const b=exp(-k*.076);
      if(k===0){
        dot(ray[0]*r,ray[1]*r+1.65,ray[2]*r,28,.93,.35,.094);
        dot(ray[0]*r,ray[1]*r+1.65,ray[2]*r,10,2.35,2.04,1.51);
      }
      dot(ray[0]*r,ray[1]*r+1.65,ray[2]*r,5,b*1.5,b*.83,b*.25);
    }
  }
}

let launchSequence=0;
function groupShow(a){
  const single=a.single;
  const events=[];
  function cue(t,x,y,r,kind,tint,opening=false){
    events.push({t,x,y,r:single?r*.51:r,kind,tint,opening});
  }
  function sides(t,x,y,r,c,d,k=2,offset=.09){
    cue(t,x,y,r,k,c);cue(t+offset,1-x,y+.012,r*.98,k,d);
  }
  if(!reduce){
    sides(-.49,single?.143:.164,.258,.221,0,1,2);
    sides(-.18,single?.325:.34,.361,.107,2,3,0);
    sides(.31,.067,.105,.141,3,0,0);
    sides(.82,.091,.356,.167,1,2,2);
    sides(1.17,.064,.139,.115,0,3,2);
    sides(1.65,single?.372:.35,single?.344:.383,.094,2,1,0);
    sides(2.12,.107,.342,.156,0,1,2);
    sides(2.56,.105,.097,.125,4,0,0);
    cue(2.81,.49,.367,.115,1,3);
    sides(3.24,.19,.346,.113,2,0,0);
    sides(3.62,.052,.177,.149,1,3,2);
    sides(4.07,.258,single?.345:.38,.111,3,4,0);
    sides(4.62,.115,.328,.15,0,1,2);
    sides(4.89,.129,.097,.122,2,0,1);
    sides(5.34,.061,.244,.147,4,3,0);
    sides(5.94,.29,.342,.156,0,1,2);
    sides(6.27,.177,.167,.192,1,2,2);
    cue(6.56,.50,.213,.297,2,0);
    sides(6.94,.055,.314,.128,0,3,0);
    sides(7.26,.312,.14,.154,3,1,0);
    sides(7.57,.17,.36,.151,0,0,2);
    cue(7.82,.51,.305,.166,3,1);
  }else{
    cue(-.6,.15,.344,.153,0,0);cue(-.41,.85,.34,.142,0,1);
  }
  return events.sort((a,b)=>a.t-b.t);
}
function finale(manual=false){
  if(!active)return;
  if(manual){
    pts.clear();speedX=speedY=0;
    goal.yaw=look.yaw;goal.pitch=.098;goal.zoom=1;
    if(reduce)Object.assign(look,goal);
  }
  const yaw=look.yaw;
  camera();shows=[];
  const a=opening=stageSpace(yaw);
  if(stagedShow&&stagedShow.stars&&stagedShow.w===W&&stagedShow.h===H)Object.assign(a,{stars:stagedShow.stars,center:stagedShow.center,single:stagedShow.single});
  else lettering(a);
  stagedShow=null;a.events=groupShow(a);a.begin=time-.68;a.idx=0;
  a.salute=false;a.sideBurst=0;nextShow=time+8.05;showUntil=time+14;
  const button=el('replay');
  if(!reduce&&button.animate)button.animate([{transform:'scale(.92)'},{transform:'scale(1)'}],{duration:360});
  
  start();
}
function runOpening(){
  if(!opening)return;
  const a=opening;
  if(a.w!==W||a.h!==H){Object.assign(a,stageSpace(a.yaw));lettering(a);}
  const t=time-a.begin;
  if(!reduce&&Math.abs(wrap(look.yaw-a.yaw))>.64&&t>=a.sideBurst){
    launch(.25,.153,.126,0,2,.46);
    launch(.74,.213,.132,1,0,.63);
    launch(.512,.109,.12,2,0,1.12);
    a.sideBurst=t+1.43;
  }
  if(t>8.04){opening=null;return;}
  while(a.idx<a.events.length&&t>=a.events[a.idx].t-.78){
    const e=a.events[a.idx++];
    if(t-e.t<3.16)launch(e.x,e.y,e.r,e.tint,e.kind,e.t-t,a);
  }
  if(!reduce)goldenFan(a,t);
  if(reduce||t<7.75)spray(a,reduce?2.6:t);
  if(t>.74&&t<1.75&&!reduce){
    const ray=stageRay(a,.5,a.center),b=exp(-6*(t-.74));
    dot(ray[0]*245,ray[1]*245+1.65,ray[2]*245,192,b*1.4,b*.81,b*.26);
  }
}
function continuousShow(){
  const n=launchSequence++,wide=W/H>1.05;
  const left=range(.09,.268),right=range(.734,.914);
  const dy=range(.02,.12),hi=range(.132,.228);
  const sz=wide?.56:1;
  const tone=[0,1,2,3,4,0,1,2][n%8];
  const phase=n%4;
  launch(left,phase%2?hi:.322,sz*range(.145,.213),tone,phase%2?2:0,.68);
  launch(right,phase%2?.317:hi,sz*range(.142,.215),[2,0,1,4,0,3,2,0][n%8],phase%2?0:2,.81+dy);
  launch(range(.372,.635),phase===2?.32:range(.142,.276),sz*range(.173,.25),n%3?0:3,phase===2?1:2,1.095);
  if(n%2===0)launch(range(.317,.691),.388,sz*.103,phase===0?1:5,0,1.217);
  if(n%3===1)launch(range(.366,.685),.116,sz*.123,(tone+2)%6,0,1.42);
  nextShow=time+range(.89,1.23);
}

const stars=Array.from({length:2260},()=>{
  const a=random()*tau,h=range(.243,1.53),r=cos(h)*1690;
  return [sin(a)*r,sin(h)*1690,cos(a)*r,range(.14,.82),range(.3,3),random()*tau];
});
const schemes=[
[[1,.64,.24],[1,.88,.59],[1,.35,.08]],
[[1,.27,.29],[1,.75,.47],[1,.21,.44]],
[[.26,.72,1],[.82,.94,1],[.32,.39,1]],
[[1,.8,.53],[1,.96,.84],[1,.44,.19]],
[[.81,.42,1],[1,.69,.85],[.37,.74,1]],
[[.29,1,.77],[1,.95,.62],[.15,.53,1]]
];
let shows=[],nextShow=0,burstIndex=0;
function launch(u,v,scale,palette,form,start=.84,stage=null){
  const p=stage?stageRay(stage,u,v):direction(u*W,v*H),len=hypot(p[0],p[2])||.01;
  const ang=atan2(p[0],p[2]);
  const dist=range(187,360);
  const up=clamp(p[1]/len,.135,3.9);
  const y=1.65+up*dist, x=dist*sin(ang),z=dist*cos(ang);
  const radius=clamp((stage?stage.sx:frame.sx)*2*scale,.046,.30)*(dist/sqrt(1+up*up))*(1+up*.67);
  const sparks=[],n=reduce?65:scale*(W>H?1.65:1)<.135?115:form===1?185:245;
  const rotate=range(0,tau);const colors=schemes[palette];
  for(let i=0;i<n;i++){
    const f=(i+.5)/n,phi=2.3999632*i+rotate,theta=f*tau;
    const sz=1-2*f,q=sqrt(1-sz*sz);
    let dx=cos(phi)*q,dy=sin(phi)*q,dz=sz;
    let magnitude=range(.85,1.04);
    if(form===1){
      const k=theta+rotate;
      dx=cos(k)*cos(ang)-sin(ang)*sin(k)*.19;
      dz=-cos(k)*sin(ang)-cos(ang)*sin(k)*.19;
      dy=sin(k);magnitude=range(.976,1.014);
    }else if(form===3){
      const s=sin(theta),c=cos(theta);
      dx=s*s*s*cos(ang);dz=-s*s*s*sin(ang);
      dy=(13*c-5*cos(2*theta)-2*cos(3*theta)-cos(4*theta)+2)*.061;
      magnitude=range(.947,1.04);
    }
    if(i%5===0&&form!==3)magnitude*=range(.28,.63);
    if(form===2)magnitude*=range(.72,1.04);
    const color=colors[i%5===0?1:i%6===3?2:0];
    const v=radius*magnitude;
    sparks.push({x:dx*v,y:dy*v,z:dz*v,c:color,
      die:range(.72,1.1)*(form===2?2.8:form===1?1.63:2.06),speed:range(2.25,2.83)*(form===2?.83:1),phase:random()*tau,hot:range(.56,1.24)});
  }
  if(shows.length>=19)shows.shift();
  shows.push({x,y,z,dist,a:ang,radius,sparks,form,palette,life:time+start,travel:.78,lit:start<=0,played:start<=0,
    g:radius*(form===2?.159:form===3?.067:.133),w:range(-.04,.05)*radius});
}
function ignite(x=.5,y=.245){
  if(!active||!prepared)return;
  if(look.pitch<-.29){goal.pitch=.13;goal.zoom=1;}
  if(sky)sky.lift();
  const pick=burstIndex++%6;
  launch(x,y,frame.ratio>1?.128:.253,[0,1,2,3,4,5][pick],[2,3,1,0,2,0][pick],.58);
  if(!reduce){
    launch(clamp(x-.17,.08,.92),min(.4,y+.098),.108,(pick+2)%6,0,1.005);
    launch(clamp(x+.23,.08,.92),min(.4,y+.042),.14,(pick+1)%6,2,1.31);
  }
  if(!opening)nextShow=min(nextShow,time+.92);
  start();
}
function fireworks(){
  nd=0;ne=0;lightPos.fill(0);lightColor.fill(0);
  let k=0;
  const m=frame.view;
  for(let i=0;i<stars.length;i++){
    const s=stars[i];if(s[0]*m[6]+s[1]*m[7]+s[2]*m[8]<330)continue;
    let lum=s[3]*(.71+.28*sin(s[5]+time*s[4]));
    dot(s[0],s[1],s[2],1.4+lum*2.8,lum,lum*.92,lum*.87);
    if(i%14===0)dot(s[0],s[1],s[2],15,lum*.12,lum*.135,lum*.24);
  }
  runOpening();
  if(!reduce&&time>=nextShow)continuousShow();
  const compact=quality<.84||renderer.name!=='webgl';
  for(let i=shows.length-1;i>=0;i--){
    const s=shows[i],age=time-s.life,g=s.g;
    if(age>3.19){shows.splice(i,1);continue;}
    if(age< -s.travel)continue;
    const visible= (s.x*m[6]+s.y*m[7]+s.z*m[8])>0.;
    const tint=schemes[s.palette][0];
    if(age<0){
      if(!s.played&&visible&&prepared){if(sky)sky.lift();s.played=true;}
      if(!visible)continue;
      const a=1+age/s.travel;
      for(let j=0;j<(compact?34:58);j++){
        const f=a-j*.0047;if(f<0)break;
        const x=s.x+(1-f)*s.radius*.12,y=s.y-(s.y+14)*pow(1-f,1.54);
        const power=exp(-j*.068);
        if(!j){
          dot(x,y,s.z,28,1,.49,.168);
          dot(x,y,s.z,9,2,1.72,.95);
        }
        dot(x+sin(j*6.92+age*5)*j*.022,y,s.z,3.1,power,power*.76,power*.39);
      }
      continue;
    }
    if(!s.lit&&prepared){s.lit=true;if(sky&&visible)sky.boom(130);}
    if(k<4){
      lightPos.set([s.x,s.y,s.z,1.23*exp(-age*1.54)+.22*exp(-age*.92)],4*k);lightColor.set(tint,3*k);k++;
    }
    if(!visible)continue;
    const glow=exp(-age*5.5);
    if(glow>.007){
      dot(s.x,s.y,s.z,170,glow,glow*.6,glow*.25);dot(s.x,s.y,s.z,44,glow*4,glow*3,glow*2);
    }
    const long=s.form===2;
    const segments=compact?5:long?11:8;
    const span=long?.84:.47;
    const stride=renderer.name==='canvas'?3:compact?2:1;
    for(let j=0;j<s.sparks.length;j+=stride){
      const p=s.sparks[j],life=age/p.die;
      if(life>=1)continue;
      const bright=min(1,2.1*(1-life))*p.hot, shine=bright*(.75+.25*sin(p.phase+age*22));
      const e=1-exp(-age*p.speed);
      let x=s.x+p.x*e+age*s.w,y=s.y+p.y*e-age*age*g,z=s.z+p.z*e;
      const r=p.c[0],gr=p.c[1],b=p.c[2];
      const dotSize=2.7+p.hot*1.86;
      dot(x,y,z,dotSize,shine*(r+.64),shine*(gr+.48),shine*(b+.42));
      if(j%3===1)dot(x,y,z,12,shine*r*.45,shine*gr*.45,shine*b*.45);
      let prev=bright*.94;
      const delta=min(age,span)/segments;
      const ratio=exp(delta*p.speed);let drag=1-e;
      for(let seg=1;seg<=segments;seg++){
        const u=seg/segments,t=age-delta*seg;drag*=ratio;
        const dist=1-drag;
        const a=s.x+p.x*dist+t*s.w,d=s.y+p.y*dist-t*t*g,c=s.z+p.z*dist;
        const alpha=bright*(1-u)*(.82-.57*u)*(.8+.2*sin(seg*2.55+p.phase+time*6));
        tip(x,y,z,r*prev,gr*prev,b*prev);tip(a,d,c,r*alpha,gr*alpha,b*alpha);
        if(seg%3===1||long&&seg%2===0){
          const light=shine*(1-u)*(.53+.41*sin(p.phase+seg*11+time*17));
          const jitter=u*.009*s.radius;
          dot(a+jitter*sin(p.phase+seg*6.2),d-jitter*(1+sin(seg+p.phase)),c,3.7,light*r*1.6,light*gr*1.5,light*b*1.26);
        }
        prev=alpha;x=a;y=d;z=c;
      }
    }
  }
}

// Canvas mode for in-app browsers that decline WebGL.
function getCPU(){
function friends(){
    if(Math.abs(wrap(look.yaw))>2.3)return;
    const person=art[4];
    const k=H/(frame.sy*6.5),pos=(a,h,r=1.85)=>project(sin(a)*r,h,r*cos(a));
    c.save();
    const top=pos(0,2.045),end=pos(0,.55);
    if(top&&end){
      const steps=140,sw=person.naturalWidth/steps;
      for(let j=0;j<steps;j++){
        const phi=((j+.5)/steps-.5)*1.14+(j<steps/2?-.062:.062);
        const p=pos(phi,2.045),q=pos(phi,.45);
        const next=pos(phi+1.14/steps,2.045);
        if(!p||!q||!next||p[0]<-50||p[0]>W+50)continue;
        const x=p[0],w=max(.5,next[0]-x);
        if(q[1]>p[1])c.drawImage(person,j*sw,0,sw+.2,person.naturalHeight,x,p[1],w+.65,q[1]-p[1]);
      }
    }
    for(const side of [-1,1]){
      const a=pos(.632*side,3.38),b=pos(.632*side,0),lt=project(.552*side,2.04,1.691),rt=project(.552*side,3.24,1.691);
      if(a&&b){
        c.lineWidth=k*.27;c.strokeStyle='#2b2227';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
      }
      if(lt&&rt&&lt[0]>-64&&lt[0]<W+64){
        const r=H*.041/(frame.sy*lt[2]),x=lt[0],y=lt[1];
        c.strokeStyle='#d6a360';c.lineWidth=1;c.beginPath();c.moveTo(rt[0],rt[1]);c.lineTo(x,y+r*1.6);c.stroke();
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,'#ff9c46');g.addColorStop(.64,'#fb2b1e');g.addColorStop(1,'#aa110b');
        c.fillStyle=g;
        c.beginPath();c.ellipse(x,y,r,r*.84,0,0,tau);c.fill();
        c.strokeStyle='#ffc365';c.stroke();
        for(let n=1;n<=2;n++){c.beginPath();c.ellipse(x,y,r*n*.34,r*.84,0,0,tau);c.stroke();}
        c.fillStyle='#e0a04e';c.fillRect(x-r*.3,y-r*.85,r*.6,r*.14);c.fillRect(x-r*.3,y+r*.78,r*.6,r*.14);
        c.fillStyle='#d72f18';c.fillRect(x-r*.12,y+r*1.08,r*.24,r*.54);
      }
    }
    c.restore();
  }


  const c=canvas.getContext('2d',{alpha:false});
  const heights=[.825,.505,.619,.522],ratios=[.557,.75,.747,.732];
  const cols=1280,strip=document.createElement('canvas'),cy=407,scale=845;
  strip.width=cols*4+72;strip.height=555;
  const s=strip.getContext('2d',{alpha:false});
  const fade=s.createLinearGradient(0,0,0,strip.height);
  fade.addColorStop(0,'#040c2b');fade.addColorStop(.185,'#040c2b00');
  fade.addColorStop(.74,'#040c2b00');fade.addColorStop(1,'#04102ad4');
  s.fillStyle='#040c2b';s.fillRect(0,0,strip.width,strip.height);
  for(let i=0;i<4;i++){
    const a=art[i],cw=a.naturalWidth,off=cw*.034,len=ratios[i]*scale,h=heights[i];
    const x=i*cols;
    s.drawImage(a,off,0,cw-2*off,a.naturalHeight*h,x,cy-h*len,cols,h*len);
    s.drawImage(a,off,h*a.naturalHeight,cw-2*off,a.naturalHeight*(1-h),x,cy-1,cols,strip.height-cy+1);
    const p=art[(i+1)%4];
    for(let j=0;j<24;j++){
      s.globalAlpha=(j+1)/25;
      s.drawImage(p,p.naturalWidth*(.034-(24-j)*.932/cols),0,p.naturalWidth*.932/cols,p.naturalHeight*heights[(i+1)%4],x+cols-24+j,0,1,cy);
    }
    s.globalAlpha=1;
  }
  s.fillStyle=fade;s.fillRect(0,0,strip.width,strip.height);
  s.drawImage(strip,0,0,72,strip.height,cols*4,0,72,strip.height);
  function paintHorizon(){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#020721');g.addColorStop(.36,'#040c2b');g.addColorStop(.78,'#040c2b');g.addColorStop(1,'#071632');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    const p=sin(look.pitch),q=cos(look.pitch),interval=quality>.85?3:5;
    const angle=x=>Math.atan((2*x/W-1)*frame.sx*q);
    let a=angle(0);
    for(let x=0;x<W;x+=interval){
      const b=angle(x+interval),cosA=cos(a),m=(a+look.yaw)*2/pi+.5;
      const row=v=>(1-(q*v-p*cosA)/max(.05,p*v+q*cosA)/frame.sy)*H*.5;
      const line=row(-.022),top=row(cy/scale-.022),low=row(-.412);
      const sample=(m-4*Math.floor(m*.25))*cols,sw=(b-a)*2/pi*cols;
      if(top<H&&line>0)c.drawImage(strip,sample,0,sw+.18,cy,x,top,interval+.6,line-top+1);
      if(line<H&&low>0)c.drawImage(strip,sample,cy,sw+.18,strip.height-cy,x,line,interval+.6,low-line+1);
      a=b;
    }
  }
  function sparks2d(){
    c.globalCompositeOperation='lighter';c.lineWidth=1;
    const colors=['255,180,96','255,93,92','97,177,255','233,240,255','92,241,211'];
    function color(arr,i){
      const r=arr[i],g=arr[i+1],b=arr[i+2];
      return (b>r*1.2?(g>b?4:2):b>r*.61?3:g<r*.43?1:0);
    }
    const paths=colors.map(()=>new Path2D());
    for(let i=0;i<ne;i+=14){
      if(max(edges[i+3],edges[i+4],edges[i+5])<.17)continue;
      const a=project(edges[i],edges[i+1],edges[i+2]),b=project(edges[i+7],edges[i+8],edges[i+9]);
      if(!a||!b)continue;
      const path=paths[color(edges,i+3)];path.moveTo(a[0],a[1]);path.lineTo(b[0],b[1]);
    }
    for(let i=0;i<paths.length;i++){
      c.strokeStyle='rgba('+colors[i]+',.46)';c.stroke(paths[i]);
    }
    for(let i=0;i<nd;i+=7){
      const bright=max(dots[i+3],dots[i+4],dots[i+5]);
      if(bright<.21)continue;
      const a=project(dots[i],dots[i+1],dots[i+2]);
      if(!a||a[0]<0||a[0]>W||a[1]<0||a[1]>H)continue;
      const size=min(2.9,dots[i+6]*.34),col=colors[color(dots,i+3)];
      c.fillStyle='rgba('+col+','+min(1,bright*.84)+')';
      c.fillRect(a[0]-size*.5,a[1]-size*.5,size,size);
    }
    c.globalCompositeOperation='source-over';
  }
  function railing(){
    const k=H/(frame.sy*6.5),pos=(a,h,r=3.29)=>project(sin(a)*r,h,r*cos(a));
    function band(h1,h2,fill,r=3.29){
      const a=[],b=[];
      for(let i=-58;i<=58;i++){
        const t=look.yaw+i*.026;
        const p=pos(t,h1,r),q=pos(t,h2,r);
        if(p&&q){a.push(p);b.push(q);}
      }
      if(!a.length)return;
      c.beginPath();c.moveTo(a[0][0],a[0][1]);
      for(const p of a)c.lineTo(p[0],p[1]);
      for(let i=b.length-1;i>=0;i--)c.lineTo(b[i][0],b[i][1]);
      c.closePath();c.fillStyle=fill;c.fill();
    }
    if(look.pitch<.42){
      const edge=pos(look.yaw,.09);
      if(edge){
        const floor=c.createLinearGradient(0,edge[1],0,edge[1]+k*1.33);
        floor.addColorStop(0,'#aa7544');floor.addColorStop(.24,'#322d32');floor.addColorStop(1,'#111829');
        c.fillStyle=floor;c.beginPath();c.moveTo(-10,H+5);
        for(let i=-65;i<=65;i++){
          const a=pos(look.yaw+i*.024,.09);
          if(a)c.lineTo(a[0],a[1]);
        }
        c.lineTo(W+10,H+5);c.fill();
      }
    }
    band(.117,1.023,Math.abs(wrap(look.yaw))>.92?'#6a1512ee':'#17306357');band(.096,.18,'#141b2c');band(.098,.108,'#ffe7a5');
    function bar(a,from,to,color,w){
      const u=pos(a,from),v=pos(a,to);if(!u||!v)return;
      c.beginPath();c.moveTo(u[0],u[1]);c.lineTo(v[0],v[1]);c.strokeStyle=color;c.lineWidth=k*w;c.stroke();
    }
    for(let i=0;i<12;i++){
      const a=(i+.5)*tau/12;
      if(Math.abs(wrap(a-look.yaw))>1.55)continue;
      bar(a,.153,1.04,'#c79a63',.083);bar(a,.153,1.04,'#242b40',.065);
      bar(a-.005,.18,.99,'#ffd48a',.009);
      bar(a,.18,.21,'#826653',.145);bar(a,.93,.96,'#836352',.145);
      bar(i*tau/12,.181,1.012,'#a0bce577',.009);
    }
    band(1.008,1.105,'#191c2c');band(1.05,1.105,'#7d5138');
    band(1.082,1.1,'#ecc18d');band(1.014,1.025,'#deb783');
  }
  function paint(){
    c.setTransform(dpr,0,0,dpr,0,0);paintHorizon();sparks2d();railing();friends();
  }
  return {paint,name:'canvas'};
}

const focusHome=()=>{el('play').focus({preventScroll:true});};
const guide=el('guide'),print=el('print'),shot=el('keepsake'),loading=el('loading');
let hiddenUi=false,guideTimer=0,readyPromise=null,visit=0;
let speedX=0,speedY=0,dragAt=0,gesture=0,canceled=false,swipeDist=0,previousDistance=0;
const pts=new Map();
function preload(){
  if(!readyPromise){
    readyPromise=Promise.resolve().then(()=>{
      if(window.harborArt)return window.harborArt;
      return new Promise((res,rej)=>{
        const load=document.createElement('script');
        load.src='horizon.js';load.async=true;
        load.onload=()=>{load.remove();res(window.harborArt);};
        load.onerror=()=>{load.remove();rej(Error('城市夜景资源未加载'));};
        document.head.appendChild(load);
      });
    }).then(data=>Promise.all(data.map(url=>new Promise((res,rej)=>{
      const image=new Image();
      image.decoding='async';
      image.onload=()=>res(image);
      image.onerror=()=>rej(Error('全景图解码失败'));image.src=url;
    })))).then(img=>{art=img;return img;}).catch(e=>{readyPromise=null;throw e;});
  }
  return readyPromise;
}
function setGuide(msg,ms){
  clearTimeout(guideTimer);guide.textContent=msg;guide.classList.remove('fade');
  guideTimer=setTimeout(()=>guide.classList.add('fade'),ms);
}
function hideUI(yes){
  hiddenUi=yes;zone.classList.toggle('clean',yes);
  el('reveal').hidden=!yes;
}
function syncAudio(){
  const enabled=el('sound').getAttribute('aria-pressed');
  const v=el('volume');v.setAttribute('aria-pressed',enabled);
  v.title=enabled==='true'?'关闭现场声音':'开启现场声音';
  v.setAttribute('aria-label',v.title);
}
el('volume').onclick=()=>{el('sound').click();syncAudio();};
function start(){
  if(active&&!raf&&!document.hidden&&shot.hidden&&prepared)raf=requestAnimationFrame(loop);
}
function halt(){cancelAnimationFrame(raf);raf=0;prev=0;}
function reset(snap=false){
  speedX=speedY=0;
  goal.yaw=look.yaw-wrap(look.yaw);goal.pitch=.098;goal.zoom=1;
  if(snap||reduce){goal.yaw=0;Object.assign(look,goal);}
  start();
}
function paint(){
  camera();
  fireworks();
  renderer.paint();
  el('needle').style.transform='rotate('+(-look.yaw)+'rad)';
}
function loop(now){
  raf=0;
  if(!active||document.hidden||!shot.hidden||!prepared)return;
  const dt=prev?(now-prev)*.001:.016;
  const cap=reduce?.041:(quality<.77||renderer.name==='canvas'?.027:.01);
  if(dt<cap){start();return;}
  prev=now;
  if(dt>max(.025,cap*1.58)&&quality>.66)slow+=1;else slow=max(0,slow-.28);
  if(slow>21){quality=max(.64,quality*.81);fit();slow=0;}
  const t=min(.073,dt);
  time+=t;
  if(!pts.size&&!reduce){
    goal.yaw+=speedX*t;goal.pitch+=speedY*t;
    speedX*=exp(-8.5*t);speedY*=exp(-9*t);
  }
  goal.pitch=clamp(goal.pitch,-1.35,1.35);
  const mix=reduce?1:1-exp(-(pts.size?26:10)*t);
  for(const k of ['pitch','yaw','zoom'])look[k]+=(goal[k]-look[k])*mix;
  if(Math.abs(look.yaw)>pi*10){
    const offset=look.yaw-wrap(look.yaw);look.yaw-=offset;goal.yaw-=offset;
  }
  paint();
  if(!reduce||pts.size||shows.length||opening)start();
}
let programs=null;
function beginGPU(){
  if(renderer||programs)return;
  try{
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
    if(gl&&!gl.isContextLost()){programs=makePrograms(gl);gl.flush();}
  }catch(_){}
}
function activateGPU(){
  let gl;
  try{
    gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
    if(gl&&!gl.isContextLost())return getGPU(gl);
  }catch(e){console.warn('3D:',e.message);}
  if(gl){
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
  }
  return getCPU();
}
const entryButton=el('play'),entryLabel=entryButton.querySelector('span');
const entryText=entryLabel.textContent;
function showStage(label){
  entryLabel.textContent=label||entryText;
  if(label)entryButton.setAttribute('aria-busy','true');
  else entryButton.removeAttribute('aria-busy');
}
async function enter(repeat=false){
  if(active&&!repeat)return;
  halt();pts.clear();speedX=speedY=0;opening=null;shows=[];nd=ne=0;
  clearTimeout(guideTimer);
  const id=++visit;
  main.setAttribute('inert','');
  if(sky){sky.unlock();sky.pause(true);sky.clearEffects();}
  active=true;prepared=false;
  if(!repeat){showStage('准备江景…');zone.style.opacity='0';}
  zone.hidden=false;
  zone.classList.add('intro');
  loading.className='';
  syncAudio();hideUI(false);
  try{
    const resources=preload();
    if(!renderer&&!programs)setTimeout(()=>{if(active&&id===visit)beginGPU();},12);
    await Promise.all([resources,sky&&sky.trackReady()]);
    if(!active||id!==visit)return;
    if(!renderer){
      showStage('点亮江畔…');
      await new Promise(r=>setTimeout(r,24));
      if(!active||id!==visit)return;
      renderer=activateGPU();
    }
    zone.dataset.renderer=renderer.name;
    if(renderer.triangles)zone.dataset.triangles=renderer.triangles;
    if(!repeat)reset(true);
    else {look.pitch=.098;look.zoom=1;Object.assign(goal,look);}
    time=0;prev=0;fit();
    if(!stagedShow||stagedShow.w!==W||stagedShow.h!==H){stagedShow=stageSpace(look.yaw);lettering(stagedShow);}
    if(!repeat)showStage('准备烟花…');
    // Prime the opening frame before starting the recording or the visual clock.
    finale(repeat);paint();
    if(!repeat)await new Promise(r=>setTimeout(r,32));
    if(!active||visit!==id)return;
    main.style.visibility='hidden';
    showStage('');
    zone.style.opacity='';
    void loading.offsetWidth;
    loading.className='counting';
    void loading.offsetWidth;
    const zero=performance.now();
    if(sky)sky.greet(zero);
    await new Promise(r=>setTimeout(r,Math.max(0,3220-(performance.now()-zero))));
    if(!active||visit!==id)return;
    prepared=true;
    paint();
    zone.classList.remove('intro');
    loading.className='done';
    canvas.focus({preventScroll:true});
    setGuide(window.matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints||W<600?'滑动环看 · 双指缩放':'拖动环看 · 滚轮缩放',3900);
    start();
  }catch(e){
    if(!active||id!==visit)return;
    console.error(e);
    leave();
    el('notice').textContent='夜景暂时无法加载，请重新打开';el('notice').classList.add('on');
    setTimeout(()=>el('notice').classList.remove('on'),3200);
  }
}
function leave(){
  zone.style.opacity='';showStage('');
  active=false;visit++;zone.classList.remove("intro");loading.className="done";halt();pts.clear();clearTimeout(guideTimer);opening=null;shows=[];
  if(sky)sky.clearEffects();
  main.style.visibility='';main.removeAttribute('inert');zone.hidden=true;
  closeShot();hideUI(false);if(sky)sky.pause(false);focusHome();
}
function closeTop(){if(!shot.hidden)closeShot();else if(hiddenUi)hideUI(false);else leave();}
function closeShot(){
  shot.hidden=true;print.removeAttribute('src');el('download').removeAttribute('href');
  if(active){canvas.focus({preventScroll:true});start();}
}
function take(){
  if(!active||!prepared||!shot.hidden)return;
  halt();
  try{
    const w=canvas.width,h=canvas.height,d=dpr;
    dpr=min(3,sqrt(3950000/(W*H)),max(2,window.devicePixelRatio||1));
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    paint();
    const saved=canvas.toDataURL('image/jpeg',.95);
    dpr=d;canvas.width=w;canvas.height=h;
    paint();
    if(!saved||saved.length<128)throw Error('snapshot not available');
    print.src=saved;el('download').href=saved;
    const app=/MicroMessenger|\bQQ\//i.test(navigator.userAgent);
    el('download').hidden=app;
    el('savehint').textContent=app?'长按照片，选择保存到手机':'江畔留影 · 2027';
    shot.hidden=false;el('backview').focus({preventScroll:true});
  }catch(e){fit();start();setGuide('可隐藏界面后截屏留念',3800);}
}
el('leave').onclick=leave;el('backview').onclick=closeShot;el('photo').onclick=take;
el('clear').onclick=()=>hideUI(true);el('reveal').onclick=()=>hideUI(false);
el('center').onclick=()=>{reset();guide.classList.add('fade');};
el('ignite').onclick=()=>{guide.classList.add('fade');ignite();};
el('replay').onclick=()=>{
  if(!active||!prepared||!shot.hidden)return;
  guide.classList.add('fade');
  if(sky)sky.unlock();
  enter(true);
};
function pointDistance(){
  const a=Array.from(pts.values());return a.length>=2?hypot(a[1].x-a[0].x,a[1].y-a[0].y):0;
}
function down(id,x,y){
  if(!active||!prepared||!shot.hidden)return;
  pts.set(id,{x,y});guide.classList.add('fade');dragAt=performance.now();speedX=speedY=0;
  if(pts.size===1){gesture=dragAt;swipeDist=0;canceled=false;}
  else{canceled=true;previousDistance=pointDistance();}
  start();
}
function drag(id,x,y){
  if(!pts.has(id))return;
  const p=pts.get(id),dx=x-p.x,dy=y-p.y;p.x=x;p.y=y;
  const now=performance.now(),dt=clamp((now-dragAt)*.001,.009,.075);dragAt=now;
  if(pts.size>1){
    const d=pointDistance();
    if(previousDistance>8&&d>8)goal.zoom=clamp(goal.zoom*d/previousDistance,.82,2.65);
    previousDistance=d;
  }else{
    const factor=2.75/(max(460,min(W*1.52,H*1.26))*look.zoom);
    const ax=-dx*factor,ay=dy*factor*.84;
    swipeDist+=hypot(dx,dy);
    goal.yaw+=ax;goal.pitch=clamp(goal.pitch+ay,-1.35,1.35);
    speedX=clamp(speedX*.55+.45*ax/dt,-2.8,2.8);speedY=clamp(speedY*.55+.45*ay/dt,-1.9,1.9);
  }
  start();
}
function up(id,cancel){
  if(!pts.has(id))return;
  const p=pts.get(id);pts.delete(id);
  if(cancel)canceled=true;
  if(!pts.size){
    if(cancel||canceled||performance.now()-dragAt>72)speedX=speedY=0;
    if(!canceled&&swipeDist<7&&performance.now()-gesture<470){
      const y=p.y/H>.54?.24:p.y/H;
      ignite(p.x/W,clamp(y,.07,.8));
    }
  }
  start();
}
if(window.PointerEvent){
  zone.addEventListener('pointerdown',e=>{
    if(e.target!==canvas||e.button>0)return;
    e.preventDefault();try{canvas.setPointerCapture(e.pointerId);}catch(_){}
    down(e.pointerId,e.clientX,e.clientY);
  });
  zone.addEventListener('pointermove',e=>drag(e.pointerId,e.clientX,e.clientY));
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>zone.addEventListener(type,e=>up(e.pointerId,type!=='pointerup')));
}else{
  ['touchstart','touchmove','touchend','touchcancel'].forEach(type=>zone.addEventListener(type,e=>{
    if(e.target!==canvas)return;e.preventDefault();
    for(let i=0;i<e.changedTouches.length;i++){
      const p=e.changedTouches[i];if(type==='touchstart')down(p.identifier,p.clientX,p.clientY);
      else if(type==='touchmove')drag(p.identifier,p.clientX,p.clientY);
      else up(p.identifier,type==='touchcancel');
    }
  },{passive:false}));
}
zone.addEventListener('wheel',e=>{
  if(!shot.hidden)return;
  e.preventDefault();guide.classList.add('fade');
  goal.zoom=clamp(goal.zoom*exp(-e.deltaY*(e.deltaMode===1?.048:.0014)),.82,2.65);start();
},{passive:false});
document.addEventListener('keydown',e=>{
  if(!active||!shot.hidden||e.ctrlKey||e.metaKey)return;
  const key=e.key;
  if(key==='ArrowLeft'||key==='ArrowRight')goal.yaw+=(key==='ArrowLeft'?-1:1)*.17;
  else if(key==='ArrowUp'||key==='ArrowDown')goal.pitch+=(key==='ArrowDown'?-1:1)*.13;
  else if(key==='Home'||key==='0')reset();
  else if(key==='-'||key==='+'||key==='=')goal.zoom=clamp(goal.zoom*(key==='-'?.87:1.15),.82,2.65);
  else if(key===' '&&e.target===canvas)ignite();
  else return;
  e.preventDefault();start();
});
zone.addEventListener('webglcontextlost',e=>{
  e.preventDefault();halt();renderer=null;programs=null;prepared=false;delete zone.dataset.triangles;
  if(active){
    const next=canvas.cloneNode(false);canvas.replaceWith(next);canvas=next;
    renderer=getCPU();zone.dataset.renderer=renderer.name;prepared=true;fit();start();
  }
},true);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pts.clear();speedX=speedY=0;halt();}else if(active){fit();start();}
});
window.addEventListener('resize',()=>{if(active){fit();start();}});
window.terrace={enter:()=>enter(),closeTop,finale:()=>{if(active&&prepared)enter(true);}};
let stagedDeck=null,stagedLights=null,stagedFerry=null,stagedShow=null;
const rest=()=>new Promise(resolve=>{
  if(window.requestIdleCallback)requestIdleCallback(resolve,{timeout:145});
  else setTimeout(resolve,28);
});
async function prepareView(){
  if(active||document.hidden||visit)return;
  const loadingArt=preload().then(images=>Promise.all(images.map(im=>im.decode?im.decode().catch(()=>{}):null))).catch(()=>null);
  for(const task of [
    beginGPU,
    typeStars,
    ()=>{stagedDeck=makeDeck();},
    ()=>{stagedLights=makeLanterns();},
    ()=>{stagedFerry=makeFerry();},
    ()=>{
      W=innerWidth;H=innerHeight;
      if(W&&H){stagedShow=stageSpace(0);lettering(stagedShow);}
    },
    async ()=>{
      if(!await loadingArt||active||visit||document.hidden)return;
      if(!renderer)renderer=activateGPU();
      stagedDeck=stagedLights=stagedFerry=null;
    },
    ()=>{
      if(renderer&&renderer.name==='webgl'&&W&&H){
        canvas.width=96;canvas.height=96;camera();renderer.paint();nd=ne=0;
      }
    }
  ]){
    await rest();
    if(visit||active||document.hidden)return;
    await task();
  }
}
if(!navigator.connection||!navigator.connection.saveData)setTimeout(()=>prepareView().catch(()=>{}),110);



})();
