/* ButterKreme Queen website behaviour. Shares a small data store with the owner panel (/owner):
   localStorage "bkq-site" = {sold:{id:true}, special:"", doughnut:false, closed:false} */
(()=>{
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=()=>innerWidth<=700;
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
const toast=(t)=>{const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)};
const KEY='bkq-site';
const store=()=>{try{return Object.assign({sold:{},special:'',doughnut:false,closed:false},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{sold:{},special:'',doughnut:false,closed:false}}};
let S=store();

/* ---------- time in Irmo ---------- */
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const HRS=d=>d===6?[10,17]:d>=3&&d<=5?[11,18]:null;
const now=()=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',year:'numeric',month:'numeric',day:'numeric',hourCycle:'h23'}).formatToParts(new Date()),g=t=>+f.find(x=>x.type===t).value||f.find(x=>x.type===t).value;
  const d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'));return{d,h:g('hour')+g('minute')/60,date:new Date(g('year'),g('month')-1,g('day'))}};
const ap=n=>(n>12?n-12:n)+(n>=12?' PM':' AM');
const openState=()=>{const{d,h}=now(),t=HRS(d);if(S.closed)return{open:false,txt:'Closed today'};if(t&&h>=t[0]&&h<t[1])return{open:true,txt:'Open till '+(t[1]-12)};if(t&&h<t[0])return{open:false,txt:'Opens '+ap(t[0])};let n=d;for(let k=1;k<8;k++){n=(d+k)%7;if(HRS(n))break}return{open:false,txt:'Opens '+DN[n].slice(0,3)+' '+ap(HRS(n)[0])}};
const todayMsg=()=>{if(S.special)return S.special;const{d}=now();if(S.closed)return'Closed today. See you soon.';if(S.doughnut)return'Doughnut day!';if(d===5)return'Focaccia Friday';if(d===6)return'Sticky buns and biscuits today';if(HRS(d))return'Made from scratch daily';return'Back Wednesday at 11';};

/* ---------- products ---------- */
const PRODUCTS=[
 {id:'slices',k:'slice',name:'Cake slices',ink:'Sold by the slice',verb:'See the layers',bg:'#f6cfd6',arch:'#d98c9c',curve:'CAKE SLICES ✦ FLAVORS CHANGE ✦ CHECK INSTAGRAM ✦ CAKE SLICES ✦',desc:"No whole cakes sit in the case. Jackie sells her layer cakes by the slice, and the flavors change, so check Instagram for today's.",parts:['Red velvet crumbs on top','Cream cheese frosting','Four layers tall','Scratch-made sponge','Flavor changes daily','Boxed by the slice'],zoom:'50% 60%',zs:1.08},
 {id:'cinnamon',k:'cinnamon',name:'Cinnamon buns',ink:'Gone by noon, some days',verb:'See the swirl',bg:'#f0c48f',arch:'#c27a3c',curve:'CINNAMON BUNS ✦ ICED ✦ EVERY DAY WE OPEN ✦ CINNAMON BUNS ✦',desc:'Soft dough rolled up with cinnamon sugar and butter, then iced on top. Come early for these.',parts:['Thick icing, all over','Cinnamon swirl','Cinnamon sugar and butter','Soft, pillowy dough','Big enough to share'],zoom:'45% 62%',zs:1.22},
 {id:'chewies',k:'chewies',name:'Chewies and brownies',ink:'Grab a few for the car',verb:'See the stack',bg:'#e7cfae',arch:'#8a5a3a',curve:'CHEWIES ✦ COOKIES ✦ BROWNIES ✦ CHEWIES ✦ COOKIES ✦',desc:'Chewies, cookies and brownies, baked in small batches. Mix a box for the office.',parts:['Red velvet chewie','Charleston chewie','Fudgy brownie','Chocolate chunk cookie','Mix a box for the office'],zoom:'50% 50%',zs:1.14},
 {id:'biscuits',k:'biscuit',name:'Saturday biscuits',ink:'Saturdays only',verb:'Split it open',bg:'#d6dca8',arch:'#8f9a4e',curve:'SATURDAYS ONLY ✦ BACON ✦ JALAPENO ✦ CHEDDAR ✦ STICKY BUNS ✦',desc:'Bacon jalapeño cheddar biscuits and sticky buns, Saturdays only. Sometimes another special takes their place, so check social media.',parts:['Golden, craggy top','Sharp cheddar','Crispy bacon','Jalapeño','Flaky layers inside','Saturdays only'],sat:true,zoom:'38% 62%',zs:1.22}];
const pStatus=p=>{const{d}=now();if(S.sold[p.id])return{t:'Sold out today',out:true};if(S.closed||!HRS(d))return{t:'Back '+(S.closed?'soon':'Wed'),out:false};if(p.sat)return d===6?{t:'Out now, Saturday',out:false}:{t:'Next one Saturday',out:false};return{t:'In the case today',out:false}};

const burst=(r1=48,r2=39,n=24)=>[...Array(n)].map((_,i)=>{const a=i*Math.PI/(n/2),r=i%2?r2:r1;return(50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1)}).join(' ');
$$('polygon.burst').forEach(p=>p.setAttribute('points',burst()));
const split=(el,cls='ch')=>{let i=0;el.innerHTML=el.textContent.split(/(\s+)/).map(w=>/\s/.test(w)?w:`<span class="wd">${[...w].map(c=>`<span class="${cls}" style="--i:${i++}" aria-hidden="true">${c}</span>`).join('')}</span>`).join('')};

const track=$('track');
PRODUCTS.forEach((p,n)=>{const i=n+1,a=document.createElement('article');a.className='pan pp';a.dataset.i=i;a.style.setProperty('--bg',p.bg);a.style.setProperty('--arch',p.arch);a.setAttribute('aria-label',p.name);
  a.innerHTML=`<svg class="parch" viewBox="0 0 1000 520" aria-hidden="true"><defs><path id="pa${i}" d="M 60 520 A 440 440 0 0 1 940 520"/></defs><path d="M0 520A500 500 0 0 1 1000 520Z" fill="${p.arch}"/><text><textPath href="#pa${i}" startOffset="50%" text-anchor="middle">${p.curve}</textPath></text></svg>
  <div class="ptxt"><h2>${p.name}</h2><span class="ink">${p.ink}</span><p class="pdesc">${p.desc}</p><button type="button" class="btn verb" data-verb="${i}">${p.verb}</button></div>
  <span class="stk pstar" data-ps="${p.id}"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${burst()}" fill="#e0b04a"/></svg><b></b></span>
  <div class="objw" style="--zo:${p.zoom||'50% 50%'};--zs:${p.zs||1.2}">${BKQArt.img(p.k)}</div>
  <ol class="callouts" aria-label="What's inside">${p.parts.map((t,j)=>`<li style="--i:${j}"><i>${String(j+1).padStart(2,'0')}</i><span></span><b>${t}</b></li>`).join('')}</ol>`;
  track.appendChild(a);split(a.querySelector('h2'))});
const paintStatus=()=>{$$('[data-ps]').forEach(el=>{const p=PRODUCTS.find(x=>x.id===el.dataset.ps),s=pStatus(p);el.querySelector('b').textContent=s.t;el.classList.toggle('out',s.out)});
  $('liveHrs').textContent=openState().txt;$('todayPill').textContent=todayMsg()};

/* ---------- strip: swipe, keys, dots, arrows; never hijacks vertical scroll ---------- */
const pans=$$('.pan',track),dots=$('dots');let cur=0;
pans.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-label',p.getAttribute('aria-label'));b.onclick=()=>go(i);dots.appendChild(b)});
const step=()=>pans[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap||10);
const go=(i,from)=>{cur=Math.max(0,Math.min(pans.length-1,i));track.style.transform=`translateX(${-cur*step()}px)`;pans.forEach((p,j)=>{p.classList.toggle('on',j===cur);if(j!==cur)p.classList.remove('open')});hero.classList.remove('opened');$$('[data-verb]').forEach((v,k)=>v.textContent=PRODUCTS[k].verb);
  $$('button',dots).forEach((b,j)=>b.setAttribute('aria-selected',j===cur));$('sprev').disabled=cur===0;$('snext').disabled=cur===pans.length-1;if(from!=='init')buzz()};
$('sprev').onclick=()=>go(cur-1);$('snext').onclick=()=>go(cur+1);
pans.forEach((p,i)=>p.addEventListener('click',e=>{if(i!==cur){e.preventDefault();go(i)}},true));
addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;const r=$('hero').getBoundingClientRect();if(r.bottom<100||r.top>innerHeight/2)return;if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
let sx=0,sy=0,lock=null,dx=0,down=false;const strip=$('strip');
strip.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;down=true;sx=e.clientX;sy=e.clientY;lock=null;dx=0},{passive:true});
strip.addEventListener('pointermove',e=>{if(!down)return;const x=e.clientX-sx,y=e.clientY-sy;if(!lock&&Math.hypot(x,y)>8)lock=Math.abs(x)>Math.abs(y)?'x':'y';if(lock!=='x')return;dx=x;const edge=(cur===0&&x>0)||(cur===pans.length-1&&x<0);track.classList.add('drag');track.style.transform=`translateX(${-cur*step()+(edge?x*.3:x)}px)`},{passive:true});
const end=()=>{if(!down)return;down=false;track.classList.remove('drag');if(lock==='x'&&Math.abs(dx)>50)go(cur+(dx<0?1:-1));else go(cur,'init');lock=null};
strip.addEventListener('pointerup',end);strip.addEventListener('pointercancel',end);
let wl=0;strip.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||Math.abs(e.deltaX)<12)return;e.preventDefault();const t=Date.now();if(t-wl<700)return;wl=t;go(cur+(e.deltaX>0?1:-1))},{passive:false});
addEventListener('resize',()=>go(cur,'init'));
$$('[data-go]').forEach(b=>b.addEventListener('click',e=>{}));

