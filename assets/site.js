/* ButterKreme Queen website behaviour. The menu, rules and today's switches come from assets/shop.js. */
(()=>{
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const{SECS,DN,HRS,esc,t12,fmt,iso}=BKQ,C=BKQC.get;
/* inside the dashboard's preview this page shows Jackie's draft, sent by the dashboard, and never what is saved */
const EDIT=parent!==self&&/[?&]edit\b/.test(location.search);window.BKQ_DRAFT=EDIT;
const toast=t=>{const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3200)};
let S=BKQ.today(),MENU=BKQ.items().filter(BKQ.shown);

/* ---------- time in Irmo ---------- */
const now=BKQ.now;
/* the next day the doors open after today, as "Wednesday", or with the date if it is more than a week off */
const back=()=>{const n=now(),d=BKQ.doors(n.iso,true),x=BKQ.gap(n.iso,d);return{day:x>6?fmt(d):DN[BKQ.day(d).getDay()],at:t12(HRS(d)[0])}};
const isToday=()=>S.date===now().iso&&!S.closed;
const openState=()=>{if(!BKQC.openDays().length)return{open:false,short:'Closed for now',line:'Closed for now.'};const{d,h,iso:i}=now(),t=BKQ.isOpen(i)?HRS(i):null;
  if(S.closed&&S.date===i){const b=back();return{open:false,short:'Closed today',line:`Closed today. Back ${b.day} at ${b.at}.`}}
  if(t&&h>=t[0]&&h<t[1])return{open:true,short:`Open until ${t12(t[1])}`,line:`Open now, until ${t12(t[1])}.`};
  if(t&&h<t[0])return{open:false,short:`Opens at ${t12(t[0])}`,line:`Opens today at ${t12(t[0])}.`};
  const b=back();return{open:false,short:`Opens ${b.day} ${b.at}`,line:`Closed now. Back ${b.day} at ${b.at}.`}};
const special=()=>{const{d}=now();if(S.special)return S.special;if(!isToday())return'';if(S.doughnut)return C('say.dough');return C('say.'+d)||''};

/* ---------- header ---------- */
const bar=$('top-bar');
const paintStatus=()=>{const o=openState();$$('.status').forEach(el=>{el.classList.toggle('open',o.open);el.querySelector('span').textContent=o.short});
  const live=$('caseLive');if(live){live.textContent=o.line;live.classList.toggle('open',o.open)}
  const hn=$('heroNow');if(hn){hn.textContent=o.short;$('heroDot').classList.toggle('open',o.open)}
  const sp=special(),tn=$('todayNote');if(tn){tn.hidden=!sp;tn.textContent=sp}};
const sheet=$('sheet'),mb=$('menuBtn');
const setSheet=on=>{mb.setAttribute('aria-expanded',on);mb.querySelector('.sr').textContent=on?'Close navigation':'Open navigation';
  if(on){sheet.hidden=false;requestAnimationFrame(()=>sheet.classList.add('on'));document.body.style.overflow='hidden'}
  else{sheet.classList.remove('on');document.body.style.overflow='';setTimeout(()=>{if(!sheet.classList.contains('on'))sheet.hidden=true},RM?0:600)}};
mb.addEventListener('click',()=>setSheet(mb.getAttribute('aria-expanded')!=='true'));
sheet.addEventListener('click',e=>{if(e.target.closest('a'))setSheet(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mb.getAttribute('aria-expanded')==='true'){setSheet(false);mb.focus()}});

/* ---------- hero: her four celebration cakes, one at a time ---------- */
const CAKES={redvelvet:'cake-redvelvet',carrot:'cake-carrot',chocolate:'cake-chocolate',vanilla:'cake-vanilla'};
const tt=$('tt');
/* the cake leans toward the pointer, and the name's shadow follows like a light */
const tilt=$('ttTilt'),wm=document.querySelector('.wordmark'),heroEl=$('hero');let pt={x:0,y:0},cur={x:0,y:0};
const lean=()=>{cur.x+=(pt.x-cur.x)*.07;cur.y+=(pt.y-cur.y)*.07;
  tilt.style.setProperty('--ty',(cur.x*7).toFixed(2)+'deg');tilt.style.setProperty('--tx',(-cur.y*4).toFixed(2)+'deg');tt.style.setProperty('--lx',(-cur.x*20).toFixed(1)+'px');
  if(wm&&document.body.classList.contains('ready')){wm.style.setProperty('--shx',(.055-cur.x*.04).toFixed(4)+'em');wm.style.setProperty('--shy',(.055-cur.y*.04).toFixed(4)+'em')}requestAnimationFrame(lean)};
if(!RM&&matchMedia('(hover:hover)').matches){
  heroEl.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=heroEl.getBoundingClientRect();pt.x=(e.clientX-r.left)/r.width-.5;pt.y=(e.clientY-r.top)/r.height-.5});
  heroEl.addEventListener('pointerleave',()=>{pt.x=0;pt.y=0});requestAnimationFrame(lean)}
