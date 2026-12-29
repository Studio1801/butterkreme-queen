/* Only loaded inside the dashboard's Website tab. The page stays the real page, but tapping a part opens it in the editor
   instead of doing what it normally does. Talks to the dashboard with postMessage, and only on this same site. */
(()=>{
const N={today:'Today’s message',hours:'Opening hours',hero:'Top of the page',vids:'Videos',rev:'Reviews',bakes:'What we bake',pre:'Pre-order sign',menu:'Menu',mini:'Celebration cakes',catering:'Catering',faq:'FAQ',visit:'Visit and contact',pops:'Pop-ups'};
const F={'hero.text':'these words','hero.btn':'this button','vid.title':'this title','rev.title':'this title','rev.line':'your rating','rev.r':'your rating','rev.n':'your rating','bake.title':'this title','bake.text':'these words','pre.title':'this title','pre.text':'these words','pre.btn':'this button','menu.title':'this title','menu.text':'these words','menu.note':'these words','cake.title':'this title','cake.text':'these words','cake.btn':'this button','cake.pic':'this picture','cater.title':'this title','cater.text':'these words','cater.fine':'these words',call:'your number',phone:'your number',email:'your email',addr:'your address','addr.short':'your address','faq.title':'this title','visit.title':'this title','visit.fine':'these words',follow:'your links'};
const I={vids:'this video',rev:'this review',bakes:'this panel',menu:'this item',catering:'this item',pops:'this pop-up',faq:'this question'};
const css=document.createElement('style');css.textContent=`
html{scroll-behavior:auto!important;scrollbar-width:none}html::-webkit-scrollbar{display:none}
/* the see-through header spills over the round corners of the phone in the preview, so here it is solid */
.bkq-edit .top{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.bkq-edit .top.solid{background-color:rgb(var(--tone))}body.home{cursor:default}
.bkq-edit a,.bkq-edit button,.bkq-edit .tt,.bkq-edit input{cursor:pointer!important}
.bkq-edit .map iframe{pointer-events:none}
.bkq-edit[data-on=rev][data-one] .rwall.shut{height:auto;-webkit-mask:none;mask:none}
#edBox{position:fixed;z-index:9999;pointer-events:none;border-radius:14px;box-shadow:0 0 0 3px #a86700,0 0 0 9999px rgba(46,26,31,0);opacity:0;transition:opacity .15s,left .18s cubic-bezier(.22,1,.36,1),top .18s cubic-bezier(.22,1,.36,1),width .18s cubic-bezier(.22,1,.36,1),height .18s cubic-bezier(.22,1,.36,1)}
#edBox.on{opacity:1}#edBox.big{box-shadow:inset 0 0 0 4px #a86700;border-radius:0}
#edBox b{position:absolute;left:0;top:-46px;white-space:nowrap;background:#a86700;color:#fff;font:600 19px/1 Figtree,sans-serif;padding:11px 16px;border-radius:12px}#edBox.big b{left:20px;top:20px}#edBox.under b{top:auto;bottom:-46px}
#edBox.hit{animation:edhit 1.5s ease-out}@keyframes edhit{0%,55%{box-shadow:0 0 0 5px #a86700,0 0 0 14px rgba(168,103,0,.28)}}`;document.head.append(css);
const H=document.documentElement;H.classList.add('bkq-edit');
/* the computer in the preview is as wide as a real one but the window is taller, so parts that fill the screen use a real computer's height */
const tall=()=>innerWidth>1000?H.style.setProperty('--vh','8px'):H.style.removeProperty('--vh');tall();addEventListener('resize',tall);
/* the first answer starts open on a computer and closed on a phone, also when she switches the preview from one to the other */
matchMedia('(max-width:860px)').addEventListener('change',e=>document.querySelectorAll('#faqs details').forEach((d,i)=>{d.open=!i&&!e.matches}));
const box=document.createElement('div');box.id='edBox';box.innerHTML='<b></b>';document.body.append(box);
const post=o=>parent.postMessage({bkq:'edit',...o},location.origin);
/* what is under the pointer: the words or picture first, then the video, review or panel, then the whole part */
const look=t=>{if(!t||!t.closest)return null;const s=t.closest('[data-e]');if(!s){const h=t.closest('.top,.sheet');return h?{sec:'hero',el:document.getElementById('hero'),big:1}:null}
  const sec=s.dataset.e,it=t.closest('[data-item]'),f=t.closest('[data-c],[data-f]'),k=f&&(f.dataset.f||f.dataset.c),ck=t.closest('[data-cake]')||t.closest('.tt-wrap');
  const po=sec==='menu'&&t.closest('.row[data-m]:not([data-item])');if(po)return{sec:'preitem',el:po,n:'pre-orders under Menu Items'};
  if(it&&I[sec])return{sec,item:it.dataset.item,key:(t.closest('[data-pk]')||{dataset:{}}).dataset.pk,el:it,n:I[sec]};
  if(ck)return{sec:'hero',key:'hero.pics',el:ck,n:'these pictures'};
  if(f&&F[k]&&s.contains(f))return{sec:/^(phone|call|email|addr|follow)/.test(k)?'visit':sec,key:k,el:f,n:F[k]};
  return{sec,el:s,big:s.matches('section')}};
const show=x=>{if(!x){box.classList.remove('on');return}const r=x.el.getBoundingClientRect(),p=x.big?0:8,b=box.style;b.left=r.left-p+'px';b.top=r.top-p+'px';b.width=r.width+2*p+'px';b.height=r.height+2*p+'px';
  box.classList.toggle('big',!!x.big);box.classList.toggle('under',!x.big&&r.top<70);box.firstChild.textContent=x.n?`Change ${x.n}`:`Change ${N[x.sec].charAt(0).toLowerCase()+N[x.sec].slice(1)}`;box.classList.add('on')};
let last=null;
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const x=look(e.target);if(!x!==!last||x&&x.el!==last.el){last=x;box.classList.remove('hit');show(x)}},{passive:true});
document.addEventListener('pointerleave',()=>{last=null;show(null)});
addEventListener('scroll',()=>{if(box.classList.contains('hit'))return;last=null;show(null)},{passive:true,capture:true});
/* nothing on the page does its usual thing in here */
['click','submit','keydown'].forEach(t=>addEventListener(t,e=>{if(t==='keydown'&&!/^(Enter| )$/.test(e.key))return;if(t==='click'&&e.target.closest('.vids-nav button,.rctl button,.rall,#rBtn,#fqB,#cats'))return;e.preventDefault();e.stopImmediatePropagation();if(t!=='click')return;const x=look(e.target);if(x){ask(x.sec,x.item);show(x)}if(x)post({sec:x.sec,item:x.item||'',key:x.key||''})},true));
addEventListener('pointerdown',e=>{if(e.target.closest('.tt'))e.stopImmediatePropagation()},true);
/* the dashboard opened a part: bring it into view and point at it */
/* the question she is changing is open, so she sees its answer */
const ask=(sec,item)=>{const d=sec==='faq'&&item&&document.querySelector(`#faqs [data-item="${CSS.escape(item)}"]`);if(d){d.open=true;if(!d.offsetParent)document.getElementById('faqs').classList.remove('some'),document.getElementById('fqB').hidden=true}};
let ht;const go=({sec,item,key,quiet})=>{clearTimeout(ht);box.classList.remove('hit','on');H.dataset.on=sec||'';H.toggleAttribute('data-one',!!item);if(!sec)return;ask(sec,item);const s=[...document.querySelectorAll(`[data-e="${sec}"]`)].filter(e=>!e.hidden&&e.offsetParent!==null),host=s.find(e=>e.matches('section'))||s[0];if(!host)return;
  const el=item&&document.querySelector(`[data-e="${sec}"] [data-item="${CSS.escape(item)}"]`)||key==='hero.pics'&&document.querySelector('.tt-wrap')||key&&[...document.querySelectorAll(`[data-c="${key}"],[data-f="${key}"]`)].find(e=>e.offsetParent!==null&&!e.closest('.top,.sheet'))||host,sm=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
  if(item&&sec==='vids'){const t=el.parentElement;t.scrollTo({left:el.offsetLeft-t.clientWidth/2+el.offsetWidth/2,behavior:sm})}
  const r=el.getBoundingClientRect(),y=scrollY+r.top,big=r.height>innerHeight*.72;if(!quiet||r.top<80||r.bottom>innerHeight)scrollTo({top:sec==='hero'&&!item?0:big?y-20:y-(innerHeight-r.height)/2,behavior:sm});
  clearTimeout(ht);if(quiet)return;let ly=-1,still=0,n=0;const wait=()=>{const q=el.getBoundingClientRect().top;still=Math.abs(q-ly)<1?still+1:0;ly=q;if(still<3&&n++<30){ht=setTimeout(wait,60);return}const whole=el===host&&el.matches('section');show({sec,el,big:whole,n:item?I[sec]:F[key]});box.classList.add('hit');ht=setTimeout(()=>{box.classList.remove('hit','on')},1500)};wait()};
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.bkq==='go')go(e.data)});
/* the outline goes away when what it was around has changed */
addEventListener('bkq-drawn',()=>{if(last&&!box.classList.contains('hit')){last=null;show(null)}});
post({ready:1});
})();
