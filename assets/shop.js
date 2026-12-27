/* ButterKreme Queen: the shop. One place for the menu, the pre-order rules, days off and orders.
   The website, the pre-order page and Jackie's dashboard all read and write through this file, so when Square is
   connected only this file changes. Until then everything is kept in this browser:
     bkq-shop-v1    { items:[…], off:{ "2026-12-31":1 }, lead:7, far:60, slots:10, week:[3,4,5,6], pick:{ "2027-01-05":1 }, stock:{ "2027-01-06":{ cinnamon:24 } }, today:{ date, sold:{id:1}, special, doughnut, closed } }
     bkq-orders-v1  [ { id, day, name, phone, who, items:[{id,n,q,p}], st, at, via, note, log, sample } ]
                    st: "wait" (logged by hand, not paid) | "new" (paid, to bake) | "ready" | "done" (picked up) | "off" (canceled)
   "today" switches carry a date, so they clear themselves overnight. */
window.BKQ=(()=>{
const KS='bkq-shop-v1',KO='bkq-orders-v1';
/* PRE = Jackie's 2027 online preorder menu, in her order. SHOP = sold at the bakery, shown on the website only */
const PRE=['6-inch celebration cakes','Pound cake','Salted chocolate chip cookies','OG cinnamon buns','Charleston chewies','Seasonal specials'],CAKES=PRE[0];
const SECS=[...PRE,'Every day','Fridays','Saturdays','Now and then','Catering','Catering add-ons'];
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const HRS=d=>d===6?[10,17]:d>=3&&d<=5?[11,18]:null;

/* notice = days ahead for this item, null = the usual (7 days, her rule for every online order). max = usual stock for a day (0 = no limit). */
const I=(id,n,c,d,price,notice,max,art,x)=>({id,n,c,d,price,notice,max,art,pre:1,...x});
/* sn = the short name used under its section heading, pl = the name for more than one, k = pieces in a pack (for the box picture),
   one = the name is written for a single one, u = what to bake: which thing, its name, and how many pieces are in one, ok = the price is real, so the website shows it */
const DEF=[
 /* names, counts, prices and the 7 days are from Jackie's "2027 Online Preorder Menu", Dec 27, 2026. The stock numbers are samples until she sets them */
 I('cake-redvelvet','Red velvet',CAKES,'Serves 6 to 8.',33,null,6,'mini-redvelvet',{big:1,ok:1}),
 I('cake-carrot','Carrot',CAKES,'Serves 6 to 8.',33,null,6,'mini-carrot',{big:1,ok:1}),
 I('cake-vanilla','Vanilla',CAKES,'Serves 6 to 8.',33,null,6,'mini-vanilla',{big:1,ok:1}),
 I('cake-chocolate','Chocolate',CAKES,'Serves 6 to 8.',33,null,6,'mini-chocolate',{big:1,ok:1}),
 I('lemon-pound','Half lemon pound cake','Pound cake','Half of a lemon pound cake.',35,null,6,'half-pound',{big:1,one:1,ok:1}),
 I('cookies-6','Half dozen salted chocolate chip cookies','Salted chocolate chip cookies','6 cookies.',18,null,8,'top-cookie',{one:2,sn:'Half dozen',k:6,u:['cookie','Salted chocolate chip cookies',6],ok:1}),
 I('cookies-12','Dozen salted chocolate chip cookies','Salted chocolate chip cookies','12 cookies.',36,null,6,'top-cookie',{one:2,sn:'Dozen',k:12,u:['cookie','Salted chocolate chip cookies',12],ok:1}),
 I('buns-4','4-pack of OG cinnamon buns','OG cinnamon buns','4 buns, 8 oz. each.',24,null,8,'top-bun',{sn:'4-pack',pl:'4-packs of OG cinnamon buns',k:4,u:['bun','OG cinnamon buns',4],ok:1}),
 I('buns-6','6-pack of OG cinnamon buns','OG cinnamon buns','6 buns, 8 oz. each.',36,null,6,'top-bun',{sn:'6-pack',pl:'6-packs of OG cinnamon buns',k:6,u:['bun','OG cinnamon buns',6],ok:1}),
 I('chewies-4','4-pack of OG Charleston chewies','Charleston chewies','4 chewies. Contains pecans.',10,null,10,'top-chewie',{sn:'OG 4-pack',pl:'4-packs of OG Charleston chewies',k:4,u:['chewie','OG Charleston chewies',4],ok:1}),
 I('plat-chewie','OG Charleston chewie platter','Charleston chewies','16 chewies. Contains pecans.',40,null,4,'plat-chewie',{big:1,one:1,sn:'OG platter',u:['chewie','OG Charleston chewies',16],ok:1}),
 I('plat-redvelvet','Red velvet chewie platter','Charleston chewies','16 red velvet chewies.',48,null,4,'plat-redvelvet',{big:1,one:1,u:['rvchewie','Red velvet chewies',16],ok:1}),
 /* sold at the counter. Her prices for these are not known, so none are shown until she adds them */
 I('cinnamon','Cinnamon buns','Every day','Iced, soft and gone early.',0,0,0,'top-bun',{pre:0}),
 I('chewies','Chewies','Every day','Charleston and red velvet. Chewy, golden, a regulars favorite.',0,0,0,'top-chewie',{pre:0}),
 I('brownies','Brownies','Every day','Fudgy squares from small batches.',0,0,0,'top-brownie',{pre:0}),
 I('cookies','Cookies','Every day','Flavors rotate through the week.',0,0,0,'top-cookie',{pre:0,flv:1}),
 I('slices','Cake slices','Every day','Layer cakes sold by the slice. The flavor changes, so check Instagram.',0,0,0,'',{pre:0,flv:1}),
 I('pound','Pound cakes','Every day','Classic and buttery.',0,0,0,'top-pound',{pre:0}),
 I('pudding','Bread pudding','Every day','Warm, rich comfort.',0,0,0,'top-pudding',{pre:0}),
 I('cheesecake','Cheesecakes','Every day','Creamy, whole or by the slice.',0,0,0,'top-cheesecake',{pre:0}),
 I('focaccia','Focaccia','Fridays','Fridays and some Saturdays. Toppings change weekly.',0,0,0,'top-focaccia',{pre:0}),
 I('lunch','Sandwiches and lunch specials','Fridays','Made to order and changing weekly, so expect a short wait. The daily menu goes up on social media.',0,0,0,'',{pre:0}),
 I('sticky','Sticky buns','Saturdays','Saturdays only, unless a special takes their place.',0,0,0,'top-sticky',{pre:0}),
 I('biscuits','Bacon jalapeño cheddar biscuits','Saturdays','Square, craggy and full of cheddar.',0,0,0,'top-biscuit',{pre:0}),
 I('doughnuts','Doughnuts','Now and then','About twice a quarter, announced on Facebook, Instagram and TikTok.',0,0,0,'',{pre:0}),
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
const VER=5,CAT=m=>/^Catering/.test(m.c);
/* 5 = Jackie's 2027 preorder menu. A menu saved in a browser before that is replaced, keeping only the items added by hand */
const upgrade=s=>[...DEF,...s.filter(x=>x&&/^x/.test(x.id||'')).map(x=>({...x,c:SECS.includes(x.c)?x.c:'Seasonal specials',pre:SECS.includes(x.c)&&!PRE.includes(x.c)?0:1}))];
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
const items=()=>{const s=raw().items;return(Array.isArray(s)?(raw().v>=VER?s:upgrade(s)):DEF).filter(x=>x&&x.id&&x.n).map(x=>{const b=DEF.find(m=>m.id===x.id)||{};
  return{...b,...x,n:String(x.n).slice(0,60),d:String(x.d||'').slice(0,160),flv:b.flv,fl:b.flv?String(x.fl||'').trim().slice(0,120):'',when:season(x.when),sn:x.n===b.n?b.sn:'',pl:x.n===b.n?b.pl:'',u:x.n===b.n?b.u:null,nt:String(x.nt||'').slice(0,200),c:SECS.includes(x.c)?x.c:'Seasonal specials',price:num(x.price,0),own:x.notice==null||x.notice===''?null:Math.floor(num(x.notice,0)),notice:x.notice==null||x.notice===''?lead():Math.floor(num(x.notice,0)),max:Math.floor(num(x.max,0)),art:b.art||'',big:b.big,one:b.one,...(/^Catering/.test(x.c)?{pre:0}:{}),on:/^\d{4}-\d\d-\d\d$/.test(x.on||'')?x.on:''}})};
/* on the website: not hidden, and not a one-day special whose day has gone */
const live=m=>!m.h&&!(m.on&&m.on<now().iso)&&!(m.when&&m.when.b&&!m.when.y&&m.when.b<now().iso);
/* "all orders" works like an item, so a day can have its own number of order slots the same way it has its own stock */
const slots=()=>Math.floor(num(raw().slots,10));
const ALLO=()=>({id:'_all',n:'Orders in total',c:'',d:'',max:slots(),pre:1});
const item=id=>id==='_all'?ALLO():items().find(x=>x.id===id);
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
const booked=(id,s)=>orders().reduce((n,o)=>o.day===s&&o.st!=='off'?n+(id==='_all'?1:0)+o.items.reduce((m,i)=>m+(i.id===id?i.q:0),0):n,0);
/* every order slot for the day is taken */
const full=s=>{const v=stockOf(ALLO(),s);return v!=null&&booked('_all',s)>=v};
/* can this be picked up on this day, and if not, why? left = how many can still be ordered */
const check=(m,s)=>{const n=now(),t=today(),wd=day(s).getDay(),no=why=>({ok:false,left:0,why});
  if(!m||!m.pre||m.h)return no('At the counter only');
  if(!canPick(s)||(t.closed&&t.date===s))return no('No pickup that day');
  if(!inMonth(m,s))return no('Not on the menu in '+mname(s));
  if(full(s))return no('Fully booked that day');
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
/* the days to choose from, starting at the first one that is far enough ahead. open = pickup is on and at least one thing can be ordered for it, soon = pickup is on but it is too soon for everything */
const days=(n=12)=>{const out=[],t=today(),nw=now(),L=items().filter(m=>m.pre&&live(m));let d=nw.iso;for(let i=0,z=far();i<=z&&out.length<n;i++,d=plus(d,1)){if(!week().includes(day(d).getDay())&&!canPick(d))continue;
  const p=canPick(d)&&!(t.closed&&t.date===d)&&!(d===nw.iso&&nw.h>PHRS(d)[1]-1),f=p&&full(d),o=p&&!f&&L.some(m=>check(m,d).ok),x=p&&!o&&!f&&L.some(m=>gap(nw.iso,d)>=m.notice&&/^Sold out/.test(check(m,d).why));if(!out.length&&p&&!o&&!f&&!x)continue;out.push({iso:d,open:o,full:f,sold:x,soon:p&&!o&&!f&&!x})}return out};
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
/* the heading for a one-day special */
const occasion=on=>!on?'Seasonal specials':on.slice(5)==='12-31'?'New Year’s Eve specials':'Specials for '+fmt(on,1);
/* a cake needs "6-inch cake" when it is named away from its section */
const name=(m,q)=>q>1&&m.pl?m.pl:m.pl||m.sn?m.n+(q>1&&m.one===1?'s':''):m.one?m.n+(q>1&&m.one===1?'s':''):m.c===CAKES?m.n+' 6-inch cake'+(q>1?'s':''):q===1?m.n.replace(/ies$/,'ie').replace(/([^s])s$/,'$1'):m.n;
const low=s=>s.toLowerCase().replace('charleston','Charleston').replace('italian','Italian').replace(/\bog\b/,'OG');
const src=m=>m.art?`assets/img/${m.art}.webp`:'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reset=()=>{[KS,KO].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}})};
const watch=f=>{addEventListener('storage',e=>{if(!e.key||e.key===KS||e.key===KO)f(e)})};

return{PRE,CAKES,slots,full,MN,inSeason,whenT,lead,far,week,picks,stock,canPick,PHRS,stockOf,saveSched,months,saveMonths,mname,inMonth,shown,CAT,live,occasion,SECS,DN,HRS,DEF,iso,day,now,plus,gap,fmt,t12,items,item,off,isOpen,nextOpen,doors,target,today,saveItems,saveToday,saveOff,orders,saveOrders,booked,check,days,first,money,place,cart,saveCart,name,low,src,esc,reset,watch};
})();
