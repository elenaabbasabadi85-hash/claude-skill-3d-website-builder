import site from '../site.config.js';
import { UNITS, T, STORY, num, isRtl } from '../data/content.js';
import { main as mainContact } from '../contact.js';

const N=UNITS.length,LANGS=site.languages,params=new URLSearchParams(location.search),record=params.has('record');
if(record)document.documentElement.classList.add('record');

let ok3d=true;try{ok3d=!!document.createElement('canvas').getContext('webgl2')}catch{ok3d=false}
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!ok3d)document.documentElement.classList.add('flat');
const api = ok3d ? (await import('./scene.js')).scene : null;
const IMG=site.images;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let lang=LANGS.includes(document.documentElement.lang)?document.documentElement.lang:LANGS[0],open=-1,o=0,oT=0,room=0,p=0,hot=-1,hotA=0,hotS=0,mx=0,my=0,tx=0,ty=0,sel=0,form={},lastFocus=null,rec=false;

$('signs').innerHTML=UNITS.map((u,f)=>`<button class="sign" id="s${f}" data-f="${f}"><b></b><strong></strong><span></span><i></i></button>`).reverse().join('');
const signs=UNITS.map((_,f)=>$('s'+f));
const other=l=>LANGS.find(x=>x!==l),pre=l=>l===LANGS[0]?'/':`/${l}/`;
function setLang(l){lang=l;const r=document.documentElement;r.lang=l;r.dir=isRtl(l)?'rtl':'ltr';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T[l][e.dataset.t]);STORY[l].forEach((x,i)=>$('c'+i).textContent=x);
 const z=other(l),mc=mainContact(l);if($('order')){$('order').textContent=site.cta[l];if(mc)$('order').href=mc.href}document.querySelectorAll('[data-about]').forEach(e=>{e.href=pre(l)+'about/';e.textContent=e.dataset[l]||e.textContent});
 if(z){$('lang').textContent=T[z].other;$('lang').lang=z}
 UNITS.forEach((u,f)=>{const [b,s,t]=signs[f].children;b.textContent=num(f+1,l);s.textContent=u.name[l];t.textContent=z?u.name[z]:'';t.lang=z||l;});
 $('signs').setAttribute('aria-label',T[l].list);jumpLabel();if(open>=0)fillPanel();}
function jumpLabel(){$('jump').textContent=p>.86?T[lang].again:T[lang].skip;}
function keepForm(){['fname','fcontact','fnote'].forEach(i=>{if($(i))form[i]=$(i).value})}
function fillPanel(){const u=UNITS[open],l=lang,t=T[l],z=other(l),mc=site.concept?null:mainContact(l);
 $('panel').innerHTML=`<h2 id="unitName" tabindex="-1">${u.name[l]}</h2><p class="sub">${t.floor} ${num(open+1,l)}${z?` · <span lang="${z}">${u.name[z]}</span>`:''}</p><p class="intro">${u.intro[l]}</p>`+
 u.services.map((q,i)=>`<div class="opt"><button aria-expanded="${i===sel}" aria-controls="d${i}" data-i="${i}">${q.name[l]}<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 6 6 6 6-6"/></svg></button><div class="more${i===sel?' open':''}" id="d${i}"><div><p>${q.text[l]}</p><ul>${q.points[l].map(x=>`<li>${x}</li>`).join('')}</ul></div></div></div>`).join('')+
 `<a class="full" href="${pre(l)}units/${u.slug}/">${t.more}</a>`+(mc?`<a class="cta" href="${mc.href}" target="_blank" rel="noopener">${t.ask}</a>`:!site.concept?'':`<button class="cta" id="ask">${t.ask}</button>`)+`<form id="req" novalidate><label for="fname">${t.name}<input id="fname" autocomplete="name"></label><label for="fcontact">${t.contact}<input id="fcontact"></label><label for="fnote">${t.note}<textarea id="fnote"></textarea></label><div class="row"><button class="cta">${t.send}</button><button type="button" class="plain" id="no">${t.cancel}</button></div><p id="msg" role="status"></p></form>`;
 ['fname','fcontact','fnote'].forEach(i=>$(i).value=form[i]||'');if(form.open)showForm(true);
 $('up').disabled=open===N-1;$('down').disabled=open===0;$('pic').style.backgroundImage=`url(${u.img})`;}
function showForm(v){form.open=v;$('req').classList.toggle('open',v);if($('ask'))$('ask').style.display=v?'none':'';}
function enter(f){if(open<0)lastFocus=document.activeElement;keepForm();const was=open;open=f;sel=0;form.open=false;fillPanel();history.replaceState(null,'','#'+UNITS[f].slug);$('panel').scrollTop=0;document.documentElement.style.overflow='hidden';$('room').style.visibility='visible';oT=1;if(was>=0){$('pic').animate?.([{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'scale(1)'}],{duration:calm?1:700,easing:'cubic-bezier(.2,.7,.2,1)'})}
 setTimeout(()=>open===f&&$('unitName')?.focus({preventScroll:true}),calm?0:900);}
