/* ButterKreme Queen website behaviour. The menu, rules and today's switches come from assets/shop.js. */
(()=>{
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const{SECS,DN,HRS,esc,t12,fmt,iso}=BKQ;
const toast=t=>{const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3200)};
let S=BKQ.today(),MENU=BKQ.items().filter(BKQ.shown);

/* ---------- time in Irmo ---------- */
const now=BKQ.now;
/* the next day the doors open after today, as "Wednesday", or with the date if it is more than a week off */
const back=()=>{const n=now(),d=BKQ.doors(n.iso,true),x=BKQ.gap(n.iso,d);return{day:x>6?fmt(d):DN[BKQ.day(d).getDay()],at:t12(HRS(BKQ.day(d).getDay())[0])}};
const isToday=()=>S.date===now().iso&&!S.closed;
const openState=()=>{const{d,h,iso:i}=now(),t=BKQ.isOpen(i)?HRS(d):null;
  if(S.closed&&S.date===i){const b=back();return{open:false,short:'Closed today',line:`Closed today. Back ${b.day} at ${b.at}.`}}
  if(t&&h>=t[0]&&h<t[1])return{open:true,short:`Open until ${t12(t[1])}`,line:`Open now, until ${t12(t[1])}.`};
  if(t&&h<t[0])return{open:false,short:`Opens at ${t12(t[0])}`,line:`Opens today at ${t12(t[0])}.`};
  const b=back();return{open:false,short:`Opens ${b.day} ${b.at}`,line:`Closed now. Back ${b.day} at ${b.at}.`}};
const special=()=>{const{d}=now();if(S.special)return S.special;if(!isToday())return'';if(S.doughnut)return'Doughnut day. Get here early.';if(d===5)return'Focaccia Friday. Toppings change every week.';if(d===6)return'Saturday: sticky buns and bacon jalapeño cheddar biscuits.';return''};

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

/* ---------- hero: a celebration cake on the turntable ---------- */
const CAKES={redvelvet:'cake-redvelvet',carrot:'cake-carrot',chocolate:'cake-chocolate',vanilla:'cake-vanilla'};
const tt=$('tt'),spin=$('ttSpin');
let ang=0,vel=0,scrollAng=0,scale=1,drag=null,lastT=0,intro=null,shown='';
const render=()=>{const a=ang+scrollAng,s=`rotate(${a.toFixed(2)}deg) scale(${scale.toFixed(4)})`;if(s!==shown){spin.style.transform=s;shown=s}};
const tick=t=>{const dt=Math.min(3,(t-(lastT||t))/16.67)||1;lastT=t;
  if(intro){const p=Math.min(1,(t-intro.t0)/intro.dur),e=1-Math.pow(1-p,4);ang=intro.a0*(1-e);scale=.9+.1*e;if(p>=1)intro=null}
  else if(!drag&&Math.abs(vel)>.01){ang+=vel*dt;vel*=Math.pow(.955,dt)}else if(!drag)vel=0;
  render();if(!RM)lean();requestAnimationFrame(tick)};
const center=()=>{const r=tt.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const angAt=(x,y,c)=>Math.atan2(y-c[1],x-c[0])*180/Math.PI;
/* the cake tilts toward the pointer, and the name's shadow follows like a light */
const tilt=$('ttTilt'),wm=document.querySelector('.wordmark'),heroEl=$('hero');let pt={x:0,y:0},cur={x:0,y:0};
if(!RM&&matchMedia('(hover:hover)').matches){
  heroEl.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=heroEl.getBoundingClientRect();pt.x=(e.clientX-r.left)/r.width-.5;pt.y=(e.clientY-r.top)/r.height-.5});
  heroEl.addEventListener('pointerleave',()=>{pt.x=0;pt.y=0})}
