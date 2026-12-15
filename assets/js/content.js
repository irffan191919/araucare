/* ==========================================================
   ARAU CARE — kandungan asas & data awal (seed)
   Nota: Maklumat rasmi (nama pegawai, telefon, e-mel, alamat,
   visi/misi, sejarah, statistik) TIDAK direka. Ruang [ ... ]
   perlu dikemas kini oleh UPBK melalui Admin Dashboard.
   ========================================================== */
const SERVICES=['Kaunseling Individu','Kaunseling Kelompok','Bimbingan Akademik','Bimbingan Kerjaya','Bimbingan Pembangunan Diri','Sokongan Emosi','Pengurusan Konflik','Intervensi Psikososial','Konsultasi Ibu Bapa / Guru'];
const PROG_CATS=['Orientasi Pelajar','Pembangunan Sahsiah','Motivasi & Kecemerlangan','Kesejahteraan Emosi & Kesihatan Mental','Pencegahan Buli','Pembangunan Kerjaya','Kepimpinan Pelajar','Pembimbing Rakan Sebaya (PRS)','Intervensi & Psikososial','Keibubapaan','Kolaborasi Agensi Luar'];
const PROG_STATUS={akan_datang:'Akan Datang',berjalan:'Sedang Berjalan',selesai:'Selesai',ditangguh:'Ditangguhkan'};
const ART_CATS=['Kesihatan Mental','Pengurusan Emosi','Pengurusan Stres','Kesedaran & Pencegahan Buli','Pengurusan Konflik','Kemahiran Interpersonal','Hubungan Kekeluargaan','Kemahiran Membuat Keputusan','Keselamatan Digital','Penggunaan Media Sosial','Psikologi Remaja','Akademik'];
const ART_TYPES={artikel:'Artikel',infografik:'Infografik',video:'Video',poster:'Poster',ebuku:'E-buku'};
const DOC_CATS=['Kertas Kerja & Perancangan','Reka Bentuk & Seni Bina','Manual & Panduan','Dokumentasi Teknikal','Penyelenggaraan','Laporan & Penilaian','Kesinambungan'];

const EMOTIONS=[
  {k:'gembira',l:'Gembira',e:'😊',v:2},{k:'tenang',l:'Tenang',e:'😌',v:1},{k:'teruja',l:'Teruja',e:'🤩',v:2},{k:'penat',l:'Penat',e:'😩',v:-1},
  {k:'risau',l:'Risau',e:'😟',v:-1},{k:'sedih',l:'Sedih',e:'😢',v:-2},{k:'marah',l:'Marah',e:'😠',v:-2},{k:'keliru',l:'Keliru',e:'😕',v:-1}
];
const EMO_TIPS={
  gembira:['Kongsikan rasa gembira anda dengan rakan atau keluarga.','Catat 3 perkara yang anda syukuri hari ini dalam jurnal.','Gunakan tenaga positif ini untuk mula tugasan yang tertangguh.'],
  tenang:['Kekalkan rutin yang membuatkan anda tenang hari ini.','Cuba aktiviti refleksi kendiri ringkas.','Bantu seorang rakan — ketenangan anda boleh menyokong orang lain.'],
  teruja:['Salurkan keterujaan kepada matlamat yang jelas — tulis langkah pertama.','Pastikan anda masih rehat dan tidur yang cukup.','Kongsi idea anda dengan guru atau mentor.'],
  penat:['Rehat seketika 10–15 minit dan minum air.','Semak waktu tidur anda — sasarkan tidur yang cukup dan konsisten.','Pecahkan tugasan besar kepada langkah kecil.'],
  risau:['Cuba latihan pernafasan kotak (4-4-4-4) di bawah.','Tulis apa yang merisaukan anda, kemudian bezakan: apa yang boleh dikawal dan yang tidak.','Gunakan teknik grounding 5-4-3-2-1.'],
  sedih:['Benarkan diri anda berasa sedih — ia emosi yang normal.','Berbual dengan seseorang yang anda percayai.','Lakukan satu aktiviti kecil yang biasanya menenangkan anda.'],
  marah:['Berhenti seketika sebelum bertindak. Tarik nafas dalam 5 kali.','Jauhkan diri sementara daripada situasi yang mencetuskan kemarahan.','Luahkan melalui tulisan atau aktiviti fizikal yang selamat.'],
  keliru:['Senaraikan pilihan yang ada dan kebaikan/keburukan setiap satu.','Bincang dengan kaunselor atau guru untuk mendapat perspektif lain.','Fokus pada satu langkah kecil yang jelas dahulu.']
};
const QUOTES=[
  'Langkah kecil yang konsisten lebih bermakna daripada lompatan besar yang sekali-sekala.',
  'Meminta bantuan bukan tanda lemah — ia tanda anda mengambil berat tentang diri sendiri.',
  'Anda tidak perlu sempurna untuk bermula, tetapi anda perlu bermula untuk menjadi lebih baik.',
  'Perasaan datang dan pergi seperti awan. Anda adalah langit yang luas.',
  'Kegagalan hari ini ialah data untuk kejayaan esok.',
  'Rehat juga sebahagian daripada usaha.',
  'Bandingkan diri anda dengan diri anda semalam, bukan dengan orang lain.',
  'Setiap hari ialah peluang baharu untuk menulis halaman yang lebih baik.',
  'Disiplin ialah jambatan antara matlamat dan pencapaian.',
  'Bersikap baik kepada diri sendiri — anda sedang belajar dan berkembang.',
  'Keberanian bukan bermakna tidak takut, tetapi terus melangkah walaupun takut.',
  'Rakan yang mendengar dengan ikhlas adalah hadiah yang sangat berharga.',
  'Fokus pada apa yang boleh anda kawal hari ini.',
  'Kejayaan dibina dari tabiat kecil yang diulang setiap hari.',
  'Anda lebih kuat daripada yang anda sangka.'
];
const SELFCARE=['Minum air secukupnya','Tidur cukup malam tadi','Bergerak / bersenam sekurang-kurangnya 20 minit','Makan makanan seimbang','Hadkan masa skrin bukan akademik','Berbual dengan rakan atau keluarga','Luangkan masa untuk ibadah / refleksi','Lakukan satu perkara yang saya suka'];

