/* What changed between two versions of something saved, as a short list, and how to put that list onto another version.
   The dashboard sends only what Jackie changed, so two devices don't wipe out each other's work. Used by the dashboard and by the server.
   A change is [path, value], or [path] when something was removed. In a list of things that have an id (menu items, questions, pop-ups),
   a step in the path is {id:'…'}, and [path + '@order', ids] says which are in it and in what order. */
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.BKQSync=make()})(typeof self!=='undefined'?self:this,function(){
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const list=a=>Array.isArray(a)&&a.length>0&&a.every(x=>obj(x)&&typeof x.id==='string'&&x.id)&&new Set(a.map(x=>x.id)).size===a.length;
const same=(a,b)=>{if(a===b)return true;if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>same(x,b[i]));if(!obj(a)||!obj(b))return false;const k=Object.keys(a).filter(x=>a[x]!==undefined),l=Object.keys(b).filter(x=>b[x]!==undefined);return k.length===l.length&&k.every(x=>own(b,x)&&same(a[x],b[x]))};
const diff=(a,b,p=[],out=[])=>{
  if(same(a,b))return out;
  if(obj(a)&&obj(b)){Object.keys(a).forEach(k=>{if(a[k]!==undefined&&(!own(b,k)||b[k]===undefined))out.push([[...p,k]])});Object.keys(b).forEach(k=>{if(b[k]!==undefined){if(own(a,k)&&a[k]!==undefined)diff(a[k],b[k],[...p,k],out);else out.push([[...p,k],b[k]])}});return out}
  if(list(a)&&list(b)){const A=new Map(a.map(x=>[x.id,x]));b.forEach(x=>A.has(x.id)?diff(A.get(x.id),x,[...p,{id:x.id}],out):out.push([[...p,{id:x.id}],x]));const B=new Set(b.map(x=>x.id));a.forEach(x=>B.has(x.id)||out.push([[...p,{id:x.id}]]));const i=a.map(x=>x.id),j=b.map(x=>x.id);if(!same(i,j))out.push([[...p,'@order'],j]);return out}
  out.push([p,b]);return out};
const BAD=new Set(['__proto__','constructor','prototype']);
const put=(doc,op)=>{const[p,v]=op,gone=op.length<2;if(!p.length)return gone?{}:v;let o=doc;
  for(let i=0;i<p.length;i++){const k=p[i],end=i===p.length-1;
    if(k&&typeof k==='object'){if(!Array.isArray(o))return doc;const n=o.findIndex(x=>x&&x.id===k.id);if(end){if(gone){if(n>=0)o.splice(n,1)}else if(n>=0)o[n]=v;else o.push(v);return doc}if(n<0)return doc;o=o[n];continue}
    if(k==='@order'&&Array.isArray(o)){const at=new Map(v.map((x,n)=>[x,n]));o.sort((x,y)=>(at.has(x.id)?at.get(x.id):1e6)-(at.has(y.id)?at.get(y.id):1e6));return doc}
    if(BAD.has(String(k))||!obj(o))return doc;
    if(end){if(gone)delete o[k];else o[k]=v;return doc}
    if(!own(o,k)||typeof o[k]!=='object'||o[k]===null){if(gone)return doc;o[k]=p[i+1]&&typeof p[i+1]==='object'?[]:{}}o=o[k]}
  return doc};
const apply=(doc,ops)=>ops.reduce(put,JSON.parse(JSON.stringify(doc||{})));
/* only what Jackie can change about an order is ours. The rest always comes from Square */
const EDIT=['day','name','phone','who','note','st','ok','log'];
const edits=(L,raw)=>{const R=new Map(raw.map(o=>[o.id,o])),out={};L.forEach(o=>{const r=R.get(o.id);if(!r)return;const e={};EDIT.forEach(k=>{if(k==='st'&&o.refunded)return;if(!same(o[k],r[k])&&!(o[k]===undefined&&r[k]===undefined))e[k]=o[k]===undefined?null:o[k]});if(Object.keys(e).length)out[o.id]=e});return out};
const edited=(raw,E)=>raw.map(o=>{const e=(E||{})[o.id];if(!e)return o;const x={...o};EDIT.forEach(k=>{if(own(e,k)&&!(k==='st'&&o.refunded)){if(e[k]===null)delete x[k];else x[k]=e[k]}});return x});
return{same,diff,apply,edits,edited}});
