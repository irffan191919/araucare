/* ==========================================================
   ARAU CARE — core: utiliti, storan, keselamatan, UI, router
   ========================================================== */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
/* ---------- bahasa (BM / EN) ---------- */
let LANG=localStorage.getItem('araucare_lang')==='en'?'en':'bm';
let T=s=>s;                                   /* penterjemah antara muka — ditetapkan oleh i18n.js */
function setLang(l){localStorage.setItem('araucare_lang',l==='en'?'en':'bm');location.reload()}
const LV=(o,k)=>LANG==='en'&&o&&o[k+'En']?o[k+'En']:(o?o[k]:'');   /* kandungan dwibahasa: medan "<k>En" jika ada */
const enNote=(o,k='body')=>LANG==='en'&&o&&o[k]&&!o[k+'En']?'<p class="small muted" data-notr><i>This content is currently available in Bahasa Malaysia only.</i></p>':'';
const BULAN=LANG==='en'?['January','February','March','April','May','June','July','August','September','October','November','December']:['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
const HARI=LANG==='en'?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']:['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayStr=()=>ymd(new Date());
const nowISO=()=>new Date().toISOString();
const addDays=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return ymd(d)};
const toDate=s=>new Date(s&&s.length<=10?s+'T00:00':s);
const fmtD=s=>{if(!s)return'-';const d=toDate(s);if(isNaN(d))return s;return `${d.getDate()} ${BULAN[d.getMonth()].slice(0,3)} ${d.getFullYear()}`};
const fmtDL=s=>{if(!s)return'-';const d=toDate(s);return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`};
const fmtDT=s=>{if(!s)return'-';const d=new Date(s);return `${fmtD(ymd(d))}, ${pad(d.getHours())}:${pad(d.getMinutes())}`};
const debounce=(f,t=250)=>{let h;return(...a)=>{clearTimeout(h);h=setTimeout(()=>f(...a),t)}};
const initials=n=>String(n||'?').replace(/[\[\]]/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?';

/* ---------- markdown ringkas ---------- */
function md(t){
  const lines=esc(t||'').split('\n');let out='',list=null;
  const inl=s=>s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g,'$1<em>$2</em>')
    .replace(/\[(.+?)\]\(((?:https?:\/\/|#|mailto:|tel:)[^\s)]+|[\w-]+\.html)\)/g,(m,a,b)=>`<a href="${b}"${b.startsWith('http')?' target="_blank" rel="noopener"':''}>${a}</a>`);
  for(const raw of lines){const l=raw.trim();
    if(/^[-•] /.test(l)){if(list!=='ul'){if(list)out+=`</${list}>`;out+='<ul>';list='ul'}out+=`<li>${inl(l.slice(2))}</li>`;continue}
    if(/^\d+[.)] /.test(l)){if(list!=='ol'){if(list)out+=`</${list}>`;out+='<ol>';list='ol'}out+=`<li>${inl(l.replace(/^\d+[.)] /,''))}</li>`;continue}
    if(list){out+=`</${list}>`;list=null}
    if(!l)continue;
    if(l.startsWith('### '))out+=`<h4>${inl(l.slice(4))}</h4>`;else if(l.startsWith('## '))out+=`<h3>${inl(l.slice(3))}</h3>`;else out+=`<p>${inl(l)}</p>`;
  }
  if(list)out+=`</${list}>`;return out;
}

/* ---------- SHA-256 (JS tulen, konsisten di semua pelayar) ---------- */
function sha256(str){
  const ascii=unescape(encodeURIComponent(str));
  const rr=(v,a)=>(v>>>a)|(v<<(32-a));const mp=Math.pow,mw=mp(2,32);let i,j,res='';
  const words=[],bl=ascii.length*8;let hash=sha256.h=sha256.h||[];const k=sha256.k=sha256.k||[];let pc=k.length;const comp={};
  for(let c=2;pc<64;c++){if(!comp[c]){for(i=0;i<313;i+=c)comp[i]=c;hash[pc]=(mp(c,.5)*mw)|0;k[pc++]=(mp(c,1/3)*mw)|0}}
  let s=ascii+'\x80';while(s.length%64-56)s+='\x00';
  for(i=0;i<s.length;i++){j=s.charCodeAt(i);words[i>>2]|=j<<((3-i)%4)*8}
  words[words.length]=((bl/mw)|0);words[words.length]=bl;
  for(j=0;j<words.length;){const w=words.slice(j,j+=16),old=hash;hash=hash.slice(0,8);
    for(i=0;i<64;i++){const w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4];
      const t1=hash[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hash[5])^((~e)&hash[6]))+k[i]+(w[i]=(i<16)?w[i]:(w[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);
      const t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
      hash=[(t1+t2)|0].concat(hash);hash[4]=(hash[4]+t1)|0}
    for(i=0;i<8;i++)hash[i]=(hash[i]+old[i])|0}
  for(i=0;i<8;i++)for(j=3;j+1;j--){const b=(hash[i]>>(j*8))&255;res+=((b<16)?0:'')+b.toString(16)}
  return res;
}
function hashPass(p,salt){let h=salt+'|'+p;for(let i=0;i<2000;i++)h=sha256(h+salt);return h}
const newSalt=()=>uid()+uid();

/* ---------- AES-GCM untuk rekod sesi sulit ---------- */
const Crypt={
  ok:()=>!!(window.crypto&&crypto.subtle),
  b64:b=>btoa(String.fromCharCode(...new Uint8Array(b))),
  unb64:s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),
  async derive(pass,salt){const enc=new TextEncoder();const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
    return this.b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:150000,hash:'SHA-256'},k,256))},
  async key(){const raw=sessionStorage.getItem('araucare_nk');if(!raw||!this.ok())return null;return crypto.subtle.importKey('raw',this.unb64(raw),'AES-GCM',false,['encrypt','decrypt'])},
  async enc(text){const k=await this.key();if(!k)throw new Error('Tiada kunci');const iv=crypto.getRandomValues(new Uint8Array(12));
    const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(text));return{iv:this.b64(iv),data:this.b64(c)}},
  async dec(o){const k=await this.key();if(!k)throw new Error('Tiada kunci');const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:this.unb64(o.iv)},k,this.unb64(o.data));return new TextDecoder().decode(p)}
};

/* ---------- storan ---------- */
const DB_KEY='araucare_db_v1';
const db={
  d:null,
  init(){
    const raw=localStorage.getItem(DB_KEY);
    if(raw){try{this.d=JSON.parse(raw);this.migrate();return}catch(e){console.warn('DB rosak, dijana semula',e)}}
    this.d=buildSeed();this.save();
  },
  migrate(){const s=buildSeed(true);for(const k in s)if(this.d[k]===undefined)this.d[k]=s[k];for(const k in s.settings)if(this.d.settings[k]===undefined)this.d.settings[k]=s.settings[k]},
  save(){try{localStorage.setItem(DB_KEY,JSON.stringify(this.d));return true}catch(e){toast('Storan pelayar penuh. Kecilkan saiz gambar atau buat backup dan padam data lama.','err');return false}},
  size(){return new Blob([localStorage.getItem(DB_KEY)||'']).size},
  all(k){return this.d[k]||[]},
  find(k,id){return this.all(k).find(x=>x.id===id)},
  add(k,o){o.id=o.id||uid();o.created=o.created||nowISO();this.d[k].push(o);this.save();return o},
  upd(k,id,p){const o=this.find(k,id);if(o){Object.assign(o,p);o.updated=nowISO();this.save()}return o},
  del(k,id){this.d[k]=this.all(k).filter(x=>x.id!==id);this.save()},
  get S(){return this.d.settings}
};

/* ---------- pengesahan & peranan ---------- */
const ROLES={pelajar:'Pelajar',kaunselor:'Kaunselor',admin:'Super Admin',kandungan:'Pentadbir Kandungan',pengurusan:'Pengurusan / Guru'};
const STAFF=['kaunselor','admin','kandungan','pengurusan'];
const CAN={
  users:['admin'],content:['admin','kandungan','kaunselor'],avisAdmin:['admin'],stats:['admin','kaunselor','kandungan','pengurusan'],
  logs:['admin'],settings:['admin'],backup:['admin'],docs:['admin','kandungan','pengurusan','kaunselor'],approve:['admin'],inquiries:['admin','kandungan']
};
const can=(perm,u=Auth.user())=>!!u&&CAN[perm].includes(u.role);
const Auth={
  user(){const s=JSON.parse(sessionStorage.getItem('araucare_sess')||'null');if(!s)return null;
    if(Date.now()-s.last>db.S.sessionMinutes*60000){this.logout(true);toast('Sesi tamat kerana tidak aktif. Sila log masuk semula.');return null}
    const u=db.find('users',s.uid);if(!u||!u.active){this.logout(true);return null}return u},
  touch(){const s=JSON.parse(sessionStorage.getItem('araucare_sess')||'null');if(s){s.last=Date.now();sessionStorage.setItem('araucare_sess',JSON.stringify(s))}},
  async login(username,pass){
    const u=db.all('users').find(x=>x.username.toLowerCase()===String(username).trim().toLowerCase());
    if(!u){log('Log masuk gagal','ID tidak wujud: '+username,null);return{err:'ID pengguna atau kata laluan tidak sah.'}}
    if(!u.active)return{err:'Akaun ini telah dinyahaktifkan. Hubungi pentadbir UPBK.'};
    if(u.lockUntil&&Date.now()<u.lockUntil){const m=Math.ceil((u.lockUntil-Date.now())/60000);return{err:`Akaun dikunci sementara. Cuba lagi dalam ${m} minit.`}}
    if(hashPass(pass,u.salt)!==u.pass){
      u.fails=(u.fails||0)+1;
      if(u.fails>=db.S.maxAttempts){u.lockUntil=Date.now()+db.S.lockMinutes*60000;u.fails=0;db.save();log('Akaun dikunci',u.username,u);
        notifyRole('admin',`Akaun ${u.username} dikunci selepas cubaan log masuk gagal berulang.`,'#/admin?tab=log');
        return{err:`Terlalu banyak cubaan gagal. Akaun dikunci selama ${db.S.lockMinutes} minit.`}}
      db.save();log('Log masuk gagal',u.username,u);return{err:`ID pengguna atau kata laluan tidak sah. (${db.S.maxAttempts-u.fails} cubaan lagi)`}}
    u.fails=0;u.lockUntil=0;u.lastLogin=nowISO();db.save();
    sessionStorage.setItem('araucare_sess',JSON.stringify({uid:u.id,last:Date.now()}));
    if(u.role==='kaunselor'&&Crypt.ok()){try{sessionStorage.setItem('araucare_nk',await Crypt.derive(pass,u.noteSalt||u.salt))}catch(e){}}
    log('Log masuk','Peranan: '+ROLES[u.role],u);
    return{user:u};
  },
  logout(silent){const u=this.peek();if(u&&!silent)log('Log keluar','',u);sessionStorage.removeItem('araucare_sess');sessionStorage.removeItem('araucare_nk')},
  peek(){const s=JSON.parse(sessionStorage.getItem('araucare_sess')||'null');return s?db.find('users',s.uid):null},
  home(u){return{pelajar:'#/saya',kaunselor:'#/kaunselor',admin:'#/admin',kandungan:'#/admin',pengurusan:'#/admin'}[u.role]||'#/'}
};
['click','keydown'].forEach(ev=>document.addEventListener(ev,()=>Auth.touch(),{passive:true}));

/* ---------- log & notifikasi ---------- */
function log(action,detail='',u=Auth.peek()){
  db.d.logs.push({id:uid(),at:nowISO(),uid:u?.id||null,username:u?.username||'tetamu',role:u?.role||'-',action,detail:String(detail).slice(0,300)});
  if(db.d.logs.length>3000)db.d.logs=db.d.logs.slice(-3000);db.save();
}
function notify(userId,text,link='#/'){db.d.notifs.push({id:uid(),to:userId,text,link,at:nowISO(),readBy:[]});db.save()}
function notifyRole(role,text,link='#/'){db.d.notifs.push({id:uid(),role,text,link,at:nowISO(),readBy:[]});db.save()}
function myNotifs(u=Auth.user()){if(!u)return[];return db.all('notifs').filter(n=>n.to===u.id||n.role===u.role).sort((a,b)=>b.at.localeCompare(a.at))}

/* ---------- ikon ---------- */
const ICONS={
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  cal:'<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14.5s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01"/>',
  spark:'<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2.2.6 3.5 2.4 3.5 5.4"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  grad:'<path d="M22 9.5 12 4.5 2 9.5l10 5z"/><path d="M6 11.5v5c3 3 9 3 12 0v-5"/>',
  award:'<circle cx="12" cy="8.5" r="5.5"/><path d="M8.5 13 7 22l5-3 5 3-1.5-9"/>',
  mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m22 6.5-10 7-10-7"/>',
  chart:'<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  file:'<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5M9 13h6M9 17h6"/>',
  lock:'<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  bell:'<path d="M6 8.5a6 6 0 1 1 12 0c0 6.5 3 8.5 3 8.5H3s3-2 3-8.5"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  heart:'<path d="M12 20.5s-8-5.2-8-11A4.5 4.5 0 0 1 12 6.7a4.5 4.5 0 0 1 8 2.8c0 5.8-8 11-8 11z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  shield:'<path d="M12 21.5s8-3.8 8-10V5l-8-3-8 3v6.5c0 6.2 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  db:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  image:'<rect x="3" y="3.5" width="18" height="17" rx="2"/><circle cx="8.5" cy="9" r="1.8"/><path d="m21 15.5-5-5L5 20.5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wind:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  map:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  video:'<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  printer:'<path d="M6 9V2h12v7"/><rect x="6" y="14" width="12" height="8" rx="1"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'
};
const ic=(n,cls='i')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.info}</svg>`;