/* ---------- RIASEC ---------- */
const RIASEC_TYPES={
  R:{n:'Realistik (Pelaksana)',d:'Suka kerja praktikal, menggunakan alat, mesin, binaan dan aktiviti luar.',c:'#3866B0'},
  I:{n:'Investigatif (Pemikir)',d:'Suka menyiasat, menganalisis, menyelesaikan masalah saintifik dan matematik.',c:'#168C8C'},
  A:{n:'Artistik (Pencipta)',d:'Kreatif, ekspresif, suka seni, reka bentuk, penulisan dan muzik.',c:'#7a5ea8'},
  S:{n:'Sosial (Penolong)',d:'Suka membantu, mengajar, membimbing dan bekerja dengan orang.',c:'#C8463F'},
  E:{n:'Enterprising (Pemimpin)',d:'Suka memimpin, memujuk, berniaga dan mengambil risiko.',c:'#C98A1E'},
  C:{n:'Konvensional (Pengurus)',d:'Suka ketersusunan, data, prosedur, ketelitian dan pentadbiran.',c:'#5F7F58'}
};
const RIASEC_Q=[
  ['R','Membaiki atau memasang peralatan elektrik / mekanikal'],['R','Bekerja di luar bangunan atau di lapangan'],['R','Menggunakan alat tangan atau mesin untuk membina sesuatu'],['R','Menjalankan eksperimen yang melibatkan kerja tangan'],['R','Menjaga tumbuhan, haiwan atau alam sekitar'],
  ['I','Menyelesaikan masalah matematik yang mencabar'],['I','Membaca atau menonton tentang penemuan sains'],['I','Menganalisis data untuk mencari corak'],['I','Menyiasat bagaimana sesuatu berfungsi'],['I','Melakukan penyelidikan untuk projek sekolah'],
  ['A','Melukis, mereka bentuk atau mengambil gambar'],['A','Menulis cerita, puisi atau skrip'],['A','Bermain alat muzik atau menyanyi'],['A','Mencipta video atau kandungan kreatif'],['A','Menghias atau mereka susun atur ruang'],
  ['S','Membantu rakan memahami pelajaran'],['S','Mendengar masalah orang lain'],['S','Menyertai aktiviti sukarelawan'],['S','Mengajar atau melatih orang lain'],['S','Bekerja dalam kumpulan untuk membantu komuniti'],
  ['E','Memimpin kumpulan atau persatuan'],['E','Meyakinkan orang lain tentang idea saya'],['E','Merancang perniagaan kecil atau jualan'],['E','Berucap di hadapan khalayak'],['E','Mengambil keputusan penting untuk kumpulan'],
  ['C','Menyusun fail, rekod atau jadual'],['C','Menyemak ketepatan data atau dokumen'],['C','Mengurus kewangan atau bajet kelab'],['C','Mengikut prosedur dan peraturan yang jelas'],['C','Menggunakan hamparan (spreadsheet) untuk merekod maklumat']
];
const CAREERS=[
  {n:'Jurutera Mekanikal',f:'Kejuruteraan',r:'RI',t:['STEM'],p:'Asasi/Matrikulasi Sains → Ijazah Kejuruteraan Mekanikal'},
  {n:'Jurutera Elektrik & Elektronik',f:'Kejuruteraan',r:'RI',t:['STEM'],p:'Asasi/Matrikulasi Sains → Ijazah Kejuruteraan Elektrik'},
  {n:'Jurutera Awam',f:'Kejuruteraan',r:'RIC',t:['STEM'],p:'Asasi/Matrikulasi → Ijazah Kejuruteraan Awam'},
  {n:'Juruteknik Penerbangan',f:'Teknikal & Vokasional',r:'R',t:['STEM','TVET'],p:'Diploma / sijil TVET penyenggaraan pesawat'},
  {n:'Pegawai Perubatan (Doktor)',f:'Perubatan & Kesihatan',r:'IS',t:['STEM'],p:'Asasi/Matrikulasi Sains Hayat → Ijazah Perubatan'},
  {n:'Ahli Farmasi',f:'Perubatan & Kesihatan',r:'IC',t:['STEM'],p:'Asasi Sains → Ijazah Farmasi'},
  {n:'Jururawat',f:'Perubatan & Kesihatan',r:'SI',t:['STEM'],p:'Diploma / Ijazah Kejururawatan'},
  {n:'Ahli Fisioterapi',f:'Perubatan & Kesihatan',r:'SR',t:['STEM'],p:'Diploma / Ijazah Fisioterapi'},
  {n:'Ahli Psikologi',f:'Sains Sosial',r:'IS',t:[],p:'Asasi Sains Sosial → Ijazah Psikologi → Pascasiswazah'},
  {n:'Kaunselor',f:'Sains Sosial',r:'SE',t:[],p:'Ijazah Kaunseling (berdaftar dengan Lembaga Kaunselor)'},
  {n:'Guru / Pensyarah',f:'Pendidikan',r:'SA',t:[],p:'Ijazah Pendidikan / Ijazah + Diploma Pendidikan'},
  {n:'Saintis Data',f:'Teknologi Maklumat',r:'IC',t:['STEM','Digital'],p:'Ijazah Sains Data / Statistik / Sains Komputer'},
  {n:'Jurutera Perisian',f:'Teknologi Maklumat',r:'IR',t:['STEM','Digital'],p:'Ijazah Sains Komputer / Kejuruteraan Perisian'},
  {n:'Pakar Keselamatan Siber',f:'Teknologi Maklumat',r:'IC',t:['STEM','Digital'],p:'Ijazah Keselamatan Siber / Rangkaian + pensijilan profesional'},
  {n:'Jurutera Kecerdasan Buatan (AI)',f:'Teknologi Maklumat',r:'I',t:['STEM','Digital'],p:'Ijazah Sains Komputer / AI / Matematik'},
  {n:'Pereka UI/UX',f:'Reka Bentuk & Kreatif',r:'AI',t:['Digital'],p:'Diploma / Ijazah Reka Bentuk Interaktif / Multimedia'},
  {n:'Animator & Pereka Grafik',f:'Reka Bentuk & Kreatif',r:'A',t:['Digital'],p:'Diploma / Ijazah Animasi / Seni Reka Grafik'},
  {n:'Arkitek',f:'Alam Bina',r:'AR',t:['STEM'],p:'Ijazah Senibina → pendaftaran profesional'},
  {n:'Juruukur Bahan',f:'Alam Bina',r:'CR',t:['STEM'],p:'Ijazah Ukur Bahan'},
  {n:'Akauntan',f:'Perniagaan & Kewangan',r:'CE',t:[],p:'Asasi Perakaunan → Ijazah Perakaunan → badan profesional'},
  {n:'Penganalisis Kewangan',f:'Perniagaan & Kewangan',r:'CI',t:[],p:'Ijazah Kewangan / Ekonomi'},
  {n:'Usahawan',f:'Perniagaan & Kewangan',r:'E',t:['Digital'],p:'Pelbagai laluan; Ijazah Keusahawanan / Perniagaan membantu'},
  {n:'Pegawai Pemasaran Digital',f:'Perniagaan & Kewangan',r:'EA',t:['Digital'],p:'Diploma / Ijazah Pemasaran / Komunikasi'},
  {n:'Peguam',f:'Undang-undang',r:'EI',t:[],p:'Asasi Undang-undang → Ijazah Undang-undang → latihan dalam kamar'},
  {n:'Pegawai Tadbir & Diplomatik',f:'Perkhidmatan Awam',r:'EC',t:[],p:'Ijazah pelbagai bidang → peperiksaan perkhidmatan awam'},
  {n:'Wartawan / Penyampai Media',f:'Komunikasi & Media',r:'AE',t:['Digital'],p:'Ijazah Komunikasi / Kewartawanan'},
  {n:'Saintis Bioteknologi',f:'Sains',r:'IR',t:['STEM'],p:'Ijazah Bioteknologi / Biosains'},
  {n:'Ahli Kimia Industri',f:'Sains',r:'IC',t:['STEM'],p:'Ijazah Kimia / Kejuruteraan Kimia'},
  {n:'Pakar Tenaga Boleh Diperbaharui',f:'Kejuruteraan',r:'RI',t:['STEM'],p:'Ijazah Kejuruteraan Tenaga / Elektrik'},
  {n:'Juruteknik Robotik & Automasi',f:'Teknikal & Vokasional',r:'RI',t:['STEM','TVET','Digital'],p:'Diploma TVET Mekatronik / Ijazah Kejuruteraan Mekatronik'},
  {n:'Pegawai Kerja Sosial',f:'Sains Sosial',r:'S',t:[],p:'Ijazah Kerja Sosial'},
  {n:'Juruterbang',f:'Penerbangan',r:'RE',t:['STEM'],p:'Akademi penerbangan bertauliah (lesen juruterbang)'},
  {n:'Chef / Pengusaha Kulinari',f:'Hospitaliti',r:'AR',t:['TVET'],p:'Diploma / Sijil Seni Kulinari'},
  {n:'Pengurus Projek',f:'Perniagaan & Kewangan',r:'EC',t:[],p:'Ijazah berkaitan + pensijilan pengurusan projek'}
];
const QUIZZES={
  diri:{title:'Kuiz Penilaian Kendiri (Sahsiah & Potensi Diri)',scale:['Sangat tidak setuju','Tidak setuju','Neutral','Setuju','Sangat setuju'],
    items:[['Keyakinan Diri','Saya yakin untuk menyuarakan pendapat dalam kelas.'],['Keyakinan Diri','Saya percaya saya mampu mencapai matlamat saya.'],
      ['Pengurusan Masa','Saya merancang jadual harian / mingguan.'],['Pengurusan Masa','Saya jarang menangguhkan kerja sehingga saat akhir.'],
      ['Disiplin Kendiri','Saya mematuhi peraturan maktab walaupun tiada pengawasan.'],['Disiplin Kendiri','Saya boleh mengawal penggunaan telefon semasa belajar.'],
      ['Komunikasi','Saya mendengar dengan teliti sebelum memberi respons.'],['Komunikasi','Saya boleh menyampaikan idea dengan jelas.'],
      ['Kemahiran Sosial','Saya mudah bekerjasama dengan rakan yang berbeza latar belakang.'],['Kemahiran Sosial','Saya boleh menyelesaikan salah faham dengan baik.'],
      ['Membuat Keputusan','Saya menimbang kebaikan dan keburukan sebelum membuat keputusan.'],['Membuat Keputusan','Saya bertanggungjawab atas keputusan saya.']]},
  belajar:{title:'Kuiz Kemahiran Belajar',scale:['Tidak pernah','Jarang','Kadang-kadang','Kerap','Sentiasa'],
    items:[['Perancangan','Saya mempunyai jadual belajar kendiri yang saya ikuti.'],['Perancangan','Saya menetapkan matlamat untuk setiap sesi belajar.'],
      ['Teknik Belajar','Saya membuat nota ringkas atau peta minda.'],['Teknik Belajar','Saya menguji diri sendiri (latih tubi / soalan lepas).'],
      ['Fokus','Saya menjauhkan gangguan digital ketika belajar.'],['Fokus','Saya boleh fokus sekurang-kurangnya 25 minit tanpa gangguan.'],
      ['Persediaan Peperiksaan','Saya mula mengulang kaji awal sebelum peperiksaan.'],['Persediaan Peperiksaan','Saya menganalisis kesilapan dalam ujian lepas.'],
      ['Pengurusan Tekanan','Saya tahu cara menenangkan diri apabila tertekan.'],['Pengurusan Tekanan','Saya tidur cukup walaupun musim peperiksaan.']]},
  sedia:{title:'Kuiz Kesediaan Kerjaya',scale:['Sangat tidak setuju','Tidak setuju','Neutral','Setuju','Sangat setuju'],
    items:[['Kenal Diri','Saya tahu minat dan kekuatan diri saya.'],['Kenal Diri','Saya tahu nilai yang penting dalam kerjaya saya.'],
      ['Maklumat Kerjaya','Saya tahu sekurang-kurangnya 3 kerjaya yang sesuai dengan saya.'],['Maklumat Kerjaya','Saya tahu kelayakan masuk bagi program pengajian pilihan saya.'],
      ['Perancangan','Saya mempunyai pelan selepas SPM.'],['Perancangan','Saya tahu tentang biasiswa / tajaan yang boleh dipohon.'],
      ['Kebolehpasaran','Saya aktif dalam aktiviti kokurikulum / kepimpinan.'],['Kebolehpasaran','Saya pernah menyediakan resume atau profil diri.']]}
};

