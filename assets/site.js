/* ButterKreme Queen website behaviour.
   Shares a small data store with the owner panel (/owner):
   localStorage "bkq-site" = {sold:{id:true}, special:"", doughnut:false, closed:false} */
(()=>{
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=t=>{const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3200)};
const KEY='bkq-site';
const store=()=>{const d={sold:{},special:'',doughnut:false,closed:false};try{return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return d}};
let S=store();

/* ---------- time in Irmo ---------- */
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const HRS=d=>d===6?[10,17]:d>=3&&d<=5?[11,18]:null;
const now=()=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',year:'numeric',month:'numeric',day:'numeric',hourCycle:'h23'}).formatToParts(new Date());const g=t=>f.find(x=>x.type===t).value;
  return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),h:+g('hour')+(+g('minute'))/60,date:new Date(+g('year'),+g('month')-1,+g('day'))}};
const t12=n=>(n%12||12)+(n>=12?' pm':' am');
const nextOpen=d=>{for(let k=1;k<8;k++){const n=(d+k)%7;if(HRS(n))return n}return 3};
const openState=()=>{const{d,h}=now(),t=HRS(d);
  if(S.closed){const n=nextOpen(d);return{open:false,short:'Closed today',line:`Closed today. Back ${DN[n]} at ${t12(HRS(n)[0])}.`}}
  if(t&&h>=t[0]&&h<t[1])return{open:true,short:`Open until ${t12(t[1])}`,line:`Open now, until ${t12(t[1])}.`};
  if(t&&h<t[0])return{open:false,short:`Opens at ${t12(t[0])}`,line:`Opens today at ${t12(t[0])}.`};
  const n=nextOpen(d);return{open:false,short:`Opens ${DN[n]} ${t12(HRS(n)[0])}`,line:`Closed now. Back ${DN[n]} at ${t12(HRS(n)[0])}.`}};
const special=()=>{const{d}=now();if(S.special)return S.special;if(S.closed)return'';if(S.doughnut)return'Doughnut day. Get here early.';if(d===5)return'Focaccia Friday. Toppings change every week.';if(d===6)return'Saturday: sticky buns and bacon jalapeño cheddar biscuits.';return''};

/* ---------- header ---------- */
const bar=$('top-bar');
const paintStatus=()=>{const o=openState();$$('.status').forEach(el=>{el.classList.toggle('open',o.open);el.querySelector('span').textContent=o.short});
  const live=$('caseLive');if(live){live.textContent=o.line;live.classList.toggle('open',o.open)}
  const sp=special(),tn=$('todayNote');if(tn){tn.hidden=!sp;tn.textContent=sp}};
const sheet=$('sheet'),mb=$('menuBtn');
const setSheet=on=>{mb.setAttribute('aria-expanded',on);mb.querySelector('.sr').textContent=on?'Close navigation':'Open navigation';
  if(on){sheet.hidden=false;requestAnimationFrame(()=>sheet.classList.add('on'));document.body.style.overflow='hidden'}
  else{sheet.classList.remove('on');document.body.style.overflow='';setTimeout(()=>{if(!sheet.classList.contains('on'))sheet.hidden=true},RM?0:600)}};
mb.addEventListener('click',()=>setSheet(mb.getAttribute('aria-expanded')!=='true'));
sheet.addEventListener('click',e=>{if(e.target.closest('a'))setSheet(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mb.getAttribute('aria-expanded')==='true'){setSheet(false);mb.focus()}});

/* ---------- hero: the turntable ---------- */
const CAKES={
  custom:{name:'Custom cake',sub:'Blush buttercream, peonies, gold leaf',label:'Custom cake in blush pink buttercream with fresh peonies, macarons and gold leaf.'},
  birthday:{name:'Birthday cake',sub:'Chocolate, cherries, piped shells',label:'Chocolate birthday cake with white buttercream shells, cherries and Happy Bday piped on top.'},
  celebration:{name:'Red velvet cake',sub:'Cream cheese frosting, red velvet crumbs',label:'Red velvet cake with cream cheese frosting and red velvet crumbs.'}};
