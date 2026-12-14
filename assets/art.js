/* ButterKreme Queen product photos (cut-outs on transparent backgrounds in assets/img).
   AI-generated stand-ins in Jackie's style, modelled on her own posts; swap in her real photos at launch, same file names.
   BKQArt.svg(key,label) keeps its old name so callers don't change; it now returns an <img>. */
window.BKQArt=(()=>{
const IMG={
  slice:{src:'assets/img/slice.webp',w:640,h:820,alt:'Tall slice of red velvet layer cake with cream cheese frosting'},
  cinnamon:{src:'assets/img/cinnamon.webp',w:820,h:749,alt:'Cinnamon bun covered in thick white icing'},
  chewies:{src:'assets/img/chewies.webp',w:731,h:820,alt:'Stack of a red velvet chewie, a Charleston chewie, a brownie and a chocolate chunk cookie'},
  biscuit:{src:'assets/img/biscuit.webp',w:820,h:682,alt:'Square bacon jalapeño cheddar biscuits, one pulled open'}};
const img=(k,label)=>{const m=IMG[k];if(!m)return'';const alt=label===''?'':(label||m.alt);
  return `<img class="obj obj-${k}" src="${m.src}" width="${m.w}" height="${m.h}" alt="${alt}" loading="lazy" decoding="async" draggable="false">`};
return{svg:img,img,IMG}})();