/* ---------- kandungan halaman (boleh disunting melalui Admin) ---------- */
const S_=(title,body)=>({id:uid(),title,body});
const PAGES=()=>({
profil:[
 S_('Pengenalan & Latar Belakang','Unit Perkhidmatan Bimbingan dan Kaunseling (UPBK) MRSM Arau ialah unit yang menyediakan perkhidmatan bimbingan, kaunseling, psikoedukasi dan sokongan kesejahteraan kepada pelajar, serta khidmat konsultasi kepada guru dan ibu bapa.\n\n[Latar belakang rasmi UPBK MRSM Arau akan dikemas kini oleh pihak UPBK.]'),
 S_('Sejarah Penubuhan Unit','[Maklumat rasmi sejarah penubuhan UPBK MRSM Arau akan dikemas kini oleh pihak UPBK.]'),
 S_('Visi & Misi','**Visi:** [Visi rasmi UPBK — akan dikemas kini]\n\n**Misi:** [Misi rasmi UPBK — akan dikemas kini]'),
 S_('Matlamat & Objektif','*Draf cadangan — untuk disemak dan disahkan oleh UPBK:*\n- Membantu pelajar mengenali diri, potensi dan hala tuju.\n- Menyokong kesejahteraan emosi dan kesihatan mental pelajar.\n- Membimbing pembangunan sahsiah, kepimpinan dan kemahiran insaniah.\n- Menyediakan bimbingan akademik dan kerjaya yang berstruktur.\n- Menyediakan intervensi awal dan sokongan krisis yang cepat dan selamat.\n- Membina kerjasama dengan guru, ibu bapa dan agensi luar.'),
 S_('Piagam Pelanggan','*Draf cadangan — untuk disahkan oleh UPBK:*\nKami berjanji untuk:\n- Melayan setiap pelanggan dengan hormat, mesra dan tanpa prejudis.\n- Menjaga kerahsiaan maklumat pelanggan mengikut etika kaunseling.\n- Memberi maklum balas terhadap permohonan AVIS dalam tempoh yang ditetapkan oleh unit.\n- Memberi keutamaan segera kepada kes kecemasan dan krisis.\n- Menyediakan maklumat dan bahan psikoedukasi yang tepat dan terkini.'),
 S_('Peranan & Tanggungjawab Kaunselor','- Menjalankan sesi kaunseling individu dan kelompok.\n- Melaksanakan program bimbingan, psikoedukasi dan pencegahan.\n- Mengendalikan intervensi krisis dan membuat rujukan kepada pihak profesional apabila perlu.\n- Membimbing dan menyelia Pembimbing Rakan Sebaya (PRS).\n- Menyediakan konsultasi kepada guru dan ibu bapa.\n- Menyimpan rekod kaunseling secara sulit dan beretika.\n- Menyediakan laporan pelaksanaan program dan perkhidmatan.'),
 S_('Fungsi & Skop Perkhidmatan','- **Perkembangan:** membangunkan potensi, sahsiah dan kemahiran pelajar.\n- **Pencegahan:** program kesedaran (buli, kesihatan mental, keselamatan digital).\n- **Pemulihan / Intervensi:** sokongan kepada pelajar yang menghadapi masalah.\n- **Krisis:** respons segera terhadap situasi kecemasan emosi atau keselamatan.\n- **Kerjaya:** penerokaan kerjaya dan perancangan pendidikan selepas SPM.\n\nSasaran: pelajar, guru, ibu bapa dan warga MRSM Arau.'),
 S_('Etika & Prinsip Kerahsiaan','Perkhidmatan kaunseling dijalankan berpandukan Kod Etika Kaunselor di bawah Lembaga Kaunselor Malaysia (Akta Kaunselor 1998).\n- Maklumat yang dikongsi dalam sesi adalah **sulit**.\n- Rekod sesi disimpan secara selamat dan hanya boleh diakses oleh kaunselor bertanggungjawab.\n- **Had kerahsiaan:** kerahsiaan boleh dibuka sekiranya terdapat risiko bahaya kepada diri pelajar atau orang lain, penderaan, atau keperluan undang-undang — dan pelajar akan dimaklumkan sebaik mungkin.\n- Penyertaan dalam sesi adalah secara sukarela kecuali rujukan khas.\n- Gambar dan maklumat pelajar hanya diterbitkan dengan kebenaran.')
],
perkhidmatan:[
 S_('Pengenalan Perkhidmatan','UPBK menyediakan pelbagai perkhidmatan bimbingan dan kaunseling bagi menyokong kesejahteraan, pembangunan diri, akademik dan kerjaya pelajar. Semua perkhidmatan adalah **percuma, sulit dan mesra pelajar**. Klik pada setiap perkhidmatan untuk maklumat lanjut.'),
 S_('Kaunseling Individu','**Penerangan:** Sesi bersemuka antara pelajar dan kaunselor bagi membincangkan isu peribadi, emosi, sosial, akademik atau keluarga.\n**Objektif:** Membantu pelajar memahami diri, meneroka pilihan dan membuat keputusan.\n**Sasaran:** Semua pelajar.\n**Cara mendapatkan:** Tempah melalui AVIS, walk-in pada waktu operasi, atau rujukan guru.'),
 S_('Kaunseling Kelompok','**Penerangan:** Sesi bersama sekumpulan kecil pelajar yang mempunyai isu atau matlamat yang serupa.\n**Objektif:** Membina sokongan rakan, kemahiran sosial dan perkongsian strategi.\n**Sasaran:** Pelajar dengan keperluan sama (cth. penyesuaian diri, pengurusan stres).\n**Cara mendapatkan:** Tempah melalui AVIS (pilih Kaunseling Kelompok) atau melalui program UPBK.'),
 S_('Bimbingan Akademik','**Penerangan:** Bimbingan teknik belajar, pengurusan masa dan strategi peperiksaan.\n**Objektif:** Meningkatkan motivasi dan prestasi akademik.\n**Sasaran:** Semua pelajar, terutama yang menghadapi cabaran akademik.\n**Cara mendapatkan:** AVIS, program bengkel, dan bahan di halaman Akademik.'),
 S_('Bimbingan Kerjaya','**Penerangan:** Penerokaan minat, personaliti, bidang kerjaya dan laluan pendidikan selepas SPM.\n**Objektif:** Membantu pelajar membuat perancangan kerjaya yang realistik.\n**Sasaran:** Semua pelajar, khususnya Tingkatan 3 hingga 5.\n**Cara mendapatkan:** Inventori RIASEC dalam portal, sesi AVIS dan program kerjaya.'),
 S_('Bimbingan Pembangunan Diri','**Penerangan:** Bimbingan pembinaan jati diri, keyakinan, kepimpinan dan kemahiran insaniah.\n**Objektif:** Membangunkan sahsiah dan potensi pelajar secara menyeluruh.\n**Sasaran:** Semua pelajar.\n**Cara mendapatkan:** Modul kendiri dalam portal, program sahsiah dan sesi AVIS.'),
 S_('Konsultasi Ibu Bapa & Guru','**Penerangan:** Perbincangan bersama ibu bapa atau guru berkaitan perkembangan dan keperluan pelajar.\n**Objektif:** Membina kerjasama bagi menyokong pelajar secara bersepadu.\n**Sasaran:** Ibu bapa, penjaga dan guru.\n**Cara mendapatkan:** Borang di halaman Hubungi Kami (kategori Konsultasi) atau melalui saluran rasmi UPBK.'),
 S_('Intervensi Psikososial','**Penerangan:** Sokongan berstruktur bagi pelajar yang terkesan oleh peristiwa sukar (kehilangan, trauma, bencana, konflik keluarga).\n**Objektif:** Memulihkan kefungsian dan kesejahteraan pelajar.\n**Sasaran:** Pelajar yang memerlukan sokongan khusus.\n**Cara mendapatkan:** Rujukan kaunselor / guru, atau tempahan AVIS.'),
 S_('Sokongan Emosi','**Penerangan:** Ruang selamat untuk meluahkan perasaan dan belajar mengurus emosi.\n**Objektif:** Membantu pelajar mengenali dan mengawal emosi secara sihat.\n**Sasaran:** Semua pelajar.\n**Cara mendapatkan:** AVIS, EMORA (Emotional Wellness Space) atau Pembimbing Rakan Sebaya.'),
 S_('Pengurusan Konflik','**Penerangan:** Bantuan menyelesaikan konflik antara rakan, dorm atau kumpulan secara aman.\n**Objektif:** Membina kemahiran komunikasi, empati dan penyelesaian masalah.\n**Sasaran:** Pelajar yang terlibat dalam konflik.\n**Cara mendapatkan:** Tempahan AVIS atau rujukan warden / guru.'),
 S_('Bantuan Situasi Krisis','**Penerangan:** Respons segera bagi situasi kecemasan emosi atau keselamatan.\n**Objektif:** Memastikan keselamatan pelajar dan memberi sokongan segera.\n**Sasaran:** Mana-mana pelajar dalam situasi mendesak.\n**Cara mendapatkan:** Tekan butang **Bantuan Segera** (merah) di setiap halaman — tidak perlu menunggu tempahan biasa.')
],
faq:[
 S_('Adakah perkhidmatan kaunseling percuma?','Ya. Semua perkhidmatan UPBK adalah percuma untuk pelajar MRSM Arau.'),
 S_('Adakah perkara yang saya kongsi akan dirahsiakan?','Ya. Kaunselor terikat dengan etika kerahsiaan. Kerahsiaan hanya boleh dibuka jika ada risiko bahaya kepada diri anda atau orang lain, atau keperluan undang-undang.'),
 S_('Bagaimana cara menempah sesi?','Log masuk ke AVIS, isi borang tempahan, pilih jenis perkhidmatan, kaunselor (pilihan), tarikh dan masa. Anda akan menerima notifikasi apabila tempahan disahkan.'),
 S_('Bolehkah saya memilih kaunselor?','Boleh. Pilih kaunselor dalam borang AVIS, atau pilih "Mana-mana kaunselor" untuk diagihkan secara automatik.'),
 S_('Bagaimana jika saya perlu bantuan segera?','Tekan butang Bantuan Segera (merah) di bahagian bawah skrin. Jika nyawa dalam bahaya, hubungi 999 atau maklumkan warden/guru bertugas dengan segera.'),
 S_('Bolehkah saya menukar atau membatalkan temu janji?','Boleh, melalui menu Tempahan Saya dalam AVIS, dalam tempoh yang ditetapkan oleh UPBK sebelum sesi.'),
 S_('Adakah ibu bapa akan dimaklumkan?','Secara umumnya tidak, kecuali melibatkan isu keselamatan atau atas persetujuan anda.'),
 S_('Siapa yang boleh melihat rekod sesi saya?','Hanya kaunselor yang bertanggungjawab. Rekod sesi disulitkan dan tidak boleh dilihat oleh pentadbir laman web.')
],
emora:[
 S_('Pengenalan EMORA','EMORA ialah ruang kesejahteraan emosi pelajar MRSM Arau. Di sini anda boleh membuat **check-in emosi**, menjejak mood, mencuba teknik bertenang, menulis jurnal dan mendapatkan panduan bantuan profesional.\n\n*EMORA bukan alat diagnosis. Jika anda berasa tertekan berpanjangan, sila berjumpa kaunselor.*'),
 S_('Kesedaran Kesihatan Mental','Kesihatan mental ialah keadaan kesejahteraan di mana seseorang menyedari potensinya, boleh menghadapi tekanan biasa kehidupan, belajar dengan produktif dan menyumbang kepada komuniti.\n- Kesihatan mental sama penting dengan kesihatan fizikal.\n- Setiap orang mengalami naik turun emosi — ia normal.\n- Tanda perlu bantuan: sedih atau risau berpanjangan, hilang minat, masalah tidur/makan, menarik diri, atau fikiran mencederakan diri.\n- Mendapatkan bantuan awal membantu pemulihan lebih cepat.'),
 S_('Teknik Mengenali Emosi','1. **Berhenti seketika** dan tanya: "Apa yang saya rasa sekarang?"\n2. **Namakan emosi** dengan tepat (cth. kecewa, bukan sekadar "tak okay").\n3. **Kesan tanda fizikal** — degupan jantung, bahu tegang, perut tidak selesa.\n4. **Kenal pasti pencetus** — apa yang berlaku sebelum emosi muncul?\n5. **Terima tanpa menghukum** — emosi ialah maklumat, bukan kelemahan.'),
 S_('Teknik Regulasi Emosi','- **Pernafasan perlahan** untuk menenangkan sistem badan.\n- **Grounding 5-4-3-2-1** untuk kembali ke saat ini.\n- **Ubah fikiran (reframing):** "Apakah cara lain melihat situasi ini?"\n- **Bergerak:** berjalan, regangan atau senaman ringan.\n- **Luahkan secara selamat:** tulis jurnal, berbual dengan rakan dipercayai.\n- **Tangguh tindak balas** apabila marah — beri masa 10 minit sebelum membalas.'),
 S_('Pengurusan Stres','Stres ialah respons badan terhadap tuntutan. Sedikit stres membantu kita bersedia, tetapi stres berlebihan menjejaskan kesihatan.\n- Kenal pasti punca stres (akademik, rakan, keluarga, asrama).\n- Pecahkan tugasan besar kepada langkah kecil.\n- Utamakan tidur, makan dan rehat.\n- Gunakan jadual — elakkan menangguh kerja.\n- Bercakap dengan seseorang apabila beban terasa berat.'),
 S_('Pengurusan Kebimbangan','Kebimbangan (anxiety) ialah rasa risau tentang perkara yang mungkin berlaku.\n- Bezakan **apa yang boleh dikawal** dengan **yang tidak**.\n- Tetapkan "masa risau" ringkas 10 minit sehari, kemudian alihkan fokus.\n- Cabar fikiran negatif: "Apakah bukti yang menyokong dan menolak?"\n- Latih pernafasan kotak 4-4-4-4.\n- Jika kebimbangan mengganggu tidur, makan atau pelajaran, dapatkan bantuan kaunselor.'),
 S_('Aktiviti Refleksi Kendiri','Soalan refleksi untuk jurnal anda:\n- Apakah tiga perkara yang saya syukuri hari ini?\n- Apakah cabaran hari ini dan apa yang saya pelajari?\n- Bilakah saya berasa paling tenang minggu ini?\n- Apakah satu perkara baik yang saya lakukan untuk orang lain?\n- Apakah satu langkah kecil yang boleh saya ambil esok?'),
 S_('Panduan Mendapatkan Bantuan Profesional','1. **Kecemasan / bahaya nyawa:** hubungi 999 atau maklumkan warden/guru bertugas serta-merta.\n2. **Perlu bantuan hari ini:** tekan butang **Bantuan Segera**.\n3. **Perlu berbincang:** tempah sesi melalui **AVIS**.\n4. **Ingin berbual dengan rakan terlatih:** hubungi **Pembimbing Rakan Sebaya (PRS)**.\n5. **Talian sokongan luar:** lihat senarai di halaman Info & Psikoedukasi.')
],
diri:[
 S_('Pembinaan Jati Diri','Jati diri ialah pegangan nilai, identiti dan prinsip yang menjadikan anda teguh.\n- Kenali nilai teras diri (agama, keluarga, integriti).\n- Tetapkan pendirian dan berani berkata "tidak" kepada perkara negatif.\n- Banggalah dengan identiti dan latar belakang anda.'),
 S_('Pembangunan Karakter','Karakter dibina melalui tabiat harian: jujur, amanah, bertanggungjawab, hormat dan berdisiplin.\n- Pilih satu nilai untuk diamalkan setiap minggu.\n- Renung tindakan harian anda pada waktu malam.'),
 S_('Kemahiran Kepimpinan','- Pimpin melalui teladan.\n- Dengar pandangan ahli sebelum membuat keputusan.\n- Agihkan tugas mengikut kekuatan ahli.\n- Berani mengambil tanggungjawab atas kesilapan.\n- Sertai kelab, persatuan dan program kepimpinan pelajar.'),
 S_('Kemahiran Komunikasi','- Gunakan bahasa yang jelas dan sopan.\n- Kekalkan kontak mata dan bahasa badan terbuka.\n- Gunakan pernyataan "Saya" ("Saya rasa…") berbanding menuding.\n- Semak kefahaman: "Maksud awak…, betul?"'),
 S_('Pengurusan Masa','- Gunakan matriks keutamaan: Penting & Segera → buat dahulu.\n- Rancang jadual mingguan termasuk masa rehat.\n- Elakkan menangguh: mula dengan 5 minit pertama.\n- Gunakan teknik Pomodoro (25 minit fokus, 5 minit rehat).'),
 S_('Kemahiran Membuat Keputusan','1. Kenal pasti keputusan yang perlu dibuat.\n2. Kumpul maklumat.\n3. Senaraikan pilihan.\n4. Timbang kebaikan, keburukan dan nilai diri.\n5. Pilih dan bertindak.\n6. Nilai hasilnya dan belajar daripadanya.'),
 S_('Kemahiran Menyelesaikan Masalah','Gunakan pendekatan **IDEAL**: Identify (kenal pasti masalah), Define (takrif punca), Explore (teroka penyelesaian), Act (bertindak), Look back (nilai semula).'),
 S_('Pembinaan Keyakinan Diri','- Raikan kejayaan kecil.\n- Gantikan kritikan diri dengan bahasa yang membina.\n- Keluar sedikit demi sedikit dari zon selesa.\n- Persiapkan diri dengan baik — persediaan membina keyakinan.'),
 S_('Pengurusan Disiplin Kendiri','- Tetapkan rutin tetap (tidur, belajar, ibadah).\n- Kurangkan godaan (letak telefon jauh ketika belajar).\n- Gunakan senarai semak harian.\n- Beri ganjaran kecil apabila mencapai sasaran.'),
 S_('Kemahiran Sosial','- Mulakan perbualan dengan soalan terbuka.\n- Hormati perbezaan pendapat dan latar belakang.\n- Tunjukkan empati.\n- Selesaikan konflik secara matang dan tenang.'),
 S_('Nilai Murni & Etika','Amalkan nilai murni: hormat-menghormati, kasih sayang, keadilan, kejujuran, bertanggungjawab, toleransi dan integriti — di bilik darjah, asrama dan alam maya.'),
 S_('Motivasi & Inspirasi','- Kenal pasti "mengapa" anda — tujuan memberi tenaga.\n- Tetapkan matlamat SMART.\n- Kelilingi diri dengan rakan yang positif.\n- Ingat: motivasi datang selepas tindakan, bukan sebelumnya.'),
 S_('Aktiviti Pembangunan Potensi Diri','- Sertai pertandingan, kelab dan projek komuniti.\n- Cuba satu kemahiran baharu setiap semester.\n- Jadi sukarelawan atau ahli PRS.\n- Simpan portfolio pencapaian anda.')
],
kerjaya:[
 S_('Pengenalan Perancangan Kerjaya','Perancangan kerjaya ialah proses mengenal diri, meneroka pilihan, membuat keputusan dan mengambil tindakan.\n1. **Kenal diri** — minat, kekuatan, nilai dan personaliti.\n2. **Teroka** — bidang, kerjaya dan laluan pengajian.\n3. **Rancang** — tetapkan matlamat jangka pendek dan panjang.\n4. **Bertindak** — pilih subjek, aktiviti dan program yang menyokong matlamat.'),
 S_('Penerokaan Personaliti & Potensi Diri','Gunakan **Inventori Minat Kerjaya RIASEC** di halaman ini untuk mengenal pasti jenis personaliti kerjaya anda. Bincang keputusan dengan kaunselor untuk tafsiran yang lebih mendalam.'),
 S_('Laluan Pendidikan Selepas SPM','- **Asasi / Matrikulasi** — persediaan 1 tahun ke ijazah sarjana muda.\n- **STPM / A-Level** — prauniversiti.\n- **Diploma** — politeknik, universiti, kolej.\n- **TVET** — pendidikan teknikal dan vokasional.\n- **Program persediaan luar negara** — melalui tajaan tertentu.\nPilih berdasarkan minat, keputusan SPM dan matlamat kerjaya.'),
 S_('Universiti Tempatan & Luar Negara','- **Universiti Awam (UA)** dan **IPTS** di Malaysia.\n- **Universiti luar negara** — semak pengiktirafan program dan keperluan bahasa.\n- Semak maklumat rasmi kemasukan di laman web institusi dan portal kemasukan kerajaan.\n- Hadiri hari terbuka dan pameran pendidikan.'),
 S_('Pilihan Program Pengajian','Bandingkan program berdasarkan: syarat kemasukan, struktur kursus, tempoh, akreditasi, peluang latihan industri dan kebolehpasaran graduan.'),
 S_('Maklumat Biasiswa & Tajaan','Jenis tajaan biasa: agensi kerajaan (cth. MARA, JPA), yayasan negeri, syarikat berkaitan kerajaan (GLC), syarikat swasta dan universiti.\n- Sediakan dokumen awal (sijil, surat sokongan, resume).\n- Pantau tarikh tutup permohonan di laman rasmi penaja.\n- Senarai tajaan terkini akan dikongsi oleh UPBK melalui pengumuman.'),
 S_('Persediaan Temu Duga','- Kaji latar belakang penaja / institusi.\n- Latih jawapan soalan lazim: "Ceritakan tentang diri anda", "Mengapa bidang ini?".\n- Gunakan kaedah STAR (Situasi, Tugas, Tindakan, Hasil).\n- Berpakaian kemas, tiba awal, yakin dan jujur.'),
 S_('Panduan Penulisan Resume','Struktur asas:\n1. Maklumat diri ringkas\n2. Objektif / profil ringkas\n3. Pendidikan & keputusan\n4. Kepimpinan & kokurikulum\n5. Pencapaian & anugerah\n6. Kemahiran (bahasa, digital)\n7. Rujukan\nPastikan ringkas (1–2 halaman), jelas dan tiada kesalahan ejaan.'),
 S_('Kemahiran Kebolehpasaran','Majikan menilai: komunikasi, kerja berpasukan, penyelesaian masalah, kepimpinan, literasi digital, kebolehsuaian dan etika kerja. Bina kemahiran ini melalui aktiviti kokurikulum, projek dan sukarelawan.'),
 S_('Kerjaya Berasaskan STEM','STEM (Sains, Teknologi, Kejuruteraan, Matematik) membuka peluang dalam kejuruteraan, perubatan, sains data, bioteknologi, tenaga boleh diperbaharui dan banyak lagi. Lihat direktori kerjaya dengan tapisan **STEM**.'),
 S_('Kerjaya Digital & Teknologi Masa Hadapan','Bidang berkembang: kecerdasan buatan, keselamatan siber, analitik data, pembangunan perisian, reka bentuk UI/UX, pemasaran digital dan automasi. Bina asas melalui pengaturcaraan, matematik dan projek digital.')
],
akademik:[
 S_('Teknik Belajar Berkesan','- **Active recall:** uji diri tanpa melihat nota.\n- **Spaced repetition:** ulang kaji berkala (hari 1, 3, 7, 14).\n- **Interleaving:** selang-selikan topik/subjek.\n- **Ajar semula:** terangkan kepada rakan seolah-olah anda guru.'),
 S_('Teknik Membaca Pantas','- Tinjau dahulu tajuk, subtajuk dan rajah (skimming).\n- Gunakan jari/pen sebagai panduan mata.\n- Elakkan membaca semula baris yang sama.\n- Gunakan kaedah **SQ3R**: Survey, Question, Read, Recite, Review.'),
 S_('Teknik Mengingat & Menghafal','- **Akronim & mnemonik** untuk senarai.\n- **Kaedah lokus (istana memori)** — kaitkan fakta dengan lokasi.\n- **Chunking** — pecahkan maklumat panjang kepada kelompok kecil.\n- Tidur cukup — memori diperkukuh semasa tidur.'),
 S_('Pengurusan Masa Belajar','- Rancang jadual belajar kendiri mingguan (gunakan pembina jadual di bawah).\n- Belajar subjek sukar ketika tenaga paling tinggi.\n- Gunakan teknik Pomodoro.\n- Sediakan masa ulang kaji dan rehat.'),
 S_('Teknik Nota & Peta Minda','- **Nota Cornell:** bahagian nota, kata kunci dan ringkasan.\n- **Peta minda:** idea utama di tengah, cabang untuk subtopik, gunakan warna dan simbol.\n- Tulis semula nota dengan perkataan sendiri.'),
 S_('Strategi Menghadapi Peperiksaan','- Baca arahan dan semua soalan dahulu.\n- Peruntukkan masa mengikut markah.\n- Jawab soalan mudah dahulu.\n- Tinggalkan masa 10 minit untuk semakan.\n- Latih soalan tahun lepas dalam keadaan bermasa.'),
 S_('Persediaan Mental Peperiksaan','- Tidur cukup terutama malam sebelum peperiksaan.\n- Elakkan membandingkan persediaan dengan rakan.\n- Gunakan pernafasan perlahan sebelum mula menjawab.\n- Fokus pada usaha, bukan hanya keputusan.'),
 S_('Pengurusan Tekanan Akademik','- Tetapkan jangkaan yang realistik.\n- Bincang dengan guru jika tidak faham — jangan pendam.\n- Imbangkan belajar dengan rehat, sukan dan sosial.\n- Dapatkan bantuan kaunselor jika tekanan menjejaskan tidur, makan atau emosi.'),
 S_('Motivasi Kecemerlangan Akademik','- Tulis matlamat akademik dan tampal di meja.\n- Jejak kemajuan — lihat perkembangan, bukan kesempurnaan.\n- Raikan pencapaian kecil.\n- Ingat tujuan jangka panjang anda.'),
 S_('Kemahiran Belajar Secara Berkumpulan','- Kumpulan kecil (3–5 orang) dengan matlamat jelas.\n- Agihkan topik — setiap ahli mengajar satu bahagian.\n- Gunakan sesi soal jawab dan kuiz kumpulan.\n- Elakkan sembang luar topik — tetapkan masa.'),
 S_('Pengurusan Gangguan Digital','- Senyapkan notifikasi semasa belajar.\n- Letak telefon di luar jangkauan.\n- Gunakan aplikasi penyekat atau mod fokus.\n- Tetapkan masa khusus untuk media sosial.'),
 S_('Penetapan Matlamat Akademik','Gunakan kaedah **SMART**: Specific (khusus), Measurable (boleh diukur), Achievable (boleh dicapai), Relevant (relevan), Time-bound (bertempoh).\nContoh: "Meningkatkan markah Matematik Tambahan daripada 60% kepada 70% dalam peperiksaan pertengahan tahun dengan latih tubi 3 kali seminggu."')
],
prs:[
 S_('Pengenalan PRS','Pembimbing Rakan Sebaya (PRS) ialah pelajar terlatih yang membantu rakan melalui sokongan, pendengaran aktif dan bimbingan asas di bawah seliaan kaunselor UPBK.'),
 S_('Sejarah & Latar Belakang PRS','[Maklumat rasmi sejarah PRS MRSM Arau akan dikemas kini oleh UPBK.]'),
 S_('Visi & Misi PRS','**Visi:** [Akan dikemas kini]\n\n**Misi:** [Akan dikemas kini]'),
 S_('Matlamat & Objektif','- Membudayakan sikap saling membantu dalam kalangan pelajar.\n- Menjadi penghubung antara pelajar dan kaunselor.\n- Membina kemahiran kepimpinan dan komunikasi ahli PRS.\n- Menyokong program kesejahteraan dan pencegahan.'),
 S_('Peranan & Tanggungjawab PRS','- Mendengar dan menyokong rakan.\n- Merujuk rakan yang memerlukan bantuan profesional kepada kaunselor.\n- Membantu pelaksanaan program UPBK.\n- Menjadi contoh sahsiah yang baik.\n- Mematuhi etika dan kerahsiaan.'),
 S_('Etika & Prinsip Kerahsiaan','- Simpan cerita rakan secara sulit.\n- **Wajib rujuk kaunselor** jika melibatkan keselamatan diri/orang lain, buli, penderaan atau masalah kesihatan mental serius.\n- Tidak menghakimi dan tidak menyebarkan.\n- Tahu had peranan — PRS bukan kaunselor.'),
 S_('Latihan & Pembangunan Kemahiran PRS','Ahli PRS menerima latihan berkala oleh kaunselor merangkumi komunikasi, mendengar aktif, empati, etika, pengenalan isu kesihatan mental dan prosedur rujukan.'),
 S_('Kemahiran Komunikasi','- Gunakan soalan terbuka: "Boleh ceritakan lagi?"\n- Parafrasa: "Jadi awak rasa…"\n- Elakkan memberi nasihat terlalu cepat.'),
 S_('Kemahiran Mendengar Secara Aktif','Gunakan **SOLER**: Sit squarely (duduk menghadap), Open posture (postur terbuka), Lean forward (condong sedikit), Eye contact (kontak mata), Relaxed (tenang).'),
 S_('Kemahiran Membantu Rakan','1. Dengar tanpa menghakimi.\n2. Fahami perasaan rakan.\n3. Bantu rakan meneroka pilihan.\n4. Galakkan rakan berjumpa kaunselor jika perlu — dan tawarkan untuk menemaninya.'),
 S_('Program Mentor Rakan Sebaya','Pelajar senior dipadankan dengan pelajar junior untuk sokongan penyesuaian diri, akademik dan kehidupan asrama. [Butiran pelaksanaan akan dikemas kini oleh UPBK.]')
]
});

