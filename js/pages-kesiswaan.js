/**
 * pages-kesiswaan.js — Buku Induk Siswa, Tata Tertib & Poin, Ruang BK Terpisah, Pembinaan Wali, Laporan & Disposisi
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  // 1. BUKU INDUK SISWA (Data Awal Wajib + Data Pelengkap + Foto + Impor Pelengkap + Sakelar Buka/Tutup)
  Router.daftar('siswa', {
    judul: 'Buku Induk Siswa',
    muat: function () { return [['siswa.list', {}], ['kelas.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('siswa.list', {}), Q('kelas.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var rows = h[0] || [], kelas = h[1] || [];
        var isSuper = Sesi.punyaPeran(['operator', 'admin']);
        var isWali = Sesi.punyaPeran(['wali_kelas']);
        var isSiswaOnly = Sesi.punyaPeran(['siswa']) && !isSuper && !isWali;
        var stPub = (Sesi.boot && Sesi.boot.settingsPublik) || {};
        var bukuBuka = String(stPub.BUKU_INDUK_BUKA || 'ya') !== 'tidak';
        var canEditAny = isSuper || ((isWali || isSiswaOnly) && bukuBuka);

        var statusBadge = '<span class="badge ' + (bukuBuka ? 'ok' : 'bad') + '">' + (bukuBuka ? 'Isian Buku Induk: DIBUKA' : 'Isian Buku Induk: DITUTUP') + '</span>';
        var bannerClosed = (!isSuper && (isWali || isSiswaOnly) && !bukuBuka)
          ? '<div class="alert warn">Pengisian dan pembaruan data pelengkap Buku Induk Siswa saat ini sedang <b>ditutup</b> oleh Operator/Admin.</div>' : '';

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Buku Induk Siswa</h1><p>Data pokok, foto siswa, biodata lengkap, orang tua/wali, profil fisik, dan prestasi siswa.</p></div>' +
            '<div class="row">' +
              statusBadge +
              (isSuper ? '<button class="btn sm ' + (bukuBuka ? 'red' : 'green') + '" id="btnToggleBi">' + (bukuBuka ? 'Tutup Isian' : 'Buka Isian') + '</button>' : '') +
              (isSuper ? '<button class="btn primary" id="btnAddSis">' + ikon('plus', 18) + ' Tambah Siswa</button>' : '') +
              ((isSuper || (isWali && bukuBuka)) ? '<label class="btn soft" style="margin:0">' + ikon('upload', 16) + ' Impor Pelengkap (CSV)<input type="file" id="inImpPel" accept=".csv,.txt" hidden></label><button class="btn sm" id="btnTplPel">' + ikon('download', 15) + ' Template Pelengkap</button>' : '') +
              (!isSiswaOnly ? '<button class="btn soft" id="btnExpSis">' + ikon('download', 16) + ' Ekspor CSV</button>' : '') +
            '</div></div>' +
          bannerClosed +
          '<div id="impPelBox"></div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Foto</th><th>NIS / NISN</th><th>Nama Lengkap</th><th>JK</th><th>Kelas</th><th>Email Sekolah</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
            (rows.length ? rows.map(function (s) {
              var fotoHtml = s.foto_id
                ? '<img src="https://drive.google.com/thumbnail?id=' + esc(s.foto_id) + '&sz=w120" alt="Foto" style="width:36px;height:36px;border-radius:50%;object-fit:cover">'
                : '<div class="avatar" style="width:36px;height:36px;font-size:0.78rem">' + esc(String(s.nama || 'S').slice(0, 2).toUpperCase()) + '</div>';
              return '<tr><td>' + fotoHtml + '</td><td><b>' + esc(s.nis) + '</b><br><small style="color:var(--muted)">' + esc(s.nisn || '-') + '</small></td>' +
                '<td><b>' + esc(s.nama) + '</b></td><td>' + esc(s.jk || '-') + '</td><td><span class="badge info">' + esc(s.kelas_nama) + '</span></td>' +
                '<td style="font-size:0.82rem">' + esc(s.email || '-') + '</td>' +
                '<td><span class="badge ' + (s.status === 'Aktif' ? 'ok' : 'warn') + '">' + esc(s.status || 'Aktif') + '</span></td>' +
                '<td><div class="row"><button class="btn sm soft" data-det="' + esc(s.id) + '">Lihat</button>' +
                (canEditAny ? '<button class="btn sm primary" data-ed="' + esc(s.id) + '">' + (isSiswaOnly ? 'Lengkapi Data' : 'Ubah') + '</button>' : '') + '</div></td></tr>';
            }).join('') : '<tr><td colspan="8" class="empty-state">Belum ada data siswa.</td></tr>') +
          '</tbody></table></div></div>';

        ctx.nanti(function (root) {
          var bt = root.querySelector('#btnToggleBi');
          if (bt) bt.onclick = function () {
            T('siswa.toggleBukuInduk', { buka: !bukuBuka }).then(function (r) {
              if (Sesi.boot && Sesi.boot.settingsPublik) Sesi.boot.settingsPublik.BUKU_INDUK_BUKA = r.buka ? 'ya' : 'tidak';
              UI.toast(r.pesan, 'ok'); Router.muatUlang();
            }).catch(function (er) { UI.toast(er.message, 'bad'); });
          };

          var be = root.querySelector('#btnExpSis');
          if (be) be.onclick = function () {
            UI.exportCsv('buku-induk-siswa.csv', [
              'nis', 'nisn', 'nama', 'jk', 'kelas_nama', 'email', 'nik', 'npsn_asal', 'sekolah_asal',
              'tempat_lahir', 'tgl_lahir', 'agama', 'berkebutuhan_khusus', 'alamat', 'transportasi', 'jenis_tinggal', 'no_hp', 'email_pribadi',
              'ayah_nama', 'ayah_tahun_lahir', 'ayah_kebutuhan_khusus', 'ayah_pekerjaan', 'ayah_pendidikan', 'ayah_penghasilan', 'ayah_hp',
              'ibu_nama', 'ibu_tahun_lahir', 'ibu_kebutuhan_khusus', 'ibu_pekerjaan', 'ibu_pendidikan', 'ibu_penghasilan', 'ibu_hp',
              'wali_nama', 'wali_tahun_lahir', 'wali_pekerjaan', 'wali_pendidikan', 'wali_penghasilan', 'wali_hp',
              'tinggi_badan', 'berat_badan', 'jarak_sekolah', 'waktu_tempuh', 'jumlah_saudara', 'status'
            ], rows);
          };

          var tplBtn = root.querySelector('#btnTplPel');
          if (tplBtn) tplBtn.onclick = function () {
            UI.exportCsv('template-pelengkap-buku-induk.csv', [
              'nis', 'nisn', 'email', 'nik', 'npsn_asal', 'sekolah_asal', 'tempat_lahir', 'tgl_lahir', 'agama',
              'berkebutuhan_khusus', 'alamat', 'transportasi', 'jenis_tinggal', 'no_hp', 'email_pribadi',
              'ayah_nama', 'ayah_tahun_lahir', 'ayah_kebutuhan_khusus', 'ayah_pekerjaan', 'ayah_pendidikan', 'ayah_penghasilan', 'ayah_hp',
              'ibu_nama', 'ibu_tahun_lahir', 'ibu_kebutuhan_khusus', 'ibu_pekerjaan', 'ibu_pendidikan', 'ibu_penghasilan', 'ibu_hp',
              'wali_nama', 'wali_tahun_lahir', 'wali_pekerjaan', 'wali_pendidikan', 'wali_penghasilan', 'wali_hp',
              'tinggi_badan', 'berat_badan', 'jarak_sekolah', 'waktu_tempuh', 'jumlah_saudara'
            ], [{
              nis: '13748', nisn: '0114313423', email: 'ula-1234@sman1mojosari.sch.id', nik: '3516064601110001',
              npsn_asal: '30502467', sekolah_asal: 'SMPN 2 PUNGGING', tempat_lahir: 'MOJOKERTO', tgl_lahir: '2011-01-06',
              agama: 'Islam', berkebutuhan_khusus: 'Tidak ada', alamat: 'Bangun', transportasi: 'Mobil/bus antar jemput',
              jenis_tinggal: 'Bersama orang tua', no_hp: '08123456789', email_pribadi: 'contoh@smp.belajar.id',
              ayah_nama: 'MOH. ABD. MUNTOLIB', ayah_tahun_lahir: '1987', ayah_kebutuhan_khusus: 'Tidak ada',
              ayah_pekerjaan: 'Karyawan Swasta', ayah_pendidikan: 'SMA / sederajat', ayah_penghasilan: 'Rp1.000.001 s.d. Rp3.000.000', ayah_hp: '081200001111',
              ibu_nama: 'RAHMA HALIMATUZZAHRO', ibu_tahun_lahir: '1990', ibu_kebutuhan_khusus: 'Tidak ada',
              ibu_pekerjaan: 'Tidak bekerja', ibu_pendidikan: 'SMA / sederajat', ibu_penghasilan: 'Tidak Berpenghasilan', ibu_hp: '081200002222',
              wali_nama: '', wali_tahun_lahir: '', wali_pekerjaan: '', wali_pendidikan: '', wali_penghasilan: '', wali_hp: '',
              tinggi_badan: '154', berat_badan: '46', jarak_sekolah: '2', waktu_tempuh: '8', jumlah_saudara: '0'
            }]);
          };

          var impIn = root.querySelector('#inImpPel');
          if (impIn) impIn.onchange = function (ev) {
            var f = ev.target.files[0]; if (!f) return;
            var rd = new FileReader();
            rd.onload = function () {
              var csvRows = UI.parseCsv(rd.result);
              if (!csvRows.length) { UI.toast('Berkas CSV kosong.', 'bad'); return; }
              T('siswa.importPelengkap', { rows: csvRows, dryRun: true }).then(function (r) {
                var box = root.querySelector('#impPelBox');
                box.innerHTML = '<div class="alert info">Pratinjau Pelengkap: <b>' + r.updated + '</b> siswa akan diperbarui, <b>' + r.skipped + '</b> dilewati, <b>' + (r.ditolak || []).length + '</b> tidak cocok. ' +
                  (r.updated > 0 ? '<button class="btn sm primary" id="btnGoPel" style="margin-left:8px">Simpan Sekarang</button>' : '') + '</div>';
                var go = box.querySelector('#btnGoPel');
                if (go) go.onclick = function () {
                  T('siswa.importPelengkap', { rows: csvRows, dryRun: false }).then(function () {
                    UI.toast('Data pelengkap Buku Induk berhasil diimpor!', 'ok'); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
            rd.readAsText(f);
          };

          var openForm = function (s) {
            var inp = function (lbl, nm, val, tp, dis) {
              return '<div class="field"><label>' + lbl + '</label><input type="' + (tp || 'text') + '" name="' + nm + '" value="' + esc(val || '') + '"' + (dis ? ' disabled' : '') + '></div>';
            };
            var prList = [];
            try { prList = s && s.prestasi_json ? JSON.parse(s.prestasi_json) : []; } catch (e) { }
            if (!Array.isArray(prList)) prList = [];

            UI.modal(s ? ('Buku Induk: ' + s.nama) : 'Tambah Akun Siswa (Data Awal Wajib)', '<form id="fSis">' +
              (s ? '<input type="hidden" name="id" value="' + esc(s.id) + '">' : '') +
              '<h4 style="margin:0 0 8px;color:var(--primary)">1. Data Pokok Akun Siswa (Wajib)</h4>' +
              '<div class="grid-2">' +
                '<div class="field"><label>Nama Lengkap *</label><input name="nama" value="' + esc(s ? s.nama : '') + '" ' + (isSuper ? 'required' : 'disabled') + '></div>' +
                '<div class="field"><label>Email Sekolah (@sman1mojosari.sch.id) *</label><input type="email" name="email" value="' + esc(s ? s.email : '') + '" ' + (isSuper ? 'required' : 'disabled') + '></div>' +
              '</div>' +
              '<div class="grid-3">' +
                '<div class="field"><label>NIS *</label><input name="nis" value="' + esc(s ? s.nis : '') + '" ' + (isSuper ? 'required' : 'disabled') + '></div>' +
                '<div class="field"><label>NISN *</label><input name="nisn" value="' + esc(s ? s.nisn : '') + '" ' + (isSuper ? 'required' : 'disabled') + '></div>' +
                '<div class="field"><label>Jenis Kelamin *</label><select name="jk" ' + (isSuper ? '' : 'disabled') + '><option value="Laki-laki" ' + (s && (s.jk === 'L' || s.jk === 'Laki-laki') ? 'selected' : '') + '>Laki-laki</option><option value="Perempuan" ' + (s && (s.jk === 'P' || s.jk === 'Perempuan') ? 'selected' : '') + '>Perempuan</option></select></div>' +
              '</div>' +
              (isSuper ? '<div class="grid-2"><div class="field"><label>Kelas / Rombel</label><select name="kelas_id"><option value="">— Belum Ada —</option>' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '" ' + (s && s.kelas_id === k.id ? 'selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Status</label><select name="status"><option ' + (!s || s.status === 'Aktif' ? 'selected' : '') + '>Aktif</option><option ' + (s && s.status === 'Mutasi' ? 'selected' : '') + '>Mutasi</option><option ' + (s && s.status === 'Lulus' ? 'selected' : '') + '>Lulus</option></select></div></div>' : '') +

              (s ? (
                '<hr style="border:none;border-top:1px solid var(--line);margin:14px 0">' +
                '<h4 style="margin:0 0 8px;color:var(--primary)">2. Foto &amp; Data Pribadi Pelengkap</h4>' +
                '<div class="field"><label>Upload Foto Siswa (JPG/PNG ke Google Drive, maks 5 MB)</label><input type="file" id="inSisFoto" accept="image/*"></div>' +
                '<div class="grid-3">' + inp('NIK', 'nik', s.nik) + inp('NPSN Sekolah Asal', 'npsn_asal', s.npsn_asal) + inp('Nama Sekolah Asal', 'sekolah_asal', s.sekolah_asal) + '</div>' +
                '<div class="grid-3">' + inp('Tempat Lahir', 'tempat_lahir', s.tempat_lahir) + inp('Tanggal Lahir', 'tgl_lahir', s.tgl_lahir, 'date') + inp('Agama', 'agama', s.agama) + '</div>' +
                '<div class="grid-3">' + inp('Berkebutuhan Khusus', 'berkebutuhan_khusus', s.berkebutuhan_khusus || 'Tidak ada') + inp('Alat Transportasi', 'transportasi', s.transportasi) + inp('Jenis Tinggal', 'jenis_tinggal', s.jenis_tinggal) + '</div>' +
                '<div class="grid-2">' + inp('No. HP Siswa', 'no_hp', s.no_hp) + inp('Email Pribadi', 'email_pribadi', s.email_pribadi, 'email') + '</div>' +
                inp('Alamat Tempat Tinggal', 'alamat', s.alamat) +

                '<hr style="border:none;border-top:1px solid var(--line);margin:14px 0">' +
                '<h4 style="margin:0 0 8px;color:var(--primary)">3. Data Ayah</h4>' +
                '<div class="grid-3">' + inp('Nama Ayah', 'ayah_nama', s.ayah_nama) + inp('Tahun Lahir', 'ayah_tahun_lahir', s.ayah_tahun_lahir) + inp('No. HP Ayah', 'ayah_hp', s.ayah_hp) + '</div>' +
                '<div class="grid-3">' + inp('Pekerjaan', 'ayah_pekerjaan', s.ayah_pekerjaan) + inp('Pendidikan', 'ayah_pendidikan', s.ayah_pendidikan) + inp('Penghasilan Bulanan', 'ayah_penghasilan', s.ayah_penghasilan) + '</div>' +
                inp('Berkebutuhan Khusus (Ayah)', 'ayah_kebutuhan_khusus', s.ayah_kebutuhan_khusus || 'Tidak ada') +

                '<hr style="border:none;border-top:1px solid var(--line);margin:14px 0">' +
                '<h4 style="margin:0 0 8px;color:var(--primary)">4. Data Ibu</h4>' +
                '<div class="grid-3">' + inp('Nama Ibu', 'ibu_nama', s.ibu_nama) + inp('Tahun Lahir', 'ibu_tahun_lahir', s.ibu_tahun_lahir) + inp('No. HP Ibu', 'ibu_hp', s.ibu_hp) + '</div>' +
                '<div class="grid-3">' + inp('Pekerjaan', 'ibu_pekerjaan', s.ibu_pekerjaan) + inp('Pendidikan', 'ibu_pendidikan', s.ibu_pendidikan) + inp('Penghasilan Bulanan', 'ibu_penghasilan', s.ibu_penghasilan) + '</div>' +
                inp('Berkebutuhan Khusus (Ibu)', 'ibu_kebutuhan_khusus', s.ibu_kebutuhan_khusus || 'Tidak ada') +

                '<hr style="border:none;border-top:1px solid var(--line);margin:14px 0">' +
                '<h4 style="margin:0 0 8px;color:var(--primary)">5. Data Wali (opsional)</h4>' +
                '<div class="grid-3">' + inp('Nama Wali', 'wali_nama', s.wali_nama) + inp('Tahun Lahir', 'wali_tahun_lahir', s.wali_tahun_lahir) + inp('No. HP Wali', 'wali_hp', s.wali_hp) + '</div>' +
                '<div class="grid-3">' + inp('Pekerjaan', 'wali_pekerjaan', s.wali_pekerjaan) + inp('Pendidikan', 'wali_pendidikan', s.wali_pendidikan) + inp('Penghasilan', 'wali_penghasilan', s.wali_penghasilan) + '</div>' +

                '<hr style="border:none;border-top:1px solid var(--line);margin:14px 0">' +
                '<h4 style="margin:0 0 8px;color:var(--primary)">6. Profil Siswa &amp; Prestasi</h4>' +
                '<div class="grid-3">' + inp('Tinggi Badan (cm)', 'tinggi_badan', s.tinggi_badan, 'number') + inp('Berat Badan (kg)', 'berat_badan', s.berat_badan, 'number') + inp('Jarak ke Sekolah (km)', 'jarak_sekolah', s.jarak_sekolah, 'number') + '</div>' +
                '<div class="grid-2">' + inp('Waktu Tempuh (menit)', 'waktu_tempuh', s.waktu_tempuh, 'number') + inp('Jumlah Saudara Kandung', 'jumlah_saudara', s.jumlah_saudara, 'number') + '</div>' +
                '<div class="field"><label>Prestasi Siswa (format per baris: Jenis | Tingkat | Nama Prestasi | Tahun | Penyelenggara)</label>' +
                  '<textarea id="inSisPrestasi" placeholder="Contoh: Akademik | Kabupaten | Juara 1 OSN Matematika | 2026 | Dinas Pendidikan">' + esc(prList.map(function (p) { return [p.jenis, p.tingkat, p.nama, p.tahun, p.penyelenggara].join(' | '); }).join('\n')) + '</textarea></div>'
              ) : '<p style="font-size:0.84rem;color:var(--muted)">Data pelengkap (NIK, sekolah asal, data orang tua, profil fisik, foto, prestasi) dapat dilengkapi setelah akun dibuat.</p>') +

              '<button class="btn primary" type="submit">Simpan Buku Induk</button></form>', {
              wide: true,
              onOpen: function (m, tutup) {
                m.querySelector('#fSis').onsubmit = function (e) {
                  e.preventDefault();
                  var btn = e.target.querySelector('[type="submit"]');
                  btn.disabled = true; btn.textContent = 'Menyimpan…';
                  var fd = Object.fromEntries(new FormData(e.target));
                  var prEl = m.querySelector('#inSisPrestasi');
                  if (prEl) {
                    fd.prestasi_json = JSON.stringify(prEl.value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
                      var c = l.split('|').map(function (z) { return z.trim(); });
                      return { jenis: c[0] || '', tingkat: c[1] || '', nama: c[2] || '', tahun: c[3] || '', penyelenggara: c[4] || '' };
                    }));
                  }
                  var fFoto = m.querySelector('#inSisFoto') && m.querySelector('#inSisFoto').files[0];
                  UI.uploadDrive(fFoto, 'foto').then(function (up) {
                    if (up && up.file_id) fd.foto_id = up.file_id;
                    return T('siswa.save', fd);
                  }).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) {
                    btn.disabled = false; btn.textContent = 'Simpan Buku Induk';
                    UI.toast(er.message, 'bad');
                  });
                };
              }
            });
          };

          var ba = root.querySelector('#btnAddSis');
          if (ba) ba.onclick = function () { openForm(null); };

          root.addEventListener('click', function (ev) {
            var eb = ev.target.closest('[data-ed]');
            if (eb) { openForm(rows.filter(function (x) { return x.id === eb.getAttribute('data-ed'); })[0]); return; }
            var db = ev.target.closest('[data-det]');
            if (db) {
              Q('siswa.detail', { id: db.getAttribute('data-det') }).then(function (d) {
                var s = d.siswa;
                var pr = []; try { pr = s.prestasi_json ? JSON.parse(s.prestasi_json) : []; } catch (e) { }
                var kv = function (k, v) { return '<div><b>' + k + ':</b> ' + esc(v || '-') + '</div>'; };
                UI.modal('Lembar Buku Induk: ' + s.nama,
                  '<div class="row" style="align-items:flex-start;gap:16px;margin-bottom:14px">' +
                    (s.foto_id ? '<img src="https://drive.google.com/thumbnail?id=' + esc(s.foto_id) + '&sz=w300" style="width:96px;height:120px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">' : '') +
                    '<div style="flex:1"><div class="grid-2">' + kv('Nama Lengkap', s.nama) + kv('NIS / NISN', s.nis + ' / ' + (s.nisn || '-')) + kv('Jenis Kelamin', s.jk) + kv('Email Sekolah', s.email) + kv('Kelas', s.kelas_nama) + kv('Status', s.status) + '</div></div>' +
                  '</div>' +
                  '<div class="grid-2" style="font-size:0.86rem;gap:8px">' +
                    kv('NIK', s.nik) + kv('Sekolah Asal', (s.sekolah_asal || '-') + (s.npsn_asal ? ' (' + s.npsn_asal + ')' : '')) +
                    kv('TTL', (s.tempat_lahir || '-') + ', ' + (s.tgl_lahir || '-')) + kv('Agama', s.agama) +
                    kv('Berkebutuhan Khusus', s.berkebutuhan_khusus) + kv('Transportasi', s.transportasi) +
                    kv('Jenis Tinggal', s.jenis_tinggal) + kv('Alamat', s.alamat) +
                    kv('No. HP', s.no_hp) + kv('Email Pribadi', s.email_pribadi) +
                  '</div>' +
                  '<hr style="border:none;border-top:1px solid var(--line);margin:12px 0">' +
                  '<div class="grid-3" style="font-size:0.84rem">' +
                    '<div><b>DATA AYAH</b><br>' + esc(s.ayah_nama || '-') + ' (' + esc(s.ayah_tahun_lahir || '-') + ')<br>' + esc(s.ayah_pekerjaan || '-') + ' · ' + esc(s.ayah_pendidikan || '-') + '<br>' + esc(s.ayah_penghasilan || '-') + '<br>HP: ' + esc(s.ayah_hp || '-') + '</div>' +
                    '<div><b>DATA IBU</b><br>' + esc(s.ibu_nama || '-') + ' (' + esc(s.ibu_tahun_lahir || '-') + ')<br>' + esc(s.ibu_pekerjaan || '-') + ' · ' + esc(s.ibu_pendidikan || '-') + '<br>' + esc(s.ibu_penghasilan || '-') + '<br>HP: ' + esc(s.ibu_hp || '-') + '</div>' +
                    '<div><b>DATA WALI</b><br>' + esc(s.wali_nama || '-') + '<br>' + esc(s.wali_pekerjaan || '-') + '<br>HP: ' + esc(s.wali_hp || '-') + '</div>' +
                  '</div>' +
                  '<hr style="border:none;border-top:1px solid var(--line);margin:12px 0">' +
                  '<div style="font-size:0.85rem"><b>PROFIL FISIK:</b> Tinggi ' + esc(s.tinggi_badan || '-') + ' cm · Berat ' + esc(s.berat_badan || '-') + ' kg · Jarak ' + esc(s.jarak_sekolah || '-') + ' km · Waktu ' + esc(s.waktu_tempuh || '-') + ' menit · Saudara ' + esc(s.jumlah_saudara || '0') + '</div>' +
                  (pr.length ? '<div style="margin-top:10px"><b>PRESTASI SISWA:</b><ul style="margin:4px 0 0;padding-left:18px">' + pr.map(function (p) { return '<li>' + esc(p.jenis + ' (' + p.tingkat + '): ' + p.nama + ' — ' + p.tahun + ' / ' + p.penyelenggara) + '</li>'; }).join('') + '</ul></div>' : '') +
                  '<div class="row no-print" style="margin-top:14px"><button class="btn soft" onclick="window.print()">' + ikon('printer', 16) + ' Cetak Buku Induk</button></div>', { wide: true });
              });
            }
          });
        });
      });
    }
  });

  // 2. TATA TERTIB, KATEGORI POIN & TINDAK LANJUT
  Router.daftar('poin', {
    judul: 'Tata Tertib & Poin',
    muat: function () { return [['poin.list', {}], ['poin.kategoriList', {}]]; },
    render: function (ctx) {
      var stTab = (window.HST.poinTab = window.HST.poinTab || 'riwayat');
      var canRecord = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas', 'tim_tatib', 'guru_bk']);
      var canTl = Sesi.punyaPeran(['operator', 'admin', 'kepsek', 'guru_bk', 'tim_tatib', 'wali_kelas']);
      var canKat = Sesi.punyaPeran(['operator', 'admin', 'tim_tatib', 'guru_bk']);

      return Promise.all([
        Q('poin.list', {}),
        Q('poin.kategoriList', {}),
        canTl ? Q('tatib.list', {}) : Promise.resolve([]),
        canRecord ? Q('siswa.list', { untukTatib: true }) : Promise.resolve([])
      ]).then(function (h) {
        if (ctx.basi()) return;
        var list = h[0] || [], kat = h[1] || [], tl = h[2] || [], siswa = h[3] || [];

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Tata Tertib & Poin</h1><p>Pencatatan prestasi dan pelanggaran berbobot beserta tindak lanjut bersama BK & Tim Tatib.</p></div>' +
            (canRecord ? '<button class="btn primary" id="btnCatatPoin">' + ikon('plus', 18) + ' Catat Poin</button>' : '') +
          '</div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (stTab === 'riwayat' ? 'active' : '') + '" data-tab="riwayat">Riwayat Poin</button>' +
            (canTl ? '<button class="tab-btn ' + (stTab === 'tl' ? 'active' : '') + '" data-tab="tl">Tindak Lanjut (' + tl.length + ')</button>' : '') +
            (canKat ? '<button class="tab-btn ' + (stTab === 'kat' ? 'active' : '') + '" data-tab="kat">Daftar & Impor Kategori</button>' : '') +
          '</div><div id="poinBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.poinTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#poinBody');

          if (stTab === 'riwayat') {
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Jenis</th><th>Kategori</th><th>Poin</th><th>Pencatat</th><th>Bukti</th>' + (canRecord ? '<th>Aksi</th>' : '') + '</tr></thead><tbody>' +
              (list.length ? list.map(function (p) {
                return '<tr><td>' + UI.tglIndo(p.tanggal) + '</td><td><b>' + esc(p.siswa_nama) + '</b></td><td>' + esc(p.kelas_nama) + '</td>' +
                  '<td><span class="badge ' + (p.jenis === 'prestasi' ? 'ok' : 'bad') + '">' + esc(p.jenis) + '</span></td><td>' + esc(p.nama_kategori) + (p.keterangan ? '<br><small style="color:var(--muted)">' + esc(p.keterangan) + '</small>' : '') + '</td><td><b>' + (p.jenis === 'prestasi' ? '+' : '-') + esc(p.bobot) + '</b></td><td>' + esc(p.pencatat_nama || p.pencatat_id || '-') + '</td>' +
                  '<td>' + (p.foto_id ? '<a class="btn sm soft" href="https://drive.google.com/file/d/' + esc(p.foto_id) + '/view" target="_blank" rel="noopener">Lihat ↗</a>' : '-') + '</td>' +
                  (canRecord ? '<td><button class="btn sm danger" data-delpoin="' + esc(p.id) + '" title="Hapus">' + ikon('trash', 14) + '</button></td>' : '') + '</tr>';
              }).join('') : '<tr><td colspan="' + (canRecord ? '9' : '8') + '" class="empty-state">Belum ada catatan poin.</td></tr>') +
            '</tbody></table></div></div>';
            if (canRecord) {
              body.addEventListener('click', function (ev) {
                var bd = ev.target.closest('[data-delpoin]');
                if (bd) {
                  UI.konfirmasi('Hapus catatan poin ini?', function () {
                    T('poin.delete', { id: bd.getAttribute('data-delpoin') }).then(function (r) {
                      UI.toast(r.pesan || 'Catatan poin dihapus.', 'ok'); Router.muatUlang();
                    }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  });
                }
              });
            }
          }

          if (stTab === 'tl' && canTl) {
            var canUpdateTl = Sesi.punyaPeran(['guru_bk', 'tim_tatib', 'operator', 'admin']);
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Status</th><th>Surat SP</th><th>Catatan</th><th>Aksi</th></tr></thead><tbody>' +
              (tl.length ? tl.map(function (t) {
                var sp = t.surat_sp && t.surat_sp !== '-' ? '<span class="badge bad">' + esc(t.surat_sp) + '</span>' : '<span class="badge gray">-</span>';
                return '<tr><td>' + UI.tglIndo(t.tanggal) + '</td><td><b>' + esc(t.siswa_nama) + '</b></td><td>' + esc(t.kelas_nama) + '</td><td><span class="badge ' + (t.status === 'Selesai' ? 'ok' : 'warn') + '">' + esc(t.status) + '</span></td><td>' + sp + '</td><td>' + esc(t.catatan) + '</td>' +
                  '<td><div class="row">' +
                    (canUpdateTl ? '<button class="btn sm soft" data-tl="' + esc(t.id) + '">Perbarui</button>' : '') +
                    '<button class="btn sm" data-bap="' + esc(t.id) + '">Cetak BAP/SP</button>' +
                  '</div></td></tr>';
              }).join('') : '<tr><td colspan="7" class="empty-state">Tidak ada kasus tindak lanjut aktif.</td></tr>') +
            '</tbody></table></div></div>';
            body.addEventListener('click', function (ev) {
              var b = ev.target.closest('[data-tl]');
              if (b) {
                var cur = tl.filter(function (x) { return x.id === b.getAttribute('data-tl'); })[0] || {};
                UI.modal('Perbarui Tindak Lanjut & Surat Peringatan', '<form id="fTl">' +
                  '<input type="hidden" name="id" value="' + esc(cur.id) + '">' +
                  '<div class="grid-2"><div class="field"><label>Status</label><select name="status"><option>Baru</option><option>Diproses</option><option>Orang tua dipanggil</option><option>Selesai</option></select></div>' +
                  '<div class="field"><label>Terbitkan Surat Peringatan</label><select name="surat_sp"><option value="-">Tanpa SP</option><option value="SP-1">SP-1 (Peringatan 1)</option><option value="SP-2">SP-2 (Peringatan 2)</option><option value="SP-3">SP-3 (Panggilan Orang Tua)</option></select></div></div>' +
                  '<div class="field"><label>Nomor Surat (opsional)</label><input name="nomor_surat" value="' + esc(cur.nomor_surat || '') + '" placeholder="Contoh: 421.3/102/BK/2026"></div>' +
                  '<div class="field"><label>Catatan Penanganan / BAP</label><textarea name="catatan" required>' + esc(cur.catatan || '') + '</textarea></div>' +
                  '<button class="btn primary" type="submit">Simpan & Notifikasi WA (jika SP)</button></form>', {
                  onOpen: function (m, tutup) {
                    m.querySelector('#fTl').onsubmit = function (e) {
                      e.preventDefault();
                      T('tatib.update', Object.fromEntries(new FormData(e.target))).then(function (r) {
                        UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                      }).catch(function (er) { UI.toast(er.message, 'bad'); });
                    };
                  }
                });
                return;
              }
              var bp = ev.target.closest('[data-bap]');
              if (bp) {
                var item = tl.filter(function (x) { return x.id === bp.getAttribute('data-bap'); })[0];
                if (!item) return;
                var st = (Sesi.boot && Sesi.boot.settingsPublik) || {};
                var kop = String(st.RAPOR_KOP || 'SMAN 1 MOJOSARI').replace(/\n/g, '<br>');
                var judul = (item.surat_sp && item.surat_sp !== '-') ? ('SURAT PERINGATAN (' + item.surat_sp + ')') : 'BERITA ACARA PEMBINAAN (BAP)';
                UI.modal('Pratinjau Cetak ' + judul,
                  '<div style="padding:12px;border:1px solid var(--line);border-radius:10px;background:#fff">' +
                    '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:14px"><b>' + kop + '</b></div>' +
                    '<h3 style="text-align:center;margin:0 0 4px">' + esc(judul) + '</h3>' +
                    (item.nomor_surat ? '<p style="text-align:center;margin:0 0 14px;font-size:0.85rem">Nomor: ' + esc(item.nomor_surat) + '</p>' : '') +
                    '<p>Yang bertanda tangan di bawah ini menerangkan bahwa siswa:</p>' +
                    '<p><b>Nama:</b> ' + esc(item.siswa_nama) + '<br><b>Kelas:</b> ' + esc(item.kelas_nama) + '<br><b>Tanggal:</b> ' + UI.tglIndo(item.tanggal) + '<br><b>Status:</b> ' + esc(item.status) + '</p>' +
                    '<p><b>Uraian / Tindak Lanjut:</b><br>' + esc(item.catatan) + '</p>' +
                    '<div style="display:flex;justify-content:space-between;margin-top:28px;font-size:0.88rem"><div>Orang Tua/Wali,<br><br><br>( ........................ )</div><div>Guru BK / Tim Tatib,<br><br><br>( ' + esc(item.diubah_oleh || 'Petugas BK/Tatib') + ' )</div></div>' +
                  '</div><div class="row no-print" style="margin-top:14px;justify-content:flex-end"><button class="btn primary" id="btnDoPrintBap">' + ikon('printer', 16) + ' Cetak Sekarang</button></div>', {
                  wide: true,
                  onOpen: function (m) { m.querySelector('#btnDoPrintBap').onclick = function () { window.print(); }; }
                });
              }
            });
          }

          if (stTab === 'kat' && canKat) {
            body.innerHTML =
              '<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between">' +
                '<div><b>Impor Daftar Pelanggaran (CSV 2 Kolom)</b><br><small style="color:var(--muted)">Format header: <code>Nama Pelanggaran,Poin</code></small></div>' +
                '<div class="row"><button class="btn soft" id="btnAddKat">' + ikon('plus', 16) + ' Tambah Kategori</button>' +
                '<label class="btn primary" style="margin:0">' + ikon('upload', 16) + ' Pilih CSV<input type="file" id="inCsvPoin" accept=".csv,.txt" hidden></label></div></div>' +
                '<div id="impPoinRes" style="margin-top:10px"></div></div>' +
              '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Jenis</th><th>Nama Kategori</th><th>Poin</th></tr></thead><tbody>' +
                kat.map(function (k) {
                  return '<tr><td><span class="badge ' + (k.jenis === 'prestasi' ? 'ok' : 'bad') + '">' + esc(k.jenis) + '</span></td><td><b>' + esc(k.nama) + '</b></td><td>' + esc(k.poin) + '</td></tr>';
                }).join('') +
              '</tbody></table></div></div>';
            body.querySelector('#btnAddKat').onclick = function () {
              UI.modal('Tambah Kategori Poin', '<form id="fKat">' +
                '<div class="grid-2"><div class="field"><label>Jenis</label><select name="jenis"><option value="pelanggaran">Pelanggaran</option><option value="prestasi">Prestasi</option></select></div>' +
                '<div class="field"><label>Poin (bulat positif)</label><input type="number" min="1" name="poin" required></div></div>' +
                '<div class="field"><label>Nama Kategori</label><input name="nama" required></div>' +
                '<button class="btn primary" type="submit">Simpan</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fKat').onsubmit = function (e) {
                    e.preventDefault();
                    var fd = Object.fromEntries(new FormData(e.target)); fd.poin = Number(fd.poin);
                    T('poin.kategoriSave', fd).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                }
              });
            };
            body.querySelector('#inCsvPoin').onchange = function (ev) {
              var f = ev.target.files[0]; if (!f) return;
              var rd = new FileReader();
              rd.onload = function () {
                var rows = UI.parseCsv(rd.result);
                T('poin.kategoriImport', { rows: rows, dryRun: true }).then(function (r) {
                  var box = body.querySelector('#impPoinRes');
                  box.innerHTML = '<div class="alert info">Pratinjau: <b>' + r.tambah + '</b> kategori siap diimpor, <b>' + (r.ditolak || []).length + '</b> ditolak. <button class="btn sm primary" id="btnCommitPoin" style="margin-left:10px">Impor Sekarang</button></div>';
                  box.querySelector('#btnCommitPoin').onclick = function () {
                    T('poin.kategoriImport', { rows: rows, dryRun: false }).then(function () {
                      UI.toast('Impor daftar poin berhasil!', 'ok'); Router.muatUlang();
                    });
                  };
                });
              };
              rd.readAsText(f);
            };
          }

          var bc = root.querySelector('#btnCatatPoin');
          if (bc) bc.onclick = function () {
            UI.modal('Catat Pelanggaran / Prestasi', '<form id="fPn">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' (' + s.kelas_nama + ')') + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Kategori Poin</label><select name="kategori_id">' + kat.map(function (k) { return '<option value="' + esc(k.id) + '">[' + esc(k.jenis) + '] ' + esc(k.nama) + ' (' + esc(k.poin) + ')</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
              '<div class="field"><label>Keterangan</label><textarea name="keterangan"></textarea></div>' +
              '<div class="field"><label>Dokumentasi Bukti (Foto / PDF ke Google Drive, maks 5 MB)</label><input type="file" id="inPoinFoto" accept="image/*,.pdf"></div>' +
              '<button class="btn primary" type="submit">Simpan Catatan</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPn').onsubmit = function (e) {
                  e.preventDefault();
                  var btn = e.target.querySelector('[type="submit"]');
                  btn.disabled = true; btn.textContent = 'Menyimpan…';
                  var fd = Object.fromEntries(new FormData(e.target));
                  var fileFoto = m.querySelector('#inPoinFoto').files[0];
                  UI.uploadDrive(fileFoto, 'foto').then(function (up) {
                    if (up && up.file_id) fd.foto_id = up.file_id;
                    return T('poin.save', fd);
                  }).then(function (r) {
                    UI.toast(r.peringatan || r.pesan, r.peringatan ? 'bad' : 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) {
                    btn.disabled = false; btn.textContent = 'Simpan Catatan';
                    UI.toast(er.message, 'bad');
                  });
                };
              }
            });
          };
        });
      });
    }
  });

  // 3. RUANG BK (TERPISAH & RAHASIA)
  Router.daftar('bk', {
    judul: 'Ruang BK',
    muat: function () { return [['bk.konselingList', {}], ['bk.programList', {}], ['siswa.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('bk.konselingList', {}), Q('bk.programList', {}), Q('siswa.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var ksl = h[0] || [], prg = h[1] || [], siswa = h[2] || [];
        var isBk = Sesi.punyaPeran(['guru_bk']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Ruang Konseling & Program BK</h1><p>Tersimpan pada spreadsheet BK terpisah. Hanya Guru BK dan Kepala Sekolah yang dapat membuka.</p></div>' +
            (isBk ? '<div class="row"><button class="btn soft" id="btnAddPrg">' + ikon('plus', 18) + ' Minat Bakat / ABK</button><button class="btn primary" id="btnAddKsl">' + ikon('plus', 18) + ' Catatan Konseling</button></div>' : '') +
          '</div>' +
          '<div class="alert warn">Data konseling dan siswa berkebutuhan khusus bersifat rahasia (mengacu UU 27/2022 PDP). Operator & Admin tidak memiliki akses lewat aplikasi.</div>' +
          '<div class="grid-2">' +
            '<div class="card"><div class="card-h"><h3>Catatan Konseling</h3></div>' +
              (ksl.length ? ksl.map(function (k) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row" style="justify-content:space-between"><b>' + esc(k.siswa_nama) + '</b><span class="badge info">' + esc(k.kategori) + '</span></div>' +
                  '<p style="margin:6px 0;font-size:0.88rem">' + esc(k.catatan) + '</p><small style="color:var(--muted)">Ringkasan Wali: ' + esc(k.ringkasan_wali || '-') + '</small></div>';
              }).join('') : '<div class="empty-state">Belum ada catatan konseling.</div>') +
            '</div>' +
            '<div class="card"><div class="card-h"><h3>Program Bakat Minat & ABK</h3></div>' +
              (prg.length ? prg.map(function (p) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><b>' + esc(p.siswa_nama) + '</b> <span class="badge pink">' + esc(p.jenis) + '</span><p style="margin:6px 0;font-size:0.88rem">' + esc(p.rencana) + ' — ' + esc(p.perkembangan || '') + '</p></div>';
              }).join('') : '<div class="empty-state">Belum ada program BK.</div>') +
            '</div>' +
          '</div>';
        ctx.nanti(function (root) {
          var bp = root.querySelector('#btnAddPrg');
          if (bp) bp.onclick = function () {
            UI.modal('Tambah Program Bakat Minat / ABK', '<form id="fPrg">' +
              '<div class="grid-2"><div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Jenis Program</label><select name="jenis"><option value="bakat_minat">Asesmen Bakat & Minat</option><option value="berkebutuhan_khusus">Pendampingan ABK</option></select></div></div>' +
              '<div class="field"><label>Rencana / Pemetaan Minat Karier</label><input name="rencana" required placeholder="Contoh: Pengayaan Olimpiade / Peminatan Teknik"></div>' +
              '<div class="field"><label>Kegiatan & Perkembangan</label><textarea name="perkembangan" placeholder="Catatan progres siswa"></textarea></div>' +
              '<button class="btn primary" type="submit">Simpan Program BK</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPrg').onsubmit = function (e) {
                  e.preventDefault();
                  T('bk.programSave', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
          var b = root.querySelector('#btnAddKsl');
          if (b) b.onclick = function () {
            UI.modal('Tambah Catatan Konseling (Rahasia)', '<form id="fKsl">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="grid-2"><div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '"></div><div class="field"><label>Kategori</label><select name="kategori"><option>Pribadi</option><option>Belajar</option><option>Sosial</option><option>Karier</option><option>Kedisiplinan</option></select></div></div>' +
              '<div class="field"><label>Catatan Konseling (Rahasia)</label><textarea name="catatan" required></textarea></div>' +
              '<div class="field"><label>Ringkasan Aman untuk Wali Kelas</label><input name="ringkasan_wali" placeholder="Opsional — tanpa membuka detail rahasia"></div>' +
              '<button class="btn primary" type="submit">Simpan ke Berkas BK</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fKsl').onsubmit = function (e) {
                  e.preventDefault();
                  T('bk.konselingSave', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
        });
      });
    }
  });

  // 4. PEMBINAAN WALI KELAS
  Router.daftar('pembinaan', {
    judul: 'Pembinaan Wali',
    muat: function () { return [['pembinaan.list', {}], ['siswa.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('pembinaan.list', {}), Q('siswa.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var list = h[0] || [], siswa = h[1] || [];
        var isWali = Sesi.punyaPeran(['wali_kelas']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Pembinaan Sikap & Perilaku</h1><p>Catatan pembinaan wali kelas dan tindak lanjut perkembangan siswa rombel perwalian.</p></div>' +
            (isWali ? '<button class="btn primary" id="btnAddPmb">' + ikon('plus', 18) + ' Tambah Catatan</button>' : '') +
          '</div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Aspek</th><th>Catatan</th><th>Tindak Lanjut</th></tr></thead><tbody>' +
            (list.length ? list.map(function (b) {
              return '<tr><td>' + UI.tglIndo(b.tanggal) + '</td><td><b>' + esc(b.siswa_nama) + '</b></td><td><span class="badge info">' + esc(b.aspek) + '</span></td><td>' + esc(b.catatan) + '</td><td>' + esc(b.tindak_lanjut || '-') + '</td></tr>';
            }).join('') : '<tr><td colspan="5" class="empty-state">Belum ada catatan pembinaan.</td></tr>') +
          '</tbody></table></div></div>';
        ctx.nanti(function (root) {
          var b = root.querySelector('#btnAddPmb');
          if (b) b.onclick = function () {
            UI.modal('Catatan Pembinaan Wali', '<form id="fPmb">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Aspek</label><select name="aspek"><option value="sikap">Sikap</option><option value="perilaku">Perilaku</option><option value="akademik">Akademik</option></select></div>' +
              '<div class="field"><label>Catatan</label><textarea name="catatan" required></textarea></div>' +
              '<div class="field"><label>Tindak Lanjut</label><input name="tindak_lanjut"></div>' +
              '<button class="btn primary" type="submit">Simpan</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPmb').onsubmit = function (e) {
                  e.preventDefault();
                  T('pembinaan.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
        });
      });
    }
  });

  // 5. LAPORAN OTOMATIS KE KEPALA SEKOLAH & DISPOSISI
  Router.daftar('laporan', {
    judul: 'Laporan & Disposisi',
    muat: function () { return [['laporan.list', {}]]; },
    render: function (ctx) {
      return Q('laporan.list', {}).then(function (list) {
        if (ctx.basi()) return;
        list = list || [];
        var isGuru = Sesi.punyaPeran(['guru_mapel', 'wali_kelas']);
        var isKepsek = Sesi.punyaPeran(['kepsek']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Laporan Otomatis & Disposisi</h1><p>Sistem menyusun draf dari presensi, jurnal, nilai, dan poin secara otomatis.</p></div>' +
            (isGuru ? '<button class="btn primary" id="btnBuatLap">' + ikon('plus', 18) + ' Susun Laporan</button>' : '') +
          '</div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Periode</th><th>Pembuat</th><th>Jenis</th><th>Ringkasan Data</th><th>Status</th><th>Disposisi</th></tr></thead><tbody>' +
            (list.length ? list.map(function (l) {
              var rg = l.ringkasan || {};
              return '<tr><td><b>' + esc(l.periode) + '</b></td><td>' + esc(l.pembuat_nama) + '<br><small style="color:var(--muted)">' + esc(l.kelas_nama || '') + '</small></td><td><span class="badge info">' + esc(l.jenis) + '</span></td>' +
                '<td style="font-size:0.8rem">Hadir ' + (rg.persenKehadiran || 0) + '% · Jurnal ' + (rg.keterisianJurnal || 0) + ' · Nilai ' + (rg.nilaiTerkumpul || 0) + '</td>' +
                '<td><span class="badge ' + (l.status === 'Disetujui' ? 'ok' : (l.status === 'Terkirim' ? 'warn' : 'gray')) + '">' + esc(l.status) + '</span></td>' +
                '<td>' + (l.disposisi ? esc(l.disposisi) : (isKepsek ? '<button class="btn sm primary" data-disp="' + esc(l.id) + '">Beri Disposisi</button>' : '-')) + '</td></tr>';
            }).join('') : '<tr><td colspan="6" class="empty-state">Belum ada laporan.</td></tr>') +
          '</tbody></table></div></div>';
        ctx.nanti(function (root) {
          var bl = root.querySelector('#btnBuatLap');
          if (bl) bl.onclick = function () {
            UI.modal('Susun Laporan Otomatis', '<form id="fLap">' +
              '<div class="grid-2"><div class="field"><label>Jenis</label><select name="jenis"><option value="wali">Wali Kelas</option><option value="mapel">Guru Mapel</option></select></div>' +
              '<div class="field"><label>Periode (YYYY-MM)</label><input name="periode" value="' + new Date().toISOString().slice(0, 7) + '"></div></div>' +
              '<div class="field"><label>Catatan Tambahan Guru</label><textarea name="catatan_guru"></textarea></div>' +
              '<div class="row"><button class="btn primary" type="submit">Susun & Kirim ke Kepsek</button></div></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fLap').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = Object.fromEntries(new FormData(e.target)); fd.kirim = true;
                  T('laporan.buatDraf', fd).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
          root.addEventListener('click', function (ev) {
            var db = ev.target.closest('[data-disp]'); if (!db) return;
            UI.modal('Disposisi Kepala Sekolah', '<form id="fDisp">' +
              '<input type="hidden" name="id" value="' + esc(db.getAttribute('data-disp')) + '">' +
              '<div class="field"><label>Isi Disposisi / Arahan</label><textarea name="disposisi" required></textarea></div>' +
              '<button class="btn primary" type="submit">Simpan Disposisi</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fDisp').onsubmit = function (e) {
                  e.preventDefault();
                  T('laporan.disposisi', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          });
        });
      });
    }
  });
})();
