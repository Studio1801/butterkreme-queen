/* The bakery box: an overhead photo of an open box, twelve spaces, and treats that drop into it.
   A bun or a square takes one space, a whole mini cake takes four. Used on the homepage and the pre-order page.
   const b = BKQBox(el,{onTake(id){…}}); b.set({cinnamon:3,'mini-carrot':1}); b.drop('cinnamon', fromElement) */
window.BKQBox=(el,opt={})=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,COLS=4,ROWS=3,EZ='cubic-bezier(.22,1,.36,1)';
el.classList.add('bx');
el.innerHTML='<div class="bx-shadow" aria-hidden="true"></div><img class="bx-base" src="assets/img/box.webp" alt="" width="1244" height="875" draggable="false"><div class="bx-in"></div><p class="bx-more" hidden></p>';
const inn=el.querySelector('.bx-in'),more=el.querySelector('.bx-more');
let list=[],uid=0;
const size=id=>BKQ.item(id)?.big?4:1;
/* whole cakes first along the top, then the small things in the order they were added */
const pack=()=>{const g=Array.from({length:ROWS},()=>Array(COLS).fill(0)),fit=(w)=>{for(let y=0;y+w<=ROWS;y++)for(let x=0;x+w<=COLS;x++){let ok=1;for(let j=0;j<w;j++)for(let i=0;i<w;i++)if(g[y+j][x+i])ok=0;if(ok){for(let j=0;j<w;j++)for(let i=0;i<w;i++)g[y+j][x+i]=1;return[x,y]}}return null};
  const at=new Map();list.filter(t=>size(t.id)===4).forEach(t=>at.set(t,fit(2)));list.filter(t=>size(t.id)===1).forEach(t=>at.set(t,fit(1)));return at};
const square=id=>/chew|brown|biscuit|focaccia|pudding/.test(id);
const make=t=>{const m=BKQ.item(t.id),b=document.createElement('button');b.type='button';b.className='bx-it';b.setAttribute('aria-label','Take out 1 '+BKQ.low(BKQ.name(m,1)));
  t.r=square(t.id)?(Math.random()*8-4):Math.random()*360;b.innerHTML=`<img src="${BKQ.src(m)}" alt="" draggable="false" style="--r:${t.r.toFixed(1)}deg">`;
  if(opt.onTake)b.addEventListener('click',()=>opt.onTake(t.id));else{b.tabIndex=-1;b.disabled=true}t.el=b;inn.append(b)};
const lay=()=>{let hid=0;pack().forEach((p,t)=>{const w=size(t.id)===4?2:1;if(!p){hid++;t.el.hidden=true;return}t.el.hidden=false;t.el.style.cssText=`left:${p[0]*25}%;top:${p[1]*100/3}%;width:${w*25}%;height:${w*100/3}%`});
  more.hidden=!hid;more.textContent=`and ${hid} more`};
const enter=(t,from,delay=0)=>{if(RM||t.el.hidden)return;const im=t.el.firstChild,r=t.el.getBoundingClientRect();let x=0,y=-90,s=1.35;
  if(from){const f=from.getBoundingClientRect();x=f.left+f.width/2-(r.left+r.width/2);y=f.top+f.height/2-(r.top+r.height/2);s=Math.max(.3,f.width/r.width)}
  t.el.classList.add('fly');const end=`rotate(${t.r}deg)`;
  im.animate([{transform:`translate(${x}px,${y}px) scale(${s}) rotate(${t.r-50}deg)`,opacity:from?1:0,filter:'drop-shadow(0 30px 22px rgba(58,29,36,.34))'},{transform:`translate(0,0) scale(1.05) ${end}`,opacity:1,offset:.74},{transform:end,opacity:1}],{duration:from?620:760,delay,easing:EZ,fill:'backwards'}).onfinish=()=>t.el.classList.remove('fly');
  el.querySelector('.bx-base').animate([{transform:'none'},{transform:'translateY(3px) scale(.997)',offset:.35},{transform:'none'}],{duration:420,delay:delay+(from?380:480),easing:EZ})};
const api={
  used:()=>list.reduce((n,t)=>n+size(t.id),0),cells:COLS*ROWS,
  fits:id=>{const t={id};list.push(t);const p=pack(),ok=[...p.values()].every(Boolean);list.pop();return ok},
  counts:()=>list.reduce((o,t)=>(o[t.id]=(o[t.id]||0)+1,o),{}),
  drop(id,from){const t={id,k:uid++};list.push(t);make(t);lay();enter(t,from)},
  take(id){for(let i=list.length-1;i>=0;i--)if(list[i].id===id){const t=list.splice(i,1)[0];lay();const e=t.el;if(RM||e.hidden){e.remove();return}e.classList.add('gone');e.tabIndex=-1;e.firstChild.animate([{transform:`rotate(${t.r}deg)`,opacity:1},{transform:`translateY(-34px) scale(1.12) rotate(${t.r+18}deg)`,opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove();return}},
  /* order: an array of ids, dropped one after another */
  fill(ids,step=95,delay=0){ids.forEach((id,i)=>{const t={id,k:uid++};list.push(t);make(t)});lay();list.slice(-ids.length).forEach((t,i)=>enter(t,null,delay+i*step))},
  /* match a set of quantities, changing only what is different */
  set(q,from){const have=api.counts();Object.keys(have).forEach(id=>{for(let n=have[id];n>(q[id]||0);n--)api.take(id)});Object.keys(q).forEach(id=>{for(let n=have[id]||0;n<q[id]&&list.length<60;n++)api.drop(id,from)})},
  clear(){Object.keys(api.counts()).forEach(id=>{while(api.counts()[id])api.take(id)})}};
return api};
