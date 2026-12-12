/* ButterKreme Queen product drawings (side views, built as layers so they can open up).
   Stand-ins until Jackie's own cut-out photos go in assets/img. */
window.BKQArt=(()=>{
const g=(i,inner)=>`<g class="ly" style="--i:${i}">${inner}</g>`;
const dots=(n,x0,x1,y0,y1,c,r=2.4,seed=1)=>{let s='',q=seed*9301;for(let i=0;i<n;i++){q=(q*9301+49297)%233280;const a=q/233280;q=(q*9301+49297)%233280;const b=q/233280;s+=`<circle cx="${(x0+(x1-x0)*a).toFixed(1)}" cy="${(y0+(y1-y0)*b).toFixed(1)}" r="${r}" fill="${c}"/>`}return s};
const wave=(x0,x1,y,amp,n)=>{let d=`M${x0} ${y}`;const w=(x1-x0)/n;for(let i=0;i<n;i++){d+=` q${w/2} ${i%2?amp:-amp} ${w} 0`}return d};
const crown=(cx,cy,s,c='#e0b04a')=>`<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-30 -6 -16 8 0 -18 16 8 30 -6 24 22H-24Z" fill="${c}" stroke="#2e1a1f" stroke-width="3" stroke-linejoin="round"/><circle cx="-30" cy="-8" r="5" fill="#fbefe0" stroke="#2e1a1f" stroke-width="2.5"/><circle cx="0" cy="-20" r="5" fill="#fbefe0" stroke="#2e1a1f" stroke-width="2.5"/><circle cx="30" cy="-8" r="5" fill="#fbefe0" stroke="#2e1a1f" stroke-width="2.5"/></g>`;
const ink='stroke="#2e1a1f" stroke-width="3" stroke-linejoin="round"';

const ART={
slice:()=>[
  g(0,`<g ${ink}><circle cx="200" cy="112" r="20" fill="#f6c6d0"/><circle cx="244" cy="112" r="20" fill="#f6c6d0"/><circle cx="288" cy="112" r="20" fill="#f6c6d0"/></g><g fill="none" stroke="#d9849a" stroke-width="3" stroke-linecap="round"><path d="M200 112m-10 0a10 10 0 1 1 10 10a6 6 0 1 1 4-8"/><path d="M244 112m-10 0a10 10 0 1 1 10 10a6 6 0 1 1 4-8"/><path d="M288 112m-10 0a10 10 0 1 1 10 10a6 6 0 1 1 4-8"/></g>${crown(244,74,.9)}`),
  g(1,`<path d="M150 150 ${wave(150,370,150,9,8).slice(9)} L370 178 L150 178Z" fill="#f7d3da" ${ink}/><path d="${wave(158,362,166,4,10)}" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`),
  g(2,`<rect x="150" y="178" width="220" height="62" fill="#f2d08f" ${ink}/>${dots(40,158,362,184,234,'#d9ad5c',2.2,3)}`),
  g(3,`<rect x="150" y="240" width="220" height="24" fill="#fdf1e4" ${ink}/><path d="${wave(156,364,252,4,12)}" fill="none" stroke="#d94f6a" stroke-width="5" stroke-linecap="round"/>`),
  g(4,`<rect x="150" y="264" width="220" height="62" fill="#f2d08f" ${ink}/>${dots(40,158,362,270,320,'#d9ad5c',2.2,7)}<rect x="150" y="178" width="10" height="148" fill="#f7d3da" opacity="0"/>`),
  g(5,`<ellipse cx="260" cy="340" rx="150" ry="16" fill="#fff" ${ink}/>${[...Array(14)].map((_,i)=>`<circle cx="${122+i*20}" cy="${348+(i%2)*2}" r="6" fill="#fff" stroke="#e0b04a" stroke-width="2"/>`).join('')}`)
],
cinnamon:()=>[
  g(0,`<path d="M150 150 C 165 108, 355 108, 370 150 C 360 162 352 178 346 166 C 338 152 330 174 322 160 C 310 140 300 170 290 156 C 280 142 268 176 258 158 C 246 140 236 170 226 156 C 214 140 200 178 190 160 C 180 144 166 168 150 150Z" fill="#fffaf2" ${ink}/>`),
  g(1,`<path d="M156 210 C 156 150, 364 150, 364 210Z" fill="#d99a5b" ${ink}/><path d="M260 196 m-6 0 a6 6 0 1 1 6 6 a 14 14 0 1 1 -14 -14 a 24 24 0 1 1 24 22" fill="none" stroke="#8a4a22" stroke-width="4" stroke-linecap="round"/>`),
  g(2,`<rect x="156" y="210" width="208" height="22" rx="4" fill="#8a4a22" ${ink}/>${dots(30,164,356,214,228,'#f3d7a8',1.8,5)}`),
  g(3,`<rect x="156" y="232" width="208" height="16" rx="4" fill="#f6d77a" ${ink}/>`),
  g(4,`<rect x="156" y="248" width="208" height="58" rx="10" fill="#e9b77e" ${ink}/><path d="M170 266 h180 M170 286 h180" stroke="#cf9455" stroke-width="3" stroke-linecap="round"/>`),
  g(5,`<path d="M146 306 H374 L358 346 H162Z" fill="#fbefe0" ${ink}/>${[...Array(10)].map((_,i)=>`<path d="M${170+i*20} 310 l-3 32" stroke="#d9c3a6" stroke-width="2"/>`).join('')}`)
],
chewies:()=>[
  g(0,`<rect x="176" y="96" width="168" height="44" rx="6" fill="#e2b062" ${ink}/><path d="M188 110 l20 8 l18 -10 l24 12 l22 -9 l26 10 l20 -8" fill="none" stroke="#fff2d6" stroke-width="3" stroke-linecap="round"/>`),
  g(1,`<rect x="160" y="146" width="200" height="40" rx="20" fill="#d39a58" ${ink}/>${dots(12,176,344,154,178,'#4a2a1c',5,2)}`),
  g(2,`<rect x="166" y="192" width="188" height="62" rx="4" fill="#4a2a1f" ${ink}/><path d="M176 204 l24 6 l26 -5 l30 7 l28 -6 l34 6" fill="none" stroke="#7a5040" stroke-width="3" stroke-linecap="round"/>`),
  g(3,`<rect x="160" y="260" width="200" height="40" rx="20" fill="#f3d9b0" ${ink}/>${['#e84f78','#4fa3e8','#f2c230','#7ac36a','#e84f78','#4fa3e8','#f2c230','#7ac36a','#e84f78','#4fa3e8'].map((c,i)=>`<rect x="${178+i*17}" y="${266+(i%3)*8}" width="9" height="4" rx="2" fill="${c}" transform="rotate(${(i*37)%60-30} ${182+i*17} ${268+(i%3)*8})"/>`).join('')}`),
  g(4,`<path d="M130 312 H390 L380 336 H140Z" fill="#fff" ${ink}/>`)
],
biscuit:()=>[
  g(0,`<path d="M164 160 C 164 96, 356 96, 356 160Z" fill="#e8b465" ${ink}/><path d="M184 128 q76 -34 152 0" fill="none" stroke="#c98a3a" stroke-width="4" stroke-linecap="round"/><path d="M200 146 h120" stroke="#f6d59a" stroke-width="3" stroke-linecap="round"/>`),
  g(1,`<path d="M156 160 H364 L360 172 C 350 188 344 172 336 182 C 326 194 318 174 306 184 C 294 194 286 174 274 184 C 262 194 252 172 240 184 C 228 196 220 174 208 184 C 196 194 188 174 176 182 C 166 188 160 176 156 172Z" fill="#f4a52a" ${ink}/>`),
  g(2,`<path d="${wave(162,358,202,7,8)}" fill="none" stroke="#2e1a1f" stroke-width="22" stroke-linecap="round"/><path d="${wave(162,358,202,7,8)}" fill="none" stroke="#b5483b" stroke-width="16" stroke-linecap="round"/><path d="${wave(166,354,203,6,8)}" fill="none" stroke="#f0c2b0" stroke-width="3"/>`),
  g(3,`${[180,222,264,306,342].map(x=>`<circle cx="${x}" cy="226" r="15" fill="#5d8a3a" ${ink}/><circle cx="${x}" cy="226" r="7" fill="#cfe3a0"/>`).join('')}`),
  g(4,`<path d="M164 244 H356 V290 C 356 306 164 306 164 290Z" fill="#e8b465" ${ink}/><path d="M184 262 h152 M190 280 h140" stroke="#f6d59a" stroke-width="3" stroke-linecap="round"/>`),
  g(5,`<ellipse cx="260" cy="320" rx="132" ry="14" fill="#fbefe0" ${ink}/>`)
]};
const svg=(k,label)=>`<svg class="obj" viewBox="110 40 300 320" role="img" aria-label="${label}">${ART[k]().join('')}</svg>`;
return{svg,crown}})();
