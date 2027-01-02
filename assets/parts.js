/* The parts of the page that are made from Jackie's menu, words and reviews. The website draws them with these, and the server puts the same ones in the
   page before it is sent (api/page.js), so Google and anyone without JavaScript reads exactly what customers see. Needs content.js and shop.js. */
window.BKQP=(()=>{
const{SECS,DN,HRS,esc,fmt,money}=BKQ,C=BKQC.get;

/* ---------- what we bake ---------- */
/* colors and widths go by place, so the row always fits. A cut-out keeps its own size in whichever panel it lands. Her own photos fill the panel */
const SPAN=(i,n)=>n===1||(n%2&&i===n-1)?12:[7,5,5,7][i%4];
const bakes=()=>C('bake.list').filter(p=>!p.off);
const tile=(p,i,n)=>{const s=SPAN(i,n),a=!p.pic&&BKQC.ART[p.id],id=esc(p.id);return`<article class="tile p${i%4} s${s}${p.pic?' photo':''}${a&&a.low?' low':''}${!p.pic&&!a?' bare':''}" data-item="${id}" aria-labelledby="tn-${id}"${a?` style="--w:${(a.t.w*a.span/s).toFixed(1)}%;--mw:${a.t.w>=60?84:a.low?56:62}%;--x:${a.t.x};--y:${a.t.y};--r:${a.t.r}${a.t.px?`;--px:${a.t.px}`:''}"`:''}>
  <p class="tst" data-st="${id}"><i aria-hidden="true"></i><span></span></p>
  <h3 id="tn-${id}">${esc(p.name)}</h3>
  ${p.desc?`<p class="tdesc">${esc(p.desc).replace(/\b\d+-inch/g,'<span class="nb">$&</span>')}</p>`:''}
  ${p.line?`<p class="tin">${esc(p.line)}</p>`:''}
  ${a?`<img src="${a.src}" width="${a.w}" height="${a.h}" alt="${esc(a.alt)}" loading="lazy" draggable="false">`:p.pic?`<img${/^(\/|https:|assets)/.test(p.pic)?` src="${esc(p.pic)}"`:''} alt="${esc(p.name)}" loading="lazy" draggable="false">`:''}
</article>`};

/* ---------- videos ---------- */
const vids=()=>C('vid.list').filter(v=>!v.off);
const vid=v=>`<li data-item="${esc(v.id)}"><button type="button" class="vid" aria-label="${esc(v.cap||'Video')}. Play or pause this video"><video width="540" height="960" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><i aria-hidden="true"></i></button><p>${esc(v.cap)}</p></li>`;

/* ---------- google reviews ---------- */
const revs=()=>C('rev.list').filter(r=>!r.off&&r.t);
const card=(r,i)=>`<article class="rcard" data-item="${esc(r.id)}"><header><i class="t${i%4}" aria-hidden="true">${esc(r.n.charAt(0).toUpperCase())}</i><div><h3>${esc(r.n)}</h3><p>Google review</p></div></header><div class="rrow"><span class="stars" role="img" aria-label="${r.s} out of 5 stars" style="--s:${r.s}"></span><b aria-hidden="true">${r.s.toFixed(1)}</b>${r.tag?`<em>${esc(r.tag)}</em>`:''}</div><p class="rt">${esc(r.t)}${r.cut?` … <a href="${BKQC.PLACE}" target="_blank" rel="noopener">More<span class="sr"> of ${esc(r.n)}’s review on Google</span></a>`:''}</p></article>`;
/* staggered columns, each new card in the shortest one */
const wall=(L,c)=>{const W=Array.from({length:c},()=>({h:0,s:''}));L.forEach((r,i)=>{const k=W.reduce((a,b)=>b.h<a.h?b:a);k.s+=card(r,i);k.h+=5+r.t.split('\n').reduce((n,p)=>n+Math.max(1,Math.ceil(p.length/40)),0)});return W.map(k=>`<div>${k.s}</div>`).join('')};

/* ---------- menu ---------- */
/* on the website the whole preorder menu is one section, one row for each heading on Jackie's list */
const PO='Pre-order',grp=m=>BKQ.PRE.includes(m.c)?PO:m.c,GRPS=[PO,...SECS.filter(c=>!BKQ.PRE.includes(c))];
const daysOpen=()=>BKQC.range(BKQC.openDays());
/* what it says beside an item. S = today's switches, open = the bakery is open today */
const status=(m,S,open)=>{const wd=BKQ.day(S.date).getDay();if(S.sold[m.id])return{t:open?'Sold out today':'Sold out '+DN[wd],k:'out'};
  if(m.names)return{t:m.ok?money(m.price)+(m.each?' each':''):'From '+money(m.from),k:'pr'};
  if(m.when&&!BKQ.inSeason(m,S.date))return{t:BKQ.whenT(m.when),k:''};
  if(m.low)return{t:'From '+money(m.low),k:''};if(m.id==='holiday')return{t:'2 weeks ahead',k:''};if(BKQ.PRE.includes(m.c))return{t:m.on?BKQ.day(m.on).toLocaleDateString('en-US',{month:'short',day:'numeric'})+' only':'Pre-order',k:''};
  if(m.c==='Now and then')return S.doughnut&&open?{t:'Today',k:'ok'}:{t:'Watch socials',k:''};
  const only=m.c==='Fridays'?5:m.c==='Saturdays'?6:0;if(only&&!(open&&wd===only))return{t:m.c,k:''};
  return open?{t:'Today',k:'ok'}:{t:daysOpen().replace(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w*day/g,'$1'),k:''}};
const fold=l=>{const out=[],seen={};l.forEach(m=>{if(!BKQ.PRE.includes(m.c))return out.push(m);const k=m.on||m.c;if(seen[k])return seen[k].all.push(m);out.push(seen[k]={all:[m],on:m.on})});
  return out.map(x=>{if(!x.all)return x;const a=x.all,m=a[0],one=a.length===1,P=[...new Set(a.map(y=>y.price))],same=P.length===1,nm=y=>y.sn||y.n,L=a.map((y,i)=>{const t=i?BKQ.low(nm(y)):nm(y);return same?t:t+' '+money(y.price)}),d=[...new Set(a.map(y=>y.d))];
    return{id:one?m.id:'pre-'+BKQ.PRE.indexOf(m.c),n:one?m.n:x.on?BKQ.occasion(x.on):m.c,c:m.c,on:x.on,pre:1,go:'/order',names:L,ok:same&&a.every(y=>y.ok),price:P[0],from:Math.min(...P),each:!one&&same,notice:Math.min(...a.map(y=>y.notice)),d:one?m.d:L.slice(0,-1).join(', ')+(same?' and ':', ')+L[L.length-1]+'.'+(d.length===1?' '+d[0]:'')}})};
/* one line on a computer or tablet */
const row=(m,s)=>`<div class="row${s.k==='out'?' sold':''}${m.pic?' pic':''}" data-m="${esc(m.id)}"${m.pre||m.id==='catering'?'':` data-item="${esc(m.id)}"`}${m.id==='catering'?' data-e="catering"':''}>${m.pic?`<img class="mpic" data-pic="${esc(m.pic)}" alt="" width="76" height="76">`:''}<h4>${m.href?`<a href="${m.href}">${esc(m.n)}</a>`:esc(m.n)}${m.ok&&m.price&&!m.names?` <span class="mprice">${money(m.price)}${m.each?' each':''}</span>`:''}</h4><span class="lead" aria-hidden="true"></span><span class="mst ${s.k}">${s.t}</span><p>${esc(m.d)}${m.fl?` <b class="mfl">Right now: ${esc(m.fl)}.</b>`:''}${m.pre?` <a class="mpre" href="${m.go||'/order?for='+m.id}" >Pre-order<span class="sr"> ${esc(m.go?m.n:BKQ.low(BKQ.name(m,2)))}</span>${m.notice&&!m.on?`<span>, ${m.notice} day${m.notice>1?'s':''} ahead</span>`:''}</a>`:''}</p></div>`;
const head=g=>`<h3 class="mgrp">${g}</h3>`;
/* whole sections go to whichever side is shorter */
const two=(list,line)=>{const n=[0,0],cols=['',''];GRPS.filter(g=>list.some(m=>grp(m)===g)).forEach(g=>{const l=list.filter(m=>grp(m)===g),c=n[1]<n[0]?1:0;cols[c]+=head(g)+l.map(line).join('');n[c]+=l.length+.6});return cols};
/* on the full menu, catering is one row that points down to its own section */
const caterRow=M=>{const p=M.filter(m=>m.c==='Catering');return p.length&&!C('hide').catering?[{id:'catering',n:'Catering platters',c:'Catering',d:'For meetings, showers and birthdays, with coffee and tableware to add.',href:'#catering',low:Math.min(...p.map(m=>m.price)),k:M.filter(BKQ.CAT).map(m=>m.n).join(' ')}]:[]};

/* ---------- celebration cakes, and how far ahead to order ---------- */
const minis=M=>{const c=M.filter(m=>m.c===BKQ.CAKES&&m.pre),l=c.map((m,i)=>i?BKQ.low(m.n):m.n),P=[...new Set(c.map(m=>m.price))];return{any:!!l.length,names:l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l.join(''),price:P.length===1?money(P[0])+' each':'From '+money(Math.min(...P))}};

/* ---------- catering: the bakery's printed catering menu, prices circled ---------- */
const RING='<svg viewBox="0 0 120 64" preserveAspectRatio="none" aria-hidden="true"><path d="M74 5C38 1 7 12 5 32 3 51 30 61 63 60 96 59 117 47 116 30 115 13 84 3 48 7"/></svg>';
/* "48 cookies. The rest" shows how many first */
const parts=d=>{const m=/^(\d[^.]*)\.\s*(.*)$/.exec(d);return m?[m[1],m[2]]:['',d]};
const plat=m=>{const[n,d]=parts(m.d);return`<li data-item="${esc(m.id)}"${m.pic?' class="pic"':''}>${m.pic?`<img class="cpic" data-pic="${esc(m.pic)}" alt="" width="150" height="150">`:''}<h3>${esc(m.n)}</h3><p>${n?`<b>${esc(n)}</b>`:''}${d?`<span>${esc(d)}</span>`:''}</p><span class="ring">${RING}${money(m.price)}</span></li>`};
const addon=m=>`<li data-item="${esc(m.id)}">${m.pic?`<img class="cpic" data-pic="${esc(m.pic)}" alt="" width="52" height="52">`:''}<span>${esc(m.n)}<small>${esc(m.d.replace(/\.$/,''))}</small></span><b>${money(m.price)}</b></li>`;

/* ---------- FAQ: the names of her pages and any email address become links ---------- */
const faqs=()=>C('faq.list').filter(x=>!x.off&&x.q&&x.a);
const faq=x=>{const N={Instagram:'ig',Facebook:'fb',TikTok:'tt'},ln=t=>esc(t).replace(/\b(Instagram|Facebook|TikTok)\b/g,n=>C(N[n])?`<a href="${esc(C(N[n]))}" target="_blank" rel="noopener">${n}</a>`:n).replace(/[\w.+-]+@[\w-]+\.\w+(?:\.\w+)*/g,m=>`<a href="mailto:${m}">${m}</a>`).replace(/\n+/g,'<br>');return`<details data-item="${esc(x.id)}"><summary><span>${esc(x.q)}</span></summary><p>${ln(x.a)}</p></details>`};

/* ---------- opening hours. d = today's weekday, or nothing ---------- */
const soon=td=>Object.entries(C('dates')).filter(([k])=>k>=td&&BKQ.gap(td,k)<=21).sort();
const hours=(d,td)=>{const tt=h=>BKQC.t(h[0])+' to '+BKQC.t(h[1]);return[3,4,5,6,0,1,2].map(i=>{const t=HRS(i);return`<tr class="${i===d?'tday':''}${t?'':' off'}"><th scope="row">${DN[i]}</th><td>${t?tt(t):'Closed'}</td></tr>`}).join('')+soon(td).map(([k,h])=>`<tr class="sp"><th scope="row">${fmt(k)}</th><td>${tt(h)}</td></tr>`).join('')};

return{bakes,tile,vids,vid,revs,card,wall,PO,grp,GRPS,daysOpen,status,fold,row,head,two,caterRow,minis,plat,addon,faqs,faq,hours};
})();