/* swipe the cake for the next one. The four small pictures do the same */
let sw=null;const step=n=>{const bs=$$('[data-cake]'),i=bs.findIndex(b=>b.getAttribute('aria-checked')==='true');pickCake(bs[(i+n+bs.length)%bs.length].dataset.cake)};
const spin=$('ttSpin'),shade=tt.querySelector('.tt-shadow'),M=window.BKQM;let stopS=()=>{};
const hang=x=>{spin.style.translate=x?`${x.toFixed(1)}px 0`:'';spin.style.rotate=x?`${(x*.028).toFixed(2)}deg`:'';shade.style.translate=x?`${(x*.8).toFixed(1)}px 0`:'';shade.style.opacity=x?String(Math.max(.35,1-Math.abs(x)/500)):''};
tt.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;stopS();sw={x:e.clientX,y:e.clientY,id:e.pointerId,on:0,L:[[performance.now(),e.clientX]]}});
addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x;if(!sw.on){if(Math.abs(dx)<6)return;sw.on=1;tt.classList.add('held')}sw.L.push([performance.now(),e.clientX]);if(sw.L.length>6)sw.L.shift();sw.d=dx;if(!RM)hang(dx*.72)},{passive:true});
const letGo=e=>{if(!sw||e.pointerId!==sw.id)return;const s=sw;sw=null;tt.classList.remove('held');if(!s.on)return;const a=s.L[0],b=s.L[s.L.length-1],v=b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0])*1000:0,go=e.type==='pointerup'&&(Math.abs(s.d)>70||Math.abs(s.d)>24&&Math.abs(v)>350&&v*s.d>0),x=s.d*.72;
  const old=document.querySelector('.tt-cake.on'),side=-Math.sign(s.d)*Math.min(150,Math.abs(x)+40);if(go)step(s.d<0?1:-1);if(RM)return;
  /* the old one leaves the way it was thrown, the new one swings in from the other side */
  if(go){M.run(old,[{translate:`${x-side}px 0`,opacity:1},{translate:`${x-side+Math.sign(s.d)*110}px 0`,opacity:0}],'soft',{duration:190,easing:'ease-out'});const n=document.querySelector('.tt-cake.on');M.run(n,{opacity:[0,1]},'soft',{duration:240,delay:40,fill:'backwards',easing:'ease-out'})}
  stopS=M.toss({from:go?side:x,to:0,v:go?Math.max(-1200,Math.min(1200,v))*.35:v*.72,d:.55,b:.24,on:hang,done:()=>hang(0)})};
addEventListener('pointerup',letGo);addEventListener('pointercancel',letGo);
const pickCake=k=>{const m=BKQ.item(CAKES[k])||BKQ.DEF.find(x=>x.id===CAKES[k]);$$('.tt-cake').forEach(i=>i.classList.toggle('on',i.dataset.k===k));$$('[data-cake]').forEach(b=>{const on=b.dataset.cake===k;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  const cap=$('ttCap');cap.innerHTML=`<b>${esc(m.n)}</b><span>6-inch cake</span>`;if(!RM){cap.classList.remove('swap');void cap.offsetWidth;cap.classList.add('swap')}tt.setAttribute('aria-label',BKQ.name(m,1))};
$$('[data-cake]').forEach((b,i)=>{b.tabIndex=i?-1:0;b.addEventListener('click',()=>pickCake(b.dataset.cake))});
document.querySelector('.tt-pick').addEventListener('keydown',e=>{if(!/Arrow(Right|Left|Up|Down)/.test(e.key))return;e.preventDefault();const bs=$$('[data-cake]'),i=bs.findIndex(b=>b.getAttribute('aria-checked')==='true'),n=bs[(i+(/Right|Down/.test(e.key)?1:-1)+bs.length)%bs.length];n.focus();pickCake(n.dataset.cake)});
/* first load: the name rises, the cake settles into place */
const go=()=>document.body.classList.add('ready');
if(RM){document.body.classList.add('ready');document.documentElement.classList.remove('js')}
else (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]):Promise.resolve()).then(()=>requestAnimationFrame(go));

/* ---------- what we bake: four poster panels ---------- */
const daysOpen=()=>BKQC.range(BKQC.openDays());
const pStatus=p=>{const wd=BKQ.day(S.date).getDay();if(S.sold[p.id])return{t:isToday()?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(p.day!=null&&p.day!=='')return isToday()&&wd===+p.day?{t:'Available today',k:'in'}:{t:DN[p.day]+'s only',k:''};
  return isToday()?{t:'Available today',k:'in'}:{t:daysOpen(),k:''}};
/* colors and widths go by place, so the row always fits. A cut-out keeps its own size in whichever panel it lands. Her own photos fill the panel */
const SPAN=(i,n)=>n===1||(n%2&&i===n-1)?12:[7,5,5,7][i%4];
let caseWas='';
const drawCase=()=>{const L=C('bake.list').filter(p=>!p.off),k=JSON.stringify(L);if(k===caseWas)return;const first=!caseWas;caseWas=k;
  $('caseGrid').innerHTML=L.map((p,i)=>{const s=SPAN(i,L.length),a=!p.pic&&BKQC.ART[p.id],id=esc(p.id);return`<article class="tile p${i%4} s${s}${p.pic?' photo':''}${a&&a.low?' low':''}${!p.pic&&!a?' bare':''}" data-item="${id}" aria-labelledby="tn-${id}"${a?` style="--w:${(a.t.w*a.span/s).toFixed(1)}%;--mw:${a.t.w>=60?84:a.low?56:62}%;--x:${a.t.x};--y:${a.t.y};--r:${a.t.r}${a.t.px?`;--px:${a.t.px}`:''}"`:''}>
  <p class="tst" data-st="${id}"><i aria-hidden="true"></i><span></span></p>
  <h3 id="tn-${id}">${esc(p.name)}</h3>
  ${p.desc?`<p class="tdesc">${esc(p.desc).replace(/\b\d+-inch/g,'<span class="nb">$&</span>')}</p>`:''}
  ${p.line?`<p class="tin">${esc(p.line)}</p>`:''}
  ${a?`<img src="${a.src}" width="${a.w}" height="${a.h}" alt="${esc(a.alt)}" loading="lazy" draggable="false">`:p.pic?`<img alt="${esc(p.name)}" draggable="false">`:''}
</article>`}).join('');
  $$('.tile.photo img').forEach(m=>BKQC.set(m,'src',L.find(p=>p.id===m.parentElement.dataset.item).pic));
  if(!first)$('caseGrid').classList.remove('reveal');else reveal();$$('.tile').forEach(leanT)};
/* the treats settle into their panels the first time each one scrolls into view */
const reveal=()=>{if(RM||EDIT||!('IntersectionObserver' in window))return;$('caseGrid').classList.add('reveal');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.28});
  $$('.tile').forEach(t=>io.observe(t))};