/* signature: open the treat into its layers */
track.addEventListener('click',e=>{const v=e.target.closest('[data-verb]');if(!v)return;const p=v.closest('.pan');const o=p.classList.toggle('open');hero.classList.toggle('opened',o);buzz();const P=PRODUCTS[+v.dataset.verb-1];v.textContent=o?'Put it back':P.verb});

/* ---------- hero cakes (photos) ---------- */
$$('.plate').forEach(b=>b.addEventListener('click',()=>{b.classList.remove('spin');void b.offsetWidth;b.classList.add('spin');buzz()}));

/* ---------- opening act ---------- */
split($('wm'));const cw=$('cw');cw.innerHTML=[...cw.textContent].map((c,j)=>c===' '?' ':`<span style="--i:${j}">${c}</span>`).join('');
const hero=$('hero'),cur2=$('curtain');let started=false;
const start=()=>{if(started)return;started=true;hero.classList.add('go');go(0,'init')};
const lift=()=>{if(!cur2.isConnected)return;cur2.classList.add('lift');setTimeout(start,380);setTimeout(()=>cur2.remove(),1300)};
const inFrame=(()=>{try{return self!==top}catch(e){return true}})();
if(RM||inFrame||scrollY>40||(location.hash&&location.hash!=='#top')||sessionStorage.getItem('bkq-seen')){cur2.remove();requestAnimationFrame(()=>requestAnimationFrame(start))}
else{try{sessionStorage.setItem('bkq-seen','1')}catch(e){}cur2.addEventListener('click',lift);addEventListener('keydown',lift,{once:true});addEventListener('scroll',lift,{once:true,passive:true});setTimeout(lift,2900)}
go(0,'init');