/* ---------- artikel psikoedukasi asas ---------- */
const ARTICLES=()=>[
 ['Mengenal Kesihatan Mental Remaja','Kesihatan Mental','Kesihatan mental yang baik membantu remaja belajar, berkawan dan menghadapi cabaran.','Remaja melalui banyak perubahan fizikal, emosi dan sosial. Kesihatan mental yang baik tidak bermakna tiada masalah, tetapi kita mampu mengurus cabaran dengan sihat.\n## Tanda-tanda perlu perhatian\n- Sedih atau risau berpanjangan lebih dua minggu\n- Hilang minat terhadap aktiviti kegemaran\n- Perubahan ketara corak tidur atau makan\n- Menarik diri daripada rakan\n## Apa yang boleh dilakukan\n- Bercakap dengan seseorang yang dipercayai\n- Kekalkan rutin tidur, makan dan senaman\n- Dapatkan bantuan kaunselor melalui AVIS'],
 ['5 Langkah Mengurus Emosi','Pengurusan Emosi','Panduan ringkas mengenal, menerima dan mengawal emosi.','1. **Kenal** — namakan emosi anda.\n2. **Terima** — emosi ialah isyarat, bukan musuh.\n3. **Tenang** — tarik nafas perlahan beberapa kali.\n4. **Fikir** — apakah pilihan tindakan yang terbaik?\n5. **Tindak** — pilih respons yang membina.'],
 ['Stres Musim Peperiksaan: Apa Yang Perlu Anda Tahu','Pengurusan Stres','Stres adalah normal, tetapi perlu diurus supaya tidak menjejaskan prestasi.','Sedikit stres membantu fokus. Stres berlebihan pula menyebabkan sukar tidur, cepat marah dan sukar menumpukan perhatian.\n## Tip\n- Rancang ulang kaji awal\n- Tidur sekurang-kurangnya 7–9 jam\n- Rehat aktif: berjalan, regangan\n- Elak kafein berlebihan\n- Kongsi kerisauan dengan rakan atau kaunselor'],
 ['Buli: Kenali, Tolak dan Laporkan','Kesedaran & Pencegahan Buli','Buli boleh berlaku secara fizikal, lisan, sosial atau siber.','## Jenis buli\n- Fizikal: memukul, menolak\n- Lisan: mengejek, mengugut\n- Sosial: memulaukan, menyebar khabar angin\n- Siber: mesej, komen atau gambar yang menyakitkan\n## Apa perlu dilakukan\n- Jangan berdiam diri — laporkan kepada warden, guru atau kaunselor\n- Simpan bukti (tangkapan skrin)\n- Sokong rakan yang dibuli\n- Gunakan butang Bantuan Segera jika keselamatan terancam'],
 ['Menyelesaikan Konflik Tanpa Bergaduh','Pengurusan Konflik','Konflik ialah perkara biasa — yang penting cara kita menanganinya.','- Tenangkan diri dahulu\n- Dengar pandangan pihak lain sepenuhnya\n- Gunakan pernyataan "Saya rasa…"\n- Fokus pada masalah, bukan orang\n- Cari penyelesaian menang-menang\n- Minta bantuan orang tengah (guru/kaunselor) jika perlu'],
 ['Membina Hubungan Yang Sihat dengan Rakan','Kemahiran Interpersonal','Kemahiran interpersonal membantu kita membina persahabatan yang positif.','- Jadilah pendengar yang baik\n- Hormati sempadan rakan\n- Tunjukkan penghargaan\n- Jujur tetapi berhemah\n- Elakkan gosip'],
 ['Kekal Rapat dengan Keluarga Walaupun di Asrama','Hubungan Kekeluargaan','Tinggal di asrama tidak bermakna hubungan keluarga menjadi renggang.','- Hubungi keluarga secara berkala\n- Kongsi pencapaian dan cabaran\n- Dengar nasihat ibu bapa dengan hormat\n- Luangkan masa berkualiti semasa pulang bercuti'],
 ['Cara Membuat Keputusan Yang Bijak','Kemahiran Membuat Keputusan','Keputusan yang baik lahir daripada maklumat dan pertimbangan yang teliti.','1. Kenal pasti keputusan\n2. Kumpul maklumat\n3. Senaraikan pilihan\n4. Timbang akibat jangka pendek dan panjang\n5. Selaraskan dengan nilai diri\n6. Buat keputusan dan nilai semula'],
 ['Selamat di Alam Maya','Keselamatan Digital','Lindungi diri anda daripada risiko dalam talian.','- Gunakan kata laluan kuat dan berbeza\n- Jangan kongsi maklumat peribadi atau lokasi\n- Berhati-hati dengan pautan dan mesej tidak dikenali\n- Jangan berjumpa kenalan dalam talian tanpa pengetahuan ibu bapa\n- Laporkan gangguan siber kepada orang dewasa yang dipercayai'],
 ['Media Sosial: Guna, Jangan Diguna','Penggunaan Media Sosial','Media sosial bermanfaat jika digunakan secara seimbang.','- Hadkan masa penggunaan harian\n- Ingat: kandungan media sosial selalunya "highlight", bukan realiti penuh\n- Ikuti akaun yang memberi inspirasi\n- Berehat daripada media sosial jika rasa cemburu atau tertekan\n- Fikir sebelum memuat naik — jejak digital kekal'],
 ['Memahami Perubahan Diri Remaja','Psikologi Remaja','Remaja ialah fasa pencarian identiti dan perkembangan pesat.','Pada usia remaja, otak masih berkembang terutama bahagian yang mengawal perancangan dan kawalan diri. Oleh itu emosi kadang-kadang terasa lebih kuat.\n- Normal untuk mencari identiti diri\n- Pengaruh rakan sebaya meningkat\n- Belajar mengurus emosi ialah kemahiran yang boleh dilatih\n- Bimbingan orang dewasa yang dipercayai sangat membantu'],
 ['Teknik Pomodoro untuk Fokus Belajar','Akademik','Belajar 25 minit, rehat 5 minit — mudah tetapi berkesan.','1. Pilih satu tugasan\n2. Set pemasa 25 minit dan fokus sepenuhnya\n3. Rehat 5 minit\n4. Selepas 4 kitaran, rehat panjang 15–30 minit\nGunakan pemasa Pomodoro di halaman Akademik & Kemahiran Belajar.']
];