const lean=()=>{cur.x+=(pt.x-cur.x)*.07;cur.y+=(pt.y-cur.y)*.07;
  tilt.style.setProperty('--ty',(cur.x*9).toFixed(2)+'deg');tilt.style.setProperty('--tx',(-cur.y*9).toFixed(2)+'deg');
  tt.style.setProperty('--lx',(-cur.x*26).toFixed(1)+'px');tt.style.setProperty('--ly',(-cur.y*20).toFixed(1)+'px');
  tt.style.setProperty('--hx',(28+cur.x*30).toFixed(1)+'%');tt.style.setProperty('--hy',(22+cur.y*30).toFixed(1)+'%');
  if(wm&&document.body.classList.contains('ready')){wm.style.setProperty('--shx',(.055-cur.x*.04).toFixed(4)+'em');wm.style.setProperty('--shy',(.055-cur.y*.04).toFixed(4)+'em')}};
tt.addEventListener('pointerdown',e=>{if(e.button)return;intro=null;const c=center();drag={c,a:angAt(e.clientX,e.clientY,c),id:e.pointerId,t:performance.now()};vel=0;tt.classList.add('grab');try{tt.setPointerCapture(e.pointerId)}catch(_){}});
tt.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const a=angAt(e.clientX,e.clientY,drag.c);let d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;
  const t=performance.now(),dtm=Math.max(1,t-drag.t)/16.67;ang+=d;vel=vel*.4+(d/dtm)*.6;drag.a=a;drag.t=t});
const endDrag=()=>{if(!drag)return;if(performance.now()-drag.t>90)vel=0;vel=Math.max(-24,Math.min(24,vel));drag=null;tt.classList.remove('grab')};
['pointerup','pointercancel','lostpointercapture'].forEach(k=>tt.addEventListener(k,endDrag));
tt.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();vel+=e.key==='ArrowRight'?3.2:-3.2}});
const pickCake=k=>{const m=BKQ.item(CAKES[k])||BKQ.DEF.find(x=>x.id===CAKES[k]);$$('.tt-cake').forEach(i=>i.classList.toggle('on',i.dataset.k===k));$$('[data-cake]').forEach(b=>{const on=b.dataset.cake===k;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  const cap=$('ttCap');cap.innerHTML=`<b>${esc(m.n)}</b><span>6-inch cake</span>`;if(!RM){cap.classList.remove('swap');void cap.offsetWidth;cap.classList.add('swap');vel+=7}tt.setAttribute('aria-label',BKQ.name(m,1)+'. Drag, or use the arrow keys, to turn it.')};
$$('[data-cake]').forEach((b,i)=>{b.tabIndex=i?-1:0;b.addEventListener('click',()=>pickCake(b.dataset.cake))});
document.querySelector('.tt-pick').addEventListener('keydown',e=>{if(!/Arrow(Right|Left|Up|Down)/.test(e.key))return;e.preventDefault();const bs=$$('[data-cake]'),i=bs.findIndex(b=>b.getAttribute('aria-checked')==='true'),n=bs[(i+(/Right|Down/.test(e.key)?1:-1)+bs.length)%bs.length];n.focus();pickCake(n.dataset.cake)});
/* first load: the name rises, the cake turns into place */
const go=()=>{document.body.classList.add('ready');if(!RM)intro={t0:performance.now()+120,dur:1700,a0:-150};requestAnimationFrame(tick)};
if(RM){document.body.classList.add('ready');document.documentElement.classList.remove('js');render()}
else (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]):Promise.resolve()).then(()=>requestAnimationFrame(go));

