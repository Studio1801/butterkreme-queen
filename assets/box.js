/* Photos of an order: up to four of the treats in it, with how many of each.
   It only shows the order, it is not a control.
   const b = BKQBox(el); b.set({'buns-4':1,'cake-carrot':1}) */
window.BKQBox=el=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let was=[];
el.classList.add('bx');el.setAttribute('aria-hidden','true');
const set=q=>{const L=Object.entries(q).filter(([id,n])=>n>0&&BKQ.src(BKQ.item(id)||{})),S=L.slice(0,4),out=L.length-S.length;
  el.dataset.n=S.length;el.innerHTML=S.map(([id,n])=>`<div class="bx-it"><img alt="" draggable="false">${n>1?`<b>${n}</b>`:''}</div>`).join('')+(out?`<p class="bx-more">and ${out} more</p>`:'');
  el.querySelectorAll('img').forEach((m,i)=>{const id=S[i][0];BKQC.set(m,'src',(x=>x.pic||`assets/img/${x.art}.webp`)(BKQ.item(id)));if(!RM&&!was.includes(id))m.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})});was=S.map(x=>x[0])};
return{set}};