const tt=$('tt'),spin=$('ttSpin');
let ang=0,vel=0,scrollAng=0,scale=1,drag=null,lastT=0,intro=null,shown='';
const render=()=>{const a=ang+scrollAng,s=`rotate(${a.toFixed(2)}deg) scale(${scale.toFixed(4)})`;if(s!==shown){spin.style.transform=s;shown=s}};
const tick=t=>{const dt=Math.min(3,(t-(lastT||t))/16.67)||1;lastT=t;
  if(intro){const p=Math.min(1,(t-intro.t0)/intro.dur),e=1-Math.pow(1-p,4);ang=intro.a0*(1-e);scale=.9+.1*e;if(p>=1)intro=null}
  else if(!drag&&Math.abs(vel)>.01){ang+=vel*dt;vel*=Math.pow(.955,dt)}else if(!drag)vel=0;
  render();requestAnimationFrame(tick)};
const center=()=>{const r=tt.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const angAt=(x,y,c)=>Math.atan2(y-c[1],x-c[0])*180/Math.PI;
const hint=$('ttHint');const hideHint=()=>hint&&hint.classList.add('gone');
tt.addEventListener('pointerdown',e=>{if(e.button)return;intro=null;const c=center();drag={c,a:angAt(e.clientX,e.clientY,c),id:e.pointerId,t:performance.now()};vel=0;tt.classList.add('grab');try{tt.setPointerCapture(e.pointerId)}catch(_){}});
tt.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const a=angAt(e.clientX,e.clientY,drag.c);let d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;
  const t=performance.now(),dtm=Math.max(1,t-drag.t)/16.67;ang+=d;vel=vel*.4+(d/dtm)*.6;drag.a=a;drag.t=t;if(Math.abs(d)>.5)hideHint()});
const endDrag=e=>{if(!drag)return;if(performance.now()-drag.t>90)vel=0;vel=Math.max(-24,Math.min(24,vel));drag=null;tt.classList.remove('grab')};
tt.addEventListener('pointerup',endDrag);tt.addEventListener('pointercancel',endDrag);tt.addEventListener('lostpointercapture',endDrag);
tt.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();vel+=e.key==='ArrowRight'?3.2:-3.2;hideHint()}});
const pick=k=>{$$('.tt-cake').forEach(i=>i.classList.toggle('on',i.dataset.k===k));$$('[data-cake]').forEach(b=>b.setAttribute('aria-checked',b.dataset.cake===k));
  const c=CAKES[k];$('ttCap').innerHTML=`<b>${c.name}</b><span>${c.sub}</span>`;tt.setAttribute('aria-label',c.label+' Drag, or use the arrow keys, to turn it.');if(!RM)vel+=7};
$$('[data-cake]').forEach(b=>b.addEventListener('click',()=>pick(b.dataset.cake)));
$$('.tt-pick').forEach(g=>g.addEventListener('keydown',e=>{if(!/Arrow(Right|Left|Up|Down)/.test(e.key))return;e.preventDefault();const bs=$$('[data-cake]',g),i=bs.findIndex(b=>b.getAttribute('aria-checked')==='true'),n=bs[(i+(/Right|Down/.test(e.key)?1:-1)+bs.length)%bs.length];n.focus();pick(n.dataset.cake)}));
// radio group: only the checked one is tabbable
const rov=()=>$$('[data-cake]').forEach(b=>b.tabIndex=b.getAttribute('aria-checked')==='true'?0:-1);rov();$$('[data-cake]').forEach(b=>b.addEventListener('click',rov));

/* first load: words rise, the cake turns into place */
const go=()=>{document.body.classList.add('ready');if(!RM)intro={t0:performance.now()+120,dur:1700,a0:-150};requestAnimationFrame(tick)};
if(RM){document.body.classList.add('ready');document.documentElement.classList.remove('js');render()}
else (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,700))]):Promise.resolve()).then(()=>requestAnimationFrame(go));

