/* ButterKreme Queen cake drawings, shared by the website hero (same art as the order page) */
window.BKQCakes=(()=>{const CK={art:null,text:''};
function drawStamp(x,o){const s=o.s,cx=o.x,cy=o.y;x.save();x.translate(cx,cy);x.lineJoin=x.lineCap='round';
  if(o.k==='cherry'){x.strokeStyle='#3d5a2a';x.lineWidth=s*.08;x.beginPath();x.moveTo(0,-s*.18);x.quadraticCurveTo(s*.1,-s*.5,s*.32,-s*.5);x.stroke();x.fillStyle='#c41e3a';x.beginPath();x.arc(0,s*.05,s*.3,0,7);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(-s*.1,-s*.05,s*.08,0,7);x.fill()}
  else if(o.k==='bow'){x.fillStyle=o.c;x.strokeStyle='rgba(61,33,38,.35)';x.lineWidth=s*.04;[[-1],[1]].forEach(([d])=>{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(d*s*.25,-s*.38,d*s*.55,-s*.2,d*s*.48,0);x.bezierCurveTo(d*s*.55,s*.2,d*s*.25,s*.38,0,0);x.fill();x.stroke();x.beginPath();x.moveTo(d*s*.05,s*.05);x.lineTo(d*s*.22,s*.48);x.lineTo(d*s*.32,s*.4);x.closePath();x.fill();x.stroke()});x.beginPath();x.arc(0,0,s*.1,0,7);x.fill();x.stroke()}
  else if(o.k==='disco'){x.fillStyle='#cfd3d8';x.beginPath();x.arc(0,0,s*.36,0,7);x.fill();x.save();x.clip();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=s*.025;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(-s,i*s*.11);x.lineTo(s,i*s*.11);x.stroke();x.beginPath();x.ellipse(0,0,Math.abs(i)*s*.12,s*.4,0,0,7);x.stroke()}x.fillStyle='rgba(120,130,145,.35)';x.fillRect(0,0,s,s);x.restore();x.fillStyle='#fff';x.beginPath();x.arc(-s*.13,-s*.13,s*.06,0,7);x.fill()}
  else if(o.k==='flower'){x.fillStyle=o.c;for(let i=0;i<5;i++){const a=i/5*Math.PI*2;x.beginPath();x.ellipse(Math.cos(a)*s*.2,Math.sin(a)*s*.2,s*.17,s*.12,a,0,7);x.fill()}x.fillStyle='#f2c94c';x.beginPath();x.arc(0,0,s*.1,0,7);x.fill()}
  else if(o.k==='pearl'){x.fillStyle=o.c==='#cfa63b'||o.c==='#c0c4ca'?o.c:'#fffdf8';x.strokeStyle='rgba(61,33,38,.35)';x.lineWidth=Math.max(1,s*.03);x.beginPath();x.arc(0,0,s*.16,0,7);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(-s*.05,-s*.05,s*.05,0,7);x.fill()}
  else if(o.k==='heart'){x.fillStyle=o.c;x.beginPath();x.moveTo(0,s*.3);x.bezierCurveTo(-s*.45,0,-s*.3,-s*.35,0,-s*.12);x.bezierCurveTo(s*.3,-s*.35,s*.45,0,0,s*.3);x.fill()}
  else if(o.k==='butterfly'){x.fillStyle=o.c;x.strokeStyle='rgba(36,22,26,.45)';x.lineWidth=Math.max(1,s*.025);[-1,1].forEach(d=>{x.beginPath();x.ellipse(d*s*.2,-s*.12,s*.22,s*.16,d*-.5,0,7);x.fill();x.stroke();x.beginPath();x.ellipse(d*s*.16,s*.15,s*.14,s*.11,d*.5,0,7);x.fill();x.stroke()});x.fillStyle='#24161a';x.beginPath();x.ellipse(0,0,s*.035,s*.26,0,0,7);x.fill()}
  else if(o.k==='crown'){x.fillStyle=o.c==='#ffffff'?'#cfa63b':o.c;x.strokeStyle='rgba(36,22,26,.35)';x.lineWidth=Math.max(1,s*.03);x.beginPath();x.moveTo(-s*.36,s*.22);x.lineTo(-s*.4,-s*.2);x.lineTo(-s*.18,0);x.lineTo(0,-s*.3);x.lineTo(s*.18,0);x.lineTo(s*.4,-s*.2);x.lineTo(s*.36,s*.22);x.closePath();x.fill();x.stroke();x.fillStyle='#fffdf8';[-.4,0,.4].forEach(k=>{x.beginPath();x.arc(k*s*(k?1:1),k?-s*.22:-s*.32,s*.05,0,7);x.fill()})}
  x.restore()}
const shade=(c,a)=>{const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=v=>Math.max(0,Math.min(255,Math.round(v+a)));return `rgb(${f(r)},${f(g)},${f(b)})`};
const paintOps=(x,W,H,ops,sel,clr=true)=>{if(clr)x.clearRect(0,0,W,H);ops.forEach((o,i)=>{
  if(o.t==='stamp'){drawStamp(x,{...o,x:o.x*W,y:o.y*H,s:o.s*W});if(i===sel){x.save();x.strokeStyle='#8f3142';x.setLineDash([4,4]);x.lineWidth=1.5;x.beginPath();x.arc(o.x*W,o.y*H,o.s*W*.6,0,7);x.stroke();x.restore()}return}
  const P=o.p.map(([a,b])=>[a*W,b*H]),w=o.s*W;if(!P.length)return;x.lineCap=x.lineJoin='round';
  const path=(dy=0)=>{x.beginPath();x.moveTo(P[0][0],P[0][1]+dy);for(let k=1;k<P.length;k++){const m=[(P[k-1][0]+P[k][0])/2,(P[k-1][1]+P[k][1])/2+dy];x.quadraticCurveTo(P[k-1][0],P[k-1][1]+dy,m[0],m[1])}x.lineTo(P[P.length-1][0]+.01,P[P.length-1][1]+dy)};
  if(o.t==='frost'){x.strokeStyle=shade(o.c,-28);x.lineWidth=w+2;path(1.5);x.stroke();x.strokeStyle=o.c;x.lineWidth=w;path();x.stroke();x.strokeStyle='rgba(255,255,255,.32)';x.lineWidth=w*.35;path(-w*.18);x.stroke()}
  else if(o.t==='line'){x.strokeStyle=o.c;x.lineWidth=Math.max(1.4,w*.32);path();x.stroke()}
  else{const gap=w*.62;let acc=gap,pts=[P[0]];for(let k=1;k<P.length;k++){let [x0,y0]=P[k-1];const [x1,y1]=P[k];let d=Math.hypot(x1-x0,y1-y0);while(acc+d>=gap&&d>0){const t=(gap-acc)/d;x0+=(x1-x0)*t;y0+=(y1-y0)*t;pts.push([x0,y0]);d=Math.hypot(x1-x0,y1-y0);acc=0}acc+=d}
    pts.forEach(([px,py],j)=>{const r=w*.62,rot=j*.6;x.save();x.translate(px,py);x.rotate(rot);x.fillStyle=shade(o.c,-30);x.beginPath();for(let q=0;q<16;q++){const a=q/16*Math.PI*2,rr=q%2?r*.72:r;x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr+1.2)}x.fill();x.fillStyle=o.c;x.beginPath();for(let q=0;q<16;q++){const a=q/16*Math.PI*2,rr=q%2?r*.7:r*.97;x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.fill();
      x.strokeStyle=shade(o.c,-38);x.globalAlpha=.55;x.lineWidth=Math.max(.8,r*.09);for(let q=0;q<8;q++){const a=q/8*Math.PI*2;x.beginPath();x.moveTo(Math.cos(a)*r*.22,Math.sin(a)*r*.22);x.lineTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8);x.stroke()}x.globalAlpha=1;x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(-r*.25,-r*.3,r*.16,0,7);x.fill();x.restore()})}});};
