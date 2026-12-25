import * as THREE from 'three';
import site from '../site.config.js';
import { isRtl } from '../data/content.js';
import { FLOORS, VOL, CAM, SIGN } from '../data/building.js';
import { heat, bg3, bgGl, hueGl, css3 } from '../theme.js';

const TOPY = FLOORS.at(-1);

/* ---------- helpers ---------- */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,rng=(a,b,x)=>clamp((x-a)/(b-a)),
      ss=(a,b,x)=>{x=rng(a,b,x);return x*x*(3-2*x)},io=(a,b,x)=>{x=rng(a,b,x);return x*x*x*(x*(6*x-15)+10)};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- building model: same numbers as the photo was made from ---------- */
function boxes(){const B=[],b=(type,floor,x0,x1,y0,y1,z0,z1)=>B.push({type,floor,x0,x1,y0,y1,z0,z1});
 b('plinth',-1,-15,16,-.05,.35,-9,9.4);for(let i=0;i<3;i++)b('step',-1,-8.6+i*.5,1.6-i*.5,-.05,.12+i*.11,9.4,11.2-i*.6);
 VOL.forEach(([x0,x1,z0,z1],f)=>{const y0=FLOORS[f]+(f?.25:.35),y1=FLOORS[f+1]-.3;b('glass',f,x0,x1,y0,y1,z0,z1);b('slab',f,x0-1,x1+1,FLOORS[f+1]-.3,FLOORS[f+1]+.25,z0-.6,z1+1);
  for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.round((x1-x0)/2.24))b('fin',f,x-.07,x+.07,y0,y1,z1,z1+.38);
  for(let z=z0;z<=z1+.01;z+=(z1-z0)/Math.round((z1-z0)/2.24))b('fin',f,x1,x1+.38,y0,y1,z-.07,z+.07);});
 b('core',-1,-14.4,-11.2,0,TOPY+3.8,-5.6,3.4);b('roof',-1,1,8.6,TOPY+.25,TOPY+2.5,-5.4,.6);for(let i=0;i<3;i++)b('unit',-1,-5.6+i*2.1,-4+i*2.1,TOPY+.25,TOPY+1.5,-4.6,-2.4);
 b('canopy',0,-9.4,2.4,3.75,5.55,6,9.6);b('post',0,-9.2,-8.9,.35,3.75,9.1,9.4);b('post',0,1.9,2.2,.35,3.75,9.1,9.4);b('door',0,-5.6,-1.4,.35,3.5,6,6.08);return B;}

/* ---------- renderer ---------- */
const canvas=document.getElementById('gl');
const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
R.outputColorSpace='srgb-linear';R.setClearColor(new THREE.Color().setRGB(...bg3),1);
const cam=new THREE.PerspectiveCamera(50,1,.1,400),res=new THREE.Vector2(1,1);
const hall=new THREE.Scene(),site3=new THREE.Scene(),over=new THREE.Scene();
const U={time:{value:0},res:{value:res},px:{value:1}};
const ADD={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};

/* ---------- glowing lines (screen-space quads, no post-processing) ---------- */
const EXPAND=`
uniform vec2 res;uniform float px;varying vec2 vq;varying float vw;
vec4 expand(vec3 A,vec3 B,vec2 q,float w){
 vec4 a=modelViewMatrix*vec4(A,1.),b=modelViewMatrix*vec4(B,1.);float n=-.25;
 if(a.z>n&&b.z>n)return vec4(2.,2.,2.,1.);
 if(a.z>n)a=mix(a,b,(n-a.z)/(b.z-a.z));if(b.z>n)b=mix(b,a,(n-b.z)/(a.z-b.z));
 vec4 ca=projectionMatrix*a,cb=projectionMatrix*b;vec2 sa=ca.xy/ca.w*res*.5,sb=cb.xy/cb.w*res*.5,d=sb-sa;
 d=length(d)<.01?vec2(1.,0.):normalize(d);vec4 c=mix(ca,cb,q.x);w*=px;
 c.xy+=(vec2(-d.y,d.x)*q.y+d*(q.x*2.-1.)*.35)*w/(res*.5)*c.w;vq=q;vw=w/px;return c;}`;