/* ---------- in the case ---------- */
const PRODUCTS=[
 {id:'slices',k:'slice',name:'Cake slices',src:'assets/img/slice.webp',w:690,h:820,alt:'Tall slice of red velvet layer cake with cream cheese frosting',
  desc:"No whole cakes sit in the case. Jackie sells her layer cakes by the slice, and the flavor changes, so check Instagram for today's.",parts:['Four layers, scratch-made sponge','Cream cheese frosting','Red velvet crumbs on top','Boxed by the slice']},
 {id:'cinnamon',k:'cinnamon',name:'Cinnamon buns',src:'assets/img/cinnamon.webp',w:820,h:749,alt:'Cinnamon bun covered in thick white icing',
  desc:'Soft dough rolled up with cinnamon sugar and butter, then iced while warm. Some days they are gone by noon.',parts:['Thick icing, all over','Cinnamon sugar and butter swirl','Soft, pillowy dough','Big enough to share']},
 {id:'chewies',k:'chewies',name:'Chewies and brownies',src:'assets/img/chewies.webp',w:731,h:820,alt:'Stack of a red velvet chewie, a Charleston chewie, a brownie and a chocolate chunk cookie',
  desc:'Charleston chewies, red velvet chewies, fudgy brownies and cookies, baked in small batches. Mix a box for the office.',parts:['Charleston chewie','Red velvet chewie','Fudgy brownie','Chocolate chunk cookie']},
 {id:'biscuits',k:'biscuit',name:'Saturday biscuits',src:'assets/img/biscuit.webp',w:820,h:682,alt:'Square bacon jalapeño cheddar biscuits, one pulled open',sat:true,
  desc:'Square, craggy biscuits with bacon, jalapeño and sharp cheddar baked right in. Saturdays only, alongside the sticky buns.',parts:['Crispy bacon','Jalapeño','Sharp cheddar','Flaky layers inside']}];
const pStatus=p=>{const{d}=now();if(S.sold[p.id])return{t:'Sold out today',k:'out'};if(S.closed||!HRS(d))return{t:p.sat?'Saturdays only':'Back '+DN[nextOpen(d)],k:''};
  if(p.sat)return d===6?{t:'In the case today',k:'in'}:{t:'Saturdays only',k:''};return{t:'In the case today',k:'in'}};
const list=$('caseList'),stage=$('caseStage');let sel=0;
list.innerHTML=PRODUCTS.map((p,i)=>`<button type="button" class="ci" role="tab" id="ct-${p.id}" aria-controls="caseStage" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-i="${i}"><span class="nm">${p.name}</span><span class="st" data-st="${p.id}"><i aria-hidden="true"></i><span></span></span></button>`).join('');
stage.setAttribute('role','tabpanel');
stage.innerHTML=`<div class="shots">${PRODUCTS.map((p,i)=>`<div class="shot${i===0?' on':''}" data-i="${i}"><img src="${p.src}" width="${p.w}" height="${p.h}" alt="${i===0?p.alt:''}" loading="${i===0?'eager':'lazy'}" draggable="false"></div>`).join('')}</div>
  <div class="about" id="about"><p class="fade" id="aboutP"></p><ul class="fade" id="aboutL" aria-label="What's in it"></ul></div>`;
const fillAbout=p=>{$('aboutP').textContent=p.desc;$('aboutL').innerHTML=p.parts.map(t=>`<li>${t}</li>`).join('');stage.setAttribute('aria-labelledby','ct-'+p.id)};
fillAbout(PRODUCTS[0]);
const select=(i,focus)=>{i=(i+PRODUCTS.length)%PRODUCTS.length;if(i===sel){if(focus)$$('.ci')[i].focus();return}const prev=sel;sel=i;
  $$('.ci').forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});if(focus)$$('.ci')[i].focus();
  if(matchMedia('(max-width:860px)').matches)$$('.ci')[i].scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest',inline:'center'});
  $$('.shot').forEach((s,j)=>{s.classList.toggle('on',j===i);s.classList.toggle('was',j===prev);const im=s.querySelector('img');im.alt=j===i?PRODUCTS[j].alt:''});
  const ab=$('about');ab.classList.add('swap');clearTimeout(ab._t);ab._t=setTimeout(()=>{fillAbout(PRODUCTS[i]);ab.classList.remove('swap')},RM?0:220)};