/* the treat leans toward the pointer */
const leanT=t=>{const im=t.querySelector('img');if(RM||!im||t.classList.contains('photo'))return;
  t.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=t.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;im.style.setProperty('--mx',(dx*22).toFixed(1)+'px');im.style.setProperty('--my',(dy*18).toFixed(1)+'px');im.style.setProperty('--mr',(dx*4).toFixed(2)+'deg')});
  t.addEventListener('pointerleave',()=>{im.style.setProperty('--mx','0px');im.style.setProperty('--my','0px');im.style.setProperty('--mr','0deg')})};
const paintCase=()=>{drawCase();C('bake.list').filter(p=>!p.off).forEach(p=>{const el=document.querySelector(`[data-st="${CSS.escape(p.id)}"]`),s=pStatus(p);el.className='tst '+(s.k||(p.day!=null&&p.day!==''?'':'std'));el.querySelector('span').textContent=s.t})};

/* ---------- videos: silent, play while on screen, tap one to pause it ---------- */
let drawVids;{const tr=$('vTrack'),pv=$('vPrev'),nx=$('vNext'),held=new Set();let was='';
  /* one she added comes as a whole file, so Vercel can keep a copy close to the customer. It is only fetched once it is on screen */
  const own=u=>/^\/api\/media\?/.test(u),play=v=>{const u=v.dataset.own;if(u){delete v.dataset.own;fetch(u).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{v.src=URL.createObjectURL(b)},()=>{v.src=u}).then(()=>{if(v.isConnected&&!held.has(v))play(v)});return}const p=v.play();if(p)p.catch(()=>{})},mark=v=>v.parentElement.classList.toggle('paused',v.paused);
  const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(!e.isIntersecting)v.pause();else if(!held.has(v)&&(!RM||v.dataset.on))play(v)}),{threshold:.45}):null;
  drawVids=()=>{const L=C('vid.list').filter(v=>!v.off),k=JSON.stringify(L);if(k===was)return;was=k;$$('video',tr).forEach(v=>{v.pause();io&&io.unobserve(v)});held.clear();
    tr.innerHTML=L.map(v=>`<li data-item="${esc(v.id)}"><button type="button" class="vid" aria-label="${esc(v.cap||'Video')}. Play or pause this video"><video width="540" height="960" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><i aria-hidden="true"></i></button><p>${esc(v.cap)}</p></li>`).join('');
    $$('video',tr).forEach((v,i)=>{BKQC.set(v,'poster',L[i].p);const u=BKQC.now(L[i].v);if(own(u))v.dataset.own=u;else if(u)v.src=/^assets\//.test(u)?u+'#t=0.7':u;else BKQC.url(L[i].v).then(x=>{if(x)v.src=x});v.muted=true;mark(v);v.addEventListener('play',()=>mark(v));v.addEventListener('pause',()=>mark(v));
      v.parentElement.addEventListener('click',()=>{if(v.paused){held.delete(v);v.dataset.on=1;play(v)}else{held.add(v);v.pause()}});io&&io.observe(v)});ends()};
  const ends=()=>{pv.disabled=tr.scrollLeft<8;nx.disabled=tr.scrollLeft>tr.scrollWidth-tr.clientWidth-8};
  const step=d=>{if(tr.children.length<2)return;const w=tr.children[1].offsetLeft-tr.children[0].offsetLeft;tr.scrollBy({left:d*w*Math.max(1,Math.floor(tr.clientWidth/w)-1),behavior:RM?'auto':'smooth'})};
  pv.addEventListener('click',()=>step(-1));nx.addEventListener('click',()=>step(1));tr.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);tr.classList.add('pull');BKQM.drag(tr);drawVids()}

