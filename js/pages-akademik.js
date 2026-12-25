/**
 * pages-akademik.js — Jadwal, Presensi Cepat & Jurnal, Materi & Tugas, Ekskul & Projek
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  // 1. JADWAL
  Router.daftar('jadwal', {
    judul: 'Jadwal Pelajaran',
    muat: function () { return [['jadwal.list', {}], ['kelas.list', {}], ['mapel.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('jadwal.list', {}), Q('kelas.list', {}), Q('mapel.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var rows = h[0] || [], kelas = h[1] || [], mapel = h[2] || [];
        var canEdit = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Jadwal Pelajaran</h1><p>Jadwal mengajar dan belajar semester aktif.</p></div>' +
            (canEdit ? '<button class="btn primary" id="btnAddJdw">' + ikon('plus', 18) + ' Tambah Jadwal</button>' : '') +
          '</div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Hari</th><th>Jam</th><th>Kelas</th><th>Mata Pelajaran</th><th>Guru</th><th>Ruang</th></tr></thead><tbody>' +
            (rows.length ? rows.map(function (j) {
              return '<tr><td><b>' + esc(j.hari) + '</b></td><td>' + esc(j.jam_ke) + ' <small style="color:var(--muted)">(' + esc(j.jam_mulai || '') + '-' + esc(j.jam_selesai || '') + ')</small></td><td><span class="badge info">' + esc(j.kelas_nama) + '</span></td><td>' + esc(j.mapel_nama) + '</td><td>' + esc(j.guru_nama) + '</td><td>' + esc(j.ruang || '-') + '</td></tr>';
            }).join('') : '<tr><td colspan="6" class="empty-state">Belum ada jadwal.</td></tr>') +
          '</tbody></table></div></div>';
        ctx.nanti(function (root) {
          var b = root.querySelector('#btnAddJdw');
          if (b) b.onclick = function () {
            UI.modal('Tambah Jadwal', '<form id="fJdw">' +
              '<div class="grid-2"><div class="field"><label>Hari</label><select name="hari"><option>Senin</option><option>Selasa</option><option>Rabu</option><option>Kamis</option><option>Jumat</option><option>Sabtu</option></select></div>' +
              '<div class="field"><label>Jam Ke</label><input name="jam_ke" placeholder="1-2" required></div></div>' +
              '<div class="grid-2"><div class="field"><label>Kelas</label><select name="kelas_id">' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Mapel</label><select name="mapel_id">' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') + '</select></div></div>' +
              '<div class="grid-3"><div class="field"><label>Mulai</label><input name="jam_mulai" placeholder="07:00"></div><div class="field"><label>Selesai</label><input name="jam_selesai" placeholder="08:30"></div><div class="field"><label>Ruang</label><input name="ruang" placeholder="R.101"></div></div>' +
              '<button class="btn primary" type="submit">Simpan Jadwal</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fJdw').onsubmit = function (e) {
                  e.preventDefault();
                  T('jadwal.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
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

  // 2. PRESENSI & JURNAL (< 2 menit per kelas, default semua Hadir!)
  Router.daftar('presensi', {
    judul: 'Presensi & Jurnal',
    muat: function () { return [['presensi.list', {}], ['jurnal.list', {}], ['kelas.list', {}], ['mapel.list', {}]]; },
    render: function (ctx) {
      var tab = (window.HST.presTab = window.HST.presTab || 'presensi');
      return Promise.all([Q('presensi.list', {}), Q('jurnal.list', {}), Q('kelas.list', {}), Q('mapel.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var list = h[0] || [], jurnals = h[1] || [], kelas = h[2] || [], mapel = h[3] || [];
        var canInput = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas']);
        var canSupervisi = Sesi.punyaPeran(['operator', 'admin', 'kepsek']);
        var showJurnal = !Sesi.punyaPeran(['siswa', 'ortu']);

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Presensi & Jurnal Mengajar</h1><p>Semua siswa otomatis Hadir — cukup ubah siswa yang Sakit, Izin, Alfa, atau Dispensasi.</p></div>' +
            '<div class="row">' +
              (showJurnal && tab === 'jurnal' ? '<button class="btn soft" id="btnPrintJrn">' + ikon('printer', 16) + ' Cetak Rekap Agenda</button>' : '') +
              (canInput ? '<button class="btn primary" id="btnIsiPres">' + ikon('plus', 18) + ' Isi Presensi & Jurnal</button>' : '') +
            '</div>' +
          '</div>' +
          (showJurnal ? '<div class="tabs no-print">' +
            '<button class="tab-btn ' + (tab === 'presensi' ? 'active' : '') + '" data-tab="presensi">Sesi Presensi (' + list.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'jurnal' ? 'active' : '') + '" data-tab="jurnal">Agenda & Verifikasi Jurnal (' + jurnals.length + ')</button>' +
          '</div>' : '') +
          '<div id="presBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (tb) {
            tb.onclick = function () { window.HST.presTab = tb.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#presBody');

          if (!showJurnal || tab === 'presensi') {
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Jam</th><th>Kelas</th><th>Mapel</th><th>Status / Tidak Hadir</th><th>Jurnal</th></tr></thead><tbody>' +
              (list.length ? list.map(function (s) {
                var th = s.tidak_hadir || [];
                var statusTxt = s.status_siswa
                  ? '<span class="badge ' + (s.status_siswa === 'Hadir' ? 'hadir' : 'alfa') + '">' + esc(s.status_siswa) + '</span>'
                  : (th.length ? th.map(function (x) { return '<span class="badge ' + (x.status === 'Alfa' ? 'alfa' : 'izin') + '">' + esc((x.nama || x.siswa_id) + ': ' + x.status) + '</span>'; }).join(' ') : '<span class="badge hadir">Semua Hadir</span>');
                return '<tr><td>' + UI.tglIndo(s.tanggal) + '</td><td>' + esc(s.jam_ke) + '</td><td><b>' + esc(s.kelas_nama) + '</b></td><td>' + esc(s.mapel_nama) + '</td><td>' + statusTxt + '</td><td>' + (s.jurnal ? esc(s.jurnal.materi) : '<span class="badge gray">Belum diisi</span>') + '</td></tr>';
              }).join('') : '<tr><td colspan="6" class="empty-state">Belum ada sesi presensi tercatat.</td></tr>') +
            '</tbody></table></div></div>';
          } else {
            var st = (Sesi.boot && Sesi.boot.settingsPublik) || {};
            var kop = String(st.RAPOR_KOP || 'SMAN 1 MOJOSARI').replace(/\n/g, '<br>');
            body.innerHTML = '<div class="card"><div class="print-only" style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:14px"><b>' + kop + '</b><div style="margin-top:6px;font-size:1.05rem"><b>BUKU AGENDA & REKAPITULASI JURNAL MENGAJAR GURU</b></div></div>' +
              '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Jam</th><th>Kelas & Mapel</th><th>Guru</th><th>Materi & Capaian</th><th>Presensi</th><th>Supervisi</th>' + (canSupervisi ? '<th class="no-print">Aksi</th>' : '') + '</tr></thead><tbody>' +
              (jurnals.length ? jurnals.map(function (j) {
                var sup = j.status_supervisi || 'Menunggu';
                var supCls = sup === 'Terverifikasi' ? 'ok' : (sup === 'Perlu Revisi' ? 'bad' : 'warn');
                return '<tr><td>' + UI.tglIndo(j.tanggal) + '</td><td>' + esc(j.jam_ke || '-') + '</td><td><b>' + esc(j.kelas_nama) + '</b><br><small>' + esc(j.mapel_nama) + '</small></td><td>' + esc(j.guru_nama) + '</td>' +
                  '<td><b>' + esc(j.materi) + '</b>' + (j.capaian ? '<br><small style="color:var(--muted)">' + esc(j.capaian) + '</small>' : '') + '</td>' +
                  '<td>' + (j.jumlah_tidak_hadir ? '<span class="badge warn">' + j.jumlah_tidak_hadir + ' Tidak Hadir</span>' : '<span class="badge hadir">100% Hadir</span>') + '</td>' +
                  '<td><span class="badge ' + supCls + '">' + esc(sup) + '</span>' + (j.supervisor_nama ? '<br><small style="color:var(--muted)">' + esc(j.supervisor_nama) + '</small>' : '') + '</td>' +
                  (canSupervisi ? '<td class="no-print">' + (sup !== 'Terverifikasi' ? '<button class="btn sm primary" data-verj="' + esc(j.id) + '" data-st="Terverifikasi">Verifikasi</button>' : '<span style="color:var(--muted);font-size:0.78rem">Disahkan</span>') + '</td>' : '') + '</tr>';
              }).join('') : '<tr><td colspan="8" class="empty-state">Belum ada jurnal mengajar.</td></tr>') +
            '</tbody></table></div></div>';

            var bp = root.querySelector('#btnPrintJrn');
            if (bp) bp.onclick = function () { window.print(); };
            body.addEventListener('click', function (ev) {
              var vb = ev.target.closest('[data-verj]');
              if (!vb) return;
              T('jurnal.verifikasi', { id: vb.getAttribute('data-verj'), status: vb.getAttribute('data-st') }).then(function (r) {
                UI.toast(r.pesan, 'ok'); Router.muatUlang();
              }).catch(function (er) { UI.toast(er.message, 'bad'); });
            });
          }
          var b = root.querySelector('#btnIsiPres');
          if (!b) return;
          b.onclick = function () {
            if (!kelas.length) { UI.toast('Tambahkan kelas terlebih dahulu.', 'bad'); return; }
            UI.modal('Isi Presensi & Jurnal Kelas', '<form id="fPres">' +
              '<div class="grid-2"><div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '" required></div>' +
              '<div class="field"><label>Jam Ke</label><input name="jam_ke" value="1-2" required></div></div>' +
              '<div class="grid-2"><div class="field"><label>Kelas</label><select name="kelas_id" id="prKelas">' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Mata Pelajaran</label><select name="mapel_id"><option value="HARIAN">Presensi Harian (Wali Kelas)</option>' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') + '</select></div></div>' +
              '<div id="prSiswaBox" class="alert info">Memuat daftar siswa…</div>' +
              '<div class="field"><label>Materi Jurnal Mengajar</label><input name="materi" placeholder="Contoh: Fungsi Kuadrat & Grafik"></div>' +
              '<div class="field"><label>Capaian / Catatan</label><textarea name="capaian" placeholder="Opsional: ringkasan ketercapaian pembelajaran"></textarea></div>' +
              '<label style="display:flex;align-items:center;gap:8px;margin-bottom:14px;font-size:0.88rem"><input type="checkbox" name="kirim_wa" value="1"> Kirim notifikasi WhatsApp ke Orang Tua jika ada siswa tidak hadir</label>' +
              '<button class="btn primary" type="submit">Simpan Presensi & Jurnal</button></form>', {
              wide: true,
              onOpen: function (m, tutup) {
                var statusMap = {};
                var loadSiswa = function (kid) {
                  var box = m.querySelector('#prSiswaBox');
                  box.className = '';
                  box.innerHTML = 'Memuat siswa…';
                  Q('siswa.list', { kelas_id: kid }).then(function (sList) {
                    statusMap = {};
                    if (!sList || !sList.length) { box.innerHTML = '<div class="alert warn">Belum ada siswa di kelas ini.</div>'; return; }
                    box.innerHTML = '<div class="tbl-wrap" style="margin-bottom:12px"><table class="tbl"><thead><tr><th>Siswa</th><th>Status Kehadiran</th></tr></thead><tbody>' +
                      sList.map(function (s) {
                        statusMap[s.id] = { nama: s.nama, status: 'Hadir' };
                        return '<tr><td><b>' + esc(s.nama) + '</b><br><small style="color:var(--muted)">NIS ' + esc(s.nis) + '</small></td>' +
                          '<td><div class="pres-group" data-sid="' + esc(s.id) + '">' +
                            ['Hadir', 'Sakit', 'Izin', 'Alfa', 'Dispensasi'].map(function (st) {
                              return '<button type="button" class="pres-btn ' + (st === 'Hadir' ? 'active' : '') + '" data-st="' + st + '">' + st + '</button>';
                            }).join('') + '</div></td></tr>';
                      }).join('') + '</tbody></table></div>';
                    box.onclick = function (ev) {
                      var bt = ev.target.closest('.pres-btn'); if (!bt) return;
                      var grp = bt.closest('.pres-group'), sid = grp.getAttribute('data-sid');
                      grp.querySelectorAll('.pres-btn').forEach(function (x) { x.classList.remove('active'); });
                      bt.classList.add('active');
                      statusMap[sid].status = bt.getAttribute('data-st');
                    };
                  });
                };
                var selK = m.querySelector('#prKelas');
                selK.onchange = function () { loadSiswa(selK.value); };
                loadSiswa(selK.value);

                m.querySelector('#fPres').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = Object.fromEntries(new FormData(e.target));
                  fd.kirim_wa = !!e.target.querySelector('[name="kirim_wa"]').checked;
                  fd.tidak_hadir = Object.keys(statusMap).filter(function (id) { return statusMap[id].status !== 'Hadir'; })
                    .map(function (id) { return { siswa_id: id, nama: statusMap[id].nama, status: statusMap[id].status }; });
                  T('presensi.save', fd).then(function (r) {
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

  // 3. MATERI & TUGAS
  Router.daftar('materi', {
    judul: 'Materi & Tugas',
    muat: function () { return [['materi.list', {}], ['tugas.list', {}], ['kelas.list', {}], ['mapel.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('materi.list', {}), Q('tugas.list', {}), Q('kelas.list', {}), Q('mapel.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var mtr = h[0] || [], tgs = h[1] || [], kelas = h[2] || [], mapel = h[3] || [];
        var canAdd = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas']);
        var isSiswa = Sesi.punyaPeran(['siswa']);

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Materi & Tugas</h1><p>Materi ajar (tautan YouTube/berkas) serta pengumpulan tugas berbatas waktu.</p></div>' +
            (canAdd ? '<div class="row"><button class="btn soft" id="btnAddMtr">' + ikon('plus', 18) + ' Materi</button><button class="btn primary" id="btnAddTgs">' + ikon('plus', 18) + ' Tugas</button></div>' : '') +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="card"><div class="card-h"><h3>Materi Pembelajaran</h3></div>' +
              (mtr.length ? mtr.map(function (m) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">' +
                  '<div class="row" style="justify-content:space-between"><b>' + esc(m.judul) + '</b><span class="badge info">' + esc(m.mapel_nama) + '</span></div>' +
                  '<p style="margin:6px 0;font-size:0.88rem;color:var(--muted)">' + esc(m.deskripsi || '') + '</p>' +
                  '<div class="row"><span class="badge gray">' + esc(m.kelas_nama) + '</span>' +
                  (m.youtube_url ? '<a class="btn sm soft" href="' + esc(m.youtube_url) + '" target="_blank" rel="noopener">Tonton Video ↗</a>' : '') + '</div></div>';
              }).join('') : '<div class="empty-state">Belum ada materi.</div>') +
            '</div>' +
            '<div class="card"><div class="card-h"><h3>Daftar Tugas</h3></div>' +
              (tgs.length ? tgs.map(function (t) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">' +
                  '<div class="row" style="justify-content:space-between"><b>' + esc(t.judul) + '</b><span class="badge warn">Tenggat ' + UI.tglIndo(t.tenggat) + '</span></div>' +
                  '<p style="margin:6px 0;font-size:0.88rem;color:var(--muted)">' + esc(t.instruksi || '') + '</p>' +
                  '<div class="row" style="justify-content:space-between"><span class="badge gray">' + esc(t.kelas_nama + ' · ' + t.mapel_nama) + '</span>' +
                  (isSiswa
                    ? '<button class="btn sm primary" data-kumpul="' + esc(t.id) + '">' + (t.pengumpulan_saya ? 'Kirim Ulang' : 'Kumpulkan') + '</button>'
                    : '<span class="badge ok">' + (t.jumlah_kumpul || 0) + ' terkumpul</span>') + '</div></div>';
              }).join('') : '<div class="empty-state">Belum ada tugas.</div>') +
            '</div>' +
          '</div>';

        ctx.nanti(function (root) {
          var bm = root.querySelector('#btnAddMtr');
          if (bm) bm.onclick = function () {
            UI.modal('Tambah Materi', '<form id="fMtr">' +
              '<div class="field"><label>Judul Materi</label><input name="judul" required></div>' +
              '<div class="grid-2"><div class="field"><label>Kelas</label><select name="kelas_id">' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Mapel</label><select name="mapel_id">' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') + '</select></div></div>' +
              '<div class="field"><label>Deskripsi</label><textarea name="deskripsi"></textarea></div>' +
              '<div class="field"><label>Tautan YouTube (opsional)</label><input name="youtube_url" placeholder="https://www.youtube.com/watch?v=..."></div>' +
              '<button class="btn primary" type="submit">Simpan Materi</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fMtr').onsubmit = function (e) {
                  e.preventDefault();
                  T('materi.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
          var bt = root.querySelector('#btnAddTgs');
          if (bt) bt.onclick = function () {
            UI.modal('Buat Tugas Baru', '<form id="fTgs">' +
              '<div class="field"><label>Judul Tugas</label><input name="judul" required></div>' +
              '<div class="grid-3"><div class="field"><label>Kelas</label><select name="kelas_id">' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Mapel</label><select name="mapel_id">' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Tenggat</label><input type="date" name="tenggat" required></div></div>' +
              '<div class="field"><label>Instruksi</label><textarea name="instruksi"></textarea></div>' +
              '<button class="btn primary" type="submit">Terbitkan Tugas</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fTgs').onsubmit = function (e) {
                  e.preventDefault();
                  T('tugas.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
          root.addEventListener('click', function (ev) {
            var kBtn = ev.target.closest('[data-kumpul]');
            if (!kBtn) return;
            var tid = kBtn.getAttribute('data-kumpul');
            UI.modal('Kumpulkan Tugas', '<form id="fKmp">' +
              '<input type="hidden" name="tugas_id" value="' + esc(tid) + '">' +
              '<div class="field"><label>Tautan Jawaban (Google Drive / Docs)</label><input name="tautan" placeholder="https://..."></div>' +
              '<div class="field"><label>Catatan</label><textarea name="catatan" placeholder="Catatan singkat untuk guru"></textarea></div>' +
              '<button class="btn primary" type="submit">Kirim Tugas</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fKmp').onsubmit = function (e) {
                  e.preventDefault();
                  T('pengumpulan.submit', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          });
        });
      });
    }
  });

  // 4. EKSKUL & PROJEK
  Router.daftar('ekskul', {
    judul: 'Ekskul & Projek',
    muat: function () { return [['ekskul.list', {}], ['projek.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('ekskul.list', {}), Q('projek.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var eks = h[0] || [], prj = h[1] || [];
        var isSiswa = Sesi.punyaPeran(['siswa']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Ekstrakurikuler & Projek Kokurikuler</h1><p>Pengembangan bakat, minat, dan projek lintas mata pelajaran.</p></div></div>' +
          '<div class="grid-2">' +
            '<div class="card"><div class="card-h"><h3>Ekstrakurikuler</h3></div>' +
              (eks.length ? eks.map(function (e) {
                return '<div class="lb-item" style="margin-bottom:8px"><div class="lb-rank" style="background:var(--pink-soft);color:#9C224E">★</div>' +
                  '<div class="info"><b>' + esc(e.nama) + '</b><span>' + esc(e.hari + ' ' + e.jam) + ' · Pembina: ' + esc(e.pembina_nama) + '</span></div>' +
                  (isSiswa ? '<button class="btn sm soft" data-daftar="' + esc(e.id) + '">Daftar</button>' : '<span class="badge info">' + (e.anggota || []).length + ' anggota</span>') + '</div>';
              }).join('') : '<div class="empty-state">Belum ada ekskul.</div>') +
            '</div>' +
            '<div class="card"><div class="card-h"><h3>Projek Kokurikuler</h3></div>' +
              (prj.length ? prj.map(function (p) {
                return '<div style="padding:10px 0;border-bottom:1px solid var(--line)"><b>' + esc(p.nama) + '</b> <span class="badge info">Fase ' + esc(p.fase) + '</span><div style="font-size:0.84rem;color:var(--muted)">Tema: ' + esc(p.tema) + ' · ' + esc(p.deskripsi) + '</div></div>';
              }).join('') : '<div class="empty-state">Belum ada projek.</div>') +
            '</div>' +
          '</div>';
      });
    },
    bind: function (el) {
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-daftar]');
        if (!b) return;
        T('ekskul.daftar', { id: b.getAttribute('data-daftar') }).then(function (r) {
          UI.toast(r.pesan, 'ok'); Router.muatUlang();
        }).catch(function (er) { UI.toast(er.message, 'bad'); });
      });
    }
  });
})();