list.addEventListener('click',e=>{const b=e.target.closest('.ci');if(b)select(+b.dataset.i)});
list.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.ci');if(b)select(+b.dataset.i)});
list.addEventListener('keydown',e=>{const k=e.key;if(/Arrow(Down|Right)/.test(k)){e.preventDefault();select(sel+1,true)}else if(/Arrow(Up|Left)/.test(k)){e.preventDefault();select(sel-1,true)}else if(k==='Home'){e.preventDefault();select(0,true)}else if(k==='End'){e.preventDefault();select(PRODUCTS.length-1,true)}});
{let sx=0,sy=0,on=false;stage.addEventListener('pointerdown',e=>{on=true;sx=e.clientX;sy=e.clientY},{passive:true});
 stage.addEventListener('pointerup',e=>{if(!on)return;on=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)select(sel+(dx<0?1:-1))});
 stage.addEventListener('pointercancel',()=>on=false)}
const paintCase=()=>PRODUCTS.forEach(p=>{const el=document.querySelector(`[data-st="${p.id}"]`),s=pStatus(p);el.className='st '+s.k;el.querySelector('span').textContent=s.t});

/* ---------- menu ---------- */
const ART={cinnamon:'assets/img/cinnamon.webp',slice:'assets/img/slice.webp',chewies:'assets/img/chewies.webp',biscuit:'assets/img/biscuit.webp'};
const MENU=[
 {id:'cinnamon',n:'Cinnamon buns',c:'Every day',d:'Iced, soft and gone early.',art:'cinnamon'},
 {id:'slices',n:'Cake slices',c:'Every day',d:'Layer cakes sold by the slice. The flavor changes, so check Instagram.',art:'slice'},
 {id:'chewies',n:'Chewies',c:'Every day',d:'Charleston and red velvet. Chewy, golden, a regulars favorite.',art:'chewies'},
 {id:'brownies',n:'Brownies',c:'Every day',d:'Fudgy squares from small batches.',art:'chewies'},
 {id:'cookies',n:'Cookies',c:'Every day',d:'Flavors rotate through the week.',art:'chewies'},
 {id:'pound',n:'Pound cakes',c:'Every day',d:'Classic and buttery.'},
 {id:'pudding',n:'Bread pudding',c:'Every day',d:'Warm, rich comfort.'},
 {id:'cheesecake',n:'Cheesecakes',c:'Every day',d:'Creamy, by the slice or whole.'},
 {id:'focaccia',n:'Focaccia',c:'Fridays',d:'Fridays and some Saturdays. Toppings change weekly.',day:5},
 {id:'lunch',n:'Sandwiches and lunch specials',c:'Fridays',d:'Made to order and changing weekly, so expect a short wait. The daily menu goes up on social media.',day:5,lunch:1},
 {id:'sticky',n:'Sticky buns',c:'Saturdays',d:'Saturdays only, unless a special takes their place.',day:6,art:'cinnamon'},
 {id:'biscuits',n:'Bacon jalapeño cheddar biscuits',c:'Saturdays',d:'Saturdays only. Square, craggy and full of cheddar.',day:6,art:'biscuit'},
 {id:'doughnuts',n:'Doughnuts',c:'Now and then',d:'About twice a quarter, announced on Facebook, Instagram and TikTok.',dough:1},
 {id:'custom',n:'Custom cakes',c:'Cakes and catering',d:'Two weeks notice. No character cakes.',price:'from $150',href:'/order',art:'slice',ahead:1},
 {id:'catering',n:'Catering trays',c:'Cakes and catering',d:'Selections and rates by email.',price:'from $500',href:'#catering',ahead:1},
 {id:'holiday',n:'Holiday menus',c:'Cakes and catering',d:"Posted at least two weeks before Mother's Day, Father's Day, Thanksgiving and Christmas.",ahead:1}];
