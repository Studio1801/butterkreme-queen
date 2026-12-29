/* How things move, on the website, the order page and the dashboard. One feel everywhere: real springs, so anything can be
   interrupted halfway and carries on from where it is. Everything here is skipped for people whose device asks for less motion.
   BKQM.put     update a part of the page without redrawing it, so what is moving keeps moving and pictures never blink
   BKQM.flip    things that change place glide there, new ones grow in, removed ones shrink away
   BKQM.num     a number rolls up or down to the new one
   BKQM.swap    old content leaves to one side while the new comes in from the other, and the height follows
   BKQM.sheet   pull a pop-up down with a finger to close it
   The rest works by itself: the press on every button, and the highlight that slides between tabs. */
window.BKQM=(()=>{
const mq=matchMedia('(prefers-reduced-motion: reduce)'),RM=()=>mq.matches,root=document.documentElement;
/* d = how long it feels in seconds, b = bounce from 0 to 1. Drawn once as a CSS curve */
const OK=!!(window.CSS&&CSS.supports&&CSS.supports('transition-timing-function','linear(0,1)'));
const make=(d,b)=>{const w=2*Math.PI/d,z=1-b,wd=w*Math.sqrt(Math.max(1e-6,1-z*z)),x=t=>z>=1?1-Math.exp(-w*t)*(1+w*t):1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t));
  let T=d;while(T<3&&Math.exp(-z*w*T)*(1+w*T*(z>=1))>.0015)T+=.02;const n=Math.min(60,Math.ceil(T*60)),p=[];for(let i=0;i<=n;i++)p.push(+x(T*i/n).toFixed(4));p[n]=1;
  return{duration:Math.round(T*1000),easing:OK?`linear(${p.join()})`:b?'cubic-bezier(.34,1.3,.5,1)':'cubic-bezier(.22,1,.36,1)'}};