/* ---------- belt ---------- */
const BW=['Cinnamon buns','Chewies','Cake slices','Brownies','Focaccia Fridays','Saturday biscuits','Sticky buns','Cheesecake','Pound cake','Bread pudding','Doughnut days'];
$('belt').innerHTML=[...BW,...BW].map((w,i)=>`<span>${w}</span><span><em>✦</em></span>`).join('');

/* ---------- menu ---------- */
const MENU=[
 {id:'cinnamon',n:'Cinnamon buns',c:'Every day',d:'Iced, soft, gone early.',art:'cinnamon'},
 {id:'slices',n:'Cake slices',c:'Every day',d:'Layer cakes sold by the slice. Flavors change, check Instagram.',art:'slice'},
 {id:'chewies',n:'Chewies',c:'Every day',d:'Chewy, golden, a regulars favorite.',art:'chewies'},
 {id:'brownies',n:'Brownies',c:'Every day',d:'Fudgy squares from small batches.',art:'chewies'},
 {id:'cookies',n:'Cookies',c:'Every day',d:'Flavors rotate.',art:'chewies'},
 {id:'pound',n:'Pound cakes',c:'Every day',d:'Classic and buttery.'},
 {id:'pudding',n:'Bread pudding',c:'Every day',d:'Warm, rich comfort.'},
 {id:'cheesecake',n:'Cheesecakes',c:'Every day',d:'Creamy, by the slice or whole.'},
 {id:'focaccia',n:'Focaccia',c:'Fridays',d:'Fridays and some Saturdays. Toppings change weekly.',day:5},
 {id:'lunch',n:'Sandwiches and lunch specials',c:'Fridays',d:'Made to order and changing weekly, so expect a short wait. Daily menu on social media.',lunch:1},
 {id:'sticky',n:'Sticky buns',c:'Saturdays',d:'Saturdays only, unless a special takes their place.',day:6,art:'cinnamon'},
 {id:'biscuits',n:'Bacon jalapeño cheddar biscuits',c:'Saturdays',d:'Saturdays only. Bacon, jalapeño and cheddar.',day:6,art:'biscuit'},
 {id:'doughnuts',n:'Doughnuts',c:'Now and then',d:'About twice a quarter, announced on Facebook, Instagram and TikTok.',dough:1},
 {id:'custom',n:'Custom cakes',c:'Cakes and catering',d:'Two weeks notice, no character cakes.',price:'from $150',href:'/order',art:'slice'},
 {id:'catering',n:'Catering trays',c:'Cakes and catering',d:'Selections and rates by email.',price:'from $500',href:'#catering'},
 {id:'holiday',n:'Holiday preset menus',c:'Cakes and catering',d:"Posted at least two weeks before Mother's Day, Father's Day, Thanksgiving and Christmas."}];