/* ---------- what we bake: four poster panels ---------- */
const PRODUCTS=[
 {id:'slices',name:'Cake slices',src:'assets/img/slice.webp',w:690,h:820,alt:'Slice of red velvet layer cake with cream cheese frosting',
  desc:"Jackie sells her layer cakes by the slice, and the flavor changes, so check Instagram for today’s. Want a whole one? Pre-order a 6-inch cake.",inside:'Four layers, cream cheese frosting, red velvet crumbs',t:{w:'33%',x:'9%',y:'9%',r:'-4deg'}},
 {id:'cinnamon',name:'Cinnamon buns',src:'assets/img/cinnamon.webp',w:820,h:749,alt:'Cinnamon bun covered in thick white icing',
  desc:'Soft dough rolled up with cinnamon sugar and butter, then iced while warm. Some days they are gone by noon.',inside:'Thick icing, cinnamon sugar swirl, big enough to share',t:{w:'92%',x:'-18%',y:'-14%',r:'9deg'}},
 {id:'chewies',name:'Chewies and brownies',src:'assets/img/chewies.webp',w:731,h:820,alt:'Stack of a red velvet chewie, a Charleston chewie, a brownie and a chocolate chunk cookie',
  desc:'Charleston chewies, red velvet chewies, fudgy brownies and cookies, baked in small batches. Mix a box for the office.',inside:'Charleston, red velvet, brownie, chocolate chunk',t:{w:'58%',x:'-12%',y:'-12%',r:'-8deg'}},
 {id:'biscuits',name:'Saturday biscuits',src:'assets/img/biscuit.webp',w:820,h:682,alt:'Square bacon jalapeño cheddar biscuits, one pulled open',sat:true,
  desc:'Square, craggy biscuits with bacon, jalapeño and sharp cheddar baked right in. Saturdays only, next to the sticky buns.',inside:'Bacon, jalapeño, sharp cheddar, flaky layers',t:{w:'60%',x:'-5%',y:'-12%',r:'5deg'}}];
const pStatus=p=>{const wd=BKQ.day(S.date).getDay();if(S.sold[p.id])return{t:isToday()?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(p.sat)return isToday()&&wd===6?{t:'Available today',k:'in'}:{t:'Saturdays only',k:''};
  return isToday()?{t:'Available today',k:'in'}:{t:'Wednesday to Saturday',k:''}};
$('caseGrid').innerHTML=PRODUCTS.map(p=>`<article class="tile t-${p.id}" aria-labelledby="tn-${p.id}" style="--w:${p.t.w};--x:${p.t.x};--y:${p.t.y};--r:${p.t.r}">
  <p class="tst" data-st="${p.id}"><i aria-hidden="true"></i><span></span></p>
  <h3 id="tn-${p.id}">${p.name}</h3>
  <p class="tdesc">${p.desc}</p>
  <p class="tin">${p.inside}</p>
  <img src="${p.src}" width="${p.w}" height="${p.h}" alt="${p.alt}" loading="lazy" draggable="false">
</article>`).join('');
/* the treats settle into their panels the first time each one scrolls into view */
if(!RM&&'IntersectionObserver' in window){$('caseGrid').classList.add('reveal');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{threshold:.28});
  $$('.tile').forEach(t=>io.observe(t))}
/* the treat leans toward the pointer */
if(!RM)$$('.tile').forEach(t=>{const im=t.querySelector('img');
  t.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=t.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;im.style.setProperty('--mx',(dx*22).toFixed(1)+'px');im.style.setProperty('--my',(dy*18).toFixed(1)+'px');im.style.setProperty('--mr',(dx*4).toFixed(2)+'deg')});
  t.addEventListener('pointerleave',()=>{im.style.setProperty('--mx','0px');im.style.setProperty('--my','0px');im.style.setProperty('--mr','0deg')})});
const paintCase=()=>PRODUCTS.forEach(p=>{const el=document.querySelector(`[data-st="${p.id}"]`),s=pStatus(p);el.className='tst '+s.k;el.querySelector('span').textContent=s.t});