const COLS=[['Every day'],['Fridays','Saturdays'],['Now and then','Cakes and catering']];
const mStatus=m=>{const{d}=now(),open=!S.closed&&HRS(d);if(m.price)return{t:m.price,k:'price'};if(open&&S.sold[m.id])return{t:'Sold out today',k:'out'};
  if(m.dough)return S.doughnut&&open?{t:'Today',k:''}:{t:'Watch socials',k:''};if(m.id==='holiday')return{t:'2 weeks ahead',k:''};
  if(!open)return{t:m.day?(m.day===5?'Fridays':'Saturdays'):'Wed to Sat',k:''};if(m.day)return d===m.day?{t:'Today',k:''}:{t:m.day===5?'Fridays':'Saturdays',k:''};return{t:'Today',k:''}};
const target=()=>{const{d}=now();return !S.closed&&HRS(d)?{d,today:true}:{d:nextOpen(d),today:false}};
const avail=m=>{const T=target();if(m.ahead)return false;if(T.today&&S.sold[m.id])return false;if(m.dough)return T.today&&S.doughnut;if(m.day)return T.d===m.day;return true};
const onlyT=$('onlyToday');
const drawMenu=()=>{const T=target(),only=onlyT.checked;$('onlyLabel').textContent=T.today?"Only what's in today":`Only what's in on ${DN[T.d]}`;
  $('menuCols').innerHTML=COLS.map(cs=>`<div>${cs.map(c=>`<div class="mg"><h3>${c}</h3>${MENU.filter(m=>m.c===c).map(m=>{const s=mStatus(m);
    return`<div class="mi${s.k==='out'?' sold':''}${only&&!avail(m)?' dim':''}" data-m="${m.id}"><h4>${m.href?`<a href="${m.href}">${m.n}</a>`:m.n}</h4><span class="ms ${s.k}">${s.t}</span><p>${m.d}</p></div>`}).join('')}</div>`).join('')}</div>`).join('')};
onlyT.addEventListener('change',drawMenu);
/* hover peek: the treat follows the pointer, eased */
const peek=$('peek');let px=0,py=0,tx=0,ty=0,pk='',pRun=false;
const pLoop=()=>{px+=(tx-px)*.18;py+=(ty-py)*.18;peek.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${((tx-px)*.04).toFixed(2)}deg)`;if(peek.classList.contains('on')||Math.abs(tx-px)>.5)requestAnimationFrame(pLoop);else pRun=false};
$('menuCols').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=e.target.closest('.mi'),m=r&&MENU.find(x=>x.id===r.dataset.m);
  if(!m||!m.art||r.classList.contains('dim')){peek.classList.remove('on');return}
  if(pk!==m.art){peek.innerHTML=`<img src="${ART[m.art]}" alt="">`;pk=m.art}tx=e.clientX+28;ty=e.clientY-110;if(!peek.classList.contains('on')){px=tx;py=ty}peek.classList.add('on');if(!pRun&&!RM){pRun=true;requestAnimationFrame(pLoop)}else if(RM){peek.style.transform=`translate3d(${tx}px,${ty}px,0)`}});
$('menuCols').addEventListener('pointerleave',()=>peek.classList.remove('on'));

/* ---------- custom cakes ---------- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmt=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const earliestDate=()=>{const d=new Date(now().date);d.setDate(d.getDate()+14);while(!HRS(d.getDay()))d.setDate(d.getDate()+1);return d};
$('earliest').textContent=fmt(earliestDate());
const pd=$('partyDate'),out=$('checkOut'),cakeGo=$('cakeGo');pd.min=iso(now().date);
const checkDate=()=>{if(!pd.value){out.className='check-out';out.textContent='Pick a date to see if it works.';cakeGo.href='/order?item=custom';return}
  const day=new Date(pd.value+'T12:00'),today=now().date,diff=Math.round((day-today)/864e5);let pick=new Date(day);
  if(diff<0){out.className='check-out no';out.innerHTML='<b>That date has passed.</b> Pick a day that is still coming up.';cakeGo.href='/order?item=custom';return}
  let msg='';if(!HRS(day.getDay())){while(!HRS(pick.getDay()))pick.setDate(pick.getDate()-1);msg=` The bakery is closed on ${DN[day.getDay()]}s, so you'd pick it up on ${fmt(pick)}.`}
  const lead=Math.round((pick-today)/864e5);
  if(lead<14){out.className='check-out no';out.innerHTML=`<b>That's less than two weeks away.</b>${msg} Call the bakery at <a href="tel:+18038620037">(803) 862-0037</a> to ask if Jackie can fit it in.`}
  else{out.className='check-out ok';out.innerHTML=`<b>That works.</b>${msg} Send your request soon, she only takes a few custom cakes a week.`}
  cakeGo.href='/order?item=custom&day='+iso(pick)};