const CATS=['All','Every day','Fridays','Saturdays','Now and then','Cakes and catering'];let cat='All',q='';
const mStatus=m=>{const{d}=now();if(m.price)return{t:m.price,k:'price'};if(S.sold[m.id])return{t:'Sold out today',k:'out'};if(m.dough)return S.doughnut?{t:'Doughnut day!',k:'ok'}:{t:'Watch socials',k:''};if(m.id==='holiday')return{t:'2 weeks ahead',k:''};
  if(S.closed||!HRS(d))return{t:'Wed to Sat',k:''};if(m.day)return d===m.day?{t:'Today',k:'ok'}:{t:m.day===5?'Fridays':'Saturdays',k:''};if(m.lunch)return{t:'Changes weekly',k:''};return{t:'In the case',k:'ok'}};
$('cats').innerHTML=CATS.map(c=>`<button type="button" role="tab" aria-selected="${c===cat}" data-cat="${c}">${c}</button>`).join('');
const drawMenu=()=>{const list=MENU.filter(m=>(cat==='All'||m.c===cat)&&(!q||(m.n+' '+m.d).toLowerCase().includes(q)));
  const groups=[...new Set(list.map(m=>m.c))];
  $('mlist').innerHTML=list.length?groups.map(g=>`<p class="mgrp">${g.toUpperCase()}</p>`+list.filter(m=>m.c===g).map(m=>{const s=mStatus(m);return`<div class="row" data-m="${m.id}"><h3>${m.href?`<a href="${m.href}">${m.n}</a>`:m.n}</h3><span class="lead2"></span><span class="st ${s.k}">${s.t}</span><p>${m.d}</p></div>`}).join('')).join(''):`<p class="empty">Nothing by that name. Try "bun" or "cake".</p>`};
$('cats').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;$$('[data-cat]').forEach(x=>x.setAttribute('aria-selected',x===b));drawMenu();buzz()});
$('msearch').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();drawMenu()});
setTimeout(drawMenu,RM?0:450);
const peek=$('peek');
$('mlist').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=e.target.closest('.row');const m=r&&MENU.find(x=>x.id===r.dataset.m);if(!m||!m.art){peek.classList.remove('on');return}
  if(peek.dataset.k!==m.art){peek.innerHTML=BKQArt.svg(m.art,'');peek.dataset.k=m.art}peek.style.left=(e.clientX+24)+'px';peek.style.top=(e.clientY-95)+'px';peek.classList.add('on')});
$('mlist').addEventListener('pointerleave',()=>peek.classList.remove('on'));
split($('menuWord'));

