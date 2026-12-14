/* ==========================================================
   ARAU CARE — dwibahasa BM / EN
   Antara muka ditulis dalam BM; apabila EN dipilih, setiap teks
   yang dipaparkan (halaman, modal, toast, carta) diterjemah melalui
   kamus di bawah. Kandungan rasmi (seksyen halaman, pengumuman,
   artikel) menggunakan medan EN yang diisi pentadbir jika ada.
   Elemen bertanda [data-notr] dan .prose tidak diterjemah.
   ========================================================== */
const I18N_EN={};          /* diisi dalam i18n-en.js */
const I18N_RULES=[];       /* [regex, fungsi] untuk teks berubah-ubah */
(function(){
  if(LANG!=='en')return;
  const norm=s=>s.replace(/\s+/g,' ').trim();
  const tr=s=>{const k=norm(s);if(!k)return s;let v=I18N_EN[k];
    if(v===undefined)for(const [re,fn] of I18N_RULES){const m=k.match(re);if(m){v=typeof fn==='function'?fn(...m):k.replace(re,fn);if(v!==undefined)break}}
    if(v===undefined)return s;const lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0];return lead+v+trail};
  T=s=>tr(String(s));
  const skip=el=>!el||el.closest('script,style,textarea,.prose:not(.tr-ok),[data-notr]');
  const ATTRS=['placeholder','title','aria-label','alt'];
  function trNode(n){
    if(n.nodeType===3){if(!skip(n.parentElement)){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}return}
    if(n.nodeType!==1)return;if(skip(n)){if(n.matches&&n.matches('textarea'))trAttrs(n);return}
    const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,{acceptNode:t=>skip(t.parentElement)?2:1});let t;
    while(t=w.nextNode()){const v=tr(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v}
    [n,...n.querySelectorAll('[placeholder],[title],[aria-label],[alt]')].forEach(trAttrs);
  }
  function trAttrs(e){if(!e.closest||e.closest('script,style,[data-notr]'))return;ATTRS.forEach(a=>{const o=e.getAttribute(a);if(o){const v=tr(o);if(v!==o)e.setAttribute(a,v)}})}
  window.trNode=trNode;
  const start=()=>{trNode(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(trNode);else trNode(m.target)}})
    .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']})};
  /* tunggu kamus (i18n-en.js) dimuatkan dahulu */
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else setTimeout(start);
})();