pd.addEventListener('input',checkDate);pd.addEventListener('change',checkDate);checkDate();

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
  setTimeout(()=>{const g=+gr.value,dt=fmt(new Date(qd.value+'T12:00')),ev=$('qv').value.trim();
    const body=encodeURIComponent(`Hi Jackie,\n\nI'd like a catering quote for ${g} people on ${dt}${ev?' ('+ev+')':''}.\n\nThanks,\n${n.value.trim()}`);
    $('toast').classList.remove('on');$('quote').hidden=true;const dn=$('qdone');dn.hidden=false;
    dn.innerHTML=`<h3>Request ready.</h3><p>Catering for ${g} people on ${dt}${ev?', '+esc(ev):''}. Jackie replies within 48 business hours.</p>
      <div class="acts"><a class="btn" href="mailto:butterkremequeen@gmail.com?subject=${encodeURIComponent('Catering quote, '+dt)}&body=${body}">Send it by email now</a><button type="button" class="tlink" id="again" style="background:none;border:0;cursor:pointer;padding:0">Plan another event</button></div>`;
    dn.querySelector('h3').setAttribute('tabindex','-1');dn.querySelector('h3').focus();
    $('again').onclick=()=>{dn.hidden=true;$('quote').hidden=false;b.disabled=false;b.textContent='Ask for a catering quote';n.focus()}},700)});

/* ---------- visit: hours with today ---------- */
const paintHours=()=>{const{d}=now();$('hours').innerHTML=[3,4,5,6,0,1,2].map(i=>{const t=HRS(i);return`<tr class="${i===d?'tday':''}${t?'':' off'}"><td>${DN[i]}</td><td>${t?t12(t[0]).replace(' ','')+' to '+t12(t[1]).replace(' ',''):'Closed'}</td></tr>`}).join('')};

/* ---------- scroll: header, active section, cake turns, catering photo drifts ---------- */
const secs=['case','menu','cakes','catering','visit'].map(id=>$(id));
const band=document.querySelector('.cater-band img');let ticking=false;
const onScroll=()=>{ticking=false;const y=scrollY;bar.classList.toggle('solid',y>24);
  let on='';secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.45)on=s.id});$$('[data-sec]').forEach(a=>a.classList.toggle('on',a.dataset.sec===on));
  if(!RM){scrollAng=Math.min(y,innerHeight*1.2)*.09;if(band){const r=band.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const p=(r.top+r.height)/(innerHeight+r.height);band.style.transform=`translate3d(0,${((p-.5)*14).toFixed(2)}%,0)`}}}};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* footer wordmark fills the width exactly */
const fm=document.querySelector('.foot-mark');const fit=()=>{if(!fm)return;fm.style.fontSize='';const k=fm.clientWidth/fm.scrollWidth;if(k<1||k>1.01)fm.style.fontSize=(parseFloat(getComputedStyle(fm).fontSize)*k*.995)+'px'};
(document.fonts?document.fonts.ready:Promise.resolve()).then(fit);addEventListener('resize',fit);

/* leave with a fade, never stuck faded on return */
$$('a[href^="/"]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||a.target||RM)return;e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.href,260)}));
addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* ---------- live data from the owner panel ---------- */
const refresh=()=>{S=store();paintStatus();paintCase();drawMenu();paintHours()};
addEventListener('storage',e=>{if(e.key===KEY){refresh();$$('.mi').forEach(r=>r.classList.add('flash'))}});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.bkq==='refresh')refresh()});
refresh();setInterval(paintStatus,60000);
})();