/* ---------- videos: silent, play while on screen, tap one to pause it ---------- */
{const tr=$('vTrack'),V=$$('video',tr),pv=$('vPrev'),nx=$('vNext'),held=new Set();
  const play=v=>{const p=v.play();if(p)p.catch(()=>{})},mark=v=>v.parentElement.classList.toggle('paused',v.paused);
  V.forEach(v=>{v.muted=true;mark(v);v.addEventListener('play',()=>mark(v));v.addEventListener('pause',()=>mark(v));
    v.parentElement.addEventListener('click',()=>{if(v.paused){held.delete(v);v.dataset.on=1;play(v)}else{held.add(v);v.pause()}})});
  if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(!e.isIntersecting)v.pause();else if(!held.has(v)&&(!RM||v.dataset.on))play(v)}),{threshold:.45});V.forEach(v=>io.observe(v))}
  const ends=()=>{pv.disabled=tr.scrollLeft<8;nx.disabled=tr.scrollLeft>tr.scrollWidth-tr.clientWidth-8};
  const step=d=>{const w=tr.children[1].offsetLeft-tr.children[0].offsetLeft;tr.scrollBy({left:d*w*Math.max(1,Math.floor(tr.clientWidth/w)-1),behavior:RM?'auto':'smooth'})};
  pv.addEventListener('click',()=>step(-1));nx.addEventListener('click',()=>step(1));tr.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends()}

