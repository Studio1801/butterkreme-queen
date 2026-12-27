/* ButterKreme Queen website behaviour. The menu, rules and today's switches come from assets/shop.js. */
(()=>{
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const{SECS,DN,HRS,esc,t12,fmt,iso}=BKQ;
const toast=t=>{const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3200)};
let S=BKQ.today(),MENU=BKQ.items().filter(m=>!m.h);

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

/* ---------- hero: a mini cake on the turntable ---------- */
const CAKES={redvelvet:'mini-redvelvet',carrot:'mini-carrot',german:'mini-german',vanilla:'mini-vanilla'};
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
  const cap=$('ttCap');cap.innerHTML=`<b>${esc(m.n)}</b><span>Mini cake</span>`;if(!RM){cap.classList.remove('swap');void cap.offsetWidth;cap.classList.add('swap');vel+=7}tt.setAttribute('aria-label',BKQ.name(m,1)+'. Drag, or use the arrow keys, to turn it.')};
$$('[data-cake]').forEach((b,i)=>{b.tabIndex=i?-1:0;b.addEventListener('click',()=>pickCake(b.dataset.cake))});
document.querySelector('.tt-pick').addEventListener('keydown',e=>{if(!/Arrow(Right|Left|Up|Down)/.test(e.key))return;e.preventDefault();const bs=$$('[data-cake]'),i=bs.findIndex(b=>b.getAttribute('aria-checked')==='true'),n=bs[(i+(/Right|Down/.test(e.key)?1:-1)+bs.length)%bs.length];n.focus();pickCake(n.dataset.cake)});
/* first load: the name rises, the cake turns into place */
const go=()=>{document.body.classList.add('ready');if(!RM)intro={t0:performance.now()+120,dur:1700,a0:-150};requestAnimationFrame(tick)};
if(RM){document.body.classList.add('ready');document.documentElement.classList.remove('js');render()}
else (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]):Promise.resolve()).then(()=>requestAnimationFrame(go));

/* ---------- fill your box ---------- */
const TRAY=['cinnamon','chewies','brownies','cookies','mini-redvelvet','mini-carrot','mini-german','mini-vanilla'];
const box=BKQBox($('fillBox'),{onTake:id=>{box.take(id);paintBox()}});
const tray=()=>TRAY.map(BKQ.item).filter(m=>m&&m.pre&&!m.h);
const drawTray=()=>{$('trayList').innerHTML=tray().map(m=>`<button type="button" data-add="${m.id}"><img src="${BKQ.src(m)}" alt="" width="56" height="56" draggable="false"><span><b>${esc(m.n)}</b>${m.c==='Mini cakes'?'<small>Mini cake</small>':''}</span><i aria-hidden="true"></i></button>`).join('')};
const paintBox=()=>{const c=box.counts(),n=Object.values(c).reduce((a,b)=>a+b,0),d=n?BKQ.first(c):null;
  $$('[data-add]').forEach(b=>{const q=c[b.dataset.add]||0,i=b.querySelector('i');i.textContent=q||'';b.classList.toggle('has',!!q);b.setAttribute('aria-label',`Add ${BKQ.low(BKQ.name(BKQ.item(b.dataset.add),1))} to the box${q?', '+q+' in it now':''}`)});
  $('boxGo').href='/order'+(n?'?box='+BKQ.toLink(c):'');const lab=n?'Pre-order this box':'Start a pre-order';$$('.bl span',$('boxGo')).forEach(x=>x.textContent=lab);if(!$('boxGo').querySelector('.bl'))$('boxGo').textContent=lab;
  $('boxEmpty').hidden=!n;$('fillBox').classList.toggle('empty',!n);
  $('boxLine').innerHTML=n?(d?`<b>Ready as soon as ${fmt(d)}.</b> Tap a treat to take it out.`:'Some of this is sold out. Swap something to see a day.'):'Your box is empty.'};
$('trayList').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const id=b.dataset.add;
  if(!box.fits(id)){toast(BKQ.item(id).big?'A mini cake needs more room. Take a few treats out first.':'This box is full. You can add more on the next page.');return}
  box.drop(id,b.querySelector('img'));paintBox()});
$('boxEmpty').addEventListener('click',()=>{box.clear();paintBox()});
drawTray();paintBox();
/* the first time the box comes into view, a few treats drop in to show how it works */
const START=['mini-redvelvet','cinnamon','chewies','brownies','cinnamon','cinnamon','chewies'];
const starter=()=>{if(box.used())return;box.fill(START.filter(id=>tray().some(m=>m.id===id)),110,150);paintBox()};
if(RM||!('IntersectionObserver'in window))starter();
else{const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();starter()}},{threshold:.35});io.observe($('fillBox'))}
/* the box leans a little toward the pointer */
if(!RM&&matchMedia('(hover:hover)').matches){const bt=$('boxTilt'),sec=$('box'),set=(x,y)=>{bt.style.setProperty('--ty',(x*7).toFixed(2)+'deg');bt.style.setProperty('--tx',(-y*7).toFixed(2)+'deg');bt.style.setProperty('--sx',(-x*26).toFixed(1)+'px');bt.style.setProperty('--sy',(-y*20).toFixed(1)+'px')};
  sec.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=sec.getBoundingClientRect();set((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)});sec.addEventListener('pointerleave',()=>set(0,0))}

