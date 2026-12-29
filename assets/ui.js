/* Shared finishing touches for every ButterKreme Queen page:
   button labels that roll on hover, late images that fade in instead of popping, a header that takes the
   colour of the section under it, a short fade when moving between pages, and the footer name sized to the width. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* rolling labels: the visible copy slides up and an identical copy (hidden from screen readers) slides in */
const roll=b=>{if(!b||RM||b.querySelector('.bl,.spinner')||b.children.length)return;const t=b.textContent.trim();if(!t)return;
  const w=document.createElement('span'),a=document.createElement('span'),c=document.createElement('span');
  w.className='bl';a.textContent=t;c.textContent=t;c.setAttribute('aria-hidden','true');w.append(a,c);b.textContent='';b.append(w)};
window.bkqRoll=roll;
$$('.btn').forEach(roll);

/* images that arrive late fade in */
document.documentElement.classList.add('lz');
$$('img[loading=lazy]').forEach(i=>{if(i.closest('.tile,.tt-spin')||(i.complete&&i.naturalWidth))return;
  i.classList.add('lazy');const done=()=>i.classList.add('in');i.addEventListener('load',done,{once:true});i.addEventListener('error',done,{once:true})});

/* header: solid once you scroll, tinted to match the section beneath it */
const bar=document.getElementById('top-bar'),meta=document.querySelector('meta[name=theme-color]'),tones=$$('[data-tone]');
let cur='',tk=false;
const upd=()=>{tk=false;if(!bar)return;bar.classList.toggle('solid',scrollY>24);
  const y=bar.offsetHeight;let t='252,247,245';for(const s of tones){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)t=s.dataset.tone}
  if(t!==cur){cur=t;bar.style.setProperty('--tone',t);if(meta&&scrollY>24)meta.content=`rgb(${t})`}};
addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});upd();

/* moving to another page: a short fade, never stuck faded when coming back */
$$('a[href]').forEach(a=>{let u;try{u=new URL(a.getAttribute('href'),location.href)}catch(e){return}
  if(u.origin!==location.origin||a.target||a.hasAttribute('download'))return;
  if(u.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')===location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')&&u.hash)return;
  if('onpagereveal'in window)return;/* the browser moves between our pages by itself (motion.css) */
  a.addEventListener('click',e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||RM)return;
    e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>{location.href=a.href},280)})});
addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* the footer name fills the width exactly */
const fm=document.querySelector('.foot-mark');
const fit=()=>{if(!fm)return;fm.style.fontSize='';const k=fm.clientWidth/fm.scrollWidth;if(k<1||k>1.01)fm.style.fontSize=(parseFloat(getComputedStyle(fm).fontSize)*k*.995)+'px'};
(document.fonts?document.fonts.ready:Promise.resolve()).then(fit);addEventListener('resize',fit);addEventListener('load',fit);
})();