const S={snap:make(.24,0),soft:make(.38,0),glide:make(.46,.06),pop:make(.38,.26),big:make(.55,0)};
Object.entries(S).forEach(([k,s])=>{root.style.setProperty('--s-'+k,s.easing);root.style.setProperty('--t-'+k,s.duration+'ms')});
root.classList.add('mo');
const run=(el,f,s='soft',o={})=>{if(!el||RM()||!el.animate)return null;return el.animate(f,{...S[s],...o})};
/* a spring a finger can throw: v = speed in pixels a second */
const toss=({from,to,v=0,d=.4,b=0,on,done})=>{if(RM()){on(to);done&&done();return()=>{}}const w=2*Math.PI/d,k=w*w,c=2*(1-b)*w;let x=from-to,t0=performance.now(),id=0;
  const f=t=>{let dt=Math.min(.05,(t-t0)/1000);t0=t;while(dt>0){const h=Math.min(.004,dt);v+=(-k*x-c*v)*h;x+=v*h;dt-=h}if(Math.abs(x)<.3&&Math.abs(v)<8){on(to);done&&done();return}on(to+x);id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return()=>cancelAnimationFrame(id)};

/* ---------- the press: in at once under the finger, back out on a spring. A big thing gives a little, a small one more ---------- */
const HIT='button,a.btn,a.medb,.btn,summary,.tabs a,.sbl a,.sheet nav a,.row h4 a,label.agr,label.whock',NOT='.ti,[data-drag],[data-calm],:disabled';
let held=null;
const give=el=>{const r=el.getBoundingClientRect(),m=Math.max(r.width,r.height,24);return Math.max(.88,1-5.5/m)};
const down=(el,x,y)=>{if(RM())return;up();held={el,x,y,t:performance.now(),a:el.animate({scale:String(give(el))},{duration:110,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'})}};
const up=()=>{const h=held;if(!h)return;held=null;const go=()=>{let el=h.el,s=getComputedStyle(el).scale;h.a.cancel();
    /* redrawn while it was held: the new one takes over */
    if(!el.isConnected){el=document.activeElement;s='.96';if(!el||!el.matches||!el.matches(HIT))return}
    run(el,{scale:[s==='none'?'1':s,'1']},'pop')};const w=90-(performance.now()-h.t);w>0?setTimeout(go,w):go()};
addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;let el=e.target.closest&&e.target.closest(HIT);if(el&&!el.matches(NOT))down(el.matches('.ob-open')?el.closest('.ob-card'):el,e.clientX,e.clientY)},{passive:true,capture:true});
addEventListener('pointermove',e=>{if(held&&e.pointerType!=='mouse'&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)up()},{passive:true,capture:true});
['pointerup','pointercancel','blur','dragstart'].forEach(k=>addEventListener(k,up,{passive:true,capture:true}));
/* the same small press for the keyboard */
addEventListener('click',e=>{if(e.detail||RM())return;const el=e.target.closest&&e.target.closest(HIT);if(el&&!el.matches(NOT))run(el,{scale:[String(give(el)),'1']},'pop')},true);
/* iPhones only show a press when the page listens for touches */
document.addEventListener('touchstart',()=>{},{passive:true});
const buzz=n=>{try{navigator.vibrate&&navigator.userActivation?.hasBeenActive&&navigator.vibrate(n)}catch(e){}};

/* moving between pages can be cut short, by a quick second tap for example. That is fine, so it isn't an error */
const okv=v=>v&&['ready','finished','updateCallbackDone'].forEach(k=>v[k]&&v[k].catch(()=>{}));

/* ---------- update in place ---------- */
const KEYS=['id','ln','day','stk','oc','bk','day0','j','cat','m','mi','stock','ws','oid','of','ov','cv','go','edit','rd','mo','wkd','far','mode','k'];
const keyOf=n=>{if(n.nodeType!==1)return'';if(n.id)return n.nodeName+'#'+n.id;const d=n.dataset;if(d)for(const k of KEYS)if(d[k]!=null&&d[k]!=='')return n.nodeName+k+':'+d[k];return''};
const ROLL='output,[data-roll]';
const patch=(a,b)=>{if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
  const v0=a.nodeName==='INPUT'?a.value:'';
  if(a.matches(ROLL)&&!a.children.length&&!b.children.length&&a.textContent!==b.textContent){num(a,b.textContent)}
  for(const t of[...a.attributes])if(!b.hasAttribute(t.name)&&!(t.name==='src'&&(b.dataset.late||b.dataset.pic)&&(b.dataset.late===a.dataset.late&&b.dataset.pic===a.dataset.pic))){if(t.name==='class'&&/\bhas-pill\b/.test(t.value)){a.className='has-pill';continue}a.removeAttribute(t.name)}
  for(const t of b.attributes){let v=t.value;if(t.name==='class'&&a.classList.contains('has-pill'))v+=' has-pill';if(a.getAttribute(t.name)!==v)a.setAttribute(t.name,v)}
  const n=a.nodeName;if(n==='TEXTAREA'){if(a.value!==b.value)a.value=b.value;return}
  if(n==='INPUT'){if(/^(checkbox|radio)$/.test(a.type))a.checked=b.checked;else if(a.type!=='file'){const v=b.getAttribute('value')||'';if(a.value!==v)a.value=v;if(v0!==v&&a.dataset.qv&&v0!==''&&v!==''&&document.activeElement!==a)numIn(a,v0,v)}return}
  if(a._roll){a._roll=0;return}kids(a,b);
  if(n==='SELECT'){const i=[...b.options].findIndex(o=>o.hasAttribute('selected'));a.selectedIndex=i<0?0:i}};
const kids=(a,b)=>{const old=[...a.childNodes].filter(n=>!(n.nodeType===1&&n.hasAttribute('data-mo'))),by=new Map(),used=new Set();old.forEach(n=>{const k=keyOf(n);if(k&&!by.has(k))by.set(k,n)});let at=0;
  let cur=a.firstChild;const skip=()=>{while(cur&&cur.nodeType===1&&cur.hasAttribute('data-mo'))cur=cur.nextSibling};
  for(const bn of[...b.childNodes]){const k=keyOf(bn);let m=null;if(k){m=by.get(k);if(m&&used.has(m))m=null}else{while(at<old.length&&(used.has(old[at])||keyOf(old[at])))at++;for(let i=at;i<old.length;i++){const o=old[i];if(used.has(o)||keyOf(o))continue;if(o.nodeType===bn.nodeType&&o.nodeName===bn.nodeName&&(o.nodeType!==1||(o.classList[0]||'')===(bn.classList[0]||''))){m=o;break}}}
    skip();if(m){used.add(m);if(m===cur)cur=cur.nextSibling;else a.insertBefore(m,cur);patch(m,bn)}else a.insertBefore(bn,cur)}
  old.forEach(n=>{if(!used.has(n)&&n.parentNode===a)n.remove()})};
const put=(el,html)=>{const t=document.createElement('template');t.innerHTML=html;kids(el,t.content);return el};

/* ---------- numbers roll. The old one is only drawn, never read out or copied ---------- */
const ghost=(el,t,x)=>{const g=document.createElement('i'),c=getComputedStyle(el);g.className='mo-n';g.setAttribute('data-mo','');g.setAttribute('aria-hidden','true');g.dataset.t=t;
  Object.assign(g.style,{left:el.offsetLeft+'px',top:el.offsetTop+'px',width:el.offsetWidth+'px',height:el.offsetHeight+'px',fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,fontVariationSettings:c.fontVariationSettings,lineHeight:c.lineHeight,letterSpacing:c.letterSpacing,color:x||c.color,fontVariantNumeric:c.fontVariantNumeric,justifyContent:/right|end/.test(c.textAlign)?'end':c.textAlign==='center'?'center':'start',paddingLeft:c.paddingLeft,paddingRight:c.paddingRight});return g};
const val=t=>parseFloat(String(t).replace(/[^\d.]/g,''))||0;
const num=(el,t)=>{const was=el.textContent;t=String(t);if(was===t)return;if(RM()||!was||!el.offsetWidth||!el.parentNode){el.textContent=t;return}
  const dir=val(t)>=val(was)?1:-1,g=ghost(el,was);el.textContent=t;el._roll=1;Promise.resolve().then(()=>{el._roll=0});el.parentNode.append(g);
  el.getAnimations().forEach(a=>a.id==='num'&&a.cancel());const a=run(el,[{transform:`translateY(${dir*62}%)`,opacity:0,filter:'blur(2px)'},{opacity:1,offset:.4},{transform:'none',opacity:1,filter:'none'}],'soft',{delay:45,fill:'backwards'});if(a)a.id='num';
  run(g,[{transform:'none',opacity:1},{transform:`translateY(${-dir*62}%)`,opacity:0,filter:'blur(2px)'}],'soft',{duration:130,easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove()};
/* the same in a box she can type in */
const numIn=(el,was,t)=>{if(RM()||!el.offsetWidth)return;el.parentNode.querySelectorAll('.mo-n').forEach(x=>x.remove());const col=getComputedStyle(el).color,dir=val(t)>=val(was)?1:-1,o=ghost(el,was,col),n=ghost(el,t,col);el.parentNode.append(o,n);
  const h=el.animate({color:['transparent','transparent']},{duration:260});run(o,[{transform:'none',opacity:1},{transform:`translateY(${-dir*46}%)`,opacity:0}],'soft',{duration:120,easing:'ease-out',fill:'forwards'});
  run(n,[{transform:`translateY(${dir*46}%)`,opacity:0},{transform:'none',opacity:1}],'soft',{duration:260,fill:'forwards'});h.onfinish=h.oncancel=()=>{o.remove();n.remove()}};

/* ---------- moving to a new place ---------- */
const flip=(box,sel,fn,o={})=>{if(!box)return fn();if(RM())return fn();const sx=scrollX,sy=scrollY,R=e=>{const r=e.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}},was=new Map();
  box.querySelectorAll(sel).forEach(e=>{if(!e.offsetWidth)return;const k=keyOf(e)||e;was.set(k,{r:R(e),e})});fn();const now=[...box.querySelectorAll(sel)];let i=0;const base=getComputedStyle(box).position;
  now.forEach(e=>{if(!e.offsetWidth)return;const k=keyOf(e)||e,w=was.get(k);if(!w){if(was.size||o.first)run(e,[{opacity:0,transform:o.grow||'scale(.94) translateY(8px)'},{opacity:1,transform:'none'}],'glide',{delay:Math.min(i++,8)*(o.gap??22),fill:'backwards'});return}
    was.delete(k);e.getAnimations().forEach(a=>a.id==='flip'&&a.cancel());const r=R(e),dx=w.r.x-r.x,dy=w.r.y-r.y;if(Math.abs(dx)>.5||Math.abs(dy)>.5){const a=run(e,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],o.s||'glide');if(a){a.id='flip';if(o.lift===keyOf(e)){e.style.zIndex=2;a.onfinish=a.oncancel=()=>{e.style.zIndex=''}}}}});
  /* what is gone fades where it was */
  if(o.out!==0)was.forEach(({r,e})=>{if(e.isConnected||!e.cloneNode)return;const g=e,b=R(box);g.removeAttribute('id');g.setAttribute('data-mo','');g.setAttribute('aria-hidden','true');g.inert=true;if(base==='static')box.style.position='relative';
    Object.assign(g.style,{position:'absolute',margin:0,left:r.x-b.x+box.scrollLeft-box.clientLeft+'px',top:r.y-b.y+box.scrollTop-box.clientTop+'px',width:r.w+'px',height:r.h+'px',pointerEvents:'none',zIndex:0});box.append(g);
    run(g,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.94)'}],'snap',{duration:170,easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove()})};

/* ---------- the height follows, and the content passes by ---------- */
const swap=(el,fn,dir=1,o={})=>{if(!el||RM()||!el.offsetWidth)return fn();const r0=el.getBoundingClientRect(),st=el.scrollTop,g=document.createElement('div');g.className='mo-old';g.setAttribute('data-mo','');g.setAttribute('aria-hidden','true');g.inert=true;
  const c=getComputedStyle(el);el.querySelectorAll('.opts').forEach(n=>{n.style.gridTemplateColumns=getComputedStyle(n).gridTemplateColumns});while(el.firstChild)g.append(el.firstChild);g.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));g.querySelectorAll('.pfoot').forEach(n=>n.style.position='static');fn();
  el.getAnimations().forEach(a=>a.id==='swap'&&a.cancel());const r1=el.getBoundingClientRect(),pos=c.position;if(pos==='static')el.style.position='relative';
  Object.assign(g.style,{top:-st+'px',left:0,width:r0.width-parseFloat(c.borderLeftWidth)*2+'px',padding:c.padding});const inn=[...el.children];el.append(g);
  const x=o.x??26;run(g,[{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-dir*x}px)`}],'snap',{duration:120,easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove();
  inn.forEach(n=>run(n,[{opacity:0,translate:n.matches('.stop')?'0 0':`${dir*x}px 0`},{opacity:1,translate:'0 0'}],'soft',{delay:75,fill:'backwards'}));
  if(o.size!==0&&(Math.abs(r0.height-r1.height)>1||Math.abs(r0.width-r1.width)>1)){const a=run(el,[{height:r0.height+'px',width:r0.width+'px',overflow:'hidden'},{height:r1.height+'px',width:r1.width+'px',overflow:'hidden'}],'soft');if(a)a.id='swap'}};
/* a new page of the same thing: the old one slides off to one side, the new one in from the other. dir 0 = just a soft change */
const pass=(sel,dir,fn)=>{const a=document.querySelector(sel);if(!a||RM()||!a.offsetWidth)return fn();const g=a.cloneNode(true),w=a.offsetWidth;fn();const n=document.querySelector(sel);if(!n)return;
  [g,...g.querySelectorAll('[id]')].forEach(x=>x.removeAttribute('id'));g.querySelectorAll('.mo-old,.mo-n').forEach(x=>x.remove());n.querySelectorAll(':scope>.mo-old').forEach(x=>x.remove());const h=document.createElement('div');h.className='mo-old';h.setAttribute('data-mo','');h.setAttribute('aria-hidden','true');h.inert=true;h.append(g);Object.assign(h.style,{top:0,left:0,width:w+'px'});if(getComputedStyle(n).position==='static')n.style.position='relative';
  [...n.children].forEach(c=>run(c,[{opacity:0,translate:dir?`${dir*40}px 0`:'0 8px'},{opacity:1,translate:'0 0'}],'soft',{delay:75,fill:'backwards'}));n.append(h);run(h,[{opacity:1,transform:'none'},{opacity:0,transform:dir?`translateX(${-dir*40}px)`:'none'}],'snap',{duration:120,easing:'ease-out',fill:'forwards'}).onfinish=()=>h.remove()};
/* open and close with the height */
const fold=(el,open,done)=>{if(RM())return done&&done();const h=el.getBoundingClientRect().height,a=run(el,open?[{height:0,opacity:0,overflow:'hidden'},{height:h+'px',opacity:1,overflow:'hidden'}]:[{height:h+'px',opacity:1,overflow:'hidden'},{height:0,opacity:0,overflow:'hidden'}],open?'soft':'snap',{fill:open?'none':'forwards'});a.onfinish=()=>{done&&done();a.cancel()}};
/* questions and lists that open on a tap */
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('summary');if(!s||RM())return;const d=s.parentElement;if(d.nodeName!=='DETAILS')return;e.preventDefault();if(d._b)return;const K=()=>[...d.children].filter(n=>n!==s);d._b=1;
  const full=h=>{const a=run(d,[{height:h[0]+'px',overflow:'clip'},{height:h[1]+'px',overflow:'clip'}],h[1]>h[0]?'soft':'snap');a.onfinish=()=>{if(h[1]<h[0])d.open=false;d._b=0;d.classList.remove('shutting')}};
  const h0=d.offsetHeight;if(d.open){d.classList.add('shutting');full([h0,s.offsetHeight+(h0-d.clientHeight)]);K().forEach(n=>run(n,{opacity:[1,0]},'snap',{duration:140,fill:'forwards'}).finished.then(a=>setTimeout(()=>a.cancel(),260)).catch(()=>{}))}
  else{d.open=true;full([h0,d.offsetHeight]);K().forEach(n=>run(n,[{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],'soft',{delay:40,fill:'backwards'}))}});

/* ---------- the highlight behind the chosen tab slides to the next one, and can be dragged along ---------- */
const GROUPS='.pvt,.sg,.seg,.ob-pick,.jump,.tabs,.tt-pick',ACT='[aria-pressed=true],[aria-checked=true],[aria-selected=true],[aria-current]',last={};
const gKey=g=>g.dataset.pill||g.getAttribute('aria-label')||g.id||g.className.replace(/ ?has-pill/,'');
const skin=(g,b,p)=>{g.classList.remove('has-pill');const t=b.style.transition;b.style.transition='none';const c=getComputedStyle(b);Object.assign(p.style,{background:c.backgroundColor,boxShadow:c.boxShadow,borderRadius:c.borderRadius});b.style.transition=t;g.classList.add('has-pill')};
const seat=(g,still)=>{const b=[...g.children].find(x=>x.matches(ACT)&&!x.hasAttribute('data-mo'));let p=g.querySelector(':scope>.mo-pill');if(!b||!g.offsetWidth||!b.offsetWidth){if(p){p.remove();g.classList.remove('has-pill')}return}
  const k=gKey(g),n={x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight};let from=null;
  if(!p){p=document.createElement('i');p.className='mo-pill';p.setAttribute('data-mo','');p.setAttribute('aria-hidden','true');g.prepend(p);skin(g,b,p);if(!RESZ.has(g)){RESZ.add(g);ro&&ro.observe(g)}from=last[k]}
  else{const q=p._to||{};if(q.x===n.x&&q.y===n.y&&q.w===n.w&&q.h===n.h)return;if(still)skin(g,b,p);else{const r=p.getBoundingClientRect(),o=g.getBoundingClientRect();from={x:r.left-o.left+g.scrollLeft-g.clientLeft,y:r.top-o.top+g.scrollTop-g.clientTop,w:r.width,h:r.height}}}
  p.getAnimations().forEach(a=>a.cancel());p._to=n;last[k]=n;Object.assign(p.style,{width:n.w+'px',height:n.h+'px',transform:`translate(${n.x}px,${n.y}px)`});
  if(from&&!still&&(Math.abs(from.x-n.x)+Math.abs(from.y-n.y)+Math.abs(from.w-n.w)>1))run(p,[{transform:`translate(${from.x}px,${from.y}px)`,width:from.w+'px',height:from.h+'px'},{transform:`translate(${n.x}px,${n.y}px)`,width:n.w+'px',height:n.h+'px'}],'glide')};
const RESZ=new WeakSet(),ro=window.ResizeObserver?new ResizeObserver(L=>L.forEach(x=>x.target.isConnected&&x.target.offsetWidth!==x.target._w&&(x.target._w=x.target.offsetWidth,seat(x.target,1)))):null;
let due=0;const seats=()=>{due=0;document.querySelectorAll(GROUPS).forEach(g=>seat(g))},soon=()=>{if(!due)due=requestAnimationFrame(seats)};
const start=()=>{seats();new MutationObserver(L=>{if(L.some(m=>m.type==='childList'?[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&!n.hasAttribute('data-mo')):m.target.parentElement&&m.target.parentElement.matches(GROUPS)||m.attributeName==='hidden'))soon()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','aria-checked','aria-selected','aria-current','hidden']});document.fonts&&document.fonts.ready.then(()=>document.querySelectorAll(GROUPS).forEach(g=>seat(g,1)));addEventListener('resize',()=>document.querySelectorAll(GROUPS).forEach(g=>seat(g,1)))};
document.readyState==='loading'?addEventListener('DOMContentLoaded',start):start();
/* drag the highlight itself. Letting go picks the closest one */
addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary||RM())return;const b=e.target.closest&&e.target.closest('button'),g=b&&b.parentElement;if(!g||!g.matches('.pvt,.sg,.seg,.ob-pick,.tt-pick')||!b.matches(ACT)||g.scrollWidth>g.clientWidth+2)return;const p=g.querySelector(':scope>.mo-pill');if(!p)return;
  const B=[...g.querySelectorAll(':scope>button:not(:disabled)')],x0=e.clientX,o=p._to,lo=Math.min(...B.map(n=>n.offsetLeft)),hi=Math.max(...B.map(n=>n.offsetLeft+n.offsetWidth));let on=0,x=o.x,near=b;
  const mv=v=>{const dx=v.clientX-x0;if(!on){if(Math.abs(dx)<7)return;on=1;up();try{g.setPointerCapture(v.pointerId)}catch(z){}}x=Math.max(lo-6,Math.min(hi-o.w+6,o.x+dx));const c=x+o.w/2;const n=B.reduce((a,q)=>Math.abs(q.offsetLeft+q.offsetWidth/2-c)<Math.abs(a.offsetLeft+a.offsetWidth/2-c)?q:a);if(n!==near){near=n;buzz(6)}p.getAnimations().forEach(a=>a.cancel());p.style.transform=`translate(${x}px,${o.y}px) scale(.97)`},
    end=v=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(!on)return;
      const stop=q=>{q.stopPropagation();q.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>{removeEventListener('click',stop,true);p.style.transform=`translate(${x}px,${o.y}px)`;p._to={...o,x};if(v.type==='pointerup'&&near!==b)near.click();else seat(g);soon()},0)};
  addEventListener('pointermove',mv);addEventListener('pointerup',end);addEventListener('pointercancel',end)},{passive:true});

/* ---------- pull a pop-up down to close it. close() may answer false: then it springs back ---------- */
const sheet=(el,{on=()=>true,back,close})=>{let s=null,stop=null;const set=y=>{const d=y<0?y*.12:y;el.style.transform=d?`translateY(${d}px)`:'';if(back)back.style.opacity=y>0?String(Math.max(0,1-y/el.offsetHeight)):''};
  el.addEventListener('touchstart',e=>{s=null;if(!on()||e.touches.length>1||e.target.closest('input[type=range],canvas,textarea,select,[data-drag]'))return;let n=e.target;while(n&&n!==el){if(n.scrollTop>0)return;n=n.parentElement}stop&&stop();s={y:e.touches[0].clientY,x:e.touches[0].clientX,on:0,L:[]}},{passive:true});
  el.addEventListener('touchmove',e=>{if(!s)return;const t=e.touches[0],dy=t.clientY-s.y,dx=t.clientX-s.x;if(!s.on){if(Math.abs(dx)>Math.abs(dy)||dy<-4||el.scrollTop>0){s=null;return}if(dy<7)return;s.on=1;s.y=t.clientY;up();document.activeElement&&document.activeElement.matches('input')&&document.activeElement.blur()}
    e.preventDefault();s.L.push([performance.now(),t.clientY]);if(s.L.length>6)s.L.shift();s.d=t.clientY-s.y;set(s.d)},{passive:false});
  const end=()=>{if(!s||!s.on){s=null;return}const L=s.L,a=L[0],b=L[L.length-1],v=L.length>1&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0])*1000:0,d=Math.max(0,s.d||0);s=null;const home=()=>{stop=toss({from:d,to:0,v,d:.36,b:.12,on:set,done:()=>set(0)})};
    if(v>550||d>el.offsetHeight*.34&&v>-100){if(close({from:d,v})===false)home()}else home()};
  el.addEventListener('touchend',end);el.addEventListener('touchcancel',end)};

/* ---------- pull a sideways row with the mouse, and it glides on like it does under a finger ---------- */
const drag=el=>{let s=null,stop=0;el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||el.scrollWidth<=el.clientWidth+4)return;cancelAnimationFrame(stop);s={x:e.clientX,l:el.scrollLeft,on:0,L:[[performance.now(),e.clientX]]};
    const mv=v=>{const dx=v.clientX-s.x;if(!s.on){if(Math.abs(dx)<6)return;s.on=1;up();el.classList.add('pulling')}el.scrollLeft=s.l-dx;s.L.push([performance.now(),v.clientX]);if(s.L.length>6)s.L.shift()},
      end=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(!s.on)return;const no=q=>{q.stopPropagation();q.preventDefault()};addEventListener('click',no,{capture:true,once:true});setTimeout(()=>removeEventListener('click',no,true),0);
        const a=s.L[0],b=s.L[s.L.length-1],idle=performance.now()-b[0]>70;let v=idle||b[0]===a[0]?0:-(b[1]-a[1])/(b[0]-a[0]),t0=performance.now();/* where it would come to rest, then to the nearest card */
        const rest=el.scrollLeft+v*330,k=[...el.children],pad=parseFloat(getComputedStyle(el).scrollPaddingLeft)||0,end2=el.scrollWidth-el.clientWidth,to=k.length?Math.max(0,Math.min(end2,k.map(n=>n.offsetLeft-pad).concat(end2).reduce((p,q)=>Math.abs(q-rest)<Math.abs(p-rest)?q:p))):Math.max(0,Math.min(end2,rest));
        const off=toss({from:el.scrollLeft,to,v:v*1000,d:.6,on:x=>{el.scrollLeft=x},done:()=>el.classList.remove('pulling')});el.addEventListener('wheel',()=>{off();el.classList.remove('pulling')},{once:true,passive:true})};
    addEventListener('pointermove',mv);addEventListener('pointerup',end);addEventListener('pointercancel',end)});el.addEventListener('dragstart',e=>e.preventDefault())};

/* one soft ring around what was just saved */
const ping=el=>{if(!el||!el.offsetWidth)return;run(el,[{boxShadow:'0 0 0 0 rgba(158,59,77,.55)'},{boxShadow:'0 0 0 12px rgba(158,59,77,0)'}],'big',{duration:900,easing:'cubic-bezier(.2,.7,.3,1)',composite:'replace'});run(el,{scale:['1','1.025','1']},'soft',{duration:520,easing:'ease-in-out'})};
return{RM,S,run,toss,put,num,flip,swap,pass,fold,sheet,drag,ping,buzz,keyOf,seats:soon,letGo:up,okv};
})();