function leave(){oT=0;history.replaceState(null,'',location.pathname+location.search);document.documentElement.style.overflow='';keepForm();if(lastFocus?.classList?.contains('sign'))lastFocus.focus({preventScroll:true});}
if($('lang'))$('lang').onclick=()=>{const z=other(lang);keepForm();setLang(z);history.replaceState(null,'',pre(z)+location.search+location.hash)};
$('signs').onclick=e=>{const b=e.target.closest('.sign');if(b)enter(+b.dataset.f)};
$('back').onclick=leave;$('up').onclick=()=>enter(open+1);$('down').onclick=()=>enter(open-1);
$('panel').onclick=e=>{const b=e.target.closest('.opt>button');if(b){const i=+b.dataset.i;sel=sel===i?-1:i;$('panel').querySelectorAll('.opt').forEach((x,k)=>{x.firstChild.setAttribute('aria-expanded',k===sel);x.lastChild.classList.toggle('open',k===sel)})}
 if(e.target.id==='ask'){showForm(true);$('fname').focus()}if(e.target.id==='no')showForm(false)};
$('panel').addEventListener('submit',e=>{e.preventDefault();const good=$('fname').value.trim()&&$('fcontact').value.trim();$('msg').textContent=good?T[lang].done:T[lang].need;if(good){form={open:true};['fname','fcontact','fnote'].forEach(i=>$(i).value='')}else $($('fname').value.trim()?'fcontact':'fname').focus()});
addEventListener('keydown',e=>{if(open<0||oT===0)return;if(e.key==='Escape')leave();if(e.key==='Tab'){const l=[...$('room').querySelectorAll('a,button,input,textarea')].filter(x=>x.offsetParent&&!x.disabled&&getComputedStyle(x).visibility!=='hidden'),a=l[0],z=l.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
const maxY=()=>document.documentElement.scrollHeight-innerHeight||1;
let glide=null;$('jump').onclick=()=>{const to=p>.86?0:maxY();if(calm){scrollTo(0,to);return}const from=scrollY,t0=performance.now(),d=to?5200:2400;glide=n=>{const k=clamp((n-t0)/d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,from+(to-from)*e);if(k>=1)glide=null}};
for(const w of['wheel','touchstart','keydown'])addEventListener(w,()=>glide=null,{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;});
$('gl').addEventListener('pointermove',e=>{if(e.pointerType!=='touch')hot=api&&p>.9&&open<0?api.floorAt(e.clientX,e.clientY):-1;$('gl').style.cursor=hot>=0?'pointer':''});
$('gl').addEventListener('pointerleave',()=>hot=-1);
$('gl').addEventListener('click',e=>{if(api&&p>.9&&open<0){const f=api.floorAt(e.clientX,e.clientY);if(f>=0)enter(f)}});
signs.forEach((s,f)=>{s.onpointerenter=()=>hot=f;s.onpointerleave=()=>hot=-1;s.onfocus=()=>{hot=f};s.onblur=()=>hot=-1});

function cap(id,a,b,c,d){const e=$(id),v=Math.min(a<0?1:ss(a,b,p),1-ss(c,d,p));e.style.opacity=v;e.style.visibility=v<.01?'hidden':'visible';e.style.transform=`translateY(${(a<0?0:(1-ss(a,b,p))*26)-ss(c,d,p)*26}px)`}
function ui(){
 cap('c0',-1,0,.03,.075);cap('c1',.17,.215,.30,.345);cap('c2',.47,.52,.62,.665);$('dim').style.opacity=Math.min(ss(.15,.215,p),1-ss(.30,.36,p));
 const h=1-ss(.008,.04,p);$('hint').style.opacity=h;$('bar').style.transform=`scaleX(${p})`;
 const W=innerWidth,H=innerHeight,pt=W/H<1,sw=signs[0].offsetWidth,sh=signs[0].offsetHeight;let col=0,pts=[];
 if(!pt&&api){pts=UNITS.map((_,f)=>api.anchor(f));col=Math.min(Math.max(...pts.map(a=>a[0]))+clamp(W*.045,26,90),W-sw-18)}
 const rowH=Math.min(57,(H*.44)/N);signs.forEach((s,f)=>{const v=(calm&&p>.9?1:ss(.845+f*.018,.885+f*.018,p))*(1-ss(0,.35,o));s.style.opacity=v;s.style.visibility=v<.02?'hidden':'visible';s.classList.toggle('on',hot===f);
  if(pt||!api){const y=H-64-(f+1)*rowH-(pt?0:H*.1);s.style.transform=pt?`translateY(${y}px)`:`translate(${W-sw-60}px,${y}px)`}
  else{const [ax,ay]=pts[f];s.style.transform=`translate(${col+(1-v)*22}px,${ay-sh/2}px)`;s.lastChild.style.width=Math.max(0,col-ax+(1-v)*22)*1+'px';}});
 const pv=ss(.93,.97,p)*(1-ss(0,.35,o)),pk=$('pick');pk.style.opacity=pv;pk.style.visibility=pv<.02?'hidden':'visible';
 pk.style.transform=pt?`translateY(${H-64-(N+1)*rowH+10}px)`:!api?`translate(${W-sw-60}px,${H*.9-64-(N+1)*rowH+10}px)`:`translate(${col}px,${pts[0][1]+sh/2+16}px)`;
 room=ss(.5,.95,o);$('room').style.opacity=room;if(o<=0&&oT===0&&open>=0){open=-1;$('room').style.visibility='hidden'}
 $('room').style.pointerEvents=oT&&room>.4?'auto':'none';$('pic').style.transform=`translate(${-mx*10}px,${-my*7}px) scale(${1.1-.1*room})`;}
let t0=performance.now(),prev=t0,slow=0,label='';
function step(now){const dt=Math.min(60,now-prev);prev=now;if(glide)glide(now);
 const q=clamp(scrollY/maxY()),k=1-Math.pow(calm?0:.0022,dt/1000);if(open<0||oT===0)p+=(q-p)*k;if(Math.abs(q-p)<.0002)p=q;
 mx+=((calm?0:tx)-mx)*(1-Math.pow(.02,dt/1000));my+=((calm?0:ty)-my)*(1-Math.pow(.02,dt/1000));
 o=clamp(o+(oT?1:-1)*dt/(calm?1:oT?1250:900));const want=hot>=0?1:0;if(want)hotS=hot;hotA+=(want-hotA)*(1-Math.pow(.0009,dt/1000));
 if(api&&!(o>=1&&room>=1))api.render(p,(now-t0)/1000,mx,my,o,Math.max(0,open),hotA>.01?hotS:-9,hotA);
 ui();const l=p>.86;if(l!==label){label=l;jumpLabel()}
 if(api&&!document.hidden&&now-t0>2500){slow=(slow||16)*.95+dt*.05;if(!record&&slow>34&&api.ratio>.7){api.setRatio(Math.max(.7,api.ratio*.82));slow=16}}}
const loop=n=>{if(rec)return;step(n);requestAnimationFrame(loop)};
addEventListener('resize',()=>api?.size());
/* test hook, development only: draws one exact moment. shot(progress, time, enter, floor, highlightedFloor) */
if (import.meta.env.DEV) window.shot=(P,t=4,O=0,f=0,H=-1,m=[0,0])=>{rec=true;p=P;o=O;oT=O>0?1:0;if(O>0&&open!==f){open=f;sel=0;fillPanel();$('room').style.visibility='visible'}hot=H;hotS=Math.max(0,H);hotA=H>=0?1:0;mx=m[0];my=m[1];api.render(p,t,mx,my,o,f,H>=0?H:-9,hotA);ui();jumpLabel();};
if (import.meta.env.DEV) {window.setLang=setLang;window.clay=()=>{rec=true;api.setRatio(1);api.clay()};}
setLang(lang);
const begin=async()=>{if(api){api.size();await api.loadLogo();const [a,b,k]=await Promise.all([api.texture(IMG.aisle),api.texture(IMG.building),api.texture(IMG.racks,true),document.fonts.load('800 40px Vazirmatn','ن')]);api.hallM.uniforms.map.value=a;api.hallM.uniforms.racks.value=k;api.photoM.uniforms.map.value=b;api.drawSign();}
 if(calm)scrollTo(0,maxY());window.pageReady=true;setTimeout(()=>UNITS.forEach(u=>{new Image().src=u.img}),2500);$('load').classList.add('off');requestAnimationFrame(n=>{prev=t0=n;loop(n)});
 const f=UNITS.findIndex(u=>'#'+u.slug===location.hash);if(f>=0){scrollTo(0,maxY());p=1;enter(f)}
 if(record&&api){scrollTo(0,0);const t1=performance.now()+800,d=14000;glide=n=>{const k=clamp((n-t1)/d);scrollTo(0,maxY()*k);if(k>=1){glide=null;setTimeout(()=>enter(N>>1),1500);setTimeout(leave,6000)}}}};
begin();
