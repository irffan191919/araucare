/* ==========================================================
   ARAU CARE — AVIS (Arau Virtual Intervention System),
   Dashboard Kaunselor & Bantuan Segera
   ========================================================== */
const ACTIVE=['menunggu','diluluskan','dijadual_semula'];
const DEF_AVAIL={days:[1,2,3,4,5],times:['08:30','09:30','10:30','11:30','14:30','15:30'],blocked:[]};
const userName=id=>db.find('users',id)?.name||'-';
function takenSlots(cid,date,except){
  return db.all('bookings').filter(b=>b.id!==except&&b.counselorId===cid&&ACTIVE.includes(b.status)).flatMap(b=>{const r=[];
    if(b.date===date&&b.status!=='dijadual_semula')r.push(b.time);if(b.status==='dijadual_semula'&&b.proposed?.date===date)r.push(b.proposed.time);return r});
}
function freeSlots(cid,date,except){
  const c=db.find('users',cid);if(!c||!date)return[];const av=c.avail||DEF_AVAIL;const d=toDate(date);
  if(!av.days.includes(d.getDay())||(av.blocked||[]).includes(date))return[];
  const tk=takenSlots(cid,date,except),now=new Date();
  return av.times.filter(t=>!tk.includes(t)&&new Date(date+'T'+t)>now).sort();
}
function anySlots(date,except){const m={};counselors().forEach(c=>freeSlots(c.id,date,except).forEach(t=>(m[t]=m[t]||[]).push(c.id)));return m}
const load=cid=>db.all('bookings').filter(b=>b.counselorId===cid&&ACTIVE.includes(b.status)).length;
const canAmend=b=>new Date(b.date+'T'+b.time)-new Date()>db.S.amendHours*3600000;
function hist(b,action,status,note=''){const u=Auth.user();b.history=b.history||[];b.history.push({at:nowISO(),by:u?`${u.name} (${ROLES[u.role]})`:'sistem',action,status,note})}
function setStatus(b,status,action,note){b.status=status;hist(b,action,status,note);b.updated=nowISO();db.save();log('AVIS: '+action,b.ref)}
function bookingSummary(b,{showStudent=true}={}){
  return `<dl class="kv"><dt>No. rujukan</dt><dd><b>${esc(b.ref)}</b></dd>${showStudent?`<dt>Pelajar</dt><dd>${esc(b.name)} (${esc(b.noMaktab||'-')})</dd><dt>Tingkatan / Kelas</dt><dd>${esc(b.tingkatan||'-')} / ${esc(b.kelas||'-')}</dd>${b.contact?`<dt>Hubungan</dt><dd>${esc(b.contact)}</dd>`:''}`:''}
  <dt>Perkhidmatan</dt><dd>${esc(b.service)}</dd><dt>Kaunselor</dt><dd>${esc(userName(b.counselorId))}</dd><dt>Tarikh & masa</dt><dd>${fmtDL(b.date)}, ${b.time}</dd><dt>Status</dt><dd>${stBadge(b.status)}</dd>
  ${b.status==='dijadual_semula'&&b.proposed?`<dt>Slot dicadangkan</dt><dd><b>${fmtDL(b.proposed.date)}, ${b.proposed.time}</b><br><span class="small muted">${esc(b.proposed.reason||'')}</span></dd>`:''}
  <dt>Tujuan</dt><dd style="white-space:pre-wrap">${esc(b.purpose)}</dd>${b.note?`<dt>Catatan</dt><dd style="white-space:pre-wrap">${esc(b.note)}</dd>`:''}</dl>`;
}
const timeline=b=>`<div class="tl">${(b.history||[]).map(h=>`<div class="ti"><b>${esc(h.action)}</b> ${h.status?stBadge(h.status):''}<br><span class="small muted">${fmtDT(h.at)} · ${esc(h.by)}</span>${h.note?`<br><span class="small">${esc(h.note)}</span>`:''}</div>`).join('')}</div>`;
function slotPicker(m,cid,except,dateName='d',timeName='t'){
  const di=m.querySelector(`[name=${dateName}]`),ts=m.querySelector(`[name=${timeName}]`),info=m.querySelector('[data-slotinfo]');
  const upd=()=>{const date=di.value;let opts=[];
    if(!date){ts.innerHTML='<option value="">Pilih tarikh dahulu</option>';return}
    if(cid&&cid!=='any')opts=freeSlots(cid,date,except).map(t=>[t,t]);else{const m2=anySlots(date,except);opts=Object.keys(m2).sort().map(t=>[t,`${t} (${m2[t].length} kaunselor tersedia)`])}
    ts.innerHTML=opts.length?`<option value="">Pilih masa</option>`+opts.map(([v,l])=>`<option value="${v}">${l}</option>`).join(''):'<option value="">Tiada slot tersedia pada tarikh ini</option>';
    if(info)info.textContent=opts.length?`${opts.length} slot tersedia.`:'Tiada slot — sila pilih tarikh lain (hari bekerja kaunselor).'};
  di.oninput=upd;upd();return upd;
}