/* ---------- google reviews: a wall of cards in staggered columns, six first, the rest one tap away ---------- */
{const L=window.BKQ_REVIEWS||[],wall=$('rWall'),btn=$('rBtn'),G=document.querySelector('.rev-head .btn').href;let open=false;
  const card=(r,i)=>`<article class="rcard"><header><i class="t${i%4}" aria-hidden="true">${esc(r.n.charAt(0).toUpperCase())}</i><div><h3>${esc(r.n)}</h3><p>Google review</p></div></header><div class="rrow"><span class="stars" role="img" aria-label="${r.s} out of 5 stars" style="--s:${r.s}"></span><b aria-hidden="true">${r.s.toFixed(1)}</b>${r.tag?`<em>${esc(r.tag)}</em>`:''}</div><p class="rt">${esc(r.t)}${r.cut?` … <a href="${G}" target="_blank" rel="noopener" aria-label="Read the rest of ${esc(r.n)}’s review on Google">More</a>`:''}</p></article>`;
  /* every card is always laid out the same way. Closed only shows the top half of the first row, fading out */
  const cols=()=>innerWidth>1000?3:innerWidth>640?2:1;let was=0;
  const draw=()=>{const c=was=cols(),C=Array.from({length:c},()=>({h:0,s:''}));
    L.forEach((r,i)=>{const k=C.reduce((a,b)=>b.h<a.h?b:a);k.s+=card(r,i);k.h+=5+r.t.split('\n').reduce((n,p)=>n+Math.max(1,Math.ceil(p.length/40)),0)});
    wall.innerHTML=C.map(k=>`<div>${k.s}</div>`).join('');wall.hidden=btn.hidden=!L.length};
  const label=()=>{const w=open?'Show fewer reviews':'Show all reviews';btn.setAttribute('aria-expanded',open);if(btn.querySelector('.bl'))btn.querySelectorAll('.bl span').forEach(x=>x.textContent=w);else btn.textContent=w};
  btn.addEventListener('click',()=>{const from=wall.offsetHeight;open=!open;label();wall.classList.toggle('shut',!open);wall.inert=!open;
    if(open){if(!RM)wall.animate([{height:from+'px'},{height:wall.scrollHeight+'px'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'})}
    else $('reviews').scrollIntoView({behavior:'auto'})});
  wall.classList.add('shut');wall.inert=true;label();addEventListener('resize',()=>{if(cols()!==was)draw()});draw()}

/* ---------- pre-order now: a still picture of a full box ---------- */
BKQBox($('nowBox')).set({'cake-redvelvet':1,'buns-4':1,'chewies-4':1});

/* ---------- menu ---------- */
/* on the website the whole preorder menu is one section, one row for each heading on Jackie's list */
const PO='Pre-order',grp=m=>BKQ.PRE.includes(m.c)?PO:m.c,GRPS=[PO,...SECS.filter(c=>!BKQ.PRE.includes(c))];
const CATS=['All',...GRPS.filter(c=>c!=='Catering add-ons')];let cat='All',q='';
const mStatus=m=>{const wd=BKQ.day(S.date).getDay(),open=isToday();if(S.sold[m.id])return{t:open?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(m.so)return{t:'Sold out',k:'out'};if(m.names)return{t:'Pre-order',k:''};
  if(m.when&&!BKQ.inSeason(m,S.date))return{t:BKQ.whenT(m.when),k:''};
  if(m.low)return{t:'From '+BKQ.money(m.low),k:''};if(m.id==='holiday')return{t:'2 weeks ahead',k:''};if(BKQ.PRE.includes(m.c))return{t:m.on?BKQ.day(m.on).toLocaleDateString('en-US',{month:'short',day:'numeric'})+' only':'Pre-order',k:''};
  if(m.c==='Now and then')return S.doughnut&&open?{t:'Today',k:'ok'}:{t:'Watch socials',k:''};
  const only=m.c==='Fridays'?5:m.c==='Saturdays'?6:0;if(only&&!(open&&wd===only))return{t:m.c,k:''};
  return open?{t:'Today',k:'ok'}:{t:'Wed to Sat',k:''}};
$('cats').innerHTML=CATS.map(c=>`<button type="button" role="tab" aria-selected="${c===cat}" data-cat="${c}">${c}</button>`).join('');
const WIDE=matchMedia('(min-width:761px)');WIDE.addEventListener('change',()=>drawMenu());
const fold=l=>{const out=[],seen={};l.forEach(m=>{if(!BKQ.PRE.includes(m.c))return out.push(m);const k=m.on||m.c;if(seen[k])return seen[k].all.push(m);out.push(seen[k]={all:[m],on:m.on})});
  return out.map(x=>{if(!x.all)return x;const a=x.all,m=a[0],one=a.length===1,P=[...new Set(a.map(y=>y.price))],same=P.length===1,nm=y=>y.sn||y.n,L=a.map((y,i)=>{const t=(i?BKQ.low(nm(y)):nm(y)),x=y.so&&!a.every(z=>z.so)?' (sold out)':'';return(same?t:t+' '+BKQ.money(y.price))+x}),d=[...new Set(a.map(y=>y.d))];
    return{id:one?m.id:'pre-'+BKQ.PRE.indexOf(m.c),n:one?m.n:x.on?BKQ.occasion(x.on):m.c,c:m.c,on:x.on,pre:1,go:'/order',names:L,so:a.every(y=>y.so),ok:same&&a.every(y=>y.ok),price:P[0],each:!one&&same,notice:Math.min(...a.map(y=>y.notice)),d:one?m.d:L.slice(0,-1).join(', ')+(same?' and ':', ')+L[L.length-1]+'.'+(d.length===1?' '+d[0]:'')}})};
const drawMenu=()=>{const o=openState();$('mtoday').textContent=o.line;$('mtoday').classList.toggle('open',o.open);
  let list=[...MENU.filter(m=>!BKQ.CAT(m)),...caterRow()].filter(m=>(cat==='All'||grp(m)===cat)&&(!q||(m.n+' '+m.d+' '+m.fl+' '+m.c+' '+(m.k||'')).toLowerCase().includes(q)));if(!q)list=fold(list);const groups=GRPS.filter(g=>list.some(m=>grp(m)===g));
  const row=m=>{const s=mStatus(m);
    return`<div class="row${s.k==='out'?' sold':''}" data-m="${m.id}"><h4>${m.href?`<a href="${m.href}">${esc(m.n)}</a>`:esc(m.n)}${m.ok&&m.price?` <span class="mprice">${BKQ.money(m.price)}${m.each?' each':''}</span>`:''}</h4><span class="lead" aria-hidden="true"></span><span class="mst ${s.k}">${s.t}</span><p>${esc(m.d)}${m.fl?` <b class="mfl">Right now: ${esc(m.fl)}.</b>`:''}${m.pre?` <a class="mpre" href="${m.go||'/order?for='+m.id}" aria-label="Pre-order ${esc(m.go?m.n:BKQ.low(BKQ.name(m,2)))}">${m.notice&&!m.on?`Pre-order<span>, ${m.notice} day${m.notice>1?'s':''} ahead</span>`:'Pre-order'}</a>`:''}</p></div>`};
  const head=g=>`<h3 class="mgrp">${g}</h3>`,its=g=>list.filter(m=>grp(m)===g);
  /* two columns on a computer or tablet: whole sections go to whichever side is shorter, and a section on its own is split down the middle */
  let cols=[];
  if(!WIDE.matches)cols=[groups.map(g=>head(g)+its(g).map(row).join('')).join('')];
  else if(groups.length===1){const l=its(groups[0]),h=Math.ceil(l.length/2);cols=[l.slice(0,h),l.slice(h)].map(x=>x.map(row).join(''))}
  else{const n=[0,0];cols=['',''];groups.forEach(g=>{const l=its(g),c=n[1]<n[0]?1:0;cols[c]+=head(g)+l.map(row).join('');n[c]+=l.length+.6})}
  $('mlist').innerHTML=list.length?(WIDE.matches&&groups.length===1?head(groups[0]):'')+cols.map(c=>`<div class="mcol">${c}</div>`).join(''):`<p class="empty">Nothing by that name. Try "bun" or "cake".</p>`;
  $('mnote').textContent='Everyday prices are at the counter. Seasonal and limited-edition items are added through the year.'};
/* a sliding ink pill marks the chosen section */
const cats=$('cats'),ind=document.createElement('i');ind.className='ind still';ind.setAttribute('aria-hidden','true');cats.prepend(ind);cats.classList.add('has-ind');
const moveInd=(scroll)=>{const b=cats.querySelector('[aria-selected=true]');if(!b)return;ind.style.width=b.offsetWidth+'px';ind.style.height=b.offsetHeight+'px';ind.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`;
  if(scroll&&cats.scrollWidth>cats.clientWidth){const gut=parseFloat(getComputedStyle(cats).paddingLeft)||0;cats.scrollTo({left:Math.max(0,b.offsetLeft-gut-(cats.clientWidth-b.offsetWidth)/2+gut),behavior:RM?'auto':'smooth'})}};
moveInd();requestAnimationFrame(()=>requestAnimationFrame(()=>ind.classList.remove('still')));
addEventListener('resize',()=>{ind.classList.add('still');moveInd();requestAnimationFrame(()=>ind.classList.remove('still'))});
document.fonts&&document.fonts.ready.then(()=>{ind.classList.add('still');moveInd();requestAnimationFrame(()=>ind.classList.remove('still'))});
const swapList=()=>{if(RM)return;const l=$('mlist');l.classList.remove('swap');$$('.row,.mgrp',l).forEach((r,i)=>r.style.setProperty('--i',Math.min(i,12)));void l.offsetWidth;l.classList.add('swap')};
cats.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b||b.dataset.cat===cat)return;cat=b.dataset.cat;$$('[data-cat]').forEach(x=>x.setAttribute('aria-selected',x===b));drawMenu();moveInd(true);swapList()});
$('cats').addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const bs=$$('[data-cat]'),i=bs.findIndex(b=>b.dataset.cat===cat),n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];n.focus();n.click()});
$('msearch').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();drawMenu()});
/* hover peek: the treat follows the pointer, eased */
const peek=$('peek');let px=0,py=0,tx=0,ty=0,pk='',pRun=false;
const pLoop=()=>{px+=(tx-px)*.18;py+=(ty-py)*.18;peek.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${((tx-px)*.04).toFixed(2)}deg)`;if(peek.classList.contains('on')||Math.abs(tx-px)>.5)requestAnimationFrame(pLoop);else pRun=false};
$('mlist').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=e.target.closest('.row'),m=r&&MENU.find(x=>x.id===r.dataset.m);
  if(!m||!m.art){peek.classList.remove('on');return}
  if(pk!==m.art){peek.innerHTML=`<img src="${BKQ.src(m)}" alt="">`;pk=m.art}tx=e.clientX+28;ty=e.clientY-110;if(!peek.classList.contains('on')){px=tx;py=ty}peek.classList.add('on');if(!pRun&&!RM){pRun=true;requestAnimationFrame(pLoop)}else if(RM){peek.style.transform=`translate3d(${tx}px,${ty}px,0)`}});
$('mlist').addEventListener('pointerleave',()=>peek.classList.remove('on'));

/* ---------- celebration cakes ---------- */
const paintMinis=()=>{const c=MENU.filter(m=>m.c===BKQ.CAKES&&m.pre),l=c.map((m,i)=>(i?BKQ.low(m.n):m.n)+(m.so?' (sold out)':'')),P=[...new Set(c.map(m=>m.price))];$('miniP').textContent=P.length===1?BKQ.money(P[0])+' each':'From '+BKQ.money(Math.min(...P));$('leadN').textContent=BKQ.lead()===1?'1 day':BKQ.lead()+' days';$('mini').hidden=!l.length;$$('[href="#mini"]').forEach(a=>a.hidden=!l.length);
  $('miniNames').textContent=l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l.join('')};

/* ---------- catering: the bakery's printed catering menu, prices circled ---------- */
const RING='<svg viewBox="0 0 120 64" preserveAspectRatio="none" aria-hidden="true"><path d="M74 5C38 1 7 12 5 32 3 51 30 61 63 60 96 59 117 47 116 30 115 13 84 3 48 7"/></svg>';
/* "48 cookies. The rest" shows how many first */
const parts=d=>{const m=/^(\d[^.]*)\.\s*(.*)$/.exec(d);return m?[m[1],m[2]]:['',d]};
const paintCater=()=>{const p=MENU.filter(m=>m.c==='Catering'),a=MENU.filter(m=>m.c==='Catering add-ons');
  $('cPlat').innerHTML=p.map(m=>{const[n,d]=parts(m.d);return`<li><h3>${esc(m.n)}</h3><p>${n?`<b>${esc(n)}</b>`:''}${d?`<span>${esc(d)}</span>`:''}</p><span class="ring">${RING}${BKQ.money(m.price)}</span></li>`}).join('');
  $('cAdd').innerHTML=a.map(m=>`<li><span>${esc(m.n)}<small>${esc(m.d.replace(/\.$/,''))}</small></span><b>${BKQ.money(m.price)}</b></li>`).join('');$('cAddW').hidden=!a.length};
/* on the full menu, catering is one row that points down to its own section */
const caterRow=()=>{const p=MENU.filter(m=>m.c==='Catering');return p.length?[{id:'catering',n:'Catering platters',c:'Catering',d:'For meetings, showers and birthdays, with coffee and tableware to add.',href:'#catering',low:Math.min(...p.map(m=>m.price)),k:MENU.filter(BKQ.CAT).map(m=>m.n).join(' ')}]:[]};

/* ---------- visit: hours with today ---------- */
const paintHours=()=>{const{d}=now();$('hours').innerHTML=[3,4,5,6,0,1,2].map(i=>{const t=HRS(i);return`<tr class="${i===d?'tday':''}${t?'':' off'}"><td>${DN[i]}</td><td>${t?t12(t[0]).replace(' ','')+' to '+t12(t[1]).replace(' ',''):'Closed'}</td></tr>`}).join('')};

/* ---------- scroll: header, active section, the hero cake turns a little ---------- */
const secs=['bakes','preorder','menu','mini','catering','visit'].map(id=>$(id));
let ticking=false;
const onScroll=()=>{ticking=false;const y=scrollY;bar.classList.toggle('solid',y>24);
  let on='';secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.45)on=s.id});$$('[data-sec]').forEach(a=>a.classList.toggle('on',a.dataset.sec===on));
  if(!RM)scrollAng=Math.min(y,innerHeight*1.2)*.09};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* ---------- live data from Jackie's dashboard ---------- */
const refresh=()=>{S=BKQ.today();MENU=BKQ.items().filter(BKQ.shown);paintStatus();paintCase();drawMenu();paintMinis();paintCater();paintHours()};
BKQ.watch(()=>{refresh();$$('.row').forEach(r=>r.classList.add('flash'))});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.bkq==='refresh')refresh()});
refresh();setInterval(paintStatus,60000);
})();
