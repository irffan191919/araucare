/* ==========================================================
   ARAU CARE — halaman awam & pelajar
   ========================================================== */
const every=(fn,ms)=>{const h=setInterval(fn,ms);(window._iv=window._iv||[]).push(h);return h};
const published=()=>db.all('articles').filter(a=>a.status==='terbit');
const counselors=()=>db.all('users').filter(u=>u.role==='kaunselor'&&u.active);

function sectionsView(key,{numbered=true,exclude=[]}={}){
  const secs=(db.d.pages[key]||[]).filter(s=>!exclude.includes(s.title));
  return {toc:secs.map((s,i)=>`<a href="#sec-${s.id}" data-jump="sec-${s.id}">${numbered?pad(i+1)+' · ':''}${esc(LV(s,"title"))}</a>`).join(''),
    body:secs.map((s,i)=>`<article class="block prose" id="sec-${s.id}"><h2>${numbered?`<span class="n">${pad(i+1)}</span>`:''}${esc(LV(s,"title"))}</h2>${enNote(s)}${md(LV(s,"body"))}</article>`).join('')};
}
function bindJump(el){el.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.jump)?.scrollIntoView({behavior:'smooth'})})}
function needLogin(msg='Log masuk untuk menyimpan rekod anda.'){return `<div class="note info">${ic('lock')} ${esc(msg)} <a href="#/login" data-ret>Log masuk</a></div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-ret]'))RETURN_TO=location.hash});

function programCard(p){
  const img=p.poster||(p.images&&p.images[0]);
  return `<div class="card pcard click" data-prog="${p.id}"><div class="thumb">${img?`<img src="${img}" alt="">`:esc(p.category)}</div>
  <div class="pb"><div class="meta"><span class="pill ${p.status==='selesai'?'navy':p.status==='berjalan'?'amber':p.status==='ditangguh'?'gray':''}">${PROG_STATUS[p.status]||p.status}</span><span>${ic('cal')} ${fmtD(p.date)}</span></div>
  <h3 style="font-size:1rem;margin:0">${esc(p.title)}</h3><div class="meta">${ic('map')} ${esc(p.venue||'-')}</div><p class="small muted" style="margin:0">${esc((p.objective||'').slice(0,110))}</p></div></div>`;
}
function articleCard(a){
  return `<a class="card qa click" href="#/artikel?id=${a.id}" style="padding:0;overflow:hidden">${a.image?`<img src="${a.image}" alt="" style="aspect-ratio:16/9;object-fit:cover">`:''}<div style="padding:18px;display:flex;flex-direction:column;gap:6px"><div class="chips"><span class="pill sage">${esc(a.category)}</span><span class="pill gray">${ART_TYPES[a.type]||a.type}</span></div><b>${esc(LV(a,"title"))}</b><span>${esc(LV(a,"summary")||'')}</span></div></a>`;
}
function bindProgCards(el){el.querySelectorAll('[data-prog]').forEach(c=>c.onclick=()=>programDetail(db.find('programs',c.dataset.prog)))}
function programDetail(p){
  const imgs=[...(p.poster?[p.poster]:[]),...(p.images||[])];
  const m=modal(p.title,`${imgs.length?`<div class="gal" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin-bottom:14px">${imgs.map(s=>`<div class="gi" data-lb="${s}"><div class="im"><img src="${s}" alt=""></div></div>`).join('')}</div>`:''}
    <dl class="kv"><dt>Kategori</dt><dd>${esc(p.category)}</dd><dt>Status</dt><dd>${PROG_STATUS[p.status]||p.status}</dd><dt>Tarikh</dt><dd>${fmtDL(p.date)}${p.endDate?' – '+fmtDL(p.endDate):''}</dd><dt>Tempat</dt><dd>${esc(p.venue||'-')}</dd><dt>Kumpulan sasaran</dt><dd>${esc(p.target||'-')}</dd>
    <dt>Objektif</dt><dd>${esc(p.objective||'-')}</dd>${p.participants!==''&&p.participants!=null?`<dt>Bilangan peserta</dt><dd>${esc(p.participants)}</dd>`:''}</dl>
    ${p.report?`<h4 class="mt">Laporan Pelaksanaan</h4><div class="prose">${md(p.report)}</div>`:''}${p.impact?`<h4 class="mt">Impak & Keberhasilan</h4><div class="prose">${md(p.impact)}</div>`:''}`,
    {wide:true,foot:`${p.status!=='selesai'?`<button class="btn btn-o" data-ics>${ic('cal')} Tambah ke Kalendar</button>`:''}<button class="btn btn-p" data-x>Tutup</button>`});
  m.querySelector('[data-ics]')?.addEventListener('click',()=>{const d=p.date.replace(/-/g,''),e=(p.endDate||addDays(p.date,1)).replace(/-/g,'');
    download('program.ics',`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//ARAU CARE//MS\r\nBEGIN:VEVENT\r\nUID:${p.id}@araucare\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').slice(0,15)}Z\r\nDTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${p.endDate?addDays(p.endDate,1).replace(/-/g,''):e}\r\nSUMMARY:${p.title}\r\nLOCATION:${p.venue||''}\r\nDESCRIPTION:${(p.objective||'').replace(/\n/g,' ')}\r\nEND:VEVENT\r\nEND:VCALENDAR`,'text/calendar')});
  m.querySelectorAll('[data-lb]').forEach(g=>g.onclick=()=>window.open().document.write(`<img src="${g.dataset.lb}" style="max-width:100%">`));
}

/* ================= HOME ================= */
/* Tiga kumpulan pengguna portal: Pelawat, Pelajar, Admin / Kaunselor */
const USER_GROUPS=[
  {k:'pelawat',icon:'globe',title:'Pelawat',desc:'Melihat maklumat, program dan sumber UPBK.',roles:[],login:false,
   items:[['#/profil','Profil & perkhidmatan UPBK'],['#/program','Program & aktiviti'],['#/sumber','Sumber psikoedukasi'],['#/emora','Ruang kesejahteraan EMORA'],['#/hubungi','Hubungi UPBK']]},
  {k:'pelajar',icon:'user',title:'Pelajar',desc:'Membuat tempahan, menyemak status dan mengakses bahan.',roles:['pelajar'],login:true,
   items:[['#/avis','Tempah sesi kaunseling (AVIS)'],['#/avis?tab=saya','Semak status tempahan'],['#/saya','Dashboard peribadi'],['#/sumber','Akses bahan psikoedukasi'],['#/kerjaya','Ujian & perancangan kerjaya']]},
  {k:'staf',icon:'shield',title:'Admin / Kaunselor',desc:'Mengurus tempahan, kandungan, program dan laporan.',roles:['admin','kaunselor','kandungan','pengurusan'],login:true,
   items:[['#/avis','Urus tempahan AVIS'],['#/admin?tab=halaman','Urus kandungan portal'],['#/admin?tab=program','Urus program & aktiviti'],['#/admin?tab=laporan','Laporan & analitik']]}
];
const userGroupOf=u=>!u?'pelawat':u.role==='pelajar'?'pelajar':'staf';
function userGroupsHTML(){const u=Auth.user(),g=userGroupOf(u);
  return `<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><div><div class="k">Pengguna Portal</div><h2>Siapa yang menggunakan ARAU CARE?</h2></div></div>
  <div class="grid g3">${USER_GROUPS.map(G=>`<div class="card" style="${G.k===g?'border-color:var(--teal);box-shadow:0 0 0 2px var(--tealsoft)':''}">
    <div style="display:flex;gap:12px;align-items:center"><span class="ic-box">${ic(G.icon)}</span><div><h3 style="margin:0">${G.title}</h3>${G.k===g?'<span class="pill">Anda</span>':G.login?'<span class="pill gray">Perlu log masuk</span>':'<span class="pill sage">Tanpa log masuk</span>'}</div></div>
    <p class="small muted">${G.desc}</p><ul class="small" style="padding-left:1.1em;margin:0 0 12px">${G.items.map(([h,l])=>`<li><a href="${h}">${l}</a></li>`).join('')}</ul>
    ${G.k===g?'':G.login&&!u?`<a class="btn btn-o btn-sm" href="#/login">${ic('user')} Log masuk sebagai ${G.title}</a>`:''}</div>`).join('')}</div></div></section>`;
}

route('/',{title:'Utama',render(el){
  const anns=db.all('announcements').filter(a=>a.active);
  const t=todayStr(),y=String(new Date().getFullYear());
  const up=db.all('programs').filter(p=>p.date>=t&&p.status!=='selesai').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  const arts=published().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
  const done=db.all('bookings').filter(b=>b.status==='selesai').length;
  el.innerHTML=`
  <section class="hero"><div class="wrap">
    <div><span class="tag">UPBK MRSM Arau · Student Wellbeing &amp; Guidance Hub</span>
      <div class="full">Arau Counseling, Awareness, Resilience &amp; Empowerment</div>
      <h1>ARAU CARE</h1><p class="lead"><b>Guiding Students, Empowering Futures.</b> Ruang selamat untuk mendapatkan bimbingan, menjaga kesejahteraan emosi dan merancang masa depan anda.</p>
      <div class="btns mt"><a class="btn btn-p" href="#/avis">${ic('cal')} Tempah Sesi Kaunseling</a><a class="btn btn-o" href="#/emora" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)">${ic('smile')} Check-in EMORA</a></div></div>
    <div class="slider" aria-roledescription="carousel">${anns.length?anns.map((a,i)=>`<div class="slide ${i?'':'on'}">${a.image?`<img src="${a.image}" alt="">`:''}<div class="k">Pengumuman</div><h3>${esc(LV(a,"title"))}</h3><p>${esc(LV(a,"body"))}</p>${a.link?`<a class="btn btn-sm btn-p" href="${esc(a.link)}">${esc(LV(a,"linkText")||'Lihat')} →</a>`:''}</div>`).join(''):'<div class="slide on"><h3>Tiada pengumuman semasa</h3></div>'}
      <div class="sdots">${anns.map((a,i)=>`<button class="${i?'':'on'}" aria-label="Pengumuman ${i+1}" data-s="${i}"></button>`).join('')}</div></div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sh"><div><div class="k">Akses Pantas</div><h2>Apa yang anda perlukan hari ini?</h2></div></div>
    <div class="grid g4">
      ${[['#/avis','cal','AVIS – Tempah Sesi','Tempah sesi kaunseling secara dalam talian',''],['#sos','phone','Bantuan Segera','Perlukan bantuan sekarang? Tanpa menunggu','red'],['#/emora','smile','EMORA','Check-in emosi, mood tracker & relaksasi','sage'],['#/kerjaya','compass','Kerjaya & Hala Tuju','RIASEC, direktori kerjaya & perancangan','navy'],
        ['#/akademik','grad','Kemahiran Belajar','Teknik, jadual belajar & pomodoro',''],['#/program','flag','Program & Aktiviti','Takwim, kalendar & galeri program','sage'],['#/sumber','book','Info Psikoedukasi','Artikel, video & bahan bacaan','navy'],['#/prs','users','Rakan Sebaya (PRS)','Berbual dengan rakan terlatih','']]
        .map(([h,i,b,s,c])=>`<a class="card qa click ${c}" href="${h}" ${h==='#sos'?'data-sos':''}><span class="ic">${ic(i)}</span><b>${b}</b><span>${s}</span></a>`).join('')}
    </div></div></section>
  ${userGroupsHTML()}
  <section class="sec alt"><div class="wrap grid g2" style="align-items:center">
    <div><div class="k" style="color:var(--sage2);font-weight:700;letter-spacing:1.3px;font-size:.75rem;text-transform:uppercase">EMORA · Emotional Wellness Space</div><h2>Bagaimana perasaan anda hari ini?</h2><p class="muted">Pilih emosi anda untuk mendapatkan cadangan aktiviti yang sesuai. Rekod mood anda adalah peribadi.</p></div>
    <div class="emos">${EMOTIONS.map(e=>`<a class="emo" href="#/emora?e=${e.k}"><span class="e">${e.e}</span>${e.l}</a>`).join('')}</div>
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="sh"><div><div class="k">Program & Aktiviti</div><h2>Program Akan Datang</h2></div><a class="btn btn-o btn-sm" href="#/program">Lihat takwim penuh →</a></div>
    ${up.length?`<div class="grid g3">${up.map(programCard).join('')}</div>`:'<div class="empty">Tiada program akan datang buat masa ini.</div>'}
  </div></section>
  <section class="sec alt"><div class="wrap">
    <div class="sh"><div><div class="k">Psikoedukasi</div><h2>Bahan Terkini</h2></div><a class="btn btn-o btn-sm" href="#/sumber">Semua bahan →</a></div>
    ${arts.length?`<div class="grid g3">${arts.map(articleCard).join('')}</div>`:'<div class="empty">Belum ada bahan diterbitkan.</div>'}
  </div></section>
  <section class="sec"><div class="wrap">
    <div class="card"><div class="sh" style="margin-bottom:12px"><h3 style="margin:0">ARAU CARE dalam angka</h3><span class="small muted">Dikira secara automatik daripada data sistem</span></div>
    <div class="stats-strip">
      <div class="stat"><b>${db.all('programs').filter(p=>String(p.date).startsWith(y)).length}</b><span>Program direkod tahun ${y}</span></div>
      <div class="stat"><b>${published().length}</b><span>Bahan psikoedukasi diterbitkan</span></div>
      <div class="stat"><b>${done}</b><span>Sesi kaunseling selesai (AVIS)</span></div>
      <div class="stat"><b>${counselors().length}</b><span>Kaunselor berdaftar</span></div>
    </div></div>
  </div></section>`;
  let cur=0;const slides=$$('.slide',el),dots=$$('.sdots button',el);
  const show=i=>{cur=(i+slides.length)%slides.length;slides.forEach((s,j)=>s.classList.toggle('on',j===cur));dots.forEach((d,j)=>d.classList.toggle('on',j===cur))};
  dots.forEach(d=>d.onclick=()=>show(+d.dataset.s));if(slides.length>1)every(()=>show(cur+1),6000);
  el.querySelector('[data-sos]').onclick=e=>{e.preventDefault();openSOS()};
  bindProgCards(el);
}});

