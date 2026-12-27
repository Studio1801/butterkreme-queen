/* ButterKreme Queen: the shop. One place for the menu, the pre-order rules, days off and orders.
   The website, the pre-order page and Jackie's dashboard all read and write through this file, so when Square is
   connected only this file changes. Until then everything is kept in this browser:
     bkq-shop-v1    { items:[…], off:{ "2026-12-31":1 }, lead:7, far:60, week:[3,4,5,6], pick:{ "2027-01-05":1 }, stock:{ "2027-01-06":{ cinnamon:24 } }, today:{ date, sold:{id:1}, special, doughnut, closed } }
     bkq-orders-v1  [ { id, day, name, phone, who, items:[{id,n,q,p}], st, at, via, note, log, sample } ]
                    st: "wait" (logged by hand, not paid) | "new" (paid, to bake) | "ready" | "done" (picked up) | "off" (canceled)
   "today" switches carry a date, so they clear themselves overnight. */
window.BKQ=(()=>{
const KS='bkq-shop-v1',KO='bkq-orders-v1';
const SECS=['Platters','Holiday specials','Every day','Mini cakes','Fridays','Saturdays','Now and then','Catering','Catering add-ons'];
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const HRS=d=>d===6?[10,17]:d>=3&&d<=5?[11,18]:null;

/* notice = days ahead for this item, null = the usual (7 days, set in the dashboard). max = usual stock for a day (0 = no limit).
   Only the cinnamon bun notice is from Jackie. The stock numbers and every price are samples until she sets them.
   The New Year's Eve items keep 2 days, because with the usual 7 nobody could order them any more. */
const I=(id,n,c,d,price,notice,max,art,x)=>({id,n,c,d,price,notice,max,art,pre:1,...x});
/* one = the name is written for a single one, on = sold for that one day only.
   Platters and New Year's Eve items: names and prices are from Jackie's own Square store, read Dec 27, 2026. Their notice is a sample. */
const DEF=[
 I('plat-chewie','Charleston chewie platter','Platters','16 Charleston chewie squares. Contains pecans.',32,null,0,'plat-chewie',{big:1,one:1,ok:1}),
 I('plat-redvelvet','Red velvet chewie platter','Platters','16 red velvet chewies. Buttermilk tang with a hint of cocoa.',40,null,0,'plat-redvelvet',{big:1,one:1,ok:1}),
 I('nye-macarons','Macaron 5-pack','Holiday specials','Five Italian macarons in Chocolate Espresso Martini and Champagne.',13.75,2,0,'top-macarons',{one:1,ok:1,on:'2026-12-31'}),
 I('nye-oxtail','Oxtail focaccia','Holiday specials','Slow-braised oxtail, melted mozzarella, fresh ricotta and a sweet and spicy chili drizzle.',16,2,0,'top-oxtail',{one:1,ok:1,on:'2026-12-31'}),
 I('nye-cheese','Cheese focaccia pizza','Holiday specials','Slightly sweet red sauce and melty mozzarella.',9,2,0,'top-cheesepizza',{one:1,ok:1,on:'2026-12-31'}),
 I('nye-pepperoni','Hot honey pepperoni focaccia pizza','Holiday specials','Red sauce, plenty of mozzarella and crisp pepperoni.',10,2,0,'top-pepperoni',{one:1,ok:1,on:'2026-12-31'}),
 I('nye-berry','Berry pink champagne mini cake','Holiday specials','Pink champagne cake layered with raspberry compote.',35,2,0,'mini-berry',{big:1,one:1,ok:1,on:'2026-12-31'}),
 I('nye-mousse','Chocolate mousse mini cake','Holiday specials','Rich chocolate cake with silky dark chocolate mousse.',35,2,0,'mini-mousse',{big:1,one:1,ok:1,on:'2026-12-31'}),
 I('cinnamon','Cinnamon buns','Every day','Iced, soft and gone early.',4.5,2,48,'top-bun'),
 I('chewies','Chewies','Every day','Charleston and red velvet. Chewy, golden, a regulars favorite.',3.5,null,36,'top-chewie'),
 I('brownies','Brownies','Every day','Fudgy squares from small batches.',3.5,null,36,'top-brownie'),
 I('cookies','Cookies','Every day','Flavors rotate through the week.',2.5,null,48,'top-cookie',{flv:1}),
 I('slices','Cake slices','Every day','Layer cakes sold by the slice. The flavor changes, so check Instagram.',7,0,0,'',{pre:0,flv:1}),
 I('pound','Pound cakes','Every day','Classic and buttery.',24,null,6,'top-pound',{big:1}),
 I('pudding','Bread pudding','Every day','Warm, rich comfort.',6,null,16,'top-pudding'),
 I('cheesecake','Cheesecakes','Every day','Creamy, whole or by the slice.',32,null,4,'top-cheesecake',{big:1}),
 I('mini-redvelvet','Red velvet','Mini cakes','Cream cheese frosting and red velvet crumbs.',28,null,6,'mini-redvelvet',{big:1}),
 I('mini-carrot','Carrot','Mini cakes','Cream cheese frosting, pecans and a little cinnamon.',28,null,6,'mini-carrot',{big:1}),
 I('mini-german','German chocolate','Mini cakes','Coconut pecan frosting with a chocolate border.',28,null,6,'mini-german',{big:1}),
 I('mini-vanilla','Vanilla','Mini cakes','Vanilla buttercream, inside and out.',28,null,6,'mini-vanilla',{big:1}),
 I('focaccia','Focaccia','Fridays','Fridays and some Saturdays. Toppings change weekly.',9,null,12,'top-focaccia'),
 I('lunch','Sandwiches and lunch specials','Fridays','Made to order and changing weekly, so expect a short wait. The daily menu goes up on social media.',12,0,0,'',{pre:0}),
 I('sticky','Sticky buns','Saturdays','Saturdays only, unless a special takes their place.',5,null,24,'top-sticky'),
 I('biscuits','Bacon jalapeño cheddar biscuits','Saturdays','Square, craggy and full of cheddar.',5,null,36,'top-biscuit'),
 I('doughnuts','Doughnuts','Now and then','About twice a quarter, announced on Facebook, Instagram and TikTok.',3,0,0,'',{pre:0}),
 I('holiday','Holiday menus','Now and then','Posted at least two weeks before Mother’s Day, Father’s Day, Thanksgiving and Christmas.',0,0,0,'',{pre:0}),
 /* names, counts and prices are from the bakery's own catering menu. Shown on the homepage only: people call or text to order it */
 I('cat-cookie-l','Large cookie platter','Catering','48 cookies. Salted chocolate chip or rainbow sugar.',110,0,0,'',{one:1,ok:1}),
 I('cat-cookie-m','Medium cookie platter','Catering','24 cookies. Salted chocolate chip or rainbow sugar.',60,0,0,'',{one:1,ok:1}),
 I('cat-chewie','Charleston pecan chewies platter','Catering','40 chewies.',90,0,0,'',{one:1,ok:1}),
 I('cat-pound','Chef’s choice pound cake platter','Catering','24 slices. One pound cake flavor, picked by our chef.',75,0,0,'',{one:1,ok:1}),
 I('cat-rolls','Famous mini cinnamon rolls platter','Catering','24 rolls.',84,0,0,'',{one:1,ok:1}),
 I('cat-carafe','Coffee carafe','Catering add-ons','Serves about 10 to 12.',25,0,0,'',{one:1,ok:1}),
 I('cat-cups','Coffee cups, stirrers and condiments','Catering add-ons','Serves 24.',25,0,0,'',{one:2,ok:1}),
 I('cat-plates','Plates, napkins and forks','Catering add-ons','Serves 24.',20,0,0,'',{one:2,ok:1})];

/* ---------- time in Irmo ---------- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=s=>new Date(s+'T12:00');
const now=()=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',year:'numeric',month:'numeric',day:'numeric',hourCycle:'h23'}).formatToParts(new Date()),g=t=>f.find(x=>x.type===t).value;
  const date=new Date(+g('year'),+g('month')-1,+g('day'),12);return{d:date.getDay(),h:+g('hour')+(+g('minute'))/60,date,iso:iso(date)}};
const plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const gap=(a,b)=>Math.round((day(b)-day(a))/864e5);
const fmt=(s,long)=>day(s).toLocaleDateString('en-US',long?{weekday:'long',month:'long',day:'numeric'}:{weekday:'short',month:'short',day:'numeric'});
const t12=n=>{const h=Math.floor(n),m=Math.round((n-h)*60);return(h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h>=12?' pm':' am')};

/* ---------- storage ---------- */
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch(e){return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const raw=()=>read(KS,{});
const num=(v,f)=>{const n=+v;return isFinite(n)&&n>=0?n:f};
const VER=4,CAT=m=>/^Catering/.test(m.c);
/* before 4, each item carried its own sample notice. Now they follow the usual one unless the starting menu says otherwise */
const fresh=l=>l.map(x=>({...x,notice:(DEF.find(m=>m.id===x.id)||{}).notice??null}));
/* a menu saved before platters (2) or the catering menu (3) existed gets them added once */
const upgrade=(s,v)=>v>=3?fresh(s):fresh([...DEF.filter(x=>v<2&&(x.c==='Platters'||x.c==='Holiday specials')),...s.filter(x=>x&&x.id!=='catering').map(x=>x.id==='holiday'&&x.c==='Catering'?{...x,c:'Now and then'}:x),...DEF.filter(CAT)]);
/* ---------- when people can pick up, and how much there is ---------- */
const lead=()=>Math.min(60,Math.floor(num(raw().lead,7)));
/* how far into the future people can order, in days */
const far=()=>Math.max(1,Math.min(366,Math.floor(num(raw().far,60))));
const week=()=>Array.isArray(raw().week)?raw().week:[3,4,5,6];
const picks=()=>raw().pick||{},stock=()=>raw().stock||{};
/* pre-order pickup on this day: her own choice for the day if she made one, otherwise the usual weekdays. A day off always wins */
const canPick=s=>!off()[s]&&(s in picks()?!!picks()[s]:week().includes(day(s).getDay()));
const PHRS=s=>HRS(day(s).getDay())||[11,18];
/* how many can be ordered for a day: a number for that day (-1 = no limit), or the item's usual one. null = no limit */
const stockOf=(m,s)=>{const o=(stock()[s]||{})[m.id];return o==null?m.max||null:o<0?null:o};
const saveSched=p=>write(KS,{...raw(),...p});
/* ---------- when an item is sold ----------
   when: null = all the time, { m:[2,12] } = those months every year, { a:'2027-02-01', b:'2027-02-14', y:1 } = between two dates, y = every year.
   It always goes by the pickup day, so people can order a Valentine's cake in January. A single day is kept in "on" */
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const season=w=>{if(!w||typeof w!=='object')return null;if(Array.isArray(w.m)){const m=[...new Set(w.m.map(Number))].filter(x=>x>0&&x<13).sort((a,b)=>a-b);return m.length&&m.length<12?{m}:null}
  const d=/^\d{4}-\d\d-\d\d$/;return d.test(w.a||'')&&d.test(w.b||'')?{a:w.a,b:w.b,...(w.y?{y:1}:{})}:null};
const inSeason=(m,s)=>{if(m.on)return m.on===s;const w=m.when;if(!w)return true;if(w.m)return w.m.includes(+s.slice(5,7));if(!w.y)return s>=w.a&&s<=w.b;const x=s.slice(5),a=w.a.slice(5),b=w.b.slice(5);return a<=b?x>=a&&x<=b:x>=a||x<=b};
/* "February", "November to January", "Feb 1 to Feb 14" */
const whenT=w=>{if(!w)return'All the time';if(w.m){const m=w.m,i=m.findIndex((x,k)=>k&&x!==m[k-1]+1),r=m[0]===1&&m[m.length-1]===12&&i>0?[...m.slice(i),...m.slice(0,i)]:m,run=r.every((x,k)=>!k||x===r[k-1]%12+1),n=r.map(x=>MN[x-1]);
    return n.length===1?n[0]:run&&n.length>2?`${n[0]} to ${n[n.length-1]}`:n.slice(0,-1).join(', ')+' and '+n[n.length-1]}
  const f=s=>day(s).toLocaleDateString('en-US',{month:'short',day:'numeric'});return w.a===w.b?f(w.a):`${f(w.a)} to ${f(w.b)}`};
const items=()=>{const s=raw().items;return(Array.isArray(s)?(raw().v>=VER?s:upgrade(s,raw().v||1)):DEF).filter(x=>x&&x.id&&x.n).map(x=>{const b=DEF.find(m=>m.id===x.id)||{};
  return{...b,...x,n:String(x.n).slice(0,60),d:String(x.d||'').slice(0,160),flv:b.flv,fl:b.flv?String(x.fl||'').trim().slice(0,120):'',when:season(x.when),c:SECS.includes(x.c)?x.c:'Every day',price:num(x.price,0),own:x.notice==null||x.notice===''?null:Math.floor(num(x.notice,0)),notice:x.notice==null||x.notice===''?lead():Math.floor(num(x.notice,0)),max:Math.floor(num(x.max,0)),art:b.art||'',big:b.big,one:b.one,...(/^Catering/.test(x.c)?{pre:0}:{}),on:/^\d{4}-\d\d-\d\d$/.test(x.on||'')?x.on:''}})};
/* on the website: not hidden, and not a one-day special whose day has gone */
const live=m=>!m.h&&!(m.on&&m.on<now().iso)&&!(m.when&&m.when.b&&!m.when.y&&m.when.b<now().iso);
const item=id=>items().find(x=>x.id===id);
const off=()=>raw().off||{};
/* the day the bakery is getting ready for: today if it is open, otherwise the next open day */
const isOpen=s=>!!HRS(day(s).getDay())&&!off()[s];
const nextOpen=(s,skip)=>{let d=skip?plus(s,1):s;for(let i=0;i<60;i++,d=plus(d,1))if(isOpen(d))return d;return d};
const target=()=>nextOpen(now().iso);
const BLANK={sold:{},special:'',doughnut:false,closed:false};
const today=()=>{const t=raw().today,d=target();return t&&t.date===d?{...BLANK,...t}:{...BLANK,date:d}};
/* like nextOpen, but also skips a day Jackie has switched to closed */
const doors=(x,skip)=>{const t=today(),d=nextOpen(x,skip);return t.closed&&t.date===d?nextOpen(d,true):d};
/* the monthly menu: { "2027-01":{ pudding:1 } } lists what is OFF that month. Everything else is on */
const months=()=>({});/* parked: the dashboard has no month tabs at the moment. To bring it back: raw().months||{} */
const saveMonths=m=>write(KS,{...raw(),months:m});
const mname=k=>day(k.slice(0,7)+'-01').toLocaleDateString('en-US',{month:'long'});
const inMonth=(m,s)=>!(months()[s.slice(0,7)]||{})[m.id];
/* what the homepage lists: on the website, and on the menu this month */
const shown=m=>{if(!live(m)||!inMonth(m,target()))return false;if(!m.when)return true;if(!m.pre)return inSeason(m,target());for(let i=0,d=now().iso,z=far();i<=z;i++,d=plus(d,1))if(inSeason(m,d))return true;return false};
const saveItems=l=>write(KS,{...raw(),items:l.map(({own,...m})=>({...m,notice:own===undefined?null:own})),v:VER});
const saveToday=p=>write(KS,{...raw(),today:{...today(),...p}});
const saveOff=o=>write(KS,{...raw(),off:o});
const orders=()=>read(KO,[]).filter(o=>o&&o.id&&o.day);
const saveOrders=l=>write(KO,l);

/* ---------- the rules ---------- */
const booked=(id,s)=>orders().reduce((n,o)=>o.day===s&&o.st!=='off'?n+o.items.reduce((m,i)=>m+(i.id===id?i.q:0),0):n,0);
/* can this be picked up on this day, and if not, why? left = how many can still be ordered */
const check=(m,s)=>{const n=now(),t=today(),wd=day(s).getDay(),no=why=>({ok:false,left:0,why});
  if(!m||!m.pre||m.h)return no('At the counter only');
  if(!canPick(s)||(t.closed&&t.date===s))return no('No pickup that day');
  if(!inMonth(m,s))return no('Not on the menu in '+mname(s));
  if(m.on&&m.on!==s)return no(fmt(m.on,1).replace(/^\w+, /,'')+' only');
  if(!inSeason(m,s))return no('Only '+whenT(m.when));
  if(m.c==='Fridays'&&wd!==5)return no('Fridays only');
  if(m.c==='Saturdays'&&wd!==6)return no('Saturdays only');
  if(m.c==='Now and then'&&!(t.doughnut&&t.date===s))return no('Now and then');
  if(t.sold[m.id]&&t.date===s)return no('Sold out that day');
  if(gap(n.iso,s)>far())return no('Not open for orders yet');
  if(gap(n.iso,s)<m.notice)return no(`Needs ${m.notice} day${m.notice>1?'s':''}’ notice`.replace('day’','day’s'));
  if(s===n.iso&&n.h>PHRS(s)[1]-1)return no('Too late for today');
  const max=stockOf(m,s);if(max==null)return{ok:true,left:99};
  const left=max-booked(m.id,s);return left>0?{ok:true,left}:no('Sold out that day')};
/* the days to choose from. open = pickup is on and at least one thing can be ordered for it, soon = pickup is on but it is too soon for everything */
const days=(n=12)=>{const out=[],t=today(),nw=now(),L=items().filter(m=>m.pre&&live(m));let d=nw.iso;for(let i=0,z=far();i<=z&&out.length<n;i++,d=plus(d,1)){if(!week().includes(day(d).getDay())&&!canPick(d))continue;
  const p=canPick(d)&&!(t.closed&&t.date===d)&&!(d===nw.iso&&nw.h>PHRS(d)[1]-1),o=p&&L.some(m=>check(m,d).ok);out.push({iso:d,open:o,soon:p&&!o})}return out};
/* first day everything in {id:qty} can be ready together */
const first=box=>{const l=Object.entries(box||{}).filter(([,q])=>q>0).map(([id,q])=>[item(id),q]).filter(x=>x[0]);let d=now().iso;
  for(let i=0,z=far();i<=z;i++,d=plus(d,1)){if(!canPick(d))continue;if(l.length?l.every(([m,q])=>{const c=check(m,d);return c.ok&&c.left>=q}):days(1)[0]&&d>=days(1)[0].iso)return d}return null};
const money=n=>'$'+(Math.round(n*100)/100).toFixed(2).replace(/\.00$/,'');
const code=()=>'BKQ-'+Array.from({length:4},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');
const place=o=>{const l=orders(),x={st:'new',...o,id:code(),at:Date.now()};l.push(x);return saveOrders(l)?x:null};

/* what the customer has chosen so far, kept for this visit */
const CK='bkq-cart-v1';
const cart=()=>{let c={};try{c=JSON.parse(sessionStorage.getItem(CK))||{}}catch(e){}Object.keys(c).forEach(id=>{const m=item(id);if(!m||!m.pre||m.h||!(c[id]>0))delete c[id]});return c};
const saveCart=c=>{try{sessionStorage.setItem(CK,JSON.stringify(c))}catch(e){}};
/* a mini cake needs its flavor and "mini cake" when it is named away from its section */
/* the heading for a one-day special */
const occasion=on=>!on?'Holiday specials':on.slice(5)==='12-31'?'New Year’s Eve specials':'Specials for '+fmt(on,1);
const name=(m,q)=>m.one?m.n+(q>1&&m.one===1?'s':''):m.c==='Mini cakes'?m.n+' mini cake'+(q>1?'s':''):q===1?m.n.replace(/ies$/,'ie').replace(/([^s])s$/,'$1'):m.n;
const low=s=>s.toLowerCase().replace('german','German').replace('charleston','Charleston').replace('italian','Italian');
const src=m=>m.art?`assets/img/${m.art}.webp`:'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reset=()=>{[KS,KO].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}})};
const watch=f=>{addEventListener('storage',e=>{if(!e.key||e.key===KS||e.key===KO)f(e)})};

return{MN,inSeason,whenT,lead,far,week,picks,stock,canPick,PHRS,stockOf,saveSched,months,saveMonths,mname,inMonth,shown,CAT,live,occasion,SECS,DN,HRS,DEF,iso,day,now,plus,gap,fmt,t12,items,item,off,isOpen,nextOpen,doors,target,today,saveItems,saveToday,saveOff,orders,saveOrders,booked,check,days,first,money,place,cart,saveCart,name,low,src,esc,reset,watch};
})();
