/* ==========================================================
   ARAU CARE — Admin Dashboard (CMS, RBAC, laporan, log, tetapan, backup)
   & Dokumentasi Projek
   ========================================================== */
const PAGE_KEYS={profil:'Profil UPBK',perkhidmatan:'Perkhidmatan Kaunseling',faq:'Soalan Lazim (FAQ)',emora:'EMORA',diri:'Pembangunan Diri & Sahsiah',kerjaya:'Kerjaya & Hala Tuju',akademik:'Akademik & Kemahiran Belajar',prs:'Pembimbing Rakan Sebaya'};
const ART_STATUS={draf:'Draf',semakan:'Menunggu Semakan',terbit:'Diterbitkan'};
const ADMIN_TABS=[
  ['ringkasan','chart','Ringkasan',['admin','kandungan','pengurusan','kaunselor'],'Utama'],
  ['tempahan','cal','Tempahan AVIS',['admin'],'AVIS'],
  ['jadual','clock','Slot Kaunselor',['admin'],'AVIS'],
  ['halaman','file','Kandungan Halaman',['admin','kandungan','kaunselor'],'Kandungan'],
  ['pengumuman','bell','Pengumuman',['admin','kandungan','kaunselor'],'Kandungan'],
  ['program','flag','Program & Aktiviti',['admin','kandungan','kaunselor'],'Kandungan'],
  ['artikel','book','Psikoedukasi',['admin','kandungan','kaunselor'],'Kandungan'],
  ['galeri','image','Galeri',['admin','kandungan','kaunselor'],'Kandungan'],
  ['pencapaian','award','Pencapaian',['admin','kandungan','kaunselor'],'Kandungan'],
  ['prs','users','Ahli PRS',['admin','kandungan','kaunselor'],'Kandungan'],
  ['pertanyaan','mail','Pertanyaan',['admin','kandungan'],'Komunikasi'],
  ['laporan','printer','Laporan',['admin','kandungan','pengurusan','kaunselor'],'Laporan'],
  ['dokumentasi','file','Dokumentasi',['admin','kandungan'],'Laporan'],
  ['pengguna','users','Pengguna & Peranan',['admin'],'Sistem'],
  ['log','list','Log Aktiviti',['admin'],'Sistem'],
  ['tetapan','settings','Tetapan',['admin'],'Sistem'],
  ['backup','db','Backup & Data',['admin'],'Sistem']
];

route('/admin',{title:'Admin Dashboard',auth:STAFF,render(el,params){
  const u=Auth.user();const mine=ADMIN_TABS.filter(t=>t[3].includes(u.role));
  let tab=params.get('tab')||'ringkasan';if(!mine.some(t=>t[0]===tab))tab=mine[0][0];
  const badge=k=>{const n={tempahan:db.all('bookings').filter(b=>b.status==='menunggu').length,pertanyaan:db.all('inquiries').filter(i=>i.status==='baru').length,artikel:u.role==='admin'?db.all('articles').filter(a=>a.status==='semakan').length:0}[k];return n?` <span class="pill red" style="margin-left:auto">${n}</span>`:''};
  let grp='';
  el.innerHTML=pageHead('Admin Dashboard',`${esc(u.name)} · ${ROLES[u.role]}`,'settings')+
  `<div class="wrap sec"><div class="dash"><nav class="dnav">${mine.map(t=>{const h=t[4]!==grp?`<div class="gh">${t[4]}</div>`:'';grp=t[4];return h+`<a href="#/admin?tab=${t[0]}" class="${t[0]===tab?'on':''}">${ic(t[1])} ${t[2]}${badge(t[0])}</a>`}).join('')}
   ${u.role==='kaunselor'?`<div class="gh">Kaunselor</div><a href="#/kaunselor">${ic('chart')} Dashboard Kaunselor</a>`:''}${can('docs',u)?`<a href="#/dokumentasi">${ic('file')} Lihat Dokumentasi</a>`:''}</nav><div id="ac"></div></div></div>`;
  const ac=$('#ac');
  try{ADMIN[tab](ac,u,params)}catch(e){console.error(e);ac.innerHTML=`<div class="note red">Ralat: ${esc(e.message)}</div>`}
}});

