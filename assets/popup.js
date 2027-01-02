/* Pop-ups Jackie makes in the dashboard: news and offers, or how pre-ordering works. The list is "pops" in content.js.
   Only one shows on a page, the first in her order that fits. It never comes up while someone is typing.
   ?pop=ID on the address shows that one no matter what, so she can try it. */
window.BKQPop=(()=>{
const EDIT=parent!==self&&/[?&]edit\b/.test(location.search),PAGE=/\/order(\.html)?$/.test(location.pathname)?'order':'home',FORCE=new URLSearchParams(location.search).get('pop');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,esc=BKQ.esc,KEY='bkq-pop-seen';
const LINK={order:()=>'/order',menu:()=>'/#menu',cakes:()=>'/#mini',catering:()=>'/#catering',visit:()=>'/#visit',call:()=>'tel:'+BKQC.tel(),ig:()=>BKQC.get('ig'),url:p=>/^https:\/\//.test(p.url||'')?p.url:'',close:()=>''};
/* a changed pop-up counts as a new one */
const ver=p=>{let h=0;for(const c of[p.title,p.text,(p.steps||[]).join(),p.btn,p.pic].join('|'))h=(h*31+c.charCodeAt(0))|0;return h};
const seen=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const mark=p=>{try{const s=seen();s[p.id]={v:ver(p),d:BKQ.now().iso};localStorage.setItem(KEY,JSON.stringify(s));sessionStorage.setItem(KEY+p.id,ver(p))}catch(e){}};
const fresh=p=>{const s=seen()[p.id];if(!s||s.v!==ver(p))return true;if(p.often==='once')return false;if(p.often==='day')return s.d!==BKQ.now().iso;try{return sessionStorage.getItem(KEY+p.id)!==String(ver(p))}catch(e){return false}};
const inDates=p=>{const t=BKQ.now().iso;return!(p.from&&t<p.from)&&!(p.to&&t>p.to)};
const fits=p=>!p.off&&p.title&&(p.page==='both'||p.page===PAGE)&&inDates(p);
let el=null,back=null,shown='';
const html=p=>{const pic=p.pic?`<div class="pu-pic"><img alt=""></div>`:'',go=(LINK[p.go]||LINK.close)(p),st=(p.steps||[]).filter(Boolean),ext=/^https:/.test(go);
  return`<div class="pu-card" role="dialog" ${p.size==='corner'?'':'aria-modal="true" '}aria-labelledby="pu-t" tabindex="-1" data-e="pops" data-item="${esc(p.id)}"><button type="button" class="pu-x" aria-label="Close">&times;</button>${pic}<div class="pu-in">${p.pic?'':`<img class="pu-logo" src="assets/img/logo-crown${p.color==='ganache'?'':'-ink'}.webp" alt="" width="380" height="355">`}<h2 id="pu-t" data-pk="title">${esc(p.title).replace(/[^\s-]+-[^\s-]+/g,w=>w.length<13?`<span class="pu-w">${w}</span>`:w)}</h2>${p.text?`<p data-pk="text">${esc(p.text)}</p>`:''}${st.length?`<ol>${st.map(s=>`<li><span>${esc(s)}</span></li>`).join('')}</ol>`:''}${p.btn?go?`<a class="btn pu-b" data-pk="btn" href="${esc(go)}"${ext?' target="_blank" rel="noopener"':''}>${esc(p.btn)}</a>`:`<button type="button" class="btn pu-b" data-pk="btn" data-close>${esc(p.btn)}</button>`:''}</div></div>`};
const cls=p=>`pu pu-${p.size==='corner'?'corner':'mid'} pu-${['rose','sugar','ganache','paper'].includes(p.color)?p.color:'rose'}${p.pic?` pu-has pu-${['top','side','back'].includes(p.lay)?p.lay:'top'}`:''}`;
const close=()=>{if(!el)return;const e=el;el=null;shown='';document.removeEventListener('keydown',keys,true);document.documentElement.classList.remove('pu-lock');e.classList.remove('on');setTimeout(()=>e.remove(),RM?0:420);back&&back.focus&&back.focus({preventScroll:true});back=null};
const keys=e=>{if(!el)return;if(e.key==='Escape'){e.stopPropagation();close();return}if(e.key!=='Tab'||el.classList.contains('pu-corner'))return;const f=[...el.querySelectorAll('button,a[href]')],i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}};
const show=p=>{const same=shown===p.id;if(!same){el&&el.remove();el=document.createElement('div');document.body.append(el)}shown=p.id;const on=same&&el.classList.contains('on');el.className=cls(p)+(on?' on':'');el.innerHTML=html(p);const im=el.querySelector('.pu-pic img');if(im)BKQC.set(im,'src',p.pic);
  if(EDIT){void el.offsetWidth;el.classList.add('on');return}
  const mid=p.size!=='corner';back=document.activeElement;if(mid)document.documentElement.classList.add('pu-lock');document.addEventListener('keydown',keys,true);el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.pu-x,[data-close]'))close();else if(e.target.closest('a'))setTimeout(close,60)});{const c=el.querySelector('.pu-card');/* a pull down with a finger closes it */
    window.BKQM&&BKQM.sheet(c,{close:()=>{c.style.transition='transform .34s cubic-bezier(.3,.2,.6,1),opacity .3s';c.style.transform='translateY(100vh)';close()}})}void el.offsetWidth;el.classList.add('on');if(mid)el.querySelector('.pu-card').focus({preventScroll:true});mark(p)};
/* wait while someone is typing, or has the phone menu open */
const busy=()=>/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')||document.querySelector('.sheet.on');
const soon=(p,ms)=>setTimeout(function go(){busy()?setTimeout(go,1500):el||show(p)},ms);
const start=()=>{const L=BKQC.get('pops')||[];if(FORCE){const p=L.find(x=>x.id===FORCE);p&&soon(p,500);return}const p=L.find(x=>fits(x)&&fresh(x));if(!p)return;
  if(p.when==='wait')soon(p,8000);else if(p.when==='scroll'){const f=()=>{if(scrollY<(document.documentElement.scrollHeight-innerHeight)*.3)return;removeEventListener('scroll',f);soon(p,0)};addEventListener('scroll',f,{passive:true})}else soon(p,1200)};
if(EDIT)addEventListener('bkq-drawn',()=>{const p=(BKQC.get('pops')||[]).find(x=>x.id===window.BKQ_POP);if(p)show(p);else if(el){el.remove();el=null;shown=''}});else start();
return{show,close,fits,PAGE};
})();
