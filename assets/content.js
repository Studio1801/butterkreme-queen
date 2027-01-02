/* Everything on the website that is not the menu: words, pictures, videos, reviews, opening hours and contact details.
   DEF is how the website starts out. Jackie's own version is kept on top of it, only the parts she changed, under bkq-site-v1.
   Pictures and videos she adds are kept in this browser (IndexedDB) and written as "m:…". Connecting a database means replacing
   the storage functions in this file and in shop.js. Load this before shop.js, and after reviews.js everywhere the reviews are
   shown or saved, the server too (api/_shop.js). */
window.BKQC=(()=>{
const KS='bkq-site-v1';
const vid=(id,cap)=>({id,cap,v:`assets/video/${id}.mp4`,p:`assets/video/${id}.webp`});
/* the cut-out pictures that come with the site, and where each one sits in its panel. span = the panel width it was placed for */
const ART={
 slices:{src:'assets/img/slice.webp',w:1000,h:843,alt:'Slice of red velvet cake with cream cheese frosting, on a plate',low:1,span:7,t:{w:59,x:'3%',y:'29%',r:'0deg'}},
 cinnamon:{src:'assets/img/cinnamon.webp',w:900,h:767,alt:'Cinnamon bun covered in thick white icing, on a small plate',span:5,t:{w:92,x:'-18%',y:'-14%',r:'9deg'}},
 chewies:{src:'assets/img/chewies.webp',w:900,h:696,alt:'Four Charleston chewies with pecans, dusted with powdered sugar',span:5,t:{w:70,x:'-13%',y:'-7%',r:'-6deg'}},
 biscuits:{src:'assets/img/biscuit.webp',w:820,h:682,alt:'Square bacon jalapeño cheddar biscuits, one pulled open',span:7,t:{w:60,x:'-5%',px:'-12%',y:'-12%',r:'5deg'}}};
/* the small pictures that come with the counter menu */
const MART={'cinnamon': 'top-bun', 'slices': 'top-slice', 'chewies': 'top-chewie', 'brownies': 'top-brownie', 'cookies': 'top-cookie', 'pound': 'half-pound', 'pudding': 'top-pudding', 'cheesecake': 'top-cheesecake', 'focaccia': 'top-focaccia', 'sticky': 'top-sticky', 'biscuits': 'top-biscuit'};
const DEF={
 hours:{0:null,1:null,2:null,3:[11,18],4:[11,18],5:[11,18],6:[10,17]},
 /* one day with its own hours, like Christmas Eve: { '2027-12-24':[10,14] } */
 dates:{},
 hide:{},
 'hero.text':'A from-scratch bakery on St. Andrews Road in Irmo. Iced cinnamon buns, chewies, cake by the slice and 6-inch celebration cakes, baked in small batches that sell out.',
 'hero.btn':'Start a pre-order',
 'hero.pics':{},
 'say.5':'Focaccia Friday. Toppings change every week.',
 'say.6':'Saturday: sticky buns and bacon jalapeño cheddar biscuits.',
 'say.dough':'Doughnut day. Get here early.',
 'vid.title':'From the bakery',
 'vid.list':[vid('cinnamon-rolls','Cinnamon rolls'),vid('mini-cakes','Cakes, stacked and ready'),vid('rolls-tray','Rolls out of the oven'),vid('sticky','Getting sticky at the BKQ'),vid('cake-slices','Cake by the slice'),vid('cookies','Cookies by the stack'),vid('christmas','Christmas at the bakery')],
 'rev.title':'Reviews','rev.rate':4.9,'rev.count':193,
 'rev.list':(window.BKQ_REVIEWS||[]).map((r,i)=>({id:'r'+(i+1),...r})),
 'bake.title':'What we bake',
 'bake.text':'Everything is baked in small batches, and when it’s gone, it’s gone. Flavors change through the week, and Jackie posts today’s on Instagram.',
 'bake.list':[
  {id:'slices',name:'Cake slices',desc:'Jackie sells her layer cakes by the slice, and the flavor changes, so check Instagram for today’s. Want a whole one? Pre-order a 6-inch cake.',line:'Thick layers, cream cheese frosting, red velvet crumbs',pic:''},
  {id:'cinnamon',name:'Cinnamon buns',desc:'Soft dough rolled up with cinnamon sugar and butter, then iced while warm. Some days they are gone by noon.',line:'Thick icing, cinnamon sugar swirl, big enough to share',pic:''},
  {id:'chewies',name:'Chewies and brownies',desc:'Charleston chewies, red velvet chewies, fudgy brownies and cookies, baked in small batches. Mix a box for the office.',line:'Charleston, red velvet, brownie, chocolate chunk',pic:''},
  {id:'biscuits',name:'Saturday biscuits',desc:'Square, craggy biscuits with bacon, jalapeño and sharp cheddar baked right in. Saturdays only, next to the sticky buns.',line:'Bacon, jalapeño, sharp cheddar, flaky layers',pic:'',day:6}],
 'pre.title':'Pre-order now','pre.text':'','pre.btn':'Pre-order now',
 'cake.title':'6-inch celebration cakes','cake.text':'Each one serves 6 to 8.','cake.btn':'Pre-order a cake','cake.pic':'',
 'menu.title':'Menu','menu.text':'Small batch, baked to sell out every day. Sometimes things run out while you’re in line, so come early. We post the menu every day.',
 'menu.note':'Everyday prices are at the counter. Seasonal and limited-edition items are added through the year.',
 /* sold at the counter. Her prices for these are not known, so none are shown until she adds them */
 'menu.list':[
  {id:'cinnamon',name:'Cinnamon buns',cat:'Every day',desc:'Iced, soft and gone early.',price:0,fl:'',pic:''},
  {id:'chewies',name:'Chewies',cat:'Every day',desc:'Charleston and red velvet. Chewy, golden, a regulars favorite.',price:0,fl:'',pic:''},
  {id:'brownies',name:'Brownies',cat:'Every day',desc:'Fudgy squares from small batches.',price:0,fl:'',pic:''},
  {id:'cookies',name:'Cookies',cat:'Every day',desc:'Flavors rotate through the week.',price:0,fl:'',pic:''},
  {id:'slices',name:'Cake slices',cat:'Every day',desc:'Layer cakes sold by the slice. The flavor changes, so check Instagram.',price:0,fl:'',pic:''},
  {id:'pound',name:'Pound cakes',cat:'Every day',desc:'Classic and buttery.',price:0,fl:'',pic:''},
  {id:'pudding',name:'Bread pudding',cat:'Every day',desc:'Warm, rich comfort.',price:0,fl:'',pic:''},
  {id:'cheesecake',name:'Cheesecakes',cat:'Every day',desc:'Creamy, whole or by the slice.',price:0,fl:'',pic:''},
  {id:'focaccia',name:'Focaccia',cat:'Fridays',desc:'Fridays and some Saturdays. Toppings change weekly.',price:0,fl:'',pic:''},
  {id:'lunch',name:'Sandwiches and lunch specials',cat:'Fridays',desc:'Made to order and changing weekly, so expect a short wait. The daily menu goes up on social media.',price:0,fl:'',pic:''},
  {id:'sticky',name:'Sticky buns',cat:'Saturdays',desc:'Saturdays only, unless a special takes their place.',price:0,fl:'',pic:''},
  {id:'biscuits',name:'Bacon jalapeño cheddar biscuits',cat:'Saturdays',desc:'Square, craggy and full of cheddar.',price:0,fl:'',pic:''},
  {id:'doughnuts',name:'Doughnuts',cat:'Now and then',desc:'About twice a quarter, announced on Facebook, Instagram and TikTok.',price:0,fl:'',pic:''},
  {id:'holiday',name:'Holiday menus',cat:'Now and then',desc:'Posted at least two weeks before Mother’s Day, Father’s Day, Thanksgiving and Christmas.',price:0,fl:'',pic:''}],
 'cater.title':'Catering','cater.text':'Small-batch sweets for meetings, showers, birthdays and celebrations.',
 'cater.fine':'Call or text to order. Tell us your date and which platters you’d like. Lead time is 2 to 7 business days.',
 /* names, counts and prices are from the bakery's own catering menu. add = an add-on */
 'cater.list':[
  {id:'cat-cookie-l',name:'Large cookie platter',desc:'48 cookies. Salted chocolate chip or rainbow sugar.',price:110,pic:''},
  {id:'cat-cookie-m',name:'Medium cookie platter',desc:'24 cookies. Salted chocolate chip or rainbow sugar.',price:60,pic:''},
  {id:'cat-chewie',name:'Charleston pecan chewies platter',desc:'40 chewies.',price:90,pic:''},
  {id:'cat-pound',name:'Chef’s choice pound cake platter',desc:'24 slices. One pound cake flavor, picked by our chef.',price:75,pic:''},
  {id:'cat-rolls',name:'Famous mini cinnamon rolls platter',desc:'24 rolls.',price:84,pic:''},
  {id:'cat-carafe',name:'Coffee carafe',desc:'Serves about 10 to 12.',price:25,add:1,pic:''},
  {id:'cat-cups',name:'Coffee cups, stirrers and condiments',desc:'Serves 24.',price:25,add:1,pic:''},
  {id:'cat-plates',name:'Plates, napkins and forks',desc:'Serves 24.',price:20,add:1,pic:''}],
 /* pop-ups, first one that fits wins. page: home, order or both. when: now, wait (8 seconds) or scroll. often: visit, day or once.
    from and to are dates, or empty. This one is ready to use, and off until she turns it on */
 pops:[
  {id:'how',title:'How pre-orders work',text:'',steps:['Choose your pickup day. We only show the days that are open.','Add your treats and pay in full online.','Pick up at the bakery, any time we’re open that day.'],btn:'Got it',go:'close',url:'',color:'sugar',size:'mid',lay:'top',pic:'',page:'order',when:'now',often:'once',from:'',to:'',off:1}],
 /* what is under Menu & FAQs on her current website, which she asked to keep (Dec 27, 2026) */
 'faq.title':'FAQ',
 'faq.list':[
  {id:'q-menu',q:'Where can I see today’s menu?',a:'We post it every day on Facebook, Instagram and TikTok. It changes often, so take a look before you come.'},
  {id:'q-out',q:'What if you’re out of what I want?',a:'We’re a small-batch bakery and we bake to sell out every day. Things can run out even while you’re in line, so come early and have a second pick in mind.'},
  {id:'q-lunch',q:'Do you have lunch?',a:'Yes. Sandwiches and other savory items change every week, and they’re on the daily menu we post. Each one is made to order, so expect a wait.'},
  {id:'q-focaccia',q:'When do you have focaccia?',a:'Fridays and some Saturdays. Toppings change every week and we only make so many, so come early if you can.'},
  {id:'q-sat',q:'When do you have sticky buns and biscuits?',a:'Saturdays only. If we’re running another special that day they may not be on the menu, so check Facebook or Instagram first.'},
  {id:'q-dough',q:'When are doughnut days?',a:'About twice a quarter. We announce them on Facebook, Instagram and TikTok. Come early and be ready to wait: the line gets long, and we often sell out before closing.'},
  {id:'q-slice',q:'Do you have whole cakes in the case?',a:'No, we sell our layer cakes by the slice. The current flavors are on Facebook and Instagram.'},
  {id:'q-holiday',q:'How do holiday orders work?',a:'For Mother’s Day, Father’s Day, Thanksgiving and Christmas we have a set menu you order online. We post it here at least two weeks before. Pickup dates can’t be changed, and we can’t make changes to the menu.'},
  {id:'q-pickup',q:'What should I know about pickup days?',a:'Everyone waits in the same line, even for pickups. The first hour is usually the busiest, so come later for a shorter wait. If someone else is picking up for you, make sure they know the name of the person who placed and paid for the order.'},
  {id:'q-custom',q:'Do you take custom orders?',a:'Yes, but only a limited number, so ask early. Email butterkremequeen@gmail.com at least two weeks before your event. Custom cakes start at $150, and we don’t make cartoon or character cakes. Please don’t leave a voicemail about cake orders.'},
  {id:'q-cater',q:'Do you cater events?',a:'Yes, with a $500 minimum. Email butterkremequeen@gmail.com for what we have right now and our rates.'}],
 'visit.title':'Visit',
 'visit.fine':'Picking up for someone else? Bring the name of the person who placed and paid for the order. Lines can’t be skipped, even for pickups.',
 'addr.1':'7703 St. Andrews Rd, Suite D','addr.2':'Irmo, SC 29063',
 phone:'(803) 862-0037',email:'butterkremequeen@gmail.com',
 ig:'https://www.instagram.com/butterkremequeen_bakes_bakery/',fb:'https://www.facebook.com/butterkremequeen/',tt:'https://www.tiktok.com/@butterkremequeen'};
const PLACE='https://www.google.com/maps/search/?api=1&query=ButterKreme+Queen+Bakery+Irmo+SC&query_place_id=ChIJUaYzM6uZ-IgR6J18_ZAeMow';

/* ---------- storage ---------- */
/* with the database on, customers' pages use what was saved there (BKQ_DB, from /api/state). The dashboard and its preview work on the copy in this browser, which the dashboard keeps in step */
let LV=window.BKQ_DB&&!window.BKQ_DASH&&!(parent!==self&&/[?&]edit\b/.test(location.search))?BKQ_DB.site||{}:null;const setLive=o=>{if(LV)LV=o||{}};
const saved=()=>{if(LV)return LV;try{const o=JSON.parse(localStorage.getItem(KS));return o&&typeof o==='object'?o:{}}catch(e){return{}}};
/* what this page is showing: what is saved, or the draft inside the dashboard's preview */
/* her links only ever go to a web page, and something saved in the wrong shape falls back to what the site started with, so one bad value can't close the shop */
const ODD=/^[\u0000-\u0020]*(?!https?:)[a-z][a-z0-9+.\u0000-\u0020-]*:/i,obj=x=>!!x&&typeof x==='object',safe=o=>{Object.entries(DEF).forEach(([k,d])=>{const v=o[k];if(Array.isArray(d)){if(!Array.isArray(v))o[k]=d;else if(!v.every(obj))o[k]=v.filter(obj)}else if(obj(d)?!obj(v)||Array.isArray(v):typeof d==='string'&&typeof v!=='string')o[k]=d});['ig','fb','tt'].forEach(k=>{if(typeof o[k]!=='string'||ODD.test(o[k]))o[k]=''});return o};
let view=safe({...DEF,...saved()});
const use=o=>{view=safe({...DEF,...o})},reload=()=>use(saved());
const save=o=>{try{Object.keys(o).length?localStorage.setItem(KS,JSON.stringify(o)):localStorage.removeItem(KS);use(o);return true}catch(e){return false}};
const get=k=>view[k];

/* ---------- pictures and videos ---------- */
let dbp=null;const db=()=>dbp=dbp||new Promise((ok,no)=>{const r=indexedDB.open('bkq-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(mode,f)=>db().then(d=>new Promise((ok,no)=>{const t=d.transaction('m',mode),q=f(t.objectStore('m'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}));
const urls={};
const put=b=>{const id='m:'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);return tx('readwrite',s=>s.put(b,id)).then(()=>{urls[id]=URL.createObjectURL(b);return id})};
/* the address of a picture or video. now() is for ones that are already known, url() waits for it */
const now=r=>!r?'':r.startsWith('m:')?urls[r]||'':r;
const url=r=>!r||!r.startsWith('m:')||urls[r]?Promise.resolve(now(r)):tx('readonly',s=>s.get(r)).then(b=>b?urls[r]=URL.createObjectURL(b):'').catch(()=>'');
const set=(el,a,r)=>{el.dataset.ref=r;const u=now(r);if(u||!r){if(el.getAttribute(a)!==u)el.setAttribute(a,u)}else url(r).then(v=>{if(v&&el.dataset.ref===r)el.setAttribute(a,v)})};
/* forget pictures and videos nothing uses anymore */
const tidy=used=>tx('readonly',s=>s.getAllKeys()).then(k=>{const old=k.filter(x=>!used.includes(x));return old.length?tx('readwrite',s=>{old.forEach(x=>s.delete(x))}):0}).catch(()=>{});

/* ---------- opening hours ---------- */
/* d is a weekday (0 = Sunday), or a date, which also knows about days with their own hours */
const hours=d=>typeof d==='string'?view.dates[d]||view.hours[new Date(d+'T12:00').getDay()]||null:view.hours[d]||null;
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],WK=[1,2,3,4,5,6,0];
const t=n=>{const h=Math.floor(n),m=Math.round((n-h)*60);return(h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h%24>=12?'pm':'am')};
/* "Wednesday to Saturday", "Friday and Saturday" */
const range=w=>{const l=WK.filter(d=>w.includes(d)),i=l.map(d=>WK.indexOf(d)),n=l.map(d=>DN[d]);return!n.length?'':n.length>2&&i.every((x,k)=>!k||x===i[k-1]+1)?`${n[0]} to ${n[n.length-1]}`:n.length>1?n.slice(0,-1).join(', ')+' and '+n[n.length-1]:n[0]};
const openDays=()=>WK.filter(d=>view.hours[d]);
/* one line for each run of days with the same hours */
const lines=()=>{const g=[];WK.forEach(d=>{const h=view.hours[d];if(!h)return;const l=g[g.length-1],k=h.join();if(l&&l.k===k&&WK.indexOf(d)===WK.indexOf(l.d[l.d.length-1])+1)l.d.push(d);else g.push({k,h,d:[d]})});return g.map(x=>({d:range(x.d),h:`${t(x.h[0])} to ${t(x.h[1])}`}))};

/* ---------- putting it on the page ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tel=()=>{const d=String(view.phone).replace(/\D/g,'');return'+'+(d.length===10?'1'+d:d)};
const street=()=>view['addr.1'].split(',')[0].trim(),city=()=>view['addr.2'].split(',')[0].trim(),same=k=>view[k]===DEF[k];
const whole=()=>`${view['addr.1']}, ${view['addr.2']}`;
/* words that are worked out from other things */
const MADE={
 'addr.short':()=>`${street()}, ${city()}`,'addr.line':()=>`${view['addr.1']}, ${city()}`,'addr.all':whole,
 'pick.days':()=>range(BKQ.week())||'Closed for now',
 'lead.n':()=>BKQ.lead()===1?'1 day':BKQ.lead()+' days','lead.x':()=>BKQ.quick(),
 'hours.and':()=>lines().map(l=>`${l.d} ${l.h}`).join(' and '),
 call:()=>`Call ${view.phone}`,'rev.line':()=>`${(+view['rev.rate']).toFixed(1)} stars from ${view['rev.count']} reviews on Google`,'rev.n':()=>`${view['rev.count']} Google reviews`,'rev.r':()=>(+view['rev.rate']).toFixed(1)};
const HTML={addr:()=>`${esc(view['addr.1']).replace(/(Suite|Ste\.?|Unit) (?=\S+$)/i,'$1&nbsp;')}<br>${esc(view['addr.2'])}`,'hours.lines':()=>lines().map(l=>esc(`${l.d}, ${l.h}`)).join('<br>'),
 follow:()=>[['ig','Instagram'],['fb','Facebook'],['tt','TikTok']].filter(([k])=>view[k]).map(([k,n])=>`<a href="${esc(view[k])}" target="_blank" rel="noopener">${n}</a><br>`).join('')};
const LINK={tel:()=>'tel:'+tel(),sms:()=>`sms:${tel()}?&body=${encodeURIComponent('Hi! I’d like to order catering for ')}`,mail:()=>'mailto:'+view.email,ig:()=>view.ig||view.fb||view.tt,google:()=>PLACE,
 map:()=>`https://maps.google.com/?q=${encodeURIComponent('ButterKreme Queen Bakery '+whole())}`};
/* the same words as plain text, or ready for the page (html) */
const out=k=>MADE[k]?MADE[k]():String(view[k]??''),html=k=>HTML[k]?HTML[k]():esc(out(k)),link=k=>LINK[k]();
const say=(el,v)=>{const b=el.querySelectorAll(':scope>.bl>span');if(b.length)b.forEach(x=>{if(x.textContent!==v)x.textContent=v});else if(el.textContent!==v)el.textContent=v};
const apply=(r=document)=>{
 r.querySelectorAll('[data-c]').forEach(e=>{const k=e.dataset.c;if(HTML[k]){const h=HTML[k]();if(e.dataset.was!==h){e.dataset.was=h;e.innerHTML=h}}else{const v=MADE[k]?MADE[k]():String(view[k]??'');say(e,v);if(!v||e.hidden)e.hidden=!v}});
 r.querySelectorAll('[data-l]').forEach(e=>{const h=LINK[e.dataset.l]();e.hidden=!h;if(h)e.href=h});
 const m=r.querySelector('.map iframe');if(m&&(m.dataset.a||'')!==whole()){if(m.dataset.a||!same('addr.1')||!same('addr.2'))m.src=`https://www.google.com/maps?q=${encodeURIComponent(whole())}&output=embed`;m.dataset.a=whole()}};
/* another tab saved something */
addEventListener('storage',e=>{if((!e.key||e.key===KS)&&!window.BKQ_DRAFT)reload()});
return{out,html,link,setLive,KS,DEF,ART,MART,DN,WK,saved,save,use,reload,get,put,now,url,set,tidy,hours,range,openDays,lines,t,apply,tel,whole,PLACE};
})();