/* ---------- custom cakes: earliest pickup ---------- */
const earliest=()=>{const{date}=now();const d=new Date(date);d.setDate(d.getDate()+14);while(!HRS(d.getDay()))d.setDate(d.getDate()+1);return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
$('earliest').textContent=earliest();

/* ---------- catering ---------- */
let guests=30;const paintMath=()=>{$('gn').value=guests;$('gn').textContent=guests;const doz=Math.ceil(guests*2/12);$$('#hc button').forEach(b=>b.classList.toggle('on',+b.dataset.n===guests));
  $('math').innerHTML=`<b>${doz} doz</b><span>About two treats a person, so roughly ${doz*12} pieces for ${guests} people.</span><b>$500</b><span>Catering minimum. Jackie confirms the final price by email.</span>`};
$('hc').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;guests=+b.dataset.n;paintMath();buzz()});
$('gm').onclick=()=>{guests=Math.max(10,guests-5);paintMath();buzz()};$('gp').onclick=()=>{guests=Math.min(400,guests+5);paintMath();buzz()};paintMath();
const cd=$('cd');{const d=new Date();d.setDate(d.getDate()+14);cd.min=d.toISOString().slice(0,10)}
const bad=(el,msg)=>{el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');el.focus();toast(msg)};
$('cform').addEventListener('submit',e=>{e.preventDefault();const n=$('cn'),m=$('ce');
  if(!n.value.trim())return bad(n,'Add your name so Jackie knows who to reply to.');
  if(!/^\S+@\S+\.\S+$/.test(m.value))return bad(m,'That email looks off. Check it and try again.');
  if(!cd.value)return bad(cd,'Pick the event date.');
  const b=$('csend');b.disabled=true;b.innerHTML='<span class="spin" aria-hidden="true"></span>Sending';buzz();
  setTimeout(()=>{const dt=new Date(cd.value+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}),ev=$('cv').value.trim();
    const body=encodeURIComponent(`Hi Jackie,\n\nI'd like a catering quote for ${guests} people on ${dt}${ev?' ('+ev+')':''}.\n\nThanks,\n${n.value.trim()}`);
    $('cform').hidden=true;const dn=$('cdone');dn.hidden=false;
    dn.innerHTML=`<svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="38" fill="#cfe3a0"/><path class="tk" d="M25 43 37 55 60 30" fill="none" stroke="#2e1a1f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h3>Request ready.</h3><p>Catering for ${guests} people on ${dt}${ev?', '+ev.replace(/[<>&]/g,''):''}. Jackie replies within 48 business hours.</p>
      <p><a class="btn" href="mailto:butterkremequeen@gmail.com?subject=${encodeURIComponent('Catering quote, '+dt)}&body=${body}">Send it by email now</a></p><button type="button" class="btn" id="again" style="background:#9e3b4d">Plan another</button>`;
    $('again').onclick=()=>{dn.hidden=true;$('cform').hidden=false;b.disabled=false;b.textContent='Ask Jackie for a quote'}},650)});

/* ---------- visit: hours with today ---------- */
const paintHours=()=>{const{d}=now();$('hours').innerHTML=[3,4,5,6,0,1,2].map(i=>{const t=HRS(i);return`<li class="${i===d?'tday':''} ${t?'':'off'}"><span>${DN[i]}${i===d?'<span class="tag">Today</span>':''}</span><span>${t?ap(t[0]).replace(' ','').toLowerCase()+' to '+ap(t[1]).replace(' ','').toLowerCase():'Closed'}</span></li>`}).join('')};
paintHours();
const paintToday=()=>{const{d}=now(),o=openState();$('todayLine').textContent=(o.open?'Open now':'Closed now')+'. '+todayMsg()+'.';};

/* ---------- reveal, giant word, sections, mini header ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
$$('.rv,#menuWord').forEach(el=>io.observe(el));
const secs=['menu','cakes','catering','visit'].map(id=>$(id));let lastY=scrollY;
const onScroll=()=>{const y=scrollY,heroB=hero.getBoundingClientRect().bottom;const mini=$('mini');mini.classList.toggle('show',heroB<0&&y<lastY);lastY=y;
  let on='top';secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)on=s.id});$$('[data-sec]').forEach(a=>a.classList.toggle('on',a.dataset.sec===on))};
addEventListener('scroll',onScroll,{passive:true});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>buzz()));
/* fade out on leave, never stuck faded on return */
$$('a[href^="/"]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||a.target)return;e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.href,260)}));
addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* ---------- live data from the owner panel ---------- */
const refresh=()=>{S=store();paintStatus();paintToday();drawMenu();paintHours()};
addEventListener('storage',e=>{if(e.key===KEY){refresh();$$('.row').forEach(r=>r.classList.add('flash'))}});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.bkq==='refresh')refresh()});
refresh();setInterval(()=>{paintStatus();paintToday()},60000);
})();