const ADMIN={
/* ---------- ringkasan ---------- */
ringkasan(ac,u){
  const B=db.all('bookings'),t=todayStr();
  const days=[...Array(14)].map((_,i)=>addDays(t,i-13));
  const k=[['Pengguna aktif',db.all('users').filter(x=>x.active).length],['Tempahan menunggu',B.filter(b=>b.status==='menunggu').length],['Jumlah tempahan',B.length],['Bantuan segera (baru)',db.all('urgent').filter(x=>x.status==='baru').length],
    ['Pertanyaan baharu',db.all('inquiries').filter(i=>i.status==='baru').length],['Artikel diterbitkan',published().length],['Program akan datang',db.all('programs').filter(p=>p.status==='akan_datang').length],['Paparan (30 hari)',Object.entries(db.d.stats.daily).filter(([d])=>d>=addDays(t,-30)).reduce((s,[,v])=>s+v,0)]];
  const pending=u.role==='admin'?db.all('articles').filter(a=>a.status==='semakan'):[];
  ac.innerHTML=`<div class="kpis">${k.map(([l,v])=>`<div class="kpi"><span>${l}</span><b>${v}</b></div>`).join('')}</div>
  ${pending.length?`<div class="note info mb">${ic('book')} ${pending.length} bahan psikoedukasi menunggu semakan anda. <a href="#/admin?tab=artikel">Semak →</a></div>`:''}
  ${/^\[/.test(db.S.phone)&&u.role==='admin'?`<div class="note mb">${ic('info')} Maklumat rasmi (alamat, telefon, e-mel, waktu operasi) masih menggunakan teks contoh. <a href="#/admin?tab=tetapan">Kemas kini di Tetapan →</a></div>`:''}
  <div class="grid g2"><div class="card" style="grid-column:1/-1"><h3>Paparan portal — 14 hari terakhir</h3>${lineChart(days.map(d=>({label:d.slice(8),value:db.d.stats.daily[d]||0})),{min:0})}</div>
   <div class="card"><h3>Tempahan mengikut status</h3>${donut(Object.entries(STATUS).map(([s,l])=>({label:l,value:B.filter(b=>b.status===s).length})))}</div>
   <div class="card"><h3>Tempahan mengikut perkhidmatan</h3>${barChart(SERVICES.map(s=>({label:s,value:B.filter(b=>b.service===s).length})).filter(x=>x.value),{horizontal:true})}</div>
   <div class="card"><h3>Check-in EMORA (agregat tanpa nama)</h3>${barChart(EMOTIONS.map(e=>({label:e.l,value:db.all('moods').filter(m=>m.emo===e.k).length,color:e.v<0?'#C0453E':e.v>0?'#2E8B57':'#8AA582'})).filter(x=>x.value),{horizontal:true})}</div>
   <div class="card"><h3>Halaman paling dilawati</h3>${barChart(Object.entries(db.d.stats.views).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([p,v])=>({label:p,value:v})),{horizontal:true})}</div></div>`;
},
/* ---------- tempahan (semua) ---------- */
tempahan(ac){
  let f='',c='',q='';
  const draw=()=>{const L=db.all('bookings').filter(b=>(!f||b.status===f)&&(!c||b.counselorId===c)&&(!q||(b.ref+b.name+b.noMaktab).toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
    ac.innerHTML=`<div class="sh"><div><h2>Semua Tempahan AVIS</h2><p class="small muted" style="margin:0">${ic('lock')} Rekod sesi sulit kaunselor tidak dipaparkan kepada pentadbir.</p></div><button class="btn btn-o btn-sm" data-csv>${ic('download')} Eksport CSV</button></div>
    <div class="searchbar mb"><input type="search" id="tq" placeholder="Cari rujukan / nama / no. maktab" value="${esc(q)}"><select id="tf"><option value="">Semua status</option>${Object.entries(STATUS).map(([k,l])=>`<option value="${k}" ${f===k?'selected':''}>${l}</option>`).join('')}</select><select id="tc"><option value="">Semua kaunselor</option>${db.all('users').filter(x=>x.role==='kaunselor').map(x=>`<option value="${x.id}" ${c===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
    ${L.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Rujukan</th><th>Pelajar</th><th>Perkhidmatan</th><th>Kaunselor</th><th>Tarikh</th><th>Status</th><th></th></tr></thead><tbody>${L.map(b=>`<tr><td>${esc(b.ref)}${b.sample?' <span class="pill gray">contoh</span>':''}</td><td>${esc(b.name)}<br><span class="small muted">${esc(b.noMaktab||'')}</span></td><td>${esc(b.service)}</td><td>${esc(userName(b.counselorId))}</td><td>${fmtD(b.date)} ${b.time}</td><td>${stBadge(b.status)}</td><td class="act"><button class="btn btn-g btn-sm" data-v="${b.id}">${ic('eye')}</button>${ACTIVE.includes(b.status)?`<button class="btn btn-g btn-sm" data-re="${b.id}" title="Tukar kaunselor">${ic('users')}</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Tiada tempahan.</div>'}`;
    const tq=$('#tq');tq.oninput=debounce(()=>{q=tq.value.toLowerCase();draw();$('#tq').focus()},350);$('#tf').onchange=e=>{f=e.target.value;draw()};$('#tc').onchange=e=>{c=e.target.value;draw()};
    $$('[data-v]',ac).forEach(x=>x.onclick=()=>openBooking(db.find('bookings',x.dataset.v),draw));
    $$('[data-re]',ac).forEach(x=>x.onclick=()=>{const b=db.find('bookings',x.dataset.re);const cs=counselors();
      const m=modal('Tukar Kaunselor '+b.ref,`<form class="form"><label class="f">Kaunselor baharu<select name="c">${cs.map(k=>`<option value="${k.id}" ${k.id===b.counselorId?'selected':''}>${esc(k.name)}</option>`).join('')}</select></label><label class="f"><span class="req">Sebab</span><input name="r"></label></form>`,{foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-ok>Simpan</button>`});
      m.querySelector('[data-ok]').onclick=()=>{const k=m.querySelector('[name=c]').value,r=m.querySelector('[name=r]').value.trim();if(!r)return toast('Nyatakan sebab.','err');if(k===b.counselorId)return closeModal();
        b.counselorId=k;setStatus(b,'menunggu','Ditukar kepada '+userName(k)+' oleh pentadbir',r);notify(k,`Permohonan ${b.ref} diagihkan kepada anda.`,'#/kaunselor?tab=permohonan');notify(b.studentId,`Temu janji ${b.ref} diagihkan kepada kaunselor lain dan menunggu pengesahan.`,'#/avis?tab=saya');closeModal();toast('Kaunselor ditukar.','ok');draw()}});
    ac.querySelector('[data-csv]').onclick=()=>{download(`tempahan-avis-${todayStr()}.csv`,toCSV([['Rujukan','No Maktab','Tingkatan','Perkhidmatan','Kaunselor','Tarikh','Masa','Status'],...L.map(b=>[b.ref,b.noMaktab,b.tingkatan,b.service,userName(b.counselorId),b.date,b.time,STATUS[b.status]])]),'text/csv');log('Eksport tempahan AVIS',L.length+' rekod')};
  };draw();
},
/* ---------- slot kaunselor ---------- */
jadual(ac){
  const draw=()=>{const cs=db.all('users').filter(x=>x.role==='kaunselor');
    ac.innerHTML=`<h2>Slot & Ketersediaan Kaunselor</h2><p class="small muted">Kaunselor juga boleh mengemas kini slot sendiri di Dashboard Kaunselor.</p>${cs.map(k=>{const av=k.avail||DEF_AVAIL;return `<div class="bk"><div class="top"><b style="color:var(--navy)">${esc(k.name)}</b>${k.active?'<span class="pill green">Aktif</span>':'<span class="pill gray">Tidak aktif</span>'}</div>
      <div class="small"><b>Hari:</b> ${av.days.map(d=>HARI[d]).join(', ')||'-'}<br><b>Slot:</b> ${av.times.join(', ')}<br><b>Tarikh tidak tersedia:</b> ${(av.blocked||[]).map(fmtD).join(', ')||'-'}<br><b>Tempahan aktif:</b> ${load(k.id)}</div><button class="btn btn-o btn-sm mt" data-e="${k.id}">${ic('edit')} Sunting slot</button></div>`}).join('')||'<div class="empty">Tiada akaun kaunselor.</div>'}`;
    $$('[data-e]',ac).forEach(b=>b.onclick=()=>{const k=db.find('users',b.dataset.e);const av=k.avail||{...DEF_AVAIL};
      const m=modal('Slot — '+k.name,`<form class="form"><label class="f">Hari bekerja<div class="chips">${[1,2,3,4,5,6,0].map(d=>`<label class="chip"><input type="checkbox" name="day" value="${d}" ${av.days.includes(d)?'checked':''}> ${HARI[d]}</label>`).join('')}</div></label><label class="f">Slot masa (HH:MM, pisahkan dengan koma)<input name="times" value="${av.times.join(', ')}"></label><label class="f">Tarikh tidak tersedia (YYYY-MM-DD, pisahkan dengan koma)<input name="bl" value="${(av.blocked||[]).join(', ')}"></label></form>`,{foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-ok>Simpan</button>`});
      m.querySelector('[data-ok]').onclick=()=>{const times=m.querySelector('[name=times]').value.split(',').map(s=>s.trim()).filter(s=>/^\d{2}:\d{2}$/.test(s));if(!times.length)return toast('Sekurang-kurangnya satu slot masa.','err');
        k.avail={days:$$('[name=day]:checked',m).map(c=>+c.value),times,blocked:m.querySelector('[name=bl]').value.split(',').map(s=>s.trim()).filter(s=>/^\d{4}-\d{2}-\d{2}$/.test(s))};db.save();log('Kemas kini slot kaunselor (admin)',k.username);closeModal();toast('Disimpan.','ok');draw()}});
  };draw();
},
/* ---------- kandungan halaman ---------- */
halaman(ac,u,params){
  let key=params.get('p')||'profil';
  const draw=()=>{const secs=db.d.pages[key]=db.d.pages[key]||[];
    ac.innerHTML=`<div class="sh"><div><h2>Kandungan Halaman</h2><p class="small muted" style="margin:0">Format teks: **tebal**, *condong*, senarai "- ", tajuk "### ", pautan [teks](https://…).</p></div><div class="btns"><select id="pk">${Object.entries(PAGE_KEYS).map(([k,l])=>`<option value="${k}" ${k===key?'selected':''}>${l}</option>`).join('')}</select><button class="btn btn-p btn-sm" data-add>${ic('plus')} Tambah seksyen</button></div></div>
    ${secs.map((s,i)=>`<div class="bk"><div class="top"><b style="color:var(--navy)">${pad(i+1)} · ${esc(s.title)}</b><div class="btns"><button class="btn btn-g btn-sm" data-up="${i}" ${i?'':'disabled'} title="Naik">▲</button><button class="btn btn-g btn-sm" data-dn="${i}" ${i<secs.length-1?'':'disabled'} title="Turun">▼</button><button class="btn btn-g btn-sm" data-ed="${i}">${ic('edit')}</button><button class="btn btn-g btn-sm" data-del="${i}" style="color:var(--coral)">${ic('trash')}</button></div></div><div class="small muted" style="white-space:pre-wrap;max-height:66px;overflow:hidden">${esc(s.body).slice(0,260)}</div></div>`).join('')||'<div class="empty">Tiada seksyen.</div>'}`;
    $('#pk').onchange=e=>{key=e.target.value;draw()};
    const save=(msg)=>{db.save();log('Kemas kini halaman',PAGE_KEYS[key]+': '+msg);draw()};
    const edit=i=>{const s=i==null?{title:'',body:''}:secs[i];
      const m=modal(i==null?'Tambah Seksyen':'Sunting Seksyen',`<form class="form"><label class="f"><span class="req">Tajuk</span><input name="t" value="${esc(s.title)}"></label><label class="f"><span class="req">Kandungan</span><textarea name="b" rows="14">${esc(s.body)}</textarea></label><details class="acc"><summary>English version (pilihan) — dipaparkan apabila EN dipilih</summary><div class="ab form"><label class="f">Title (English)<input name="tEn" value="${esc(s.titleEn||'')}"></label><label class="f">Content (English)<textarea name="bEn" rows="10">${esc(s.bodyEn||'')}</textarea></label></div></details></form><div class="small muted">Pratonton:</div><div class="prose block" id="pv" style="max-height:220px;overflow:auto">${md(s.body)}</div>`,{wide:true,foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-ok>Simpan</button>`});
      const ta=m.querySelector('[name=b]');ta.oninput=debounce(()=>{m.querySelector('#pv').innerHTML=md(ta.value)},250);
      m.querySelector('[data-ok]').onclick=()=>{const t=m.querySelector('[name=t]').value.trim(),b=ta.value.trim();if(!t||!b)return toast('Tajuk dan kandungan wajib diisi.','err');
        const tEn=m.querySelector('[name=tEn]').value.trim(),bEn=m.querySelector('[name=bEn]').value.trim();if(i==null)secs.push({id:uid(),title:t,body:b,titleEn:tEn,bodyEn:bEn});else Object.assign(secs[i],{title:t,body:b,titleEn:tEn,bodyEn:bEn});closeModal();toast('Disimpan.','ok');save(t)}};
    ac.querySelector('[data-add]').onclick=()=>edit(null);
    $$('[data-ed]',ac).forEach(b=>b.onclick=()=>edit(+b.dataset.ed));
    $$('[data-up]',ac).forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[secs[i-1],secs[i]]=[secs[i],secs[i-1]];save('susun semula')});
    $$('[data-dn]',ac).forEach(b=>b.onclick=()=>{const i=+b.dataset.dn;[secs[i+1],secs[i]]=[secs[i],secs[i+1]];save('susun semula')});
    $$('[data-del]',ac).forEach(b=>b.onclick=async()=>{const i=+b.dataset.del;if(await confirmDlg(`Padam seksyen "${secs[i].title}"?`,{ok:'Padam',danger:true})){const t=secs[i].title;secs.splice(i,1);save('padam '+t)}});
  };draw();
},
/* ---------- pengumuman ---------- */
pengumuman(ac){crud(ac,{key:'announcements',title:'Pengumuman',desc:'Dipaparkan dalam slider di halaman utama (yang aktif sahaja).',addLabel:'Pengumuman baharu',
  fields:[{name:'title',label:'Tajuk',required:true},{name:'body',label:'Teks ringkas',type:'textarea',rows:3,required:true},{name:'titleEn',label:'Title (English, pilihan)',half:true},{name:'linkTextEn',label:'Button text (English, pilihan)',half:true},{name:'bodyEn',label:'Short text (English, pilihan)',type:'textarea',rows:3},{name:'link',label:'Pautan butang (cth. #/avis)',half:true},{name:'linkText',label:'Teks butang',half:true},{name:'image',label:'Gambar latar (pilihan)',type:'image'},{name:'active',label:'Aktif / dipaparkan',type:'checkbox',default:true}],
  columns:[{label:'Tajuk',html:r=>`<b>${esc(r.title)}</b><br><span class="small muted">${esc(r.body).slice(0,90)}</span>`},{label:'Status',html:r=>r.active?'<span class="pill green">Aktif</span>':'<span class="pill gray">Tidak aktif</span>'},{label:'Tarikh',html:r=>fmtD(r.created)}]})},
/* ---------- program ---------- */
program(ac){crud(ac,{key:'programs',title:'Program & Aktiviti',addLabel:'Program baharu',searchKeys:['title','category','venue'],sort:(a,b)=>b.date.localeCompare(a.date),
  fields:[{name:'title',label:'Nama program',required:true},{name:'category',label:'Kategori',type:'select',options:PROG_CATS,half:true},{name:'status',label:'Status',type:'select',options:Object.entries(PROG_STATUS),half:true},
    {name:'date',label:'Tarikh mula',type:'date',required:true,half:true},{name:'endDate',label:'Tarikh tamat (pilihan)',type:'date',half:true},{name:'venue',label:'Lokasi',half:true},{name:'target',label:'Sasaran',half:true},
    {name:'objective',label:'Objektif',type:'textarea',rows:3},{name:'participants',label:'Bilangan peserta (selepas program)',type:'number',min:0,half:true},{name:'poster',label:'Poster',type:'image',half:true},
    {name:'report',label:'Laporan ringkas',type:'textarea',rows:3},{name:'impact',label:'Impak / dapatan',type:'textarea',rows:2},{name:'images',label:'Gambar aktiviti (pastikan kebenaran pelajar diperoleh)',type:'images'}],
  beforeSave:(o,old)=>{if(o.endDate&&o.endDate<o.date){toast('Tarikh tamat sebelum tarikh mula.','err');return false}if(old?.sample&&!o.title.startsWith('[CONTOH]'))o.sample=false;return o},
  columns:[{label:'Program',html:r=>`<b>${esc(r.title)}</b><br><span class="small muted">${esc(r.category)}</span>`},{label:'Tarikh',html:r=>fmtD(r.date)},{label:'Status',html:r=>`<span class="pill ${r.status==='selesai'?'green':r.status==='ditangguh'?'gray':r.status==='berjalan'?'amber':''}">${PROG_STATUS[r.status]}</span>`},{label:'Peserta',html:r=>r.participants||'-'}]})},
/* ---------- artikel / psikoedukasi ---------- */
artikel(ac,u){const isA=u.role==='admin';
  const c=crud(ac,{key:'articles',title:'Bahan Psikoedukasi',addLabel:'Bahan baharu',searchKeys:['title','category','author'],
  desc:db.S.requireApproval&&!isA?'Bahan anda akan dihantar untuk semakan Super Admin sebelum diterbitkan.':'Aliran kerja: Draf → Menunggu Semakan → Diterbitkan.',
  fields:[{name:'title',label:'Tajuk',required:true},{name:'category',label:'Kategori',type:'select',options:ART_CATS,half:true},{name:'type',label:'Jenis',type:'select',options:Object.entries(ART_TYPES),half:true},
    {name:'summary',label:'Ringkasan',type:'textarea',rows:2,required:true},{name:'body',label:'Kandungan (format teks ringkas)',type:'textarea',rows:10},{name:'titleEn',label:'Title (English, pilihan)'},{name:'summaryEn',label:'Summary (English, pilihan)',type:'textarea',rows:2},{name:'bodyEn',label:'Content (English, pilihan)',type:'textarea',rows:8},{name:'url',label:'Pautan luar / YouTube (pilihan)',half:true},{name:'author',label:'Penulis / sumber',half:true,default:'UPBK'},
    {name:'image',label:'Gambar / infografik / poster',type:'image'},{name:'file',label:'Lampiran (cth. e-buku PDF)',type:'file'},{name:'status',label:'Status',type:'select',options:Object.entries(ART_STATUS).filter(([k])=>isA||!db.S.requireApproval||k!=='terbit')}],
  beforeSave:(o,old)=>{if(o.status==='terbit'&&!isA&&db.S.requireApproval)o.status='semakan';
    if(o.status==='semakan'&&old?.status!=='semakan')notifyRole('admin',`Bahan psikoedukasi "${o.title}" menunggu semakan.`,'#/admin?tab=artikel');
    o.version=old?(old.version||1)+1:1;o.date=o.status==='terbit'&&old?.status!=='terbit'?todayStr():(old?.date||todayStr());o.editedBy=u.name;return o},
  actions:r=>isA&&r.status==='semakan'?`<button class="btn btn-s btn-sm" data-pub="${r.id}">${ic('check')} Terbit</button><button class="btn btn-g btn-sm" data-rej="${r.id}">Pulang</button>`:'',
  bind:(el,draw)=>{$$('[data-pub]',el).forEach(b=>b.onclick=()=>{const a=db.upd('articles',b.dataset.pub,{status:'terbit',date:todayStr()});log('Terbit bahan psikoedukasi',a.title);toast('Diterbitkan.','ok');draw()});
    $$('[data-rej]',el).forEach(b=>b.onclick=async()=>{const r=await promptDlg('Pulangkan untuk Pembetulan','Ulasan kepada penulis');if(r===null)return;const a=db.upd('articles',b.dataset.rej,{status:'draf',review:r});notifyRole('kandungan',`Bahan "${a.title}" dipulangkan: ${r}`,'#/admin?tab=artikel');log('Pulang bahan psikoedukasi',a.title);draw()})},
  columns:[{label:'Tajuk',html:r=>`<b>${esc(r.title)}</b><br><span class="small muted">${esc(r.category)} · ${ART_TYPES[r.type]||r.type}</span>${r.review&&r.status==='draf'?`<br><span class="small" style="color:var(--coral)">Ulasan: ${esc(r.review)}</span>`:''}`},{label:'Status',html:r=>`<span class="pill ${r.status==='terbit'?'green':r.status==='semakan'?'amber':'gray'}">${ART_STATUS[r.status]}</span>`},{label:'Versi',html:r=>'v'+(r.version||1)},{label:'Tarikh',html:r=>fmtD(r.date)}]});
},
/* ---------- galeri ---------- */
galeri(ac){crud(ac,{key:'gallery',title:'Galeri',addLabel:'Media baharu',searchKeys:['title','category'],
  desc:'Gambar pelajar hanya boleh dimuat naik dengan kebenaran pelajar / ibu bapa / pihak maktab.',
  fields:[{name:'title',label:'Tajuk',required:true},{name:'type',label:'Jenis',type:'select',options:[['gambar','Gambar'],['video','Video']],half:true},{name:'year',label:'Tahun',type:'number',default:new Date().getFullYear(),half:true},
    {name:'category',label:'Jenis program / kategori',type:'select',options:['',...PROG_CATS,'PRS','Lain-lain'],half:true},{name:'url',label:'Pautan video (YouTube)',half:true},{name:'src',label:'Gambar',type:'image'},{name:'desc',label:'Keterangan',type:'textarea',rows:2},
    {name:'consent',label:'Saya mengesahkan kebenaran penerbitan telah diperoleh daripada pelajar / ibu bapa / pihak maktab.',type:'checkbox',required:true}],
  beforeSave:o=>{if(o.type==='gambar'&&!o.src){toast('Sila muat naik gambar.','err');return false}if(o.type==='video'&&!o.url){toast('Sila masukkan pautan video.','err');return false}return o},
  columns:[{label:'Media',html:r=>r.src?`<img src="${r.src}" style="width:70px;height:48px;object-fit:cover;border-radius:6px">`:ic('video')},{label:'Tajuk',html:r=>`<b>${esc(r.title)}</b><br><span class="small muted">${esc(r.category||'')}</span>`},{label:'Tahun',html:r=>esc(r.year)},{label:'Kebenaran',html:r=>r.consent?'<span class="pill green">Ada</span>':'<span class="pill red">Tiada</span>'}]})},
/* ---------- pencapaian ---------- */
pencapaian(ac){crud(ac,{key:'achievements',title:'Pencapaian & Anugerah',addLabel:'Rekod baharu',desc:'Rekod hanya pencapaian sebenar yang disahkan oleh pihak maktab.',
  fields:[{name:'title',label:'Pencapaian',required:true},{name:'type',label:'Jenis',type:'select',options:['Unit','Anugerah & Pengiktirafan','Program','PRS','Penglibatan Pelajar','Kerjasama Strategik','Testimoni'],half:true},{name:'year',label:'Tahun',type:'number',default:new Date().getFullYear(),half:true},{name:'desc',label:'Keterangan',type:'textarea',rows:3},{name:'image',label:'Gambar (pilihan, dengan kebenaran)',type:'image'}],
  columns:[{label:'Pencapaian',html:r=>`<b>${esc(r.title)}</b>`},{label:'Jenis',html:r=>esc(r.type)},{label:'Tahun',html:r=>esc(r.year)}]})},
/* ---------- ahli PRS ---------- */
prs(ac){crud(ac,{key:'prsMembers',title:'Ahli Pembimbing Rakan Sebaya',addLabel:'Ahli baharu',searchKeys:['name','role'],sort:(a,b)=>(a.order||99)-(b.order||99),
  desc:'Ahli hanya dipaparkan di laman awam jika kebenaran penerbitan ditanda.',
  fields:[{name:'name',label:'Nama',required:true},{name:'role',label:'Jawatan dalam PRS',half:true,default:'Ahli'},{name:'tingkatan',label:'Tingkatan',half:true},{name:'order',label:'Susunan paparan',type:'number',half:true,default:99},{name:'photo',label:'Foto (pilihan)',type:'image',half:true},
    {name:'consent',label:'Kebenaran penerbitan nama / foto telah diperoleh',type:'checkbox'}],
  columns:[{label:'Nama',html:r=>`<b>${esc(r.name)}</b>`},{label:'Jawatan',html:r=>esc(r.role||'')},{label:'Tingkatan',html:r=>esc(r.tingkatan||'')},{label:'Dipaparkan',html:r=>r.consent?'<span class="pill green">Ya</span>':'<span class="pill gray">Tidak</span>'}]})},
/* ---------- pertanyaan ---------- */
pertanyaan(ac,u){let f='baru';
  const draw=()=>{const all=db.all('inquiries');const L=all.filter(i=>f==='semua'||i.status===f).sort((a,b)=>b.created.localeCompare(a.created));
    ac.innerHTML=`<h2>Pertanyaan & Permintaan</h2><div class="chips mb">${[['baru','Baharu'],['dibalas','Dibalas'],['selesai','Selesai'],['semua','Semua']].map(([k,l])=>`<button class="chip ${f===k?'on':''}" data-f="${k}">${l} (${k==='semua'?all.length:all.filter(i=>i.status===k).length})</button>`).join('')}</div>
    ${L.map(i=>`<div class="bk"><div class="top"><span class="ref">${fmtDT(i.created)} · ${esc(i.category)}</span><span class="pill ${i.status==='baru'?'red':i.status==='dibalas'?'amber':'green'}">${i.status}</span></div><b>${esc(i.name)}</b> <span class="small muted">${esc(i.email||'')} ${esc(i.phone||'')}</span>
      <p style="white-space:pre-wrap;margin:6px 0">${esc(i.message)}</p>${(i.replies||[]).map(r=>`<div class="note info small mb">${ic('msg')} <b>${esc(r.by)}</b> · ${fmtDT(r.at)}<br>${esc(r.text)}</div>`).join('')}
      <div class="btns">${i.status!=='selesai'?`<button class="btn btn-p btn-sm" data-r="${i.id}">${ic('msg')} Rekod balasan</button><button class="btn btn-o btn-sm" data-d="${i.id}">${ic('check')} Tanda selesai</button>`:''}${i.email&&/@/.test(i.email)?`<a class="btn btn-g btn-sm" href="mailto:${esc(i.email)}?subject=${encodeURIComponent('Pertanyaan ARAU CARE: '+i.category)}">${ic('mail')} Balas melalui e-mel</a>`:''}</div></div>`).join('')||'<div class="empty">Tiada pertanyaan.</div>'}`;
    $$('[data-f]',ac).forEach(c=>c.onclick=()=>{f=c.dataset.f;draw()});
    $$('[data-r]',ac).forEach(b=>b.onclick=async()=>{const t=await promptDlg('Rekod Balasan','Balasan / tindakan',{textarea:true});if(t===null)return;const i=db.find('inquiries',b.dataset.r);i.replies=[...(i.replies||[]),{by:u.name,at:nowISO(),text:t}];i.status='dibalas';db.save();
      if(i.uid)notify(i.uid,`Pertanyaan anda (${i.category}) telah dibalas: ${t.slice(0,120)}`,'#/saya');log('Balas pertanyaan',i.category);toast('Balasan direkod.'+(i.uid?' Pengguna dimaklumkan melalui notifikasi.':''),'ok');draw()});
    $$('[data-d]',ac).forEach(b=>b.onclick=()=>{db.upd('inquiries',b.dataset.d,{status:'selesai'});log('Pertanyaan selesai',b.dataset.d);draw()});
  };draw();
},
/* ---------- laporan ---------- */
laporan(ac,u){
  const types={avis:'Tempahan AVIS (agregat)',program:'Program & Aktiviti',emora:'EMORA – Kesejahteraan Emosi (agregat)',segera:'Bantuan Segera (agregat)',pertanyaan:'Pertanyaan',maklumbalas:'Maklum Balas Sesi',portal:'Penggunaan Portal'};
  const y=new Date().getFullYear();let st={t:'avis',from:`${y}-01-01`,to:`${y}-12-31`};
  const draw=()=>{const inR=d=>d&&d.slice(0,10)>=st.from&&d.slice(0,10)<=st.to;let html='',rows=[];
    const grp=(L,fn,labels)=>{const m={};L.forEach(x=>{const k=fn(x);m[k]=(m[k]||0)+1});return Object.entries(m).map(([k,v])=>({label:labels?.[k]||k,value:v})).sort((a,b)=>b.value-a.value)};
    const tbl=(head,data)=>{rows=[head,...data];return `<div class="tbl-wrap mt"><table class="tbl"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${data.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}" class="muted">Tiada data.</td></tr>`}</tbody></table></div>`};
    if(st.t==='avis'){const L=db.all('bookings').filter(b=>inR(b.date));const bySv=grp(L,b=>b.service),bySt=grp(L,b=>b.status,STATUS),byC=grp(L,b=>userName(b.counselorId)),byT=grp(L,b=>'Tingkatan '+b.tingkatan);
      html=`<div class="kpis"><div class="kpi"><span>Jumlah</span><b>${L.length}</b></div><div class="kpi"><span>Selesai</span><b>${L.filter(b=>b.status==='selesai').length}</b></div><div class="kpi"><span>Dibatalkan</span><b>${L.filter(b=>b.status==='dibatalkan').length}</b></div><div class="kpi"><span>Menunggu</span><b>${L.filter(b=>b.status==='menunggu').length}</b></div></div>
      <div class="grid g2"><div class="card"><h3>Status</h3>${donut(bySt)}</div><div class="card"><h3>Perkhidmatan</h3>${barChart(bySv,{horizontal:true})}</div><div class="card"><h3>Kaunselor</h3>${barChart(byC,{horizontal:true})}</div><div class="card"><h3>Tingkatan</h3>${barChart(byT.sort((a,b)=>a.label.localeCompare(b.label)))}</div></div>`+
      tbl(['Kategori','Item','Bilangan'],[...bySt.map(x=>['Status',x.label,x.value]),...bySv.map(x=>['Perkhidmatan',x.label,x.value]),...byC.map(x=>['Kaunselor',x.label,x.value]),...byT.map(x=>['Tingkatan',x.label,x.value])])}
    if(st.t==='program'){const L=db.all('programs').filter(p=>inR(p.date)).sort((a,b)=>a.date.localeCompare(b.date));
      html=`<div class="kpis"><div class="kpi"><span>Program</span><b>${L.length}</b></div><div class="kpi"><span>Selesai</span><b>${L.filter(p=>p.status==='selesai').length}</b></div><div class="kpi"><span>Jumlah peserta</span><b>${L.reduce((s,p)=>s+(+p.participants||0),0)}</b></div></div><div class="card"><h3>Mengikut kategori</h3>${barChart(grp(L,p=>p.category),{horizontal:true})}</div>`+
      tbl(['Tarikh','Program','Kategori','Status','Peserta','Impak'],L.map(p=>[fmtD(p.date),p.title,p.category,PROG_STATUS[p.status],p.participants||'',p.impact||'']))}
    if(st.t==='emora'){const L=db.all('moods').filter(m=>inR(m.at));const by=EMOTIONS.map(e=>({label:e.l,value:L.filter(m=>m.emo===e.k).length})).filter(x=>x.value);const neg=L.filter(m=>(EMOTIONS.find(e=>e.k===m.emo)||{}).v<0).length;
      html=`<div class="note info mb">${ic('shield')} Laporan agregat tanpa identiti pelajar. Data individu hanya boleh dilihat oleh pelajar sendiri.</div><div class="kpis"><div class="kpi"><span>Check-in</span><b>${L.length}</b></div><div class="kpi"><span>Pengguna unik</span><b>${new Set(L.map(m=>m.uid)).size}</b></div><div class="kpi"><span>Emosi negatif</span><b>${L.length?Math.round(neg/L.length*100):0}%</b></div><div class="kpi"><span>Purata intensiti</span><b>${L.length?(L.reduce((s,m)=>s+(+m.int||0),0)/L.length).toFixed(1):'-'}</b></div></div><div class="card"><h3>Taburan emosi</h3>${barChart(by,{horizontal:true})}</div>`+tbl(['Emosi','Bilangan'],by.map(x=>[x.label,x.value]))}
    if(st.t==='segera'){const L=db.all('urgent').filter(x=>inR(x.created));const done=L.filter(x=>x.takenAt);const avgM=done.length?Math.round(done.reduce((s,x)=>s+(new Date(x.takenAt)-new Date(x.created)),0)/done.length/60000):'-';
      html=`<div class="kpis"><div class="kpi"><span>Permintaan</span><b>${L.length}</b></div><div class="kpi"><span>Tahap bahaya</span><b>${L.filter(x=>x.level==='bahaya').length}</b></div><div class="kpi"><span>Selesai</span><b>${L.filter(x=>x.status==='selesai').length}</b></div><div class="kpi"><span>Purata masa respons</span><b>${avgM}</b><small>minit</small></div></div>`+tbl(['Status','Bilangan'],grp(L,x=>x.status).map(x=>[x.label,x.value]))}
    if(st.t==='pertanyaan'){const L=db.all('inquiries').filter(i=>inR(i.created));const by=grp(L,i=>i.category);html=`<div class="kpis"><div class="kpi"><span>Pertanyaan</span><b>${L.length}</b></div><div class="kpi"><span>Selesai</span><b>${L.filter(i=>i.status==='selesai').length}</b></div></div><div class="card"><h3>Kategori</h3>${barChart(by,{horizontal:true})}</div>`+tbl(['Kategori','Bilangan'],by.map(x=>[x.label,x.value]))}
    if(st.t==='maklumbalas'){const L=db.all('feedback').filter(f=>inR(f.created));const avg=L.length?(L.reduce((s,f)=>s+f.rating,0)/L.length).toFixed(2):'-';
      html=`<div class="kpis"><div class="kpi"><span>Respons</span><b>${L.length}</b></div><div class="kpi"><span>Purata penilaian</span><b>${avg}</b><small>/ 5</small></div></div><div class="card"><h3>Taburan penilaian</h3>${barChart([1,2,3,4,5].map(r=>({label:r+'★',value:L.filter(f=>f.rating===r).length})))}</div>`+tbl(['Perkhidmatan','Penilaian','Komen'],L.map(f=>[f.service,f.rating,f.comment||'']))}
    if(st.t==='portal'){const D=Object.entries(db.d.stats.daily).filter(([d])=>inR(d)).sort();const tot=D.reduce((s,[,v])=>s+v,0);const V=Object.entries(db.d.stats.views).sort((a,b)=>b[1]-a[1]);
      html=`<div class="kpis"><div class="kpi"><span>Paparan dalam tempoh</span><b>${tot}</b></div><div class="kpi"><span>Hari aktif</span><b>${D.length}</b></div><div class="kpi"><span>Pengguna berdaftar</span><b>${db.all('users').length}</b></div></div><div class="card"><h3>Paparan harian</h3>${lineChart(D.slice(-31).map(([d,v])=>({label:d.slice(8),value:v})),{min:0})}</div>`+tbl(['Halaman','Paparan (keseluruhan)'],V.map(([p,v])=>[p,v]))}
    $('#rout').innerHTML=`<div class="print-only"><h2>${esc(db.S.unitName)}</h2><p>Laporan: ${types[st.t]} · ${fmtD(st.from)} – ${fmtD(st.to)} · Dijana ${fmtDT(nowISO())} oleh ${esc(u.name)}</p></div>`+html;
    $('#rcsv').onclick=()=>{download(`laporan-${st.t}-${st.from}-${st.to}.csv`,toCSV(rows),'text/csv');log('Eksport laporan',types[st.t])};
  };
  ac.innerHTML=`<div class="sh no-print"><h2>Laporan & Analitik</h2><div class="btns"><button class="btn btn-o btn-sm" id="rcsv">${ic('download')} CSV</button><button class="btn btn-n btn-sm" onclick="window.print()">${ic('printer')} Cetak / PDF</button></div></div>
   <div class="searchbar mb no-print"><select id="rt">${Object.entries(types).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><label class="small">Dari <input type="date" id="rf" value="${st.from}"></label><label class="small">Hingga <input type="date" id="rto" value="${st.to}"></label>
   <select id="rp"><option value="">Tempoh pantas…</option><option value="m">Bulan ini</option><option value="pm">Bulan lepas</option><option value="y">Tahun ini</option><option value="30">30 hari terakhir</option></select></div><div id="rout"></div>`;
  $('#rt').onchange=e=>{st.t=e.target.value;draw()};$('#rf').onchange=e=>{st.from=e.target.value;draw()};$('#rto').onchange=e=>{st.to=e.target.value;draw()};
  $('#rp').onchange=e=>{const n=new Date(),v=e.target.value;if(!v)return;
    if(v==='m'){st.from=ymd(new Date(n.getFullYear(),n.getMonth(),1));st.to=ymd(new Date(n.getFullYear(),n.getMonth()+1,0))}
    if(v==='pm'){st.from=ymd(new Date(n.getFullYear(),n.getMonth()-1,1));st.to=ymd(new Date(n.getFullYear(),n.getMonth(),0))}
    if(v==='y'){st.from=`${n.getFullYear()}-01-01`;st.to=`${n.getFullYear()}-12-31`}
    if(v==='30'){st.from=addDays(todayStr(),-30);st.to=todayStr()}
    $('#rf').value=st.from;$('#rto').value=st.to;draw()};
  draw();
},
/* ---------- dokumentasi (CRUD) ---------- */
dokumentasi(ac){crud(ac,{key:'docs',title:'Dokumentasi Projek',addLabel:'Dokumen baharu',searchKeys:['title','category'],
  extraBtns:`<a class="btn btn-o btn-sm" href="#/dokumentasi">${ic('eye')} Paparan pembaca</a>`,
  fields:[{name:'title',label:'Tajuk',required:true},{name:'category',label:'Kategori',type:'select',options:DOC_CATS,half:true},{name:'version',label:'Versi',half:true,default:'1.0'},{name:'date',label:'Tarikh kemas kini',type:'date',default:todayStr(),half:true},{name:'file',label:'Lampiran',type:'file',half:true},{name:'content',label:'Kandungan (format teks ringkas)',type:'textarea',rows:12}],
  columns:[{label:'Dokumen',html:r=>`<b>${esc(r.title)}</b><br><span class="small muted">${esc(r.category)}</span>`},{label:'Versi',html:r=>'v'+esc(r.version||'1.0')},{label:'Tarikh',html:r=>fmtD(r.date)},{label:'Lampiran',html:r=>r.file?esc(r.fileName):'-'}]})},
/* ---------- pengguna ---------- */
pengguna(ac,u){
  const pw=p=>p.length>=8&&/[A-Z]/.test(p)&&/[a-z]/.test(p)&&/\d/.test(p);
  crud(ac,{key:'users',title:'Pengguna & Peranan',addLabel:'Pengguna baharu',searchKeys:['name','username','noMaktab'],sort:(a,b)=>a.role.localeCompare(b.role)||a.name.localeCompare(b.name),
  desc:'Kata laluan minimum 8 aksara dengan huruf besar, huruf kecil dan nombor. Pengguna baharu diminta menukar kata laluan semasa log masuk pertama.',
  fields:r=>[{name:'username',label:'ID pengguna',required:true,half:true},{name:'name',label:'Nama penuh',required:true,half:true},{name:'role',label:'Peranan',type:'select',options:Object.entries(ROLES),half:true},
    ...(r?[]:[{name:'password',label:'Kata laluan sementara',required:true,half:true}]),
    {name:'noMaktab',label:'No. maktab (pelajar)',half:true},{name:'tingkatan',label:'Tingkatan (pelajar)',half:true},{name:'kelas',label:'Kelas (pelajar)',half:true},{name:'email',label:'E-mel',half:true},
    {name:'jawatan',label:'Jawatan (kakitangan)',half:true},{name:'kepakaran',label:'Bidang kepakaran (kaunselor)',half:true},{name:'bio',label:'Biodata ringkas (kaunselor — dipaparkan di Profil UPBK)',type:'textarea',rows:3},{name:'photo',label:'Foto profil (kaunselor)',type:'image'},
    {name:'active',label:'Akaun aktif',type:'checkbox',default:true}],
  beforeSave:(o,old)=>{o.username=o.username.toLowerCase().replace(/\s/g,'');
    if(db.all('users').some(x=>x.username===o.username&&x.id!==old?.id)){toast('ID pengguna telah digunakan.','err');return false}
    if(old?.id===u.id&&(o.role!=='admin'||!o.active)){toast('Anda tidak boleh menukar peranan atau menyahaktifkan akaun sendiri.','err');return false}
    if(!old){if(!pw(o.password)){toast('Kata laluan tidak memenuhi syarat.','err');return false}o.salt=newSalt();o.noteSalt=newSalt();o.pass=hashPass(o.password,o.salt);o.mustChange=true;delete o.password;
      if(o.role==='kaunselor')o.avail={...DEF_AVAIL,blocked:[]}}
    else if(o.role==='kaunselor'&&!old.avail)o.avail={...DEF_AVAIL,blocked:[]};
    return o},
  actions:r=>`<button class="btn btn-g btn-sm" data-rp="${r.id}" title="Set semula kata laluan">${ic('lock')}</button>${r.lockUntil&&r.lockUntil>Date.now()?`<button class="btn btn-g btn-sm" data-ul="${r.id}" title="Buka kunci">${ic('refresh')}</button>`:''}`,
  bind:(el,draw)=>{
    $$('[data-rp]',el).forEach(b=>b.onclick=async()=>{const x=db.find('users',b.dataset.rp);
      if(x.role==='kaunselor'&&db.all('notes').some(n=>n.cid===x.id)&&!(await confirmDlg('AMARAN: Rekod sesi sulit kaunselor ini disulitkan dengan kata laluan lama. Set semula kata laluan oleh pentadbir akan menyebabkan rekod lama TIDAK BOLEH dibuka lagi. Teruskan?',{ok:'Teruskan',danger:true})))return;
      const p=await promptDlg('Set Semula Kata Laluan — '+x.username,'Kata laluan sementara baharu');if(p===null)return;if(!pw(p))return toast('Kata laluan tidak memenuhi syarat.','err');
      x.salt=newSalt();x.pass=hashPass(p,x.salt);x.mustChange=true;x.fails=0;x.lockUntil=0;if(x.role==='kaunselor')x.noteSalt=newSalt();db.save();log('Set semula kata laluan',x.username);toast('Kata laluan ditetapkan semula.','ok')});
    $$('[data-ul]',el).forEach(b=>b.onclick=()=>{db.upd('users',b.dataset.ul,{lockUntil:0,fails:0});log('Buka kunci akaun',b.dataset.ul);toast('Akaun dibuka kunci.','ok');draw()});
    $$('[data-del]',el).forEach(b=>{if(b.dataset.del===u.id)b.remove()});
  },
  columns:[{label:'Nama',html:r=>`<b>${esc(r.name)}</b><br><span class="small muted">${esc(r.username)}${r.noMaktab?' · '+esc(r.noMaktab):''}</span>`},{label:'Peranan',html:r=>`<span class="pill navy">${ROLES[r.role]}</span>`},
    {label:'Status',html:r=>r.lockUntil&&r.lockUntil>Date.now()?'<span class="pill red">Dikunci</span>':r.active?'<span class="pill green">Aktif</span>':'<span class="pill gray">Tidak aktif</span>'},{label:'Log masuk terakhir',html:r=>r.lastLogin?fmtDT(r.lastLogin):'-'}]});
  ac.insertAdjacentHTML('beforeend',`<div class="card mt2"><h3>${ic('shield')} Matriks Kebenaran (RBAC)</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kebenaran</th>${Object.values(ROLES).map(r=>`<th>${r}</th>`).join('')}</tr></thead><tbody>${[['Tempah sesi AVIS',['pelajar']],['Urus permohonan & rekod sesi sulit',['kaunselor']],['Lihat semua tempahan (tanpa rekod sulit)',['admin']],...Object.entries({content:'Urus kandungan',stats:'Lihat laporan',docs:'Dokumentasi projek',inquiries:'Urus pertanyaan',users:'Urus pengguna',approve:'Luluskan penerbitan',logs:'Log aktiviti',settings:'Tetapan sistem',backup:'Backup & data'}).map(([k,l])=>[l,CAN[k]])].map(([l,rs])=>`<tr><td>${l}</td>${Object.keys(ROLES).map(r=>`<td class="tc">${rs.includes(r)?'✔':'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`);
},
/* ---------- log ---------- */
log(ac){let q='',r='';
  const draw=()=>{const L=db.all('logs').filter(l=>(!r||l.role===r)&&(!q||(l.username+l.action+l.detail).toLowerCase().includes(q))).slice().reverse();
    ac.innerHTML=`<div class="sh"><div><h2>Log Aktiviti</h2><p class="small muted" style="margin:0">${db.all('logs').length} rekod (maksimum 3000 terkini disimpan).</p></div><div class="btns"><button class="btn btn-o btn-sm" data-csv>${ic('download')} CSV</button><button class="btn btn-g btn-sm" data-clr style="color:var(--coral)">${ic('trash')} Kosongkan</button></div></div>
    <div class="searchbar mb"><input type="search" id="lq" placeholder="Cari pengguna / tindakan" value="${esc(q)}"><select id="lr"><option value="">Semua peranan</option>${Object.entries(ROLES).map(([k,l])=>`<option value="${k}" ${r===k?'selected':''}>${l}</option>`).join('')}<option value="-" ${r==='-'?'selected':''}>Tetamu</option></select></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Masa</th><th>Pengguna</th><th>Tindakan</th><th>Butiran</th></tr></thead><tbody>${L.slice(0,300).map(l=>`<tr><td class="small">${fmtDT(l.at)}</td><td>${esc(l.username)}<br><span class="small muted">${ROLES[l.role]||'Tetamu'}</span></td><td>${esc(l.action)}</td><td class="small">${esc(l.detail)}</td></tr>`).join('')||'<tr><td colspan="4" class="muted">Tiada rekod.</td></tr>'}</tbody></table></div>${L.length>300?`<p class="small muted">Memaparkan 300 daripada ${L.length}. Eksport CSV untuk senarai penuh.</p>`:''}`;
    const lq=$('#lq');lq.oninput=debounce(()=>{q=lq.value.toLowerCase();draw();$('#lq').focus()},350);$('#lr').onchange=e=>{r=e.target.value;draw()};
    ac.querySelector('[data-csv]').onclick=()=>download(`log-aktiviti-${todayStr()}.csv`,toCSV([['Masa','Pengguna','Peranan','Tindakan','Butiran'],...L.map(l=>[l.at,l.username,l.role,l.action,l.detail])]),'text/csv');
    ac.querySelector('[data-clr]').onclick=async()=>{if(await confirmDlg('Kosongkan semua log aktiviti? Disyorkan eksport CSV dahulu.',{ok:'Kosongkan',danger:true})){db.d.logs=[];db.save();log('Log dikosongkan');draw()}};
  };draw();
},
/* ---------- tetapan ---------- */
tetapan(ac){const S=db.S,so=S.social||{};
  ac.innerHTML=`<h2>Tetapan Sistem</h2><div class="note info mb">${ic('info')} Gunakan maklumat rasmi yang dibekalkan oleh pihak MRSM Arau sahaja. Jangan masukkan nama, nombor atau statistik yang belum disahkan.</div>
  <form class="form card" id="sf">
   <h3 style="margin:0">Maklumat Unit</h3>
   <label class="f"><span class="req">Nama unit</span><input name="unitName" value="${esc(S.unitName)}"></label>
   <label class="f">Alamat rasmi<textarea name="address" rows="2">${esc(S.address)}</textarea></label>
   <div class="row"><label class="f">No. telefon UPBK<input name="phone" value="${esc(S.phone)}"></label><label class="f">E-mel rasmi<input name="email" value="${esc(S.email)}"></label></div>
   <div class="row"><label class="f">Talian kaunselor bertugas (Bantuan Segera)<input name="dutyPhone" value="${esc(S.dutyPhone)}"></label><label class="f">Waktu operasi<input name="hours" value="${esc(S.hours)}"></label></div>
   <div class="row"><label class="f">Lokasi bilik kaunseling<input name="location" value="${esc(S.location)}"></label><label class="f">Carian Google Maps<input name="mapQuery" value="${esc(S.mapQuery)}"></label></div>
   <label class="f">Logo (pilihan)${S.logo?`<img src="${S.logo}" style="height:56px;margin:4px 0">`:''}<input type="file" name="logo" accept="image/*"><label class="chk"><input type="checkbox" name="rmLogo"> Guna logo lalai</label></label>
   <h3 style="margin:10px 0 0">Carta Organisasi</h3>
   <label class="f">Satu baris setiap jawatan: <code>Jawatan | Nama</code><textarea name="org" rows="5">${esc(S.org)}</textarea></label>
   <h3 style="margin:10px 0 0">Talian Bantuan & Agensi</h3>
   <label class="f">Satu baris setiap agensi: <code>Nama | No. telefon</code><textarea name="agencies" rows="5">${esc(S.agencies.map(a=>a.name+' | '+a.phone).join('\n'))}</textarea></label>
   <h3 style="margin:10px 0 0">Media Sosial Rasmi</h3>
   <div class="row"><label class="f">Facebook<input name="facebook" value="${esc(so.facebook||'')}"></label><label class="f">Instagram<input name="instagram" value="${esc(so.instagram||'')}"></label></div>
   <div class="row"><label class="f">TikTok<input name="tiktok" value="${esc(so.tiktok||'')}"></label><label class="f">YouTube<input name="youtube" value="${esc(so.youtube||'')}"></label></div>
   <h3 style="margin:10px 0 0">Keselamatan & AVIS</h3>
   <div class="row"><label class="f">Had pindaan / pembatalan (jam sebelum sesi)<input type="number" name="amendHours" min="0" value="${S.amendHours}"></label><label class="f">Tamat sesi tidak aktif (minit)<input type="number" name="sessionMinutes" min="5" value="${S.sessionMinutes}"></label></div>
   <div class="row"><label class="f">Cubaan log masuk maksimum<input type="number" name="maxAttempts" min="3" value="${S.maxAttempts}"></label><label class="f">Tempoh kunci akaun (minit)<input type="number" name="lockMinutes" min="1" value="${S.lockMinutes}"></label></div>
   <label class="chk"><input type="checkbox" name="requireApproval" ${S.requireApproval?'checked':''}> Bahan psikoedukasi oleh Pentadbir Kandungan / Kaunselor memerlukan kelulusan Super Admin sebelum diterbitkan</label>
   <button class="btn btn-p" style="justify-self:start">${ic('check')} Simpan Tetapan</button></form>`;
  const f=$('#sf');
  f.onsubmit=async e=>{e.preventDefault();if(!f.unitName.value.trim())return toast('Nama unit wajib diisi.','err');
    const lines=(t)=>t.split('\n').map(l=>l.split('|').map(s=>s.trim())).filter(p=>p[0]);
    ['unitName','address','phone','email','dutyPhone','hours','location','mapQuery','org'].forEach(k=>S[k]=f[k].value.trim());
    S.agencies=lines(f.agencies.value).map(([name,phone])=>({name,phone:phone||''}));
    S.social={facebook:f.facebook.value.trim(),instagram:f.instagram.value.trim(),tiktok:f.tiktok.value.trim(),youtube:f.youtube.value.trim()};
    ['amendHours','sessionMinutes','maxAttempts','lockMinutes'].forEach(k=>S[k]=Math.max(+f[k].min||0,+f[k].value||0));
    S.requireApproval=f.requireApproval.checked;
    if(f.rmLogo.checked)S.logo='';else if(f.logo.files[0]){try{S.logo=await imgToDataURL(f.logo.files[0],240,.9)}catch(err){return toast(err.message,'err')}}
    if(db.save()){log('Kemas kini tetapan sistem');renderFooter();renderHeader('/admin');toast('Tetapan disimpan.','ok');ADMIN.tetapan(ac)}};
},
/* ---------- backup ---------- */
backup(ac){
  const kb=(db.size()/1024).toFixed(0),pct=Math.min(100,db.size()/(5*1024*1024)*100).toFixed(1);
  const counts=['users','bookings','notes','moods','journals','programs','articles','gallery','achievements','inquiries','urgent','logs'].map(k=>[k,db.all(k).length]);
  const samples=db.all('programs').filter(p=>p.sample).length+db.all('bookings').filter(b=>b.sample).length;
  ac.innerHTML=`<h2>Backup & Pengurusan Data</h2>
  <div class="note mb">${ic('info')} Data disimpan dalam <b>localStorage pelayar ini sahaja</b>. Buat backup secara berkala dan simpan fail di lokasi selamat — fail backup mengandungi data peribadi (rekod sesi kekal disulitkan).</div>
  <div class="grid g2"><div class="card"><h3>${ic('db')} Penggunaan Storan</h3><p><b>${kb} KB</b> daripada anggaran 5 MB (${pct}%)</p><div class="bar"><i style="width:${pct}%"></i></div>
    <div class="tbl-wrap mt"><table class="tbl"><tbody>${counts.map(([k,v])=>`<tr><td>${k}</td><td class="tc"><b>${v}</b></td></tr>`).join('')}</tbody></table></div></div>
   <div><div class="card mb"><h3>${ic('download')} Eksport Backup</h3><p class="small muted">Muat turun semua data sebagai fail JSON.</p><button class="btn btn-p" data-exp>Muat Turun Backup</button></div>
    <div class="card mb"><h3>${ic('upload')} Pulihkan daripada Backup</h3><p class="small muted">Menggantikan SEMUA data semasa.</p><input type="file" accept=".json,application/json" id="imp"></div>
    <div class="card mb"><h3>${ic('trash')} Buang Data Contoh</h3><p class="small muted">${samples} rekod bertanda [CONTOH] (program & tempahan).</p><button class="btn btn-o" data-smp ${samples?'':'disabled'}>Buang data contoh</button></div>
    <div class="card" style="border-color:#efc3bf"><h3 style="color:var(--coral)">${ic('refresh')} Set Semula Sistem</h3><p class="small muted">Padam semua data dan kembali ke keadaan demo asal.</p><button class="btn btn-d" data-rst>Set Semula</button></div></div></div>`;
  ac.querySelector('[data-exp]').onclick=()=>{download(`araucare-backup-${todayStr()}.json`,JSON.stringify({app:'ARAU CARE',version:1,exported:nowISO(),data:db.d}),'application/json');log('Eksport backup',kb+' KB')};
  $('#imp').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const j=JSON.parse(await file.text());const d=j.data||j;
      if(!d.users||!d.settings||!Array.isArray(d.users))throw new Error('Format fail tidak sah.');
      if(!(await confirmDlg(`Pulihkan backup ${j.exported?'bertarikh '+fmtDT(j.exported):''}? Semua data semasa akan digantikan.`,{ok:'Pulihkan',danger:true})))return;
      const me=Auth.user();db.d=d;db.migrate();if(!db.save())return;log('Pulih backup',file.name,me);toast('Backup dipulihkan.','ok');setTimeout(()=>{location.hash='#/';location.reload()},600)}catch(err){toast('Gagal: '+err.message,'err')}};
  ac.querySelector('[data-smp]').onclick=async()=>{if(!(await confirmDlg('Buang semua rekod contoh?',{ok:'Buang',danger:true})))return;const ids=db.all('bookings').filter(b=>b.sample).map(b=>b.id);
    db.d.programs=db.all('programs').filter(p=>!p.sample);db.d.bookings=db.all('bookings').filter(b=>!b.sample);db.d.notes=db.all('notes').filter(n=>!ids.includes(n.bookingId));db.save();log('Buang data contoh',samples+' rekod');toast('Data contoh dibuang.','ok');ADMIN.backup(ac)};
  ac.querySelector('[data-rst]').onclick=async()=>{if(!(await confirmDlg('Padam SEMUA data dan set semula ke demo asal? Tindakan ini tidak boleh diundur.',{ok:'Set semula',danger:true})))return;
    const t=await promptDlg('Pengesahan Akhir','Taip SET SEMULA untuk sahkan');if(t!=='SET SEMULA')return toast('Dibatalkan.');localStorage.removeItem(DB_KEY);sessionStorage.clear();location.hash='#/';location.reload()};
}
};

/* ================= DOKUMENTASI (paparan pembaca) ================= */
route('/dokumentasi',{title:'Dokumentasi Projek',auth:CAN.docs,render(el){
  const u=Auth.user();let q='';
  el.innerHTML=pageHead('Dokumentasi Projek','Kertas kerja, reka bentuk sistem, manual, dokumentasi teknikal dan pelan kesinambungan ARAU CARE.','file')+
  `<div class="wrap sec"><div class="sh"><div class="searchbar" style="flex:1"><input type="search" id="dq" placeholder="Cari dokumen…" style="max-width:360px"></div><div class="btns"><a class="btn btn-o btn-sm" href="flow-diagram.html" target="_blank">${ic('chart')} Flow Diagram (UI/UX)</a><a class="btn btn-o btn-sm" href="carta-alir-detail.html" target="_blank">${ic('list')} Carta Alir Terperinci</a>${can('content',u)?`<a class="btn btn-p btn-sm" href="#/admin?tab=dokumentasi">${ic('edit')} Urus dokumen</a>`:''}</div></div><div id="dout"></div></div>`;
  const draw=()=>{const L=db.all('docs').filter(d=>!q||(d.title+d.category+d.content).toLowerCase().includes(q));
    $('#dout').innerHTML=DOC_CATS.map(c=>{const ds=L.filter(d=>d.category===c);return ds.length?`<h2 class="mt2" style="font-size:1.15rem">${esc(c)}</h2><div class="grid g3">${ds.map(d=>`<a class="card qa click" href="#" data-d="${d.id}"><div class="chips"><span class="pill">v${esc(d.version||'1.0')}</span><span class="pill gray">${fmtD(d.date)}</span>${d.file?`<span class="pill sage">${ic('file')} lampiran</span>`:''}</div><b>${esc(d.title)}</b><span class="small">${esc((d.content||'').replace(/[#*\-]/g,'').slice(0,110))}…</span></a>`).join('')}</div>`:''}).join('')||'<div class="empty">Tiada dokumen.</div>';
    $$('[data-d]',el).forEach(a=>a.onclick=e=>{e.preventDefault();const d=db.find('docs',a.dataset.d);
      const m=modal(d.title,`<div class="chips mb"><span class="pill">${esc(d.category)}</span><span class="pill gray">Versi ${esc(d.version||'1.0')}</span><span class="pill gray">${fmtD(d.date)}</span></div><div class="prose">${md(d.content||'')}</div>`,{wide:true,foot:`${d.file?`<button class="btn btn-o" data-dl>${ic('download')} ${esc(d.fileName||'Lampiran')}</button>`:''}<button class="btn btn-o" data-pr>${ic('printer')} Cetak</button><button class="btn btn-p" data-x>Tutup</button>`});
      m.querySelector('[data-dl]')?.addEventListener('click',()=>{const a2=document.createElement('a');a2.href=d.file;a2.download=d.fileName||'lampiran';a2.click()});
      m.querySelector('[data-pr]').onclick=()=>{const w=window.open('','_blank');w.document.write(`<title>${esc(d.title)}</title><body style="font-family:sans-serif;max-width:780px;margin:30px auto;line-height:1.6"><h1>${esc(d.title)}</h1><p><i>${esc(d.category)} · Versi ${esc(d.version||'1.0')} · ${fmtD(d.date)}</i></p>${md(d.content||'')}</body>`);w.document.close();w.print()}})};
  const dq=$('#dq');dq.oninput=debounce(()=>{q=dq.value.toLowerCase();draw()},250);draw();
}});