/* ---------- in the case: four poster panels ---------- */
const PRODUCTS=[
 {id:'slices',name:'Cake slices',src:'assets/img/slice.webp',w:690,h:820,alt:'Slice of red velvet layer cake with cream cheese frosting',
  desc:"Jackie sells her layer cakes by the slice, and the flavor changes, so check Instagram for today’s. Want a whole one? Pre-order a mini cake.",inside:'Four layers, cream cheese frosting, red velvet crumbs',t:{w:'33%',x:'9%',y:'9%',r:'-4deg'}},
 {id:'cinnamon',name:'Cinnamon buns',src:'assets/img/cinnamon.webp',w:820,h:749,alt:'Cinnamon bun covered in thick white icing',
  desc:'Soft dough rolled up with cinnamon sugar and butter, then iced while warm. Some days they are gone by noon.',inside:'Thick icing, cinnamon sugar swirl, big enough to share',t:{w:'92%',x:'-18%',y:'-14%',r:'9deg'}},
 {id:'chewies',name:'Chewies and brownies',src:'assets/img/chewies.webp',w:731,h:820,alt:'Stack of a red velvet chewie, a Charleston chewie, a brownie and a chocolate chunk cookie',
  desc:'Charleston chewies, red velvet chewies, fudgy brownies and cookies, baked in small batches. Mix a box for the office.',inside:'Charleston, red velvet, brownie, chocolate chunk',t:{w:'58%',x:'-12%',y:'-12%',r:'-8deg'}},
 {id:'biscuits',name:'Saturday biscuits',src:'assets/img/biscuit.webp',w:820,h:682,alt:'Square bacon jalapeño cheddar biscuits, one pulled open',sat:true,
  desc:'Square, craggy biscuits with bacon, jalapeño and sharp cheddar baked right in. Saturdays only, next to the sticky buns.',inside:'Bacon, jalapeño, sharp cheddar, flaky layers',t:{w:'60%',x:'-5%',y:'-12%',r:'5deg'}}];
