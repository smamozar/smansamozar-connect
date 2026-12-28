/**
 * pages-nilai.js — Buku Nilai, Leger & Pratinjau/Cetak Rapor Ber-QR HMAC
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  Router.daftar('nilai', {
    judul: 'Nilai & Rapor',
    muat: function () { return [['kelas.list', {}], ['mapel.list', {}], ['siswa.list', {}]]; },
    render: function (ctx) {
      var stTab = (window.HST.nilaiTab = window.HST.nilaiTab || (Sesi.punyaPeran(['siswa', 'ortu']) ? 'rapor' : 'input'));
      return Promise.all([
        Q('kelas.list', {}),
        Q('mapel.list', {}),
        Sesi.punyaPeran(['siswa', 'ortu']) ? Promise.resolve([]) : Q('siswa.list', {})
      ]).then(function (h) {
        if (ctx.basi()) return;
        var kelas = h[0] || [], mapel = h[1] || [], siswa = h[2] || [];
        var canInput = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas']);

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Buku Nilai, Leger & Rapor</h1><p>Formatif, Sumatif Lingkup Materi, dan SAS dengan bobot otomatis sesuai Pengaturan.</p></div></div>' +
          '<div class="tabs no-print">' +
            (canInput ? '<button class="tab-btn ' + (stTab === 'input' ? 'active' : '') + '" data-tab="input">Input Nilai</button>' : '') +
            (!Sesi.punyaPeran(['siswa', 'ortu']) ? '<button class="tab-btn ' + (stTab === 'leger' ? 'active' : '') + '" data-tab="leger">Leger Kelas</button>' : '') +
            '<button class="tab-btn ' + (stTab === 'rapor' ? 'active' : '') + '" data-tab="rapor">Pratinjau & Cetak Rapor</button>' +
          '</div>' +
          '<div id="nilaiBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.nilaiTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#nilaiBody');

          if (stTab === 'input' && canInput) {
            var klsIn = kelas, mplIn = mapel;
            if (!Sesi.punyaPeran(['operator', 'admin'])) {
              var pen = (Sesi.boot && Sesi.boot.penugasan) || [];
              var kSet = {}, mSet = {};
              pen.forEach(function (x) { if (x.kelas_id) kSet[x.kelas_id] = true; if (x.mapel_id) mSet[x.mapel_id] = true; });
              klsIn = kelas.filter(function (k) { return kSet[k.id]; });
              if (!Sesi.punyaPeran(['wali_kelas'])) mplIn = mapel.filter(function (m) { return mSet[m.id]; });
            }
            body.innerHTML = '<div class="card"><div class="grid-3">' +
              '<div class="field"><label>Kelas</label><select id="inKls">' + (klsIn.length ? klsIn.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') : '<option value="">Belum ada penugasan</option>') + '</select></div>' +
              '<div class="field"><label>Mata Pelajaran</label><select id="inMpl">' + (mplIn.length ? mplIn.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') : '<option value="">Belum ada penugasan</option>') + '</select></div>' +
              '<div class="field"><label>Jenis Nilai</label><select id="inJns"><option>Formatif</option><option selected>Sumatif</option><option>SAS</option></select></div></div>' +
              '<div id="inGrid"></div></div>';
            var drawInput = function () {
              var kid = body.querySelector('#inKls').value, mid = body.querySelector('#inMpl').value, jns = body.querySelector('#inJns').value;
              Promise.all([Q('siswa.list', { kelas_id: kid }), Q('nilai.list', { kelas_id: kid, mapel_id: mid })]).then(function (r) {
                var sList = r[0] || [], nList = r[1] || [];
                var mapN = {}; nList.forEach(function (n) { if (n.jenis === jns) mapN[n.siswa_id] = n.nilai; });
                body.querySelector('#inGrid').innerHTML =
                  '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>NIS</th><th>Nama Siswa</th><th>Nilai (0–100)</th></tr></thead><tbody>' +
                    sList.map(function (s) {
                      return '<tr><td>' + esc(s.nis) + '</td><td><b>' + esc(s.nama) + '</b></td>' +
                        '<td style="width:160px"><input type="number" step="0.01" min="0" max="100" data-sid="' + esc(s.id) + '" value="' + esc(mapN[s.id] !== undefined ? mapN[s.id] : '') + '" style="width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:10px"></td></tr>';
                    }).join('') +
                  '</tbody></table></div>' +
                  '<div class="row" style="margin-top:14px;flex-wrap:wrap">' +
                    '<button class="btn primary" id="btnSaveNilai">Simpan Semua Nilai</button>' +
                    '<button class="btn soft" id="btnTplNilai">' + ikon('download', 16) + ' Templat CSV</button>' +
                    '<label class="btn soft" style="margin:0">' + ikon('upload', 16) + ' Impor CSV/Excel<input type="file" id="inCsvNilai" accept=".csv,.txt" hidden></label>' +
                  '</div><div id="impNilaiOut" style="margin-top:10px"></div>';
                body.querySelector('#btnSaveNilai').onclick = function () {
                  var items = [];
                  body.querySelectorAll('#inGrid input[data-sid]').forEach(function (inp) {
                    if (inp.value !== '') items.push({ siswa_id: inp.getAttribute('data-sid'), kelas_id: kid, mapel_id: mid, jenis: jns, label: jns, nilai: Number(inp.value) });
                  });
                  T('nilai.saveBatch', { items: items }).then(function (res) {
                    UI.toast(res.pesan, 'ok');
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
                body.querySelector('#btnTplNilai').onclick = function () {
                  UI.exportCsv('templat-nilai.csv', ['nis', 'nama', 'nilai'], sList.map(function (s) { return { nis: s.nis, nama: s.nama, nilai: mapN[s.id] !== undefined ? mapN[s.id] : '' }; }));
                };
                body.querySelector('#inCsvNilai').onchange = function (ev) {
                  var f = ev.target.files[0]; if (!f) return;
                  var rd = new FileReader();
                  rd.onload = function () {
                    var rows = UI.parseCsv(rd.result);
                    T('nilai.importCsv', { kelas_id: kid, mapel_id: mid, jenis: jns, rows: rows, dryRun: true }).then(function (r) {
                      var out = body.querySelector('#impNilaiOut');
                      out.innerHTML = '<div class="alert info">Pratinjau Impor: <b>' + r.tambah + '</b> nilai valid, <b>' + (r.ditolak || []).length + '</b> ditolak. ' +
                        (r.tambah ? '<button class="btn sm primary" id="btnGoImpNil" style="margin-left:8px">Impor Sekarang</button>' : '') + '</div>';
                      var go = out.querySelector('#btnGoImpNil');
                      if (go) go.onclick = function () {
                        T('nilai.importCsv', { kelas_id: kid, mapel_id: mid, jenis: jns, rows: rows, dryRun: false }).then(function () {
                          UI.toast('Impor nilai berhasil!', 'ok'); drawInput();
                        }).catch(function (er) { UI.toast(er.message, 'bad'); });
                      };
                    }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                  rd.readAsText(f);
                };
              });
            };
            ['#inKls', '#inMpl', '#inJns'].forEach(function (sel) { body.querySelector(sel).onchange = drawInput; });
            drawInput();
          }

          if (stTab === 'leger') {
            var klsLg = kelas;
            if (!Sesi.punyaPeran(['operator', 'admin', 'kepsek'])) {
              var penLg = (Sesi.boot && Sesi.boot.penugasan) || [];
              var kSetLg = {}; penLg.forEach(function (x) { if (x.kelas_id) kSetLg[x.kelas_id] = true; });
              klsLg = kelas.filter(function (k) { return kSetLg[k.id]; });
            }
            body.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:14px">' +
              '<select id="lgKls" style="padding:10px 14px;border:1.5px solid var(--line);border-radius:999px;background:#fff">' + (klsLg.length ? klsLg.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') : '<option value="">Belum ada penugasan</option>') + '</select>' +
              '<button class="btn soft" id="btnExpLeger">' + ikon('download', 16) + ' Unduh CSV/Excel</button></div><div id="lgTbl">Memuat leger…</div></div>';
            var lastLeger = null;
            var drawLeger = function () {
              Q('leger.get', { kelas_id: body.querySelector('#lgKls').value }).then(function (lg) {
                lastLeger = lg;
                var mp = lg.mapelList || [];
                body.querySelector('#lgTbl').innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>NIS</th><th>Nama</th>' +
                  mp.map(function (m) { return '<th>' + esc(m.kode || m.nama) + '</th>'; }).join('') + '<th>Rata-rata</th></tr></thead><tbody>' +
                  (lg.rows || []).map(function (r) {
                    return '<tr><td>' + esc(r.nis) + '</td><td><b>' + esc(r.nama) + '</b></td>' +
                      mp.map(function (m) { var c = r.mapel[m.id] || {}; return '<td>' + (c.akhir !== null && c.akhir !== undefined ? c.akhir : '-') + '</td>'; }).join('') +
                      '<td><b>' + (r.rataRata || '-') + '</b></td></tr>';
                  }).join('') + '</tbody></table></div>';
              });
            };
            body.querySelector('#lgKls').onchange = drawLeger;
            body.querySelector('#btnExpLeger').onclick = function () {
              if (!lastLeger) return;
              var hdr = ['NIS', 'Nama'].concat(lastLeger.mapelList.map(function (m) { return m.nama; })).concat(['Rata-rata']);
              var rows = lastLeger.rows.map(function (r) {
                var o = { NIS: r.nis, Nama: r.nama, 'Rata-rata': r.rataRata || '' };
                lastLeger.mapelList.forEach(function (m) { o[m.nama] = (r.mapel[m.id] || {}).akhir || ''; });
                return o;
              });
              UI.exportCsv('leger-nilai.csv', hdr, rows);
            };
            drawLeger();
          }

          if (stTab === 'rapor') {
            var pickHtml = (!Sesi.punyaPeran(['siswa', 'ortu']) && siswa.length)
              ? '<select id="rpSiswa" style="padding:10px 14px;border:1.5px solid var(--line);border-radius:999px;background:#fff">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' (' + s.kelas_nama + ')') + '</option>'; }).join('') + '</select>'
              : '';
            body.innerHTML = '<div class="row no-print" style="margin-bottom:14px">' + pickHtml +
              '<button class="btn primary" onclick="window.print()">' + ikon('printer', 16) + ' Cetak / Simpan PDF</button></div>' +
              '<div id="rpOut">Memuat pratinjau rapor…</div>';
            var drawRapor = function (sid) {
              Q('rapor.get', sid ? { siswa_id: sid } : {}).then(function (rp) {
                var st = rp.settings || {};
                body.querySelector('#rpOut').innerHTML =
                  '<div class="rapor-sheet">' +
                    '<div class="rapor-kop"><img src="./assets/logo-sman1-mojosari.svg" alt="Logo"><div class="txt">' + esc(st.RAPOR_KOP || 'SMA NEGERI 1 MOJOSARI') + '<div style="font-size:12px;font-weight:400">' + esc(st.ALAMAT_SEKOLAH || '') + '</div></div></div>' +
                    '<h3 style="text-align:center;margin:0 0 12px">LAPORAN HASIL BELAJAR PESERTA DIDIK</h3>' +
                    '<div class="rapor-meta"><div><b>Nama:</b> ' + esc(rp.siswa.nama) + '</div><div><b>Kelas:</b> ' + esc(rp.siswa.kelas_nama) + '</div>' +
                    '<div><b>NIS / NISN:</b> ' + esc(rp.siswa.nis + ' / ' + (rp.siswa.nisn || '-')) + '</div><div><b>Tahun Ajaran / Sem:</b> ' + esc(rp.tahunAjaran + ' · ' + rp.semester) + '</div></div>' +
                    '<table class="rapor-tbl"><thead><tr><th>No</th><th>Mata Pelajaran</th><th>Nilai</th><th>Predikat</th><th>Capaian Kompetensi</th></tr></thead><tbody>' +
                      rp.tabelNilai.map(function (n, i) {
                        return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + esc(n.mapel) + '</td><td style="text-align:center"><b>' + (n.akhir !== null ? n.akhir : '-') + '</b></td><td style="text-align:center">' + esc(n.predikat) + '</td><td>' + esc(n.deskripsi) + '</td></tr>';
                      }).join('') +
                    '</tbody></table>' +
                    (st.RAPOR_TAMPIL_KEHADIRAN !== 'tidak' ? '<p><b>Ketidakhadiran:</b> Sakit ' + rp.kehadiran.sakit + ' · Izin ' + rp.kehadiran.izin + ' · Tanpa Keterangan ' + rp.kehadiran.alfa + ' · Dispensasi ' + rp.kehadiran.dispensasi + '</p>' : '') +
                    (st.RAPOR_TAMPIL_EKSKUL !== 'tidak' && rp.ekskul.length ? '<p><b>Ekstrakurikuler:</b> ' + rp.ekskul.map(function (e) { return esc(e.nama + ' (' + e.nilai + ')'); }).join(', ') + '</p>' : '') +
                    (st.RAPOR_TAMPIL_PRESTASI !== 'tidak' && rp.prestasi.length ? '<p><b>Prestasi:</b> ' + rp.prestasi.map(function (p) { return esc(p.nama_kategori); }).join(', ') + '</p>' : '') +
                    (st.RAPOR_TAMPIL_CATATAN_WALI !== 'tidak' ? '<p><b>Catatan Wali Kelas:</b> ' + esc(rp.catatanWali) + '</p>' : '') +
                    '<div class="rapor-ttd">' +
                      '<div>Mengetahui,<br>Orang Tua / Wali<br><br><br>______________________</div>' +
                      '<div>' + esc(st.RAPOR_TEMPAT_TGL || 'Mojosari') + '<br>Wali Kelas<br><br><br><b>' + esc(rp.wali) + '</b><br>NIP. ' + esc(rp.waliNip) + '</div>' +
                      '<div>' + UI.qrSvg(rp.qrKode) + '<div style="font-size:10px;color:#52607A;margin-top:4px">QR Verifikasi HMAC</div></div>' +
                    '</div>' +
                  '</div>';
              });
            };
            var selS = body.querySelector('#rpSiswa');
            if (selS) selS.onchange = function () { drawRapor(selS.value); };
            drawRapor(selS ? selS.value : '');
          }
        });
      });
    }
  });
})();