/* ================= PROFIL ================= */
route('/profil',{title:'Profil UPBK',render(el){
  const S=db.S,v=sectionsView('profil');const cs=counselors();
  const org=(S.org||'').split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(x=>x[0]);
  el.innerHTML=pageHead('Profil UPBK','Unit Perkhidmatan Bimbingan dan Kaunseling MRSM Arau — mengenali unit, kaunselor dan prinsip perkhidmatan kami.','info')+
  `<div class="wrap sec"><div class="split"><nav class="toc"><div class="th">Kandungan</div>${v.toc}<a href="#sec-org" data-jump="sec-org">Carta Organisasi</a><a href="#sec-kaunselor" data-jump="sec-kaunselor">Profil Kaunselor</a><a href="#sec-waktu" data-jump="sec-waktu">Waktu Operasi & Lokasi</a></nav>
  <div>${v.body}
   <article class="block" id="sec-org"><h2>Carta Organisasi UPBK</h2><div class="org">${org.map(o=>`<div class="lvl"><div class="on"><span>${esc(o[0])}</span><b>${esc(o[1]||'')}</b></div></div>`).join('')}
     <div class="lvl">${cs.map(c=>`<div class="on"><span>${esc(c.jawatan||'Kaunselor')}</span><b>${esc(c.name)}</b></div>`).join('')||'<div class="on"><span>Kaunselor</span><b>[Akan dikemas kini]</b></div>'}</div>
     <div class="lvl"><div class="on" style="border-top-color:var(--sage)"><span>Pembimbing Rakan Sebaya</span><b>Ahli PRS</b></div></div></div></article>
   <article class="block" id="sec-kaunselor"><h2>Profil & Biodata Ringkas Kaunselor</h2><div class="grid g2">${cs.map(c=>`<div class="card flat prof"><div class="ph">${c.photo?`<img src="${c.photo}" alt="">`:initials(c.name)}</div><div><b style="color:var(--navy)">${esc(c.name)}</b><div class="small muted">${esc(c.jawatan||'Kaunselor')}</div><p class="small" style="margin:.4em 0">${esc(c.bio||'')}</p>${c.kepakaran?`<span class="pill sage">${esc(c.kepakaran)}</span>`:''}</div></div>`).join('')||'<div class="empty">Profil kaunselor akan dikemas kini.</div>'}</div></article>
   <article class="block" id="sec-waktu"><h2>Waktu Operasi & Lokasi Bilik Kaunseling</h2><div class="grid g2"><div class="card flat"><div class="ic-box">${ic('clock')}</div><h3 class="mt">Waktu Operasi</h3><p>${esc(S.hours)}</p></div><div class="card flat"><div class="ic-box">${ic('map')}</div><h3 class="mt">Lokasi</h3><p>${esc(S.location)}<br><span class="small muted">${esc(S.address)}</span></p><a href="#/hubungi">Lihat peta →</a></div></div></article>
  </div></div></div>`;bindJump(el);
}});

/* ================= PERKHIDMATAN ================= */
route('/perkhidmatan',{title:'Perkhidmatan Kaunseling',render(el){
  const secs=db.d.pages.perkhidmatan||[];const intro=secs[0],svc=secs.slice(1);
  const icons=['user','users','grad','compass','spark','heart','refresh','smile','msg','phone'];
  el.innerHTML=pageHead('Perkhidmatan Kaunseling','Perkhidmatan bimbingan dan kaunseling yang percuma, sulit dan mesra pelajar.','msg')+
  `<div class="wrap sec">${intro?`<div class="block prose">${enNote(intro)+md(LV(intro,"body"))}</div>`:''}
   <div class="grid g3">${svc.map((s,i)=>`<div class="card click qa ${s.title.includes('Krisis')?'red':''}" data-svc="${s.id}"><span class="ic">${ic(icons[i%icons.length])}</span><b>${esc(LV(s,"title"))}</b><span>${esc((LV(s,"body").match(/\*\*(?:Penerangan|Description):\*\*\s*(.*)/)||[,''])[1].slice(0,120))}</span><span style="color:var(--teal);font-weight:700">Maklumat lanjut →</span></div>`).join('')}</div>
   <div class="grid g2 mt2" style="align-items:start">
    <div><h2>Prosedur Mendapatkan Perkhidmatan</h2><div class="steps">
      <div><div><b>Kenal pasti keperluan</b><br><span class="small muted">Kecemasan? Tekan Bantuan Segera. Jika tidak, teruskan.</span></div></div>
      <div><div><b>Log masuk ke AVIS</b><br><span class="small muted">Gunakan ID pelajar yang diberikan.</span></div></div>
      <div><div><b>Isi borang tempahan</b><br><span class="small muted">Pilih perkhidmatan, kaunselor, tarikh, masa dan nyatakan tujuan.</span></div></div>
      <div><div><b>Tunggu pengesahan</b><br><span class="small muted">Status "Menunggu Pengesahan" → "Diluluskan" atau "Dijadualkan Semula".</span></div></div>
      <div><div><b>Hadir sesi</b><br><span class="small muted">Datang ke bilik kaunseling pada masa yang ditetapkan.</span></div></div>
      <div><div><b>Susulan</b><br><span class="small muted">Beri maklum balas dan tempah sesi susulan jika perlu.</span></div></div>
    </div><div class="btns mt"><a class="btn btn-p" href="#/avis">${ic('cal')} Tempah sekarang</a><button class="btn btn-d" data-sos>${ic('phone')} Bantuan Segera</button></div></div>
    <div><h2>Soalan Lazim (FAQ)</h2>${(db.d.pages.faq||[]).map(f=>`<details class="acc"><summary>${esc(LV(f,"title"))}</summary><div class="ab prose tr-ok">${md(LV(f,"body"))}</div></details>`).join('')}</div>
   </div></div>`;
  el.querySelectorAll('[data-svc]').forEach(c=>c.onclick=()=>{const s=svc.find(x=>x.id===c.dataset.svc);modal(LV(s,"title"),`<div class="prose">${md(LV(s,"body").replace(/\n\*\*/g,'\n\n**'))}</div>`,{foot:`<a class="btn btn-p" href="#/avis">Tempah melalui AVIS</a>`})});
  el.querySelector('[data-sos]').onclick=()=>openSOS();
}});