/* ---------- google reviews: a wall of cards in staggered columns, six first, the rest one tap away ---------- */
let drawRevs;{let L=[],wasL='';const wall=$('rWall'),btn=$('rBtn'),G=BKQC.PLACE;let open=false;
  const card=(r,i)=>`<article class="rcard" data-item="${esc(r.id)}"><header><i class="t${i%4}" aria-hidden="true">${esc(r.n.charAt(0).toUpperCase())}</i><div><h3>${esc(r.n)}</h3><p>Google review</p></div></header><div class="rrow"><span class="stars" role="img" aria-label="${r.s} out of 5 stars" style="--s:${r.s}"></span><b aria-hidden="true">${r.s.toFixed(1)}</b>${r.tag?`<em>${esc(r.tag)}</em>`:''}</div><p class="rt">${esc(r.t)}${r.cut?` … <a href="${G}" target="_blank" rel="noopener">More<span class="sr"> of ${esc(r.n)}’s review on Google</span></a>`:''}</p></article>`;
  /* every card is always laid out the same way. Closed only shows the top half of the first row, fading out */
  const cols=()=>matchMedia('(max-width:760px)').matches?1:matchMedia('(max-width:1000px)').matches?2:3;let was=0;
  /* on a phone they sit side by side. They move on by themselves, stop while someone is touching or reading them, and have a pause button */
  const ctl=$('rCtl'),pl=$('rPlay');let at=0,run=!RM,seen=false,hold=0,timer=0;
  const kids=()=>[...wall.children],go=i=>{const k=kids();if(!k.length)return;at=(i+k.length)%k.length;wall.scrollTo({left:k[at].offsetLeft-(wall.clientWidth-k[at].offsetWidth)/2,behavior:RM?'auto':'smooth'})};
  const say=()=>{$('rNo').textContent=`${at+1} of ${L.length}`;pl.classList.toggle('off',!run);pl.setAttribute('aria-label',`${run?'Pause':'Play'} the reviews. Showing ${at+1} of ${L.length}`)};
  const wait=t=>{hold=Date.now()+t},tick=()=>{if(was===1&&document.documentElement.dataset.on!=='rev'&&run&&seen&&!document.hidden&&Date.now()>hold&&!wall.querySelector('.full'))go(at+1)};
  wall.addEventListener('scroll',()=>{if(was!==1)return;const m=wall.scrollLeft+wall.clientWidth/2,k=kids(),i=k.reduce((b,x,n)=>Math.abs(x.offsetLeft+x.offsetWidth/2-m)<Math.abs(k[b].offsetLeft+k[b].offsetWidth/2-m)?n:b,0);if(i!==at){at=i;say()}},{passive:true});
  ['pointerdown','touchstart','touchmove','wheel','focusin'].forEach(e=>wall.addEventListener(e,()=>wait(9000),{passive:true}));
  $('rPrev').addEventListener('click',()=>{wait(9000);go(at-1)});$('rNext').addEventListener('click',()=>{wait(9000);go(at+1)});pl.addEventListener('click',()=>{run=!run;hold=0;say();if(run)go(at+1)});
  wall.addEventListener('click',e=>{const b=e.target.closest('.rall');if(!b)return;const c=b.closest('.rcard'),h0=c.offsetHeight,f=c.classList.toggle('full');BKQM.run(c,[{height:h0+'px',overflow:'hidden'},{height:c.offsetHeight+'px',overflow:'hidden'}],'soft');b.setAttribute('aria-expanded',f);b.firstChild.textContent=f?'Show less':'Read it all'});
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{seen=e[0].isIntersecting},{threshold:.5}).observe(wall);
  const strip=()=>{was=1;at=0;wall.className='rwall strip';wall.inert=false;wall.tabIndex=0;wall.setAttribute('role','group');wall.setAttribute('aria-label','Google reviews');wall.innerHTML=L.map(card).join('');wall.hidden=ctl.hidden=!L.length;btn.hidden=true;
    /* a long one is cut to the same height as the others, with a button to read the rest */
    more();
    say();clearInterval(timer);timer=setInterval(tick,4800)};
  const more=()=>kids().forEach((c,i)=>{const p=c.querySelector('.rt');if(!c.querySelector('.rall')&&p.scrollHeight>p.clientHeight+4)p.insertAdjacentHTML('afterend',`<button type="button" class="rall" aria-expanded="false">Read it all<span class="sr">, ${esc(L[i].n)}’s review</span></button>`)});
  /* measured again once the lettering has arrived, since it changes how many lines there are */
  document.fonts&&document.fonts.ready.then(()=>{if(was===1)more()});
  const draw=()=>{if(cols()===1)return strip();if(wall.classList.contains('strip')){wall.className='rwall'+(open?'':' shut');wall.inert=!open;['tabindex','role','aria-label'].forEach(a=>wall.removeAttribute(a));clearInterval(timer)}ctl.hidden=true;const c=was=cols(),C=Array.from({length:c},()=>({h:0,s:''}));
    L.forEach((r,i)=>{const k=C.reduce((a,b)=>b.h<a.h?b:a);k.s+=card(r,i);k.h+=5+r.t.split('\n').reduce((n,p)=>n+Math.max(1,Math.ceil(p.length/40)),0)});
    wall.innerHTML=C.map(k=>`<div>${k.s}</div>`).join('');wall.hidden=btn.hidden=!L.length};
  const label=()=>{const w=open?'Show fewer reviews':'Show all reviews';btn.setAttribute('aria-expanded',open);if(btn.querySelector('.bl'))btn.querySelectorAll('.bl span').forEach(x=>x.textContent=w);else btn.textContent=w};
  btn.addEventListener('click',()=>{const from=wall.offsetHeight;open=!open;label();wall.classList.toggle('shut',!open);wall.inert=!open;
    if(open){if(!RM)wall.animate([{height:from+'px'},{height:wall.scrollHeight+'px'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'})}
    else $('reviews').scrollIntoView({behavior:'auto'})});
  wall.classList.add('shut');wall.inert=true;label();addEventListener('resize',()=>{if(cols()!==was)draw()});
  drawRevs=()=>{const n=C('rev.list').filter(r=>!r.off&&r.t),k=JSON.stringify(n);if(k===wasL)return;wasL=k;L=n;draw()};drawRevs()}


/* ---------- menu ---------- */
/* on the website the whole preorder menu is one section, one row for each heading on Jackie's list */
const PO='Pre-order',grp=m=>BKQ.PRE.includes(m.c)?PO:m.c,GRPS=[PO,...SECS.filter(c=>!BKQ.PRE.includes(c))];
let was1=false;const CATS=['All',...GRPS.filter(c=>c!=='Catering add-ons')];let cat='All',q='';
const mStatus=m=>{const wd=BKQ.day(S.date).getDay(),open=isToday();if(S.sold[m.id])return{t:open?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(m.names)return{t:m.ok?BKQ.money(m.price)+(m.each?' each':''):'From '+BKQ.money(m.from),k:'pr'};
  if(m.when&&!BKQ.inSeason(m,S.date))return{t:BKQ.whenT(m.when),k:''};
  if(m.low)return{t:'From '+BKQ.money(m.low),k:''};if(m.id==='holiday')return{t:'2 weeks ahead',k:''};if(BKQ.PRE.includes(m.c))return{t:m.on?BKQ.day(m.on).toLocaleDateString('en-US',{month:'short',day:'numeric'})+' only':'Pre-order',k:''};
  if(m.c==='Now and then')return S.doughnut&&open?{t:'Today',k:'ok'}:{t:'Watch socials',k:''};
  const only=m.c==='Fridays'?5:m.c==='Saturdays'?6:0;if(only&&!(open&&wd===only))return{t:m.c,k:''};
  return open?{t:'Today',k:'ok'}:{t:daysOpen().replace(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w*day/g,'$1'),k:''}};
$('cats').innerHTML=CATS.map(c=>`<button type="button" role="tab" aria-selected="${c===cat}" data-cat="${c}">${c}</button>`).join('');
const WIDE=matchMedia('(min-width:761px)');WIDE.addEventListener('change',()=>drawMenu());
const fold=l=>{const out=[],seen={};l.forEach(m=>{if(!BKQ.PRE.includes(m.c))return out.push(m);const k=m.on||m.c;if(seen[k])return seen[k].all.push(m);out.push(seen[k]={all:[m],on:m.on})});
  return out.map(x=>{if(!x.all)return x;const a=x.all,m=a[0],one=a.length===1,P=[...new Set(a.map(y=>y.price))],same=P.length===1,nm=y=>y.sn||y.n,L=a.map((y,i)=>{const t=i?BKQ.low(nm(y)):nm(y);return same?t:t+' '+BKQ.money(y.price)}),d=[...new Set(a.map(y=>y.d))];
    return{id:one?m.id:'pre-'+BKQ.PRE.indexOf(m.c),n:one?m.n:x.on?BKQ.occasion(x.on):m.c,c:m.c,on:x.on,pre:1,go:'/order',names:L,ok:same&&a.every(y=>y.ok),price:P[0],from:Math.min(...P),each:!one&&same,notice:Math.min(...a.map(y=>y.notice)),d:one?m.d:L.slice(0,-1).join(', ')+(same?' and ':', ')+L[L.length-1]+'.'+(d.length===1?' '+d[0]:'')}})};
/* on a phone: one part of the menu at a time, each with a small picture */
const pic=m=>{const x=m.names?MENU.find(y=>y.c===m.c&&(y.on||'')===(m.on||'')&&BKQ.src(y)):m;return x?BKQ.src(x):''};
const drawMenu=()=>{const one=!WIDE.matches;if(one&&cat==='All'&&!q||!one&&was1){cat=one?PO:'All';if(one&&!MENU.some(m=>BKQ.PRE.includes(m.c)))cat='Every day';$$('[data-cat]').forEach(x=>x.setAttribute('aria-selected',x.dataset.cat===cat));setTimeout(()=>moveInd())}was1=one;$('mlist').classList.toggle('one',one);$('mGo').hidden=!one||cat!==PO;const o=openState();$('mtoday').textContent=o.line;$('mtoday').classList.toggle('open',o.open);
  let list=[...MENU.filter(m=>!BKQ.CAT(m)),...caterRow()].filter(m=>(cat==='All'||grp(m)===cat)&&(!q||(m.n+' '+m.d+' '+m.fl+' '+m.c+' '+(m.k||'')).toLowerCase().includes(q)));if(!q)list=fold(list);const groups=GRPS.filter(g=>list.some(m=>grp(m)===g));
  const row=m=>{const s=mStatus(m);
    if(one){const u=!m.pic&&pic(m),st=m.ok&&m.price?BKQ.money(m.price):/^(out|ok)$/.test(s.k)||m.low?s.t:'';return`<div class="row${s.k==='out'?' sold':''}" data-m="${esc(m.id)}"${m.pre||m.id==='catering'?'':` data-item="${esc(m.id)}"`}${m.id==='catering'?' data-e="catering"':''}>${m.pic?`<img class="mpic" data-pic="${esc(m.pic)}" alt="" width="68" height="68">`:u?`<img class="mpic" src="${u}" alt="" width="68" height="68" loading="lazy">`:`<i class="mpic" aria-hidden="true">${esc(m.n.charAt(0))}</i>`}<h4>${m.href?`<a href="${m.href}">${esc(m.n)}</a>`:esc(m.n)}</h4>${st?`<span class="mst ${s.k}">${st}</span>`:''}<p>${esc(m.d)}${m.fl?` <b class="mfl">Right now: ${esc(m.fl)}.</b>`:''}</p></div>`}
    return`<div class="row${s.k==='out'?' sold':''}${m.pic?' pic':''}" data-m="${esc(m.id)}"${m.pre||m.id==='catering'?'':` data-item="${esc(m.id)}"`}${m.id==='catering'?' data-e="catering"':''}>${m.pic?`<img class="mpic" data-pic="${esc(m.pic)}" alt="" width="76" height="76">`:''}<h4>${m.href?`<a href="${m.href}">${esc(m.n)}</a>`:esc(m.n)}${m.ok&&m.price&&!m.names?` <span class="mprice">${BKQ.money(m.price)}${m.each?' each':''}</span>`:''}</h4><span class="lead" aria-hidden="true"></span><span class="mst ${s.k}">${s.t}</span><p>${esc(m.d)}${m.fl?` <b class="mfl">Right now: ${esc(m.fl)}.</b>`:''}${m.pre?` <a class="mpre" href="${m.go||'/order?for='+m.id}" >Pre-order<span class="sr"> ${esc(m.go?m.n:BKQ.low(BKQ.name(m,2)))}</span>${m.notice&&!m.on?`<span>, ${m.notice} day${m.notice>1?'s':''} ahead</span>`:''}</a>`:''}</p></div>`};
  const head=g=>`<h3 class="mgrp">${g}</h3>`,its=g=>list.filter(m=>grp(m)===g);
  /* two columns on a computer or tablet: whole sections go to whichever side is shorter, and a section on its own is split down the middle */
  let cols=[];
  if(one)cols=[groups.map(g=>(groups.length>1?head(g):'')+its(g).map(row).join('')).join('')];
  else if(groups.length===1){const l=its(groups[0]),h=Math.ceil(l.length/2);cols=[l.slice(0,h),l.slice(h)].map(x=>x.map(row).join(''))}
  else{const n=[0,0];cols=['',''];groups.forEach(g=>{const l=its(g),c=n[1]<n[0]?1:0;cols[c]+=head(g)+l.map(row).join('');n[c]+=l.length+.6})}
  const had=$('mlist');had.innerHTML=list.length?(WIDE.matches&&groups.length===1?head(groups[0]):'')+cols.map(c=>`<div class="mcol">${c}</div>`).join(''):`<p class="empty">Nothing by that name. Try "bun" or "cake".</p>`;$$('.mpic[data-pic]',had).forEach(i=>BKQC.set(i,'src',i.dataset.pic))};
/* a sliding ink pill marks the chosen section */
const cats=$('cats'),ind=document.createElement('i');ind.className='ind still';ind.setAttribute('aria-hidden','true');cats.prepend(ind);cats.classList.add('has-ind');
const moveInd=(scroll)=>{const b=cats.querySelector('[aria-selected=true]');if(!b)return;ind.style.width=b.offsetWidth+'px';ind.style.height=b.offsetHeight+'px';ind.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`;
  if(scroll&&cats.scrollWidth>cats.clientWidth){const gut=parseFloat(getComputedStyle(cats).paddingLeft)||0;cats.scrollTo({left:Math.max(0,b.offsetLeft-gut-(cats.clientWidth-b.offsetWidth)/2+gut),behavior:RM?'auto':'smooth'})}};
moveInd();requestAnimationFrame(()=>requestAnimationFrame(()=>ind.classList.remove('still')));
addEventListener('resize',()=>{ind.classList.add('still');moveInd();requestAnimationFrame(()=>ind.classList.remove('still'))});
document.fonts&&document.fonts.ready.then(()=>{ind.classList.add('still');moveInd();requestAnimationFrame(()=>ind.classList.remove('still'))});
const swapList=()=>{if(RM)return;const l=$('mlist');l.classList.remove('swap');$$('.row,.mgrp',l).forEach((r,i)=>r.style.setProperty('--i',Math.min(i,12)));void l.offsetWidth;l.classList.add('swap')};
cats.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b||b.dataset.cat===cat)return;const dir=CATS.indexOf(b.dataset.cat)>CATS.indexOf(cat)?1:-1,l=$('mlist'),h0=l.offsetHeight;cat=b.dataset.cat;$$('[data-cat]').forEach(x=>x.setAttribute('aria-selected',x===b));drawMenu();moveInd(true);l.style.setProperty('--dx',dir*34+'px');l.style.setProperty('--dy','0px');swapList();if(Math.abs(h0-l.offsetHeight)>2)BKQM.run(l,[{height:h0+'px',overflow:'clip'},{height:l.offsetHeight+'px',overflow:'clip'}],'soft')});
$('cats').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const bs=$$('[data-cat]'),i=bs.findIndex(b=>b.dataset.cat===cat),n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];n.focus();n.click()});
$('msearch').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();drawMenu()});
/* hover peek: the treat follows the pointer, eased */
const peek=$('peek');let px=0,py=0,tx=0,ty=0,pk='',pRun=false;
const pLoop=()=>{px+=(tx-px)*.18;py+=(ty-py)*.18;peek.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${((tx-px)*.04).toFixed(2)}deg)`;if(peek.classList.contains('on')||Math.abs(tx-px)>.5)requestAnimationFrame(pLoop);else pRun=false};
$('mlist').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=e.target.closest('.row'),m=r&&MENU.find(x=>x.id===r.dataset.m);
  if(!m||!(m.art||BKQ.src(m))||m.pic){peek.classList.remove('on');return}
  if(pk!==m.art){peek.innerHTML=`<img src="${BKQ.src(m)}" alt="">`;pk=m.art}tx=e.clientX+28;ty=e.clientY-110;if(!peek.classList.contains('on')){px=tx;py=ty}peek.classList.add('on');if(!pRun&&!RM){pRun=true;requestAnimationFrame(pLoop)}else if(RM){peek.style.transform=`translate3d(${tx}px,${ty}px,0)`}});
$('mlist').addEventListener('pointerleave',()=>peek.classList.remove('on'));

/* ---------- celebration cakes ---------- */
const paintMinis=()=>{const c=MENU.filter(m=>m.c===BKQ.CAKES&&m.pre),l=c.map((m,i)=>i?BKQ.low(m.n):m.n),P=[...new Set(c.map(m=>m.price))];$('miniP').textContent=P.length===1?BKQ.money(P[0])+' each':'From '+BKQ.money(Math.min(...P));$('leadN').textContent=BKQ.lead()===1?'1 day':BKQ.lead()+' days';$('leadX').textContent=BKQ.quick();$('mini').hidden=!l.length||!!C('hide').mini;$$('[href="#mini"]').forEach(a=>a.hidden=$('mini').hidden);
  $('miniNames').textContent=l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l.join('')};

/* ---------- catering: the bakery's printed catering menu, prices circled ---------- */
const RING='<svg viewBox="0 0 120 64" preserveAspectRatio="none" aria-hidden="true"><path d="M74 5C38 1 7 12 5 32 3 51 30 61 63 60 96 59 117 47 116 30 115 13 84 3 48 7"/></svg>';
/* "48 cookies. The rest" shows how many first */
const parts=d=>{const m=/^(\d[^.]*)\.\s*(.*)$/.exec(d);return m?[m[1],m[2]]:['',d]};
const paintCater=()=>{const p=MENU.filter(m=>m.c==='Catering'),a=MENU.filter(m=>m.c==='Catering add-ons');
  $('cPlat').classList.toggle('pics',p.some(m=>m.pic));$('cPlat').innerHTML=p.map(m=>{const[n,d]=parts(m.d);return`<li data-item="${esc(m.id)}"${m.pic?' class="pic"':''}>${m.pic?`<img class="cpic" data-pic="${esc(m.pic)}" alt="" width="150" height="150">`:''}<h3>${esc(m.n)}</h3><p>${n?`<b>${esc(n)}</b>`:''}${d?`<span>${esc(d)}</span>`:''}</p><span class="ring">${RING}${BKQ.money(m.price)}</span></li>`}).join('');
  $$('.cpic').forEach(i=>BKQC.set(i,'src',i.dataset.pic));$('cAdd').innerHTML=a.map(m=>`<li data-item="${esc(m.id)}">${m.pic?`<img class="cpic" data-pic="${esc(m.pic)}" alt="" width="52" height="52">`:''}<span>${esc(m.n)}<small>${esc(m.d.replace(/\.$/,''))}</small></span><b>${BKQ.money(m.price)}</b></li>`).join('');$('cAddW').hidden=!a.length;$$('#cAdd .cpic').forEach(i=>BKQC.set(i,'src',i.dataset.pic))};
/* on the full menu, catering is one row that points down to its own section */
const caterRow=()=>{const p=MENU.filter(m=>m.c==='Catering');return p.length&&!C('hide').catering?[{id:'catering',n:'Catering platters',c:'Catering',d:'For meetings, showers and birthdays, with coffee and tableware to add.',href:'#catering',low:Math.min(...p.map(m=>m.price)),k:MENU.filter(BKQ.CAT).map(m=>m.n).join(' ')}]:[]};

/* ---------- FAQ: the names of her pages and any email address become links ---------- */
/* on a phone the first five questions show, the rest are one tap away */
$('fqB').addEventListener('click',()=>{$('faqs').classList.remove('some');$$('#faqs details:nth-child(n+6)').forEach((d,i)=>BKQM.run(d,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],'glide',{delay:i*35,fill:'backwards'}));$('fqB').hidden=true;document.querySelector('#faqs details:nth-child(6) summary')?.focus({preventScroll:true})})
let fq='';const paintFaq=()=>{const L=C('faq.list').filter(x=>!x.off&&x.q&&x.a),N={Instagram:'ig',Facebook:'fb',TikTok:'tt'},ln=t=>esc(t).replace(/\b(Instagram|Facebook|TikTok)\b/g,n=>C(N[n])?`<a href="${esc(C(N[n]))}" target="_blank" rel="noopener">${n}</a>`:n).replace(/[\w.+-]+@[\w-]+\.\w+(?:\.\w+)*/g,m=>`<a href="mailto:${m}">${m}</a>`).replace(/\n+/g,'<br>');
  $('faq').hidden=!L.length||!!C('hide').faq;$$('[href="#faq"]').forEach(a=>a.hidden=$('faq').hidden);const h=L.map(x=>`<details data-item="${esc(x.id)}"><summary><span>${esc(x.q)}</span></summary><p>${ln(x.a)}</p></details>`).join('');if(h===fq)return;const o=new Set($$('#faqs details[open]').map(d=>d.dataset.item));if(!fq&&L[0]&&!matchMedia('(max-width:860px)').matches)o.add(L[0].id);fq=h;$('faqs').innerHTML=h;if(L.length<7){$('faqs').classList.remove('some');$('fqB').hidden=true}$$('#faqs details').forEach(d=>d.open=o.has(d.dataset.item))};

/* ---------- visit: hours with today ---------- */
const paintHours=()=>{const{d,iso:td}=now(),tt=h=>BKQC.t(h[0])+' to '+BKQC.t(h[1]),soon=Object.entries(C('dates')).filter(([k])=>k>=td&&BKQ.gap(td,k)<=21).sort();$('hours').innerHTML=[3,4,5,6,0,1,2].map(i=>{const t=HRS(i);return`<tr class="${i===d?'tday':''}${t?'':' off'}"><th scope="row">${DN[i]}</th><td>${t?tt(t):'Closed'}</td></tr>`}).join('')+soon.map(([k,h])=>`<tr class="sp"><th scope="row">${fmt(k)}</th><td>${tt(h)}</td></tr>`).join('')};

/* ---------- scroll: header, active section, the hero cake turns a little ---------- */
const secs=['bakes','preorder','menu','mini','catering','faq','visit'].map(id=>$(id));
let ticking=false;
const onScroll=()=>{ticking=false;const y=scrollY;bar.classList.toggle('solid',y>24);
  let on='';secs.forEach(s=>{if(!s.hidden&&s.getBoundingClientRect().top<innerHeight*.45)on=s.id});$$('[data-sec]').forEach(a=>a.classList.toggle('on',a.dataset.sec===on));
  if(!RM)scrollAng=Math.min(y,innerHeight*1.2)*.09};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* ---------- live data from Jackie's dashboard ---------- */
/* her words, pictures and hidden parts. Pictures she adds at the top are round, with the corners cut away */
const paintSite=()=>{BKQC.apply();const h=C('hide'),P=C('hero.pics');[['vids','videos'],['rev','reviews'],['bakes','bakes'],['pre','preorder'],['menu','menu'],['catering','catering']].forEach(([k,id])=>{$(id).hidden=!!h[k];$$(`.nav [href="#${id}"],.sheet [href="#${id}"],.hero .tlink[href="#${id}"]`).forEach(a=>a.hidden=!!h[k])});
  document.querySelector('.skip').href=h.bakes?(h.menu?'#visit':'#menu'):'#bakes';const hr=$('heroRate');hr.href=h.rev?BKQC.PLACE:'#reviews';hr.hidden=!!h.rate;$$('.stars').forEach(s=>{if(!s.closest('.rcard'))s.style.setProperty('--s',C('rev.rate'))});
  $$('.tt-cake').forEach(i=>{const r=P[i.dataset.k];BKQC.set(i,'src',r||`assets/img/hero-${i.dataset.k}.webp`)});$$('[data-cake] img').forEach(i=>{const k=i.parentElement.dataset.cake;BKQC.set(i,'src',P[k]||`assets/img/mini-${k}.webp`)});
  const ci=$('cakeImg'),cp=C('cake.pic');$('mini').classList.toggle('own',!!cp);if(cp){ci.removeAttribute('srcset');ci.removeAttribute('sizes');ci.alt='Celebration cakes from the bakery';BKQC.set(ci,'src',cp)}else if(!ci.hasAttribute('srcset')){ci.srcset='assets/img/cakes-four-1200.webp 1200w, assets/img/cakes-four.webp 2048w';ci.sizes='(max-width: 860px) 156vw, 100vw';BKQC.set(ci,'src','assets/img/cakes-four.webp')}
  drawVids();drawRevs();onScroll()};
const refresh=()=>{S=BKQ.today();MENU=BKQ.items().filter(BKQ.shown);paintStatus();paintCase();drawMenu();paintMinis();paintCater();paintFaq();$('dm').hidden=!C('ig')&&!C('fb')&&!C('tt');paintHours();paintSite()};
BKQ.watch(()=>{refresh();$$('.row').forEach(r=>r.classList.add('flash'))});
addEventListener('message',e=>{if(e.origin!==location.origin||!e.data)return;if(e.data.bkq==='refresh')refresh();else if(EDIT&&e.data.bkq==='draft'){BKQC.use(e.data.d);window.BKQ_POP=e.data.pop||'';refresh();dispatchEvent(new Event('bkq-drawn'))}});
refresh();setInterval(paintStatus,60000);
if(EDIT){const s=document.createElement('script');s.src='assets/edit.js';document.body.append(s)}
})();