const heartPath=(x,W)=>{const c=W/2;x.beginPath();x.moveTo(c,W*.86);x.bezierCurveTo(W*.08,W*.6,W*.04,W*.36,W*.14,W*.24);x.bezierCurveTo(W*.26,W*.08,W*.44,W*.12,c,W*.27);x.bezierCurveTo(W*.56,W*.12,W*.74,W*.08,W*.86,W*.24);x.bezierCurveTo(W*.96,W*.36,W*.92,W*.6,c,W*.86);x.closePath()};
const cakeTop=(x,W)=>{const a=CK.art,round=a.shape==='Round';x.save();
  x.fillStyle='rgba(36,22,26,.08)';x.beginPath();x.ellipse(W/2,W*.53,W*.45,W*.45,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(W/2,W/2,W*.46,0,7);x.fill();x.strokeStyle='#eadfe2';x.lineWidth=W*.004;x.stroke();
  const sh=()=>{if(round){x.beginPath();x.arc(W/2,W/2,W*.38,0,7)}else heartPath(x,W)};
  x.fillStyle=shade(a.base,-26);x.save();x.translate(0,W*.012);sh();x.fill();x.restore();
  x.fillStyle=a.base;sh();x.fill();
  const g=x.createRadialGradient(W*.38,W*.34,W*.02,W/2,W/2,W*.45);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;sh();x.fill();
  if(CK.text){x.fillStyle=a.base==='#6a3f28'?'#fffaf3':'#9e3b4d';x.textAlign='center';x.textBaseline='middle';let fs=W*.11;x.font=`700 ${fs}px Caveat, cursive`;while(x.measureText(CK.text).width>W*.56&&fs>W*.05){fs-=2;x.font=`700 ${fs}px Caveat, cursive`}x.fillText(CK.text,W/2,W*.5)}
  x.restore()};
const draw=(x,W,art,text)=>{CK.art=art;CK.text=text||'';x.clearRect(0,0,W,W);cakeTop(x,W);paintOps(x,W,W,art.ops,-1,false)};
return{draw}})();