/* ================= EMORA ================= */
const emoOf=k=>EMOTIONS.find(e=>e.k===k);
route('/emora',{title:'EMORA – Emotional Wellness Space',render(el,params){
  const u=Auth.user();const v=sectionsView('emora');
  el.innerHTML=pageHead('EMORA – Emotional Wellness Space','Ruang tenang untuk mengenali, menjejak dan menjaga emosi anda. Rekod anda adalah peribadi.','smile','emora')+
  `<div class="wrap sec">
   <div class="grid g2" style="align-items:start">
    <div class="card"><h2>${ic('heart')} Emotional Check-in</h2><p class="muted small">Bagaimana perasaan anda sekarang?</p>
      <div class="emos" id="emos">${EMOTIONS.map(e=>`<button class="emo" data-e="${e.k}" aria-pressed="false"><span class="e">${e.e}</span>${e.l}</button>`).join('')}</div>
      <label class="f mt"><span>Intensiti emosi: <b id="intv">3</b> / 5</span><input type="range" min="1" max="5" value="3" id="int"></label>
      <label class="f mt">Nota ringkas (pilihan)<textarea id="enote" rows="2" placeholder="Apa yang menyebabkan perasaan ini?"></textarea></label>
      <div class="btns mt"><button class="btn btn-p" id="saveEmo">${ic('check')} Simpan Check-in</button></div>
      ${u?'':`<div class="mt">${needLogin('Anda boleh mencuba check-in tanpa log masuk, tetapi rekod hanya disimpan selepas log masuk.')}</div>`}
      <div id="emoTips" class="mt"></div></div>
    <div class="card"><h2>${ic('chart')} Mood Tracker</h2><div id="tracker"></div></div>
   </div>
   <div id="riskBox"></div>
   <div class="grid g2 mt2" style="align-items:start">
    <div class="card"><h2>${ic('wind')} Teknik Pernafasan & Relaksasi</h2>
      <div class="chips"><button class="chip on" data-bp="box">Pernafasan Kotak 4-4-4-4</button><button class="chip" data-bp="478">Pernafasan 4-7-8</button></div>
      <div class="breath"><div class="bcirc" id="bc">Sedia</div><div class="small muted" id="bcount">Kitaran: 0</div><div class="btns"><button class="btn btn-p" id="bstart">Mula</button><button class="btn btn-o" id="bstop">Henti</button></div></div></div>
    <div class="card"><h2>${ic('target')} Grounding 5-4-3-2-1</h2><p class="small muted">Bawa fikiran kembali ke saat ini. Klik setiap langkah selepas melakukannya.</p>
      <div class="chk-list" id="ground">${['5 perkara yang anda boleh LIHAT','4 perkara yang anda boleh SENTUH','3 bunyi yang anda boleh DENGAR','2 bau yang anda boleh HIDU','1 perkara yang anda boleh RASA / syukuri'].map((s,i)=>`<label><input type="checkbox"> ${s}</label>`).join('')}</div>
      <h3 class="mt2">${ic('spark')} Kata-kata Motivasi</h3><p class="quote" id="quote"></p><button class="btn btn-o btn-sm" id="nextQ">${ic('refresh')} Kata seterusnya</button></div>
   </div>
   <div class="grid g2 mt2" style="align-items:start">
    <div class="card"><h2>${ic('heart')} Self-care Corner</h2><p class="small muted">Senarai semak penjagaan diri hari ini (${fmtD(todayStr())}).</p><div class="chk-list" id="sc"></div><div class="bar mt"><i id="scbar" style="width:0"></i></div></div>
    <div class="card"><h2>${ic('edit')} Jurnal Emosi</h2>${u?`<form class="form" id="jf"><input name="title" placeholder="Tajuk (pilihan)"><textarea name="text" rows="3" placeholder="Tulis perasaan, refleksi atau perkara yang disyukuri…" required></textarea><div class="btns"><button class="btn btn-p btn-sm">Simpan Jurnal</button><button type="button" class="btn btn-g btn-sm" id="jprompt">Beri saya soalan refleksi</button></div></form><div id="jlist" class="mt"></div>`:needLogin('Log masuk untuk menulis jurnal peribadi anda.')}</div>
   </div>
   <div class="split mt2"><nav class="toc"><div class="th">Panduan EMORA</div>${v.toc}<a href="#sec-media" data-jump="sec-media">Video & Infografik</a></nav><div>${v.body}
     <article class="block" id="sec-media"><h2>Video & Infografik Kesejahteraan Mental</h2><div class="grid g2">${published().filter(a=>['video','infografik','poster'].includes(a.type)).map(articleCard).join('')||'<div class="empty">Video dan infografik akan dimuat naik oleh UPBK. Lihat juga <a href="#/sumber">Info & Psikoedukasi</a>.</div>'}</div></article></div></div>
  </div>`;
  bindJump(el);
  let sel=params.get('e')||null;
  const pick=k=>{sel=k;$$('.emo',el).forEach(b=>{b.classList.toggle('on',b.dataset.e===k);b.setAttribute('aria-pressed',b.dataset.e===k)});showTips(k)};
  const showTips=k=>{const e=emoOf(k);if(!e)return;$('#emoTips').innerHTML=`<div class="note ${e.v<0?'info':'ok'}"><b>${e.e} Cadangan untuk perasaan ${e.l.toLowerCase()}:</b><ul style="margin:.4em 0 0;padding-left:1.2em">${EMO_TIPS[k].map(t=>`<li>${t}</li>`).join('')}</ul></div>`};
  $$('.emo',el).forEach(b=>b.onclick=()=>pick(b.dataset.e));if(sel)pick(sel);
  $('#int').oninput=e=>$('#intv').textContent=e.target.value;
  const drawTracker=()=>{
    const box=$('#tracker');if(!u){box.innerHTML=needLogin('Log masuk untuk melihat trend mood peribadi anda.');return}
    const ms=db.all('moods').filter(m=>m.uid===u.id).sort((a,b)=>a.at.localeCompare(b.at));const last=ms.slice(-14);
    box.innerHTML=last.length?`${lineChart(last.map(m=>{const e=emoOf(m.emo);return{label:fmtD(m.at.slice(0,10)).slice(0,6),value:e.v*m.int/2,color:e.v<0?'#C8463F':'#0E8C8A'}}),{min:-5,max:5})}
      <p class="small muted">Skala: +5 sangat positif, −5 sangat negatif (emosi × intensiti).</p>
      <div style="max-height:200px;overflow:auto">${ms.slice().reverse().slice(0,20).map(m=>{const e=emoOf(m.emo);return `<div class="line" style="margin-bottom:6px"><span>${e.e} <b>${e.l}</b> · ${m.int}/5 <span class="small muted">${fmtDT(m.at)}</span>${m.note?`<br><span class="small">${esc(m.note)}</span>`:''}</span><button class="btn btn-g btn-sm" data-dm="${m.id}" title="Padam">${ic('trash')}</button></div>`}).join('')}</div>`:'<div class="empty small">Belum ada check-in. Mulakan dengan memilih emosi anda.</div>';
    box.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{db.del('moods',b.dataset.dm);drawTracker();drawRisk()});
  };
  const drawRisk=()=>{
    if(!u){$('#riskBox').innerHTML='';return}
    const last=db.all('moods').filter(m=>m.uid===u.id).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,5);
    const neg=last.filter(m=>emoOf(m.emo).v<0&&m.int>=4).length;
    $('#riskBox').innerHTML=neg>=3?`<div class="note red mt2"><b>${ic('heart')} Kami perasan anda melalui masa yang sukar kebelakangan ini.</b><p style="margin:.4em 0">Anda tidak perlu menghadapinya seorang diri. Bercakap dengan kaunselor boleh membantu.</p><div class="btns"><a class="btn btn-p btn-sm" href="#/avis">Tempah sesi AVIS</a><button class="btn btn-d btn-sm" data-sos2>Bantuan Segera</button><a class="btn btn-o btn-sm" href="#/prs">Berbual dengan PRS</a></div></div>`:'';
    $('[data-sos2]',el)?.addEventListener('click',()=>openSOS());
  };
  $('#saveEmo').onclick=()=>{
    if(!sel)return toast('Sila pilih emosi dahulu.','err');
    if(!u){toast('Check-in dicatat untuk sesi ini sahaja. Log masuk untuk menyimpan.');return}
    db.add('moods',{uid:u.id,emo:sel,int:+$('#int').value,note:$('#enote').value.trim(),at:nowISO()});
    $('#enote').value='';toast('Check-in disimpan. Terima kasih kerana mengambil berat tentang diri anda.','ok');drawTracker();drawRisk();
  };
  drawTracker();drawRisk();
  // pernafasan
  let bp='box',bt=null,cyc=0;const bc=$('#bc');
  const PAT={box:[['Tarik nafas',4,1],['Tahan',4,1],['Hembus',4,.6],['Tahan',4,.6]],'478':[['Tarik nafas',4,1],['Tahan',7,1],['Hembus perlahan',8,.6]]};
  const stopB=()=>{clearTimeout(bt);bt=null;bc.textContent='Sedia';bc.style.transform='scale(.6)'};
  const runB=(i=0)=>{const ph=PAT[bp][i];let s=ph[1];bc.style.transitionDuration=ph[1]+'s';bc.style.transform=`scale(${ph[2]})`;
    const tick=()=>{bc.innerHTML=`${ph[0]}<br>${s}`;if(s--<=0){const n=(i+1)%PAT[bp].length;if(n===0)$('#bcount').textContent='Kitaran: '+(++cyc);runB(n)}else bt=setTimeout(tick,1000)};tick()};
  $$('[data-bp]',el).forEach(b=>b.onclick=()=>{bp=b.dataset.bp;$$('[data-bp]',el).forEach(x=>x.classList.toggle('on',x===b));stopB()});
  $('#bstart').onclick=()=>{stopB();cyc=0;$('#bcount').textContent='Kitaran: 0';runB()};$('#bstop').onclick=stopB;
  window.addEventListener('hashchange',stopB,{once:true});
  // grounding, quotes
  $$('#ground label',el).forEach(l=>l.querySelector('input').onchange=e=>l.classList.toggle('done',e.target.checked));
  let qi=Math.floor(Math.random()*QUOTES.length);const showQ=()=>$('#quote').textContent='“'+QUOTES[qi%QUOTES.length]+'”';showQ();$('#nextQ').onclick=()=>{qi++;showQ()};
  // self-care
  const sk=(u?u.id:'guest')+'|'+todayStr();
  const drawSC=()=>{const st=db.d.selfcare[sk]||[];$('#sc').innerHTML=SELFCARE.map((s,i)=>`<label class="${st.includes(i)?'done':''}"><input type="checkbox" data-sc="${i}" ${st.includes(i)?'checked':''}> ${s}</label>`).join('');
    $('#scbar').style.width=(st.length/SELFCARE.length*100)+'%';
    $$('[data-sc]',el).forEach(c=>c.onchange=()=>{let a=db.d.selfcare[sk]||[];const i=+c.dataset.sc;a=c.checked?[...a,i]:a.filter(x=>x!==i);db.d.selfcare[sk]=a;db.save();drawSC()})};drawSC();
  // jurnal
  if(u){const PROMPTS=['Apakah tiga perkara yang saya syukuri hari ini?','Apakah cabaran hari ini dan apa yang saya pelajari?','Bilakah saya berasa paling tenang minggu ini?','Apakah satu perkara baik yang saya lakukan untuk orang lain?','Apakah satu langkah kecil yang boleh saya ambil esok?'];
    const drawJ=()=>{const js=db.all('journals').filter(j=>j.uid===u.id).sort((a,b)=>b.at.localeCompare(a.at));
      $('#jlist').innerHTML=js.length?js.map(j=>`<details class="acc"><summary>${esc(j.title||'Jurnal')} <span class="small muted">${fmtDT(j.at)}</span></summary><div class="ab"><p style="white-space:pre-wrap">${esc(j.text)}</p><button class="btn btn-g btn-sm" data-dj="${j.id}" style="color:var(--coral)">${ic('trash')} Padam</button></div></details>`).join(''):'<p class="small muted">Belum ada catatan jurnal.</p>';
      $$('[data-dj]',el).forEach(b=>b.onclick=async()=>{if(await confirmDlg('Padam catatan jurnal ini?',{danger:true,ok:'Padam'})){db.del('journals',b.dataset.dj);drawJ()}})};
    $('#jf').onsubmit=e=>{e.preventDefault();const f=e.target;if(!f.text.value.trim())return toast('Jurnal tidak boleh kosong.','err');db.add('journals',{uid:u.id,title:f.title.value.trim(),text:f.text.value.trim(),at:nowISO()});f.reset();toast('Jurnal disimpan.','ok');drawJ()};
    $('#jprompt').onclick=()=>{$('#jf').text.value=PROMPTS[Math.floor(Math.random()*PROMPTS.length)]+'\n'};drawJ()}
}});

