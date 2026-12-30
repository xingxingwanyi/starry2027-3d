(function(){"use strict";const B=e=>document.getElementById(e),V=B("terrace"),He=B("scene"),K=window.nightSky;let U=B("river");const oe=!!(K&&K.reduced),ke=Math.PI,H=2*ke,{sin:R,cos:P,atan2:yt,min:$,max:ae,hypot:Ne,sqrt:Pe,pow:Oe,exp:ue}=Math,Z=(e,t,i)=>ae(t,$(i,e)),Le=e=>yt(R(e),P(e)),ln=ke/180,j={x:0,y:0,z:0,ratio:1,sx:.4,sy:.83,eye:[0,1.66,.2],view:new Float32Array(9)},N={yaw:0,pitch:.101,zoom:1},W={yaw:0,pitch:.101,zoom:1};let I=0,D=0,me=1,Ae=1,ot=0,it=0,_e=[],O=null,q=!1,le=!1,Ce=0,te=0,Fe=0,Me=0,jt=0,at=4326532;const Xe=()=>(at=Math.imul(1664525,at)+1013904223>>>0,at/4294967296),F=(e,t)=>e+Xe()*(t-e);function Ye(){const e=N.yaw,t=N.pitch,i=R(e),r=P(e),n=R(t),c=P(t);j.view.set([r,0,-i,-i*n,c,-r*n,c*i,n,c*r]);const T=.157+(N.zoom-1)*.13;j.eye=[i*T,1.65+.023*n,r*T],j.ratio=I/D,j.sy=Z(.864-.204*Z((I/D-.54)/.94,0,1),.61,.864)/N.zoom,j.sx=j.sy*j.ratio}function qt(e,t){const i=(2*e/I-1)*j.sx,r=(1-2*t/D)*j.sy,n=j.view;return[n[0]*i+n[3]*r+n[6],n[1]*i+n[4]*r+n[7],n[2]*i+n[5]*r+n[8]]}function ze(e,t,i){const r=j.view,n=j.eye;e-=n[0],t-=n[1],i-=n[2];const c=e*r[6]+t*r[7]+i*r[8];return c<.1?null:[(1+(e*r[0]+t*r[1]+i*r[2])/c/j.sx)*I*.5,(1-(e*r[3]+t*r[4]+i*r[5])/c/j.sy)*D*.5,c]}function De(){q&&(I=Math.max(1,V.clientWidth),D=Math.max(1,V.clientHeight),me=Ae*$(O&&O.name==="canvas"?1.65:2.4,window.devicePixelRatio||1,Pe(228e4/(I*D))),ot=Math.round(I*me),it=Math.round(D*me),(U.width!==ot||U.height!==it)&&(U.width=ot,U.height=it),Ye())}const st=new Float32Array(16),rt=new Float32Array(12),ee=new Float32Array(7*56e3),J=new Float32Array(7*88e3);let se=0,re=0;function Q(e,t,i,r,n,c,b){se+7>ee.length||(ee[se++]=e,ee[se++]=t,ee[se++]=i,ee[se++]=n,ee[se++]=c,ee[se++]=b,ee[se++]=r)}function he(e,t,i,r,n,c){re+7>J.length||(J[re++]=e,J[re++]=t,J[re++]=i,J[re++]=r,J[re++]=n,J[re++]=c,J[re++]=1)}function bt(){const e=[],t=[],i=[],r=d=>[R(d),0,P(d)];function n(d,l,a){return[R(d)*l,a,P(d)*l]}function c(d,l,a){(a===1||a===5?t:e).push(...d,...l,a)}function b(d,l,a,y,s,o){c(d,s,o),c(l,s,o),c(a,s,o),c(d,s,o),c(a,s,o),c(y,s,o)}function T(d,l,a,y,s,o,p,u){const m=P(d),f=-R(d),v=R(d),x=P(d);function E(g,A,S){return[(l+g*s)*m+(a+A*o)*v,y+S*p,(l+g*s)*f+(a+A*o)*x]}for(const g of[-.5,.5]){const A=g*2;b(E(g,-.5,-.5),E(g,.5,-.5),E(g,.5,.5),E(g,-.5,.5),[A*m,0,A*f],u),b(E(-.5,g,-.5),E(.5,g,-.5),E(.5,g,.5),E(-.5,g,.5),[A*v,0,A*x],u),b(E(-.5,-.5,g),E(.5,-.5,g),E(.5,.5,g),E(-.5,.5,g),[0,A,0],u)}}function w(d,l,a,y,s,o,p=16){const u=R(d)*l,m=P(d)*l;for(let f=0;f<p;f++){const v=H*f/p,x=H*(f+1)/p,E=[u+R(v)*y,a,m+P(v)*y],g=[u+R(x)*y,a,m+P(x)*y],A=[g[0],a+s,g[2]],S=[E[0],a+s,E[2]],_=r(v),L=r(x);c(E,_,o),c(g,L,o),c(A,L,o),c(A,L,o),c(S,_,o),c(E,_,o),c([u,a+s,m],[0,1,0],o),c(A,[0,1,0],o),c(S,[0,1,0],o)}}function h(d,l,a,y,s,o=16){const p=(m,f)=>n(m,d+a*P(f),l+y*R(f)),u=(m,f)=>[R(m)*P(f),R(f)*a/y,P(m)*P(f)];for(let m=0;m<120;m++){const f=m*H/120,v=(m+1)*H/120;for(let x=0;x<o;x++){const E=H*x/o,g=H*(x+1)/o,A=p(f,E),S=p(v,E),_=p(v,g),L=p(f,g),C=u(f,E),M=u(v,E),fe=u(v,g),k=u(f,g);c(A,C,s),c(S,M,s),c(_,fe,s),c(A,C,s),c(_,fe,s),c(L,k,s)}}}for(let d=0;d<120;d++){const l=d*H/120,a=(d+1)*H/120;c([0,0,0],[0,1,0],0),c(n(l,3.4,0),[0,1,0],0),c(n(a,3.4,0),[0,1,0],0),b(n(l,3.09,0),n(a,3.09,0),n(a,3.09,.12),n(l,3.09,.12),r(l+Math.PI),4),b(n(l,3.09,.12),n(a,3.09,.12),n(a,3.345,.12),n(l,3.345,.12),[0,1,0],2)}h(3.29,1.069,.055,.038,6,20),h(3.29,1.022,.041,.018,2,8),h(3.29,1.001,.029,.006,3,6),h(3.215,.148,.064,.03,2,8),h(3.087,.117,.009,.01,6,8),h(3.081,.079,.009,.007,3,6);for(let d=0;d<12;d++){const l=(d+.5)*H/12,a=d*H/12,y=3.29*Math.cos(Math.PI/12),s=2*3.29*R(Math.PI/12)-.047;for(let o of[-1,1]){const p=o*(s/4+.003);T(a,p,y,.58,s/2-.006,.007,.855,1),T(a,p,y-.006,.184,s/2-.006,.007,.006,5),T(a,p,y-.006,.965,s/2-.006,.008,.005,5)}T(a,0,y-.002,.583,.005,.008,.83,5),w(l,3.29,.127,.073,.046,6),w(l,3.29,.173,.051,.043,2),w(l,3.29,.216,.037,.749,2),w(l,3.29,.963,.05,.063,6),w(l,3.29,.958,.05,.008,3),T(l,0,3.251,.595,.018,.024,.695,6),T(l,0,3.232,.595,.006,.015,.647,3);for(const o of[.274,.902])T(l,0,3.28,o,.183,.065,.041,6),T(l,0,3.245,o,.133,.018,.029,2);for(const o of[.195,.942])i.push([3.224*R(l),o,3.224*P(l)]);for(let o=-1;o<2;o++)i.push(n(a+.135*o,3.056,.082))}return{opaque:new Float32Array(e),panes:new Float32Array(t),lamps:i}}function xt(){const e=[];function t(b,T,w,h,d,l,a){e.push(...b,...h,a,...T,...d,a,...w,...l,a)}function i(b,T,w,h,d,l,a,y=20,s=0,o=0){for(let p=0;p<y;p++){const u=p*H/y,m=(p+1)*H/y,f=[b+h*R(u),T,w+h*P(u)],v=[b+h*R(m),T,w+h*P(m)],x=[b+d*R(m),T+l,w+d*P(m)],E=[b+d*R(u),T+l,w+d*P(u)],g=(C,M)=>[R(C)*P(M),R(M),P(C)*P(M)],A=g(u,s),S=g(m,s),_=g(m,o),L=g(u,o);t(f,v,x,A,S,_,a),t(f,x,E,A,_,L,a)}}function r(b,T,w,h,d,l,a=28,y=12){for(let s=0;s<y;s++){const o=(s/y-.5)*ke,p=((s+1)/y-.5)*ke;i(b,T+R(o)*d,w,h*P(o),h*P(p),d*(R(p)-R(o)),l,a,o,p)}}function n(b,T,w,h){const d=T.map((v,x)=>v-b[x]),l=Ne(...d),[a,y,s]=d.map(v=>v/l),o=Ne(a,s)||1,p=o===1&&a===0&&s===0?[1,0,0]:[s/o,0,-a/o],u=[y*p[2],s*p[0]-a*p[2],-y*p[0]],m=v=>p.map((x,E)=>x*P(v)+u[E]*R(v)),f=(v,x)=>v.map((E,g)=>E+w*x[g]);for(let v=0;v<6;v++){const x=m(v*H/6),E=m((v+1)*H/6),g=f(b,x),A=f(b,E),S=f(T,E),_=f(T,x);t(g,A,S,x,E,E,h),t(g,S,_,x,E,x,h)}}function c(b,T,w,h,d){const l=h*.84;n([b,T+l,w],[b,d,w],h*.021,8),r(b,T,w,h,l,7,36,15);for(let y of[-1,1])i(b,T+y*l*.957-l*.06,w,h*.354,h*.354,l*.125,8),i(b,T+y*l*.94-l*.016,w,h*.37,h*.37,l*.032,10);const a=T-l*1.06;i(b,a-l*.38,w,h*.043,h*.043,l*.41,8),r(b,a-l*.22,w,h*.104,h*.1,8,12,6),i(b,a-l*.92,w,h*.153,h*.091,l*.61,9),i(b,a-l*.44,w,h*.111,h*.111,l*.054,10)}for(const b of[-1,1]){const T=.632*b,w=1.85,h=R(T)*w,d=P(T)*w;i(h,0,d,.091,.064,2.75,2,20),i(h,2.75,d,.064,.116,.116,8),i(h,2.86,d,.113,.05,.13,2),r(h,3.013,d,.052,.062,8,16,8);for(const s of[.12,.21,.89,1.35,1.76,2.22,2.68,2.745]){const o=.097-s*.009;i(h,s,d,o,o,.011,8),i(h,s+.026,d,o,o,.004,10)}const l=b*.552,a=1.691;n([h,2.85,d],[h,3.68,d],.019,2),n([h,3.68,d],[l,3.54,a],.012,8),n([l,3.54,a],[0,3.498,1.75],.005,8);for(let s=0;s<7;s++)r(l*s/7,3.48+.042*s/7,1.75-.059*s/7,.012,.018,10,7,3);c(l,b===1?2.056:2.014,a,.082,3.54),c(h+b*.174,2.383,d,.125,2.873),n([h,2.875,d],[h+b*.174,2.873,d],.014,8);let y=[h,2.83,d];for(let s=1;s<=39;s++){const o=b*(.632+s*.0601),p=1.85+s*.034,u=[R(o)*p,2.847-.22*R(s*.24),P(o)*p];n(y,u,.0042,2),s%6===3?c(u[0],u[1]-.287,u[2],.111,u[1]):r(u[0],u[1]-.011,u[2],.012,.02,10,8,4),y=u}}return new Float32Array(e)}function gt(){const e=[],t=(l,a)=>e.push(...l,...a,0);function i(l,a,y,s,o){t(l,o),t(a,o),t(y,o),t(l,o),t(y,o),t(s,o)}function r(l,a,y,s,o,p,u){const m=l+s,f=a+o,v=y+p;i([l,a,y],[m,a,y],[m,f,y],[l,f,y],u),i([l,f,y],[l,f,v],[m,f,v],[m,f,y],u.map(x=>x*.62)),i([m,a,y],[m,a,v],[m,f,v],[m,f,y],u.map(x=>x*.78)),i([l,a,y],[l,a,v],[l,f,v],[l,f,y],u.map(x=>x*.53))}const n=[.74,.7,.62],c=[.024,.036,.088],b=[.34,.44,.56],T=[1,.67,.22],w=[1,.92,.66],h=[.25,.73,.96],d=[[-16,3.7],[-11,4.2],[8,4.2],[12,3.5],[15,1.8],[17,0]];for(let l=1;l<d.length;l++){let p=function(u,m,f){function v(x,E,g){return[x*(.83+.17*g),1.97*g,-E*(.8+g*.2)]}i(v(a,y,u),v(s,o,u),v(s,o,m),v(a,y,m),f)};const[a,y]=d[l-1],[s,o]=d[l];p(-.1,.28,c),p(.28,.43,h),p(.43,.83,b),p(.83,.96,n),p(.96,1,w),i([a,2,-y],[a,2,y],[s,2,o],[s,2,-o],c)}for(let l=0;l<2;l++){const a=2+l*2.36,y=l?-11.8:-14,s=l?7:10,o=l?-3.08:-3.68;r(y,a,o,s-y,2.35,-o*2,n),r(y-.17,a+.18,o-.05,s-y+.31,1.85,.13,c);for(let p=y+.21;p<s-1.26;p+=1.46)r(p,a+.46,o-.09,1.13,1.35,.1,Math.floor(p*10)%5===0?[.46,.29,.19]:[1,.72,.36]),r(p,a+1.48,o-.11,1.13,.27,.05,w);r(y-.65,a+2.11,o-.36,s-y+1.19,.31,-o*2+.5,n),r(y-.67,a+2.27,o-.4,s-y+1.24,.16,-o*2+.68,w),r(y-.12,a+.08,o-.25,s-y+.35,.1,.37,T);for(let p=-15;p<(l?8:11);p+=1.63)r(p,a+.02,o-.41,.067,.78,.067,b);r(-15,a+.79,o-.41,l?23:26,.065,.068,n)}r(.1,6.8,-2.08,5.5,1.5,4.16,n),r(.42,7.23,-2.12,5,.79,.18,c),r(-.4,8.36,-2.42,6.6,.18,4.84,w),r(-4.9,6.72,-.94,1.85,1.57,1.88,c),r(-4.9,7.45,-.97,1.85,.38,1.93,[.84,.16,.15]),r(2.6,8.41,0,.11,1.82,.12,b),r(2.41,10.25,-.12,.49,.34,.31,[1,.17,.14]);for(let l=-11;l<7;l+=.97)r(l,6.95+.013*(l+6)*(l+6),-2.65,.242,.26,.2,w);return new Float32Array(e)}function At(e){const t="attribute vec2 p;varying vec2 screen;void main(){screen=p;gl_Position=vec4(p,0.,1.);}",i=["precision highp float;attribute vec3 p,normalIn;attribute float kind;","uniform vec3 eye;uniform mat3 view;uniform vec2 fov;","vec4 projectWorld(vec3 v){vec3 r=(v-eye)*view;return vec4(r.xy/fov,r.z*1.00001-0.065,r.z);}"].join(`
`),r=i+"varying vec3 normal,surface;varying float mat;void main(){normal=normalIn;surface=p;mat=kind;gl_Position=projectWorld(p);}",n=i+"varying vec3 tint;uniform float dpi;void main(){gl_Position=projectWorld(p);gl_PointSize=min(255.,kind*dpi);tint=normalIn;}",c="precision highp float;varying vec3 tint;void main(){vec2 u=gl_PointCoord*2.-1.;float k=dot(u,u);float amp=max(0.,1.-k);gl_FragColor=vec4(tint*amp*amp*(.22+.78*exp(-k*10.)),1.);}",b="precision highp float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}",T=i+"varying vec3 tint;uniform vec2 heading;uniform float moment;void main(){vec2 q=(197.+p.z)*heading+p.x*vec2(heading.y,-heading.x);float y=p.y-14.+.072*sin(moment*1.5)+p.x*.005*sin(moment*1.34);gl_Position=projectWorld(vec3(q.x,y,q.y));tint=normalIn*.87+vec3(.073,.069,.102);}",w=["eye","view","fov","atlas","grain","moment","lights[0]","tints[0]","dpi","heading","guests"];function h(u,m){const f=e.createShader(u);return e.shaderSource(f,m),e.compileShader(f),f}function d(u,m){const f=e.createProgram(),v=h(e.VERTEX_SHADER,u),x=h(e.FRAGMENT_SHADER,m);return e.attachShader(f,v),e.attachShader(f,x),["p","normalIn","kind"].forEach((E,g)=>e.bindAttribLocation(f,g,E)),e.linkProgram(f),e.deleteShader(v),e.deleteShader(x),{p:f,u:{}}}const l=d(t,`precision highp float;
uniform mat3 view;
uniform vec2 fov;
uniform vec2 heading;
uniform vec3 eye;
uniform sampler2D atlas,grain;
uniform vec4 lights[4];
uniform vec3 tints[4];
uniform float moment;
varying vec2 screen;
const float side=0.636619772;
const float pi=3.14159265;

vec3 backdrop(float slot,float u,float h){
  slot=mod(slot,4.);
  float coast=slot<.5?.825:(slot<1.5?.505:(slot<2.5?.619:.522));
  float ratio=slot<.5?.557:(slot<1.5?.75:(slot<2.5?.747:.732));
  if(slot>.5)u=slot<1.5?.237+.757*u:(slot<2.5?.135+.738*u:.015+.832*u);
  float row=coast-h/ratio;
  if(slot>.5&&row>.84)row=.84+.158*(1.-exp(-6.33*(row-.84)));
  row=clamp(row,.002,.998);
  vec3 c=texture2D(atlas,vec2(clamp(u,.001,.999),(slot+row)*.25),-16.).rgb;
  if(h>.219){
    vec3 high=mix(vec3(.016,.049,.17),vec3(.002,.009,.052),smoothstep(.36,1.48,h));
    float fade=smoothstep(coast*ratio-.085,coast*ratio-.002,h);
    c=mix(c,high,fade);
  }
  if(slot>.5)c*=1.-.73*smoothstep(.23,.665,-h);
  return c;
}
vec3 landscape(float a,float h){
  float z=a*side+.5;
  float u=fract(z), slot=floor(z);
  float t=.034;
  vec3 c=backdrop(slot,u*(1.-2.*t)+t,h);
  if (u<t)c=mix(backdrop(slot-1.,u*(1.-2.*t)+1.-t,h),c,smoothstep(-t,t,u));
  if (u>1.-t)c=mix(c,backdrop(slot+1.,(u-1.)*(1.-2.*t)+t,h),smoothstep(1.-t,1.+t,u));
  return c;
}
void main(){
  vec3 ray=normalize(view*vec3(screen*fov,1.));
  float d=max(.00001,length(ray.xz)),slope=ray.y/d;
  vec2 v=ray.xz/d;
  float a=atan(v.x,v.y);
  float h=slope+.022;
  float wave=0.;
  float s=-h;
  vec3 c;
  if(h>=0.||abs(a)>.815){
    c=landscape(a,h);
    if(h>.38){
      vec3 moonDir=normalize(vec3(-.56,.72,-.62));
      float m=distance(moonDir,ray);
      c+=vec3(.23,.32,.53)*exp(-m*12.);
      c+=vec3(.96,.94,.81)*(1.-smoothstep(.031,.033,m));
      c+=vec3(.4,.47,.58)*exp(-60.*abs(.032-m));
    }
  }else{
    // Water samples use the actual ray/river intersection, so ripples remain anchored while looking around.
    vec2 p=v*(15.65/(s+.022));
    vec2 w=p*.0024;
    float l=log(1.+s*17.);
    vec2 tm=vec2(moment*.004,moment*.005);
    vec2 n=texture2D(grain,w*.32+tm).rg+texture2D(grain,w*.95-tm).gb-1.;
    float fine=texture2D(grain,vec2(a*.31830989,l*.82)+tm).x-.5;
    float jitter=n.x*.28+n.y*.18+fine*.88;
    wave=clamp(.43+n.y*.17+jitter*.54,0.,1.);
    float depth=1.-exp(-s*7.);
    float theta=a+(.0005+depth*.012)*jitter;
    float z=max(.0003,s*(1.+n.y*.13)+fine*.032*depth);
    float q=clamp(1.-exp(-z*6.8)+jitter*depth*.14,.003,.99);
    vec3 textureWater=landscape(theta,-.092*q);
    vec3 mirror=landscape(theta+.004*n.y,clamp(z+jitter*(.018+depth*.26),.003,.58));
    c=mix(textureWater*(.9+.31*jitter),mirror*(.57+wave*.41),.09+smoothstep(.035,.36,s)*.34);
    c=mix(c,vec3(.008,.028,.081)+vec3(.04,.08,.14)*wave*wave,.08+.80*smoothstep(.08,.8,s));
    c+=max(vec3(0.),textureWater-.36)*pow(wave,5.)*.67*(1.-smoothstep(.2,1.,s));
    if(dot(v,heading)>.89){
      vec2 local=vec2(dot(p,vec2(heading.y,-heading.x)),dot(p,heading)-197.);
      float dx=local.x,dy=abs(local.y);
      float trail=smoothstep(-81.,-8.,dx)*(1.-smoothstep(-9.,12.,dx));
      float depthWave=dy-max(0.,(10.-dx)*.16)-2.;
      c+=vec3(.48,.67,.86)*trail*exp(-.56*abs(depthWave))*(.14+wave*.82);
      c*=1.-.66*(1.-smoothstep(14.,18.,abs(dx)))*(1.-smoothstep(2.,9.,dy));
      float lengthAlong=dot(v,vec2(heading.y,-heading.x))*197.+jitter*3.;
      float shine=(1.-smoothstep(11.,16.,abs(lengthAlong)))*smoothstep(.055,.059,s)*exp(-max(0.,s-.06)*23.);
      c+=vec3(1.,.57,.14)*shine*wave*wave*1.74;
    }
  }
  for(int i=0;i<4;i++){
    vec4 b=lights[i];
    if(b.w<.002) continue;
    vec3 bdir=normalize(b.xyz);
    if(h>=0.||abs(a)>.815){
      vec3 diff=ray-bdir;
      float k=dot(diff,diff);
      c+=tints[i]*b.w*(.072/(1.+18.*k)+.32/(1.+435.*k));
    }else{
      vec2 offset=v-normalize(b.xz);
      float k=dot(offset,offset);
      float light=.9/(1.+k*1350.)+.37/(1.+k*104.);
      c+=tints[i]*b.w*light*(.025+pow(wave,4.))*(.46+.54*exp(-abs(s-b.y/length(b.xz))*4.));
    }
  }
  gl_FragColor=vec4(c,1.);
}
`),a=d(r,`precision highp float;
varying vec3 surface,normal;
varying float mat;
uniform vec3 eye;
uniform sampler2D grain,atlas;
uniform vec4 lights[4];
uniform vec3 tints[4];
uniform float moment;
const float tau=6.2831853;
vec3 imageReflection(vec3 ray){
  float z=atan(ray.x,ray.z)*.63661977+.5;
  float v=clamp(.802-ray.y*1.83,.012,.988);
  vec3 col=texture2D(atlas,vec2(fract(z),(mod(floor(z),4.)+v)*.25),1.9).rgb;
  return col;
}
void main(){
  vec3 N=normalize(normal),V=normalize(eye-surface);
  vec3 R=reflect(-V,N);
  float r=length(surface.xz),a=atan(surface.x,surface.z);
  vec3 c=vec3(0.);
  float alpha=1.;
  vec3 illumination=vec3(0.);
  for(int i=0;i<4;i++){
    vec4 b=lights[i];if (b.w<.001) continue;vec3 d=normalize(b.xyz);
    illumination+=tints[i]*b.w*(max(dot(N,d),0.)*.12+pow(max(0.,dot(R,d)),24.)*.84+.055);
  }
  vec3 gold=vec3(1.,.64,.25);
  float span=abs(fract(a*1.9098593)-.5)*2.;
  float lamp=1./(1.+pow((1.-span)*8.,2.));
  if(mat>9.5){
    c=vec3(1.,.86,.48);
  }else if(mat>8.5){
    float ang=atan(N.x,N.z);
    c=vec3(.87,.051,.016)*(.73+.23*cos(ang*28.))+.074*illumination;
  }else if(mat>7.5){
    float glint=pow(max(0.,dot(R,normalize(vec3(-.47,.32,.72)))),12.);
    c=vec3(.97,.61,.18)*(.35+.73*abs(dot(V,N)))+vec3(.9,.72,.26)*glint+illumination*.16;
  }else if(mat>6.5){
    float angle=atan(N.x,N.z);
    float core=max(0.,dot(N,V));
    float cap=abs(N.y);
    float lines=pow(.5+.5*cos(16.*angle),18.);
    float silk=.96+.06*cos(16.*angle)+.036*sin(surface.y*1200.);
    c=mix(vec3(.54,.006,.013),vec3(1.18,.112,.033),pow(core,.46))*silk;
    c+=vec3(.32,.75,.34)*pow(core,12.)*.39;
    c+=vec3(.10,.52,.19)*max(lines*.79,1.-smoothstep(.003,.022,abs(cap-.826)));
    c*=1.-.5*smoothstep(.78,1.,cap);
    c+=illumination*.125;
  }else if(mat<.5){
    // Dark slate tile deck, brass inlay and pools of warm light under each stanchion.
    vec2 p=surface.xz;
    vec2 cell=fract(p*vec2(1.65,.805));
    float joint=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)*1.8);
    float ao=1.-.76*exp(-abs(r-3.06)*12.);
    float tile=.84+.25*texture2D(grain,floor(p*vec2(1.65,.805))*.273).r;
    float stone=texture2D(grain,p*.52).r*.65+texture2D(grain,p*.035).g*.35;
    vec3 c0=vec3(.055,.081,.139)+vec3(.062,.065,.073)*stone;
    float fresnel=pow(1.-V.y,2.);
    c=(c0+vec3(.07,.10,.16)*fresnel+illumination*.56)*tile;
    c+=gold*exp(-max(0.,3.02-r)*5.)*(.27+lamp*1.08)*(.63+stone);
    c+=gold*(.70+.1*stone)*lamp*exp(-abs(3.-r)*1.65)*.23;
    c*=ao*(.32+.68*smoothstep(.001,.006,joint));
    float brass=min(min(abs(r-2.31),abs(r-2.35)),min(abs(r-1.04),abs(r-.99)));
    float star=abs(fract(a*1.27324+.5)-.5);
    float edge=abs(.18+.8*pow(max(0.,1.-star*2.),2.8)-r);
    float notches=step(.913,r)*step(r,.967)*step(.87,fract(a*15.27887));
    float rays=(1.-smoothstep(.003,.009,edge))*step(r,1.);
    float symbol=max(max(rays,notches),1.-smoothstep(.001,.006,brass));
    c=mix(c,vec3(.61,.414,.214)*(.65+.3*stone)+illumination*.4,symbol);
  }else if(mat<1.5){
    // Laminated blue glass, grazing-angle reflections, LED spill at the edges.
    float y=surface.y;
    float f=pow(1.-abs(dot(N,V)),2.4);
    vec3 reflection=imageReflection(R);
    float seam=pow(span,66.);
    float glow=exp(-abs(y-.12)*8.)+.51*exp(-abs(y-.989)*20.);
    c=vec3(.014,.081,.167)+reflection*.58+illumination*.50+gold*glow*.74+vec3(.41,.57,.72)*seam;
    alpha=clamp(.134+.53*f+.28*glow+.27*seam,.1,.68);
    if(abs(a)>.789){
      float wave=.365+.096*sin(24.*a)+.054*sin(48.*a);
      float curve=.5+.5*cos(132.*(y-wave));
      float filigree=pow(curve,8.)*(1.-smoothstep(.12,.49,y-wave));
      vec3 red=vec3(.415,.039,.048)*(.64+.35*y+.08*cos(a*125.));
      c=red+gold*(.33*glow+.37*filigree)+illumination*.33;
      alpha=.94;
    }
  }else if(mat<2.5||mat>5.5){
    float bright=step(5.5,mat);
    float f=pow(1.-abs(dot(N,V)),3.);
    float y=R.y;
    vec3 chrome=imageReflection(R);
    float high=exp(-95.*abs(y-.38))+.5*exp(-50.*abs(y+.28))+.67*exp(-66.*abs(y-.035));
    vec3 bands=vec3(.035,.05,.091)+vec3(.34,.43,.62)*pow(max(0.,y),3.);
    bands+=vec3(.88,.57,.25)*(.35+.68*lamp)*exp(-9.*abs(y+.55));
    float sheen=pow(max(0.,dot(R,normalize(vec3(.36,.47,-.77)))),48.);
    c=(.17+.25*bright)*chrome+(.52+bright*.36)*bands+(.18+.45*bright)*illumination;
    c+=vec3(.96,.74,.49)*(high+sheen)*(.5+bright*.5)+vec3(.35,.41,.6)*f;
    if(bright>.5)c=c*vec3(1.,.84,.6)+vec3(.17,.091,.035);
    if(surface.y<.19)c+=gold*.18*lamp;
  }else if(mat<3.5){
    c=vec3(1.,.819,.494)+.10*illumination;
  }else if(mat<4.5){
    c=vec3(.027,.039,.068)+max(0.,N.y)*vec3(.10,.137,.19)+illumination*.26;
    c+=gold*exp(-abs(surface.y-.07)*33.)*.43;
  }else{
    c=vec3(.50,.70,.94);
    alpha=.42;
  }
  gl_FragColor=vec4(c,alpha);
}
`),y=d(t,`precision highp float;
uniform mat3 view;
uniform vec2 fov;
uniform vec3 eye;
uniform sampler2D guests;
uniform vec4 lights[4];
uniform vec3 tints[4];
varying vec2 screen;
void main(){
  vec3 ray=normalize(view*vec3(screen*fov,1.));
  // Intersect a cylindrical foreground spanning the two groups either side of the steps.
  vec2 dir=normalize(ray.xz);
  float a=dot(dir,eye.xz),distance=sqrt(1.85*1.85-dot(eye.xz,eye.xz)+a*a)-a;
  vec2 hit=eye.xz+distance*dir;
  float phi=atan(hit.x,hit.y);
  float h=eye.y+ray.y*distance/max(.00001,length(ray.xz));
  float u=(abs(phi)-.062)/1.14;
  if(phi>0.)u+=.026*sin(u*6.283);
  if(u<.001||u>.50||h>1.98||h<-.08)discard;
  float f=(2.045-h)/1.27;
  float v=f<.726?f:.726+.273*(1.-exp(-3.7*(f-.726)));
  vec4 t=texture2D(guests,vec2(.5+sign(phi)*u,v));
  if(t.a<.003)discard;
  vec3 bounce=vec3(0.);
  for(int i=0;i<4;i++){
    vec4 l=lights[i];
    if(l.w>.003)bounce+=l.w*tints[i]*(.2+.8*max(0.,dot(dir,normalize(l.xz))));
  }
  vec3 col=t.rgb*vec3(.82,.78,.87)+vec3(.012,.016,.046);
  col+=bounce*(t.rgb*.097+vec3(.020,.012,.012))*smoothstep(.44,1.98,h);
  col*=.48+.52*smoothstep(.02,.95,h);
  float fade=smoothstep(.0,.22,h);
  gl_FragColor=vec4(col,t.a*fade);
}
`),s=d(n,b),o=d(n,c),p=d(T,b);return{world:l,deck:a,people:y,streak:s,spark:o,boat:p,uniforms:w,gl:e}}function Gt(e){const{world:t,deck:i,people:r,streak:n,spark:c,boat:b,uniforms:T}=Se&&Se.gl===e?Se:At(e);Se=null;for(const{p:k,u:z}of[t,i,r,n,c,b]){if(!e.getProgramParameter(k,e.LINK_STATUS))throw Error(e.getProgramInfoLog(k));for(const X of T)z[X]=e.getUniformLocation(k,X)}function w(k){const z=k.u;if(e.useProgram(k.p),e.uniform3fv(z.eye,j.eye),e.uniformMatrix3fv(z.view,!1,j.view),e.uniform2f(z.fov,j.sx,j.sy),e.uniform1f(z.moment,te%4096),e.uniform1i(z.atlas,0),e.uniform1i(z.grain,1),e.uniform1i(z.guests,2),e.uniform4fv(z["lights[0]"],st),e.uniform3fv(z["tints[0]"],rt),e.uniform1f(z.dpi,me*Pe(N.zoom)),z.heading!==null){const X=.112+te*.017;e.uniform2f(z.heading,R(X),P(X))}}function h(k,z){const X=e.createTexture();return e.activeTexture(e.TEXTURE0+k),e.bindTexture(e.TEXTURE_2D,X),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,z),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,z),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,k===0?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),X}const d=document.createElement("canvas"),l=$(2048,e.getParameter(e.MAX_TEXTURE_SIZE));d.width=d.height=l;const a=d.getContext("2d",{alpha:!1});a.imageSmoothingQuality="high",_e.slice(0,4).forEach((k,z)=>a.drawImage(k,0,z*l/4,l,l/4)),h(0,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,d),e.generateMipmap(e.TEXTURE_2D),d.width=d.height=1;const y=new Uint8Array(256*256*4);for(let k=0;k<y.length;k++)y[k]=Math.random()*256;h(1,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,256,256,0,e.RGBA,e.UNSIGNED_BYTE,y),h(2,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,_e[4]);const s=$e||bt();function o(k,z){const X=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,X),e.bufferData(e.ARRAY_BUFFER,z?k.byteLength:k,z?e.DYNAMIC_DRAW:e.STATIC_DRAW),X}const p=o(new Float32Array([-1,-1,3,-1,-1,3])),u=o(s.opaque),m=o(s.panes),f=et||xt(),v=o(f),x=tt||gt(),E=o(x);$e=et=tt=null;const g=o(J,!0),A=o(ee,!0);function S(k){e.bindBuffer(e.ARRAY_BUFFER,k),e.enableVertexAttribArray(0),e.enableVertexAttribArray(1),e.enableVertexAttribArray(2),e.vertexAttribPointer(0,3,e.FLOAT,!1,28,0),e.vertexAttribPointer(1,3,e.FLOAT,!1,28,12),e.vertexAttribPointer(2,1,e.FLOAT,!1,28,24)}const _=s.lamps,L=s.opaque.length/7,C=s.panes.length/7;function M(){e.viewport(0,0,U.width,U.height),e.disable(e.DEPTH_TEST),e.depthMask(!0),e.clear(e.DEPTH_BUFFER_BIT),e.disable(e.BLEND),w(t),e.bindBuffer(e.ARRAY_BUFFER,p),e.enableVertexAttribArray(0),e.disableVertexAttribArray(1),e.disableVertexAttribArray(2),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),re>0&&(w(n),S(g),e.bufferSubData(e.ARRAY_BUFFER,0,J.subarray(0,re)),e.drawArrays(e.LINES,0,Math.floor(re/14)*2));const k=se/7,z=.112+te*.017,X=R(z),Y=P(z);if(Y>.59){for(let G=-12;G<=8;G+=2){const de=192*X+G*Y,ge=192*Y-G*X;Q(de,-10.5,ge,13*Pe(N.zoom),.265,.137,.032),G>-12&&Q(de,-8.3,ge,12*Pe(N.zoom),.264,.17,.051)}Q(196*X+2.5*Y,-3.76,196*Y-2.5*X,8,.87,.08,.02)}for(const[G,de,ge]of _)Q(G,de,ge,62,.11,.048,.009),Q(G,de,ge,14,.42,.23,.088);w(c),S(A),e.bufferSubData(e.ARRAY_BUFFER,0,ee.subarray(0,se)),e.drawArrays(e.POINTS,0,k),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.disable(e.BLEND),Y>.59&&(w(b),S(E),e.drawArrays(e.TRIANGLES,0,x.length/7)),w(i),S(u),e.drawArrays(e.TRIANGLES,0,L),e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.depthMask(!1),S(m),e.drawArrays(e.TRIANGLES,0,C),e.blendFunc(e.ONE,e.ONE),w(c),S(A),e.drawArrays(e.POINTS,k,se/7-k),Math.abs(Le(N.yaw))<2.36&&(e.disable(e.DEPTH_TEST),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),w(r),e.bindBuffer(e.ARRAY_BUFFER,p),e.enableVertexAttribArray(0),e.disableVertexAttribArray(1),e.disableVertexAttribArray(2),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.drawArrays(e.TRIANGLES,0,3)),e.depthMask(!0),e.enable(e.DEPTH_TEST),e.disable(e.BLEND),w(i),S(v),e.drawArrays(e.TRIANGLES,0,f.length/7)}function fe(){if(!e.drawingBufferWidth||!e.drawingBufferHeight||e.isContextLost())throw Error("WebGL unavailable");const k=new Uint8Array(4);if(e.readPixels(e.drawingBufferWidth>>1,e.drawingBufferHeight>>1,1,1,e.RGBA,e.UNSIGNED_BYTE,k),e.isContextLost()||e.getError()!==e.NO_ERROR)throw Error("Incomplete first frame")}return{paint:M,confirmFrame:fe,name:"webgl",triangles:(L+C+x.length/7+f.length/7)/3}}const Ht="HAPPY NEW YEAR";let Ee=null,ct=null;const Ot=e=>{const t=Z(e,0,1);return t*t*(3-2*t)};function Et(){if(ct)return ct;const e=document.createElement("canvas");e.width=256,e.height=224;const t=e.getContext("2d",{willReadFrequently:!0});t.font='bold 176px "Times New Roman", "Noto Serif", Georgia, serif',t.textBaseline="alphabetic",t.fillStyle="#fff",t.textAlign="center";const i={};for(const r of new Set(Ht.replace(/ /g,""))){t.clearRect(0,0,256,224),t.fillText(r,128,186);const n=t.getImageData(0,0,256,224).data;let c=256,b=0,T=224,w=0;for(let s=0;s<224;s++)for(let o=0;o<256;o++)n[(s*256+o)*4+3]>120&&(c=$(o,c),b=ae(o,b),T=$(s,T),w=ae(s,w));const h=w-T+1,d=(b-c+1)/h,l=[],a=(s,o)=>n[(Math.round(o)*256+Math.round(s))*4+3]>108,y=h/30;for(let s=0;s<30;s++){const o=(s+.46)*y+T;for(let p=c+y*(s%2?.7:.22);p<=b+1;p+=y){if(!a(p,o))continue;const u=!(a(p-y,o)&&a(p+y,o)&&a(p,o-y)&&a(p,o+y));l.push([(p-c)/h+F(-.011,.011),(o-T)/h+F(-.011,.011),u])}}i[r]={width:d,samples:l}}return e.width=e.height=1,ct=i,i}function Ve(e){const t=R(e),i=P(e),r=R(.098),n=P(.098),c=.864-.204*Z((I/D-.54)/.94,0,1),b=c*I/D;return{yaw:e,s:t,c:i,p:r,q:n,sy:c,sx:b,w:I,h:D}}function lt(e,t,i){const r=(2*t-1)*e.sx,n=(1-2*i)*e.sy;return[e.c*r+e.s*(e.q-n*e.p),e.p+e.q*n,-e.s*r+e.c*(e.q-n*e.p)]}function Qe(e){const t=Et(),i=[],r=I/D>1.05,n=r?.18:Z(.203+(I/D-.46)*.035,.19,.218),c=r?.125:.142,b=h=>h===" "?.44:t[h].width+c,T=h=>[...h].reduce((d,l)=>d+b(l),-c);function w(h,d,l,a){const y=T(h)*d;let s=(I-y)*.5;for(const o of h){if(o!==" "){const p=t[o],u=(s+p.width*d*.5-I*.5)*.22;for(const m of p.samples){const f=s+m[0]*d-I*.5,v=l+(m[1]-.5)*d,x=F(0,1),E=m[2],g=F(235,257),A=F(0,H),S=F(.35,2.1),_=.74+a*.12+Math.abs(f)/(y*.5)*.098+x*.092;i.push({x:f,y:v,ox:u,oy:n*D+a*3,seed:x,edge:E,depth:g,phase:A,speed:F(5,15),size:Z(d/40,.85,1.55),on:_,off:5.21+F(-.09,.69)+a*.12,dx:P(A)*S*d*.88+f*.14,dy:R(A)*S*d*.79,fall:d*F(1.45,2.9)})}}s+=b(o)*d}}{const h=$(.838*I/T("NEW YEAR"),D*(r?.056:.049)),d=$(h*1.19,D*.068);w("HAPPY",d,n*D-h*.72,0),w("NEW YEAR",h,n*D+d*.72,1)}e.stars=i,e.center=n,e.single=r}function Xt(e,t){if(t<.66||t>7.74)return;const i=e.s,r=e.c,n=e.p,c=e.q,b=e.sy*2/e.h,T=O.name!=="webgl",w=Ae<.85||T,h=e.single?D/625:I/425,d=Z(h,.83,1.52);let l=0;for(const a of e.stars){l++;const y=t-a.on;if(y<0)continue;const s=ae(0,t-a.off),o=1-Ot((s-.15)/(.75+a.seed*.88));if(o<.003)continue;const p=1-Oe(ae(0,1-y/(.64+.21*a.seed)),3.2),u=s*(1.32-.26*s),m=1-p,f=R(a.phase+a.speed*t),v=a.ox+(a.x-a.ox)*p+a.dx*(u+.048*m)+f*.21,x=a.oy+(a.y-a.oy)*p+a.dy*(u+.046*m)+a.fall*s*s+P(a.phase+t*2)*.34,E=a.depth,g=b*E,A=v*g,S=(e.h*.5-x)*g,_=c*E-n*S+.157,L=i*_+r*A,C=1.652+n*E+c*S,M=r*_-i*A,fe=(.86+.23*f+.37*a.seed)*(a.edge?1.06:.86),k=o*fe*$(1,.2+y*5.8),z=d*(a.edge?4.15:3.52)*(.89+.28*a.seed)*$(1,a.size),X=.53+a.seed*.28;if(Q(L,C,M,z,k*1.48,k*(X+.14),k*(.26+a.seed*.2)),!w&&l%3===0&&Q(L,C,M,13*d,k*.153,k*.067,k*.008),!w&&l%20===1){const Y=Oe(ae(0,f),9)*o;if(Y>.04&&(Q(L,C,M,17*d,Y*.93,Y*.62,Y*.27),l%3===0)){const G=g*d*Yt(l)*Y;he(L-r*G,C,M+i*G,0,0,0),he(L,C,M,.97,.89,.56),he(L+r*G,C,M-i*G,0,0,0),he(L,C,M,.97,.89,.56),he(L,C-G*1.34,M,0,0,0),he(L,C,M,.94,.79,.41),he(L,C+G*1.34,M,0,0,0),he(L,C,M,.94,.79,.41)}}if(l%(w?9:4)===0&&(m>.025||s>.025)){const Y=g*(s>.025?.065:.145),G=Y*(s>.025?a.dx:(a.x-a.ox)*m),de=Y*(s>.025?a.dy+a.fall*s*2:(a.y-a.oy)*m);he(L,C,M,k*.67,k*.37,k*.14),he(L-r*G,C+de,M+i*G,0,0,0)}if(l%(w?23:9)===0&&p>.9&&s<.18){const Y=(t*.71+a.seed*11)%1,G=o*(1-Y)*.72,de=Y*a.dx*.078*g;Q(L+de*r,C-Y*Y*a.fall*.23*g,M-de*i,d*3.26,G,G*.61,G*.24)}}}function Yt(e){return 3.6+e%13*.33}function Vt(e,t){if(t>1.42)return;const i=!e.single,r=i?7:11;for(let n=0;n<r;n++){const c=(n/(r-1)-.5)*2,b=t+.19-.13*Math.abs(c),T=1.002-.077*Math.abs(c);for(let w=0;w<38;w++){const h=(b-.0125*w)/T;if(h<0||h>1)continue;const d=.5+c*(.06+(i?.153:.22)*h)+R(n*9+.87*w)*w*32e-5,l=e.center+(.551-e.center)*Oe(1-h,1.54)+.018*c*c,a=lt(e,d,l),y=240,s=ue(-w*.076);w===0&&(Q(a[0]*y,a[1]*y+1.65,a[2]*y,28,.93,.35,.094),Q(a[0]*y,a[1]*y+1.65,a[2]*y,10,2.35,2.04,1.51)),Q(a[0]*y,a[1]*y+1.65,a[2]*y,5,s*1.5,s*.83,s*.25)}}}let Qt=0;function Kt(e){const t=e.single,i=[];function r(c,b,T,w,h,d,l=!1){i.push({t:c,x:b,y:T,r:t?w*.51:w,kind:h,tint:d,opening:l})}function n(c,b,T,w,h,d,l=2,a=.09){r(c,b,T,w,l,h),r(c+a,1-b,T+.012,w*.98,l,d)}return oe?(r(-.6,.15,.344,.153,0,0),r(-.41,.85,.34,.142,0,1)):(n(-.49,t?.143:.164,.258,.221,0,1,2),n(-.18,t?.325:.34,.361,.107,2,3,0),n(.31,.067,.105,.141,3,0,0),n(.82,.091,.356,.167,1,2,2),n(1.17,.064,.139,.115,0,3,2),n(1.65,t?.372:.35,t?.344:.383,.094,2,1,0),n(2.12,.107,.342,.156,0,1,2),n(2.56,.105,.097,.125,4,0,0),r(2.81,.49,.367,.115,1,3),n(3.24,.19,.346,.113,2,0,0),n(3.62,.052,.177,.149,1,3,2),n(4.07,.258,t?.345:.38,.111,3,4,0),n(4.62,.115,.328,.15,0,1,2),n(4.89,.129,.097,.122,2,0,1),n(5.34,.061,.244,.147,4,3,0),n(5.94,.29,.342,.156,0,1,2),n(6.27,.177,.167,.192,1,2,2),r(6.56,.5,.213,.297,2,0),n(6.94,.055,.314,.128,0,3,0),n(7.26,.312,.14,.154,3,1,0),n(7.57,.17,.36,.151,0,0,2),r(7.82,.51,.305,.166,3,1)),i.sort((c,b)=>c.t-b.t)}function Zt(e=!1){if(!q)return;e&&(ne.clear(),be=xe=0,W.yaw=N.yaw,W.pitch=.098,W.zoom=1,oe&&Object.assign(N,W));const t=N.yaw;Ye(),we=[];const i=Ee=Ve(t);ce&&ce.stars&&ce.w===I&&ce.h===D?Object.assign(i,{stars:ce.stars,center:ce.center,single:ce.single}):Qe(i),ce=null,i.events=Kt(i),i.begin=te-.68,i.idx=0,i.salute=!1,i.sideBurst=0,Be=te+8.05,jt=te+14;const r=B("replay");!oe&&r.animate&&r.animate([{transform:"scale(.92)"},{transform:"scale(1)"}],{duration:360}),ie()}function Jt(){if(!Ee)return;const e=Ee;(e.w!==I||e.h!==D)&&(Object.assign(e,Ve(e.yaw)),Qe(e));const t=te-e.begin;if(!oe&&Math.abs(Le(N.yaw-e.yaw))>.64&&t>=e.sideBurst&&(pe(.25,.153,.126,0,2,.46),pe(.74,.213,.132,1,0,.63),pe(.512,.109,.12,2,0,1.12),e.sideBurst=t+1.43),t>8.04){Ee=null;return}for(;e.idx<e.events.length&&t>=e.events[e.idx].t-.78;){const i=e.events[e.idx++];t-i.t<3.16&&pe(i.x,i.y,i.r,i.tint,i.kind,i.t-t,e)}if(oe||Vt(e,t),(oe||t<7.75)&&Xt(e,oe?2.6:t),t>.74&&t<1.75&&!oe){const i=lt(e,.5,e.center),r=ue(-6*(t-.74));Q(i[0]*245,i[1]*245+1.65,i[2]*245,192,r*1.4,r*.81,r*.26)}}function $t(){const e=Qt++,t=I/D>1.05,i=F(.09,.268),r=F(.734,.914),n=F(.02,.12),c=F(.132,.228),b=t?.56:1,T=[0,1,2,3,4,0,1,2][e%8],w=e%4;pe(i,w%2?c:.322,b*F(.145,.213),T,w%2?2:0,.68),pe(r,w%2?.317:c,b*F(.142,.215),[2,0,1,4,0,3,2,0][e%8],w%2?0:2,.81+n),pe(F(.372,.635),w===2?.32:F(.142,.276),b*F(.173,.25),e%3?0:3,w===2?1:2,1.095),e%2===0&&pe(F(.317,.691),.388,b*.103,w===0?1:5,0,1.217),e%3===1&&pe(F(.366,.685),.116,b*.123,(T+2)%6,0,1.42),Be=te+F(.89,1.23)}const Tt=Array.from({length:2260},()=>{const e=Xe()*H,t=F(.243,1.53),i=P(t)*1690;return[R(e)*i,R(t)*1690,P(e)*i,F(.14,.82),F(.3,3),Xe()*H]}),Rt=[[[1,.64,.24],[1,.88,.59],[1,.35,.08]],[[1,.27,.29],[1,.75,.47],[1,.21,.44]],[[.26,.72,1],[.82,.94,1],[.32,.39,1]],[[1,.8,.53],[1,.96,.84],[1,.44,.19]],[[.81,.42,1],[1,.69,.85],[.37,.74,1]],[[.29,1,.77],[1,.95,.62],[.15,.53,1]]];let we=[],Be=0,en=0;function pe(e,t,i,r,n,c=.84,b=null){const T=b?lt(b,e,t):qt(e*I,t*D),w=Ne(T[0],T[2])||.01,h=yt(T[0],T[2]),d=F(187,360),l=Z(T[1]/w,.135,3.9),a=1.65+l*d,y=d*R(h),s=d*P(h),o=Z((b?b.sx:j.sx)*2*i,.046,.3)*(d/Pe(1+l*l))*(1+l*.67),p=[],u=oe?65:i*(I>D?1.65:1)<.135?115:n===1?185:245,m=F(0,H),f=Rt[r];for(let v=0;v<u;v++){const x=(v+.5)/u,E=2.3999632*v+m,g=x*H,A=1-2*x,S=Pe(1-A*A);let _=P(E)*S,L=R(E)*S,C=A,M=F(.85,1.04);if(n===1){const z=g+m;_=P(z)*P(h)-R(h)*R(z)*.19,C=-P(z)*R(h)-P(h)*R(z)*.19,L=R(z),M=F(.976,1.014)}else if(n===3){const z=R(g),X=P(g);_=z*z*z*P(h),C=-z*z*z*R(h),L=(13*X-5*P(2*g)-2*P(3*g)-P(4*g)+2)*.061,M=F(.947,1.04)}v%5===0&&n!==3&&(M*=F(.28,.63)),n===2&&(M*=F(.72,1.04));const fe=f[v%5===0?1:v%6===3?2:0],k=o*M;p.push({x:_*k,y:L*k,z:C*k,c:fe,die:F(.72,1.1)*(n===2?2.8:n===1?1.63:2.06),speed:F(2.25,2.83)*(n===2?.83:1),phase:Xe()*H,hot:F(.56,1.24)})}we.length>=19&&we.shift(),we.push({x:y,y:a,z:s,dist:d,a:h,radius:o,sparks:p,form:n,palette:r,life:te+c,travel:.78,lit:c<=0,played:c<=0,g:o*(n===2?.159:n===3?.067:.133),w:F(-.04,.05)*o})}function ft(e=.5,t=.245){if(!q||!le)return;N.pitch<-.29&&(W.pitch=.13,W.zoom=1),K&&K.lift();const i=en++%6;pe(e,t,j.ratio>1?.128:.253,[0,1,2,3,4,5][i],[2,3,1,0,2,0][i],.58),oe||(pe(Z(e-.17,.08,.92),$(.4,t+.098),.108,(i+2)%6,0,1.005),pe(Z(e+.23,.08,.92),$(.4,t+.042),.14,(i+1)%6,2,1.31)),Ee||(Be=$(Be,te+.92)),ie()}function tn(){se=0,re=0,st.fill(0),rt.fill(0);let e=0;const t=j.view;for(let r=0;r<Tt.length;r++){const n=Tt[r];if(n[0]*t[6]+n[1]*t[7]+n[2]*t[8]<330)continue;let c=n[3]*(.71+.28*R(n[5]+te*n[4]));Q(n[0],n[1],n[2],1.4+c*2.8,c,c*.92,c*.87),r%14===0&&Q(n[0],n[1],n[2],15,c*.12,c*.135,c*.24)}Jt(),!oe&&te>=Be&&$t();const i=Ae<.84||O.name!=="webgl";for(let r=we.length-1;r>=0;r--){const n=we[r],c=te-n.life,b=n.g;if(c>3.19){we.splice(r,1);continue}if(c<-n.travel)continue;const T=n.x*t[6]+n.y*t[7]+n.z*t[8]>0,w=Rt[n.palette][0];if(c<0){if(!n.played&&T&&le&&(K&&K.lift(),n.played=!0),!T)continue;const s=1+c/n.travel;for(let o=0;o<(i?34:58);o++){const p=s-o*.0047;if(p<0)break;const u=n.x+(1-p)*n.radius*.12,m=n.y-(n.y+14)*Oe(1-p,1.54),f=ue(-o*.068);o||(Q(u,m,n.z,28,1,.49,.168),Q(u,m,n.z,9,2,1.72,.95)),Q(u+R(o*6.92+c*5)*o*.022,m,n.z,3.1,f,f*.76,f*.39)}continue}if(!n.lit&&le&&(n.lit=!0,K&&T&&K.boom(130)),e<4&&(st.set([n.x,n.y,n.z,1.23*ue(-c*1.54)+.22*ue(-c*.92)],4*e),rt.set(w,3*e),e++),!T)continue;const h=ue(-c*5.5);h>.007&&(Q(n.x,n.y,n.z,170,h,h*.6,h*.25),Q(n.x,n.y,n.z,44,h*4,h*3,h*2));const d=n.form===2,l=i?5:d?11:8,a=d?.84:.47,y=O.name==="canvas"?3:i?2:1;for(let s=0;s<n.sparks.length;s+=y){const o=n.sparks[s],p=c/o.die;if(p>=1)continue;const u=$(1,2.1*(1-p))*o.hot,m=u*(.75+.25*R(o.phase+c*22)),f=1-ue(-c*o.speed);let v=n.x+o.x*f+c*n.w,x=n.y+o.y*f-c*c*b,E=n.z+o.z*f;const g=o.c[0],A=o.c[1],S=o.c[2],_=2.7+o.hot*1.86;Q(v,x,E,_,m*(g+.64),m*(A+.48),m*(S+.42)),s%3===1&&Q(v,x,E,12,m*g*.45,m*A*.45,m*S*.45);let L=u*.94;const C=$(c,a)/l,M=ue(C*o.speed);let fe=1-f;for(let k=1;k<=l;k++){const z=k/l,X=c-C*k;fe*=M;const Y=1-fe,G=n.x+o.x*Y+X*n.w,de=n.y+o.y*Y-X*X*b,ge=n.z+o.z*Y,nt=u*(1-z)*(.82-.57*z)*(.8+.2*R(k*2.55+o.phase+te*6));if(he(v,x,E,g*L,A*L,S*L),he(G,de,ge,g*nt,A*nt,S*nt),k%3===1||d&&k%2===0){const wt=m*(1-z)*(.53+.41*R(o.phase+k*11+te*17)),Wt=z*.009*n.radius;Q(G+Wt*R(o.phase+k*6.2),de-Wt*(1+R(k+o.phase)),ge,3.7,wt*g*1.6,wt*A*1.5,wt*S*1.26)}L=nt,v=G,x=de,E=ge}}}}function St(){function e(){if(Math.abs(Le(N.yaw))>2.3)return;const s=_e[4],o=D/(j.sy*6.5),p=(f,v,x=1.85)=>ze(R(f)*x,v,x*P(f));t.save();const u=p(0,2.045),m=p(0,.55);if(u&&m){const v=s.naturalWidth/140;for(let x=0;x<140;x++){const E=((x+.5)/140-.5)*1.14+(x<70?-.062:.062),g=p(E,2.045),A=p(E,.45),S=p(E+1.14/140,2.045);if(!g||!A||!S||g[0]<-50||g[0]>I+50)continue;const _=g[0],L=ae(.5,S[0]-_);A[1]>g[1]&&t.drawImage(s,x*v,0,v+.2,s.naturalHeight,_,g[1],L+.65,A[1]-g[1])}}for(const f of[-1,1]){const v=p(.632*f,3.38),x=p(.632*f,0),E=ze(.552*f,2.04,1.691),g=ze(.552*f,3.24,1.691);if(v&&x&&(t.lineWidth=o*.27,t.strokeStyle="#2b2227",t.beginPath(),t.moveTo(v[0],v[1]),t.lineTo(x[0],x[1]),t.stroke()),E&&g&&E[0]>-64&&E[0]<I+64){const A=D*.041/(j.sy*E[2]),S=E[0],_=E[1];t.strokeStyle="#d6a360",t.lineWidth=1,t.beginPath(),t.moveTo(g[0],g[1]),t.lineTo(S,_+A*1.6),t.stroke();const L=t.createRadialGradient(S,_,0,S,_,A);L.addColorStop(0,"#ff9c46"),L.addColorStop(.64,"#fb2b1e"),L.addColorStop(1,"#aa110b"),t.fillStyle=L,t.beginPath(),t.ellipse(S,_,A,A*.84,0,0,H),t.fill(),t.strokeStyle="#ffc365",t.stroke();for(let C=1;C<=2;C++)t.beginPath(),t.ellipse(S,_,A*C*.34,A*.84,0,0,H),t.stroke();t.fillStyle="#e0a04e",t.fillRect(S-A*.3,_-A*.85,A*.6,A*.14),t.fillRect(S-A*.3,_+A*.78,A*.6,A*.14),t.fillStyle="#d72f18",t.fillRect(S-A*.12,_+A*1.08,A*.24,A*.54)}}t.restore()}const t=U.getContext("2d",{alpha:!1}),i=[.825,.505,.619,.522],r=[.557,.75,.747,.732],n=1280,c=document.createElement("canvas"),b=407,T=845;c.width=n*4+72,c.height=555;const w=c.getContext("2d",{alpha:!1}),h=w.createLinearGradient(0,0,0,c.height);h.addColorStop(0,"#040c2b"),h.addColorStop(.185,"#040c2b00"),h.addColorStop(.74,"#040c2b00"),h.addColorStop(1,"#04102ad4"),w.fillStyle="#040c2b",w.fillRect(0,0,c.width,c.height);for(let s=0;s<4;s++){const o=_e[s],p=o.naturalWidth,u=p*.034,m=r[s]*T,f=i[s],v=s*n;w.drawImage(o,u,0,p-2*u,o.naturalHeight*f,v,b-f*m,n,f*m),w.drawImage(o,u,f*o.naturalHeight,p-2*u,o.naturalHeight*(1-f),v,b-1,n,c.height-b+1);const x=_e[(s+1)%4];for(let E=0;E<24;E++)w.globalAlpha=(E+1)/25,w.drawImage(x,x.naturalWidth*(.034-(24-E)*.932/n),0,x.naturalWidth*.932/n,x.naturalHeight*i[(s+1)%4],v+n-24+E,0,1,b);w.globalAlpha=1}w.fillStyle=h,w.fillRect(0,0,c.width,c.height),w.drawImage(c,0,0,72,c.height,n*4,0,72,c.height);function d(){const s=t.createLinearGradient(0,0,0,D);s.addColorStop(0,"#020721"),s.addColorStop(.36,"#040c2b"),s.addColorStop(.78,"#040c2b"),s.addColorStop(1,"#071632"),t.fillStyle=s,t.fillRect(0,0,I,D);const o=R(N.pitch),p=P(N.pitch),u=Ae>.85?3:5,m=v=>Math.atan((2*v/I-1)*j.sx*p);let f=m(0);for(let v=0;v<I;v+=u){const x=m(v+u),E=P(f),g=(f+N.yaw)*2/ke+.5,A=fe=>(1-(p*fe-o*E)/ae(.05,o*fe+p*E)/j.sy)*D*.5,S=A(-.022),_=A(b/T-.022),L=A(-.412),C=(g-4*Math.floor(g*.25))*n,M=(x-f)*2/ke*n;_<D&&S>0&&t.drawImage(c,C,0,M+.18,b,v,_,u+.6,S-_+1),S<D&&L>0&&t.drawImage(c,C,b,M+.18,c.height-b,v,S,u+.6,L-S+1),f=x}}function l(){t.globalCompositeOperation="lighter",t.lineWidth=1;const s=["255,180,96","255,93,92","97,177,255","233,240,255","92,241,211"];function o(u,m){const f=u[m],v=u[m+1],x=u[m+2];return x>f*1.2?v>x?4:2:x>f*.61?3:v<f*.43?1:0}const p=s.map(()=>new Path2D);for(let u=0;u<re;u+=14){if(ae(J[u+3],J[u+4],J[u+5])<.17)continue;const m=ze(J[u],J[u+1],J[u+2]),f=ze(J[u+7],J[u+8],J[u+9]);if(!m||!f)continue;const v=p[o(J,u+3)];v.moveTo(m[0],m[1]),v.lineTo(f[0],f[1])}for(let u=0;u<p.length;u++)t.strokeStyle="rgba("+s[u]+",.46)",t.stroke(p[u]);for(let u=0;u<se;u+=7){const m=ae(ee[u+3],ee[u+4],ee[u+5]);if(m<.21)continue;const f=ze(ee[u],ee[u+1],ee[u+2]);if(!f||f[0]<0||f[0]>I||f[1]<0||f[1]>D)continue;const v=$(2.9,ee[u+6]*.34),x=s[o(ee,u+3)];t.fillStyle="rgba("+x+","+$(1,m*.84)+")",t.fillRect(f[0]-v*.5,f[1]-v*.5,v,v)}t.globalCompositeOperation="source-over"}function a(){const s=D/(j.sy*6.5),o=(m,f,v=3.29)=>ze(R(m)*v,f,v*P(m));function p(m,f,v,x=3.29){const E=[],g=[];for(let A=-58;A<=58;A++){const S=N.yaw+A*.026,_=o(S,m,x),L=o(S,f,x);_&&L&&(E.push(_),g.push(L))}if(E.length){t.beginPath(),t.moveTo(E[0][0],E[0][1]);for(const A of E)t.lineTo(A[0],A[1]);for(let A=g.length-1;A>=0;A--)t.lineTo(g[A][0],g[A][1]);t.closePath(),t.fillStyle=v,t.fill()}}if(N.pitch<.42){const m=o(N.yaw,.09);if(m){const f=t.createLinearGradient(0,m[1],0,m[1]+s*1.33);f.addColorStop(0,"#aa7544"),f.addColorStop(.24,"#322d32"),f.addColorStop(1,"#111829"),t.fillStyle=f,t.beginPath(),t.moveTo(-10,D+5);for(let v=-65;v<=65;v++){const x=o(N.yaw+v*.024,.09);x&&t.lineTo(x[0],x[1])}t.lineTo(I+10,D+5),t.fill()}}p(.117,1.023,Math.abs(Le(N.yaw))>.92?"#6a1512ee":"#17306357"),p(.096,.18,"#141b2c"),p(.098,.108,"#ffe7a5");function u(m,f,v,x,E){const g=o(m,f),A=o(m,v);!g||!A||(t.beginPath(),t.moveTo(g[0],g[1]),t.lineTo(A[0],A[1]),t.strokeStyle=x,t.lineWidth=s*E,t.stroke())}for(let m=0;m<12;m++){const f=(m+.5)*H/12;Math.abs(Le(f-N.yaw))>1.55||(u(f,.153,1.04,"#c79a63",.083),u(f,.153,1.04,"#242b40",.065),u(f-.005,.18,.99,"#ffd48a",.009),u(f,.18,.21,"#826653",.145),u(f,.93,.96,"#836352",.145),u(m*H/12,.181,1.012,"#a0bce577",.009))}p(1.008,1.105,"#191c2c"),p(1.05,1.105,"#7d5138"),p(1.082,1.1,"#ecc18d"),p(1.014,1.025,"#deb783")}function y(){t.setTransform(me,0,0,me,0,0),d(),l(),a(),e()}return{paint:y,confirmFrame(){t.getImageData(U.width>>1,U.height>>1,1,1)},name:"canvas"}}const nn=()=>{B("play").focus({preventScroll:!0})},Te=B("guide"),kt=B("print"),ye=B("keepsake"),Re=B("loading");let Pt=!1,Ke=0,Ze=null,ve=0,be=0,xe=0,Ue=0,Lt=0,We=!1,dt=0,Je=0;const ne=new Map;function zt(){return Ze||(Ze=Promise.resolve().then(()=>window.harborArt?window.harborArt:new Promise((e,t)=>{const i=document.createElement("script");i.src="horizon.js?v=20261230b",i.async=!0,i.onload=()=>{i.remove(),e(window.harborArt)},i.onerror=()=>{i.remove(),t(Error("城市夜景资源未加载"))},document.head.appendChild(i)})).then(e=>Promise.all(e.map(t=>new Promise((i,r)=>{const n=new Image;n.decoding="async",n.onload=()=>i(n),n.onerror=()=>r(Error("全景图解码失败")),n.src=t})))).then(e=>(_e=e,e)).catch(e=>{throw Ze=null,e})),Ze}function Dt(e,t){clearTimeout(Ke),Te.textContent=e,Te.classList.remove("fade"),Ke=setTimeout(()=>Te.classList.add("fade"),t)}function je(e){Pt=e,V.classList.toggle("clean",e),B("reveal").hidden=!e}function _t(){const e=B("sound").getAttribute("aria-pressed"),t=B("volume");t.setAttribute("aria-pressed",e),t.title=e==="true"?"关闭现场声音":"开启现场声音",t.setAttribute("aria-label",t.title)}B("volume").onclick=()=>{B("sound").click(),_t()};function ie(){q&&!Ce&&!document.hidden&&ye.hidden&&le&&(Ce=requestAnimationFrame(on))}function qe(){cancelAnimationFrame(Ce),Ce=0,Fe=0}function ut(e=!1){be=xe=0,W.yaw=N.yaw-Le(N.yaw),W.pitch=.098,W.zoom=1,(e||oe)&&(W.yaw=0,Object.assign(N,W)),ie()}function Ie(){Ye(),tn(),O.paint(),B("needle").style.transform="rotate("+-N.yaw+"rad)"}function on(e){if(Ce=0,!q||document.hidden||!ye.hidden||!le)return;const t=Fe?(e-Fe)*.001:.016,i=oe?.041:Ae<.77||O.name==="canvas"?.027:.01;if(t<i){ie();return}Fe=e,t>ae(.025,i*1.58)&&Ae>.66?Me+=1:Me=ae(0,Me-.28),Me>21&&(Ae=ae(.64,Ae*.81),De(),Me=0);const r=$(.073,t);te+=r,!ne.size&&!oe&&(W.yaw+=be*r,W.pitch+=xe*r,be*=ue(-8.5*r),xe*=ue(-9*r)),W.pitch=Z(W.pitch,-1.35,1.35);const n=oe?1:1-ue(-(ne.size?26:10)*r);for(const c of["pitch","yaw","zoom"])N[c]+=(W[c]-N[c])*n;if(Math.abs(N.yaw)>ke*10){const c=N.yaw-Le(N.yaw);N.yaw-=c,W.yaw-=c}Ie(),(!oe||ne.size||we.length||Ee)&&ie()}let Se=null;function It(){if(!(O||Se))try{const e=U.getContext("webgl",{alpha:!1,antialias:!0,depth:!0,stencil:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1});e&&!e.isContextLost()&&(Se=At(e),e.flush())}catch(e){}}function Nt(){let e;try{if(e=U.getContext("webgl",{alpha:!1,antialias:!0,depth:!0,stencil:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1}),e&&!e.isContextLost())return Gt(e)}catch(t){console.warn("3D:",t.message)}if(e){const t=U.cloneNode(!1);U.replaceWith(t),U=t}return St()}const ht=B("play"),Ct=ht.querySelector("span"),an=Ct.textContent;function Ge(e){Ct.textContent=e||an,e?ht.setAttribute("aria-busy","true"):ht.removeAttribute("aria-busy")}async function pt(e=!1){if(q&&!e)return;qe(),ne.clear(),be=xe=0,Ee=null,we=[],se=re=0,clearTimeout(Ke);const t=++ve;He.setAttribute("inert",""),K&&(K.unlock(),K.pause(!0),K.clearEffects()),q=!0,le=!1,e||(Ge("准备江景…"),V.style.opacity="0"),V.hidden=!1,Re.hidden=!0,Re.className="",_t(),je(!1);try{const i=zt();if(!O&&!Se&&setTimeout(()=>{q&&t===ve&&It()},12),await Promise.all([i,K&&K.trackReady()]),!q||t!==ve)return;if(!O){if(Ge("点亮江畔…"),await new Promise(n=>setTimeout(n,24)),!q||t!==ve)return;O=Nt()}if(V.dataset.renderer=O.name,O.triangles&&(V.dataset.triangles=O.triangles),e?(N.pitch=.098,N.zoom=1,Object.assign(W,N)):ut(!0),te=0,Fe=0,De(),(!ce||ce.w!==I||ce.h!==D)&&(ce=Ve(N.yaw),Qe(ce)),e||Ge("准备烟花…"),Zt(e),Ie(),O.confirmFrame(),document.hidden&&await new Promise(n=>{function c(){document.hidden||(document.removeEventListener("visibilitychange",c),n())}document.addEventListener("visibilitychange",c)}),!q||ve!==t)return;(I!==V.clientWidth||D!==V.clientHeight)&&(De(),Ie(),O.confirmFrame()),V.classList.add("intro"),Re.hidden=!1,He.style.visibility="hidden",Ge(""),V.style.opacity="",Re.offsetWidth,Re.className="counting",Re.offsetWidth;const r=performance.now();if(K&&K.greet(r),await new Promise(n=>setTimeout(n,Math.max(0,3220-(performance.now()-r)))),!q||ve!==t)return;le=!0,Ie(),V.classList.remove("intro"),Re.className="done",U.focus({preventScroll:!0}),Dt(window.matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints||I<600?"滑动环看 · 双指缩放":"拖动环看 · 滚轮缩放",3900),ie()}catch(i){if(!q||t!==ve)return;console.error(i),mt(),B("notice").textContent=i.message==="Audio blocked"?"请再次点击进入，或先关闭声音":"观景台尚未就绪，请点击重试",B("notice").classList.add("on"),setTimeout(()=>B("notice").classList.remove("on"),3200)}}function mt(){V.style.opacity="",Ge(""),q=!1,ve++,V.classList.remove("intro"),Re.className="done",qe(),ne.clear(),clearTimeout(Ke),Ee=null,we=[],K&&K.clearEffects(),He.style.visibility="",He.removeAttribute("inert"),V.hidden=!0,vt(),je(!1),K&&K.pause(!1),nn()}function sn(){ye.hidden?Pt?je(!1):mt():vt()}function vt(){ye.hidden=!0,kt.removeAttribute("src"),B("download").removeAttribute("href"),q&&(U.focus({preventScroll:!0}),ie())}function rn(){if(!(!q||!le||!ye.hidden)){qe();try{const e=U.width,t=U.height,i=me;me=$(3,Pe(395e4/(I*D)),ae(2,window.devicePixelRatio||1)),U.width=Math.round(I*me),U.height=Math.round(D*me),Ie();const r=U.toDataURL("image/jpeg",.95);if(me=i,U.width=e,U.height=t,Ie(),!r||r.length<128)throw Error("snapshot not available");kt.src=r,B("download").href=r;const n=/MicroMessenger|\bQQ\//i.test(navigator.userAgent);B("download").hidden=n,B("savehint").textContent=n?"长按照片，选择保存到手机":"江畔留影 · 2027",ye.hidden=!1,B("backview").focus({preventScroll:!0})}catch(e){De(),ie(),Dt("可隐藏界面后截屏留念",3800)}}}B("leave").onclick=mt,B("backview").onclick=vt,B("photo").onclick=rn,B("clear").onclick=()=>je(!0),B("reveal").onclick=()=>je(!1),B("center").onclick=()=>{ut(),Te.classList.add("fade")},B("ignite").onclick=()=>{Te.classList.add("fade"),ft()},B("replay").onclick=()=>{!q||!le||!ye.hidden||(Te.classList.add("fade"),K&&K.unlock(),pt(!0))};function Ft(){const e=Array.from(ne.values());return e.length>=2?Ne(e[1].x-e[0].x,e[1].y-e[0].y):0}function Mt(e,t,i){!q||!le||!ye.hidden||(ne.set(e,{x:t,y:i}),Te.classList.add("fade"),Ue=performance.now(),be=xe=0,ne.size===1?(Lt=Ue,dt=0,We=!1):(We=!0,Je=Ft()),ie())}function Bt(e,t,i){if(!ne.has(e))return;const r=ne.get(e),n=t-r.x,c=i-r.y;r.x=t,r.y=i;const b=performance.now(),T=Z((b-Ue)*.001,.009,.075);if(Ue=b,ne.size>1){const w=Ft();Je>8&&w>8&&(W.zoom=Z(W.zoom*w/Je,.82,2.65)),Je=w}else{const w=2.75/(ae(460,$(I*1.52,D*1.26))*N.zoom),h=-n*w,d=c*w*.84;dt+=Ne(n,c),W.yaw+=h,W.pitch=Z(W.pitch+d,-1.35,1.35),be=Z(be*.55+.45*h/T,-2.8,2.8),xe=Z(xe*.55+.45*d/T,-1.9,1.9)}ie()}function Ut(e,t){if(!ne.has(e))return;const i=ne.get(e);if(ne.delete(e),t&&(We=!0),!ne.size&&((t||We||performance.now()-Ue>72)&&(be=xe=0),!We&&dt<7&&performance.now()-Lt<470)){const r=i.y/D>.54?.24:i.y/D;ft(i.x/I,Z(r,.07,.8))}ie()}window.PointerEvent?(V.addEventListener("pointerdown",e=>{if(!(e.target!==U||e.button>0)){e.preventDefault();try{U.setPointerCapture(e.pointerId)}catch(t){}Mt(e.pointerId,e.clientX,e.clientY)}}),V.addEventListener("pointermove",e=>Bt(e.pointerId,e.clientX,e.clientY)),["pointerup","pointercancel","lostpointercapture"].forEach(e=>V.addEventListener(e,t=>Ut(t.pointerId,e!=="pointerup")))):["touchstart","touchmove","touchend","touchcancel"].forEach(e=>V.addEventListener(e,t=>{if(t.target===U){t.preventDefault();for(let i=0;i<t.changedTouches.length;i++){const r=t.changedTouches[i];e==="touchstart"?Mt(r.identifier,r.clientX,r.clientY):e==="touchmove"?Bt(r.identifier,r.clientX,r.clientY):Ut(r.identifier,e==="touchcancel")}}},{passive:!1})),V.addEventListener("wheel",e=>{ye.hidden&&(e.preventDefault(),Te.classList.add("fade"),W.zoom=Z(W.zoom*ue(-e.deltaY*(e.deltaMode===1?.048:.0014)),.82,2.65),ie())},{passive:!1}),document.addEventListener("keydown",e=>{if(!q||!ye.hidden||e.ctrlKey||e.metaKey)return;const t=e.key;if(t==="ArrowLeft"||t==="ArrowRight")W.yaw+=(t==="ArrowLeft"?-1:1)*.17;else if(t==="ArrowUp"||t==="ArrowDown")W.pitch+=(t==="ArrowDown"?-1:1)*.13;else if(t==="Home"||t==="0")ut();else if(t==="-"||t==="+"||t==="=")W.zoom=Z(W.zoom*(t==="-"?.87:1.15),.82,2.65);else if(t===" "&&e.target===U)ft();else return;e.preventDefault(),ie()}),V.addEventListener("webglcontextlost",e=>{const t=le;if(e.preventDefault(),qe(),O=null,Se=null,le=!1,delete V.dataset.triangles,q){const i=U.cloneNode(!1);U.replaceWith(i),U=i,O=St(),V.dataset.renderer=O.name,le=t,De(),ie()}},!0),document.addEventListener("visibilitychange",()=>{document.hidden?(ne.clear(),be=xe=0,qe()):q&&(De(),ie())}),window.addEventListener("resize",()=>{q&&(De(),ie())}),window.terrace={enter:()=>pt(),closeTop:sn,finale:()=>{q&&le&&pt(!0)}};let $e=null,et=null,tt=null,ce=null;const cn=()=>new Promise(e=>{window.requestIdleCallback?requestIdleCallback(e,{timeout:145}):setTimeout(e,28)});async function fn(){if(q||document.hidden||ve)return;const e=zt().then(t=>Promise.all(t.map(i=>i.decode?i.decode().catch(()=>{}):null))).catch(()=>null);for(const t of[It,Et,()=>{$e=bt()},()=>{et=xt()},()=>{tt=gt()},()=>{I=innerWidth,D=innerHeight,I&&D&&(ce=Ve(0),Qe(ce))},async()=>{!await e||q||ve||document.hidden||(O||(O=Nt()),$e=et=tt=null)},()=>{O&&O.name==="webgl"&&I&&D&&(U.width=96,U.height=96,Ye(),O.paint(),se=re=0)}]){if(await cn(),ve||q||document.hidden)return;await t()}}})();