/* ---------- dokumentasi projek ---------- */
const DOCS=()=>[
 {title:'Kertas Kerja Pembangunan Portal ARAU CARE',category:'Kertas Kerja & Perancangan',version:'1.0',content:'## Latar belakang\nUPBK MRSM Arau memerlukan pusat digital bersepadu untuk maklumat, tempahan sesi kaunseling, kesejahteraan emosi, pembangunan diri, kerjaya dan dokumentasi program.\n## Objektif pembangunan\n- Menyediakan pusat informasi digital UPBK\n- Memudahkan pelajar mendapatkan perkhidmatan kaunseling (AVIS)\n- Meningkatkan kesedaran kesejahteraan emosi (EMORA)\n- Membantu pembangunan potensi, sahsiah dan kerjaya pelajar\n- Mendokumentasikan program dan aktiviti\n- Memudahkan pengurusan dan pemantauan perkhidmatan UPBK\n## Kumpulan pengguna\nPelajar, kaunselor, pentadbir UPBK, guru dan pihak pengurusan.'},
 {title:'Rasional & Justifikasi Projek',category:'Kertas Kerja & Perancangan',version:'1.0',content:'- Tempahan manual sukar dipantau dan kurang privasi\n- Pelajar lebih selesa mencari bantuan secara digital\n- Bahan psikoedukasi perlu mudah diakses 24 jam\n- Data agregat membantu perancangan program berasaskan bukti\n- Saluran bantuan segera mempercepatkan respons kes kritikal'},
 {title:'Pelan Pelaksanaan',category:'Kertas Kerja & Perancangan',version:'1.0',content:'1. Analisis keperluan pengguna\n2. Sitemap & carta alir\n3. Reka bentuk UI/UX\n4. Pembangunan modul\n5. Ujian sistem & UAT\n6. Latihan pengguna & manual\n7. Pelancaran\n8. Penyelenggaraan & penilaian berkala\n*Tarikh sasaran setiap fasa ditetapkan oleh UPBK.*'},
 {title:'Carta Alir Pembangunan & Carta Alir Sistem',category:'Reka Bentuk & Seni Bina',version:'1.0',content:'Rujuk kanvas UI/UX:\n- [Flow Overview (Peta Laman & Aliran Pengguna)](flow-diagram.html)\n- [Carta Alir Terperinci (15 carta)](carta-alir-detail.html)'},
 {title:'Struktur Sitemap',category:'Reka Bentuk & Seni Bina',version:'1.0',content:'1. Home\n2. Profil UPBK\n3. Perkhidmatan Kaunseling\n4. AVIS – Tempahan Sesi Kaunseling\n5. EMORA – Emotional Wellness Space\n6. Pembangunan Diri & Sahsiah\n7. Kerjaya & Hala Tuju Pendidikan\n8. Pembimbing Rakan Sebaya\n9. Program & Aktiviti\n10. Akademik & Kemahiran Belajar\n11. Info & Sumber Psikoedukasi\n12. Pencapaian & Galeri\n13. Hubungi Kami\n14. Admin Dashboard\n15. Dokumentasi Projek'},
 {title:'Manual Pengguna (Pelajar)',category:'Manual & Panduan',version:'1.0',content:'## Log masuk\nKlik **Log Masuk** dan masukkan ID pengguna serta kata laluan yang diberikan oleh UPBK. Tukar kata laluan selepas log masuk pertama (menu profil → Tukar Kata Laluan).\n## EMORA\nPilih emosi, tetapkan intensiti dan simpan. Lihat trend mood anda dan cuba aktiviti cadangan.\n## Kuiz & Kerjaya\nJawab Inventori RIASEC di halaman Kerjaya. Keputusan disimpan di Dashboard Saya.\n## Bantuan Segera\nTekan butang merah di bawah kanan skrin pada bila-bila masa.'},
 {title:'Panduan Penggunaan AVIS',category:'Manual & Panduan',version:'1.0',content:'## Pelajar\n1. Log masuk → AVIS → **Tempah Sesi**\n2. Semak maklumat asas, pilih perkhidmatan, kaunselor (pilihan), tarikh dan masa yang tersedia\n3. Isi tujuan & catatan, tanda akuan kerahsiaan, hantar\n4. Status awal: **Menunggu Pengesahan**\n5. Semak status di **Tempahan Saya**: Diluluskan / Dijadualkan Semula / Selesai / Dibatalkan\n6. Jika dijadualkan semula, terima slot baharu atau pilih slot lain\n## Kaunselor\n1. Log masuk → Dashboard Kaunselor\n2. Semak permohonan: Luluskan / Jadual Semula / Rujuk\n3. Selepas sesi: isi Rekod Sesi Sulit (disulitkan) dan tanda Selesai\n4. Urus slot tersedia di tab Jadual'},
 {title:'Manual Pentadbir',category:'Manual & Panduan',version:'1.0',content:'## Peranan\n- **Super Admin:** pengguna, tetapan, log, backup, kelulusan artikel\n- **Pentadbir Kandungan:** halaman, pengumuman, program, galeri, artikel, pencapaian, PRS, dokumentasi\n- **Kaunselor:** AVIS, jadual, rekod sulit, statistik kaunseling\n- **Pengurusan / Guru:** statistik & laporan (baca sahaja)\n## Tugasan utama\n- Kemas kini maklumat rasmi di **Tetapan** (alamat, telefon, e-mel, waktu operasi, talian kecemasan)\n- Kemas kini kandungan rasmi di **Kandungan Halaman** (visi, misi, sejarah)\n- Pastikan **kebenaran penerbitan** sebelum memuat naik gambar pelajar\n- Buat **Backup** secara berkala (eksport JSON)'},
 {title:'Dokumentasi Teknikal',category:'Dokumentasi Teknikal',version:'1.0',content:'## Seni bina\n- Aplikasi satu halaman (SPA) HTML5 + CSS + JavaScript tanpa kebergantungan luar (kecuali fon Google)\n- Penghalaan berasaskan hash (#/laluan)\n- Data disimpan dalam **localStorage** pelayar (kunci: araucare_db_v1)\n## Fail\n- index.html — rangka\n- assets/css/style.css — gaya & reka bentuk responsif\n- assets/js/core.js — storan, keselamatan, UI, router\n- assets/js/content.js — kandungan & data awal\n- assets/js/pages.js — halaman awam\n- assets/js/avis.js — AVIS, kaunselor, bantuan segera\n- assets/js/admin.js — admin dashboard, laporan, dokumentasi\n## Keselamatan\n- Kata laluan di-hash (SHA-256 berulang + salt)\n- Penguncian akaun selepas cubaan gagal berulang\n- Tamat sesi automatik apabila tidak aktif\n- Kawalan akses ikut peranan (RBAC)\n- Rekod sesi kaunseling disulitkan AES-GCM dengan kunci terbitan kata laluan kaunselor (PBKDF2)\n- Log aktiviti bagi setiap tindakan penting\n## Had versi tempatan\nData tersimpan pada pelayar peranti yang digunakan sahaja. Untuk kegunaan berbilang peranti dan keselamatan peringkat produksi, sambungkan ke pelayan pangkalan data (cth. PHP + MySQL di Laragon) dengan HTTPS.'},
 {title:'Rekod Penyelenggaraan',category:'Penyelenggaraan',version:'1.0',content:'| Tarikh | Tindakan | Oleh |\n- [Rekod penyelenggaraan akan ditambah di sini]'},
 {title:'Laporan Kemajuan Projek',category:'Laporan & Penilaian',version:'0.1',content:'[Laporan kemajuan akan dikemas kini oleh pasukan projek.]'},
 {title:'Laporan Penilaian Keberkesanan',category:'Laporan & Penilaian',version:'0.1',content:'Cadangan petunjuk penilaian:\n- Bilangan tempahan AVIS dan kadar penyelesaian sesi\n- Maklum balas pelajar selepas sesi\n- Bilangan penggunaan EMORA\n- Paparan bahan psikoedukasi\n- Penyertaan program\n[Data sebenar boleh dijana di Admin → Laporan.]'},
 {title:'Cadangan Penambahbaikan',category:'Laporan & Penilaian',version:'0.1',content:'- Integrasi pangkalan data pelayan untuk akses berbilang peranti\n- Notifikasi e-mel / SMS automatik\n- Log masuk tunggal (SSO) dengan sistem maktab\n- Aplikasi mudah alih (PWA)'},
 {title:'Pelan Kesinambungan Projek',category:'Kesinambungan',version:'1.0',content:'- Lantik pentadbir utama dan pentadbir ganti\n- Backup data sekurang-kurangnya sebulan sekali\n- Serahan tugas dan manual kepada pentadbir baharu\n- Semakan tahunan kandungan dan keselamatan'}
];