/* ================= QUIZ ENGINE ================= */
function likertQuiz(box,key){
  const Q=QUIZZES[key],u=Auth.user();
  box.innerHTML=`<form id="qz-${key}">${Q.items.map(([d,s],i)=>`<div class="qitem"><p>${i+1}. ${esc(s)}</p><div class="likert">${Q.scale.map((l,v)=>`<label><input type="radio" name="q${i}" value="${v+1}">${l}</label>`).join('')}</div></div>`).join('')}
   <div class="btns"><button class="btn btn-p">${ic('check')} Lihat Keputusan</button><button type="reset" class="btn btn-o">Set Semula</button></div></form><div class="mt" id="qr-${key}"></div>`;
  $('#qz-'+key).onsubmit=e=>{e.preventDefault();const f=e.target;const ans=Q.items.map((_,i)=>+(f['q'+i].value||0));
    const miss=ans.findIndex(a=>!a);if(miss>=0){toast(`Sila jawab soalan ${miss+1}.`,'err');f.querySelectorAll('.qitem')[miss].scrollIntoView({behavior:'smooth',block:'center'});return}
    const dom={};Q.items.forEach(([d],i)=>{(dom[d]=dom[d]||[]).push(ans[i])});
    const res=Object.entries(dom).map(([d,a])=>({d,avg:a.reduce((x,y)=>x+y,0)/a.length}));
    const lvl=v=>v>=4?['Kekuatan','green']:v>=3?['Sederhana — boleh dipertingkat','amber']:['Perlu diberi perhatian','red'];
    $('#qr-'+key).innerHTML=`<div class="card"><h3>Keputusan: ${esc(Q.title)}</h3>${res.map(r=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:.88rem"><b>${esc(r.d)}</b><span class="pill ${lvl(r.avg)[1]}">${lvl(r.avg)[0]} · ${r.avg.toFixed(1)}/5</span></div><div class="bar mt"><i style="width:${r.avg/5*100}%"></i></div></div>`).join('')}
      <p class="small muted mt">Keputusan ini sebagai panduan refleksi kendiri, bukan penilaian klinikal. Bincang dengan kaunselor untuk tafsiran lanjut.</p>
      <div class="btns">${u?'':needLogin('Log masuk untuk menyimpan keputusan kuiz.')}<button class="btn btn-o btn-sm" onclick="window.print()">${ic('printer')} Cetak / PDF</button><a class="btn btn-p btn-sm" href="#/avis">Bincang dengan kaunselor</a></div></div>`;
    if(u){db.add('quizResults',{uid:u.id,quiz:key,title:Q.title,result:res.map(r=>`${r.d}: ${r.avg.toFixed(1)}`).join(' · '),at:nowISO()});toast('Keputusan disimpan ke Dashboard Saya.','ok')}
    $('#qr-'+key).scrollIntoView({behavior:'smooth'})};
}
function goalsWidget(box,type){
  const u=Auth.user();if(!u){box.innerHTML=needLogin('Log masuk untuk menyimpan matlamat anda.');return}
  const draw=()=>{const gs=db.all('goals').filter(g=>g.uid===u.id&&g.type===type);
    box.innerHTML=`<form class="form" id="gf-${type}"><label class="f"><span class="req">Matlamat saya (Specific)</span><input name="text" required placeholder="cth. Meningkatkan markah Matematik Tambahan"></label>
      <div class="row"><label class="f">Bagaimana diukur? (Measurable)<input name="m" placeholder="cth. daripada 60% ke 70%"></label><label class="f">Tindakan (Achievable)<input name="a" placeholder="cth. latih tubi 3 kali seminggu"></label></div>
      <div class="row"><label class="f">Mengapa penting? (Relevant)<input name="r"></label><label class="f">Tarikh sasaran (Time-bound)<input type="date" name="t"></label></div>
      <button class="btn btn-p btn-sm" style="justify-self:start">${ic('plus')} Tambah Matlamat</button></form>
      <div class="mt">${gs.map(g=>`<div class="line" style="margin-bottom:6px;${g.done?'opacity:.6':''}"><label class="chk"><input type="checkbox" data-gd="${g.id}" ${g.done?'checked':''}><span><b style="${g.done?'text-decoration:line-through':''}">${esc(g.text)}</b><br><span class="small muted">${[g.m,g.a,g.r].filter(Boolean).map(esc).join(' · ')}${g.t?' · Sasaran: '+fmtD(g.t):''}</span></span></label><button class="btn btn-g btn-sm" data-gx="${g.id}">${ic('trash')}</button></div>`).join('')||'<p class="small muted">Belum ada matlamat.</p>'}</div>`;
    $('#gf-'+type).onsubmit=e=>{e.preventDefault();const f=e.target;if(!f.text.value.trim())return toast('Nyatakan matlamat anda.','err');db.add('goals',{uid:u.id,type,text:f.text.value.trim(),m:f.m.value,a:f.a.value,r:f.r.value,t:f.t.value,done:false});toast('Matlamat ditambah.','ok');draw()};
    box.querySelectorAll('[data-gd]').forEach(c=>c.onchange=()=>{db.upd('goals',c.dataset.gd,{done:c.checked});draw()});
    box.querySelectorAll('[data-gx]').forEach(b=>b.onclick=()=>{db.del('goals',b.dataset.gx);draw()});};draw();
}

/* ================= PEMBANGUNAN DIRI ================= */
route('/diri',{title:'Pembangunan Diri & Sahsiah',render(el){
  const v=sectionsView('diri');const u=Auth.user();
  const CH=['Tegur dan puji 3 orang rakan minggu ini','Bangun awal dan ikut rutin pagi selama 5 hari','Sertai satu aktiviti / kelab baharu','Tulis 3 kekuatan diri dan contoh bila ia digunakan','Selesaikan satu tugasan tanpa menangguh','Bantu seorang rakan tanpa diminta','Kurangkan masa skrin bukan akademik sebanyak 1 jam sehari','Bentangkan idea dalam perbincangan kelas'];
  el.innerHTML=pageHead('Pembangunan Diri & Sahsiah','Membina jati diri, karakter, kepimpinan dan kemahiran insaniah pelajar MRSM.','spark')+
  `<div class="wrap sec"><div class="tabs" role="tablist"><button class="on" data-t="a">Artikel & Panduan</button><button data-t="b">Kuiz Penilaian Kendiri</button><button data-t="c">Modul Latihan Kendiri</button><button data-t="d">Matlamat SMART</button></div>
   <div data-p="a"><div class="split"><nav class="toc"><div class="th">Topik</div>${v.toc}</nav><div>${v.body}</div></div></div>
   <div data-p="b" class="hidden"><div class="card"><h2>${QUIZZES.diri.title}</h2><p class="muted small">Jawab dengan jujur berdasarkan diri anda sekarang.</p><div id="qbox"></div></div></div>
   <div data-p="c" class="hidden"><div class="card"><h2>Modul Latihan Kendiri — Cabaran Mingguan</h2><p class="muted small">Pilih cabaran dan tandakan apabila selesai. Kemajuan anda disimpan.</p><div class="chk-list" id="mod"></div><div class="bar mt"><i id="modbar"></i></div></div></div>
   <div data-p="d" class="hidden"><div class="card"><h2>Pembina Matlamat SMART</h2><div id="gbox"></div></div></div></div>`;
  tabs(el);bindJump(el);likertQuiz($('#qbox'),'diri');goalsWidget($('#gbox'),'diri');
  const mk='mod|'+(u?u.id:'guest');
  const drawM=()=>{const st=db.d.selfcare[mk]||[];$('#mod').innerHTML=CH.map((c,i)=>`<label class="${st.includes(i)?'done':''}"><input type="checkbox" data-m="${i}" ${st.includes(i)?'checked':''}> ${c}</label>`).join('');$('#modbar').style.width=st.length/CH.length*100+'%';
    $$('[data-m]',el).forEach(c=>c.onchange=()=>{let a=db.d.selfcare[mk]||[];const i=+c.dataset.m;a=c.checked?[...a,i]:a.filter(x=>x!==i);db.d.selfcare[mk]=a;db.save();drawM()})};drawM();
}});
function tabs(el,onSwitch){const bs=$$('.tabs button',el);bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.classList.toggle('on',x===b));$$('[data-p]',el).forEach(p=>p.classList.toggle('hidden',p.dataset.p!==b.dataset.t));onSwitch&&onSwitch(b.dataset.t)})}

/* ================= KERJAYA ================= */
route('/kerjaya',{title:'Kerjaya & Hala Tuju Pendidikan',render(el){
  const v=sectionsView('kerjaya');const u=Auth.user();
  const fields=[...new Set(CAREERS.map(c=>c.f))].sort();
  el.innerHTML=pageHead('Kerjaya & Hala Tuju Pendidikan','Pusat eksplorasi kerjaya: kenali diri, teroka bidang dan rancang laluan pendidikan anda.','compass')+
  `<div class="wrap sec"><div class="tabs"><button class="on" data-t="riasec">Inventori RIASEC</button><button data-t="dir">Direktori Kerjaya</button><button data-t="info">Panduan Kerjaya</button><button data-t="kuiz">Kuiz Kesediaan</button><button data-t="plan">Perancangan Kerjaya Saya</button></div>
   <div data-p="riasec"><div class="card"><h2>Inventori Minat Kerjaya RIASEC</h2><p class="muted small">Nilaikan setiap aktiviti mengikut sejauh mana anda menyukainya. Tiada jawapan betul atau salah.</p>
     <form id="rf">${RIASEC_Q.map(([t,s],i)=>`<div class="qitem"><p>${i+1}. ${esc(s)}</p><div class="likert">${['Tidak suka','Kurang suka','Neutral','Suka','Sangat suka'].map((l,v)=>`<label><input type="radio" name="r${i}" value="${v}">${l}</label>`).join('')}</div></div>`).join('')}
     <div class="btns"><button class="btn btn-p">${ic('check')} Lihat Profil RIASEC</button></div></form><div id="rr" class="mt"></div></div></div>
   <div data-p="dir" class="hidden"><div class="searchbar mb"><input type="search" id="cq" placeholder="Cari kerjaya…"><select id="cf"><option value="">Semua bidang</option>${fields.map(f=>`<option>${f}</option>`).join('')}</select><select id="ct"><option value="">Semua tag</option><option>STEM</option><option>Digital</option><option>TVET</option></select><select id="cr"><option value="">Semua jenis RIASEC</option>${Object.entries(RIASEC_TYPES).map(([k,t])=>`<option value="${k}">${k} – ${t.n}</option>`).join('')}</select></div><div class="grid g3" id="clist"></div></div>
   <div data-p="info" class="hidden"><div class="split"><nav class="toc"><div class="th">Topik</div>${v.toc}</nav><div>${v.body}</div></div></div>
   <div data-p="kuiz" class="hidden"><div class="card"><h2>${QUIZZES.sedia.title}</h2><div id="kq"></div></div></div>
   <div data-p="plan" class="hidden"><div class="card" id="planBox"></div></div></div>`;
  tabs(el);bindJump(el);likertQuiz($('#kq'),'sedia');
  const drawDir=()=>{const q=$('#cq').value.toLowerCase(),f=$('#cf').value,t=$('#ct').value,r=$('#cr').value;
    const list=CAREERS.filter(c=>(!q||c.n.toLowerCase().includes(q)||c.f.toLowerCase().includes(q))&&(!f||c.f===f)&&(!t||c.t.includes(t))&&(!r||c.r.includes(r)));
    $('#clist').innerHTML=list.map(c=>`<div class="card flat"><div class="chips">${c.r.split('').map(x=>`<span class="pill" style="background:${RIASEC_TYPES[x].c}22;color:${RIASEC_TYPES[x].c}">${x}</span>`).join('')}${c.t.map(x=>`<span class="pill gray">${x}</span>`).join('')}</div><h3 class="mt" style="font-size:1rem">${esc(c.n)}</h3><div class="small muted">${esc(c.f)}</div><p class="small mt" style="margin-bottom:0">${ic('grad')} ${esc(c.p)}</p></div>`).join('')||'<div class="empty">Tiada kerjaya sepadan.</div>'};
  ['cq','cf','ct','cr'].forEach(id=>$('#'+id).oninput=drawDir);drawDir();
  $('#rf').onsubmit=e=>{e.preventDefault();const f=e.target;const sc={R:0,I:0,A:0,S:0,E:0,C:0};
    for(let i=0;i<RIASEC_Q.length;i++){const v=f['r'+i].value;if(v===''){toast(`Sila jawab item ${i+1}.`,'err');f.querySelectorAll('.qitem')[i].scrollIntoView({behavior:'smooth',block:'center'});return}sc[RIASEC_Q[i][0]]+=+v}
    const top=Object.entries(sc).sort((a,b)=>b[1]-a[1]);const code=top.slice(0,3).map(x=>x[0]).join('');
    const match=CAREERS.map(c=>({c,s:c.r.split('').reduce((s,x)=>s+(code.indexOf(x)>=0?3-code.indexOf(x):0),0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,9);
    $('#rr').innerHTML=`<div class="card"><h3>Kod Holland anda: <span style="color:var(--teal);font-size:1.6rem;letter-spacing:3px">${code}</span></h3>
      ${barChart(top.map(([k,v])=>({label:RIASEC_TYPES[k].n.split(' ')[0],value:v,color:RIASEC_TYPES[k].c})),{horizontal:true})}
      <div class="grid g3 mt">${top.slice(0,3).map(([k])=>`<div class="card flat" style="border-top:3px solid ${RIASEC_TYPES[k].c}"><b>${k} · ${RIASEC_TYPES[k].n}</b><p class="small" style="margin:.3em 0 0">${RIASEC_TYPES[k].d}</p></div>`).join('')}</div>
      <h3 class="mt">Cadangan kerjaya untuk diterokai</h3><div class="chips">${match.map(x=>`<span class="pill navy">${esc(x.c.n)}</span>`).join('')}</div>
      <p class="small muted mt">Inventori ini sebagai panduan penerokaan sahaja. Bincang dengan kaunselor kerjaya untuk perancangan lanjut.</p>
      <div class="btns">${u?'':needLogin('Log masuk untuk menyimpan keputusan RIASEC.')}<button class="btn btn-o btn-sm" onclick="window.print()">${ic('printer')} Cetak / PDF</button><a class="btn btn-p btn-sm" href="#/avis">Tempah bimbingan kerjaya</a></div></div>`;
    if(u){db.add('quizResults',{uid:u.id,quiz:'riasec',title:'Inventori RIASEC',result:`Kod ${code} (${top.map(([k,v])=>k+':'+v).join(', ')})`,code,at:nowISO()});toast('Keputusan RIASEC disimpan.','ok')}
    $('#rr').scrollIntoView({behavior:'smooth'})};
  const pb=$('#planBox');
  if(!u){pb.innerHTML=`<h2>Perancangan Kerjaya Individu</h2>${needLogin('Log masuk untuk membina dan menyimpan pelan kerjaya anda.')}`}
  else{const pl=db.all('plans').find(p=>p.uid===u.id)||{};const last=db.all('quizResults').filter(q=>q.uid===u.id&&q.quiz==='riasec').pop();
    const F=[['minat','Minat saya','textarea'],['kekuatan','Kekuatan & kemahiran saya','textarea'],['nilai','Nilai kerjaya yang penting bagi saya','text'],['k1','Pilihan kerjaya 1','text'],['k2','Pilihan kerjaya 2','text'],['k3','Pilihan kerjaya 3','text'],['laluan','Laluan selepas SPM yang dirancang','text'],['program','Program pengajian / institusi sasaran','text'],['sasaran','Sasaran keputusan SPM','text'],['pendek','Tindakan jangka pendek (tahun ini)','textarea'],['panjang','Tindakan jangka panjang (2–5 tahun)','textarea'],['biasiswa','Biasiswa / tajaan yang ingin dipohon','text']];
    pb.innerHTML=`<div class="sh"><h2 style="margin:0">Perancangan Kerjaya Individu</h2><div class="btns"><button class="btn btn-o btn-sm" onclick="window.print()">${ic('printer')} Cetak</button></div></div>${last?`<div class="note info mb">Kod RIASEC terkini anda: <b>${last.code}</b> (${fmtD(last.at.slice(0,10))})</div>`:''}
      <form class="form" id="pf">${F.map(([n,l,t])=>t==='textarea'?`<label class="f">${l}<textarea name="${n}" rows="2">${esc(pl[n]||'')}</textarea></label>`:`<label class="f">${l}<input name="${n}" value="${esc(pl[n]||'')}"></label>`).join('')}<button class="btn btn-p" style="justify-self:start">${ic('check')} Simpan Pelan</button></form>${pl.updated?`<p class="small muted mt">Dikemas kini: ${fmtDT(pl.updated)}</p>`:''}`;
    $('#pf').onsubmit=e=>{e.preventDefault();const o={};F.forEach(([n])=>o[n]=e.target[n].value.trim());if(pl.id)db.upd('plans',pl.id,o);else db.add('plans',{uid:u.id,...o,updated:nowISO()});toast('Pelan kerjaya disimpan.','ok')}}
}});

/* ================= AKADEMIK ================= */
route('/akademik',{title:'Akademik & Kemahiran Belajar',render(el){
  const v=sectionsView('akademik');const u=Auth.user();const key=u?u.id:'guest';
  const DAYS=['Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu','Ahad'];
  el.innerHTML=pageHead('Akademik & Kemahiran Belajar','Teknik belajar berkesan, pengurusan masa dan persediaan peperiksaan untuk kecemerlangan akademik.','grad')+
  `<div class="wrap sec"><div class="tabs"><button class="on" data-t="a">Teknik & Panduan</button><button data-t="j">Jadual Belajar Kendiri</button><button data-t="p">Pemasa Pomodoro</button><button data-t="g">Matlamat Akademik</button><button data-t="k">Kuiz Kemahiran Belajar</button><button data-t="m">Video & Infografik</button></div>
   <div data-p="a"><div class="split"><nav class="toc"><div class="th">Topik</div>${v.toc}</nav><div>${v.body}</div></div></div>
   <div data-p="j" class="hidden"><div class="card"><div class="sh"><div><h2 style="margin:0">Jadual Belajar Kendiri</h2><p class="small muted" style="margin:0">Klik pada petak untuk mengisi subjek / aktiviti. ${u?'Disimpan ke akaun anda.':'Disimpan pada pelayar ini (log masuk untuk simpan ke akaun).'}</p></div><div class="btns"><button class="btn btn-o btn-sm" id="slotEd">${ic('edit')} Ubah slot masa</button><button class="btn btn-o btn-sm" id="ttClear">Kosongkan</button><button class="btn btn-o btn-sm" onclick="window.print()">${ic('printer')} Cetak</button></div></div><div id="tt" style="overflow:auto"></div></div></div>
   <div data-p="p" class="hidden"><div class="card tc" style="max-width:520px;margin:auto"><h2>Pemasa Pomodoro</h2><div class="chips" style="justify-content:center"><button class="chip on" data-pm="25">Fokus 25</button><button class="chip" data-pm="5">Rehat 5</button><button class="chip" data-pm="15">Rehat panjang 15</button></div><div class="timer mt" id="pt">25:00</div><div class="small muted" id="pc">Pomodoro selesai hari ini: 0</div><div class="btns mt" style="justify-content:center"><button class="btn btn-p" id="pstart">Mula</button><button class="btn btn-o" id="ppause">Jeda</button><button class="btn btn-o" id="preset">Set semula</button></div></div></div>
   <div data-p="g" class="hidden"><div class="card"><h2>Penetapan Matlamat Akademik (SMART)</h2><div id="gbox"></div></div></div>
   <div data-p="k" class="hidden"><div class="card"><h2>${QUIZZES.belajar.title}</h2><div id="kq"></div></div></div>
   <div data-p="m" class="hidden"><div class="grid g3">${published().filter(a=>a.category==='Akademik').map(articleCard).join('')||'<div class="empty">Video dan infografik pembelajaran akan dimuat naik oleh UPBK.</div>'}</div></div></div>`;
  tabs(el);bindJump(el);likertQuiz($('#kq'),'belajar');goalsWidget($('#gbox'),'akademik');
  const getTT=()=>db.d.timetables[key]||{slots:['05:30–06:30','14:30–16:00','16:00–17:00','20:00–21:00','21:00–22:00','22:00–22:45'],cells:{}};
  const drawTT=()=>{const T=getTT();$('#tt').innerHTML=`<div class="wk" style="min-width:720px"><div class="h">Masa</div>${DAYS.map(d=>`<div class="h">${d}</div>`).join('')}${T.slots.map((s,si)=>`<div class="t">${esc(s)}</div>${DAYS.map((d,di)=>{const c=T.cells[si+'-'+di]||'';return `<div class="c ${c?'set':''}" data-c="${si}-${di}" tabindex="0">${esc(c)}</div>`}).join('')}`).join('')}</div>`;
    $$('[data-c]',el).forEach(c=>c.onclick=async()=>{const v=await promptDlg('Isi slot','Subjek / aktiviti (kosongkan untuk padam)',{required:false,value:T.cells[c.dataset.c]||''});if(v===null)return;const t=getTT();if(v)t.cells[c.dataset.c]=v;else delete t.cells[c.dataset.c];db.d.timetables[key]=t;db.save();drawTT()})};
  drawTT();
  $('#ttClear').onclick=async()=>{if(await confirmDlg('Kosongkan semua isi jadual?',{danger:true})){const t=getTT();t.cells={};db.d.timetables[key]=t;db.save();drawTT()}};
  $('#slotEd').onclick=async()=>{const t=getTT();const v=await promptDlg('Ubah slot masa','Senarai slot (satu baris setiap slot)',{textarea:true,value:t.slots.join('\n')});if(v){t.slots=v.split('\n').map(s=>s.trim()).filter(Boolean);db.d.timetables[key]=t;db.save();drawTT()}};
  let pm=25,left=pm*60,pt=null;const pk='pomo|'+key+'|'+todayStr();
  const show=()=>{$('#pt').textContent=pad(Math.floor(left/60))+':'+pad(left%60);$('#pc').textContent='Pomodoro selesai hari ini: '+(db.d.selfcare[pk]||0)};
  const stop=()=>{clearInterval(pt);pt=null};
  $$('[data-pm]',el).forEach(b=>b.onclick=()=>{stop();pm=+b.dataset.pm;left=pm*60;$$('[data-pm]',el).forEach(x=>x.classList.toggle('on',x===b));show()});
  $('#pstart').onclick=()=>{if(pt)return;pt=every(()=>{left--;if(left<=0){stop();if(pm===25){db.d.selfcare[pk]=(db.d.selfcare[pk]||0)+1;db.save()}toast(pm===25?'Tahniah! Masa untuk rehat.':'Rehat tamat. Jom fokus semula!','ok');try{new AudioContext().resume()}catch(e){}left=pm*60}show()},1000)};
  $('#ppause').onclick=stop;$('#preset').onclick=()=>{stop();left=pm*60;show()};show();
}});

/* ================= PRS ================= */
route('/prs',{title:'Pembimbing Rakan Sebaya (PRS)',render(el){
  const v=sectionsView('prs');const mem=db.all('prsMembers').filter(m=>m.consent).sort((a,b)=>(a.order||99)-(b.order||99));
  const progs=db.all('programs').filter(p=>p.category==='Pembimbing Rakan Sebaya (PRS)').sort((a,b)=>b.date.localeCompare(a.date));
  const gal=db.all('gallery').filter(g=>g.consent&&g.category==='PRS');const ach=db.all('achievements').filter(a=>a.type==='PRS');
  el.innerHTML=pageHead('Pembimbing Rakan Sebaya (PRS)','Rakan membantu rakan — membudayakan sikap saling menyokong dalam kalangan pelajar MRSM Arau.','users')+
  `<div class="wrap sec"><div class="card mb" style="background:var(--sagesoft);border-color:#cddcc8"><div class="sh" style="margin:0"><div><h3 style="margin:0">Perlukan rakan untuk berbual?</h3><p class="small muted" style="margin:0">Hantar permintaan dan ahli PRS / kaunselor akan menghubungi anda secara sulit.</p></div><button class="btn btn-s" id="prsReq">${ic('msg')} Saya ingin berbual dengan PRS</button></div></div>
  <div class="split"><nav class="toc"><div class="th">Kandungan</div>${v.toc}<a href="#sec-org" data-jump="sec-org">Carta Organisasi & Ahli</a><a href="#sec-act" data-jump="sec-act">Aktiviti & Program</a><a href="#sec-gal" data-jump="sec-gal">Galeri & Pencapaian</a></nav>
  <div>${v.body}
   <article class="block" id="sec-org"><h2>Carta Organisasi & Senarai Ahli PRS</h2><p class="small muted">Nama dipaparkan hanya dengan kebenaran penerbitan.</p>${mem.length?`<div class="grid g3">${mem.map(m=>`<div class="card flat prof"><div class="ph" style="width:48px;height:48px">${m.photo?`<img src="${m.photo}" alt="">`:initials(m.name)}</div><div><b style="color:var(--navy)">${esc(m.name)}</b><div class="small muted">${esc(m.role||'Ahli')} · Tingkatan ${esc(m.tingkatan||'-')}</div></div></div>`).join('')}</div>`:'<div class="empty">Senarai ahli PRS akan dikemas kini oleh UPBK.</div>'}</article>
   <article class="block" id="sec-act"><h2>Aktiviti & Program PRS</h2>${progs.length?`<div class="grid g2">${progs.map(programCard).join('')}</div>`:'<div class="empty">Tiada aktiviti direkod.</div>'}</article>
   <article class="block" id="sec-gal"><h2>Galeri Aktiviti, Pencapaian & Pengiktirafan</h2>${gal.length?`<div class="gal">${gal.map(galItem).join('')}</div>`:'<div class="empty small">Galeri PRS akan dikemas kini.</div>'}${ach.length?`<h3 class="mt">Pencapaian</h3>${ach.map(a=>`<div class="line" style="margin-bottom:6px"><span>${ic('award')} <b>${esc(a.title)}</b> <span class="small muted">${esc(a.year)}</span></span></div>`).join('')}`:''}</article>
  </div></div></div>`;
  bindJump(el);bindProgCards(el);bindGallery(el);
  $('#prsReq').onclick=()=>{const u=Auth.user();
    const m=modal('Permintaan Berbual dengan PRS',`<form class="form"><label class="f"><span class="req">Nama</span><input name="name" value="${esc(u?.name||'')}" required></label><label class="f"><span class="req">Cara menghubungi anda</span><input name="contact" placeholder="cth. Dorm / kelas / no. telefon" required></label><label class="f">Ringkasan (pilihan)<textarea name="message" rows="3" placeholder="Anda tidak perlu menceritakan butiran di sini."></textarea></label><p class="small muted">Jika melibatkan keselamatan diri, sila gunakan butang Bantuan Segera.</p></form>`,{foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-s" data-go>Hantar</button>`});
    m.querySelector('[data-go]').onclick=()=>{const f=m.querySelector('form');if(!f.name.value.trim()||!f.contact.value.trim())return toast('Sila isi nama dan cara dihubungi.','err');
      db.add('inquiries',{name:f.name.value.trim(),email:f.contact.value.trim(),phone:'',category:'Permintaan PRS',message:f.message.value.trim()||'(tiada ringkasan)',status:'baru',uid:u?.id||null});
      notifyRole('kaunselor','Permintaan baharu untuk berbual dengan PRS.','#/admin?tab=pertanyaan');closeModal();toast('Permintaan dihantar. Anda akan dihubungi secara sulit.','ok')}};
}});