/* ---------- UI helpers ---------- */
function toast(msg,type=''){const t=document.createElement('div');t.className='toast '+type;t.setAttribute('role','status');t.textContent=msg;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),4200)}
function modal(title,body,{wide=false,foot='',onClose}={}){
  closeModal();
  const bg=document.createElement('div');bg.className='mbg';bg.id='mbg';
  bg.innerHTML=`<div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><h3>${esc(title)}</h3><button class="xbtn" data-x aria-label="Tutup">×</button></div><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div>`;
  document.body.appendChild(bg);document.body.style.overflow='hidden';
  bg.addEventListener('click',e=>{if(e.target===bg||e.target.closest('[data-x]')){closeModal();onClose&&onClose()}});
  setTimeout(()=>{const f=bg.querySelector('input,select,textarea,button:not([data-x])');f&&f.focus()},50);
  return bg.querySelector('.modal');
}
function closeModal(){const m=$('#mbg');if(m)m.remove();document.body.style.overflow=''}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
function confirmDlg(msg,{ok='Ya, teruskan',danger=false}={}){return new Promise(res=>{
  const m=modal('Pengesahan',`<p>${esc(msg)}</p>`,{foot:`<button class="btn btn-o" data-n>Batal</button><button class="btn ${danger?'btn-d':'btn-p'}" data-y>${esc(ok)}</button>`,onClose:()=>res(false)});
  m.querySelector('[data-n]').onclick=()=>{closeModal();res(false)};m.querySelector('[data-y]').onclick=()=>{closeModal();res(true)};
})}
function promptDlg(title,label,{textarea=false,required=true,value=''}={}){return new Promise(res=>{
  const m=modal(title,`<form class="form"><label class="f"><span class="${required?'req':''}">${esc(label)}</span>${textarea?`<textarea name="v" ${required?'required':''}>${esc(value)}</textarea>`:`<input name="v" value="${esc(value)}" ${required?'required':''}>`}</label></form>`,
    {foot:`<button class="btn btn-o" data-n>Batal</button><button class="btn btn-p" data-y>Simpan</button>`,onClose:()=>res(null)});
  m.querySelector('[data-n]').onclick=()=>{closeModal();res(null)};
  const go=()=>{const v=m.querySelector('[name=v]').value.trim();if(required&&!v){m.querySelector('[name=v]').classList.add('invalid');return}closeModal();res(v)};
  m.querySelector('[data-y]').onclick=go;m.querySelector('form').onsubmit=e=>{e.preventDefault();go()};
})}
const STATUS={menunggu:'Menunggu Pengesahan',diluluskan:'Diluluskan',dijadual_semula:'Dijadualkan Semula',selesai:'Selesai',dibatalkan:'Dibatalkan'};
const stBadge=s=>`<span class="st st-${s}">${STATUS[s]||s}</span>`;
function download(name,content,mime='text/plain'){const b=content instanceof Blob?content:new Blob([content],{type:mime+';charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function toCSV(rows){return '﻿'+rows.map(r=>r.map(c=>{const s=String(c??'');return /[",\n;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(',')).join('\n')}
function imgToDataURL(file,max=1100,q=.75){return new Promise((res,rej)=>{
  if(!file)return res('');if(!file.type.startsWith('image/'))return rej(new Error('Bukan fail gambar'));
  const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
function fileToDataURL(file,maxKB=1500){return new Promise((res,rej)=>{if(!file)return res('');if(file.size>maxKB*1024)return rej(new Error(`Saiz fail melebihi ${maxKB} KB`));const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
function placeholderImg(text,c1='#1D4E89',c2='#0E8C8A'){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="400" y="235" font-family="Arial" font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${esc(text).slice(0,40)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

/* ---------- carta (SVG) ---------- */
const PAL=['#0E8C8A','#1D4E89','#8AA582','#C98A1E','#3866B0','#C8463F','#5F7F58','#14A3A0','#7a5ea8','#6E7884'];
function barChart(data,{h=220,color='#0E8C8A',horizontal=false}={}){
  if(!data.length||data.every(d=>!d.value))return '<div class="empty small">Tiada data untuk dipaparkan.</div>';
  const max=Math.max(...data.map(d=>d.value),1);
  if(horizontal){const rowH=30,W=560,L=170;const H=data.length*rowH+10;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${data.map((d,i)=>{const w=(W-L-50)*d.value/max;return `<text x="${L-8}" y="${i*rowH+20}" text-anchor="end">${esc(d.label).slice(0,26)}</text><rect x="${L}" y="${i*rowH+6}" width="${Math.max(2,w)}" height="18" rx="4" fill="${d.color||color}"/><text x="${L+w+6}" y="${i*rowH+20}" style="font-weight:700;fill:#14243A">${d.value}</text>`}).join('')}</svg>`}
  const W=Math.max(320,data.length*52),bw=Math.min(34,(W-40)/data.length*.6),step=(W-40)/data.length;
  return `<svg class="chart" viewBox="0 0 ${W} ${h}" preserveAspectRatio="xMidYMid meet" role="img">${[0,.5,1].map(f=>`<line x1="30" x2="${W}" y1="${h-30-(h-50)*f}" y2="${h-30-(h-50)*f}" stroke="#E3E9EE"/><text x="24" y="${h-26-(h-50)*f}" text-anchor="end">${Math.round(max*f)}</text>`).join('')}
  ${data.map((d,i)=>{const bh=(h-50)*d.value/max,x=40+i*step+(step-bw)/2;return `<rect x="${x}" y="${h-30-bh}" width="${bw}" height="${Math.max(0,bh)}" rx="4" fill="${d.color||color}"><title>${esc(d.label)}: ${d.value}</title></rect>${d.value?`<text x="${x+bw/2}" y="${h-34-bh}" text-anchor="middle" style="font-weight:700;fill:#14243A">${d.value}</text>`:''}<text x="${x+bw/2}" y="${h-12}" text-anchor="middle">${esc(d.label).slice(0,8)}</text>`}).join('')}</svg>`;
}
function lineChart(data,{h=200,color='#0E8C8A',min=null,max=null,labels=true}={}){
  if(!data.length)return '<div class="empty small">Tiada data untuk dipaparkan.</div>';
  const W=Math.max(320,data.length*44),lo=min??Math.min(...data.map(d=>d.value)),hi=max??Math.max(...data.map(d=>d.value),lo+1);
  const X=i=>40+(data.length===1?(W-60)/2:i*(W-60)/(data.length-1)),Y=v=>h-30-(h-50)*(v-lo)/(hi-lo||1);
  const pts=data.map((d,i)=>`${X(i)},${Y(d.value)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${h}" role="img">${[0,.5,1].map(f=>`<line x1="34" x2="${W}" y1="${h-30-(h-50)*f}" y2="${h-30-(h-50)*f}" stroke="#E3E9EE"/><text x="28" y="${h-26-(h-50)*f}" text-anchor="end">${+(lo+(hi-lo)*f).toFixed(1)}</text>`).join('')}
  <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${data.map((d,i)=>`<circle cx="${X(i)}" cy="${Y(d.value)}" r="4.5" fill="#fff" stroke="${d.color||color}" stroke-width="2.5"><title>${esc(d.label)}: ${d.value}</title></circle>${labels?`<text x="${X(i)}" y="${h-10}" text-anchor="middle">${esc(d.label)}</text>`:''}`).join('')}</svg>`;
}
function donut(data){
  const tot=data.reduce((s,d)=>s+d.value,0);if(!tot)return '<div class="empty small">Tiada data untuk dipaparkan.</div>';
  let a=-Math.PI/2;const R=70,r=44,cx=90,cy=90;
  const seg=data.filter(d=>d.value).map((d,i)=>{const f=d.value/tot,a2=a+f*Math.PI*2,lg=f>.5?1:0;
    const p=f>=.999?`M${cx} ${cy-R}A${R} ${R} 0 1 1 ${cx-.01} ${cy-R}L${cx-.01} ${cy-r}A${r} ${r} 0 1 0 ${cx} ${cy-r}Z`:
    `M${cx+R*Math.cos(a)} ${cy+R*Math.sin(a)}A${R} ${R} 0 ${lg} 1 ${cx+R*Math.cos(a2)} ${cy+R*Math.sin(a2)}L${cx+r*Math.cos(a2)} ${cy+r*Math.sin(a2)}A${r} ${r} 0 ${lg} 0 ${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)}Z`;
    a=a2;return `<path d="${p}" fill="${d.color||PAL[i%PAL.length]}"><title>${esc(d.label)}: ${d.value}</title></path>`}).join('');
  return `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 180 180" width="160" height="160">${seg}<text x="90" y="88" text-anchor="middle" style="font-size:24px;font-weight:800;fill:#0B2545">${tot}</text><text x="90" y="106" text-anchor="middle" style="font-size:11px;fill:#5D6C7D">jumlah</text></svg>
  <div class="legend" style="flex-direction:column">${data.map((d,i)=>`<span><i style="background:${d.color||PAL[i%PAL.length]}"></i>${esc(d.label)}: <b>${d.value}</b></span>`).join('')}</div></div>`;
}

/* ---------- pembina borang & CRUD generik ---------- */
function fieldHTML(f,v){
  const val=v??f.default??'';const req=f.required?'required':'';const lab=`<span class="${f.required?'req':''}">${esc(f.label)}</span>${f.help?`<small>${esc(f.help)}</small>`:''}`;
  switch(f.type){
    case 'textarea':return `<label class="f">${lab}<textarea name="${f.name}" ${req} rows="${f.rows||5}">${esc(val)}</textarea></label>`;
    case 'select':return `<label class="f">${lab}<select name="${f.name}" ${req}>${(typeof f.options==='function'?f.options():f.options).map(o=>{const[ov,ol]=Array.isArray(o)?o:[o,o];return `<option value="${esc(ov)}" ${String(ov)===String(val)?'selected':''}>${esc(ol)}</option>`}).join('')}</select></label>`;
    case 'checkbox':return `<label class="chk"><input type="checkbox" name="${f.name}" ${val?'checked':''}> <span class="${f.required?'req':''}">${esc(f.label)}</span></label>`;
    case 'image':return `<label class="f">${lab}${val?`<img src="${val}" style="align-self:flex-start;width:auto;max-width:100%;max-height:140px;object-fit:contain;border-radius:8px;margin:4px 0">`:''}<input type="file" name="${f.name}" accept="image/*"><small>${val?'Biarkan kosong untuk kekalkan gambar sedia ada.':'JPG/PNG. Gambar akan dikecilkan secara automatik.'}</small></label>`;
    case 'images':return `<label class="f">${lab}${(val||[]).length?`<small>${val.length} gambar sedia ada (fail baharu akan ditambah).</small>`:''}<input type="file" name="${f.name}" accept="image/*" multiple></label>`;
    case 'file':return `<label class="f">${lab}${val?`<small>Fail sedia ada disimpan.</small>`:''}<input type="file" name="${f.name}"><small>Maksimum 1.5 MB.</small></label>`;
    default:return `<label class="f">${lab}<input type="${f.type||'text'}" name="${f.name}" value="${esc(val)}" ${req} ${f.min!=null?`min="${f.min}"`:''} ${f.max!=null?`max="${f.max}"`:''}></label>`;
  }
}
function formHTML(fields,vals={}){
  let out='',row=[];
  const flush=()=>{if(row.length){out+=row.length>1?`<div class="row">${row.join('')}</div>`:row[0];row=[]}};
  fields.forEach(f=>{const h=fieldHTML(f,vals[f.name]);if(f.half){row.push(h);if(row.length===2)flush()}else{flush();out+=h}});flush();
  return `<form class="form" novalidate>${out}</form>`;
}
async function readForm(form,fields,old={}){
  const o={};let ok=true;
  for(const f of fields){const el=form.elements[f.name];if(!el)continue;el.classList.remove('invalid');
    if(f.type==='checkbox'){o[f.name]=el.checked;if(f.required&&!el.checked){ok=false;el.closest('label').style.color='var(--coral)'}continue}
    if(f.type==='image'){try{o[f.name]=el.files[0]?await imgToDataURL(el.files[0]):(old[f.name]||'')}catch(e){toast(e.message,'err');ok=false}continue}
    if(f.type==='images'){try{const add=[];for(const fl of el.files)add.push(await imgToDataURL(fl,1000,.7));o[f.name]=[...(old[f.name]||[]),...add]}catch(e){toast(e.message,'err');ok=false}continue}
    if(f.type==='file'){try{if(el.files[0]){o[f.name]=await fileToDataURL(el.files[0]);o[f.name+'Name']=el.files[0].name}else{o[f.name]=old[f.name]||'';o[f.name+'Name']=old[f.name+'Name']||''}}catch(e){toast(e.message,'err');ok=false}continue}
    let v=el.value.trim();if(f.type==='number')v=v===''?'':Number(v);
    if(f.required&&(v===''||v==null)){el.classList.add('invalid');ok=false}
    o[f.name]=v;
  }
  if(!ok)toast('Sila lengkapkan medan yang ditanda.','err');
  return ok?o:null;
}
/* CRUD: {key,title,fields,columns:[{label,html:(r)=>}],sort,filter,beforeSave(o,old)->o|false,afterSave,actions(r),canDelete,addLabel,searchKeys} */
function crud(el,cfg){
  let q='';
  const draw=()=>{
    let rows=db.all(cfg.key).slice();if(cfg.filter)rows=rows.filter(cfg.filter);
    if(q)rows=rows.filter(r=>(cfg.searchKeys||['title','name']).some(k=>String(r[k]||'').toLowerCase().includes(q)));
    rows.sort(cfg.sort||((a,b)=>String(b.created||'').localeCompare(String(a.created||''))));
    el.innerHTML=`<div class="sh"><div><h2>${esc(cfg.title)}</h2>${cfg.desc?`<p class="muted small" style="margin:0">${cfg.desc}</p>`:''}</div><div class="btns"><input type="search" placeholder="Cari…" value="${esc(q)}" data-q style="width:200px">${cfg.noAdd?'':`<button class="btn btn-p btn-sm" data-add>${ic('plus')}${esc(cfg.addLabel||'Tambah')}</button>`}${cfg.extraBtns||''}</div></div>
    ${rows.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr>${cfg.columns.map(c=>`<th>${esc(c.label)}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(r=>`<tr>${cfg.columns.map(c=>`<td>${c.html(r)}</td>`).join('')}<td class="act">${cfg.actions?cfg.actions(r):''}<button class="btn btn-g btn-sm" data-ed="${r.id}" title="Sunting">${ic('edit')}</button>${cfg.canDelete===false?'':`<button class="btn btn-g btn-sm" data-del="${r.id}" title="Padam" style="color:var(--coral)">${ic('trash')}</button>`}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty">Tiada rekod${q?' sepadan dengan carian':''}.</div>`}`;
    const qi=el.querySelector('[data-q]');qi.oninput=debounce(()=>{q=qi.value.toLowerCase();draw();const n=el.querySelector('[data-q]');n.focus();n.setSelectionRange(n.value.length,n.value.length)},300);
    el.querySelector('[data-add]')?.addEventListener('click',()=>edit(null));
    el.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>edit(db.find(cfg.key,b.dataset.ed)));
    el.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const r=db.find(cfg.key,b.dataset.del);if(await confirmDlg(`Padam "${r.title||r.name||'rekod'}"? Tindakan ini tidak boleh diundur.`,{ok:'Padam',danger:true})){db.del(cfg.key,r.id);log('Padam '+cfg.title,r.title||r.name||r.id);toast('Rekod dipadam.','ok');draw()}});
    cfg.bind&&cfg.bind(el,draw);
  };
  const edit=r=>{
    const fields=typeof cfg.fields==='function'?cfg.fields(r):cfg.fields;
    const m=modal((r?'Sunting ':'Tambah ')+cfg.title,formHTML(fields,r||{}),{wide:fields.length>6,foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-save>${ic('check')}Simpan</button>`});
    m.querySelector('[data-save]').onclick=async()=>{
      const btn=m.querySelector('[data-save]');btn.disabled=true;btn.classList.add('loading');
      let o=await readForm(m.querySelector('form'),fields,r||{});btn.disabled=false;btn.classList.remove('loading');if(!o)return;
      if(cfg.beforeSave){o=cfg.beforeSave(o,r);if(!o)return}
      if(r){db.upd(cfg.key,r.id,o);log('Kemas kini '+cfg.title,o.title||o.name||r.id)}else{o=db.add(cfg.key,o);log('Tambah '+cfg.title,o.title||o.name||o.id)}
      cfg.afterSave&&cfg.afterSave(o,r);closeModal();toast('Disimpan.','ok');draw();
    };
  };
  draw();return{draw,edit};
}

/* ---------- komponen tata letak ---------- */
function logoSVG(size=44){
  if(db.S.logo)return `<img src="${db.S.logo}" alt="Logo ARAU CARE" width="${size}" height="${size}">`;
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-label="Logo ARAU CARE"><defs><linearGradient id="lgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B2545"/><stop offset="1" stop-color="#1D4E89"/></linearGradient><linearGradient id="lgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14A3A0"/><stop offset="1" stop-color="#8AA582"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="url(#lgA)"/><path d="M24 36s-11-6.6-11-14.2A6 6 0 0 1 24 18.4a6 6 0 0 1 11 3.4C35 29.4 24 36 24 36z" fill="url(#lgB)"/><path d="M24 15c2.5-4 7-5 9.5-4.5-.5 3.5-3.5 6.5-9.5 6.5" fill="#8AA582"/><circle cx="24" cy="25" r="3.2" fill="#fff"/></svg>`;
}
const NAV=[
  {href:'#/',label:'Utama'},
  {label:'Tentang UPBK',items:[['#/profil','Profil UPBK','info','Visi, misi, organisasi & kaunselor'],['#/perkhidmatan','Perkhidmatan Kaunseling','msg','Jenis perkhidmatan, prosedur & FAQ'],['#/hubungi','Hubungi Kami','mail','Lokasi, waktu operasi & borang']]},
  {label:'Perkhidmatan',items:[['#/avis','AVIS – Tempahan Sesi','cal','Tempah & semak status sesi kaunseling'],['#/emora','EMORA – Wellness Space','smile','Check-in emosi, relaksasi & jurnal'],['#/prs','Pembimbing Rakan Sebaya','users','Sokongan rakan terlatih']]},
  {label:'Pembangunan',items:[['#/diri','Pembangunan Diri & Sahsiah','spark','Modul, kuiz & matlamat diri'],['#/kerjaya','Kerjaya & Hala Tuju','compass','RIASEC, direktori & perancangan'],['#/akademik','Akademik & Kemahiran Belajar','grad','Teknik belajar, jadual & Pomodoro']]},
  {label:'Sumber',items:[['#/sumber','Info & Psikoedukasi','book','Artikel, infografik & video'],['#/program','Program & Aktiviti','flag','Takwim & kalendar program'],['#/galeri','Pencapaian & Galeri','award','Galeri aktiviti & pengiktirafan']]}
];
/* keadaan memuatkan pada butang: await busy(btn, async()=>{...}) */
async function busy(btn,fn){if(!btn)return fn();if(btn.classList.contains('loading'))return;btn.classList.add('loading');btn.disabled=true;btn.setAttribute('aria-busy','true');
  try{await new Promise(r=>setTimeout(r,250));return await fn()}finally{btn.classList.remove('loading');btn.disabled=false;btn.removeAttribute('aria-busy')}}
function renderHeader(path){
  const u=Auth.user();const n=u?myNotifs(u).filter(x=>!x.readBy.includes(u.id)).length:0;
  const isOn=h=>h==='#'+path||(h!=='#/'&&('#'+path).startsWith(h));
  $('#hdr').innerHTML=`
  <div class="strip"><div class="wrap"><span class="hide-m">${esc(db.S.unitName)}</span><span class="sp"></span>
    <span class="langsw" role="group" aria-label="Bahasa / Language" data-notr><button data-lang="bm" class="${LANG==='bm'?'on':''}" aria-pressed="${LANG==='bm'}" title="Bahasa Malaysia">BM</button><button data-lang="en" class="${LANG==='en'?'on':''}" aria-pressed="${LANG==='en'}" title="English">EN</button></span></div></div>
  <div class="hdr"><div class="wrap">
    <a class="brand" href="#/"><span class="lg">${logoSVG()}</span><span><b>ARAU CARE</b><span>Student Wellbeing &amp; Guidance Hub · MRSM Arau</span></span></a>
    <nav class="nav" id="nav" aria-label="Menu utama"><div class="nav-hd"><span class="brand"><span class="lg">${logoSVG(38)}</span><span><b>ARAU CARE</b></span></span><button class="iconbtn" data-hclose aria-label="Tutup menu">${ic('x')}</button></div>${NAV.map(it=>it.items?`<div class="dd ${it.items.some(x=>isOn(x[0]))?'on':''}"><button aria-haspopup="true">${it.label} ▾</button><div class="menu">${it.items.map(x=>`<a href="${x[0]}"><span class="ic">${ic(x[2])}</span><span><b>${x[1]}</b>${x[3]?`<small>${x[3]}</small>`:''}</span></a>`).join('')}</div></div>`:`<a href="${it.href}" class="${isOn(it.href)&&(it.href!=='#/'||path==='/')?'on':''}">${it.label}</a>`).join('')}
      <div class="nav-ft">${!u||u.role==='pelajar'?`<a class="btn btn-p" href="#/avis">${ic('cal')} Tempah Sesi Kaunseling</a>`:''}${u?'':`<a class="btn btn-n" href="#/login">${ic('user')} Log Masuk</a>`}<button class="btn btn-d" data-hsos>${ic('phone')} Bantuan Segera</button></div></nav>
    <div class="nav-ov" data-hclose></div>
    <div class="hdr-r">
      <button class="iconbtn" data-search aria-label="Carian (Ctrl+K)" title="Carian (Ctrl+K)">${ic('search')}</button>
      ${!u||u.role==='pelajar'?`<a class="btn btn-p btn-cta" href="#/avis">${ic('cal')}<span data-notr>${LANG==='en'?'Book <span class="xl">a Counselling</span> Session':'Tempah Sesi <span class="xl">Kaunseling</span>'}</span></a>`:''}
      ${u?`<button class="iconbtn" data-notif aria-label="Notifikasi">${ic('bell')}${n?`<span class="dot">${n}</span>`:''}</button>
      <div class="dd right"><button class="userbtn" aria-haspopup="true"><span class="av">${initials(u.name)}</span><span class="hide-m" style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.name)}</span></button>
        <div class="menu"><div class="mh">${esc(u.name)}<br><b>${ROLES[u.role]}</b></div>
          ${u.role==='pelajar'?`<a href="#/saya">${ic('user')} Dashboard Saya</a><a href="#/avis">${ic('cal')} Tempahan AVIS</a>`:''}
          ${u.role==='kaunselor'?`<a href="#/kaunselor">${ic('chart')} Dashboard Kaunselor</a>`:''}
          ${STAFF.includes(u.role)?`<a href="#/admin">${ic('settings')} Admin Dashboard</a>`:''}
          ${can('docs',u)?`<a href="#/dokumentasi">${ic('file')} Dokumentasi Projek</a>`:''}
          <a href="#/akaun">${ic('lock')} Tukar Kata Laluan</a>
          <a href="#/logout">${ic('logout')} Log Keluar</a></div></div>`
      :`<a class="btn btn-n btn-sm hdr-login" href="#/login">${ic('user')} Log Masuk</a>`}
      <button class="iconbtn hamb" data-hamb aria-label="Buka menu" aria-expanded="false" aria-controls="nav">${ic('menu')}</button>
    </div></div></div>`;
  $$('.dd>button',$('#hdr')).forEach(b=>b.onclick=e=>{e.stopPropagation();const d=b.parentElement,o=d.classList.contains('open');$$('.dd.open').forEach(x=>x.classList.remove('open'));if(!o)d.classList.add('open')});
  const hb=$('[data-hamb]');
  const setNav=o=>{document.body.classList.toggle('navopen',o);hb.setAttribute('aria-expanded',o);hb.setAttribute('aria-label',o?'Tutup menu':'Buka menu');
    if(o)setTimeout(()=>{const a=$('#nav .dd.on');if(a&&!$('#nav .dd.open'))a.classList.add('open');$('#nav [data-hclose]')?.focus()},0)};
  hb.addEventListener('click',()=>setNav(!document.body.classList.contains('navopen')));
  $$('[data-hclose]').forEach(b=>b.onclick=()=>{setNav(false);hb.focus()});
  $$('#nav a').forEach(a=>a.addEventListener('click',()=>setNav(false)));
  $('[data-hsos]').onclick=()=>{setNav(false);openSOS()};
  $('[data-notif]')?.addEventListener('click',showNotifs);
  $('[data-search]').onclick=()=>window.openSearch&&openSearch();
  $$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
}
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))$$('.dd.open').forEach(x=>x.classList.remove('open'))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('navopen')){document.body.classList.remove('navopen');const h=$('[data-hamb]');if(h){h.setAttribute('aria-expanded','false');h.focus()}}});
/* Mudah alih: jadual → kad (label lajur), menu dashboard boleh dilipat */
function mobileEnhance(root){
  $$('table.tbl:not([data-mk])',root).forEach(t=>{t.dataset.mk=1;const hs=[...t.querySelectorAll('thead th')].map(th=>th.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute('data-label',hs[i]);else td.classList.add('nolabel')}))});
  $$('.dnav:not([data-mk])',root).forEach(n=>{n.dataset.mk=1;const on=n.querySelector('a.on');
    const b=document.createElement('button');b.type='button';b.className='dnav-t';b.setAttribute('aria-expanded','false');
    b.innerHTML=`<span>${ic('menu')}</span><span class="l">${on?on.innerHTML:'Menu'}</span><span class="cv">▾</span>`;
    b.onclick=()=>{const o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)};n.prepend(b)});
}
new MutationObserver(()=>{const m=$('#main');if(m)mobileEnhance(m)}).observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener('scroll',()=>document.body.classList.toggle('scrolled',scrollY>8),{passive:true});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();window.openSearch&&openSearch()}});
function showNotifs(){
  const u=Auth.user();const list=myNotifs(u).slice(0,40);
  const m=modal('Notifikasi',list.length?list.map(n=>`<a href="${n.link}" data-nid="${n.id}" style="display:block;padding:11px 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;color:var(--ink);${n.readBy.includes(u.id)?'opacity:.6':'background:var(--tealsoft)'}">${esc(n.text)}<br><small class="muted">${fmtDT(n.at)}</small></a>`).join(''):'<div class="empty">Tiada notifikasi.</div>',
    {foot:list.length?`<button class="btn btn-o btn-sm" data-all>Tanda semua dibaca</button>`:''});
  const mark=ids=>{db.all('notifs').forEach(n=>{if(ids.includes(n.id)&&!n.readBy.includes(u.id))n.readBy.push(u.id)});db.save()};
  m.querySelectorAll('[data-nid]').forEach(a=>a.onclick=()=>{mark([a.dataset.nid]);closeModal();setTimeout(render,0)});
  m.querySelector('[data-all]')?.addEventListener('click',()=>{mark(list.map(n=>n.id));closeModal();render()});
}
/* ---------- carian portal (butang carian header, Ctrl+K atau /) ---------- */
function openSearch(){
  const strip=s=>String(s||'').replace(/[#*_>`\[\]()]/g,' ').replace(/\s+/g,' ').trim();
  const idx=[];
  NAV.forEach(g=>(g.items||[[g.href,g.label,'','']]).forEach(([h,l,,d])=>idx.push({g:'Halaman',h,t:T(l),s:d?T(d):''})));
  [['#/privasi','Notis Privasi'],['#/login','Log Masuk']].forEach(([h,l])=>idx.push({g:'Halaman',h,t:T(l),s:''}));
  (typeof published==='function'?published():[]).forEach(a=>idx.push({g:'Bahan Psikoedukasi',h:'#/artikel?id='+a.id,t:LV(a,'title'),s:strip(LV(a,'summary')||a.category)}));
  db.all('programs').forEach(p=>idx.push({g:'Program & Aktiviti',h:'#/program',t:p.title,s:[fmtD(p.date),p.venue].filter(Boolean).join(' · ')}));
  (db.d.pages.faq||[]).forEach(f=>idx.push({g:'Soalan Lazim',h:'#/perkhidmatan',t:LV(f,'title'),s:strip(LV(f,'body')).slice(0,110)}));
  const m=modal(T('Carian'),`<label class="srch-in">${ic('search')}<input type="search" data-sq placeholder="${T('Cari halaman, bahan, program atau soalan…')}" aria-label="${T('Carian')}" autocomplete="off"></label><div data-sr></div>`);
  const inp=m.querySelector('[data-sq]'),out=m.querySelector('[data-sr]');
  const mk=(s,q)=>{const e=esc(s);if(!q)return e;const i=e.toLowerCase().indexOf(esc(q).toLowerCase());return i<0?e:e.slice(0,i)+'<mark>'+e.slice(i,i+esc(q).length)+'</mark>'+e.slice(i+esc(q).length)};
  const draw=()=>{const q=inp.value.trim();const ql=q.toLowerCase();
    const r=q?idx.filter(x=>(x.t+' '+x.s).toLowerCase().includes(ql)).slice(0,30):idx.filter(x=>x.g==='Halaman').slice(0,8);
    let last='';out.innerHTML=r.length?r.map(x=>{const h=x.g!==last?`<div class="srch-g">${T(q?x.g:'Pautan pantas')}</div>`:'';last=x.g;return h+`<a class="srch-r" href="${x.h}"><b>${mk(x.t,q)}</b>${x.s?`<span>${mk(x.s,q)}</span>`:''}</a>`}).join('')
      :`<div class="empty small">${T('Tiada hasil untuk')} “${esc(q)}”.</div>`;
    out.querySelectorAll('.srch-r').forEach(a=>a.onclick=()=>closeModal())};
  inp.oninput=debounce(draw,120);draw();setTimeout(()=>inp.focus(),60);
  inp.onkeydown=e=>{if(e.key==='Enter'){const a=out.querySelector('.srch-r');if(a){location.hash=a.getAttribute('href');closeModal()}}};
}
function renderFooter(){
  const S=db.S,so=S.social||{};
  const socs=[['facebook','Facebook'],['instagram','Instagram'],['tiktok','TikTok'],['youtube','YouTube']].filter(([k])=>so[k]);
  $('#ftr').innerHTML=`<div class="wrap">
   <div><a class="brand" href="#/" style="color:#fff"><span class="lg">${logoSVG(40)}</span><span><b style="color:#fff">ARAU CARE</b><span style="color:#9fb3c8">Guiding Students, Empowering Futures</span></span></a>
     <p class="mt small">Arau Counseling, Awareness, Resilience &amp; Empowerment — portal rasmi ${esc(S.unitName)}.</p>
     ${socs.length?`<div class="soc">${socs.map(([k,l])=>`<a href="${esc(so[k])}" target="_blank" rel="noopener" aria-label="${l}" title="${l}">${ic('globe')}</a>`).join('')}</div>`:''}</div>
   <div><h4>Perkhidmatan</h4><a href="#/avis">AVIS – Tempahan Sesi</a><a href="#/emora">EMORA – Wellness Space</a><a href="#/perkhidmatan">Perkhidmatan Kaunseling</a><a href="#/prs">Pembimbing Rakan Sebaya</a></div>
   <div><h4>Sumber</h4><a href="#/sumber">Info &amp; Psikoedukasi</a><a href="#/kerjaya">Kerjaya &amp; Hala Tuju</a><a href="#/akademik">Kemahiran Belajar</a><a href="#/program">Program &amp; Aktiviti</a></div>
   <div><h4>Hubungi</h4><p class="small" style="margin:0">${esc(S.address)}<br>${ic('phone')} ${esc(S.phone)}<br>${ic('mail')} ${esc(S.email)}<br>${ic('clock')} ${esc(S.hours)}</p><a href="#/hubungi" class="mt">Borang pertanyaan →</a></div>
  </div><div class="bot">© ${new Date().getFullYear()} ${esc(S.unitName)} · Kerahsiaan maklumat anda dilindungi · <a href="#/privasi" style="display:inline;color:#8ea5bd">Notis Privasi</a></div>`;
}

/* ---------- router ---------- */
const ROUTES={};
const route=(p,o)=>ROUTES[p]=o;
let RETURN_TO=null;
function pageHead(title,sub,icon,cls=''){return `<section class="phead ${cls}"><div class="wrap"><div class="crumb"><a href="#/">Utama</a> / ${esc(title)}</div><h1><span class="ic">${ic(icon)}</span>${esc(title)}</h1>${sub?`<p>${sub}</p>`:''}</div></section>`}
function denied(msg='Anda tidak mempunyai kebenaran untuk mengakses halaman ini.'){return `<div class="wrap sec"><div class="empty">${ic('lock')}<h3 class="mt">Akses Terhad</h3><p>${esc(msg)}</p><a class="btn btn-p" href="#/">Kembali ke Utama</a></div></div>`}
function render(){
  const hash=location.hash.slice(1)||'/';const [path,qs]=hash.split('?');const params=new URLSearchParams(qs||'');
  (window._iv||[]).forEach(clearInterval);window._iv=[];
  document.body.classList.remove('navopen');closeModal();
  const r=ROUTES[path]||ROUTES['/404'];
  renderHeader(path);
  const main=$('#main');
  if(r.auth){const u=Auth.user();
    if(!u){RETURN_TO='#'+hash;location.replace('#/login');return}
    if(!r.auth.includes(u.role)){main.innerHTML=denied();log('Akses ditolak',path,u);return}}
  document.title=T(r.title||'ARAU CARE')+' · ARAU CARE';
  const pb=$('#pbar');if(pb){pb.classList.remove('go');void pb.offsetWidth;pb.classList.add('go')}
  try{main.innerHTML='';r.render(main,params)}catch(e){console.error(e);main.innerHTML=`<div class="wrap sec"><div class="note red">Ralat memaparkan halaman: ${esc(e.message)}</div></div>`}
  main.classList.remove('enter');void main.offsetWidth;main.classList.add('enter');
  window.scrollTo(0,0);
  const sec=params.get('sec');if(sec)setTimeout(()=>{const t=document.getElementById('sec-'+sec);if(t){t.scrollIntoView({behavior:'smooth',block:'start'});t.classList.add('flash')}},120);
  const st=db.d.stats;st.views[path]=(st.views[path]||0)+1;const t=todayStr();st.daily[t]=(st.daily[t]||0)+1;db.save();
}
window.addEventListener('hashchange',render);

const App={start(){
  db.init();
  localStorage.removeItem('araucare_fs');localStorage.removeItem('araucare_hc');
  document.documentElement.lang=LANG==='en'?'en':'ms';
  renderFooter();
  $('#sos').onclick=()=>openSOS();
  render();
}};