/* ================= AVIS (PELAJAR) ================= */
route('/avis',{title:'AVIS – Tempahan Sesi Kaunseling',render(el,params){
  const u=Auth.user();
  const head=pageHead('AVIS – Arau Virtual Intervention System','Tempahan sesi kaunseling secara digital — mudah, selamat dan sulit.','cal');
  if(!u||u.role!=='pelajar'){
    el.innerHTML=head+`<div class="wrap sec"><div class="grid g2" style="align-items:start"><div class="card"><h2>Bagaimana AVIS berfungsi?</h2><div class="steps mt">
      <div><div><b>Log masuk</b> menggunakan ID pelajar.</div></div><div><div><b>Isi borang</b> — perkhidmatan, kaunselor, tarikh & masa, tujuan.</div></div>
      <div><div><b>Notifikasi</b> dihantar kepada kaunselor secara automatik.</div></div><div><div><b>Semak status:</b> Menunggu Pengesahan → Diluluskan / Dijadualkan Semula → Selesai.</div></div></div>
      <div class="btns mt">${u?(u.role==='kaunselor'?`<a class="btn btn-p" href="#/kaunselor">Ke Dashboard Kaunselor</a>`:u.role==='admin'?`<a class="btn btn-p" href="#/admin?tab=tempahan">Urus Tempahan (Admin)</a>`:`<span class="small muted">Tempahan AVIS diurus oleh Admin / Kaunselor. Peranan anda: ${ROLES[u.role]}.</span>`):`<a class="btn btn-n" href="#/login" data-ret>${ic('user')} Log masuk untuk menempah</a>`}</div></div>
      <div><div class="card mb" style="border-color:#efc3bf;background:var(--coralsoft)"><h3 style="color:var(--coral)">${ic('phone')} Perlukan bantuan segera?</h3><p class="small">Jika situasi mendesak, anda tidak perlu menunggu tempahan biasa.</p><button class="btn btn-d" data-sos>Bantuan Segera</button></div>
      <div class="card"><h3>${ic('shield')} Privasi & Kerahsiaan</h3><ul class="small" style="padding-left:1.2em;margin:0"><li>Hanya anda dan kaunselor berkaitan boleh melihat butiran tempahan.</li><li>Rekod sesi disulitkan — pentadbir laman web tidak boleh membacanya.</li><li>Statistik yang dilaporkan adalah agregat tanpa identiti.</li></ul></div></div></div></div>`;
    el.querySelector('[data-sos]').onclick=()=>openSOS();return;
  }
  const mine=()=>db.all('bookings').filter(b=>b.studentId===u.id);
  el.innerHTML=head+`<div class="wrap sec"><div class="tabs"><button data-t="tempah">${ic('plus')} Tempah Sesi</button><button data-t="saya">${ic('list')} Tempahan Saya <span class="pill" id="nAct"></span></button><button data-t="sejarah">${ic('clock')} Sejarah</button></div>
   <div data-p="tempah"></div><div data-p="saya" class="hidden"></div><div data-p="sejarah" class="hidden"></div></div>`;
  const P=k=>$(`[data-p=${k}]`,el);
  const drawForm=()=>{
    const cs=counselors();const max=addDays(todayStr(),60);
    P('tempah').innerHTML=`<div class="grid avis-g" style="gap:22px;align-items:start"><div class="card"><h2>Borang Tempahan Sesi Kaunseling</h2>
     <form class="form" id="bf" novalidate>
      <h4 style="margin:6px 0 0">1. Maklumat Asas Pelajar</h4>
      <div class="row"><label class="f"><span class="req">Nama penuh</span><input name="name" value="${esc(u.name)}" required></label><label class="f"><span class="req">No. maktab / ID</span><input name="noMaktab" value="${esc(u.noMaktab||'')}" required></label></div>
      <div class="row3"><label class="f"><span class="req">Tingkatan</span><select name="tingkatan" required>${['1','2','3','4','5'].map(t=>`<option ${t===u.tingkatan?'selected':''}>${t}</option>`).join('')}</select></label><label class="f"><span class="req">Kelas</span><input name="kelas" value="${esc(u.kelas||'')}" required></label><label class="f">No. telefon / cara dihubungi<input name="contact"></label></div>
      <h4 style="margin:6px 0 0">2. Perkhidmatan & Kaunselor</h4>
      <div class="row"><label class="f"><span class="req">Jenis perkhidmatan</span><select name="service" required><option value="">— Pilih —</option>${SERVICES.filter(s=>!s.startsWith('Konsultasi')).map(s=>`<option>${s}</option>`).join('')}</select></label>
      <label class="f">Kaunselor pilihan<select name="cid"><option value="any">Mana-mana kaunselor (diagih automatik)</option>${cs.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label></div>
      <h4 style="margin:6px 0 0">3. Tarikh & Masa</h4>
      <div class="row"><label class="f"><span class="req">Tarikh</span><input type="date" name="d" min="${todayStr()}" max="${max}" required></label><label class="f"><span class="req">Masa</span><select name="t" required></select></label></div><span class="small muted" data-slotinfo></span>
      <h4 style="margin:6px 0 0">4. Tujuan & Catatan</h4>
      <label class="f"><span class="req">Tujuan permohonan</span><small>Nyatakan secara ringkas — butiran boleh dibincangkan semasa sesi.</small><textarea name="purpose" rows="3" required></textarea></label>
      <label class="f">Catatan ringkas (pilihan)<textarea name="note" rows="2" placeholder="cth. lebih selesa sesi selepas waktu prep"></textarea></label>
      <label class="chk"><input type="checkbox" name="akuan" required> <span class="req">Saya faham bahawa maklumat ini adalah sulit dan hanya akan digunakan oleh kaunselor UPBK bagi tujuan perkhidmatan kaunseling, tertakluk kepada had kerahsiaan (keselamatan diri / orang lain).</span></label>
      <button class="btn btn-p" style="justify-self:start">${ic('check')} Hantar Permohonan</button></form></div>
     <div><div class="card mb"><h3>${ic('info')} Status Permohonan</h3><div class="lines">${Object.keys(STATUS).map(s=>`<div class="line">${stBadge(s)}<span class="small muted">${{menunggu:'Belum disemak kaunselor',diluluskan:'Temu janji disahkan',dijadual_semula:'Kaunselor cadang slot lain',selesai:'Sesi telah dijalankan',dibatalkan:'Dibatalkan'}[s]}</span></div>`).join('')}</div></div>
      <div class="card" style="background:var(--coralsoft);border-color:#efc3bf"><h3 style="color:var(--coral)">${ic('phone')} Kecemasan?</h3><p class="small">Jangan tunggu tempahan biasa.</p><button class="btn btn-d btn-sm" data-sos>Bantuan Segera</button></div></div></div>`;
    const f=$('#bf');let upd=slotPicker(f,'any');
    f.cid.onchange=()=>{upd=slotPicker(f,f.cid.value)};
    P('tempah').querySelector('[data-sos]').onclick=()=>openSOS();
    f.onsubmit=e=>{e.preventDefault();let ok=true;
      ['name','noMaktab','kelas','service','d','t','purpose'].forEach(n=>{const bad=!f[n].value.trim();f[n].classList.toggle('invalid',bad);if(bad)ok=false});
      if(!f.akuan.checked){ok=false;toast('Sila tanda akuan kerahsiaan.','err')}
      if(!ok){toast('Sila lengkapkan semua medan wajib.','err');f.querySelector('.invalid')?.focus();return}
      const date=f.d.value,time=f.t.value;let cid=f.cid.value;
      if(cid==='any'){const opts=anySlots(date)[time]||[];if(!opts.length){toast('Slot tidak lagi tersedia. Sila pilih semula.','err');upd();return}cid=opts.sort((a,b)=>load(a)-load(b))[0]}
      else if(!freeSlots(cid,date).includes(time)){toast('Slot tidak lagi tersedia. Sila pilih semula.','err');upd();return}
      const b={ref:'AVIS-'+date.replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase(),studentId:u.id,counselorId:cid,service:f.service.value,date,time,
        purpose:f.purpose.value.trim(),note:f.note.value.trim(),name:f.name.value.trim(),noMaktab:f.noMaktab.value.trim(),tingkatan:f.tingkatan.value,kelas:f.kelas.value.trim(),contact:f.contact.value.trim(),status:'menunggu',history:[]};
      hist(b,'Permohonan dihantar','menunggu');db.add('bookings',b);
      Object.assign(u,{tingkatan:b.tingkatan,kelas:b.kelas,noMaktab:b.noMaktab});db.save();
      notify(cid,`Permohonan AVIS baharu ${b.ref}: ${b.service} pada ${fmtD(date)} ${time}`,'#/kaunselor?tab=permohonan');
      log('AVIS: Tempahan baharu',b.ref);
      modal('Permohonan Berjaya Dihantar',`<div class="tc"><div class="ic-box" style="margin:auto;background:var(--greensoft);color:var(--green)">${ic('check')}</div><h3 class="mt">No. Rujukan: ${b.ref}</h3><p>Status: ${stBadge('menunggu')}</p></div>${bookingSummary(b,{showStudent:false})}<p class="small muted mt">Anda akan menerima notifikasi apabila kaunselor mengesahkan atau menjadualkan semula temu janji ini.</p>`,{foot:`<button class="btn btn-p" data-x>OK</button>`});
      drawForm();drawMine();
    };
  };
  const card=(b,full)=>`<div class="bk"><div class="top"><span class="ref">${esc(b.ref)}</span>${stBadge(b.status)}</div><h3 style="margin:0 0 4px;font-size:1.05rem">${esc(b.service)}</h3>
    <div class="small muted">${ic('cal')} ${fmtDL(b.date)} · ${b.time} &nbsp; ${ic('user')} ${esc(userName(b.counselorId))}</div>
    ${b.status==='dijadual_semula'&&b.proposed?`<div class="note info mt"><b>Kaunselor mencadangkan slot baharu:</b> ${fmtDL(b.proposed.date)}, ${b.proposed.time}${b.proposed.reason?`<br><span class="small">Sebab: ${esc(b.proposed.reason)}</span>`:''}</div>`:''}
    <div class="btns mt"><button class="btn btn-o btn-sm" data-view="${b.id}">${ic('eye')} Butiran</button>
    ${b.status==='dijadual_semula'?`<button class="btn btn-p btn-sm" data-acc="${b.id}">${ic('check')} Terima slot</button><button class="btn btn-o btn-sm" data-rej="${b.id}">Pilih slot lain</button>`:''}
    ${['menunggu','diluluskan'].includes(b.status)?`<button class="btn btn-o btn-sm" data-amd="${b.id}">${ic('edit')} Pinda</button><button class="btn btn-g btn-sm" data-cnl="${b.id}" style="color:var(--coral)">Batal</button>`:''}
    ${b.status==='selesai'&&!b.feedback?`<button class="btn btn-s btn-sm" data-fb="${b.id}">${ic('heart')} Beri maklum balas</button>`:''}</div></div>`;
  const drawMine=()=>{const L=mine().filter(b=>ACTIVE.includes(b.status)).sort((a,b)=>a.date.localeCompare(b.date));$('#nAct').textContent=L.length;
    P('saya').innerHTML=L.length?L.map(b=>card(b)).join(''):`<div class="empty">Tiada tempahan aktif. <a href="#" data-go>Tempah sesi baharu</a>.</div>`;
    P('saya').querySelector('[data-go]')?.addEventListener('click',e=>{e.preventDefault();switchTab('tempah')});bindCard(P('saya'))};
  const drawHist=()=>{const L=mine().sort((a,b)=>b.date.localeCompare(a.date));
    P('sejarah').innerHTML=L.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Rujukan</th><th>Tarikh</th><th>Perkhidmatan</th><th>Kaunselor</th><th>Status</th><th></th></tr></thead><tbody>${L.map(b=>`<tr><td>${esc(b.ref)}</td><td>${fmtD(b.date)} ${b.time}</td><td>${esc(b.service)}</td><td>${esc(userName(b.counselorId))}</td><td>${stBadge(b.status)}</td><td class="act"><button class="btn btn-g btn-sm" data-view="${b.id}">Butiran</button>${b.status==='selesai'&&!b.feedback?`<button class="btn btn-g btn-sm" data-fb="${b.id}">Maklum balas</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Tiada sejarah tempahan.</div>';bindCard(P('sejarah'))};
  const refresh=()=>{drawMine();drawHist()};
  const amend=(b,title='Pinda Temu Janji')=>{
    if(b.status!=='dijadual_semula'&&!canAmend(b))return modal('Tidak Boleh Dipinda',`<p>Pindaan hanya dibenarkan sekurang-kurangnya <b>${db.S.amendHours} jam</b> sebelum sesi. Sila hubungi kaunselor secara terus.</p>`);
    const m=modal(title,`<form class="form"><p class="small muted">Kaunselor: <b>${esc(userName(b.counselorId))}</b></p><div class="row"><label class="f"><span class="req">Tarikh baharu</span><input type="date" name="d" min="${todayStr()}" max="${addDays(todayStr(),60)}"></label><label class="f"><span class="req">Masa</span><select name="t"></select></label></div><span class="small muted" data-slotinfo></span><label class="f">Sebab (pilihan)<input name="r"></label></form>`,{foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-ok>Hantar Pindaan</button>`});
    slotPicker(m,b.counselorId,b.id);
    m.querySelector('[data-ok]').onclick=()=>{const d=m.querySelector('[name=d]').value,t=m.querySelector('[name=t]').value;if(!d||!t)return toast('Pilih tarikh dan masa.','err');
      if(!freeSlots(b.counselorId,d,b.id).includes(t))return toast('Slot tidak tersedia.','err');
      b.date=d;b.time=t;b.proposed=null;setStatus(b,'menunggu','Pindaan oleh pelajar',m.querySelector('[name=r]').value);
      notify(b.counselorId,`Pelajar meminda temu janji ${b.ref} ke ${fmtD(d)} ${t}. Sila sahkan semula.`,'#/kaunselor?tab=permohonan');closeModal();toast('Pindaan dihantar. Status kembali Menunggu Pengesahan.','ok');refresh()};
  };
  const bindCard=box=>{
    box.querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>{const b=db.find('bookings',x.dataset.view);modal('Butiran Tempahan',bookingSummary(b,{showStudent:false})+'<h4 class="mt">Sejarah Status</h4>'+timeline(b),{wide:true})});
    box.querySelectorAll('[data-acc]').forEach(x=>x.onclick=()=>{const b=db.find('bookings',x.dataset.acc);b.date=b.proposed.date;b.time=b.proposed.time;b.proposed=null;setStatus(b,'diluluskan','Pelajar menerima slot baharu');notify(b.counselorId,`Pelajar menerima slot baharu bagi ${b.ref}: ${fmtD(b.date)} ${b.time}`,'#/kaunselor?tab=permohonan');toast('Temu janji disahkan.','ok');refresh()});
    box.querySelectorAll('[data-rej]').forEach(x=>x.onclick=()=>amend(db.find('bookings',x.dataset.rej),'Pilih Slot Lain'));
    box.querySelectorAll('[data-amd]').forEach(x=>x.onclick=()=>amend(db.find('bookings',x.dataset.amd)));
    box.querySelectorAll('[data-cnl]').forEach(x=>x.onclick=async()=>{const b=db.find('bookings',x.dataset.cnl);
      if(b.status==='diluluskan'&&!canAmend(b))return modal('Tidak Boleh Dibatalkan',`<p>Pembatalan dalam talian hanya dibenarkan sekurang-kurangnya <b>${db.S.amendHours} jam</b> sebelum sesi. Sila hubungi kaunselor.</p>`);
      const r=await promptDlg('Batal Temu Janji','Sebab pembatalan');if(r===null)return;setStatus(b,'dibatalkan','Dibatalkan oleh pelajar',r);
      notify(b.counselorId,`Temu janji ${b.ref} dibatalkan oleh pelajar.`,'#/kaunselor?tab=permohonan');toast('Temu janji dibatalkan.','ok');refresh()});
    box.querySelectorAll('[data-fb]').forEach(x=>x.onclick=()=>{const b=db.find('bookings',x.dataset.fb);
      const m=modal('Maklum Balas Sesi',`<form class="form"><label class="f"><span class="req">Penilaian keseluruhan</span><div class="likert">${[1,2,3,4,5].map(v=>`<label><input type="radio" name="r" value="${v}">${'★'.repeat(v)}</label>`).join('')}</div></label><label class="f">Komen (pilihan, tanpa nama dalam laporan)<textarea name="c" rows="3"></textarea></label></form>`,{foot:`<button class="btn btn-p" data-ok>Hantar</button>`});
      m.querySelector('[data-ok]').onclick=()=>{const r=m.querySelector('[name=r]:checked');if(!r)return toast('Sila pilih penilaian.','err');db.add('feedback',{bookingId:b.id,cid:b.counselorId,service:b.service,rating:+r.value,comment:m.querySelector('[name=c]').value.trim()});b.feedback=true;db.save();closeModal();toast('Terima kasih atas maklum balas anda.','ok');refresh()}});
  };
  const switchTab=k=>{$$('.tabs button',el).forEach(b=>b.classList.toggle('on',b.dataset.t===k));$$('[data-p]',el).forEach(p=>p.classList.toggle('hidden',p.dataset.p!==k))};
  tabs(el);drawForm();refresh();switchTab(params.get('tab')||'tempah');
}});

/* ================= DASHBOARD KAUNSELOR ================= */
route('/kaunselor',{title:'Dashboard Kaunselor',auth:['kaunselor'],render(el,params){
  const u=Auth.user();const tab=params.get('tab')||'ringkasan';
  const mine=()=>db.all('bookings').filter(b=>b.counselorId===u.id);
  const urgentNew=db.all('urgent').filter(x=>x.status==='baru').length;
  el.innerHTML=pageHead('Dashboard Kaunselor',`${esc(u.name)} · Pengurusan tempahan AVIS, jadual, rekod sesi sulit dan bantuan segera.`,'chart')+
  `<div class="wrap sec"><div class="dash"><nav class="dnav">${[['ringkasan','chart','Ringkasan'],['permohonan','list','Permohonan AVIS'],['jadual','cal','Jadual & Slot'],['segera','phone','Bantuan Segera'+(urgentNew?` <span class="pill red">${urgentNew}</span>`:'')],['statistik','chart','Statistik Saya']].map(([k,i,l])=>`<a href="#/kaunselor?tab=${k}" class="${tab===k?'on':''}">${ic(i)} ${l}</a>`).join('')}
    <div class="gh">Lain-lain</div><a href="#/admin">${ic('settings')} Admin Dashboard</a><a href="#/dokumentasi">${ic('file')} Dokumentasi</a></nav><div id="kc"></div></div></div>`;
  const kc=$('#kc');
  const T={
  ringkasan(){const B=mine(),t=todayStr();const wk=addDays(t,7);const today=B.filter(b=>b.date===t&&b.status==='diluluskan').sort((a,b)=>a.time.localeCompare(b.time));
    const ym=t.slice(0,7);
    kc.innerHTML=`<div class="kpis"><div class="kpi"><span>Menunggu pengesahan</span><b>${B.filter(b=>b.status==='menunggu').length}</b></div><div class="kpi"><span>Sesi hari ini</span><b>${today.length}</b></div><div class="kpi"><span>Sesi 7 hari akan datang</span><b>${B.filter(b=>b.status==='diluluskan'&&b.date>=t&&b.date<=wk).length}</b></div><div class="kpi"><span>Selesai bulan ini</span><b>${B.filter(b=>b.status==='selesai'&&b.date.startsWith(ym)).length}</b></div></div>
    ${urgentNew?`<div class="note red mb">${ic('phone')} <b>${urgentNew} permintaan Bantuan Segera</b> belum diambil tindakan. <a href="#/kaunselor?tab=segera">Lihat sekarang →</a></div>`:''}
    ${!Crypt.ok()?`<div class="note mb">Sambungan ini tidak selamat (bukan HTTPS/localhost). Rekod sesi sulit tidak boleh dibuka. Akses melalui http://localhost.</div>`:!sessionStorage.getItem('araucare_nk')?`<div class="note mb">Kunci rekod sulit tiada dalam sesi ini. Log keluar dan log masuk semula untuk membuka rekod sesi.</div>`:''}
    <div class="grid g2" style="align-items:start"><div class="card"><h3>${ic('cal')} Jadual Hari Ini — ${fmtDL(t)}</h3>${today.length?today.map(b=>`<div class="line" style="margin-bottom:6px"><span><b>${b.time}</b> · ${esc(b.name)}<br><span class="small muted">${esc(b.service)}</span></span><button class="btn btn-o btn-sm" data-open="${b.id}">Buka</button></div>`).join(''):'<div class="empty small">Tiada sesi hari ini.</div>'}</div>
    <div class="card"><h3>${ic('bell')} Permohonan Terbaru</h3>${B.filter(b=>b.status==='menunggu').sort((a,b)=>a.date.localeCompare(b.date)).slice(0,6).map(b=>`<div class="line" style="margin-bottom:6px"><span><b>${esc(b.name)}</b> · ${esc(b.service)}<br><span class="small muted">${fmtD(b.date)} ${b.time}</span></span><button class="btn btn-p btn-sm" data-open="${b.id}">Semak</button></div>`).join('')||'<div class="empty small">Tiada permohonan menunggu.</div>'}</div></div>`;
    bindOpen()},
  permohonan(){let f=params.get('s')||'menunggu',q='';
    const draw=()=>{const L=mine().filter(b=>(f==='semua'||b.status===f)&&(!q||(b.name+b.ref+b.service).toLowerCase().includes(q))).sort((a,b)=>f==='menunggu'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
      kc.innerHTML=`<div class="sh"><h2 style="margin:0">Permohonan AVIS</h2><input type="search" placeholder="Cari nama / rujukan…" value="${esc(q)}" id="kq" style="width:230px"></div>
      <div class="chips mb">${[['menunggu','Menunggu'],['diluluskan','Diluluskan'],['dijadual_semula','Dijadual Semula'],['selesai','Selesai'],['dibatalkan','Dibatalkan'],['semua','Semua']].map(([k,l])=>`<button class="chip ${f===k?'on':''}" data-f="${k}">${l} (${k==='semua'?mine().length:mine().filter(b=>b.status===k).length})</button>`).join('')}</div>
      ${L.length?`<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Rujukan</th><th>Pelajar</th><th>Perkhidmatan</th><th>Tarikh & masa</th><th>Status</th><th></th></tr></thead><tbody>${L.map(b=>`<tr><td>${esc(b.ref)}</td><td><b>${esc(b.name)}</b><br><span class="small muted">T${esc(b.tingkatan)} ${esc(b.kelas)}</span></td><td>${esc(b.service)}</td><td>${fmtD(b.date)}<br>${b.time}</td><td>${stBadge(b.status)}</td><td class="act"><button class="btn btn-p btn-sm" data-open="${b.id}">Buka</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Tiada permohonan.</div>'}`;
      $$('[data-f]',kc).forEach(c=>c.onclick=()=>{f=c.dataset.f;draw()});const k=$('#kq');k.oninput=debounce(()=>{q=k.value.toLowerCase();draw();$('#kq').focus()},350);bindOpen()};draw()},
  jadual(){const av=u.avail||{...DEF_AVAIL};const t=todayStr();const days=[...Array(7)].map((_,i)=>addDays(t,i));
    const B=mine().filter(b=>['diluluskan','menunggu'].includes(b.status)&&b.date>=t&&b.date<=days[6]);const times=[...new Set([...av.times,...B.map(b=>b.time)])].sort();
    kc.innerHTML=`<h2>Jadual 7 Hari Akan Datang</h2><div style="overflow:auto"><div class="wk" style="min-width:760px"><div class="h">Masa</div>${days.map(d=>`<div class="h">${HARI[toDate(d).getDay()].slice(0,3)}<br>${fmtD(d).slice(0,6)}</div>`).join('')}
      ${times.map(tm=>`<div class="t">${tm}</div>${days.map(d=>{const b=B.find(x=>x.date===d&&x.time===tm);const open=freeSlots(u.id,d).includes(tm);return `<div class="${b?'c set':''}" ${b?`data-open="${b.id}"`:''} style="${!b&&open?'background:#f3faf9':''}">${b?`${esc(b.name.split(' ')[0])}<br><span class="small">${b.status==='menunggu'?'(menunggu)':esc(b.service.split(' ')[0])}</span>`:open?'<span class="small muted">kosong</span>':''}</div>`}).join('')}`).join('')}</div></div>
    <div class="card mt2"><h3>${ic('settings')} Tetapan Slot Tersedia</h3><form class="form" id="avf"><label class="f">Hari bekerja<div class="chips">${[1,2,3,4,5,6,0].map(d=>`<label class="chip"><input type="checkbox" name="day" value="${d}" ${av.days.includes(d)?'checked':''}> ${HARI[d]}</label>`).join('')}</div></label>
      <label class="f">Slot masa (pisahkan dengan koma, format 24 jam)<input name="times" value="${av.times.join(', ')}"></label>
      <label class="f">Tarikh tidak tersedia (cuti / mesyuarat / kursus)<div class="btns"><input type="date" name="bd" style="max-width:200px"><button type="button" class="btn btn-o btn-sm" id="addB">Tambah</button></div><div class="chips mt">${(av.blocked||[]).sort().map(d=>`<span class="pill gray">${fmtD(d)} <a href="#" data-rb="${d}" style="color:var(--coral)">×</a></span>`).join('')||'<span class="small muted">Tiada.</span>'}</div></label>
      <button class="btn btn-p" style="justify-self:start">Simpan Tetapan</button></form></div>`;
    bindOpen();const f=$('#avf');
    $('#addB').onclick=()=>{if(!f.bd.value)return;av.blocked=[...new Set([...(av.blocked||[]),f.bd.value])];u.avail=av;db.save();T.jadual()};
    $$('[data-rb]',kc).forEach(a=>a.onclick=e=>{e.preventDefault();av.blocked=av.blocked.filter(x=>x!==a.dataset.rb);u.avail=av;db.save();T.jadual()});
    f.onsubmit=e=>{e.preventDefault();const times=f.times.value.split(',').map(s=>s.trim()).filter(s=>/^\d{2}:\d{2}$/.test(s));if(!times.length)return toast('Sekurang-kurangnya satu slot masa (format HH:MM).','err');
      u.avail={days:$$('[name=day]:checked',f).map(c=>+c.value),times,blocked:av.blocked||[]};db.save();log('Kemas kini slot kaunselor',u.username);toast('Tetapan slot disimpan.','ok');T.jadual()}},
  segera(){const draw=()=>{const L=db.all('urgent').sort((a,b)=>(a.status==='selesai')-(b.status==='selesai')||b.created.localeCompare(a.created));
    kc.innerHTML=`<h2>Permintaan Bantuan Segera</h2><p class="small muted">Semua kaunselor menerima notifikasi. Ambil kes untuk mengelakkan pertindihan.</p>${L.length?L.map(x=>`<div class="bk" style="${x.status==='baru'?'border-color:#efc3bf;background:var(--coralsoft)':''}"><div class="top"><span class="ref">${fmtDT(x.created)}</span><span class="pill ${x.status==='baru'?'red':x.status==='dihubungi'?'amber':'green'}">${{baru:'BARU',dihubungi:'Sedang dikendalikan',selesai:'Selesai'}[x.status]}</span></div>
      ${x.level==='bahaya'?`<div class="pill red mb">⚠ Pelajar menyatakan berada dalam bahaya</div>`:''}<dl class="kv"><dt>Nama</dt><dd>${esc(x.name||'(tidak dinyatakan)')}</dd><dt>Cara dihubungi</dt><dd><b>${esc(x.contact)}</b></dd><dt>Mesej</dt><dd style="white-space:pre-wrap">${esc(x.message)}</dd>${x.handledBy?`<dt>Dikendalikan oleh</dt><dd>${esc(userName(x.handledBy))}</dd>`:''}${x.outcome?`<dt>Catatan tindakan</dt><dd>${esc(x.outcome)}</dd>`:''}</dl>
      <div class="btns mt">${x.status==='baru'?`<button class="btn btn-d btn-sm" data-take="${x.id}">Ambil kes</button>`:''}${x.status!=='selesai'?`<button class="btn btn-o btn-sm" data-done="${x.id}">Tanda selesai</button>`:''}</div></div>`).join(''):'<div class="empty">Tiada permintaan bantuan segera.</div>'}`;
    $$('[data-take]',kc).forEach(b=>b.onclick=()=>{db.upd('urgent',b.dataset.take,{status:'dihubungi',handledBy:u.id,takenAt:nowISO()});log('Bantuan segera: ambil kes',b.dataset.take);toast('Kes diambil. Hubungi pelajar dengan segera.','ok');draw()});
    $$('[data-done]',kc).forEach(b=>b.onclick=async()=>{const o=await promptDlg('Tutup Kes','Catatan tindakan ringkas (tanpa butiran sulit)',{textarea:true});if(o===null)return;db.upd('urgent',b.dataset.done,{status:'selesai',outcome:o,handledBy:db.find('urgent',b.dataset.done).handledBy||u.id,closedAt:nowISO()});log('Bantuan segera: selesai',b.dataset.done);draw()})};draw()},
  statistik(){const B=mine();const now=new Date();const months=[...Array(6)].map((_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);return ymd(d).slice(0,7)});
    const fb=db.all('feedback').filter(f=>f.cid===u.id);const avg=fb.length?(fb.reduce((s,f)=>s+f.rating,0)/fb.length).toFixed(1):'-';
    kc.innerHTML=`<div class="kpis"><div class="kpi"><span>Jumlah tempahan</span><b>${B.length}</b></div><div class="kpi"><span>Sesi selesai</span><b>${B.filter(b=>b.status==='selesai').length}</b></div><div class="kpi"><span>Kadar pembatalan</span><b>${B.length?Math.round(B.filter(b=>b.status==='dibatalkan').length/B.length*100):0}%</b></div><div class="kpi"><span>Purata maklum balas</span><b>${avg}</b><small>${fb.length} respons</small></div></div>
    <div class="grid g2"><div class="card"><h3>Mengikut status</h3>${donut(Object.entries(STATUS).map(([k,l])=>({label:l,value:B.filter(b=>b.status===k).length})))}</div><div class="card"><h3>Mengikut perkhidmatan</h3>${barChart(SERVICES.map(s=>({label:s,value:B.filter(b=>b.service===s).length})).filter(x=>x.value),{horizontal:true})}</div>
    <div class="card" style="grid-column:1/-1"><h3>Sesi selesai — 6 bulan terakhir</h3>${barChart(months.map(m=>({label:BULAN[+m.slice(5)-1].slice(0,3),value:B.filter(b=>b.status==='selesai'&&b.date.startsWith(m)).length})))}</div></div>
    ${fb.filter(f=>f.comment).length?`<div class="card mt"><h3>Komen maklum balas (tanpa nama)</h3>${fb.filter(f=>f.comment).slice(-10).reverse().map(f=>`<div class="line" style="margin-bottom:6px"><span>${'★'.repeat(f.rating)} · ${esc(f.comment)}</span></div>`).join('')}</div>`:''}`}
  };
  const bindOpen=()=>$$('[data-open]',kc).forEach(x=>x.onclick=()=>openBooking(db.find('bookings',x.dataset.open),()=>T[tab]()));
  (T[tab]||T.ringkasan)();
}});

async function openBooking(b,after){
  const u=Auth.user();const own=u.role==='kaunselor'&&b.counselorId===u.id;
  const notes=db.all('notes').filter(n=>n.bookingId===b.id&&n.cid===u.id);
  let notesHTML='';
  if(own){if(!Crypt.ok()||!sessionStorage.getItem('araucare_nk'))notesHTML='<div class="note small">Rekod sulit tidak boleh dibuka dalam sesi ini (log masuk semula melalui http://localhost).</div>';
    else{const plain=[];for(const n of notes){try{plain.push({...n,text:await Crypt.dec(n)})}catch(e){plain.push({...n,text:'[Tidak dapat dinyahsulit — kunci berbeza]'})}}
      notesHTML=plain.map(n=>`<div class="line" style="display:block;margin-bottom:6px;background:#f7f9fb"><span class="small muted">${fmtDT(n.created)}</span><div style="white-space:pre-wrap">${esc(n.text)}</div></div>`).join('')||'<p class="small muted">Belum ada rekod sesi.</p>';
      notesHTML+=`<textarea id="nt" rows="3" placeholder="Tambah catatan sesi (disulitkan)…"></textarea><button class="btn btn-n btn-sm mt" id="addNote">${ic('lock')} Simpan Rekod Sulit</button>`}}
  const S=b.status;
  const foot=own?`${S==='menunggu'?`<button class="btn btn-p" data-a="lulus">${ic('check')} Luluskan</button>`:''}
    ${['menunggu','diluluskan'].includes(S)?`<button class="btn btn-o" data-a="semula">${ic('cal')} Jadual Semula</button><button class="btn btn-o" data-a="rujuk">${ic('users')} Rujuk</button>`:''}
    ${S==='diluluskan'?`<button class="btn btn-s" data-a="selesai">${ic('check')} Tanda Selesai</button><button class="btn btn-o" data-a="xhadir">Tidak Hadir</button>`:''}
    ${ACTIVE.includes(S)?`<button class="btn btn-g" data-a="batal" style="color:var(--coral)">Batal</button>`:''}`:'';
  const m=modal('Permohonan '+b.ref,`${bookingSummary(b)}${own?`<h4 class="mt">${ic('lock')} Rekod Sesi Sulit</h4><p class="small muted">Disulitkan AES-GCM. Hanya anda boleh membaca catatan ini.</p>${notesHTML}`:''}<h4 class="mt">Sejarah Status</h4>${timeline(b)}`,{wide:true,foot});
  const done=msg=>{closeModal();toast(msg,'ok');after&&after()};
  m.querySelector('#addNote')?.addEventListener('click',async()=>{const t=m.querySelector('#nt').value.trim();if(!t)return toast('Catatan kosong.','err');
    try{const enc=await Crypt.enc(t);db.add('notes',{bookingId:b.id,cid:u.id,...enc});log('Rekod sesi sulit ditambah',b.ref);toast('Rekod sulit disimpan.','ok');openBooking(b,after)}catch(e){toast('Gagal menyulitkan: '+e.message,'err')}});
  m.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=async()=>{const a=btn.dataset.a;
    if(a==='lulus'){setStatus(b,'diluluskan','Diluluskan oleh kaunselor');notify(b.studentId,`Temu janji ${b.ref} DILULUSKAN: ${fmtDL(b.date)}, ${b.time}.`,'#/avis?tab=saya');done('Temu janji diluluskan.')}
    if(a==='semula'){const m2=modal('Jadual Semula '+b.ref,`<form class="form"><div class="row"><label class="f"><span class="req">Tarikh dicadangkan</span><input type="date" name="d" min="${todayStr()}" max="${addDays(todayStr(),60)}"></label><label class="f"><span class="req">Masa</span><select name="t"></select></label></div><span class="small muted" data-slotinfo></span><label class="f"><span class="req">Sebab</span><input name="r" required></label></form>`,{foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-ok>Hantar Cadangan</button>`});
      slotPicker(m2,u.id,b.id);m2.querySelector('[data-ok]').onclick=()=>{const d=m2.querySelector('[name=d]').value,t=m2.querySelector('[name=t]').value,r=m2.querySelector('[name=r]').value.trim();if(!d||!t||!r)return toast('Lengkapkan tarikh, masa dan sebab.','err');
        b.proposed={date:d,time:t,reason:r};setStatus(b,'dijadual_semula','Dijadualkan semula oleh kaunselor',`Cadangan: ${fmtD(d)} ${t} — ${r}`);notify(b.studentId,`Temu janji ${b.ref} DIJADUALKAN SEMULA. Slot dicadangkan: ${fmtDL(d)}, ${t}. Sila terima atau pilih slot lain.`,'#/avis?tab=saya');done('Cadangan slot baharu dihantar.')}}
    if(a==='rujuk'){const others=counselors().filter(c=>c.id!==u.id);if(!others.length)return toast('Tiada kaunselor lain.','err');
      const m2=modal('Rujuk kepada Kaunselor Lain',`<form class="form"><label class="f"><span class="req">Kaunselor</span><select name="c">${others.map(c=>`<option value="${c.id}">${esc(c.name)} — ${freeSlots(c.id,b.date,b.id).includes(b.time)?'slot sama tersedia':'slot sama TIDAK tersedia'}</option>`).join('')}</select></label><label class="f"><span class="req">Sebab rujukan</span><input name="r"></label></form>`,{foot:`<button class="btn btn-o" data-x>Batal</button><button class="btn btn-p" data-ok>Rujuk</button>`});
      m2.querySelector('[data-ok]').onclick=()=>{const c=m2.querySelector('[name=c]').value,r=m2.querySelector('[name=r]').value.trim();if(!r)return toast('Nyatakan sebab rujukan.','err');
        b.counselorId=c;setStatus(b,'menunggu','Dirujuk kepada '+userName(c),r);notify(c,`Permohonan ${b.ref} dirujuk kepada anda.`,'#/kaunselor?tab=permohonan');notify(b.studentId,`Temu janji ${b.ref} dirujuk kepada kaunselor lain untuk pengesahan.`,'#/avis?tab=saya');done('Permohonan dirujuk.')}}
    if(a==='selesai'){if(!notes.length&&!(await confirmDlg('Belum ada rekod sesi sulit. Tanda selesai juga?')))return;setStatus(b,'selesai','Sesi selesai');notify(b.studentId,`Sesi ${b.ref} telah selesai. Terima kasih — sila beri maklum balas.`,'#/avis?tab=sejarah');done('Sesi ditanda selesai.')}
    if(a==='xhadir'){if(!(await confirmDlg('Rekod pelajar tidak hadir dan batalkan temu janji ini? Pelajar boleh menempah semula.')))return;setStatus(b,'dibatalkan','Tidak hadir');notify(b.studentId,`Anda tidak hadir bagi temu janji ${b.ref}. Sila tempah semula jika masih memerlukan sesi.`,'#/avis');done('Ketidakhadiran direkod.')}
    if(a==='batal'){const r=await promptDlg('Batal Temu Janji','Sebab pembatalan (akan dimaklumkan kepada pelajar)');if(r===null)return;setStatus(b,'dibatalkan','Dibatalkan oleh kaunselor',r);notify(b.studentId,`Temu janji ${b.ref} dibatalkan oleh kaunselor: ${r}`,'#/avis');done('Temu janji dibatalkan.')}
  });
}

/* ================= BANTUAN SEGERA ================= */
function openSOS(){
  const S=db.S,u=Auth.user();
  const m=modal('Bantuan Segera',`<div class="note red mb"><b>Jika anda atau orang lain dalam bahaya sekarang:</b> hubungi <a href="tel:999"><b>999</b></a> atau segera beritahu warden / guru bertugas yang paling hampir.</div>
   <div class="lines mb"><div class="line"><b>${ic('phone')} Talian kaunselor bertugas</b><a href="tel:${esc(S.dutyPhone.replace(/[^\d+]/g,''))}">${esc(S.dutyPhone)}</a></div>
   <div class="line"><b>${ic('map')} Walk-in bilik kaunseling</b><span class="small">${esc(S.location)} · ${esc(S.hours)}</span></div>
   ${S.agencies.map(a=>`<div class="line"><b>${esc(a.name)}</b><a href="tel:${esc(a.phone.replace(/\s/g,''))}">${esc(a.phone)}</a></div>`).join('')}</div>
   <h4>Hantar mesej segera kepada kaunselor</h4><p class="small muted">Tidak perlu log masuk. Semua kaunselor akan dimaklumkan serta-merta.</p>
   <form class="form" id="sosf"><div class="row"><label class="f">Nama (pilihan)<input name="name" value="${esc(u?.name||'')}"></label><label class="f"><span class="req">Di mana / bagaimana kami boleh hubungi anda?</span><input name="contact" placeholder="cth. Dorm A2-05 / kelas / no. telefon" required></label></div>
   <label class="f"><span class="req">Apa yang berlaku? (ringkas)</span><textarea name="message" rows="3" required></textarea></label>
   <label class="f">Tahap keperluan<select name="level"><option value="hari_ini">Saya perlukan bantuan hari ini</option><option value="bahaya">Saya / seseorang dalam bahaya sekarang</option></select></label></form>`,{foot:`<button class="btn btn-o" data-x>Tutup</button><button class="btn btn-d" data-send>${ic('phone')} Hantar Sekarang</button>`});
  m.querySelector('[data-send]').onclick=()=>{const f=m.querySelector('#sosf');if(!f.contact.value.trim()||!f.message.value.trim()){toast('Sila nyatakan cara dihubungi dan apa yang berlaku.','err');return}
    const r=db.add('urgent',{name:f.name.value.trim(),contact:f.contact.value.trim(),message:f.message.value.trim(),level:f.level.value,status:'baru',uid:u?.id||null});
    notifyRole('kaunselor',`⚠ BANTUAN SEGERA${r.level==='bahaya'?' (BAHAYA)':''}: ${r.contact}`,'#/kaunselor?tab=segera');log('Bantuan segera dihantar',r.level);
    m.querySelector('.mb').innerHTML=`<div class="tc"><div class="ic-box" style="margin:auto;background:var(--greensoft);color:var(--green)">${ic('check')}</div><h3 class="mt">Mesej anda telah dihantar</h3><p>Kaunselor bertugas akan menghubungi anda secepat mungkin.</p>${r.level==='bahaya'?`<div class="note red"><b>Anda menyatakan berada dalam bahaya.</b> Jangan tunggu — hubungi <a href="tel:999">999</a> atau dapatkan warden / guru terdekat sekarang.</div>`:''}<p class="small muted mt">Sementara menunggu: duduk di tempat selamat, tarik nafas perlahan, dan berada dekat dengan orang yang anda percayai.</p></div>`;
    m.querySelector('.mf').innerHTML='<button class="btn btn-p" data-x>Tutup</button>';};
}