/* ================= PROGRAM ================= */
route('/program',{title:'Program & Aktiviti',render(el,params){
  const all=db.all('programs');const years=[...new Set(all.map(p=>String(p.date).slice(0,4)))].sort().reverse();
  const st={q:'',y:'',m:'',c:'',s:'',view:params.get('v')||'kad',cy:new Date().getFullYear(),cm:new Date().getMonth()};
  el.innerHTML=pageHead('Program & Aktiviti','Takwim, hebahan, dokumentasi dan impak program UPBK MRSM Arau.','cal')+
  `<div class="wrap sec"><div class="card mb"><div class="searchbar"><input type="search" id="pq" placeholder="Cari program…"><select id="py"><option value="">Semua tahun</option>${years.map(y=>`<option>${y}</option>`).join('')}</select><select id="pm"><option value="">Semua bulan</option>${BULAN.map((b,i)=>`<option value="${pad(i+1)}">${b}</option>`).join('')}</select><select id="pc"><option value="">Semua kategori</option>${PROG_CATS.map(c=>`<option>${c}</option>`).join('')}</select><select id="ps"><option value="">Semua status</option>${Object.entries(PROG_STATUS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
   <div class="chips mt"><button class="chip" data-v="kad">${ic('list')} Kad Program</button><button class="chip" data-v="kal">${ic('cal')} Kalendar Bulanan</button><button class="chip" data-v="tak">${ic('file')} Takwim Tahunan</button><button class="chip" data-v="stat">${ic('chart')} Statistik Penyertaan</button></div></div><div id="pout"></div></div>`;
  const filt=()=>all.filter(p=>(!st.q||(p.title+p.objective+p.venue).toLowerCase().includes(st.q))&&(!st.y||p.date.startsWith(st.y))&&(!st.m||p.date.slice(5,7)===st.m)&&(!st.c||p.category===st.c)&&(!st.s||p.status===st.s)).sort((a,b)=>a.date.localeCompare(b.date));
  const draw=()=>{$$('[data-v]',el).forEach(b=>b.classList.toggle('on',b.dataset.v===st.view));const L=filt(),o=$('#pout');
    if(st.view==='kad'){o.innerHTML=L.length?`<p class="small muted">${L.length} program ditemui.</p><div class="grid g3">${L.map(programCard).join('')}</div>`:'<div class="empty">Tiada program sepadan dengan penapis.</div>'}
    else if(st.view==='kal'){const first=new Date(st.cy,st.cm,1),start=new Date(first);start.setDate(1-first.getDay());const t=todayStr();
      let cells='';for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const ds=ymd(d);const ev=L.filter(p=>p.date<=ds&&(p.endDate||p.date)>=ds);
        cells+=`<div class="cd ${d.getMonth()!==st.cm?'out':''} ${ds===t?'today':''}"><span class="dn">${d.getDate()}</span>${ev.map(p=>`<span class="ev ${p.status==='selesai'?'done':p.status==='berjalan'?'run':''}" data-prog="${p.id}" title="${esc(p.title)}">${esc(p.title.replace('[CONTOH] ',''))}</span>`).join('')}</div>`}
      o.innerHTML=`<div class="calhead"><button class="btn btn-o btn-sm" data-cm="-1">‹</button><h3>${BULAN[st.cm]} ${st.cy}</h3><button class="btn btn-o btn-sm" data-cm="0">Hari ini</button><button class="btn btn-o btn-sm" data-cm="1">›</button></div><div class="cal">${HARI.map(h=>`<div class="ch">${h.slice(0,3)}</div>`).join('')}${cells}</div>`;
      $$('[data-cm]',o).forEach(b=>b.onclick=()=>{const v=+b.dataset.cm;if(v===0){st.cy=new Date().getFullYear();st.cm=new Date().getMonth()}else{st.cm+=v;if(st.cm<0){st.cm=11;st.cy--}if(st.cm>11){st.cm=0;st.cy++}}draw()})}
    else if(st.view==='tak'){const yr=st.y||String(new Date().getFullYear());const Y=L.filter(p=>p.date.startsWith(yr));
      o.innerHTML=`<div class="sh"><h3 style="margin:0">Takwim Tahunan UPBK ${yr}</h3><button class="btn btn-o btn-sm" onclick="window.print()">${ic('printer')} Cetak</button></div>${BULAN.map((b,i)=>{const ms=Y.filter(p=>p.date.slice(5,7)===pad(i+1));return `<div class="block" style="padding:16px 20px"><h3 style="margin:0 0 8px">${b}</h3>${ms.length?`<div class="tbl-wrap"><table class="tbl"><tbody>${ms.map(p=>`<tr data-prog="${p.id}" style="cursor:pointer"><td style="width:120px">${fmtD(p.date)}</td><td><b>${esc(p.title)}</b><br><span class="small muted">${esc(p.category)}</span></td><td>${esc(p.venue||'')}</td><td>${esc(p.target||'')}</td><td><span class="pill">${PROG_STATUS[p.status]}</span></td></tr>`).join('')}</tbody></table></div>`:'<span class="small muted">Tiada program.</span>'}</div>`}).join('')}`}
    else{const withP=L.filter(p=>p.participants!==''&&p.participants!=null);const byCat=PROG_CATS.map(c=>({label:c,value:withP.filter(p=>p.category===c).reduce((s,p)=>s+(+p.participants||0),0)})).filter(x=>x.value);
      o.innerHTML=`<div class="grid g2"><div class="card"><h3>Jumlah peserta mengikut kategori</h3>${barChart(byCat,{horizontal:true})}</div><div class="card"><h3>Program mengikut status</h3>${donut(Object.entries(PROG_STATUS).map(([k,v])=>({label:v,value:L.filter(p=>p.status===k).length})))}</div></div><p class="small muted mt">Statistik dikira daripada rekod program yang telah dimasukkan oleh UPBK.</p>`}
    bindProgCards(o)};
  [['pq','q',v=>v.toLowerCase()],['py','y'],['pm','m'],['pc','c'],['ps','s']].forEach(([id,k,fn])=>$('#'+id).oninput=e=>{st[k]=fn?fn(e.target.value):e.target.value;draw()});
  $$('[data-v]',el).forEach(b=>b.onclick=()=>{st.view=b.dataset.v;draw()});draw();
}});