const pStatus=p=>{const wd=BKQ.day(S.date).getDay();if(S.sold[p.id])return{t:isToday()?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(p.sat)return isToday()&&wd===6?{t:'In the case today',k:'in'}:{t:'Saturdays only',k:''};
  return isToday()?{t:'In the case today',k:'in'}:{t:'Back '+back().day,k:''}};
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

/* ---------- menu ---------- */
const CATS=['All',...SECS];let cat='All',q='';
const mStatus=m=>{const wd=BKQ.day(S.date).getDay(),open=isToday();if(S.sold[m.id])return{t:open?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(m.id==='catering')return{t:'By quote',k:''};if(m.c==='Catering')return{t:'2 weeks ahead',k:''};if(m.c==='Mini cakes')return{t:'Pre-order',k:''};
  if(m.c==='Now and then')return S.doughnut&&open?{t:'Today',k:'ok'}:{t:'Watch socials',k:''};
  const only=m.c==='Fridays'?5:m.c==='Saturdays'?6:0;if(only&&!(open&&wd===only))return{t:m.c,k:''};
  return open?{t:'Today',k:'ok'}:{t:'Wed to Sat',k:''}};
$('cats').innerHTML=CATS.map(c=>`<button type="button" role="tab" aria-selected="${c===cat}" data-cat="${c}">${c}</button>`).join('');
const drawMenu=()=>{const o=openState();$('mtoday').textContent=o.line;$('mtoday').classList.toggle('open',o.open);
  const list=MENU.filter(m=>(cat==='All'||m.c===cat)&&(!q||(m.n+' '+m.d+' '+m.c).toLowerCase().includes(q)));const groups=SECS.filter(g=>list.some(m=>m.c===g));
  $('mlist').innerHTML=list.length?groups.map(g=>`<h3 class="mgrp">${g}</h3>`+list.filter(m=>m.c===g).map(m=>{const s=mStatus(m);
    return`<div class="row${s.k==='out'?' sold':''}" data-m="${m.id}"><h4>${m.href?`<a href="${m.href}">${esc(m.n)}</a>`:esc(m.n)}${m.ok&&m.price?` <span class="mprice">${BKQ.money(m.price)}</span>`:''}</h4><span class="lead" aria-hidden="true"></span><span class="mst ${s.k}">${s.t}</span><p>${esc(m.d)}${m.pre?` <a class="mpre" href="/order?box=${m.id}.1" aria-label="Pre-order ${esc(BKQ.low(BKQ.name(m,2)))}">${m.notice?`Pre-order, ${m.notice} day${m.notice>1?'s':''} ahead`:'Pre-order'}</a>`:''}</p></div>`}).join('')).join('')
    :`<p class="empty">Nothing by that name. Try "bun" or "cake".</p>`;
  $('mnote').textContent=MENU.some(m=>m.pre&&!m.ok)?'Prices go up here once Jackie’s menu is connected. Everyday prices are at the counter.':'Prices can change with the season.'};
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

/* ---------- mini cakes ---------- */
const paintMinis=()=>{$('minis').innerHTML=MENU.filter(m=>m.c==='Mini cakes').map(m=>{const d=BKQ.first({[m.id]:1});
  return`<li><a href="/order?box=${m.id}.1"><img src="${BKQ.src(m)||'assets/img/mini-vanilla.webp'}" alt="" width="96" height="96" loading="lazy"><span><b>${esc(m.n)}${m.ok&&m.price?` <small>${BKQ.money(m.price)}</small>`:''}</b><span>${esc(m.d)}</span></span><em>${d?'Ready '+fmt(d):'Sold out for now'}</em></a></li>`}).join('')};

/* ---------- catering ---------- */
const gr=$('guests');
const paintCount=()=>{const g=+gr.value,doz=Math.ceil(g*2/12);$('gOut').textContent=g;gr.style.setProperty('--p',((g-gr.min)/(gr.max-gr.min)*100)+'%');gr.setAttribute('aria-valuetext',g+' people');
  $('est').innerHTML=`About <b>${doz} dozen pieces</b>, two a person. Catering starts at $500, and Jackie confirms the price by email.`};
gr.addEventListener('input',paintCount);paintCount();
const qd=$('qd');{const d=new Date(now().date);d.setDate(d.getDate()+7);qd.min=iso(d)}
const bad=(el,msg)=>{el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');el.focus();toast(msg)};
$$('.fields input').forEach(i=>i.addEventListener('input',()=>i.classList.remove('bad')));
$('quote').addEventListener('submit',e=>{e.preventDefault();const n=$('qn'),m=$('qe');
  if(!n.value.trim())return bad(n,'Add your name so Jackie knows who to reply to.');
  if(!/^\S+@\S+\.\S+$/.test(m.value))return bad(m,'That email looks off. Check it and try again.');
  if(!qd.value)return bad(qd,'Pick the event date.');
  const b=$('qsend');b.disabled=true;b.innerHTML='<span class="spinner" aria-hidden="true"></span>Sending';
  setTimeout(()=>{const g=+gr.value,dt=fmt(qd.value),ev=$('qv').value.trim();
    const body=encodeURIComponent(`Hi Jackie,\n\nI’d like a catering quote for ${g} people on ${dt}${ev?' ('+ev+')':''}.\n\nThanks,\n${n.value.trim()}`);
    $('toast').classList.remove('on');$('quote').hidden=true;const dn=$('qdone');dn.hidden=false;
    dn.innerHTML=`<h3>Request ready.</h3><p>Catering for ${g} people on ${dt}${ev?', '+esc(ev):''}. Jackie replies within 48 business hours.</p>
      <div class="acts"><a class="btn" href="mailto:butterkremequeen@gmail.com?subject=${encodeURIComponent('Catering quote, '+dt)}&body=${body}">Send it by email now</a><button type="button" class="tlink" id="again">Plan another event</button></div>`;window.bkqRoll&&dn.querySelectorAll('.btn').forEach(window.bkqRoll);
    dn.querySelector('h3').setAttribute('tabindex','-1');dn.querySelector('h3').focus();
    $('again').onclick=()=>{dn.hidden=true;$('quote').hidden=false;b.disabled=false;b.textContent='Ask for a catering quote';window.bkqRoll&&window.bkqRoll(b);n.focus()}},700)});

/* ---------- visit: hours with today ---------- */
const paintHours=()=>{const{d}=now();$('hours').innerHTML=[3,4,5,6,0,1,2].map(i=>{const t=HRS(i);return`<tr class="${i===d?'tday':''}${t?'':' off'}"><td>${DN[i]}</td><td>${t?t12(t[0]).replace(' ','')+' to '+t12(t[1]).replace(' ',''):'Closed'}</td></tr>`}).join('')};

/* ---------- scroll: header, active section, catering photo drifts ---------- */
const secs=['case','box','menu','mini','catering','visit'].map(id=>$(id));
const band=document.querySelector('.cater-band img');let ticking=false;
const onScroll=()=>{ticking=false;const y=scrollY;bar.classList.toggle('solid',y>24);
  let on='';secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.45)on=s.id});$$('[data-sec]').forEach(a=>a.classList.toggle('on',a.dataset.sec===on));
  if(!RM){scrollAng=Math.min(y,innerHeight*1.2)*.09;if(band){const r=band.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const p=(r.top+r.height)/(innerHeight+r.height);band.style.transform=`translate3d(0,${((p-.5)*14).toFixed(2)}%,0)`}}}};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* ---------- live data from Jackie's dashboard ---------- */
const refresh=()=>{S=BKQ.today();MENU=BKQ.items().filter(m=>!m.h);paintStatus();paintCase();drawMenu();paintMinis();paintHours();drawTray();paintBox()};
BKQ.watch(()=>{refresh();$$('.row').forEach(r=>r.classList.add('flash'))});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.bkq==='refresh')refresh()});
refresh();setInterval(paintStatus,60000);
})();
