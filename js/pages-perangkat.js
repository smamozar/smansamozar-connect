/**
 * pages-perangkat.js — Modul Tujuan Pembelajaran (TP), Prota & Promes Otomatis dari Jadwal, Dokumen Perangkat Ajar
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  function filterMapelDiampu(kelas, mapel) {
    if (Sesi.punyaPeran(['operator', 'admin', 'kepsek'])) return { kelas: kelas, mapel: mapel };
    var p = (Sesi.boot && Sesi.boot.penugasan) || [];
    var kIds = {}, mIds = {};
    p.forEach(function (x) {
      if (x.kelas_id) kIds[x.kelas_id] = true;
      if (x.mapel_id) mIds[x.mapel_id] = true;
    });
    return {
      kelas: kelas.filter(function (k) { return kIds[k.id]; }),
      mapel: mapel.filter(function (m) { return mIds[m.id]; })
    };
  }

  Router.daftar('tp', {
    judul: 'TP & Perangkat Ajar',
    muat: function () { return [['tp.list', {}], ['perangkat.list', {}], ['kelas.list', {}], ['mapel.list', {}]]; },
    render: function (ctx) {
      var tab = (window.HST.tpTab = window.HST.tpTab || 'tp');
      return Promise.all([Q('tp.list', {}), Q('perangkat.list', {}), Q('kelas.list', {}), Q('mapel.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var tps = h[0] || [], perangkats = h[1] || [], allKelas = h[2] || [], allMapel = h[3] || [];
        var diampu = filterMapelDiampu(allKelas, allMapel);
        var kelas = diampu.kelas, mapel = diampu.mapel;
        var canEdit = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas']);

        var curMpl = (window.HST.tpMapel = (window.HST.tpMapel && mapel.some(function (m) { return m.id === window.HST.tpMapel; })) ? window.HST.tpMapel : (mapel[0] ? mapel[0].id : ''));
        var curKls = (window.HST.tpKelas = (window.HST.tpKelas && kelas.some(function (k) { return k.id === window.HST.tpKelas; })) ? window.HST.tpKelas : (kelas[0] ? kelas[0].id : ''));

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>TP &amp; Perangkat Ajar</h1><p>Kelola Tujuan Pembelajaran, Program Tahunan &amp; Semester otomatis dari Jadwal, serta Dokumen Perangkat.</p></div></div>' +
          '<div class="tabs no-print">' +
            '<button class="tab-btn ' + (tab === 'tp' ? 'active' : '') + '" data-tab="tp">Tujuan Pembelajaran</button>' +
            '<button class="tab-btn ' + (tab === 'promes' ? 'active' : '') + '" data-tab="promes">Prota &amp; Promes</button>' +
            '<button class="tab-btn ' + (tab === 'dok' ? 'active' : '') + '" data-tab="dok">Dokumen Perangkat</button>' +
          '</div><div id="tpBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.tpTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#tpBody');

          // ---------------- TAB 1: TUJUAN PEMBELAJARAN ----------------
          if (tab === 'tp') {
            var filteredTp = curMpl ? tps.filter(function (x) { return x.mapel_id === curMpl; }) : tps;
            body.innerHTML =
              '<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between">' +
                '<select id="tpSelMpl" style="min-width:240px;padding:10px 14px;border:1.5px solid var(--line);border-radius:999px;background:#fff">' +
                  (mapel.length ? mapel.map(function (m) { return '<option value="' + esc(m.id) + '" ' + (m.id === curMpl ? 'selected' : '') + '>' + esc(m.nama) + '</option>'; }).join('') : '<option value="">Belum ada mapel penugasan</option>') +
                '</select>' +
                (canEdit ? '<div class="row">' +
                  '<button class="btn primary" id="btnAddTp">' + ikon('plus', 16) + ' TP</button>' +
                  '<label class="btn soft" style="margin:0">' + ikon('upload', 16) + ' Impor CSV/Excel<input type="file" id="inCsvTp" accept=".csv,.txt" hidden></label>' +
                  '<button class="btn sm" id="btnTplTp">' + ikon('download', 15) + ' Template CSV</button>' +
                '</div>' : '') +
              '</div><div id="impTpOut" style="margin-top:10px"></div></div>' +
              (filteredTp.length ? '<div style="display:grid;gap:10px">' + filteredTp.map(function (t) {
                return '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px">' +
                  '<div class="row" style="gap:14px;flex:1;min-width:0">' +
                    '<div class="lb-rank" style="background:var(--primary-soft);color:var(--primary);width:auto;padding:0 12px;height:36px;border-radius:10px">' + esc(t.kode) + '</div>' +
                    '<div style="min-width:0;flex:1"><b>' + esc(t.deskripsi) + '</b><div style="font-size:0.8rem;color:var(--muted)">' + esc(t.fase || 'Fase E') + ' · Semester ' + esc(t.semester || '(aktif)') + (t.jp ? ' · ' + esc(t.jp) + ' JP' : '') + '</div></div>' +
                  '</div>' +
                  (canEdit ? '<div class="row"><button class="btn sm" data-edtp="' + esc(t.id) + '" title="Edit TP">' + ikon('edit', 15) + '</button><button class="btn sm" style="color:var(--logo-red)" data-deltp="' + esc(t.id) + '" title="Hapus TP">' + ikon('trash', 15) + '</button></div>' : '') +
                '</div>';
              }).join('') + '</div>' : '<div class="card empty-state">Belum ada Tujuan Pembelajaran untuk mata pelajaran ini.</div>');

            var selM = body.querySelector('#tpSelMpl');
            if (selM) selM.onchange = function () { window.HST.tpMapel = selM.value; Router.tampilkan('muatUlang'); };

            var openTpModal = function (t) {
              UI.modal(t ? 'Edit Tujuan Pembelajaran' : 'Tambah Tujuan Pembelajaran', '<form id="fTp">' +
                (t ? '<input type="hidden" name="id" value="' + esc(t.id) + '">' : '') +
                '<div class="grid-2"><div class="field"><label>Mata Pelajaran</label><select name="mapel_id">' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '" ' + ((t ? t.mapel_id : curMpl) === m.id ? 'selected' : '') + '>' + esc(m.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Kode TP *</label><input name="kode" value="' + esc(t ? t.kode : '') + '" placeholder="Misal: 2.1" required></div></div>' +
                '<div class="grid-3"><div class="field"><label>Fase / Tingkat</label><input name="fase" value="' + esc(t ? t.fase : 'Fase E') + '"></div>' +
                '<div class="field"><label>Semester</label><select name="semester"><option value="(aktif)" ' + (!t || t.semester === '(aktif)' ? 'selected' : '') + '>(aktif)</option><option value="Ganjil" ' + (t && t.semester === 'Ganjil' ? 'selected' : '') + '>Ganjil</option><option value="Genap" ' + (t && t.semester === 'Genap' ? 'selected' : '') + '>Genap</option></select></div>' +
                '<div class="field"><label>Alokasi JP (opsional)</label><input type="number" min="0" name="jp" value="' + esc(t ? t.jp : '') + '"></div></div>' +
                '<div class="field"><label>Deskripsi Tujuan Pembelajaran *</label><textarea name="deskripsi" required>' + esc(t ? t.deskripsi : '') + '</textarea></div>' +
                '<button class="btn primary" type="submit">Simpan TP</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fTp').onsubmit = function (e) {
                    e.preventDefault();
                    T('tp.save', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                }
              });
            };
            var ba = body.querySelector('#btnAddTp'); if (ba) ba.onclick = function () { openTpModal(null); };
            var bt = body.querySelector('#btnTplTp');
            if (bt) bt.onclick = function () {
              UI.exportCsv('template-tujuan-pembelajaran.csv', ['kode', 'fase', 'deskripsi', 'semester', 'jp'], [
                { kode: '1.1', fase: 'Fase E', deskripsi: 'Menganalisis besaran fisika dan pengukuran dalam kehidupan sehari-hari', semester: 'Ganjil', jp: '6' },
                { kode: '1.2', fase: 'Fase E', deskripsi: 'Menerapkan konsep gerak lurus beraturan dan berubah beraturan', semester: 'Ganjil', jp: '6' }
              ]);
            };
            var ci = body.querySelector('#inCsvTp');
            if (ci) ci.onchange = function (ev) {
              var f = ev.target.files[0]; if (!f) return;
              var rd = new FileReader();
              rd.onload = function () {
                var rows = UI.parseCsv(rd.result);
                if (!rows.length) { UI.toast('Berkas CSV kosong.', 'bad'); return; }
                T('tp.importCsv', { mapel_id: curMpl, rows: rows, dryRun: true }).then(function (r) {
                  var out = body.querySelector('#impTpOut');
                  out.innerHTML = '<div class="alert info">Pratinjau Impor TP: <b>' + r.tambah + '</b> TP siap diimpor, <b>' + (r.ditolak || []).length + '</b> ditolak. ' +
                    (r.tambah ? '<button class="btn sm primary" id="btnGoTp" style="margin-left:8px">Impor Sekarang</button>' : '') + '</div>';
                  var go = out.querySelector('#btnGoTp');
                  if (go) go.onclick = function () {
                    T('tp.importCsv', { mapel_id: curMpl, rows: rows, dryRun: false }).then(function () { UI.toast('Impor TP berhasil!', 'ok'); Router.muatUlang(); });
                  };
                }).catch(function (er) { UI.toast(er.message, 'bad'); });
              };
              rd.readAsText(f);
            };
            body.addEventListener('click', function (ev) {
              var ed = ev.target.closest('[data-edtp]');
              if (ed) { openTpModal(tps.filter(function (x) { return x.id === ed.getAttribute('data-edtp'); })[0]); return; }
              var dl = ev.target.closest('[data-deltp]');
              if (dl) {
                if (!confirm('Hapus Tujuan Pembelajaran ini?')) return;
                T('tp.delete', { id: dl.getAttribute('data-deltp') }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
              }
            });
          }

          // ---------------- TAB 2: PROTA & PROMES OTOMATIS DARI JADWAL ----------------
          if (tab === 'promes') {
            body.innerHTML =
              '<div class="card no-print" style="margin-bottom:14px"><div class="grid-2">' +
                '<div class="field" style="margin:0"><label>Rombel</label><select id="pmKls">' + (kelas.length ? kelas.map(function (k) { return '<option value="' + esc(k.id) + '" ' + (k.id === curKls ? 'selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') : '<option value="">Belum ada penugasan</option>') + '</select></div>' +
                '<div class="field" style="margin:0"><label>Mata Pelajaran</label><select id="pmMpl">' + (mapel.length ? mapel.map(function (m) { return '<option value="' + esc(m.id) + '" ' + (m.id === curMpl ? 'selected' : '') + '>' + esc(m.nama) + '</option>'; }).join('') : '<option value="">Belum ada penugasan</option>') + '</select></div>' +
              '</div></div><div id="pmOut">Memuat Prota &amp; Promes…</div>';

            var drawPromes = function () {
              var kid = body.querySelector('#pmKls').value, mid = body.querySelector('#pmMpl').value;
              window.HST.tpKelas = kid; window.HST.tpMapel = mid;
              if (!kid || !mid) { body.querySelector('#pmOut').innerHTML = '<div class="alert warn">Belum ada kelas/mapel pada penugasan Anda.</div>'; return; }
              Q('tp.promesData', { kelas_id: kid, mapel_id: mid }).then(function (d) {
                var kNama = (kelas.filter(function (k) { return k.id === kid; })[0] || {}).nama || '-';
                var mNama = (mapel.filter(function (m) { return m.id === mid; })[0] || {}).nama || '-';
                var bulan = d.semester === 'Genap'
                  ? [{ n: 'Januari', w: 4 }, { n: 'Februari', w: 4 }, { n: 'Maret', w: 4 }, { n: 'April', w: 4 }, { n: 'Mei', w: 4 }, { n: 'Juni', w: 2 }]
                  : [{ n: 'Juli', w: 3 }, { n: 'Agustus', w: 5 }, { n: 'September', w: 4 }, { n: 'Oktober', w: 4 }, { n: 'November', w: 5 }, { n: 'Desember', w: 2 }];
                var totalMinggu = bulan.reduce(function (a, b) { return a + b.w; }, 0);
                var items = d.items || [];
                var autoJp = items.length ? Math.max(1, Math.floor(d.jpEfektif / items.length)) : 0;

                // Distribusikan TP ke minggu efektif secara berurutan
                var cursor = 0;
                var promesRows = items.map(function (it, idx) {
                  var jpUse = Number(it.jp) > 0 ? Number(it.jp) : autoJp;
                  var needWeeks = Math.max(1, Math.ceil(jpUse / Math.max(1, d.jpPerMinggu)));
                  var start = cursor, end = Math.min(totalMinggu - 1, cursor + needWeeks - 1);
                  cursor = end + 1;
                  var cells = '';
                  for (var wi = 0; wi < totalMinggu; wi++) {
                    var on = wi >= start && wi <= end;
                    cells += '<td style="text-align:center;font-weight:700;' + (on ? 'background:#DCEEFF;color:#0B6BF2' : '') + '">' + (on ? d.jpPerMinggu : '') + '</td>';
                  }
                  return '<tr><td style="text-align:center">' + (idx + 1) + '</td><td><b>' + esc(it.kode) + '</b> — ' + esc(it.deskripsi) + '</td><td style="text-align:center"><b>' + jpUse + '</b></td>' + cells + '</tr>';
                }).join('');

                body.querySelector('#pmOut').innerHTML =
                  '<div class="stats-row no-print" style="margin-bottom:14px">' +
                    '<div class="stat"><div class="lbl">JP per minggu</div><div class="val" style="color:var(--logo-green)">' + d.jpPerMinggu + ' JP</div><small style="color:var(--muted)">dari jadwal ' + esc(kNama) + ' (' + d.dariJadwalCount + ' entri)</small></div>' +
                    '<div class="stat"><div class="lbl">Minggu efektif</div><div class="val" style="color:var(--primary)">' + d.mingguEfektif + ' minggu</div><small style="color:var(--muted)">semester ' + esc(d.semester) + '</small></div>' +
                    '<div class="stat"><div class="lbl">JP efektif semester</div><div class="val">' + d.jpEfektif + ' JP</div><small style="color:var(--muted)">' + d.jpPerMinggu + ' × ' + d.mingguEfektif + ' minggu</small></div>' +
                    '<div class="stat"><div class="lbl">Cadangan</div><div class="val" style="color:var(--purple-ink)">' + d.cadangan + ' JP</div><small style="color:var(--muted)">belum terpakai TP</small></div>' +
                  '</div>' +
                  '<div class="card no-print" style="margin-bottom:14px">' +
                    '<div class="card-h"><h3>Alokasi JP per TP</h3>' + (canEdit ? '<button class="btn primary sm" id="btnSaveAlok">Simpan Alokasi</button>' : '') + '</div>' +
                    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kode</th><th>Tujuan Pembelajaran</th><th>Semester</th><th>JP</th></tr></thead><tbody>' +
                      (items.length ? items.map(function (it) {
                        return '<tr data-tpid="' + esc(it.tp_id) + '"><td><b>' + esc(it.kode) + '</b></td><td>' + esc(it.deskripsi) + '</td>' +
                          '<td style="width:140px"><select class="al-sem" style="width:100%;padding:6px;border:1px solid var(--line);border-radius:8px"><option value="(aktif)" ' + (it.semester === '(aktif)' ? 'selected' : '') + '>(aktif)</option><option value="Ganjil" ' + (it.semester === 'Ganjil' ? 'selected' : '') + '>Ganjil</option><option value="Genap" ' + (it.semester === 'Genap' ? 'selected' : '') + '>Genap</option></select></td>' +
                          '<td style="width:110px"><input type="number" min="0" class="al-jp" value="' + esc(it.jp) + '" placeholder="auto" style="width:100%;padding:6px;border:1px solid var(--line);border-radius:8px"></td></tr>';
                      }).join('') : '<tr><td colspan="4" class="empty-state">Tambahkan Tujuan Pembelajaran di tab pertama dahulu.</td></tr>') +
                    '</tbody></table></div></div>' +
                  '<div class="card">' +
                    '<div class="card-h no-print"><h3>Program Semester &amp; Program Tahunan</h3><div class="row">' +
                      '<button class="btn sm soft" onclick="window.print()">' + ikon('printer', 15) + ' Cetak Prota / Promes</button>' +
                      '<button class="btn sm soft" id="btnExpPromes">' + ikon('download', 15) + ' Excel (CSV)</button></div></div>' +
                    '<div class="rapor-sheet" style="padding:18px">' +
                      '<h3 style="text-align:center;margin:0 0 10px">PROGRAM SEMESTER &amp; PROGRAM TAHUNAN</h3>' +
                      '<div style="font-size:13px;margin-bottom:10px"><b>Mata Pelajaran:</b> ' + esc(mNama) + ' · <b>Rombel:</b> ' + esc(kNama) + ' · <b>Semester / TA:</b> ' + esc(d.semester + ' ' + d.tahunAjaran) + ' · <b>JP/Minggu:</b> ' + d.jpPerMinggu + ' JP</div>' +
                      '<div style="overflow-x:auto"><table class="rapor-tbl" style="font-size:12px"><thead><tr><th rowspan="2">No</th><th rowspan="2">Tujuan Pembelajaran</th><th rowspan="2">JP</th>' +
                        bulan.map(function (b) { return '<th colspan="' + b.w + '" style="text-align:center">' + b.n + '</th>'; }).join('') +
                      '</tr><tr>' + bulan.map(function (b) { var s = ''; for (var i = 1; i <= b.w; i++) s += '<th style="text-align:center">' + i + '</th>'; return s; }).join('') + '</tr></thead>' +
                      '<tbody>' + (promesRows || '<tr><td colspan="' + (3 + totalMinggu) + '" style="text-align:center">Belum ada TP semester ini.</td></tr>') + '</tbody></table></div>' +
                    '</div></div>';

                var bsa = body.querySelector('#btnSaveAlok');
                if (bsa) bsa.onclick = function () {
                  var arr = [];
                  body.querySelectorAll('#pmOut tr[data-tpid]').forEach(function (tr) {
                    arr.push({
                      tp_id: tr.getAttribute('data-tpid'),
                      semester: tr.querySelector('.al-sem').value,
                      jp: tr.querySelector('.al-jp').value
                    });
                  });
                  T('tp.saveAlokasi', { kelas_id: kid, mapel_id: mid, items: arr }).then(function (r) {
                    UI.toast(r.pesan, 'ok'); drawPromes();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
                var bex = body.querySelector('#btnExpPromes');
                if (bex) bex.onclick = function () {
                  UI.exportCsv('prota-promes-' + kNama + '.csv', ['Kode', 'Tujuan_Pembelajaran', 'Semester', 'JP'], items.map(function (x) {
                    return { Kode: x.kode, Tujuan_Pembelajaran: x.deskripsi, Semester: x.semester, JP: x.jp || autoJp };
                  }));
                };
              });
            };
            body.querySelector('#pmKls').onchange = drawPromes;
            body.querySelector('#pmMpl').onchange = drawPromes;
            drawPromes();
          }

          // ---------------- TAB 3: DOKUMEN PERANGKAT AJAR ----------------
          if (tab === 'dok') {
            body.innerHTML =
              '<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between">' +
                '<div style="color:var(--muted);font-size:0.88rem">Unggah atau tautkan Modul Ajar, ATP, Silabus, dan LKPD agar mudah dibuka saat supervisi.</div>' +
                (canEdit ? '<button class="btn primary" id="btnAddDok">' + ikon('plus', 16) + ' Dokumen</button>' : '') +
              '</div></div>' +
              '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Jenis</th><th>Judul Perangkat</th><th>Mapel &amp; Kelas</th><th>Berkas / Tautan</th>' + (canEdit ? '<th>Aksi</th>' : '') + '</tr></thead><tbody>' +
                (perangkats.length ? perangkats.map(function (p) {
                  var url = p.tautan || (p.file_id ? 'https://drive.google.com/file/d/' + p.file_id + '/view' : '');
                  return '<tr><td><span class="badge info">' + esc(p.jenis) + '</span></td><td><b>' + esc(p.judul) + '</b><br><small style="color:var(--muted)">' + esc(p.keterangan || '') + '</small></td>' +
                    '<td>' + esc(p.mapel_nama) + '<br><small style="color:var(--muted)">' + esc(p.kelas_nama) + '</small></td>' +
                    '<td>' + (url ? '<a class="btn sm soft" href="' + esc(url) + '" target="_blank" rel="noopener">Buka ↗</a>' : '-') + '</td>' +
                    (canEdit ? '<td><div class="row"><button class="btn sm" data-eddk="' + esc(p.id) + '">' + ikon('edit', 14) + '</button><button class="btn sm" style="color:var(--logo-red)" data-deldk="' + esc(p.id) + '">' + ikon('trash', 14) + '</button></div></td>' : '') + '</tr>';
                }).join('') : '<tr><td colspan="5" class="empty-state">Belum ada dokumen perangkat ajar.</td></tr>') +
              '</tbody></table></div></div>';

            var openDokModal = function (d) {
              UI.modal(d ? 'Edit Dokumen Perangkat' : 'Dokumen Baru', '<form id="fDok">' +
                (d ? '<input type="hidden" name="id" value="' + esc(d.id) + '">' : '') +
                '<div class="grid-2"><div class="field"><label>Jenis</label><select name="jenis"><option ' + (!d || d.jenis === 'Modul Ajar' ? 'selected' : '') + '>Modul Ajar</option><option ' + (d && d.jenis === 'ATP' ? 'selected' : '') + '>ATP</option><option ' + (d && d.jenis === 'Silabus' ? 'selected' : '') + '>Silabus</option><option ' + (d && d.jenis === 'LKPD' ? 'selected' : '') + '>LKPD</option><option ' + (d && d.jenis === 'Prota/Promes' ? 'selected' : '') + '>Prota/Promes</option></select></div>' +
                '<div class="field"><label>Mapel</label><select name="mapel_id">' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '" ' + ((d ? d.mapel_id : curMpl) === m.id ? 'selected' : '') + '>' + esc(m.nama) + '</option>'; }).join('') + '</select></div></div>' +
                '<div class="field"><label>Judul *</label><input name="judul" value="' + esc(d ? d.judul : '') + '" placeholder="mis. Modul Ajar Bab 1" required></div>' +
                '<div class="field"><label>Link dokumen (Google Drive/Docs)</label><input name="tautan" value="' + esc(d ? d.tautan : '') + '" placeholder="https://..."></div>' +
                '<div class="field"><label>Atau unggah file ke Google Drive (maks. 5 MB)</label><input type="file" id="inDokFile"></div>' +
                '<div class="grid-2"><div class="field"><label>Untuk kelas</label><select name="kelas_id"><option value="">Semua kelas</option>' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '" ' + (d && d.kelas_id === k.id ? 'selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Keterangan</label><input name="keterangan" value="' + esc(d ? d.keterangan : '') + '"></div></div>' +
                '<button class="btn primary" type="submit">Simpan</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fDok').onsubmit = function (e) {
                    e.preventDefault();
                    var btn = e.target.querySelector('[type="submit"]'); btn.disabled = true; btn.textContent = 'Menyimpan…';
                    var fd = Object.fromEntries(new FormData(e.target));
                    var f = m.querySelector('#inDokFile').files[0];
                    UI.uploadDrive(f, 'materi').then(function (up) {
                      if (up && up.file_id) { fd.file_id = up.file_id; fd.file_nama = up.file_nama; }
                      return T('perangkat.save', fd);
                    }).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) {
                      btn.disabled = false; btn.textContent = 'Simpan'; UI.toast(er.message, 'bad');
                    });
                  };
                }
              });
            };
            var bd = body.querySelector('#btnAddDok'); if (bd) bd.onclick = function () { openDokModal(null); };
            body.addEventListener('click', function (ev) {
              var ed = ev.target.closest('[data-eddk]');
              if (ed) { openDokModal(perangkats.filter(function (x) { return x.id === ed.getAttribute('data-eddk'); })[0]); return; }
              var dl = ev.target.closest('[data-deldk]');
              if (dl) {
                if (!confirm('Hapus dokumen perangkat ini?')) return;
                T('perangkat.delete', { id: dl.getAttribute('data-deldk') }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
              }
            });
          }
        });
      });
    }
  });
})();