const GLOW=`float p=abs(vq.y)*vw;float core=exp(-p*p*.75),halo=exp(-p*.42)*.26*(1.-smoothstep(.7,1.,abs(vq.y)));`;
const quad=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('q',new THREE.Float32BufferAttribute([0,-1,1,-1,1,1,0,-1,1,1,0,1],2));g.setAttribute('position',new THREE.Float32BufferAttribute(new Array(18).fill(0),3));return g;};
/* seg: [ax,ay,az,bx,by,bz,start,duration,intensity,width,floor,flow] */
function lines(segs,uni,extra={}){const g=quad(),n=segs.length,A=new Float32Array(n*3),B=new Float32Array(n*3),D=new Float32Array(n*4),F=new Float32Array(n*3);
 segs.forEach((s,i)=>{A.set(s.slice(0,3),i*3);B.set(s.slice(3,6),i*3);D.set(s.slice(6,10),i*4);F.set([s[10]??-1,s[11]??0,rnd()],i*3)});
 g.setAttribute('a',new THREE.InstancedBufferAttribute(A,3));g.setAttribute('b',new THREE.InstancedBufferAttribute(B,3));g.setAttribute('d',new THREE.InstancedBufferAttribute(D,4));g.setAttribute('f',new THREE.InstancedBufferAttribute(F,3));g.instanceCount=n;
 const m=new THREE.ShaderMaterial({...ADD,...extra,uniforms:{...U,P:{value:0},gain:{value:1},hot:{value:-9},fog:{value:.012},mir:{value:0},...uni},
  vertexShader:`attribute vec2 q;attribute vec3 a,b,f;attribute vec4 d;uniform float P,hot,fog,mir;varying float vi,vt;varying vec2 vf;${EXPAND}
  void main(){float t=clamp((P-d.x)/d.y,0.,1.);t=1.-(1.-t)*(1.-t);vec3 A=a,B=mix(a,b,t);if(mir>.5){A.y=-A.y;B.y=-B.y;}
   gl_Position=expand(A,B,q,d.w);if(t<=0.)gl_Position=vec4(2.,2.,2.,1.);vt=t;vf=f.yz;float z=-(modelViewMatrix*vec4(mix(A,B,q.x),1.)).z;
   vi=d.z*exp(-z*fog);if(hot>-1.)vi*=abs(f.x-hot)<.5?2.2:.25;if(mir>.5)vi*=.28*exp(-max(a.y,b.y)*.09);}`,
  fragmentShader:`uniform float gain,time;varying vec2 vq;varying float vw,vi,vt;varying vec2 vf;void main(){${GLOW}
   float tip=vt<.999?exp(-(1.-vq.x)*7.)*2.2:0.;float run=vf.x>0.?pow(fract(vq.x*vf.x-time*.22+vf.y),7.)*3.+.12:1.;
   vec3 c=mix(${heat(0.03)},${heat(0.78)},core*.8+tip*.3);gl_FragColor=vec4(c*(core+halo)*vi*(run+tip)*gain,1.);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}

/* ---------- 1. light strands ---------- */
const STR={head:{value:-5},len:{value:1},M:{value:0},gain:{value:1},burst:{value:1}};
const POS=`uniform float time,head,len,M,burst;
vec3 strand(vec4 s,float u){float an=s.x*6.2832,r=pow(s.y,.6),ct=2.*s.z-1.,st=sqrt(max(0.,1.-ct*ct));vec3 dir=vec3(st*cos(an),st*sin(an),ct);
 vec3 A=vec3(0.,.28,head)+dir*u*(.35+1.5*s.w*s.w)*burst;A+=vec3(sin(u*4.2+s.x*30.+time*.5),cos(u*3.6+s.y*30.+time*.4),sin(u*3.+s.z*20.))*.2*u*burst;
 float z=head+u*len*(.5+.7*s.w),sp=mix(.045,1.,pow(u,1.1));
 vec3 B=vec3(cos(an)*r*sp*1.02+sin(z*1.1+s.x*6.+time*.6)*.09*sp,mix(-.2,-1.12,smoothstep(0.,.85,u))+sin(an)*r*sp*.36+sin(z*1.6+s.z*6.+time*.8)*.06*sp,z);
 return mix(A,B,smoothstep(0.,1.,clamp(M*1.5-u*.5*s.w,0.,1.)));}`;
function strands(n,k,mir){const g=quad(),S=new Float32Array(n*k*4),V=new Float32Array(n*k*2);for(let i=0;i<n;i++){const s=[rnd(),rnd(),rnd(),rnd()];for(let j=0;j<k;j++){S.set(s,(i*k+j)*4);V.set([j/k,(j+1)/k],(i*k+j)*2);}}
 g.setAttribute('s',new THREE.InstancedBufferAttribute(S,4));g.setAttribute('v',new THREE.InstancedBufferAttribute(V,2));g.instanceCount=n*k;
 const m=new THREE.ShaderMaterial({...ADD,depthTest:!mir,uniforms:{...U,...STR,mir:{value:mir?1:0}},
  vertexShader:`attribute vec2 q,v;attribute vec4 s;uniform float mir;varying float vu,vb;varying vec4 vs;${EXPAND}${POS}
  void main(){vec3 A=strand(s,v.x),B=strand(s,v.y);if(mir>.5){A.y=-3.2-A.y;B.y=-3.2-B.y;}float z=-(modelViewMatrix*vec4(A,1.)).z;
   gl_Position=expand(A,B,q,mix(4.2,8.,s.w*s.w)*(1.+1.2/max(z,.6)));vu=mix(v.x,v.y,q.x);vs=s;vb=(mir>.5?.16:1.)*smoothstep(.25,1.4,z);}`,
  fragmentShader:`uniform float gain,time;varying vec2 vq;varying float vw,vu,vb;varying vec4 vs;void main(){${GLOW}
   float run=pow(.5+.5*sin(vu*16.+time*2.4+vs.z*40.),10.);float a=pow(1.-vu,.5)*(.14+.5*vs.y*vs.w+run*1.15)*mix(.5,1.,smoothstep(0.,.22,vu));
   vec3 c=mix(${heat(0.00)},${heat(0.40)},vs.w);c=mix(c,${heat(0.80)},core*(.12+run*.6));gl_FragColor=vec4(c*(core+halo)*a*vb*gain,1.);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
hall.add(strands(420,34,false),strands(160,20,true));
/* small data squares riding on the strands */
{const n=520,g=new THREE.BufferGeometry(),S=new Float32Array(n*4),W=new Float32Array(n*2);for(let i=0;i<n;i++){S.set([rnd(),rnd(),rnd(),rnd()],i*4);W.set([rnd(),rnd()],i*2)}
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('s',new THREE.BufferAttribute(S,4));g.setAttribute('w',new THREE.BufferAttribute(W,2));
 const m=new THREE.ShaderMaterial({...ADD,uniforms:{...U,...STR},vertexShader:`attribute vec4 s;attribute vec2 w;uniform vec2 res;varying float vo,vh;${POS}
  void main(){float u=fract(w.x-time*(.05+.06*w.y));vec4 m=modelViewMatrix*vec4(strand(s,u)+vec3(0.,.02,0.),1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(res.y*mix(.008,.03,w.y*w.y)/-m.z,1.,res.y*.05);vo=(1.-u)*smoothstep(.3,1.5,-m.z)*(.4+.6*w.y);vh=step(.72,w.y);}`,
  fragmentShader:`uniform float gain;varying float vo,vh;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float e=max(p.x,p.y);float a=mix(1.-smoothstep(.55,.95,e),smoothstep(.6,.7,e)*(1.-smoothstep(.9,1.,e)),vh);gl_FragColor=vec4(${heat(0.67)}*a*vo*gain*1.3,1.);}`});
 const o=new THREE.Points(g,m);o.frustumCulled=false;hall.add(o);}
/* the spark with a wide lens streak */
const spark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({...ADD,depthTest:false,uniforms:{gain:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float gain;varying vec2 u;void main(){float r=length(u*vec2(2.4,1.));float g=exp(-r*7.)*1.1+exp(-r*2.2)*.30;float st=exp(-abs(u.y)*46.)*exp(-abs(u.x)*2.6)*.8;float e=(1.-smoothstep(.75,1.,abs(u.x)))*(1.-smoothstep(.7,1.,abs(u.y)));vec3 c=mix(${heat(0.04)},${heat(0.88)},clamp(exp(-r*9.)+st*.5,0.,1.));gl_FragColor=vec4(c*(g+st)*gain*e,1.);}`}));
spark.scale.set(7.2,3,1);hall.add(spark);

/* ---------- 2. photo projected on real corridor geometry ---------- */
const HUEDEF=`const mat3 HUE=${hueGl};`;
const PROJ=`varying vec4 vp;varying vec3 vwp;`;
const hallProj=new THREE.PerspectiveCamera(50,16/9,.1,100);hallProj.updateMatrixWorld();
const hallPV=new THREE.Matrix4().multiplyMatrices(hallProj.projectionMatrix,hallProj.matrixWorldInverse);
const hallM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,map:{value:null},racks:{value:null},pv:{value:hallPV},head:STR.head,lit:{value:0}},
 vertexShader:`uniform mat4 pv;${PROJ}void main(){vec4 w=modelMatrix*vec4(position,1.);vwp=w.xyz;vp=pv*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${HUEDEF}uniform sampler2D map,racks;uniform float head,lit,time;${PROJ}void main(){vec2 u=vp.xy/vp.w*.5+.5;vec3 c=HUE*texture2D(map,clamp(u,.001,.999)).rgb;
  if(abs(vwp.x)>1.2269){vec3 k=texture2D(racks,vec2(vwp.z/2.726+(vwp.x>0.?.37:0.),(vwp.y+1.6)/2.726)).rgb;k=HUE*(pow(k,vec3(1.12))*vec3(1.5,.66,.42));k+=${heat(0.00,0.5)}*exp(-(vwp.y+1.6)*2.6)*.55;k*=mix(1.,.55,smoothstep(-6.,-13.,vwp.z));c=mix(k,c,smoothstep(-11.2,-13.,vwp.z)*.6);}
  float z=vwp.z,on=smoothstep(head-2.2,head+2.4,z),near=exp(-abs(z-head)*.7);
  float floorG=smoothstep(-1.2,-1.6,vwp.y)*exp(-vwp.x*vwp.x*1.3);
  c=c*(on*1.02+near*.55)+${heat(0.06)}*floorG*(on*.07+near*.2);gl_FragColor=vec4(c*lit,1.);}`});
{const w=1.227,f=-1.6,h=1.126,z0=.5,z1=-13.16,P=[],q=(a,b,c,d,n=26)=>{for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,l=(p,r,k)=>p.map((v,j)=>v+(r[j]-v)*k);const A=l(a,b,s),B=l(a,b,t),C=l(d,c,s),D=l(d,c,t);P.push(...A,...B,...D,...A,...D,...C)}};
 q([-w,f,z0],[-w,f,z1],[w,f,z1],[w,f,z0]);q([-w,h,z0],[-w,h,z1],[w,h,z1],[w,h,z0]);q([-w,f,z0],[-w,f,z1],[-w,h,z1],[-w,h,z0]);q([w,f,z0],[w,f,z1],[w,h,z1],[w,h,z0]);q([-w,f,z1],[-w,h,z1],[w,h,z1],[w,f,z1],1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const m=new THREE.Mesh(g,hallM);m.frustumCulled=false;hall.add(m);
 /* crisp light strips and rack LEDs, so the walk stays sharp near the camera */
 const S=[];for(let i=0;i<13;i++){const a=-i*1.05+.4,b=a-1.05;for(const s of[-1,1])S.push([s*w*.992,f+.03,a,s*w*.992,f+.03,b,0,.01,.8,9,-1]);}
 for(let i=0;i<9;i++){const a=-1.2-i*1.35;S.push([0,h-.02,a,0,h-.02,a-.95,0,.01,.75,10,-1]);}
 var hallLines=lines(S,{P:{value:1},fog:{value:.05}});hall.add(hallLines);
 const n=220,L=new Float32Array(n*3),K=new Float32Array(n*2);for(let i=0;i<n;i++){const row=Math.floor(rnd()*26);L.set([(rnd()<.5?-1:1)*w*.985,-1.35+row*.086,-.4-Math.floor(rnd()*22)*.58-(.1+Math.floor(rnd()*4)*.045)],i*3);K.set([rnd(),rnd()],i*2)}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(L,3));lg.setAttribute('k',new THREE.BufferAttribute(K,2));
 var leds=new THREE.Points(lg,new THREE.ShaderMaterial({...ADD,uniforms:{...U,head:STR.head,lit:hallM.uniforms.lit},vertexShader:`attribute vec2 k;uniform vec2 res;uniform float time,head;varying float o,h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(res.y*.011/-m.z,1.5,9.);o=smoothstep(head-.5,head+1.5,position.z)*(step(.25,fract(k.x*7.+time*(.12+k.y*.5)))*.8+.2)*smoothstep(.3,1.2,-m.z);h=k.y;}`,
  fragmentShader:`uniform float lit;varying float o,h;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(${heat(0.00)},${heat(0.64)},h)*(1.-smoothstep(.2,1.,r))*o*lit,1.);}`}));leds.frustumCulled=false;hall.add(leds);}

/* ---------- 3. the site: drawn in light, then real ---------- */
const poseCam=(c,az,dist,ty,tx=CAM.target[0])=>{c.position.set(tx+dist*Math.sin(az),ty,dist*Math.cos(az));c.lookAt(tx,CAM.target[1]+(ty-CAM.height)*.55,0);};
const siteProj=new THREE.PerspectiveCamera(CAM.fov,16/9,1,400);poseCam(siteProj,CAM.az,CAM.dist,CAM.height);siteProj.updateMatrixWorld();
const sitePV=new THREE.Matrix4().multiplyMatrices(siteProj.projectionMatrix,siteProj.matrixWorldInverse);
const BX=boxes(),wire=[];
{const E=[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]],TOP=TOPY+4.6;
 for(const b of BX){const c=[0,1,2,3,4,5,6,7].map(i=>[i&1?b.x1:b.x0,i&2?b.y1:b.y0,i&4?b.z1:b.z0]);const base=clamp(b.y0/TOP)*.62;
  if(b.type==='fin'){const front=b.x1-b.x0<.2,x=front?(b.x0+b.x1)/2:b.x1,z=front?b.z1:(b.z0+b.z1)/2;wire.push([x,b.y0,z,x,b.y1,z,base+.1+rnd()*.22,.12,.42,5,b.floor]);continue;}
  if(b.type==='post'||b.type==='unit'||b.type==='step'){E.forEach(([i,j])=>wire.push([...c[i],...c[j],base+rnd()*.2,.12,.4,5,b.floor]));continue;}
  const strong={slab:1,canopy:1.25,core:.8,plinth:.8,roof:.55,glass:.4,door:.7}[b.type];
  E.forEach(([i,j])=>wire.push([...(rnd()<.5?[...c[i],...c[j]]:[...c[j],...c[i]]),base+rnd()*.16,.16,strong,b.type==='slab'||b.type==='canopy'?9:6,b.floor]));
  if(b.type==='slab')for(let k=1;k<6;k++){const z=lerp(b.z0,b.z1,k/6);wire.push([b.x0,b.y0,z,b.x1,b.y0,z,base+.14+rnd()*.2,.16,.2,4,b.floor]);}
  if(b.type==='slab')for(let k=1;k<8;k++){const x=lerp(b.x0,b.x1,k/8);wire.push([x,b.y0,b.z0,x,b.y0,b.z1,base+.14+rnd()*.2,.16,.2,4,b.floor]);}
  if(b.type==='core')for(let y=2;y<TOPY+3.6;y+=2.1)wire.push([b.x0,y,b.z1,b.x1,y,b.z1,y/TOP*.62+.1,.12,.35,5,-1],[b.x1,y,b.z1,b.x1,y,b.z0,y/TOP*.62+.14,.12,.25,5,-1]);}}
const wireL=lines(wire,{}),wireR=lines(wire.filter((_,i)=>i%2===0),{mir:{value:1}},{depthTest:false});site3.add(wireR,wireL);
/* room of light around the plot */
const room=[],nodes=[];{const S=7.5,N=9;for(let i=-N;i<=N;i++){const a=i*S;for(let k=-N;k<N;k++){const t=.02+Math.hypot(i,k)*.045;if(rnd()<.82)room.push([a,-.06,k*S,a,-.06,(k+1)*S,t,.12,.75,5]);if(rnd()<.82)room.push([k*S,-.06,a,(k+1)*S,-.06,a,t,.12,.75,5]);if(rnd()<.55)room.push([a,46,k*S,a,46,(k+1)*S,t+.1,.15,.8,5]);if(rnd()<.55)room.push([k*S,46,a,(k+1)*S,46,a,t+.1,.15,.8,5]);}
  for(let k=-N;k<=N;k++)if(rnd()<.6)nodes.push(a,-.05,k*S);}
 for(let i=0;i<46;i++){const x=(rnd()-.5)*130,z=-34-rnd()*34,h=8+rnd()*34;room.push([x,0,z,x,h,z,.2+rnd()*.5,.2,1.1,6]);}
 for(let k=0;k<5;k++){const x=66,z=-66+k*3,h=44-k*5;room.push([-x,0,z,-x,h,z,.2,.3,.9,6],[-x,h,z,x,h,z,.35,.3,.9,6],[x,0,z,x,h,z,.2,.3,.9,6]);}}
const roomL=lines(room,{fog:{value:.017}});site3.add(roomL);
const nodeP=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(nodes,3)),new THREE.ShaderMaterial({...ADD,uniforms:{...U,gain:{value:0}},vertexShader:`uniform vec2 res;varying float o;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(res.y*.34/-m.z,2.,12.);o=exp(m.z*.016);}`,fragmentShader:`uniform float gain;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(${heat(0.64)}*exp(-r*r*5.)*o*gain,1.);}`}));nodeP.frustumCulled=false;site3.add(nodeP);
/* light still feeds the building along the wet ground */
const feed=[];for(let i=0;i<34;i++){const side=rnd()<.3,x=-13+rnd()*28,z1=9.6+rnd()*.5,z2=13+rnd()*15,x2=x+(rnd()-.5)*34,z3=z2+26+rnd()*30,t=rnd()*.12;const y=-.05;
 if(!side)feed.push([x2,y,z3,x2,y,z2,t,.16,.62,7,-1,1],[x2,y,z2,x,y,z2,t+.14,.12,.62,7,-1,1],[x,y,z2,x,y,z1,t+.24,.12,.7,7,-1,1]);
 else{const z=-7+rnd()*15,x3=22+rnd()*12;feed.push([x3+30,y,z+14,x3,y,z+14,t,.16,.55,7,-1,1],[x3,y,z+14,x3,y,z,t+.14,.12,.55,7,-1,1],[x3,y,z,16.2,y,z,t+.24,.12,.6,7,-1,1]);}}
const feedL=lines(feed,{fog:{value:.008}});site3.add(feedL);
const ledRun=[];VOL.forEach(([x0,x1,z0,z1],f)=>{const y=FLOORS[f+1]-.28;ledRun.push([x0-1,y,z1+1.02,x1+1,y,z1+1.02,0,.01,1,8,f,1],[x1+1.02,y,z1+1,x1+1.02,y,z0-.6,0,.01,1,8,f,1]);});
const ledL=lines(ledRun,{P:{value:1},fog:{value:.004}});site3.add(ledL);

/* solid parts: the photograph on the model, revealed cell by cell */
const photoM=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,map:{value:null},pv:{value:sitePV},rev:{value:0},hot:{value:-9},hotA:{value:0}},
 vertexShader:`attribute float fl;uniform mat4 pv;varying float vf;${PROJ}void main(){vec4 w=modelMatrix*vec4(position,1.);vwp=w.xyz;vf=fl;vp=pv*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${HUEDEF}uniform sampler2D map;uniform float rev,hot,hotA,time;varying float vf;${PROJ}
 float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 void main(){vec2 u=vp.xy/vp.w*.5+.5;vec3 c=HUE*texture2D(map,clamp(u,.002,.998)).rgb;
  vec2 e=smoothstep(vec2(-.42,-.5),vec2(.0),u)*(1.-smoothstep(vec2(1.),vec2(1.42,1.5),u));float edge=e.x*e.y;
  float s=vf<-1.5?1.9:1.24;vec3 cell=floor(vwp/s+.01);float n=h3(cell);
  float order=vf<-1.5?(vf<-2.5?.62+.2*n:.42+clamp((length(vwp.xz)-12.)/70.,0.,1.)*.4+n*.12):clamp(vwp.y/${(TOPY+4.6).toFixed(2)},0.,1.)*.5+n*.22;
  float a=(rev*1.14-order)/.13;if(vf<-2.5)a=(rev-.55)/.45;if(a<=0.)discard;
  float k=clamp(a,0.,1.);vec3 q=abs(fract(vwp/s+.01)-.5);float gridl=smoothstep(.43,.5,max(q.x,max(q.y,q.z)));
  vec3 g=vf<-2.5?vec3(0.):${heat(0.28)}*(1.-k)*(.75+gridl*1.2)*(vf<-1.5?.6:1.);c*=edge;
  if(vf>-1.5&&hot>-1.)c*=abs(vf-hot)<.5?1.+.22*hotA:1.-.62*hotA;else if(hot>-1.)c*=1.-.45*hotA;
  if(vf<-2.5)c=mix(${bgGl},c,k);else c*=smoothstep(0.,.6,k);gl_FragColor=vec4(c+g,1.);}`});
{const P=[],F=[],face=(a,b,c,d,f)=>{P.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)F.push(f)};
 for(const b of BX){const {x0,x1,y0,y1,z0,z1,floor:f}=b;face([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],f);face([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],f);face([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],f);face([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],f);if(b.type==='slab'||b.type==='canopy')face([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],f);}
 const g=new THREE.BufferGeometry();
 /* ground and sky, placed where the photograph has its horizon */
 const fw=new THREE.Vector3();siteProj.getWorldDirection(fw);fw.y=0;fw.normalize();const rt=new THREE.Vector3(-fw.z,0,fw.x),o=siteProj.position,at=(d,x,y)=>[o.x+fw.x*d+rt.x*x,y,o.z+fw.z*d+rt.z*x];
 for(let i=0;i<14;i++)for(let j=0;j<16;j++){const d0=4+80*i/14,d1=4+80*(i+1)/14,x0=-140+280*j/16,x1=-140+280*(j+1)/16;face(at(d0,x0,-.06),at(d0,x1,-.06),at(d1,x1,-.06),at(d1,x0,-.06),-2);}
 face(at(84,-190,-.06),at(84,190,-.06),at(84,190,120),at(84,-190,120),-3);
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('fl',new THREE.Float32BufferAttribute(F,1));var photo=new THREE.Mesh(g,photoM);photo.frustumCulled=false;photo.renderOrder=-2;site3.add(photo);}
/* glassy fill while it is still a drawing */
const fillM=new THREE.ShaderMaterial({...ADD,side:THREE.DoubleSide,uniforms:{P:{value:0},gain:{value:0}},vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float P,gain;varying vec3 w;void main(){float on=smoothstep(w.y/${(TOPY+4.6).toFixed(2)}*.62+.1,w.y/${(TOPY+4.6).toFixed(2)}*.62+.35,P);gl_FragColor=vec4(${heat(0.04,0.62)}*on*gain*(.35+.65*fract(w.y/3.7)),1.);}`});
{const P=[];for(const b of BX.filter(b=>/glass|slab|core|canopy|plinth/.test(b.type))){const g=new THREE.BoxGeometry(b.x1-b.x0,b.y1-b.y0,b.z1-b.z0).toNonIndexed(),a=g.attributes.position.array;for(let i=0;i<a.length;i+=3)P.push(a[i]+(b.x0+b.x1)/2,a[i+1]+(b.y0+b.y1)/2,a[i+2]+(b.z0+b.z1)/2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));var fill=new THREE.Mesh(g,fillM);fill.renderOrder=-1;site3.add(fill);}
/* company sign on the entrance header */
const signC=document.createElement('canvas');signC.width=2048;signC.height=400;const signT=new THREE.CanvasTexture(signC);signT.anisotropy=8;
let mark=null;
async function loadLogo(){if(!site.brand.logo)return;const i=new Image();i.src=site.brand.logo;try{await i.decode();mark=i}catch{console.warn('Logo not found:',site.brand.logo)}}
/* mark | wordmark | second-language name, fitted to the header whatever their lengths */
function drawSign(){const g=signC.getContext('2d'),H=400,rtl=site.languages.find(isRtl),en=site.brand.wordmark,fa=rtl?site.brand.name[rtl]:'';g.clearRect(0,0,2048,H);
 const F=k=>`800 ${k}px Vazirmatn, Tahoma, sans-serif`,mw=mark?210*(mark.naturalWidth||1)/(mark.naturalHeight||1):0,gap=54;let k=150,w1,w2,tot;
 for(;k>50;k-=4){g.font=F(k);w1=g.measureText(en).width;g.font=F(k*.95);w2=fa?g.measureText(fa).width:0;tot=mw+(mw?gap:0)+w1+(fa?gap*2+7+w2:0);if(tot<1900)break}
 for(const glow of[1,0]){let x=(2048-tot)/2;g.save();g.shadowColor=css3(.4);g.shadowBlur=glow?60:0;g.globalAlpha=glow?.75:1;const ink=glow?css3(.5):site.theme.ink;
  if(mark){g.drawImage(mark,x,H/2-105,mw,210);x+=mw+gap}
  g.fillStyle=ink;g.textBaseline='middle';g.textAlign='left';g.direction='ltr';g.font=F(k);g.fillText(en,x,H/2);x+=w1+gap;
  if(fa){g.fillRect(x,H/2-75,7,150);x+=7+gap;g.font=F(k*.95);g.direction='rtl';g.textAlign='right';g.fillText(fa,x+w2,H/2)}g.restore()}
 signT.needsUpdate=true;}
const sign=new THREE.Mesh(new THREE.PlaneGeometry(SIGN.w,SIGN.w*400/2048),new THREE.MeshBasicMaterial({map:signT,transparent:true,depthWrite:false,opacity:0}));sign.position.set(SIGN.x,SIGN.y,SIGN.z);sign.renderOrder=3;site3.add(sign);
/* invisible volumes for pointing at a floor */
const picks=VOL.map(([x0,x1,z0,z1],f)=>{const y0=f?FLOORS[f]:0,y1=FLOORS[f+1]+.2,m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0+2,y1-y0,z1-z0+1.6),new THREE.MeshBasicMaterial());m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData.f=f;m.updateMatrixWorld();return m;});
/* flash between the hall and the site */
const flash=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...ADD,depthTest:false,uniforms:{k:{value:0},asp:{value:1}},vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform float k,asp;varying vec2 u;void main(){float r=length(u*vec2(asp,1.));float R=k*3.2;float a=smoothstep(R,R*.1-.01,r)*min(1.,k*2.2);vec3 c=mix(${heat(0.09)},${heat(0.71)},smoothstep(R*.7,0.,r));gl_FragColor=vec4(c*a,1.);}`}));flash.frustumCulled=false;over.add(flash);

/* ---------- one state, one picture ---------- */
const S={W:1,H:1,portrait:false};const v3=new THREE.Vector3(),look=new THREE.Vector3(),posA=new THREE.Vector3(),posB=new THREE.Vector3();
/* p: journey 0..1, mx/my: pointer -1..1, o: entering a floor 0..1, f: that floor, hot/hotA: highlighted floor */
function render(p,time,mx,my,o,f,hot,hotA){
 U.time.value=time;const asp=S.W/S.H;
 if(p<.405){
  const go=io(.05,.42,p),h=io(.03,.30,p);STR.head.value=lerp(-5,-12.9,h);STR.M.value=ss(.035,.13,p);STR.len.value=lerp(1.5,8.5,ss(.04,.24,p));STR.burst.value=1+ss(0,.1,p)*1.3;STR.gain.value=lerp(.62,.6,ss(.05,.2,p));
  hallM.uniforms.lit.value=ss(.05,.17,p);hallLines.material.uniforms.gain.value=ss(.08,.22,p)*.75;
  cam.fov=S.portrait?62:50;cam.clearViewOffset();cam.position.set(mx*.16+Math.sin(go*5)*.05,-my*.1-.05*go,-7.6*go);look.set(mx*.5,.02-my*.22,cam.position.z-6);cam.lookAt(look);cam.rotation.z+=-mx*.012;
  spark.position.set(0,lerp(.28,-.2,ss(.04,.14,p)),STR.head.value+.05);spark.quaternion.copy(cam.quaternion);const sk=lerp(1,2.1,ss(.03,.3,p));spark.scale.set(9*sk,4.4*sk,1);spark.material.uniforms.gain.value=lerp(.85,.6,ss(.03,.15,p))*(1+.06*Math.sin(time*2.1));
  cam.aspect=asp;cam.updateProjectionMatrix();R.autoClear=true;R.render(hall,cam);
 }else{
  const a=ss(.405,.80,p),draw=rng(.43,.655,p),rev=rng(.635,.83,p);
  wireL.material.uniforms.P.value=wireR.material.uniforms.P.value=fillM.uniforms.P.value=draw*1.02;
  const hold=1-ss(.66,.82,p);wireL.material.uniforms.gain.value=lerp(hotA*.5,1,hold);wireL.material.uniforms.hot.value=wireL.material.uniforms.gain.value>0&&hold<.02?hot:-9;wireR.material.uniforms.gain.value=1-ss(.64,.72,p);fillM.uniforms.gain.value=.5*(1-ss(.64,.74,p));
  wireL.visible=wireL.material.uniforms.gain.value>.01;wireR.visible=wireR.material.uniforms.gain.value>.01;fill.visible=fillM.uniforms.gain.value>.01;
  roomL.material.uniforms.P.value=rng(.405,.52,p)*1.2;roomL.material.uniforms.gain.value=1-ss(.64,.78,p);roomL.visible=roomL.material.uniforms.gain.value>.01;nodeP.material.uniforms.gain.value=ss(.42,.5,p)*(1-ss(.64,.76,p));nodeP.visible=nodeP.material.uniforms.gain.value>.01;
  feedL.material.uniforms.P.value=rng(.405,.5,p)*.5;feedL.material.uniforms.gain.value=lerp(1.25,.5,ss(.66,.84,p))*(1-o);
  ledL.material.uniforms.gain.value=ss(.78,.86,p)*.55*(1-o);
  photo.visible=rev>0;photoM.uniforms.rev.value=rev;photoM.uniforms.hot.value=hot;photoM.uniforms.hotA.value=hotA;
  const on=p<.8?0:p<.835?(Math.sin(p*2600)>.1?.75:.12):1;sign.material.opacity=on;sign.visible=on>0;
  /* camera: swings in and settles exactly where the photograph was taken */
  const live=ss(.72,.86,p);const az=lerp(CAM.az+.72,CAM.az,a)+mx*lerp(.05,.045,live),dist=lerp(104,CAM.dist,io(.405,.79,p)),y=lerp(3.2,CAM.height,ss(.45,.8,p))-my*lerp(.6,1.1,live);
  let fov=CAM.fov,ox=0,oy=0;if(S.portrait){const half=.58*1.7778*Math.tan(CAM.fov*Math.PI/360)/asp;fov=2*Math.atan(half)*180/Math.PI;const k=Math.tan(CAM.fov*Math.PI/360)/half;ox=-.175*1.7778*k*S.H*.5;oy=S.H*.15;}
  else if(asp<1.5){const half=Math.tan(CAM.fov*Math.PI/360)*1.5/asp;fov=2*Math.atan(half)*180/Math.PI;}
  poseCam(cam,az,dist,y);
  if(o>0){const V=VOL[f],ym=(FLOORS[f]+FLOORS[f+1])/2+.1;posA.copy(cam.position);posB.set(4.5,ym,V[3]+11);const e=o*o*(3-2*o);cam.position.lerpVectors(posA,posB,e);v3.set(CAM.target[0],CAM.target[1]+(y-CAM.height)*.55,0);look.set(3.5,ym,0);v3.lerp(look,Math.min(1,e*1.25));cam.lookAt(v3);fov=lerp(fov,34,e);ox*=1-e;oy*=1-e;}
  cam.fov=fov;cam.aspect=asp;if(ox||oy)cam.setViewOffset(S.W,S.H,ox,oy,S.W,S.H);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
  R.autoClear=true;R.render(site3,cam);
 }
 const k=Math.max(ss(.325,.405,p)*(p<.405?1:0),p>=.405?1-ss(.405,.47,p):0);if(k>0){flash.material.uniforms.k.value=k;flash.material.uniforms.asp.value=asp;R.autoClear=false;R.render(over,cam);R.autoClear=true;}
}
/* where each floor meets the screen, for the signs */
function anchor(f){const [,x1,z0]=VOL[f];v3.set(x1+1,(FLOORS[f]+FLOORS[f+1])/2+.1,z0+1.2).project(cam);return [(v3.x*.5+.5)*S.W,(-v3.y*.5+.5)*S.H];}
const ray=new THREE.Raycaster(),nd=new THREE.Vector2();
function floorAt(x,y){nd.set(x/S.W*2-1,-(y/S.H)*2+1);ray.setFromCamera(nd,cam);const h=ray.intersectObjects(picks,false)[0];return h?h.object.userData.f:-1;}
let ratio=Math.min(devicePixelRatio||1,1.5);
function size(){S.W=innerWidth;S.H=innerHeight;S.portrait=S.W/S.H<1;R.setPixelRatio(ratio);R.setSize(S.W,S.H,false);R.getDrawingBufferSize(res);U.px.value=ratio*clamp(S.H/900,.7,1.5);}
function texture(url,tile){return new Promise((ok,no)=>new THREE.TextureLoader().load(url,t=>{if(tile)t.wrapS=THREE.MirroredRepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=tile?16:8;ok(t)},undefined,no));}

/* plain grey model from the exact photo camera: the guide picture for making building.jpg */
function clay(){const c=new THREE.Scene();c.background=new THREE.Color(.62,.62,.64);const tone={glass:.34,slab:.86,fin:.5,core:.72,plinth:.6,canopy:.8,door:.2};
 for(const b of BX){const t=tone[b.type]??.68,m=new THREE.Mesh(new THREE.BoxGeometry(b.x1-b.x0,b.y1-b.y0,b.z1-b.z0),[.82,.7,1.08,.4,1,.6].map(k=>new THREE.MeshBasicMaterial({color:new THREE.Color(t*k,t*k,t*k)})));m.position.set((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2);c.add(m)}
 const g=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshBasicMaterial({color:new THREE.Color(.5,.5,.5)}));g.rotation.x=-Math.PI/2;g.position.y=-.07;c.add(g);R.render(c,siteProj);}

export const scene = { render, clay, loadLogo, anchor, floorAt, size, texture, S, hallM, photoM, drawSign, setRatio(r) { ratio = r; size(); }, get ratio() { return ratio; } };