/* ---------- penjana data awal ---------- */
function buildSeed(staticOnly=false){
  const y=new Date().getFullYear(),t=todayStr();
  const settings={
    unitName:'Unit Perkhidmatan Bimbingan dan Kaunseling (UPBK) MRSM Arau',
    address:'[Alamat rasmi MRSM Arau — kemas kini dalam Tetapan]',
    phone:'[No. telefon rasmi UPBK]',email:'[E-mel rasmi UPBK]',
    dutyPhone:'[No. talian kaunselor bertugas]',
    hours:'[Waktu operasi rasmi UPBK]',
    location:'[Lokasi bilik kaunseling — cth. Blok / Aras]',
    mapQuery:'MRSM Arau, Perlis',
    social:{facebook:'',instagram:'',tiktok:'',youtube:''},
    agencies:[{name:'Kecemasan (Polis / Ambulans / Bomba)',phone:'999'},{name:'Talian Kasih',phone:'15999'},{name:'Talian HEAL (Sokongan Psikososial)',phone:'15555'},{name:'Befrienders Kuala Lumpur',phone:'03-7627 2929'}],
    org:'Pengetua | [Nama Pengetua]\nTimbalan Pengetua (HEP) | [Nama]\nKetua Unit UPBK | [Nama Ketua Unit]\nPenyelaras PRS | [Nama]',
    amendHours:24,maxAttempts:5,lockMinutes:15,sessionMinutes:30,requireApproval:true,logo:''
  };
  const base={settings,pages:PAGES(),notifs:[],logs:[],stats:{views:{},daily:{}},moods:[],journals:[],quizResults:[],plans:[],selfcare:{},timetables:{},goals:[],
    bookings:[],notes:[],urgent:[],inquiries:[],programs:[],announcements:[],articles:[],gallery:[],achievements:[],prsMembers:[],docs:[],feedback:[],users:[]};
  if(staticOnly)return base;
  const mk=(username,name,role,pass,extra={})=>{const salt=newSalt();return{id:uid(),username,name,role,salt,noteSalt:newSalt(),pass:hashPass(pass,salt),active:true,mustChange:true,created:nowISO(),...extra}};
  const avail={days:[1,2,3,4,5],times:['08:30','09:30','10:30','11:30','14:30','15:30'],blocked:[]};
  const k1=mk('kaunselor1','[Nama Kaunselor 1]','kaunselor','Kaunselor@123',{jawatan:'Kaunselor',bio:'[Biodata ringkas kaunselor — kemas kini oleh pentadbir]',kepakaran:'[Bidang kepakaran]',avail:{...avail}});
  const k2=mk('kaunselor2','[Nama Kaunselor 2]','kaunselor','Kaunselor@123',{jawatan:'Kaunselor',bio:'[Biodata ringkas kaunselor — kemas kini oleh pentadbir]',kepakaran:'[Bidang kepakaran]',avail:{...avail,times:['08:30','10:30','14:30','15:30']}});
  const p1=mk('pelajar1','Pelajar Contoh Satu','pelajar','Pelajar@123',{noMaktab:'CONTOH001',tingkatan:'4',kelas:'[Kelas]',email:''});
  base.users=[mk('admin','Pentadbir Sistem','admin','Admin@123'),mk('editor','Pentadbir Kandungan','kandungan','Editor@123'),k1,k2,
    mk('pengurusan','Pengurusan / Guru','pengurusan','Urus@123'),p1,mk('pelajar2','Pelajar Contoh Dua','pelajar','Pelajar@123',{noMaktab:'CONTOH002',tingkatan:'2',kelas:'[Kelas]',email:''})];
  base.articles=ARTICLES().map(([title,category,summary,body])=>({id:uid(),title,category,type:'artikel',summary,body,url:'',image:'',status:'terbit',author:'UPBK',version:1,created:nowISO(),date:t}));
  base.docs=DOCS().map(d=>({id:uid(),...d,date:t,created:nowISO(),file:'',fileName:''}));
  base.announcements=[
    {id:uid(),title:'Selamat Datang ke ARAU CARE',body:'Portal rasmi kesejahteraan dan bimbingan pelajar MRSM Arau. Terokai EMORA, AVIS, kerjaya dan pelbagai sumber psikoedukasi.',link:'#/profil',linkText:'Kenali UPBK',active:true,image:'',created:nowISO()},
    {id:uid(),title:'Tempah Sesi Kaunseling Secara Dalam Talian',body:'Gunakan AVIS (Arau Virtual Intervention System) untuk menempah sesi kaunseling dengan mudah, selamat dan sulit.',link:'#/avis',linkText:'Tempah melalui AVIS',active:true,image:'',created:nowISO()},
    {id:uid(),title:'Perlukan Bantuan Segera?',body:'Tekan butang merah "Bantuan Segera" di setiap halaman. Anda tidak perlu menunggu tempahan biasa.',link:'#/perkhidmatan',linkText:'Ketahui lanjut',active:true,image:'',created:nowISO()}
  ];
  const P=(title,cat,date,status,venue,target,objective)=>({id:uid(),title:'[CONTOH] '+title,category:cat,date,endDate:'',venue,target,objective,status,participants:'',report:'',impact:'',poster:'',images:[],sample:true,created:nowISO()});
  base.programs=[
    P('Program Orientasi Pelajar Baharu','Orientasi Pelajar',`${y}-01-15`,'selesai','[Lokasi]','Pelajar Tingkatan 1 & 4','Membantu pelajar baharu menyesuaikan diri dengan kehidupan maktab.'),
    P('Bengkel Pengurusan Stres','Kesejahteraan Emosi & Kesihatan Mental',addDays(t,10),'akan_datang','[Lokasi]','Pelajar Tingkatan 5','Memberi kemahiran mengurus stres menjelang peperiksaan.'),
    P('Kempen Anti-Buli','Pencegahan Buli',addDays(t,21),'akan_datang','[Lokasi]','Semua pelajar','Meningkatkan kesedaran dan budaya melaporkan buli.'),
    P('Karnival Kerjaya','Pembangunan Kerjaya',addDays(t,35),'akan_datang','[Lokasi]','Pelajar Tingkatan 3–5','Mendedahkan pelajar kepada pelbagai bidang kerjaya dan laluan pendidikan.'),
    P('Latihan Asas Pembimbing Rakan Sebaya','Pembimbing Rakan Sebaya (PRS)',addDays(t,-20),'selesai','[Lokasi]','Ahli PRS','Membina kemahiran asas mendengar aktif dan etika PRS.')
  ];
  const b=(stu,cou,service,date,time,status,purpose,extra={})=>({id:uid(),ref:'AVIS-'+date.replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6).toUpperCase(),studentId:stu.id,counselorId:cou.id,service,date,time,purpose,note:'',name:stu.name,noMaktab:stu.noMaktab,tingkatan:stu.tingkatan,kelas:stu.kelas,contact:'',status,sample:true,created:nowISO(),history:[{at:nowISO(),by:'sistem',action:'Permohonan dihantar',status:'menunggu'}],...extra});
  const nextWd=n=>{let d=t,c=0;while(c<n){d=addDays(d,1);const w=toDate(d).getDay();if(w>0&&w<6)c++}return d};
  base.bookings=[b(p1,k1,'Bimbingan Kerjaya',nextWd(2),'09:30','menunggu','[CONTOH] Ingin berbincang tentang pilihan bidang selepas SPM.'),
    b(p1,k1,'Bimbingan Akademik',nextWd(4),'10:30','diluluskan','[CONTOH] Sukar mengurus masa belajar.')];
  return base;
}
