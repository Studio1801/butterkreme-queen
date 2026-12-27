/* A picture of the order: an open bakery box from above, with what has been chosen sitting in it.
   It only shows the order, it is not a control. Twelve spaces: small treats take one, whole cakes take four.
   const b = BKQBox(el); b.set({'buns-4':1,'cake-carrot':1}) */
window.BKQBox=el=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,COLS=4,ROWS=3;
el.classList.add('bx');el.setAttribute('aria-hidden','true');
el.innerHTML='<div class="bx-shadow"></div><img class="bx-base" src="assets/img/box.webp" alt="" width="1244" height="875" draggable="false"><div class="bx-in"></div><p class="bx-more" hidden></p>';
const inn=el.querySelector('.bx-in'),more=el.querySelector('.bx-more');let list=[];
const big=id=>!!BKQ.item(id)?.big;
const fit=(g,w)=>{for(let y=0;y+w<=ROWS;y++)for(let x=0;x+w<=COLS;x++){let ok=1;for(let j=0;j<w;j++)for(let i=0;i<w;i++)if(g[y+j][x+i])ok=0;if(ok){for(let j=0;j<w;j++)for(let i=0;i<w;i++)g[y+j][x+i]=1;return[x,y]}}return null};
const set=q=>{const want=Object.entries(q).filter(([id,n])=>n>0&&BKQ.item(id)?.art).map(([id,n])=>[id,n*(BKQ.item(id).k||1)]);q=Object.fromEntries(want);
  /* drop what is gone, add what is new */
  want.concat(list.map(t=>[t.id,0])).forEach(([id])=>{const n=want.some(w=>w[0]===id)?q[id]||0:0;let have=list.filter(t=>t.id===id);while(have.length>n){const t=have.pop();list.splice(list.indexOf(t),1);t.el.remove()}
    while(have.length<Math.min(n,14)){const t={id,el:document.createElement('div')};t.el.className='bx-it';t.el.innerHTML=`<img src="${BKQ.src(BKQ.item(id))}" alt="" draggable="false">`;inn.append(t.el);list.push(t);have.push(t);if(!RM)t.el.animate([{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})}});
  const g=Array.from({length:ROWS},()=>Array(COLS).fill(0));let out=want.reduce((n,[id,k])=>n+Math.max(0,k-14),0);
  [...list.filter(t=>big(t.id)),...list.filter(t=>!big(t.id))].forEach(t=>{const w=big(t.id)?2:1,p=fit(g,w);t.el.hidden=!p;if(!p){out++;return}t.el.style.cssText=`left:${p[0]*25}%;top:${p[1]*100/3}%;width:${w*25}%;height:${w*100/3}%`});
  more.hidden=!out;more.textContent=`and ${out} more`};
return{set}};