/* ================= SUMBER ================= */
route('/sumber',{title:'Info & Sumber Psikoedukasi',render(el,params){
  const st={q:'',c:params.get('c')||'',t:''};
  el.innerHTML=pageHead('Info & Sumber Psikoedukasi','Pusat perkongsian ilmu dan kesedaran psikologi untuk warga MRSM Arau.','book')+
  `<div class="wrap sec"><div class="card mb"><div class="searchbar"><input type="search" id="sq" placeholder="Cari artikel, video, infografik…"><select id="st"><option value="">Semua jenis bahan</option>${Object.entries(ART_TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
   <div class="chips mt" id="scat"><button class="chip" data-c="">Semua topik</button>${ART_CATS.map(c=>`<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
   <div id="sout"></div>
   <div class="block mt2"><h2>${ic('phone')} Pautan Agensi Sokongan Profesional</h2><div class="lines">${db.S.agencies.map(a=>`<div class="line"><b>${esc(a.name)}</b><a href="tel:${esc(a.phone.replace(/\s/g,''))}">${esc(a.phone)}</a></div>`).join('')}</div><p class="small muted mt">Senarai talian diselenggara oleh UPBK. Dalam kecemasan, hubungi 999.</p></div></div>`;
  const draw=()=>{$$('[data-c]',el).forEach(b=>b.classList.toggle('on',b.dataset.c===st.c));
    const L=published().filter(a=>(!st.c||a.category===st.c)&&(!st.t||a.type===st.t)&&(!st.q||(a.title+a.summary+a.body+a.category).toLowerCase().includes(st.q))).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    $('#sout').innerHTML=L.length?`<p class="small muted">${L.length} bahan ditemui.</p><div class="grid g3">${L.map(articleCard).join('')}</div>`:'<div class="empty">Tiada bahan sepadan. Cuba kata kunci atau topik lain.</div>'};
  $('#sq').oninput=debounce(e=>{st.q=e.target.value.toLowerCase();draw()});$('#st').oninput=e=>{st.t=e.target.value;draw()};
  $$('[data-c]',el).forEach(b=>b.onclick=()=>{st.c=b.dataset.c;draw()});draw();
}});
route('/artikel',{title:'Bahan Psikoedukasi',render(el,params){
  const a=db.find('articles',params.get('id'));const u=Auth.user();
  if(!a||(a.status!=='terbit'&&!can('content',u))){el.innerHTML=denied('Bahan tidak ditemui atau belum diterbitkan.');return}
  const yt=(a.url||'').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  el.innerHTML=pageHead(LV(a,'title'),`${esc(a.category)} · ${ART_TYPES[a.type]||''} · ${fmtD(a.date)}`,'book')+
  `<div class="wrap sec" style="max-width:860px">${a.status!=='terbit'?'<div class="note mb">Pratonton — bahan ini belum diterbitkan.</div>':''}
   ${a.image?`<img src="${a.image}" alt="" style="border-radius:14px;margin-bottom:18px;width:100%">`:''}
   ${yt?`<div style="aspect-ratio:16/9;margin-bottom:18px"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" style="width:100%;height:100%;border:0;border-radius:14px" allowfullscreen title="${esc(a.title)}"></iframe></div>`:''}
   ${a.file?`<a class="btn btn-o mb" href="${a.file}" download="${esc(a.fileName||'bahan')}">${ic('download')} Muat turun ${esc(a.fileName||'fail')}</a>`:''}
   <div class="block prose">${LV(a,'summary')?`<p><b>${esc(LV(a,'summary'))}</b></p>`:''}${enNote(a)}${md(LV(a,'body'))}${a.url&&!yt?`<p><a href="${esc(a.url)}" target="_blank" rel="noopener">Buka pautan bahan →</a></p>`:''}</div>
   <div class="btns"><a class="btn btn-o" href="#/sumber">← Kembali ke senarai</a><a class="btn btn-p" href="#/avis">Perlu berbincang? Tempah sesi</a></div></div>`;
  a.views=(a.views||0)+1;db.save();
}});

/* ================= GALERI & PENCAPAIAN ================= */
function galItem(g){return `<div class="gi" data-g="${g.id}"><div class="im">${g.type==='video'?ic('video'):g.src?`<img src="${g.src}" alt="${esc(g.title)}" loading="lazy">`:esc(g.title)}</div><div class="cap"><b>${esc(g.title)}</b><span class="muted">${esc(g.category||'')} · ${esc(g.year||'')}</span></div></div>`}
function bindGallery(el){el.querySelectorAll('[data-g]').forEach(c=>c.onclick=()=>{const g=db.find('gallery',c.dataset.g);
  const yt=(g.url||'').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  modal(g.title,`<div class="lb">${g.type==='video'?(yt?`<div style="aspect-ratio:16/9"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" style="width:100%;height:100%;border:0;border-radius:10px" allowfullscreen title="${esc(g.title)}"></iframe></div>`:g.url?`<a href="${esc(g.url)}" target="_blank" rel="noopener">Buka video →</a>`:''):`<img src="${g.src}" alt="${esc(g.title)}">`}</div><p class="mt small">${esc(g.desc||'')}</p><p class="small muted">${esc(g.category||'')} · ${esc(g.year||'')}</p>`,{wide:true})})}
route('/galeri',{title:'Pencapaian & Galeri',render(el){
  const gal=db.all('gallery').filter(g=>g.consent);const ach=db.all('achievements');
  const years=[...new Set([...gal.map(g=>g.year),...ach.map(a=>a.year),...db.all('programs').map(p=>p.date.slice(0,4))].filter(Boolean).map(String))].sort().reverse();
  const cats=[...new Set(gal.map(g=>g.category).filter(Boolean))];
  el.innerHTML=pageHead('Pencapaian & Galeri','Sorotan kejayaan, pengiktirafan dan dokumentasi aktiviti UPBK MRSM Arau.','award')+
  `<div class="wrap sec"><div class="tabs"><button class="on" data-t="g">Galeri Gambar & Video</button><button data-t="a">Pencapaian & Anugerah</button><button data-t="i">Infografik Tahunan</button></div>
   <div data-p="g"><div class="searchbar mb"><select id="gy"><option value="">Semua tahun</option>${years.map(y=>`<option>${y}</option>`).join('')}</select><select id="gt"><option value="">Gambar & video</option><option value="gambar">Gambar</option><option value="video">Video</option></select><select id="gc"><option value="">Semua jenis program</option>${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div><div id="gout"></div><p class="small muted mt">${ic('shield')} Hanya media yang telah mendapat kebenaran penerbitan dipaparkan.</p></div>
   <div data-p="a" class="hidden"><div class="searchbar mb"><select id="ay"><option value="">Semua tahun</option>${years.map(y=>`<option>${y}</option>`).join('')}</select><select id="at"><option value="">Semua jenis</option>${['Unit','Anugerah & Pengiktirafan','Program','PRS','Penglibatan Pelajar','Kerjasama Strategik','Testimoni'].map(t=>`<option>${t}</option>`).join('')}</select></div><div id="aout"></div></div>
   <div data-p="i" class="hidden"><div class="searchbar mb"><select id="iy">${(years.length?years:[String(new Date().getFullYear())]).map(y=>`<option>${y}</option>`).join('')}</select></div><div id="iout"></div></div></div>`;
  tabs(el);
  const dg=()=>{const y=$('#gy').value,t=$('#gt').value,c=$('#gc').value;const L=gal.filter(g=>(!y||String(g.year)===y)&&(!t||g.type===t)&&(!c||g.category===c));$('#gout').innerHTML=L.length?`<div class="gal">${L.map(galItem).join('')}</div>`:'<div class="empty">Galeri akan dikemas kini oleh UPBK.</div>';bindGallery(el)};
  const da=()=>{const y=$('#ay').value,t=$('#at').value;const L=ach.filter(a=>(!y||String(a.year)===y)&&(!t||a.type===t)).sort((a,b)=>String(b.year).localeCompare(String(a.year)));
    $('#aout').innerHTML=L.length?`<div class="grid g2">${L.map(a=>`<div class="card flat">${a.image?`<img src="${a.image}" alt="" style="border-radius:10px;margin-bottom:10px;max-height:180px;object-fit:cover;width:100%">`:''}<div class="chips"><span class="pill">${esc(a.type)}</span><span class="pill gray">${esc(a.year)}</span></div><h3 class="mt" style="font-size:1.05rem">${esc(a.title)}</h3><p class="small" style="margin:0">${esc(a.desc||'')}</p></div>`).join('')}</div>`:'<div class="empty">Rekod pencapaian akan dikemas kini oleh UPBK.</div>'};
  const di=()=>{const y=$('#iy').value;const P=db.all('programs').filter(p=>p.date.startsWith(y));const B=db.all('bookings').filter(b=>b.date.startsWith(y));
    const k=[[P.length,'Program direkod'],[P.filter(p=>p.status==='selesai').length,'Program selesai'],[P.reduce((s,p)=>s+(+p.participants||0),0),'Jumlah penyertaan direkod'],[B.filter(b=>b.status==='selesai').length,'Sesi kaunseling selesai'],[published().filter(a=>String(a.date).startsWith(y)).length,'Bahan psikoedukasi diterbitkan'],[ach.filter(a=>String(a.year)===y).length,'Pencapaian & anugerah']];
    $('#iout').innerHTML=`<div class="card" style="background:linear-gradient(135deg,var(--navy),var(--navy3));color:#fff;border:0"><div class="small" style="color:#9fd8d5;font-weight:700;letter-spacing:1.3px">INFOGRAFIK PENCAPAIAN TAHUNAN</div><h2 style="color:#fff">UPBK MRSM Arau ${y}</h2>
      <div class="grid g3 mt">${k.map(([v,l])=>`<div style="background:rgba(255,255,255,.08);border-radius:14px;padding:18px"><b style="font-size:2.2rem;display:block">${v}</b><span style="color:#cfe0f0">${l}</span></div>`).join('')}</div>
      <div class="card mt" style="color:var(--ink)"><h3>Program mengikut kategori</h3>${barChart(PROG_CATS.map(c=>({label:c,value:P.filter(p=>p.category===c).length})).filter(x=>x.value),{horizontal:true})}</div>
      <p class="small mt" style="color:#9fb3c8">Dijana secara automatik daripada data sistem ARAU CARE.</p></div><div class="btns mt"><button class="btn btn-o btn-sm" onclick="window.print()">${ic('printer')} Cetak / PDF</button></div>`};
  ['gy','gt','gc'].forEach(i=>$('#'+i).oninput=dg);['ay','at'].forEach(i=>$('#'+i).oninput=da);$('#iy').oninput=di;dg();da();di();
}});

/* ================= HUBUNGI ================= */
route('/hubungi',{title:'Hubungi Kami',render(el){
  const S=db.S,u=Auth.user(),so=S.social||{};
  el.innerHTML=pageHead('Hubungi Kami','Kami sedia membantu. Hubungi UPBK melalui saluran rasmi di bawah.','mail')+
  `<div class="wrap sec"><div class="grid g2" style="align-items:start"><div>
   <div class="card mb"><h3>${esc(S.unitName)}</h3><div class="lines mt">
     <div class="line"><span>${ic('map')} <b>Alamat</b></span><span class="small" style="text-align:right">${esc(S.address)}</span></div>
     <div class="line"><span>${ic('home')} <b>Bilik kaunseling</b></span><span class="small">${esc(S.location)}</span></div>
     <div class="line"><span>${ic('phone')} <b>Telefon</b></span><a href="tel:${esc(S.phone.replace(/[^\d+]/g,''))}">${esc(S.phone)}</a></div>
     <div class="line"><span>${ic('mail')} <b>E-mel</b></span><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></div>
     <div class="line"><span>${ic('clock')} <b>Waktu operasi</b></span><span class="small">${esc(S.hours)}</span></div></div>
     ${Object.values(so).some(Boolean)?`<h4 class="mt">Media sosial rasmi</h4><div class="chips">${Object.entries(so).filter(([,v])=>v).map(([k,v])=>`<a class="chip" href="${esc(v)}" target="_blank" rel="noopener">${k}</a>`).join('')}</div>`:''}</div>
   <div style="border-radius:14px;overflow:hidden;border:1px solid var(--line);aspect-ratio:4/3;background:#e9eef2"><iframe title="Peta lokasi" src="https://maps.google.com/maps?q=${encodeURIComponent(S.mapQuery)}&output=embed" style="width:100%;height:100%;border:0" loading="lazy"></iframe></div>
   <div class="block mt"><h3>Panduan Menghubungi Kaunselor</h3><div class="steps"><div><div><b>Kecemasan:</b> tekan Bantuan Segera atau hubungi 999.</div></div><div><div><b>Sesi kaunseling:</b> tempah melalui <a href="#/avis">AVIS</a>.</div></div><div><div><b>Walk-in:</b> datang ke bilik kaunseling pada waktu operasi.</div></div><div><div><b>Ibu bapa / guru:</b> gunakan borang ini (kategori Konsultasi).</div></div></div></div>
  </div><div><div class="card"><h2>Borang Pertanyaan</h2><div class="note mb">${ic('shield')} Jangan kongsi maklumat peribadi yang sensitif dalam borang ini. Untuk isu peribadi pelajar, gunakan <a href="#/avis">AVIS</a>.</div>
   <form class="form" id="cf"><div class="row"><label class="f"><span class="req">Nama</span><input name="name" required value="${esc(u?.name||'')}"></label><label class="f"><span class="req">E-mel</span><input type="email" name="email" required value="${esc(u?.email||'')}"></label></div>
   <div class="row"><label class="f">No. telefon<input name="phone"></label><label class="f"><span class="req">Kategori</span><select name="category">${['Pertanyaan Umum','Konsultasi Ibu Bapa','Konsultasi Guru','Cadangan / Maklum Balas','Kerjasama Agensi','Lain-lain'].map(c=>`<option>${c}</option>`).join('')}</select></label></div>
   <label class="f"><span class="req">Mesej</span><textarea name="message" required rows="5"></textarea></label>
   <label class="f"><span class="req">Semakan anti-spam: </span><span id="cap"></span><input name="cap" required inputmode="numeric" style="max-width:140px"></label>
   <button class="btn btn-p" style="justify-self:start">${ic('mail')} Hantar Pertanyaan</button></form><div id="cfo"></div></div>
   <div class="card mt"><h3>${ic('heart')} Maklumat Bantuan & Sokongan</h3><div class="lines">${S.agencies.map(a=>`<div class="line"><b>${esc(a.name)}</b><a href="tel:${esc(a.phone.replace(/\s/g,''))}">${esc(a.phone)}</a></div>`).join('')}</div></div></div></div></div>`;
  const a=2+Math.floor(Math.random()*7),b=1+Math.floor(Math.random()*8);$('#cap').textContent=`${a} + ${b} = ?`;
  $('#cf').onsubmit=e=>{e.preventDefault();const f=e.target;let ok=true;['name','email','message','cap'].forEach(n=>{f[n].classList.toggle('invalid',!f[n].value.trim());if(!f[n].value.trim())ok=false});
    if(f.email.value&&!/^\S+@\S+\.\S+$/.test(f.email.value)){f.email.classList.add('invalid');ok=false}
    if(!ok)return toast('Sila lengkapkan borang dengan betul.','err');if(+f.cap.value!==a+b){f.cap.classList.add('invalid');return toast('Jawapan semakan anti-spam tidak tepat.','err')}
    const r=db.add('inquiries',{name:f.name.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),category:f.category.value,message:f.message.value.trim(),status:'baru',uid:u?.id||null});
    notifyRole('admin','Pertanyaan baharu: '+r.category,'#/admin?tab=pertanyaan');if(/Konsultasi/.test(r.category))notifyRole('kaunselor','Permohonan konsultasi baharu ('+r.category+')','#/admin?tab=pertanyaan');
    log('Pertanyaan dihantar',r.category);f.reset();$('#cfo').innerHTML=`<div class="note ok mt">Terima kasih. Pertanyaan anda telah diterima (Rujukan: ${r.id.slice(-6).toUpperCase()}). UPBK akan membalas melalui saluran rasmi.</div>`;toast('Pertanyaan dihantar.','ok')};
}});

/* ================= LOGIN / AKAUN ================= */
route('/login',{title:'Log Masuk',render(el){
  const u=Auth.user();if(u){location.replace(Auth.home(u));return}
  el.innerHTML=`<div class="wrap sec" style="max-width:980px"><div class="grid g2" style="align-items:start">
   <div class="card"><div class="tc"><span style="display:inline-block">${logoSVG(56)}</span><h2 class="mt">Log Masuk ARAU CARE</h2><p class="small muted">Untuk pelajar, kaunselor dan pentadbir UPBK.</p></div>
    <form class="form" id="lf"><label class="f"><span class="req">ID Pengguna</span><input name="u" autocomplete="username" required></label><label class="f"><span class="req">Kata Laluan</span><input type="password" name="p" autocomplete="current-password" required></label>
    <label class="chk"><input type="checkbox" id="showp"> Tunjuk kata laluan</label><div id="lerr" class="err-msg" role="alert"></div><button class="btn btn-n">${ic('lock')} Log Masuk</button>
    <a href="#" id="forgot" class="small tc">Lupa kata laluan?</a></form></div>
   <div><div class="card mb" style="background:var(--ambersoft);border-color:#efd9a8"><h3>${ic('info')} Akaun Demo (versi tempatan)</h3><p class="small">Gunakan akaun berikut untuk mencuba sistem. <b>Tukar semua kata laluan</b> sebelum digunakan secara rasmi.</p>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kumpulan / Peranan</th><th>ID</th><th>Kata laluan</th></tr></thead><tbody>
    <tr><td colspan="3" style="background:var(--bg)"><b>Pelawat</b> — tidak perlu log masuk. <a href="#/">Terus ke laman utama →</a></td></tr>
    <tr><td colspan="3" style="background:var(--bg)"><b>Pelajar</b> — tempahan, semak status & bahan</td></tr>
    ${[['Pelajar','pelajar1','Pelajar@123'],['Pelajar','pelajar2','Pelajar@123']].map(r=>`<tr data-demo="${r[1]}|${r[2]}" style="cursor:pointer"><td>${r[0]}</td><td><code>${r[1]}</code></td><td><code>${r[2]}</code></td></tr>`).join('')}
    <tr><td colspan="3" style="background:var(--bg)"><b>Admin / Kaunselor</b> — urus tempahan, kandungan, program & laporan</td></tr>
    ${[['Super Admin','admin','Admin@123'],['Kaunselor','kaunselor1','Kaunselor@123'],['Kaunselor','kaunselor2','Kaunselor@123'],['Pentadbir Kandungan (pilihan)','editor','Editor@123'],['Pengurusan / Guru (pilihan, laporan sahaja)','pengurusan','Urus@123']].map(r=>`<tr data-demo="${r[1]}|${r[2]}" style="cursor:pointer"><td>${r[0]}</td><td><code>${r[1]}</code></td><td><code>${r[2]}</code></td></tr>`).join('')}</tbody></table></div><p class="small muted mt">Klik satu baris untuk isi automatik.</p></div>
    <div class="note info">${ic('shield')} Akaun dikunci sementara selepas ${db.S.maxAttempts} cubaan gagal. Sesi tamat selepas ${db.S.sessionMinutes} minit tidak aktif.</div></div></div></div>`;
  const f=$('#lf');$('#showp').onchange=e=>f.p.type=e.target.checked?'text':'password';
  $$('[data-demo]',el).forEach(r=>r.onclick=()=>{const[a,b]=r.dataset.demo.split('|');f.u.value=a;f.p.value=b;f.p.focus()});
  $('#forgot').onclick=e=>{e.preventDefault();modal('Lupa Kata Laluan',`<p>Untuk keselamatan, kata laluan hanya boleh diset semula oleh <b>pentadbir UPBK</b>.</p><p>Sila hubungi UPBK di ${esc(db.S.phone)} / ${esc(db.S.email)} atau datang ke bilik kaunseling dengan membawa kad pelajar.</p>`)};
  f.onsubmit=async e=>{e.preventDefault();if(!f.u.value||!f.p.value){$('#lerr').textContent='Sila isi ID dan kata laluan.';return}
    const btn=f.querySelector('button');btn.disabled=true;btn.textContent='Mengesahkan…';await new Promise(r=>setTimeout(r,30));
    const r=await Auth.login(f.u.value,f.p.value);btn.disabled=false;btn.innerHTML=ic('lock')+' Log Masuk';
    if(r.err){$('#lerr').textContent=r.err;return}
    toast('Selamat datang, '+r.user.name+'!','ok');if(r.user.mustChange)setTimeout(()=>toast('Sila tukar kata laluan lalai anda (menu profil → Tukar Kata Laluan).'),800);
    const go=RETURN_TO&&!RETURN_TO.includes('/login')?RETURN_TO:Auth.home(r.user);RETURN_TO=null;location.hash=go};
}});
route('/logout',{title:'Log Keluar',render(){Auth.logout();toast('Anda telah log keluar.','ok');location.replace('#/')}});
route('/akaun',{title:'Tukar Kata Laluan',auth:Object.keys(ROLES),render(el){
  const u=Auth.user();
  el.innerHTML=pageHead('Akaun Saya','Kemas kini kata laluan dan maklumat akaun anda.','lock')+`<div class="wrap sec" style="max-width:640px"><div class="card"><dl class="kv"><dt>Nama</dt><dd>${esc(u.name)}</dd><dt>ID Pengguna</dt><dd>${esc(u.username)}</dd><dt>Peranan</dt><dd>${ROLES[u.role]}</dd><dt>Log masuk terakhir</dt><dd>${fmtDT(u.lastLogin)}</dd></dl>
   <h3 class="mt2">Tukar Kata Laluan</h3><form class="form" id="pw"><label class="f"><span class="req">Kata laluan semasa</span><input type="password" name="o" required autocomplete="current-password"></label><label class="f"><span class="req">Kata laluan baharu</span><small>Sekurang-kurangnya 8 aksara dengan huruf dan nombor.</small><input type="password" name="n" required autocomplete="new-password"></label><label class="f"><span class="req">Sahkan kata laluan baharu</span><input type="password" name="c" required autocomplete="new-password"></label><button class="btn btn-p" style="justify-self:start">Simpan</button></form></div></div>`;
  $('#pw').onsubmit=async e=>{e.preventDefault();const f=e.target;
    if(hashPass(f.o.value,u.salt)!==u.pass)return toast('Kata laluan semasa tidak tepat.','err');
    if(f.n.value.length<8||!/[A-Za-z]/.test(f.n.value)||!/\d/.test(f.n.value))return toast('Kata laluan baharu tidak memenuhi syarat.','err');
    if(f.n.value!==f.c.value)return toast('Pengesahan kata laluan tidak sepadan.','err');
    if(u.role==='kaunselor'&&Crypt.ok()){try{const mine=db.all('notes').filter(n=>n.cid===u.id);const plain=[];for(const n of mine)plain.push(await Crypt.dec(n));
      sessionStorage.setItem('araucare_nk',await Crypt.derive(f.n.value,u.noteSalt||u.salt));for(let i=0;i<mine.length;i++)Object.assign(mine[i],await Crypt.enc(plain[i]))}
      catch(err){return toast('Tidak dapat menyulitkan semula rekod sesi. Log keluar dan masuk semula, kemudian cuba lagi.','err')}}
    u.salt=newSalt();u.pass=hashPass(f.n.value,u.salt);u.mustChange=false;db.save();log('Tukar kata laluan','',u);f.reset();toast('Kata laluan berjaya ditukar.','ok')};
}});
route('/privasi',{title:'Notis Privasi',render(el){
  el.innerHTML=pageHead('Notis Privasi & Kerahsiaan','Bagaimana ARAU CARE melindungi maklumat anda.','shield')+`<div class="wrap sec" style="max-width:860px"><div class="block prose">${md(`## Maklumat yang dikumpul
- Maklumat asas akaun (nama, ID, tingkatan, kelas)
- Tempahan AVIS dan status temu janji
- Rekod EMORA (mood, jurnal) — **peribadi kepada pelajar sahaja**
- Keputusan kuiz dan pelan kerjaya
## Perlindungan
- Kawalan akses mengikut peranan: pentadbir umum **tidak** boleh melihat rekod sesi kaunseling
- Rekod sesi kaunseling disulitkan dan hanya boleh dibaca oleh kaunselor bertanggungjawab
- Statistik yang dilaporkan adalah agregat tanpa identiti
- Setiap tindakan pentadbir direkod dalam log aktiviti
## Penerbitan gambar
Gambar dan nama pelajar hanya diterbitkan selepas kebenaran diperoleh.
## Versi tempatan
Dalam versi ini data disimpan dalam pelayar peranti yang digunakan. Jangan gunakan komputer awam tanpa log keluar.
## Hubungi
Sebarang pertanyaan berkaitan privasi boleh diajukan kepada UPBK melalui halaman Hubungi Kami.`)}</div></div>`}});

/* ================= DASHBOARD PELAJAR ================= */
route('/saya',{title:'Dashboard Saya',auth:['pelajar'],render(el){
  const u=Auth.user();const bks=db.all('bookings').filter(b=>b.studentId===u.id);
  const act=bks.filter(b=>['menunggu','diluluskan','dijadual_semula'].includes(b.status)).sort((a,b)=>a.date.localeCompare(b.date));
  const ms=db.all('moods').filter(m=>m.uid===u.id).sort((a,b)=>b.at.localeCompare(a.at));const qr=db.all('quizResults').filter(q=>q.uid===u.id).sort((a,b)=>b.at.localeCompare(a.at));
  const goals=db.all('goals').filter(g=>g.uid===u.id);const nt=myNotifs(u).slice(0,5);
  el.innerHTML=pageHead('Dashboard Saya',`Selamat datang, ${esc(u.name)}. Tingkatan ${esc(u.tingkatan||'-')} · ${esc(u.kelas||'')}`,'user')+
  `<div class="wrap sec">${u.mustChange?`<div class="note mb">${ic('lock')} Anda masih menggunakan kata laluan lalai. <a href="#/akaun">Tukar sekarang</a>.</div>`:''}
   <div class="kpis"><div class="kpi"><span>Tempahan aktif</span><b>${act.length}</b></div><div class="kpi"><span>Sesi selesai</span><b>${bks.filter(b=>b.status==='selesai').length}</b></div><div class="kpi"><span>Check-in EMORA</span><b>${ms.length}</b></div><div class="kpi"><span>Matlamat tercapai</span><b>${goals.filter(g=>g.done).length}/${goals.length}</b></div></div>
   <div class="grid g2" style="align-items:start">
    <div class="card"><div class="sh"><h3 style="margin:0">${ic('cal')} Temu Janji Akan Datang</h3><a class="btn btn-p btn-sm" href="#/avis">Tempah sesi</a></div>${act.length?act.map(b=>`<div class="line" style="margin-bottom:6px"><span><b>${esc(b.service)}</b><br><span class="small muted">${fmtDL(b.date)} · ${b.time}</span></span>${stBadge(b.status)}</div>`).join(''):'<div class="empty small">Tiada temu janji aktif.</div>'}<a class="small" href="#/avis?tab=saya">Urus tempahan →</a></div>
    <div class="card"><div class="sh"><h3 style="margin:0">${ic('smile')} Mood Terkini</h3><a class="btn btn-o btn-sm" href="#/emora">Check-in</a></div>${ms.length?`${lineChart(ms.slice(0,10).reverse().map(m=>{const e=emoOf(m.emo);return{label:fmtD(m.at.slice(0,10)).slice(0,6),value:e.v*m.int/2,color:e.v<0?'#C8463F':'#0E8C8A'}}),{min:-5,max:5,h:170})}<p class="small">Terakhir: ${emoOf(ms[0].emo).e} ${emoOf(ms[0].emo).l} (${fmtDT(ms[0].at)})</p>`:'<div class="empty small">Belum ada check-in.</div>'}</div>
    <div class="card"><h3>${ic('compass')} Keputusan Kuiz</h3>${qr.length?qr.slice(0,6).map(q=>`<div class="line" style="margin-bottom:6px"><span><b>${esc(q.title)}</b><br><span class="small muted">${esc(q.result)}</span></span><span class="small muted">${fmtD(q.at.slice(0,10))}</span></div>`).join(''):'<div class="empty small">Belum ada keputusan. Cuba <a href="#/kerjaya">Inventori RIASEC</a>.</div>'}</div>
    <div class="card"><h3>${ic('bell')} Notifikasi Terkini</h3>${nt.length?nt.map(n=>`<a href="${n.link}" class="line" style="margin-bottom:6px;color:var(--ink)"><span>${esc(n.text)}<br><span class="small muted">${fmtDT(n.at)}</span></span></a>`).join(''):'<div class="empty small">Tiada notifikasi.</div>'}
      <div class="btns mt"><a class="btn btn-o btn-sm" href="#/kerjaya">Pelan kerjaya</a><a class="btn btn-o btn-sm" href="#/akademik">Jadual belajar</a><a class="btn btn-o btn-sm" href="#/akaun">Akaun</a></div></div>
   </div></div>`;
}});
route('/404',{title:'Tidak Ditemui',render(el){el.innerHTML=denied('Halaman yang anda cari tidak ditemui.').replace('Akses Terhad','Halaman Tidak Ditemui')}});
