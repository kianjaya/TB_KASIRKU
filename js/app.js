/* ==========================================================================
   app.js — Pengendali SPA Zero-Latency TB. Kian Jaya (v2.4.0)
   0ms Client-Side Router • Optimistic UI • Multi-Satuan • Parallel Bills •
   Clean Desktop Cards vs Mobile Stepper • Kalender Absensi Ringkas •
   Master Gaji Terisi Otomatis • Riwayat Piutang & Titipan • Edit Pengeluaran
   ========================================================================== */
(function (global) {
  'use strict';

  const Store = global.ApiStore;
  const Printer = global.StrukPrinter;

  // ------------------------------------------------------------------------
  // STATE UI LOKAL
  // ------------------------------------------------------------------------
  const UI = {
    page: 'beranda',
    stokTab: 'masuk',
    piutangTab: 'piutang',
    pelangganTab: 'master',
    absensiTab: 'absensi',
    absenYm: '',
    settingsTab: 'toko',
    dropdownKey: 'opsi_kategori',

    barangQ: '',
    barangKat: '',
    barangStok: '',
    barangLok: '',
    selectedBarangIds: {},
    skuManualEdited: false,

    posQ: '',
    posKat: 'SEMUA',
    selectedUnitByBarang: {},
    mobileCartOpen: false,

    riwayatQ: '',
    riwayatStatus: 'SEMUA',
    riwayatMetode: '',
    riwayatTglDari: '',
    riwayatTglSampai: '',

    kendaraanFilter: 'SEMUA',
    kendaraanQ: '',
    selectedKendaraanId: '',

    migrasiSourceUrl: '',
    migrasiResult: null,
    deferredInstallPrompt: null
  };

  // ------------------------------------------------------------------------
  // IKON SVG KONSISTEN (Termasuk Ikon Aksi Edit, Salin, Hapus Menyamping)
  // ------------------------------------------------------------------------
  const ICONS = {
    beranda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    barang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    kasir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M6 16h12"/></svg>',
    riwayat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    pelanggan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    stok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    pengeluaran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
    piutang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    kendaraan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    absensi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    persetujuan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    pengaturan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    lainnya: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>'
  };

  const MENU_DEFS = [
    { id: 'beranda', label: 'Beranda', group: 'MENU', icon: ICONS.beranda },
    { id: 'barang', label: 'Barang', group: 'MENU', icon: ICONS.barang },
    { id: 'kasir', label: 'Kasir', group: 'MENU', icon: ICONS.kasir },
    { id: 'riwayat', label: 'Riwayat', group: 'MENU', icon: ICONS.riwayat, perm: 'perm_riwayat_lihat' },
    { id: 'pelanggan', label: 'Pelanggan', group: 'LAINNYA', icon: ICONS.pelanggan },
    { id: 'stok', label: 'Stok', group: 'LAINNYA', icon: ICONS.stok },
    { id: 'pengeluaran', label: 'Pengeluaran', group: 'LAINNYA', icon: ICONS.pengeluaran },
    { id: 'piutang', label: 'Piutang & Titipan', group: 'LAINNYA', icon: ICONS.piutang },
    { id: 'kendaraan', label: 'Kendaraan', group: 'LAINNYA', icon: ICONS.kendaraan, perm: 'perm_kendaraan_lihat' },
    { id: 'absensi', label: 'Absensi & Gaji', group: 'LAINNYA', icon: ICONS.absensi },
    { id: 'persetujuan', label: 'Persetujuan', group: 'LAINNYA', icon: ICONS.persetujuan, adminOnly: true },
    { id: 'pengaturan', label: 'Pengaturan', group: 'LAINNYA', icon: ICONS.pengaturan, adminOnly: true }
  ];

  // ------------------------------------------------------------------------
  // HELPER FORMAT ANGKA RIBUAN OTOMATIS, KAPITAL & INISIAL SKU
  // ------------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Parser aman untuk angka ribuan bertitik Indonesia ("1.250.000" -> 1250000) maupun desimal ("0.5" -> 0.5)
  function toNum(v) {
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    let s = String(v === null || v === undefined ? '' : v).replace(/Rp\s*/gi, '').trim();
    if (!s) return 0;
    if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (s.indexOf(',') > -1 && s.indexOf('.') === -1) {
      s = s.replace(',', '.');
    } else {
      s = s.replace(/[^\d.-]/g, '');
    }
    const n = Number(s);
    return isNaN(n) ? 0 : n;
  }

  function fmtRibuan(n) {
    const val = Math.round(toNum(n));
    if (val === 0 && (n === '' || n === null || n === undefined)) return '';
    return val.toLocaleString('id-ID');
  }

  function rp(n) {
    return 'Rp ' + Math.round(toNum(n)).toLocaleString('id-ID');
  }

  function num(n) {
    return toNum(n).toLocaleString('id-ID');
  }

  // Format setiap awal kata & setelah spasi menjadi huruf Kapital
  function capitalizeWords(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/(^|\s)([a-zA-Z])/g, (m, sp, ch) => sp + ch.toUpperCase());
  }

  // Bangkitkan Kode SKU dari Inisial Nama Barang (misal: "Semen Gresik 50kg" -> "SG001", "Paku 1-3" -> "PAK001")
  function generateSkuFromName(nama, skipId) {
    const clean = String(nama || '').toUpperCase().replace(/[^A-Z0-9\s]/g, ' ').trim();
    if (!clean) return '';
    const words = clean.split(/\s+/).filter(Boolean);
    const alphaWords = words.filter(w => /[A-Z]/.test(w));
    let prefix = 'BRG';
    if (alphaWords.length === 1) {
      prefix = alphaWords[0].replace(/[^A-Z]/g, '').slice(0, 3) || 'BRG';
    } else if (alphaWords.length > 1) {
      prefix = alphaWords.map(w => (w.match(/[A-Z]/) || [''])[0]).join('').slice(0, 4) || 'BRG';
    }

    let maxSeq = 0;
    const list = (Store.data && Store.data.barang) || [];
    list.forEach(b => {
      if (skipId && b.ID === skipId) return;
      const k = String(b.Kode || '').toUpperCase().replace(/-/g, '');
      if (k.startsWith(prefix)) {
        const rest = k.slice(prefix.length);
        if (/^\d+$/.test(rest)) {
          const seq = parseInt(rest, 10);
          if (seq > maxSeq) maxSeq = seq;
        }
      }
    });
    return prefix + String(maxSeq + 1).padStart(3, '0');
  }

  // Format angka ribuan live saat mengetik dengan menjaga posisi kursor
  function formatRupiahInputLive(inp) {
    const raw = String(inp.value || '');
    const selStart = inp.selectionStart || raw.length;
    const digitsBeforeCursor = raw.slice(0, selStart).replace(/\D/g, '').length;
    const allDigits = raw.replace(/\D/g, '');
    if (!allDigits) {
      inp.value = '';
      return;
    }
    const numVal = parseInt(allDigits, 10);
    const formatted = isNaN(numVal) ? '' : numVal.toLocaleString('id-ID');
    inp.value = formatted;

    // Kembalikan posisi kursor tepat setelah jumlah digit yang sama
    let seenDigits = 0;
    let newPos = formatted.length;
    if (digitsBeforeCursor === 0) {
      newPos = 0;
    } else {
      for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i])) seenDigits++;
        if (seenDigits === digitsBeforeCursor) {
          newPos = i + 1;
          break;
        }
      }
    }
    try { inp.setSelectionRange(newPos, newPos); } catch (e) {}
  }

  function cleanWaLink(hp) {
    const s = String(hp === null || hp === undefined ? '' : hp).replace(/[^\d]/g, '');
    if (!s) return '';
    return s.startsWith('0') ? ('62' + s.slice(1)) : (s.startsWith('8') ? ('62' + s) : s);
  }

  function fmtDate(iso) {
    if (!iso) return '-';
    const s = String(iso);
    const d = s.slice(0, 10).split('-');
    if (d.length !== 3) return s;
    const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return `${d[2]} ${bln[Math.max(0, Number(d[1]) - 1)] || d[1]} ${d[0]}`;
  }

  function fmtDateTime(iso) {
    if (!iso) return '-';
    const s = String(iso);
    const jam = s.indexOf('T') > -1 ? s.split('T')[1].slice(0, 5) : s.slice(11, 16);
    return fmtDate(s) + (jam ? ' • ' + jam : '');
  }

  function todayStr() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function parseJsonList(raw, fallback) {
    try {
      const arr = typeof raw === 'string' ? JSON.parse(raw || '[]') : raw;
      return Array.isArray(arr) ? arr : (fallback || []);
    } catch (e) {
      return fallback || [];
    }
  }

  function fmtMonthYear(ym) {
    const parts = String(ym || todayStr().slice(0, 7)).split('-');
    const y = Number(parts[0]) || new Date().getFullYear();
    const m = Number(parts[1]) || (new Date().getMonth() + 1);
    const namaBln = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    return (namaBln[Math.max(0, Math.min(11, m - 1))] || '') + ' ' + y;
  }

  function normalizeAbsenStatus(rec) {
    if (!rec) return '';
    const ket = String(rec.Keterangan || '').toLowerCase();
    if (ket.indexOf('alpa') > -1 || ket.indexOf('alpha') > -1 || ket.indexOf('mangkir') > -1) return 'alpa';
    if (ket.indexOf('izin') > -1 || ket.indexOf('sakit') > -1 || ket.indexOf('cuti') > -1) return 'izin';
    return 'hadir';
  }

  function parsePiutangRiwayat(pt) {
    return parseJsonList(pt && pt.Riwayat, []);
  }

  function parseTitipanCatatan(raw) {
    const str = String(raw === null || raw === undefined ? '' : raw);
    const idx = str.indexOf(' || RIWAYAT:');
    if (idx === -1) return { note: str, riwayat: [] };
    return {
      note: str.slice(0, idx).trim(),
      riwayat: parseJsonList(str.slice(idx + 12), [])
    };
  }

  function packTitipanCatatan(note, riwayat) {
    const clean = String(note === null || note === undefined ? '' : note).trim();
    if (!riwayat || !riwayat.length) return clean;
    return (clean ? clean + ' || RIWAYAT:' : ' || RIWAYAT:') + JSON.stringify(riwayat);
  }

  function getUnitsForBarang(b) {
    const base = { satuan: String(b.Satuan || 'Pcs'), isi: 1, harga: toNum(b.HargaJual) };
    const extras = parseJsonList(b.Konversi, []).map(u => ({
      satuan: String(u.satuan || u.Satuan || 'Pak'),
      isi: toNum(u.isi || u.Isi || 1),
      harga: toNum(u.harga || u.Harga || Math.round(toNum(b.HargaJual) * toNum(u.isi || 1)))
    })).filter(u => u.satuan && u.isi > 0);
    return [base].concat(extras);
  }

  function toast(msg, type) {
    const stack = $('toast-stack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = 'toast-item ' + (type || 'info');
    item.innerHTML = `<span>${esc(msg)}</span>`;
    stack.appendChild(item);
    setTimeout(() => { item.remove(); }, 3400);
  }

  function openModal(title, bodyHtml, footHtml, large) {
    const root = $('modal-root');
    root.hidden = false;
    root.innerHTML = `
      <div class="modal-backdrop" id="active-modal-backdrop">
        <div class="modal-box ${large ? 'lg' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <div class="modal-head">
            <h3>${esc(title)}</h3>
            <button type="button" class="icon-btn" onclick="App.closeModal()" aria-label="Tutup dialog">✕</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
        </div>
      </div>
    `;
    $('active-modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'active-modal-backdrop') closeModal();
    });
  }

  function closeModal() {
    const root = $('modal-root');
    root.hidden = true;
    root.innerHTML = '';
  }

  function exportCsv(filename, headers, rows2d) {
    const csv = [headers].concat(rows2d).map(row =>
      row.map(v => `"${String(v === undefined || v === null ? '' : v).replace(/"/g, '""')}"`).join(',')
    ).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function isAdmin() {
    return !!(Store.session && Store.session.user && (Store.session.user.Role === 'Admin' || Store.session.user.isAdmin));
  }

  function canAccessMenu(def) {
    if (def.adminOnly && !isAdmin()) return false;
    if (def.perm && !isAdmin()) {
      const s = (Store.data && Store.data.pengaturan) || {};
      if (String(s[def.perm]) === '0') return false;
    }
    return true;
  }

  function centerActiveTab() {
    requestAnimationFrame(() => {
      document.querySelectorAll('.tab-bar .tab-btn.active').forEach(btn => {
        const bar = btn.parentElement;
        if (!bar) return;
        const targetScroll = btn.offsetLeft - (bar.clientWidth / 2) + (btn.clientWidth / 2);
        bar.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
      });
    });
  }

  // ------------------------------------------------------------------------
  // ROUTER SPA 0ms
  // ------------------------------------------------------------------------
  function navigateTo(pageId, opts) {
    opts = opts || {};
    if (pageId !== 'lainnya') {
      const def = MENU_DEFS.find(m => m.id === pageId);
      if (def && !canAccessMenu(def)) {
        toast('Akses dibatasi untuk peran Anda.', 'warning');
        return;
      }
    }
    UI.page = pageId;
    UI.mobileCartOpen = false;
    if (opts.stokFilter !== undefined) UI.barangStok = opts.stokFilter;
    if (opts.stokTab) UI.stokTab = opts.stokTab;
    if (opts.piutangTab) UI.piutangTab = opts.piutangTab;
    if (opts.settingsTab) UI.settingsTab = opts.settingsTab;

    renderChrome();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ------------------------------------------------------------------------
  // RENDER CHROME (Fixed Sidebar, Topbar, Mobile Pill Nav)
  // ------------------------------------------------------------------------
  function renderChrome() {
    if (!Store.session || !Store.data) return;
    const u = Store.session.user;
    const s = Store.data.pengaturan || {};
    const storeName = s.toko_nama || 'TB. Kian Jaya';
    const initials = String(u.Nama || 'AT').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();

    $('sidebar-store-name').textContent = storeName;
    $('topbar-store-name').textContent = storeName;
    $('sidebar-avatar').textContent = initials;
    $('topbar-avatar').textContent = initials;
    $('sidebar-user-name').textContent = u.Nama;
    $('sidebar-user-role').textContent = isAdmin() ? 'Administrator (Owner)' : 'Karyawan Kasir';
    $('topbar-role').textContent = isAdmin() ? 'ADMIN TOKO (OWNER)' : 'KASIR COUNTER';
    if ($('mob-role-badge')) $('mob-role-badge').textContent = isAdmin() ? 'OWNER' : 'KASIR';

    const nowDt = new Date();
    const hariNama = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const blnPendek = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const tglLabel = `${hariNama[nowDt.getDay()]}, ${nowDt.getDate()} ${blnPendek[nowDt.getMonth()]} ${nowDt.getFullYear()}`;
    const jamBuka = String(s.shift_pagi || '07:00');
    const jamTutup = String(s.shift_selesai || '21:00');
    const hm = nowDt.toTimeString().slice(0, 5);
    const sedangBuka = hm >= jamBuka && hm <= jamTutup;
    $('topbar-shift').textContent = `${tglLabel} • ${sedangBuka ? 'Buka Toko' : 'Tutup Toko'} (${jamBuka}–${jamTutup})`;

    const curDef = MENU_DEFS.find(m => m.id === UI.page);
    $('topbar-page-title').textContent = UI.page === 'lainnya' ? 'Pusat Operasional' : (curDef ? curDef.label : 'Beranda');

    const pill = $('sync-status-pill');
    const pillTxt = $('sync-status-text');
    const banner = $('offline-banner');
    const qLen = Store.queue.length;

    if (!Store.isOnline) {
      pill.className = 'sync-pill offline';
      pillTxt.textContent = qLen > 0 ? `Offline (${qLen} antrean)` : 'Mode Offline';
      banner.hidden = false;
      $('offline-banner-text').textContent = `⚡ Mode Offline Aktif — ${qLen} transaksi/perubahan tersimpan aman di perangkat dan akan disinkronkan otomatis saat online.`;
    } else if (Store.isDemoMode) {
      pill.className = 'sync-pill syncing';
      pillTxt.textContent = 'Mode Lokal / Pratinjau';
      banner.hidden = true;
    } else if (qLen > 0) {
      pill.className = 'sync-pill syncing';
      pillTxt.textContent = `Menyinkronkan (${qLen})...`;
      banner.hidden = false;
      $('offline-banner-text').textContent = `🔄 Mengirim ${qLen} antrean offline ke Google Sheets...`;
    } else {
      pill.className = 'sync-pill';
      pillTxt.textContent = Store.lastSyncMs ? `Tersinkron • ${Store.lastSyncMs} ms` : 'Tersinkron';
      banner.hidden = true;
    }

    const pendingAcc = (Store.data.persetujuan || []).filter(x => x.Status === 'Menunggu').length;
    const dueReminders = getDueReminders().length;
    $('notif-bell-dot').hidden = (pendingAcc + dueReminders) === 0;

    let navHtml = '';
    let lastGroup = '';
    MENU_DEFS.filter(canAccessMenu).forEach(m => {
      if (m.group !== lastGroup) {
        navHtml += `<div class="nav-group-label">${m.group}</div>`;
        lastGroup = m.group;
      }
      const badge = (m.id === 'persetujuan' && pendingAcc > 0)
        ? `<span class="nav-badge">${pendingAcc}</span>` : '';
      navHtml += `
        <button type="button" class="nav-btn ${UI.page === m.id ? 'active' : ''}" onclick="App.navigateTo('${m.id}')" title="${esc(m.label)}">
          ${m.icon}
          <span class="nav-label">${esc(m.label)}</span>
          ${badge}
        </button>
      `;
    });
    $('sidebar-nav').innerHTML = navHtml;

    const mobItems = [
      { id: 'beranda', label: 'Beranda', icon: ICONS.beranda },
      { id: 'barang', label: 'Barang', icon: ICONS.barang },
      { id: 'kasir', label: 'Kasir', icon: ICONS.kasir },
      { id: 'riwayat', label: 'Riwayat', icon: ICONS.riwayat },
      { id: 'lainnya', label: 'Lainnya', icon: ICONS.lainnya }
    ];
    const inPrimary4 = ['beranda', 'barang', 'kasir', 'riwayat'].indexOf(UI.page) > -1;
    $('mobile-bottom-nav').innerHTML = mobItems.map(it => {
      const act = it.id === UI.page || (it.id === 'lainnya' && !inPrimary4);
      return `
        <button type="button" class="mob-nav-item ${act ? 'active' : ''}" onclick="App.navigateTo('${it.id}')" aria-label="${it.label}">
          ${it.icon}
          <span>${it.label}</span>
        </button>
      `;
    }).join('');
  }

  function getDueReminders() {
    const d = Store.data || {};
    const batas = toNum((d.pengaturan && d.pengaturan.pengingat_hari_sebelum) || 14);
    const nowMs = Date.now();
    return (d.jadwalPengingat || []).filter(j => {
      if (j.Status !== 'Aktif') return false;
      const t = Date.parse(String(j.JatuhTempo || ''));
      if (isNaN(t)) return false;
      return Math.ceil((t - nowMs) / 86400000) <= batas;
    });
  }

  // ------------------------------------------------------------------------
  // DISPATCHER VIEW UTAMA (Dengan Pelindung Error agar Menu Selalu Terbuka)
  // ------------------------------------------------------------------------
  function renderCurrentView() {
    const vc = $('view-container');
    if (!vc || !Store.data) return;
    vc.classList.toggle('flush-pos', UI.page === 'kasir');

    try {
      switch (UI.page) {
        case 'beranda':     vc.innerHTML = viewBeranda(); break;
        case 'barang':      vc.innerHTML = viewBarang(); break;
        case 'kasir':       vc.innerHTML = viewKasir(); break;
        case 'riwayat':     vc.innerHTML = viewRiwayat(); break;
        case 'pelanggan':   vc.innerHTML = viewPelanggan(); centerActiveTab(); break;
        case 'stok':        vc.innerHTML = viewStok(); centerActiveTab(); break;
        case 'pengeluaran': vc.innerHTML = viewPengeluaran(); break;
        case 'piutang':     vc.innerHTML = viewPiutang(); centerActiveTab(); break;
        case 'kendaraan':   vc.innerHTML = viewKendaraan(); break;
        case 'absensi':     vc.innerHTML = viewAbsensi(); centerActiveTab(); break;
        case 'persetujuan': vc.innerHTML = viewPersetujuan(); break;
        case 'pengaturan':  vc.innerHTML = viewPengaturan(); centerActiveTab(); updateLiveStrukPreview(); break;
        case 'lainnya':     vc.innerHTML = viewPusatOperasional(); break;
        default:            vc.innerHTML = viewBeranda();
      }
    } catch (err) {
      console.error('Render error pada halaman ' + UI.page + ':', err);
      vc.innerHTML = `<div class="card"><h3 class="text-danger">Gagal menampilkan halaman</h3><p>${esc(err.message)}</p></div>`;
    }
  }

  // ========================================================================
  // VIEW 1: BERANDA DASHBOARD (2x2 Compact Mobile KPI + Kartu Tanpa Geser)
  // ========================================================================
  function viewBeranda() {
    const d = Store.data;
    const today = todayStr();
    const txToday = (d.transaksi || []).filter(t => String(t.Tanggal || '').startsWith(today) && t.Status !== 'Batal');
    const omsetToday = txToday.reduce((a, t) => a + toNum(t.Total), 0);
    const piutangAktif = (d.piutang || []).filter(p => p.Status !== 'Lunas' && p.Status !== 'Batal');
    const totalPiutang = piutangAktif.reduce((a, p) => a + toNum(p.Sisa), 0);

    const lowStock = (d.barang || []).filter(b => toNum(b.Stok) <= toNum(b.StokMin));
    const habisCount = lowStock.filter(b => toNum(b.Stok) <= 0).length;
    const menipisCount = lowStock.length - habisCount;

    const pendingAcc = (d.persetujuan || []).filter(p => p.Status === 'Menunggu');
    const kndMap = {};
    (d.kendaraan || []).forEach(k => { kndMap[k.ID] = k; });
    const reminders = (d.jadwalPengingat || []).filter(j => j.Status === 'Aktif').slice(0, 4);
    const recentTx = (d.transaksi || []).slice().sort((a, b) => String(b.Tanggal || '').localeCompare(String(a.Tanggal || ''))).slice(0, 6);

    return `
      ${isAdmin() && pendingAcc.length > 0 ? `
        <div class="admin-alert-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="badge badge-warning">ADMIN</span>
            <span><b>${pendingAcc.length} pengajuan kasir/opname</b> menunggu persetujuan</span>
          </div>
          <button type="button" class="btn btn-sm" style="background:#fff;color:#0F172A;" onclick="App.navigateTo('persetujuan')">Tinjau &rarr;</button>
        </div>
      ` : ''}

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Penjualan Hari Ini</span><span class="kpi-icon">${ICONS.pengeluaran}</span></div>
          <div class="kpi-value tnum">${rp(omsetToday)}</div>
          <div class="kpi-sub"><span>${txToday.length ? txToday.length + ' transaksi hari ini' : 'Belum ada transaksi hari ini'}</span></div>
        </div>
        <div class="kpi-card clickable" onclick="App.navigateTo('riwayat')">
          <div class="kpi-top"><span class="kpi-label">Jumlah Transaksi</span><span class="kpi-icon">${ICONS.riwayat}</span></div>
          <div class="kpi-value tnum">${txToday.length} <small style="font-size:14px;font-weight:600;color:var(--text-muted);">Nota</small></div>
          <div class="kpi-sub"><span>Rata-rata ${rp(txToday.length ? omsetToday / txToday.length : 0)} / nota</span></div>
        </div>
        <div class="kpi-card clickable" onclick="App.navigateTo('piutang')">
          <div class="kpi-top"><span class="kpi-label">Piutang Belum Lunas</span><span class="kpi-icon" style="background:var(--danger-bg);color:var(--danger);">${ICONS.piutang}</span></div>
          <div class="kpi-value tnum">${rp(totalPiutang)}</div>
          <div class="kpi-sub"><span>${piutangAktif.length} piutang aktif</span></div>
        </div>
        <div class="kpi-card clickable ${lowStock.length ? 'alert-border' : ''}" onclick="App.navigateTo('barang', { stokFilter: 'MENIPIS_HABIS' })">
          <div class="kpi-top"><span class="kpi-label">Stok Perlu Restok</span><span class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);">${ICONS.barang}</span></div>
          <div class="kpi-value tnum">${lowStock.length} <small style="font-size:14px;font-weight:600;color:var(--text-muted);">Material</small></div>
          <div class="kpi-sub">
            <span>
              ${habisCount > 0 ? `<span class="badge badge-danger">${habisCount} Habis</span> ` : ''}
              ${menipisCount > 0 ? `<span class="badge badge-warning">${menipisCount} Menipis</span>` : ''}
              ${lowStock.length === 0 ? '<span class="badge badge-success">Aman</span>' : ''}
            </span>
          </div>
        </div>
      </div>

      <div class="grid-2col" style="margin-bottom:16px;">
        <div class="card">
          <div class="card-head">
            <div><h3>Peringatan Stok Menipis</h3><p>Material di bawah batas minimum pemesanan gudang</p></div>
            <button type="button" class="btn btn-sm" onclick="App.navigateTo('barang', { stokFilter: 'MENIPIS_HABIS' })">Update Otomatis</button>
          </div>
          ${lowStock.length === 0 ? `<p class="text-muted">Seluruh stok material berada di atas batas aman.</p>` : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${lowStock.slice(0, 4).map(b => {
                const st = toNum(b.Stok), mn = Math.max(1, toNum(b.StokMin));
                const pct = Math.min(100, Math.max(4, Math.round((st / mn) * 100)));
                const habis = st <= 0;
                return `
                  <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:12px;background:var(--bg-elevated);">
                    <div class="m-card-row">
                      <div style="min-width:0;"><b>${esc(b.Nama)}</b> <small class="text-muted">${esc(b.Kode)}</small></div>
                      <span class="badge ${habis ? 'badge-danger' : 'badge-warning'}">${habis ? 'Habis Total' : 'Menipis'}</span>
                    </div>
                    <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px;" class="tnum">
                      Sisa <b class="${habis ? 'text-danger' : 'text-warning'}">${num(st)} ${esc(b.Satuan)}</b> (Batas Minimum: ${num(b.StokMin)} ${esc(b.Satuan)})
                    </div>
                    <div class="stock-bar full"><i style="width:${habis ? 0 : pct}%;background:${habis ? 'var(--danger)' : '#D97706'};"></i></div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Pengingat Pajak &amp; Servis</h3><p>Jadwal Pajak STNK, KIR &amp; Ganti Oli Armada</p></div>
            <button type="button" class="btn btn-sm" onclick="App.navigateTo('kendaraan')">Kelola Armada</button>
          </div>
          ${reminders.length === 0 ? `<p class="text-muted">Belum ada jadwal pengingat pajak atau servis aktif.</p>` : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${reminders.map(j => {
                const k = kndMap[j.KendaraanID] || {};
                const days = Math.ceil((Date.parse(String(j.JatuhTempo || '')) - Date.now()) / 86400000);
                const cls = days <= 7 ? 'badge-danger' : (days <= 30 ? 'badge-warning' : 'badge-info');
                return `
                  <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                    <div style="min-width:0;">
                      <div class="fw-600">${esc(k.Nama || j.KendaraanID)} <small class="text-muted">• ${esc(k.NoPolisi || '-')}</small></div>
                      <div style="font-size:12.5px;color:var(--text-secondary);">${esc(j.Judul)} — <b>${fmtDate(j.JatuhTempo)}</b></div>
                    </div>
                    <span class="badge ${cls}">${isNaN(days) ? '-' : (days < 0 ? 'Lewat ' + Math.abs(days) + ' hr' : days + ' Hari Lagi')}</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>

      <div class="card" style="padding:0;overflow:hidden;">
        <div style="padding:15px 18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:1px solid var(--border-subtle);">
          <div><h3 style="font-size:16.5px;">Transaksi Terbaru</h3><small class="text-muted">Ketuk transaksi untuk melihat nota &amp; cetak struk</small></div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-sm" onclick="App.navigateTo('riwayat')">Semua Riwayat</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.navigateTo('kasir')">+ Kasir</button>
          </div>
        </div>

        <!-- Tabel Desktop -->
        <div class="table-wrap desktop-only">
          <table class="data-table">
            <thead>
              <tr><th>No. Transaksi</th><th>Waktu</th><th>Pelanggan</th><th>Kasir</th><th class="text-right">Total</th><th>Metode</th><th>Status</th><th class="text-right">Aksi</th></tr>
            </thead>
            <tbody>
              ${recentTx.length === 0 ? `<tr><td colspan="8" class="text-center text-muted">Belum ada transaksi.</td></tr>` : recentTx.map(t => `
                <tr>
                  <td><button type="button" class="tx-link" onclick="App.openReceiptModal('${esc(t.No)}')">#${esc(t.No)}</button></td>
                  <td>${fmtDateTime(t.Tanggal)}</td>
                  <td class="fw-600">${esc(t.Pelanggan)}</td>
                  <td>${esc(t.Kasir)}</td>
                  <td class="text-right fw-700 tnum">${rp(t.Total)}</td>
                  <td><span class="badge badge-neutral">${esc(t.Metode)}</span></td>
                  <td>${renderTxStatusBadge(t.Status)}</td>
                  <td class="text-right"><button type="button" class="btn btn-sm" onclick="App.openReceiptModal('${esc(t.No)}')">Nota</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Kartu Mobile Simpel Tanpa Geser -->
        <div class="mobile-only" style="padding:12px;">
          ${recentTx.length === 0 ? `<p class="text-center text-muted">Belum ada transaksi.</p>` : recentTx.map(t => `
            <div class="m-card" onclick="App.openReceiptModal('${esc(t.No)}')" style="cursor:pointer;">
              <div class="m-card-row">
                <span class="tx-link">#${esc(t.No)}</span>
                ${renderTxStatusBadge(t.Status)}
              </div>
              <div class="m-card-row">
                <b style="font-size:14.5px;">${esc(t.Pelanggan)}</b>
                <b class="tnum" style="font-size:15px;">${rp(t.Total)}</b>
              </div>
              <div class="text-muted" style="font-size:12px;">${fmtDateTime(t.Tanggal)} • ${esc(t.Kasir)} • ${esc(t.Metode)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTxStatusBadge(st) {
    if (st === 'Selesai') return '<span class="badge badge-success">● Selesai</span>';
    if (st === 'Piutang') return '<span class="badge badge-warning">● Piutang</span>';
    if (st === 'Menunggu Persetujuan') return '<span class="badge badge-warning">● Menunggu Acc</span>';
    if (st === 'Batal') return '<span class="badge badge-danger">● Batal</span>';
    return `<span class="badge badge-neutral">${esc(st)}</span>`;
  }

  // ========================================================================
  // VIEW 2: BARANG (Ikon Menyamping + Kartu Mobile Tanpa Geser)
  // ========================================================================
  function renderBarangActionButtons(id) {
    if (!isAdmin()) return '';
    return `
      <div class="action-row-inline">
        <button type="button" class="act-icon-btn" title="Ubah Barang" aria-label="Ubah Barang" onclick="App.openBarangModal('${esc(id)}')">${ICONS.edit}</button>
        <button type="button" class="act-icon-btn" title="Salin Barang (Varian Baru)" aria-label="Salin Barang" onclick="App.openBarangModal('${esc(id)}', true)">${ICONS.copy}</button>
        <button type="button" class="act-icon-btn danger" title="Hapus Barang" aria-label="Hapus Barang" onclick="App.hapusBarang('${esc(id)}')">${ICONS.trash}</button>
      </div>
    `;
  }

  function viewBarang() {
    const d = Store.data;
    const s = d.pengaturan || {};
    const kategoris = parseJsonList(s.opsi_kategori, []);
    const lokasis = parseJsonList(s.opsi_lokasi, []);
    const q = UI.barangQ.toLowerCase().trim();

    const filtered = (d.barang || []).filter(b => {
      if (q && !(String(b.Nama || '').toLowerCase().includes(q) || String(b.Kode || '').toLowerCase().includes(q) || String(b.Barcode || '').includes(q))) return false;
      if (UI.barangKat && b.Kategori !== UI.barangKat) return false;
      if (UI.barangLok && b.Lokasi !== UI.barangLok) return false;
      const st = toNum(b.Stok), mn = toNum(b.StokMin);
      if (UI.barangStok === 'TERSEDIA' && st <= mn) return false;
      if (UI.barangStok === 'MENIPIS' && !(st > 0 && st <= mn)) return false;
      if (UI.barangStok === 'HABIS' && st > 0) return false;
      if (UI.barangStok === 'MENIPIS_HABIS' && st > mn) return false;
      return true;
    });

    const selectedCount = Object.keys(UI.selectedBarangIds).filter(k => UI.selectedBarangIds[k]).length;

    return `
      <div class="page-header">
        <div>
          <h1>Katalog &amp; Stok Barang</h1>
          <p>Kelola material bangunan, multi-satuan, harga modal &amp; jual, serta foto produk.</p>
        </div>
        <div class="header-actions">
          ${isAdmin() ? `<button type="button" class="btn" onclick="App.openBulkBarangModal()">✎ Ubah Massal ${selectedCount ? '(' + selectedCount + ')' : ''}</button>` : ''}
          <button type="button" class="btn" onclick="App.exportBarangCsv()">⬇ CSV</button>
          ${isAdmin() ? `<button type="button" class="btn btn-primary" onclick="App.openBarangModal()">+ Tambah Barang</button>` : ''}
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          ${ICONS.search}
          <input id="search-barang-input" class="input" type="search" placeholder="Cari nama barang, kode SKU, atau scan barcode..." value="${esc(UI.barangQ)}" oninput="App.setFilter('barangQ', this.value)">
          <span class="kbd-hint">F2</span>
        </div>
        <select class="input" style="width:auto;min-width:155px;flex:1 1 155px;" onchange="App.setFilter('barangKat', this.value)">
          <option value="">Semua Kategori</option>
          ${kategoris.map(k => `<option value="${esc(k)}" ${UI.barangKat === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}
        </select>
        <select class="input" style="width:auto;min-width:155px;flex:1 1 155px;" onchange="App.setFilter('barangStok', this.value)">
          <option value="" ${UI.barangStok === '' ? 'selected' : ''}>Semua Status Stok</option>
          <option value="TERSEDIA" ${UI.barangStok === 'TERSEDIA' ? 'selected' : ''}>Tersedia Aman</option>
          <option value="MENIPIS_HABIS" ${UI.barangStok === 'MENIPIS_HABIS' ? 'selected' : ''}>Menipis &amp; Habis</option>
          <option value="MENIPIS" ${UI.barangStok === 'MENIPIS' ? 'selected' : ''}>Menipis Saja</option>
          <option value="HABIS" ${UI.barangStok === 'HABIS' ? 'selected' : ''}>Habis (0)</option>
        </select>
        <select class="input" style="width:auto;min-width:155px;flex:1 1 155px;" onchange="App.setFilter('barangLok', this.value)">
          <option value="">Semua Lokasi Rak</option>
          ${lokasis.map(l => `<option value="${esc(l)}" ${UI.barangLok === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
      </div>

      <!-- TABEL DESKTOP -->
      <div class="table-card desktop-only">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                ${isAdmin() ? `<th style="width:36px;"><input type="checkbox" aria-label="Pilih semua" onchange="App.toggleAllBarang(this.checked)"></th>` : ''}
                <th>Barang &amp; Kode/Barcode</th>
                <th>Satuan &amp; Konversi</th>
                ${isAdmin() ? `<th class="text-right">Harga Beli</th>` : ''}
                <th class="text-right">Harga Jual</th>
                <th>Stok Fisik</th>
                <th>Status</th>
                ${isAdmin() ? `<th class="text-right" style="width:130px;">Aksi</th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `<tr><td colspan="8" class="text-center text-muted">Tidak ada barang yang cocok dengan filter.</td></tr>` : filtered.map(b => {
                const st = toNum(b.Stok), mn = toNum(b.StokMin);
                const konv = parseJsonList(b.Konversi, []);
                const beli = toNum(b.HargaBeli), jual = toNum(b.HargaJual);
                const markup = beli > 0 ? (((jual - beli) / beli) * 100).toFixed(1) : null;
                const statusBadge = st <= 0
                  ? '<span class="badge badge-danger">Habis</span>'
                  : (st <= mn ? '<span class="badge badge-warning">Menipis</span>' : '<span class="badge badge-success">Tersedia</span>');
                const barPct = st <= 0 ? 0 : Math.min(100, Math.round((st / Math.max(1, (mn || 10) * 2)) * 100));
                const barCol = st <= 0 ? 'var(--danger)' : (st <= mn ? '#D97706' : '#16A34A');

                return `
                  <tr>
                    ${isAdmin() ? `<td><input type="checkbox" ${UI.selectedBarangIds[b.ID] ? 'checked' : ''} onchange="App.toggleSelectBarang('${esc(b.ID)}', this.checked)" aria-label="Pilih ${esc(b.Nama)}"></td>` : ''}
                    <td>
                      <div style="display:flex;align-items:center;gap:10px;">
                        ${b.Foto ? `<img src="${esc(b.Foto)}" alt="" class="prod-thumb">` : ''}
                        <div>
                          <div class="fw-700">${esc(b.Nama)}</div>
                          <small class="text-muted" style="font-family:var(--font-mono);">${esc(b.Kode)}${b.Barcode ? ' • ' + esc(b.Barcode) : ''}${b.Lokasi ? ' • ' + esc(b.Lokasi) : ''}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="fw-600">${esc(b.Satuan)}</div>
                      <small class="text-muted">${konv.length ? konv.map(k => `1 ${esc(k.satuan)} = ${k.isi} ${esc(b.Satuan)}`).join(', ') : 'Satuan Tunggal'}</small>
                    </td>
                    ${isAdmin() ? `<td class="text-right tnum fw-600">${rp(beli)}</td>` : ''}
                    <td class="text-right tnum">
                      <div class="fw-700">${rp(jual)}</div>
                      ${isAdmin() && markup !== null ? `<small class="text-success fw-600">+${markup}%</small>` : ''}
                    </td>
                    <td class="tnum">
                      <div style="display:flex;justify-content:space-between;max-width:150px;font-size:13px;gap:6px;">
                        <b class="${st <= 0 ? 'text-danger' : (st <= mn ? 'text-warning' : '')}">${num(st)} ${esc(b.Satuan)}</b>
                        <small class="text-muted">Min: ${num(mn)}</small>
                      </div>
                      <div class="stock-bar"><i style="width:${barPct}%;background:${barCol};"></i></div>
                    </td>
                    <td>${statusBadge}</td>
                    ${isAdmin() ? `<td class="text-right">${renderBarangActionButtons(b.ID)}</td>` : ''}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div style="padding:10px 16px;border-top:1px solid var(--border-subtle);font-size:12.5px;color:var(--text-muted);">
          Menampilkan ${filtered.length} dari ${(d.barang || []).length} barang
        </div>
      </div>

      <!-- KARTU MOBILE TANPA GESER (Ikon Edit, Salin, Hapus Menyamping Rapi!) -->
      <div class="mobile-only">
        ${filtered.length === 0 ? `<div class="card text-center text-muted">Tidak ada barang yang cocok.</div>` : filtered.map(b => {
          const st = toNum(b.Stok), mn = toNum(b.StokMin);
          const beli = toNum(b.HargaBeli), jual = toNum(b.HargaJual);
          const statusBadge = st <= 0
            ? '<span class="badge badge-danger">Habis</span>'
            : (st <= mn ? '<span class="badge badge-warning">Menipis</span>' : '<span class="badge badge-success">Tersedia</span>');
          const barPct = st <= 0 ? 0 : Math.min(100, Math.round((st / Math.max(1, (mn || 10) * 2)) * 100));
          const barCol = st <= 0 ? 'var(--danger)' : (st <= mn ? '#D97706' : 'var(--primary)');

          return `
            <div class="m-card">
              <div class="m-card-row" style="align-items:flex-start;">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  ${isAdmin() ? `<input type="checkbox" style="width:18px;height:18px;" ${UI.selectedBarangIds[b.ID] ? 'checked' : ''} onchange="App.toggleSelectBarang('${esc(b.ID)}', this.checked)">` : ''}
                  <div class="m-thumb-box">${b.Foto ? `<img src="${esc(b.Foto)}" alt="">` : ICONS.barang}</div>
                  <div style="min-width:0;">
                    <div class="prod-sku">${esc(b.Kode)}</div>
                    <div class="fw-700" style="font-size:15px;line-height:1.25;">${esc(b.Nama)}</div>
                    <div class="text-muted" style="font-size:12px;">${esc(b.Kategori)}${b.Lokasi ? ' • ' + esc(b.Lokasi) : ''}</div>
                  </div>
                </div>
                ${statusBadge}
              </div>

              <div>
                <div class="m-card-row">
                  <div class="tnum"><b class="text-primary-blue" style="font-size:16px;">${rp(jual)}</b> <span class="text-muted" style="font-size:12.5px;">/ ${esc(b.Satuan)}</span></div>
                  <div class="tnum" style="font-size:13px;"><b>${num(st)}</b> <span class="text-muted">/ min ${num(mn)}</span></div>
                </div>
                <div class="stock-bar full"><i style="width:${barPct}%;background:${barCol};"></i></div>
              </div>

              <div class="m-card-row" style="padding-top:4px;border-top:1px solid var(--border-subtle);">
                <span class="text-muted tnum" style="font-size:12.5px;">${isAdmin() ? 'Modal ' + rp(beli) : esc(b.Barcode || 'Siap Jual')}</span>
                ${renderBarangActionButtons(b.ID)}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ========================================================================
  // VIEW 3: KASIR POS (Stepper Kurang & Tambah Langsung di Kartu Produk!)
  // ========================================================================
  function getActiveBill() {
    if (!Store.bills.length) Store.bills = [Store.newEmptyBill('Bill 1')];
    if (Store.activeBillIndex >= Store.bills.length) Store.activeBillIndex = 0;
    return Store.bills[Store.activeBillIndex] || Store.bills[0];
  }

  function calcBillTotals(bill) {
    const subtotal = (bill.items || []).reduce((acc, it) => {
      return acc + Math.max(0, Math.round(toNum(it.Qty) * toNum(it.HargaSatuan) - toNum(it.Diskon)));
    }, 0);
    const mode = bill.diskonMode === 'pct' ? 'pct' : 'rp';
    const rawDisc = bill.diskonInput !== undefined ? toNum(bill.diskonInput) : toNum(bill.diskonNota);
    const diskon = mode === 'pct'
      ? Math.min(subtotal, Math.round(subtotal * (Math.min(100, Math.max(0, rawDisc)) / 100)))
      : Math.min(subtotal, Math.max(0, rawDisc));
    bill.diskonNota = diskon;
    const dpp = Math.max(0, subtotal - diskon);
    const ppnPersen = toNum(bill.ppnPersen);
    const ppn = Math.round(dpp * (ppnPersen / 100));
    const ongkir = toNum(bill.ongkir);
    const total = Math.max(0, dpp + ppn + ongkir);
    return { subtotal, diskon, diskonMode: mode, diskonInput: rawDisc, ppnPersen, ppn, ongkir, total };
  }

  function viewKasir() {
    const d = Store.data;
    const kategoris = parseJsonList((d.pengaturan || {}).opsi_kategori, []);
    const q = UI.posQ.toLowerCase().trim();
    const bill = getActiveBill();
    const totals = calcBillTotals(bill);

    const products = (d.barang || []).filter(b => {
      if (UI.posKat !== 'SEMUA' && b.Kategori !== UI.posKat) return false;
      if (q && !(String(b.Nama || '').toLowerCase().includes(q) || String(b.Kode || '').toLowerCase().includes(q) || String(b.Barcode || '').includes(q))) return false;
      return true;
    });

    return `
      <div class="pos-layout">
        <!-- ZONA KIRI: KATALOG (Kartu Bersih di Desktop • Stepper [- | 1 | +] di Mobile) -->
        <div class="pos-catalog">
          <div class="pos-mob-billbar">
            <button type="button" class="pos-mob-bill-active" onclick="App.toggleMobileCart(true)">
              <div class="fw-700" style="font-size:13.5px;">${esc(bill.label)}</div>
              <div class="text-muted tnum" style="font-size:12px;">${bill.items.length} item • ${rp(totals.total)}</div>
            </button>
            ${Store.bills.length > 1 ? `<button type="button" class="btn" onclick="App.openBillSwitcherModal()" title="Pilih Bill Tertahan">⋯ (${Store.bills.length})</button>` : ''}
            <button type="button" class="btn btn-primary" onclick="App.addParallelBill()">+ Bill Baru</button>
          </div>

          <div class="search-box" style="margin:0;flex:none;">
            ${ICONS.search}
            <input id="pos-search-input" class="input" type="search" placeholder="Scan barcode atau ketik SKU / nama material..." value="${esc(UI.posQ)}" oninput="App.onPosSearchInput(this.value)" onkeydown="App.onPosSearchKey(event)">
            <span class="kbd-hint">F2</span>
          </div>

          <div class="chip-row">
            <button type="button" class="chip ${UI.posKat === 'SEMUA' ? 'active' : ''}" onclick="App.setPosKat('SEMUA')">Semua ${(d.barang || []).length}</button>
            ${kategoris.map(k => `<button type="button" class="chip ${UI.posKat === k ? 'active' : ''}" onclick="App.setPosKat('${esc(k)}')">${esc(k)}</button>`).join('')}
          </div>

          <div class="product-grid" id="pos-product-grid">
            ${products.length === 0 ? `<div class="card text-muted">Barang tidak ditemukan.</div>` : products.map(b => renderPosProductCard(b, bill)).join('')}
          </div>
        </div>

        <!-- ZONA KANAN: KERANJANG AKTIF & BILL PARALEL -->
        <aside class="pos-cart ${UI.mobileCartOpen ? 'mobile-open' : ''}" id="pos-cart-drawer">
          <div style="padding:12px 14px 10px;border-bottom:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:15px;font-weight:700;">Keranjang Aktif <span class="text-muted" style="font-weight:500;">(${bill.items.length} item)</span></div>
            <div style="display:flex;align-items:center;gap:6px;">
              ${bill.items.length > 0 ? `<button type="button" class="btn btn-sm" style="border:none;color:var(--danger);padding:0 6px;min-height:28px;" onclick="App.clearActiveBill()">Kosongkan</button>` : ''}
              <button type="button" class="btn btn-sm mobile-only" style="padding:0 10px;min-height:30px;" onclick="App.toggleMobileCart(false)">Tutup ✕</button>
            </div>
          </div>

          ${Store.bills.length > 1 ? `
            <div class="bill-tabs">
              ${Store.bills.map((bl, idx) => `
                <button type="button" class="bill-tab ${idx === Store.activeBillIndex ? 'active' : ''}" onclick="App.switchBill(${idx})">
                  <span>${esc(bl.label)}</span>
                  ${idx !== Store.activeBillIndex && bl.items.length > 0 ? '<span class="bill-dot" title="Bill ditahan"></span>' : ''}
                </button>
              `).join('')}
              <button type="button" class="bill-tab" onclick="App.addParallelBill()" title="Tambah Bill Paralel Baru">+</button>
            </div>
          ` : ''}

          <div class="cart-customer-bar">
            <select class="input" style="min-height:38px;padding:4px 10px;" onchange="App.setBillCustomer(this.value)" aria-label="Pilih pelanggan">
              <option value="Umum / Walk-in" ${bill.pelanggan === 'Umum / Walk-in' ? 'selected' : ''}>Umum (Pelanggan Walk-in)</option>
              ${(d.pelanggan || []).map(p => `<option value="${esc(p.Nama)}" ${bill.pelanggan === p.Nama ? 'selected' : ''}>${esc(p.Nama)}</option>`).join('')}
            </select>
            <button type="button" class="act-icon-btn" title="Tambah Pelanggan Baru" onclick="App.openPelangganModal(null, true)">${ICONS.pelanggan}</button>
          </div>

          <div class="cart-items">
            ${bill.items.length === 0 ? `
              <div style="margin:auto;text-align:center;color:var(--text-muted);padding:36px 14px;">
                <div style="width:38px;height:38px;margin:0 auto 10px;opacity:0.45;">${ICONS.cart}</div>
                <div style="font-weight:600;margin-bottom:3px;color:var(--text-secondary);">Keranjang kosong.</div>
                <small>Pilih barang untuk memulai transaksi.</small>
              </div>
            ` : bill.items.map((it, idx) => {
              const sub = Math.max(0, Math.round(toNum(it.Qty) * toNum(it.HargaSatuan) - toNum(it.Diskon)));
              return `
                <div class="cart-item">
                  <div class="cart-item-top">
                    <div>
                      <div class="fw-700" style="font-size:13.5px;">${esc(it.Nama)}</div>
                      <small class="text-muted tnum">${rp(it.HargaSatuan)} / ${esc(it.Satuan)}${it.Isi !== 1 ? ' (Isi ' + it.Isi + ')' : ''}</small>
                    </div>
                    <div style="text-align:right;">
                      <div class="fw-700 tnum">${rp(sub)}</div>
                      <button type="button" style="border:none;background:none;color:var(--danger);font-size:11.5px;cursor:pointer;padding:0;" onclick="App.removeCartItem(${idx})">Hapus</button>
                    </div>
                  </div>
                  <div class="cart-item-controls">
                    <div class="stepper">
                      <button type="button" onclick="App.stepCartQty(${idx}, -1)" aria-label="Kurangi">−</button>
                      <input type="number" step="any" min="0.01" class="tnum" value="${it.Qty}" onchange="App.setCartQty(${idx}, this.value)" aria-label="Jumlah">
                      <button type="button" onclick="App.stepCartQty(${idx}, 1)" aria-label="Tambah">+</button>
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;font-size:12px;color:var(--text-muted);">
                      <span>Diskon:</span>
                      <input type="text" inputmode="numeric" data-rupiah="1" class="sum-input-inline tnum" style="width:92px;" value="${it.Diskon ? fmtRibuan(it.Diskon) : ''}" placeholder="0" onchange="App.setCartItemDiscount(${idx}, this.value)" aria-label="Diskon item">
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="cart-summary">
            <div class="sum-row"><span>Subtotal</span><b class="tnum">${rp(totals.subtotal)}</b></div>
            <div class="sum-row">
              <span>Diskon transaksi</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <div class="disc-mode-toggle">
                  <button type="button" class="${totals.diskonMode === 'rp' ? 'active' : ''}" onclick="App.setBillDiscMode('rp')">Rp</button>
                  <button type="button" class="${totals.diskonMode === 'pct' ? 'active' : ''}" onclick="App.setBillDiscMode('pct')">%</button>
                </div>
                ${totals.diskonMode === 'pct' ? `
                  <input type="number" min="0" max="100" step="0.5" class="sum-input-inline tnum" style="width:86px;" value="${totals.diskonInput || ''}" placeholder="0" onchange="App.updateBillMeta('diskonInput', this.value)" aria-label="Diskon persen">
                ` : `
                  <input type="text" inputmode="numeric" data-rupiah="1" class="sum-input-inline tnum" style="width:86px;" value="${totals.diskonInput ? fmtRibuan(totals.diskonInput) : ''}" placeholder="0" onchange="App.updateBillMeta('diskonInput', this.value)" aria-label="Diskon rupiah">
                `}
              </div>
            </div>
            <div class="sum-row">
              <span>PPN (%)</span>
              <input type="number" min="0" max="100" class="sum-input-inline tnum" style="width:86px;" value="${bill.ppnPersen || ''}" placeholder="0" onchange="App.updateBillMeta('ppnPersen', this.value)" aria-label="Persen PPN">
            </div>
            <div class="sum-row">
              <span>Biaya pengiriman</span>
              <input type="text" inputmode="numeric" data-rupiah="1" class="sum-input-inline tnum" style="width:86px;" value="${bill.ongkir ? fmtRibuan(bill.ongkir) : ''}" placeholder="0" onchange="App.updateBillMeta('ongkir', this.value)" aria-label="Biaya pengiriman">
            </div>
            <div class="sum-total-row">
              <span class="sum-total-label">Total tagihan</span>
              <span class="sum-total-val tnum">${rp(totals.total)}</span>
            </div>
            <button type="button" class="btn btn-primary btn-lg btn-block" ${bill.items.length === 0 ? 'disabled' : ''} onclick="App.openCheckoutModal()">
              💳 Bayar
            </button>
            <div class="text-center text-muted" style="font-size:11px;margin-top:2px;">% Diskon grosir &amp; opsi tempo/piutang tersedia di kasir</div>
          </div>
        </aside>
      </div>

      <!-- Sticky Floating Mobile Cart Bar -->
      <div class="mobile-cart-bar" onclick="App.toggleMobileCart(true)">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="position:relative;width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,0.18);display:inline-flex;align-items:center;justify-content:center;">
            <span style="width:20px;height:20px;display:inline-flex;">${ICONS.cart}</span>
            ${bill.items.length > 0 ? `<span style="position:absolute;top:-5px;right:-5px;background:#EF4444;color:#fff;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:99px;">${bill.items.length}</span>` : ''}
          </div>
          <div>
            <div style="font-size:11.5px;opacity:0.92;">Keranjang (${bill.items.length} Item)</div>
            <div class="fw-700 tnum" style="font-size:17.5px;line-height:1.15;">${rp(totals.total)}</div>
          </div>
        </div>
        <button type="button" class="btn btn-sm" style="background:#FFFFFF;color:var(--primary);border:none;border-radius:10px;min-height:38px;padding:0 14px;font-weight:700;" onclick="event.stopPropagation();${bill.items.length ? 'App.openCheckoutModal()' : 'App.toggleMobileCart(true)'}">
          Bayar &rarr;
        </button>
      </div>
    `;
  }

  function renderPosProductCard(b, activeBill) {
    const bill = activeBill || getActiveBill();
    const st = toNum(b.Stok), mn = toNum(b.StokMin);
    const units = getUnitsForBarang(b);
    const chosen = UI.selectedUnitByBarang[b.ID] || units[0];
    const inCartItem = (bill.items || []).find(it => it.BarangID === b.ID && it.Satuan === chosen.satuan);
    const qtyInCart = inCartItem ? toNum(inCartItem.Qty) : 0;

    const stBadge = st <= 0
      ? `<span class="badge badge-danger">Habis</span>`
      : (st <= mn ? `<span class="badge badge-warning">${num(st)} ${esc(b.Satuan)}</span>` : `<span class="badge badge-neutral">${num(st)} ${esc(b.Satuan)}</span>`);

    const controlHtml = qtyInCart > 0 ? `
      <div class="pos-inline-stepper">
        <button type="button" class="step-minus" onclick="App.stepBarangCard('${esc(b.ID)}', -1)" aria-label="Kurangi ${esc(b.Nama)}">−</button>
        <span class="step-qty tnum">${num(qtyInCart)}</span>
        <button type="button" class="step-plus" onclick="App.stepBarangCard('${esc(b.ID)}', 1)" aria-label="Tambah ${esc(b.Nama)}">+</button>
      </div>
    ` : `
      <button type="button" class="btn btn-primary btn-sm" style="min-height:38px;border-radius:11px;padding:0 14px;" onclick="App.addBarangToCart('${esc(b.ID)}')">+ Tambah</button>
    `;

    const unitPillsHtml = units.length > 1 ? `
      <div class="unit-pills" style="padding-top:6px;border-top:1px solid var(--border-subtle);">
        ${units.map((u, idx) => `
          <button type="button" class="unit-pill ${chosen.satuan === u.satuan ? 'active' : ''}" onclick="event.stopPropagation();App.selectProdUnit('${esc(b.ID)}', ${idx})">${esc(u.satuan)}</button>
        `).join('')}
      </div>
    ` : '';

    return `
      <div class="prod-card ${qtyInCart > 0 ? 'in-cart' : ''} ${st <= 0 ? 'out-of-stock' : ''}">
        <!-- Tampilan Desktop Bersih Tanpa Tombol -/+ (Klik Kartu Langsung Masuk Keranjang) -->
        <div class="pos-desktop-card" onclick="App.addBarangToCart('${esc(b.ID)}')">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${b.Foto ? `<img src="${esc(b.Foto)}" alt="${esc(b.Nama)}" class="pos-card-banner">` : ''}
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="prod-sku">${esc(b.Kode)}</span>
              ${stBadge}
              ${qtyInCart > 0 ? `<span class="badge badge-info tnum" style="margin-left:auto;">×${num(qtyInCart)}</span>` : ''}
            </div>
            <div class="prod-title" style="margin:0;">${esc(b.Nama)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:auto;">
            ${unitPillsHtml}
            <div class="prod-price tnum">${rp(chosen.harga)} <small>/ ${esc(chosen.satuan).toLowerCase()}</small></div>
          </div>
        </div>

        <!-- Tampilan Mobile Tetap Menggunakan Tombol + Tambah & Stepper [- | 1 | +] -->
        <div class="pos-mobile-row">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
              <div class="m-thumb-box" onclick="App.addBarangToCart('${esc(b.ID)}')" style="cursor:pointer;">
                ${b.Foto ? `<img src="${esc(b.Foto)}" alt="">` : ICONS.barang}
              </div>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="prod-sku">${esc(b.Kode)}</span>
                  ${stBadge}
                </div>
                <div class="prod-title" onclick="App.addBarangToCart('${esc(b.ID)}')">${esc(b.Nama)}</div>
                <div class="prod-price tnum" style="margin-top:3px;">${rp(chosen.harga)} <small>/ ${esc(chosen.satuan).toLowerCase()}</small></div>
              </div>
            </div>
            ${controlHtml}
          </div>
          ${unitPillsHtml}
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 4: RIWAYAT TRANSAKSI (Tabel Desktop + Kartu Mobile Tanpa Geser)
  // ========================================================================
  function viewRiwayat() {
    const d = Store.data;
    const riwayatHari = toNum((d.pengaturan || {}).riwayat_hari);
    const q = UI.riwayatQ.toLowerCase().trim();

    const list = (d.transaksi || []).slice().sort((a, b) => String(b.Tanggal || '').localeCompare(String(a.Tanggal || ''))).filter(t => {
      if (UI.riwayatStatus !== 'SEMUA' && t.Status !== UI.riwayatStatus) return false;
      if (UI.riwayatMetode && t.Metode !== UI.riwayatMetode) return false;
      const tgl = String(t.Tanggal || '').slice(0, 10);
      if (UI.riwayatTglDari && tgl < UI.riwayatTglDari) return false;
      if (UI.riwayatTglSampai && tgl > UI.riwayatTglSampai) return false;
      if (q && !(String(t.No || '').toLowerCase().includes(q) || String(t.Pelanggan || '').toLowerCase().includes(q) || String(t.Kasir || '').toLowerCase().includes(q))) return false;
      return true;
    });

    const aktifList = list.filter(t => t.Status !== 'Batal');
    const omsetFilter = aktifList.reduce((a, t) => a + toNum(t.Total), 0);

    // Peta ringkasan item per nota untuk tampilan mobile seperti Gambar 7
    const itemSummaryByNo = {};
    (d.detailTransaksi || []).forEach(dt => {
      const k = String(dt.No || '');
      if (!itemSummaryByNo[k]) itemSummaryByNo[k] = [];
      itemSummaryByNo[k].push(dt.Nama);
    });

    return `
      <div class="page-header">
        <div>
          <h1>Riwayat Transaksi &amp; Laporan</h1>
          <p>Arsip penjualan, nota tempo proyek, cetak ulang struk, dan ekspor laporan.</p>
        </div>
        <div class="header-actions">
          ${riwayatHari > 0 ? `<button type="button" class="btn" onclick="App.loadAllHistory()">⏳ Muat Lebih Lama</button>` : ''}
          <button type="button" class="btn" onclick="App.exportRiwayatCsv()">⬇ Ekspor CSV</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          ${ICONS.search}
          <input class="input" type="search" placeholder="Cari No. Transaksi, Pelanggan, atau Kasir..." value="${esc(UI.riwayatQ)}" oninput="App.setFilter('riwayatQ', this.value)">
        </div>
        <input class="input" type="date" style="width:auto;flex:1 1 135px;" value="${esc(UI.riwayatTglDari)}" onchange="App.setFilter('riwayatTglDari', this.value)" title="Dari Tanggal">
        <input class="input" type="date" style="width:auto;flex:1 1 135px;" value="${esc(UI.riwayatTglSampai)}" onchange="App.setFilter('riwayatTglSampai', this.value)" title="Sampai Tanggal">
        <select class="input" style="width:auto;flex:1 1 150px;" onchange="App.setFilter('riwayatMetode', this.value)">
          <option value="">Semua Pembayaran</option>
          ${['Tunai', 'Transfer', 'QRIS', 'Kombinasi', 'Piutang'].map(m => `<option value="${m}" ${UI.riwayatMetode === m ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>

      <div class="chip-row" style="margin-bottom:12px;">
        ${[
          { k: 'SEMUA', l: 'Semua (' + (d.transaksi || []).length + ')' },
          { k: 'Selesai', l: 'Selesai' },
          { k: 'Piutang', l: 'Piutang / Tempo' },
          { k: 'Menunggu Persetujuan', l: 'Menunggu Acc' },
          { k: 'Batal', l: 'Void / Batal' }
        ].map(c => `<button type="button" class="chip ${UI.riwayatStatus === c.k ? 'active' : ''}" onclick="App.setFilter('riwayatStatus', '${c.k}')">${c.l}</button>`).join('')}
      </div>

      <!-- TABEL DESKTOP -->
      <div class="table-card desktop-only">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>No. Transaksi</th><th>Tanggal &amp; Waktu</th><th>Pelanggan</th><th class="text-right">Total</th><th>Metode</th><th>Kasir</th><th>Status</th><th class="text-right">Aksi</th></tr>
            </thead>
            <tbody>
              ${list.length === 0 ? `<tr><td colspan="8" class="text-center text-muted">Tidak ada transaksi pada filter ini.</td></tr>` : list.map(t => `
                <tr>
                  <td><button type="button" class="tx-link" onclick="App.openReceiptModal('${esc(t.No)}')">#${esc(t.No)}</button></td>
                  <td>${fmtDateTime(t.Tanggal)}</td>
                  <td>
                    <div class="fw-600">${esc(t.Pelanggan)}</div>
                    ${t.Catatan ? `<small class="text-muted">${esc(t.Catatan)}</small>` : ''}
                  </td>
                  <td class="text-right fw-700 tnum">${rp(t.Total)}</td>
                  <td><span class="badge badge-neutral">${esc(t.Metode)}</span></td>
                  <td>${esc(t.Kasir)}</td>
                  <td>${renderTxStatusBadge(t.Status)}</td>
                  <td class="text-right">
                    <div class="action-row-inline">
                      <button type="button" class="btn btn-sm" onclick="App.openReceiptModal('${esc(t.No)}')">Nota</button>
                      ${t.Status !== 'Batal' ? `<button type="button" class="act-icon-btn danger" title="Batalkan / Void" onclick="App.voidTransaksi('${esc(t.No)}')">${ICONS.trash}</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div style="padding:12px 18px;border-top:1px solid var(--border-subtle);background:var(--bg-elevated);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13.5px;">
          <span>Menampilkan <b>${list.length}</b> transaksi</span>
          <span class="tnum">Total Terhitung (Non-Void): <b class="text-primary-blue">${rp(omsetFilter)}</b></span>
        </div>
      </div>

      <!-- KARTU MOBILE TANPA GESER (Persis Gambar 7!) -->
      <div class="mobile-only">
        ${list.length === 0 ? `<div class="card text-center text-muted">Tidak ada transaksi.</div>` : list.map(t => {
          const itemsTxt = (itemSummaryByNo[String(t.No)] || []).slice(0, 2).join(', ');
          return `
            <div class="m-card" onclick="App.openReceiptModal('${esc(t.No)}')" style="cursor:pointer;">
              <div class="m-card-row">
                <span class="tx-link">#${esc(t.No)}</span>
                ${renderTxStatusBadge(t.Status)}
              </div>
              <div class="m-card-row">
                <b style="font-size:15px;">${esc(t.Pelanggan)}</b>
                <b class="tnum" style="font-size:15.5px;">${rp(t.Total)}</b>
              </div>
              <div class="m-card-row" style="align-items:flex-end;">
                <div class="text-muted" style="font-size:12px;min-width:0;">
                  <div>${fmtDateTime(t.Tanggal)} • ${esc(t.Kasir)} • ${esc(t.Metode)}</div>
                  ${itemsTxt ? `<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(itemsTxt)}</div>` : ''}
                </div>
                ${t.Status !== 'Batal' ? `<button type="button" class="act-icon-btn danger" title="Void" onclick="event.stopPropagation();App.voidTransaksi('${esc(t.No)}')">${ICONS.trash}</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ========================================================================
  // VIEW 5: PELANGGAN & CRM (Bebas Error Numerik + Hapus Pelanggan + Kartu Mobile)
  // ========================================================================
  function viewPelanggan() {
    const d = Store.data;
    const pelangganList = d.pelanggan || [];
    const crmList = d.crmKontak || [];

    return `
      <div class="page-header">
        <div>
          <h1>Pelanggan &amp; CRM WhatsApp</h1>
          <p>Kelola buku kontak pembeli, kontraktor proyek, serta kirim broadcast WhatsApp.</p>
        </div>
        <div class="header-actions">
          ${isAdmin() && UI.pelangganTab === 'crm' ? `
            <button type="button" class="btn" onclick="App.syncCrm()">🔄 Sinkronkan CRM</button>
            <button type="button" class="btn btn-primary" onclick="App.openBlastWaModal()">📣 Broadcast WA</button>
          ` : `
            <button type="button" class="btn btn-primary" onclick="App.openPelangganModal()">+ Tambah Pelanggan</button>
          `}
        </div>
      </div>

      ${isAdmin() ? `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${UI.pelangganTab === 'master' ? 'active' : ''}" onclick="App.setSubTab('pelangganTab', 'master')">Daftar Pelanggan (${pelangganList.length})</button>
          <button type="button" class="tab-btn ${UI.pelangganTab === 'crm' ? 'active' : ''}" onclick="App.setSubTab('pelangganTab', 'crm')">CRM Kontak &amp; Opt-Out WA (${crmList.length})</button>
        </div>
      ` : ''}

      ${UI.pelangganTab === 'crm' && isAdmin() ? `
        <div class="table-card desktop-only">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Nama Kontak</th><th>No. WhatsApp</th><th>Segmen / Sumber</th><th>Status Broadcast</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${crmList.length === 0 ? `<tr><td colspan="6" class="text-center text-muted">Klik "Sinkronkan CRM" untuk menarik data Pelanggan &amp; Supplier.</td></tr>` : crmList.map(c => `
                  <tr>
                    <td class="fw-700">${esc(c.Nama)}</td>
                    <td class="tnum">${esc(c.NoWA || '-')}</td>
                    <td><span class="badge badge-info">${esc(c.Segmen)}</span> <small class="text-muted">(${esc(c.Sumber)})</small></td>
                    <td><span class="badge ${c.OptOut === 'YA' ? 'badge-danger' : 'badge-success'}">${c.OptOut === 'YA' ? 'Opt-Out' : 'Aktif'}</span></td>
                    <td>${esc(c.Catatan || '-')}</td>
                    <td class="text-right">
                      <button type="button" class="btn btn-sm" onclick="App.toggleCrmOptOut('${esc(c.KontakID)}')">${c.OptOut === 'YA' ? 'Aktifkan' : 'Opt-Out'}</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="mobile-only">
          ${crmList.length === 0 ? `<div class="card text-center text-muted">Klik "Sinkronkan CRM" di atas.</div>` : crmList.map(c => `
            <div class="m-card">
              <div class="m-card-row"><b>${esc(c.Nama)}</b><span class="badge ${c.OptOut === 'YA' ? 'badge-danger' : 'badge-success'}">${c.OptOut === 'YA' ? 'Opt-Out' : 'Aktif'}</span></div>
              <div class="m-card-row"><span class="text-muted tnum">${esc(c.NoWA || '-')} • ${esc(c.Segmen)}</span><button type="button" class="btn btn-sm" onclick="App.toggleCrmOptOut('${esc(c.KontakID)}')">${c.OptOut === 'YA' ? 'Aktifkan' : 'Opt-Out'}</button></div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="table-card desktop-only">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Nama Pelanggan</th><th>Tipe</th><th>WhatsApp</th><th>Alamat</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${pelangganList.length === 0 ? `<tr><td colspan="6" class="text-center text-muted">Belum ada pelanggan terdaftar.</td></tr>` : pelangganList.map(p => {
                  const waStr = String(p.WhatsApp === null || p.WhatsApp === undefined ? '' : p.WhatsApp).trim();
                  const waHref = cleanWaLink(waStr);
                  return `
                    <tr>
                      <td class="fw-700">${esc(p.Nama)}</td>
                      <td><span class="badge badge-info">${esc(p.Tipe || 'Eceran')}</span></td>
                      <td class="tnum">${waHref ? `<a href="https://wa.me/${esc(waHref)}" target="_blank" rel="noopener">${esc(waStr)} ↗</a>` : '-'}</td>
                      <td>${esc(p.Alamat || '-')}</td>
                      <td>${esc(p.Catatan || '-')}</td>
                      <td class="text-right">
                        <div class="action-row-inline">
                          <button type="button" class="act-icon-btn" title="Ubah Pelanggan" onclick="App.openPelangganModal('${esc(p.ID)}')">${ICONS.edit}</button>
                          ${isAdmin() ? `<button type="button" class="act-icon-btn danger" title="Hapus Pelanggan" onclick="App.hapusPelanggan('${esc(p.ID)}')">${ICONS.trash}</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="mobile-only">
          ${pelangganList.length === 0 ? `<div class="card text-center text-muted">Belum ada pelanggan terdaftar.</div>` : pelangganList.map(p => {
            const waStr = String(p.WhatsApp === null || p.WhatsApp === undefined ? '' : p.WhatsApp).trim();
            const waHref = cleanWaLink(waStr);
            return `
              <div class="m-card">
                <div class="m-card-row">
                  <div>
                    <b style="font-size:15px;">${esc(p.Nama)}</b>
                    <div class="text-muted" style="font-size:12px;">${esc(p.Alamat || 'Alamat belum diisi')}</div>
                  </div>
                  <span class="badge badge-info">${esc(p.Tipe || 'Eceran')}</span>
                </div>
                <div class="m-card-row" style="padding-top:6px;border-top:1px solid var(--border-subtle);">
                  <span class="tnum" style="font-size:13px;">${waHref ? `<a href="https://wa.me/${esc(waHref)}" target="_blank" rel="noopener">WA: ${esc(waStr)} ↗</a>` : '<span class="text-muted">Tanpa WA</span>'}</span>
                  <div class="action-row-inline">
                    <button type="button" class="act-icon-btn" title="Ubah" onclick="App.openPelangganModal('${esc(p.ID)}')">${ICONS.edit}</button>
                    ${isAdmin() ? `<button type="button" class="act-icon-btn danger" title="Hapus" onclick="App.hapusPelanggan('${esc(p.ID)}')">${ICONS.trash}</button>` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // ========================================================================
  // VIEW 6: STOK & SUPPLIER (Desktop Table + Mobile Cards)
  // ========================================================================
  function viewStok() {
    const d = Store.data;
    const totalHutang = (d.hutangSupplier || []).filter(h => h.Status !== 'Lunas').reduce((a, h) => a + toNum(h.Sisa), 0);
    const opPending = (d.stokOpname || []).filter(o => o.Status === 'Menunggu');

    return `
      <div class="page-header">
        <div>
          <h1>Manajemen Stok &amp; Supplier</h1>
          <p>Catat barang masuk, stok keluar/rusak, opname fisik, serta hutang &amp; konsinyasi supplier.</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" onclick="App.openStokMasukModal()">+ Stok Masuk</button>
          <button type="button" class="btn" onclick="App.openStokKeluarModal()">− Stok Keluar</button>
          <button type="button" class="btn" onclick="App.openOpnameModal()">📋 Opname</button>
        </div>
      </div>

      <div class="tab-bar">
        <button type="button" class="tab-btn ${UI.stokTab === 'masuk' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'masuk')">Stok Masuk (${(d.stokMasuk || []).length})</button>
        <button type="button" class="tab-btn ${UI.stokTab === 'keluar' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'keluar')">Stok Keluar (${(d.stokKeluar || []).length})</button>
        <button type="button" class="tab-btn ${UI.stokTab === 'opname' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'opname')">Opname ${opPending.length ? '(' + opPending.length + ')' : ''}</button>
        ${isAdmin() ? `<button type="button" class="tab-btn ${UI.stokTab === 'supplier' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'supplier')">Supplier &amp; Hutang (${rp(totalHutang)})</button>` : ''}
      </div>

      ${UI.stokTab === 'masuk' ? `
        <div class="table-card desktop-only"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Barang &amp; Satuan</th><th class="text-right">Qty Masuk</th><th class="text-right">Harga Beli</th><th>Supplier</th><th>Status</th><th>Pencatat</th></tr></thead>
          <tbody>
            ${(d.stokMasuk || []).slice().reverse().map(sm => `
              <tr>
                <td>${fmtDateTime(sm.Tanggal)}</td>
                <td class="fw-700">${esc(sm.Barang)} (${esc(sm.Satuan)})</td>
                <td class="text-right text-success fw-700 tnum">+${num(sm.Qty)} ${esc(sm.Satuan)}</td>
                <td class="text-right tnum">${rp(sm.HargaBeli)}</td>
                <td>${esc(sm.Supplier || '-')}</td>
                <td>${sm.HutangID ? `<span class="badge badge-warning">Hutang</span>` : '<span class="badge badge-success">Lunas</span>'}</td>
                <td>${esc(sm.Pencatat)}</td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada catatan stok masuk.</td></tr>'}
          </tbody>
        </table></div></div>
        <div class="mobile-only">
          ${(d.stokMasuk || []).slice().reverse().map(sm => `
            <div class="m-card">
              <div class="m-card-row"><b>${esc(sm.Barang)}</b><span class="text-success fw-700 tnum">+${num(sm.Qty)} ${esc(sm.Satuan)}</span></div>
              <div class="m-card-row"><span class="text-muted" style="font-size:12px;">${fmtDateTime(sm.Tanggal)} • ${esc(sm.Supplier || '-')}</span><span class="tnum fw-600">${rp(sm.HargaBeli)}</span></div>
            </div>
          `).join('') || '<div class="card text-center text-muted">Belum ada stok masuk.</div>'}
        </div>
      ` : ''}

      ${UI.stokTab === 'keluar' ? `
        <div class="table-card desktop-only"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Barang</th><th class="text-right">Qty Keluar</th><th>Alasan</th><th>Catatan</th><th>Pencatat</th></tr></thead>
          <tbody>
            ${(d.stokKeluar || []).slice().reverse().map(sk => `
              <tr>
                <td>${fmtDateTime(sk.Tanggal)}</td>
                <td class="fw-700">${esc(sk.Barang)}</td>
                <td class="text-right text-danger fw-700 tnum">-${num(sk.Qty)} ${esc(sk.Satuan)}</td>
                <td><span class="badge badge-warning">${esc(sk.Alasan)}</span></td>
                <td>${esc(sk.Catatan || '-')}</td>
                <td>${esc(sk.Pencatat)}</td>
              </tr>
            `).join('') || '<tr><td colspan="6" class="text-center text-muted">Belum ada catatan stok keluar.</td></tr>'}
          </tbody>
        </table></div></div>
        <div class="mobile-only">
          ${(d.stokKeluar || []).slice().reverse().map(sk => `
            <div class="m-card">
              <div class="m-card-row"><b>${esc(sk.Barang)}</b><span class="text-danger fw-700 tnum">-${num(sk.Qty)} ${esc(sk.Satuan)}</span></div>
              <div class="m-card-row"><span class="text-muted" style="font-size:12px;">${fmtDateTime(sk.Tanggal)}</span><span class="badge badge-warning">${esc(sk.Alasan)}</span></div>
            </div>
          `).join('') || '<div class="card text-center text-muted">Belum ada stok keluar.</div>'}
        </div>
      ` : ''}

      ${UI.stokTab === 'opname' ? `
        <div class="table-card desktop-only"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal / Batch</th><th>Barang</th><th class="text-right">Stok Sistem</th><th class="text-right">Stok Fisik</th><th class="text-right">Selisih</th><th>Status</th><th>Pengaju</th></tr></thead>
          <tbody>
            ${(d.stokOpname || []).slice().reverse().map(op => `
              <tr>
                <td><div>${fmtDate(op.Tanggal)}</div><small class="text-muted">${esc(op.Batch)}</small></td>
                <td class="fw-600">${esc(op.Barang)}</td>
                <td class="text-right tnum">${num(op.StokSistem)}</td>
                <td class="text-right fw-700 tnum">${num(op.StokFisik)}</td>
                <td class="text-right fw-700 tnum ${toNum(op.Selisih) < 0 ? 'text-danger' : 'text-success'}">${toNum(op.Selisih) > 0 ? '+' : ''}${num(op.Selisih)}</td>
                <td><span class="badge ${op.Status === 'Disetujui' ? 'badge-success' : (op.Status === 'Ditolak' ? 'badge-danger' : 'badge-warning')}">${esc(op.Status)}</span></td>
                <td>${esc(op.Pengaju)}</td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada riwayat stok opname.</td></tr>'}
          </tbody>
        </table></div></div>
        <div class="mobile-only">
          ${(d.stokOpname || []).slice().reverse().map(op => `
            <div class="m-card">
              <div class="m-card-row"><b>${esc(op.Barang)}</b><span class="badge ${op.Status === 'Disetujui' ? 'badge-success' : 'badge-warning'}">${esc(op.Status)}</span></div>
              <div class="m-card-row"><span class="text-muted tnum">Sistem: ${num(op.StokSistem)} &rarr; Fisik: <b>${num(op.StokFisik)}</b></span><b class="tnum ${toNum(op.Selisih) < 0 ? 'text-danger' : 'text-success'}">${toNum(op.Selisih) > 0 ? '+' : ''}${num(op.Selisih)}</b></div>
            </div>
          `).join('') || '<div class="card text-center text-muted">Belum ada riwayat opname.</div>'}
        </div>
      ` : ''}

      ${UI.stokTab === 'supplier' && isAdmin() ? `
        <div class="grid-2col">
          <div class="card">
            <div class="card-head"><h3>Hutang &amp; Konsinyasi Supplier</h3></div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${(d.hutangSupplier || []).map(h => `
                <div style="padding:12px;border:1px solid var(--border-subtle);border-radius:12px;">
                  <div class="m-card-row"><b>${esc(h.Supplier)}</b><span class="badge ${h.Status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${esc(h.Status)}</span></div>
                  <div class="m-card-row" style="margin-top:6px;">
                    <span class="text-muted" style="font-size:12px;">Total ${rp(h.Total)} • Tempo ${fmtDate(h.JatuhTempo)}</span>
                    <b class="text-danger tnum">Sisa ${rp(h.Sisa)}</b>
                  </div>
                  ${toNum(h.Sisa) > 0 ? `<div style="margin-top:8px;text-align:right;"><button type="button" class="btn btn-primary btn-sm" onclick="App.openBayarHutangModal('${esc(h.ID)}')">Cicil / Bayar</button></div>` : ''}
                </div>
              `).join('') || '<p class="text-muted">Tidak ada hutang supplier.</p>'}
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <h3>Master Supplier</h3>
              <button type="button" class="btn btn-sm btn-primary" onclick="App.openSupplierModal()">+ Supplier</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${(d.supplier || []).map(s => `
                <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:10px;" class="m-card-row">
                  <div><b>${esc(s.Nama)}</b><div class="text-muted" style="font-size:12px;">${esc(s.Telepon || '-')} • ${esc(s.Alamat || '-')}</div></div>
                  <button type="button" class="act-icon-btn danger" title="Hapus Supplier" onclick="App.hapusSupplier('${esc(s.ID)}')">${ICONS.trash}</button>
                </div>
              `).join('') || '<p class="text-muted">Belum ada supplier.</p>'}
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ========================================================================
  // VIEW 7: PENGELUARAN (Bisa Edit + Keterangan Opsional + Hapus Admin)
  // ========================================================================
  function viewPengeluaran() {
    const list = (Store.data.pengeluaran || []).slice().reverse();
    const total = list.reduce((a, x) => a + toNum(x.Jumlah), 0);

    return `
      <div class="page-header">
        <div>
          <h1>Pengeluaran Operasional</h1>
          <p>Catat biaya BBM pengiriman, bongkar muat, listrik, konsumsi, dan perawatan.</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" onclick="App.openPengeluaranModal()">+ Catat Pengeluaran</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;padding:12px 16px;">
        <div class="m-card-row"><span>Total Pengeluaran Tercatat (${list.length} item)</span><b class="tnum text-danger" style="font-size:17px;">${rp(total)}</b></div>
      </div>

      <div class="table-card desktop-only">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th class="text-right">Nominal</th><th>Pencatat</th><th class="text-right">Aksi</th></tr></thead>
            <tbody>
              ${list.map(e => `
                <tr>
                  <td>${fmtDateTime(e.Tanggal)}</td>
                  <td><span class="badge badge-neutral">${esc(e.Kategori)}</span></td>
                  <td class="${e.Keterangan ? 'fw-600' : 'text-muted'}">${esc(e.Keterangan || '—')}</td>
                  <td class="text-right fw-700 tnum text-danger">${rp(e.Jumlah)}</td>
                  <td>${esc(e.Pencatat)}</td>
                  <td class="text-right">
                    <div class="action-row-inline">
                      <button type="button" class="act-icon-btn" title="Ubah Pengeluaran" onclick="App.openPengeluaranModal('${esc(e.ID)}')">${ICONS.edit}</button>
                      ${isAdmin() ? `<button type="button" class="act-icon-btn danger" title="Hapus Pengeluaran" onclick="App.hapusPengeluaran('${esc(e.ID)}')">${ICONS.trash}</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="text-center text-muted">Belum ada catatan pengeluaran.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="mobile-only">
        ${list.map(e => `
          <div class="m-card">
            <div class="m-card-row">
              <b>${esc(e.Keterangan || e.Kategori)}</b>
              <b class="tnum text-danger">${rp(e.Jumlah)}</b>
            </div>
            <div class="m-card-row">
              <span class="text-muted" style="font-size:12px;">${fmtDateTime(e.Tanggal)} • ${esc(e.Pencatat)}</span>
              <div class="action-row-inline">
                <span class="badge badge-neutral">${esc(e.Kategori)}</span>
                <button type="button" class="act-icon-btn" title="Ubah Pengeluaran" onclick="App.openPengeluaranModal('${esc(e.ID)}')">${ICONS.edit}</button>
                ${isAdmin() ? `<button type="button" class="act-icon-btn danger" title="Hapus Pengeluaran" onclick="App.hapusPengeluaran('${esc(e.ID)}')">${ICONS.trash}</button>` : ''}
              </div>
            </div>
          </div>
        `).join('') || '<div class="card text-center text-muted">Belum ada catatan pengeluaran.</div>'}
      </div>
    `;
  }

  // ========================================================================
  // VIEW 8: PIUTANG, TITIPAN & TAGIHAN (Lengkap Riwayat Bayar & Pengambilan!)
  // ========================================================================
  function viewPiutang() {
    const d = Store.data;
    const today = todayStr();
    const pendingGroups = {};
    (d.pembayaran || []).filter(p => p.Status === 'Menunggu').forEach(p => {
      const g = p.GrupBayar || p.PembayaranID;
      if (!pendingGroups[g]) pendingGroups[g] = { grup: g, items: [], total: 0, metode: p.Metode, bukti: p.BuktiURL, tgl: p.TanggalBayar };
      pendingGroups[g].items.push(p);
      pendingGroups[g].total += toNum(p.Jumlah);
    });
    const pendingList = Object.values(pendingGroups);

    return `
      <div class="page-header">
        <div>
          <h1>Piutang, Titipan &amp; Tagihan</h1>
          <p>Kelola cicilan nota tempo kasir, pengambilan titipan material, serta tagihan proyek ber-kwitansi QR.</p>
        </div>
        <div class="header-actions">
          ${UI.piutangTab === 'piutang' ? `<button type="button" class="btn btn-primary" onclick="App.openPiutangManualModal()">+ Catat Piutang</button>` : ''}
          ${UI.piutangTab === 'titipan' ? `<button type="button" class="btn btn-primary" onclick="App.openTitipanModal()">+ Catat Titipan</button>` : ''}
          ${UI.piutangTab === 'tagihan' && isAdmin() ? `<button type="button" class="btn btn-primary" onclick="App.openTerbitTagihanModal()">+ Terbitkan Tagihan</button>` : ''}
        </div>
      </div>

      <div class="tab-bar">
        <button type="button" class="tab-btn ${UI.piutangTab === 'piutang' ? 'active' : ''}" onclick="App.setSubTab('piutangTab', 'piutang')">Piutang Kasir (${(d.piutang || []).length})</button>
        <button type="button" class="tab-btn ${UI.piutangTab === 'titipan' ? 'active' : ''}" onclick="App.setSubTab('piutangTab', 'titipan')">Titipan (${(d.titipan || []).length})</button>
        <button type="button" class="tab-btn ${UI.piutangTab === 'tagihan' ? 'active' : ''}" onclick="App.setSubTab('piutangTab', 'tagihan')">Tagihan Proyek ${pendingList.length ? '(' + pendingList.length + ')' : ''}</button>
      </div>

      ${UI.piutangTab === 'piutang' ? `
        <div class="table-card desktop-only"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>No. Nota</th><th>Pelanggan</th><th class="text-right">Total</th><th class="text-right">Dibayar</th><th class="text-right">Sisa</th><th>Jatuh Tempo</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            ${(d.piutang || []).map(pt => {
              const overdue = pt.Status !== 'Lunas' && pt.JatuhTempo && String(pt.JatuhTempo).slice(0, 10) < today;
              const riw = parsePiutangRiwayat(pt);
              return `
                <tr>
                  <td class="fw-700" style="font-family:var(--font-mono);">${esc(pt.No)}</td>
                  <td class="fw-700">${esc(pt.Pelanggan)}</td>
                  <td class="text-right tnum">${rp(pt.Jumlah)}</td>
                  <td class="text-right tnum text-success">${rp(pt.SudahDibayar)}</td>
                  <td class="text-right fw-700 tnum text-danger">${rp(pt.Sisa)}</td>
                  <td>${fmtDate(pt.JatuhTempo)} ${overdue ? '<span class="badge badge-danger">Lewat</span>' : ''}</td>
                  <td><span class="badge ${pt.Status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${esc(pt.Status)}</span></td>
                  <td class="text-right">
                    <div class="action-row-inline">
                      <button type="button" class="btn btn-sm" onclick="App.openRiwayatPiutangModal('${esc(pt.ID)}')">🕒 Riwayat (${riw.length})</button>
                      ${toNum(pt.Sisa) > 0
                        ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openBayarPiutangModal('${esc(pt.ID)}')">Bayar Cicilan</button>`
                        : `<button type="button" class="btn btn-sm" onclick="App.cetakKwitansiPiutang('${esc(pt.ID)}')">🧾 Kwitansi QR</button>`}
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || '<tr><td colspan="8" class="text-center text-muted">Belum ada piutang pelanggan.</td></tr>'}
          </tbody>
        </table></div></div>
        <div class="mobile-only">
          ${(d.piutang || []).map(pt => {
            const riw = parsePiutangRiwayat(pt);
            return `
              <div class="m-card">
                <div class="m-card-row"><b>${esc(pt.Pelanggan)}</b><span class="badge ${pt.Status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${esc(pt.Status)}</span></div>
                <div class="m-card-row"><span class="text-muted" style="font-size:12px;">#${esc(pt.No)} • Tempo ${fmtDate(pt.JatuhTempo)}</span><b class="text-danger tnum">Sisa ${rp(pt.Sisa)}</b></div>
                <div class="m-card-row" style="padding-top:6px;border-top:1px solid var(--border-subtle);">
                  <span class="text-success tnum" style="font-size:12.5px;">Dibayar: <b>${rp(pt.SudahDibayar)}</b></span>
                  <div class="action-row-inline">
                    <button type="button" class="btn btn-sm" onclick="App.openRiwayatPiutangModal('${esc(pt.ID)}')">🕒 Riwayat (${riw.length})</button>
                    ${toNum(pt.Sisa) > 0
                      ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openBayarPiutangModal('${esc(pt.ID)}')">Bayar</button>`
                      : `<button type="button" class="btn btn-sm" onclick="App.cetakKwitansiPiutang('${esc(pt.ID)}')">🧾 QR</button>`}
                  </div>
                </div>
              </div>
            `;
          }).join('') || '<div class="card text-center text-muted">Belum ada piutang pelanggan.</div>'}
        </div>
      ` : ''}

      ${UI.piutangTab === 'titipan' ? `
        <div class="table-card desktop-only"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Pelanggan</th><th>Barang Titipan</th><th class="text-right">Sisa Titipan</th><th>Status</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            ${(d.titipan || []).map(tp => {
              const parsed = parseTitipanCatatan(tp.Catatan);
              return `
                <tr>
                  <td>${fmtDate(tp.Tanggal)}</td>
                  <td class="fw-700">${esc(tp.Pelanggan)}</td>
                  <td>${esc(tp.Barang)}</td>
                  <td class="text-right fw-700 tnum">${tp.Status === 'Sudah Diambil' ? '0' : num(tp.Jumlah)} ${esc(tp.Satuan)}</td>
                  <td><span class="badge ${tp.Status === 'Sudah Diambil' ? 'badge-success' : 'badge-warning'}">${esc(tp.Status)}</span></td>
                  <td>${esc(parsed.note || '-')}</td>
                  <td class="text-right">
                    <div class="action-row-inline">
                      <button type="button" class="btn btn-sm" onclick="App.openRiwayatTitipanModal('${esc(tp.ID)}')">🕒 Riwayat (${parsed.riwayat.length})</button>
                      ${tp.Status !== 'Sudah Diambil' ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openAmbilTitipanModal('${esc(tp.ID)}')">Serahkan</button>` : ''}
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada titipan barang.</td></tr>'}
          </tbody>
        </table></div></div>
        <div class="mobile-only">
          ${(d.titipan || []).map(tp => {
            const parsed = parseTitipanCatatan(tp.Catatan);
            return `
              <div class="m-card">
                <div class="m-card-row"><b>${esc(tp.Pelanggan)}</b><span class="badge ${tp.Status === 'Sudah Diambil' ? 'badge-success' : 'badge-warning'}">${esc(tp.Status)}</span></div>
                <div class="m-card-row">
                  <span>${esc(tp.Barang)} (<b>${tp.Status === 'Sudah Diambil' ? '0' : num(tp.Jumlah)} ${esc(tp.Satuan)}</b>)</span>
                  <span class="text-muted" style="font-size:12px;">${fmtDate(tp.Tanggal)}</span>
                </div>
                ${parsed.note ? `<div class="text-muted" style="font-size:12px;">${esc(parsed.note)}</div>` : ''}
                <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:6px;border-top:1px solid var(--border-subtle);">
                  <button type="button" class="btn btn-sm" onclick="App.openRiwayatTitipanModal('${esc(tp.ID)}')">🕒 Riwayat (${parsed.riwayat.length})</button>
                  ${tp.Status !== 'Sudah Diambil' ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openAmbilTitipanModal('${esc(tp.ID)}')">Serahkan</button>` : ''}
                </div>
              </div>
            `;
          }).join('') || '<div class="card text-center text-muted">Belum ada titipan barang.</div>'}
        </div>
      ` : ''}

      ${UI.piutangTab === 'tagihan' ? `
        ${isAdmin() && pendingList.length > 0 ? `
          <div class="card" style="margin-bottom:14px;border-color:var(--primary);">
            <div class="card-head"><h3>Antrean Verifikasi Bukti Transfer (1-Klik)</h3></div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${pendingList.map(g => `
                <div style="padding:12px;border:1px solid var(--border-color);border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                  <div><b>Grup ${esc(g.grup)}</b> (${g.items.length} tagihan) — <b class="text-primary-blue tnum">${rp(g.total)}</b></div>
                  <div class="action-row-inline">
                    <button type="button" class="btn btn-success btn-sm" onclick="App.verifikasiGrupTagihan('${esc(g.grup)}', true)">✓ Setujui</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="App.verifikasiGrupTagihan('${esc(g.grup)}', false)">✕ Tolak</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="card" style="padding:0;overflow:hidden;">
          <div style="padding:12px 16px;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="fw-600">Daftar Tagihan Pelanggan Proyek</span>
            <button type="button" class="btn btn-sm btn-primary" onclick="App.openBayarMultiTagihanModal()">📤 Bayar 1 Bukti Banyak Tagihan</button>
          </div>
          <div style="padding:12px;display:flex;flex-direction:column;gap:10px;">
            ${(d.tagihan || []).filter(t => t.Status !== 'Dibatalkan').map(tg => `
              <div class="m-card">
                <div class="m-card-row"><b>${esc(tg.NamaPelanggan)}</b><span class="badge ${tg.Status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${esc(tg.Status)}</span></div>
                <div class="m-card-row"><span class="text-muted" style="font-size:12.5px;">${esc(tg.NamaTagihan)} • Tempo ${fmtDate(tg.JatuhTempo)}</span><b class="tnum">${rp(tg.Jumlah)}</b></div>
                <div style="display:flex;justify-content:flex-end;gap:6px;">
                  ${tg.Status === 'Lunas' ? `<button type="button" class="btn btn-sm" onclick="App.cetakKwitansiTagihan('${esc(tg.TagihanID)}')">🧾 Kwitansi QR</button>` : (isAdmin() && tg.Status === 'Belum Bayar' ? `<button type="button" class="act-icon-btn danger" title="Batalkan Tagihan" onclick="App.batalTagihan('${esc(tg.TagihanID)}')">${ICONS.trash}</button>` : '')}
                </div>
              </div>
            `).join('') || '<p class="text-center text-muted">Belum ada tagihan proyek.</p>'}
          </div>
        </div>
      ` : ''}
    `;
  }

  // ========================================================================
  // VIEW 9: KENDARAAN (Tombol Hapus Kendaraan + Kartu Simpel Gambar 8!)
  // ========================================================================
  function viewKendaraan() {
    const d = Store.data;
    const list = d.kendaraan || [];
    if (!UI.selectedKendaraanId && list.length) UI.selectedKendaraanId = list[0].ID;
    const selected = list.find(k => k.ID === UI.selectedKendaraanId) || list[0] || null;
    const due = getDueReminders();
    const estimasiBulan = (d.jadwalPengingat || []).filter(j => j.Status === 'Aktif').reduce((a, j) => a + toNum(j.Estimasi), 0);

    const q = UI.kendaraanQ.toLowerCase().trim();
    const filteredKnd = list.filter(k => {
      if (UI.kendaraanFilter !== 'SEMUA' && k.Jenis !== UI.kendaraanFilter) return false;
      if (q && !(String(k.Nama || '').toLowerCase().includes(q) || String(k.NoPolisi || '').toLowerCase().includes(q) || String(k.Pengemudi || '').toLowerCase().includes(q))) return false;
      return true;
    });

    return `
      <div class="page-header">
        <div>
          <h1>Manajemen Kendaraan &amp; Pengingat</h1>
          <p>Pantau armada pengiriman, jadwal pajak STNK, servis berkala, dan ganti oli.</p>
        </div>
        ${isAdmin() ? `
          <div class="header-actions">
            <button type="button" class="btn" onclick="App.openServisModal()">🔧 Catat Servis</button>
            <button type="button" class="btn" onclick="App.openPengingatModal()">🔔 + Pengingat</button>
            <button type="button" class="btn btn-primary" onclick="App.openKendaraanModal()">+ Tambah Kendaraan</button>
          </div>
        ` : ''}
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Total Armada</span></div><div class="kpi-value tnum">${list.length} Unit</div></div>
        <div class="kpi-card ${due.length ? 'alert-border' : ''}"><div class="kpi-top"><span class="kpi-label">Perlu Tindakan</span></div><div class="kpi-value tnum text-danger">${due.length} Jadwal</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Riwayat Servis</span></div><div class="kpi-value tnum text-success">${(d.catatanServis || []).length} Catatan</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Estimasi Biaya</span></div><div class="kpi-value tnum">${rp(estimasiBulan)}</div></div>
      </div>

      <div class="chip-row" style="margin-bottom:10px;">
        ${['SEMUA', 'Truk Engkel', 'Pick Up', 'Motor Kurir'].map(f => `
          <button type="button" class="chip ${UI.kendaraanFilter === f ? 'active' : ''}" onclick="App.setFilter('kendaraanFilter', '${f}')">${f === 'SEMUA' ? 'Semua Armada (' + list.length + ')' : f}</button>
        `).join('')}
      </div>

      <div class="filter-bar">
        <div class="search-box">
          ${ICONS.search}
          <input class="input" type="search" placeholder="Cari plat nomor, nama kendaraan, atau supir..." value="${esc(UI.kendaraanQ)}" oninput="App.setFilter('kendaraanQ', this.value)">
        </div>
      </div>

      <div class="grid-2col">
        <div style="display:grid;gap:12px;align-content:start;">
          ${filteredKnd.map(k => {
            const jadwalKnd = (d.jadwalPengingat || []).filter(j => j.KendaraanID === k.ID && j.Status === 'Aktif');
            const firstJadwal = jadwalKnd[0] || null;
            const days = firstJadwal ? Math.ceil((Date.parse(String(firstJadwal.JatuhTempo || '')) - Date.now()) / 86400000) : null;
            const isSel = selected && selected.ID === k.ID;

            return `
              <div class="card" style="padding:15px;border-color:${isSel ? 'var(--primary)' : 'var(--border-color)'};" onclick="App.selectKendaraan('${esc(k.ID)}')">
                <div class="m-card-row">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <div class="m-thumb-box">${ICONS.kendaraan}</div>
                    <div style="min-width:0;">
                      <div class="fw-700" style="font-size:16px;">${esc(k.Nama)}</div>
                      <div class="text-muted tnum" style="font-size:12.5px;">${esc(k.NoPolisi || '—')} • ${num(k.Odometer)} km</div>
                    </div>
                  </div>
                  <span class="badge badge-neutral" style="background:#0F172A;color:#fff;border-color:#0F172A;">${esc(k.Kapasitas || k.Jenis)}</span>
                </div>

                <button type="button" class="btn btn-block btn-sm" style="margin-top:10px;background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);" onclick="event.stopPropagation();App.openRiwayatServisPopup('${esc(k.ID)}')">
                  🕒 Riwayat Servis &amp; Oli (${(d.catatanServis || []).filter(s => s.KendaraanID === k.ID).length})
                </button>

                ${firstJadwal ? `
                  <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--bg-elevated);display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <div>
                      <div class="fw-600" style="font-size:13.5px;">${esc(firstJadwal.Judul)}</div>
                      <div class="text-muted" style="font-size:12px;">${fmtDate(firstJadwal.JatuhTempo)}</div>
                    </div>
                    <span class="badge ${days !== null && days <= 14 ? 'badge-danger' : (days !== null && days <= 35 ? 'badge-warning' : 'badge-info')}">
                      ${days === null || isNaN(days) ? '-' : (days < 0 ? 'Lewat ' + Math.abs(days) + ' hr' : days + ' Hari Lagi')}
                    </span>
                  </div>
                ` : ''}

                ${isAdmin() ? `
                  <div style="display:flex;align-items:center;gap:8px;margin-top:12px;">
                    <button type="button" class="btn btn-primary" style="flex:1;min-height:36px;" onclick="event.stopPropagation();${firstJadwal ? `App.selesaikanPengingat('${esc(firstJadwal.ID)}')` : `App.openPengingatModal('${esc(k.ID)}')`}">
                      ${firstJadwal ? 'Tandai Selesai' : '+ Jadwal Pajak/Servis'}
                    </button>
                    <div class="action-row-inline">
                      <button type="button" class="act-icon-btn" title="Tambah Pengingat" onclick="event.stopPropagation();App.openPengingatModal('${esc(k.ID)}')">${ICONS.bell}</button>
                      <button type="button" class="act-icon-btn" title="Ubah Kendaraan" onclick="event.stopPropagation();App.openKendaraanModal('${esc(k.ID)}')">${ICONS.edit}</button>
                      <button type="button" class="act-icon-btn danger" title="Hapus Kendaraan" onclick="event.stopPropagation();App.hapusKendaraan('${esc(k.ID)}')">${ICONS.trash}</button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') || '<div class="card text-muted">Belum ada armada kendaraan.</div>'}
        </div>

        ${selected ? `
          <div class="card desktop-only">
            <div class="card-head">
              <div>
                <small class="text-primary-blue fw-700">DETAIL OPERASIONAL ARMADA</small>
                <h3>${esc(selected.Nama)} (${esc(selected.NoPolisi)})</h3>
              </div>
              ${isAdmin() ? `
                <div class="action-row-inline">
                  <button type="button" class="act-icon-btn" title="Ubah" onclick="App.openKendaraanModal('${esc(selected.ID)}')">${ICONS.edit}</button>
                  <button type="button" class="act-icon-btn danger" title="Hapus" onclick="App.hapusKendaraan('${esc(selected.ID)}')">${ICONS.trash}</button>
                </div>
              ` : ''}
            </div>

            <div style="padding:14px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
              <div>
                <div class="text-muted" style="font-size:12px;">Odometer Terakhir • Supir: ${esc(selected.Pengemudi || '-')}</div>
                <div class="fw-700 tnum" style="font-size:22px;">${num(selected.Odometer)} km</div>
              </div>
              ${isAdmin() ? `<button type="button" class="btn btn-sm" onclick="App.openServisModal('${esc(selected.ID)}')">+ Catat Servis / KM</button>` : ''}
            </div>

            <h4 style="margin-bottom:8px;">Riwayat Servis &amp; Ganti Oli</h4>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${(d.catatanServis || []).filter(s => s.KendaraanID === selected.ID).slice().reverse().map(sv => `
                <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;justify-content:space-between;gap:8px;"><b>${esc(sv.Jenis)}</b><b class="tnum">${rp(sv.Biaya)}</b></div>
                    <div class="text-muted">${fmtDate(sv.Tanggal)} • KM ${num(sv.Odometer)} • ${esc(sv.Bengkel || '-')}</div>
                  </div>
                  ${isAdmin() ? `<button type="button" class="act-icon-btn danger" title="Hapus Riwayat Servis" onclick="App.hapusServis('${esc(sv.ID)}', '${esc(selected.ID)}', false)">${ICONS.trash}</button>` : ''}
                </div>
              `).join('') || '<p class="text-muted">Belum ada catatan servis untuk armada ini.</p>'}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ========================================================================
  // VIEW 10: ABSENSI KALENDER RINGKAS & MASTER GAJI TERISI OTOMATIS
  // ========================================================================
  function viewAbsensi() {
    const d = Store.data;
    const u = Store.session.user;
    const today = todayStr();
    if (!UI.absenYm) UI.absenYm = today.slice(0, 7);
    const ym = UI.absenYm;
    const [yr, mo] = ym.split('-').map(Number);
    const daysInMonth = new Date(yr, mo, 0).getDate();
    const firstDow = new Date(yr, mo - 1, 1).getDay();
    const myToday = (d.absensi || []).find(a => String(a.Tanggal || '').slice(0, 10) === today && a.Karyawan === u.Nama);

    // Susun daftar seluruh karyawan terdaftar (agar menu Absensi & Gaji langsung menampilkan semua nama terdaftar!)
    const empList = [];
    const seenEmp = {};
    const pushEmp = (nama, role) => {
      const clean = String(nama || '').trim();
      const key = clean.toLowerCase();
      if (!clean || seenEmp[key]) return;
      seenEmp[key] = true;
      empList.push({ Nama: clean, Role: role || 'Kasir' });
    };

    if (isAdmin()) {
      (d.karyawan || []).filter(k => k.Aktif !== 'Tidak').forEach(k => pushEmp(k.Nama, k.Role));
      (d.karyawan || []).filter(k => k.Aktif === 'Tidak').forEach(k => pushEmp(k.Nama, k.Role + ' (Nonaktif)'));
      (d.gaji || []).forEach(g => pushEmp(g.Karyawan, 'Karyawan'));
      (d.absensi || []).filter(a => String(a.Tanggal || '').slice(0, 7) === ym).forEach(a => pushEmp(a.Karyawan, 'Karyawan'));
      if (!empList.length) pushEmp(u.Nama, u.Role);
    } else {
      pushEmp(u.Nama, u.Role);
    }

    // Peta kehadiran per karyawan pada bulan terpilih
    const absByEmp = {};
    (d.absensi || []).forEach(a => {
      const tgl = String(a.Tanggal || '').slice(0, 10);
      if (tgl.slice(0, 7) !== ym) return;
      const dayNum = Number(tgl.slice(8, 10));
      const key = String(a.Karyawan || '').trim().toLowerCase();
      if (!dayNum || !key) return;
      if (!absByEmp[key]) absByEmp[key] = {};
      absByEmp[key][dayNum] = a;
    });

    const gajiByEmp = {};
    (d.gaji || []).forEach(g => {
      const key = String(g.Karyawan || '').trim().toLowerCase();
      if (key) gajiByEmp[key] = g;
    });

    return `
      <div class="page-header" style="align-items:center;">
        <div>
          <h1>Absensi &amp; ${isAdmin() ? 'Gaji Karyawan' : 'Kehadiran'}</h1>
        </div>
        <div class="header-actions" style="align-items:center;">
          ${!myToday ? `<button type="button" class="btn ${isAdmin() ? 'btn-sm' : 'btn-primary'}" onclick="App.catatAbsensi('masuk')">▶ Absen Masuk</button>` : ''}
          ${myToday && !myToday.JamPulang ? `<button type="button" class="btn btn-success ${isAdmin() ? 'btn-sm' : ''}" onclick="App.catatAbsensi('pulang')">⏹ Absen Pulang</button>` : ''}
          ${isAdmin() ? `
            <div class="seg-toggle">
              <button type="button" class="${UI.absensiTab === 'absensi' ? 'active' : ''}" onclick="App.setSubTab('absensiTab', 'absensi')">Absensi</button>
              <button type="button" class="${UI.absensiTab === 'gaji' ? 'active' : ''}" onclick="App.setSubTab('absensiTab', 'gaji')">Gaji</button>
            </div>
          ` : ''}
        </div>
      </div>

      ${UI.absensiTab === 'gaji' && isAdmin() ? `
        <div class="card" style="margin-bottom:14px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <button type="button" class="act-icon-btn" onclick="App.shiftAbsenMonth(-1)" aria-label="Bulan sebelumnya">&lsaquo;</button>
          <b style="font-size:15.5px;">${esc(fmtMonthYear(ym))}</b>
          <button type="button" class="act-icon-btn" onclick="App.shiftAbsenMonth(1)" aria-label="Bulan berikutnya">&rsaquo;</button>
        </div>

        <div class="table-card desktop-only">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Karyawan</th>
                  <th>Skema</th>
                  <th class="text-right">Nominal</th>
                  <th>Hadir</th>
                  <th class="text-right">Estimasi Bulan Ini</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${empList.map(emp => {
                  const key = emp.Nama.toLowerCase();
                  const g = gajiByEmp[key];
                  const hasGaji = !!(g && toNum(g.Nominal) > 0);
                  const daysMap = absByEmp[key] || {};
                  const hadirCount = Object.values(daysMap).filter(rec => normalizeAbsenStatus(rec) === 'hadir').length;
                  const estimasi = !hasGaji ? null : (g.Jenis === 'Harian' ? toNum(g.Nominal) * hadirCount : toNum(g.Nominal));
                  return `
                    <tr>
                      <td>
                        <div class="fw-700">${esc(emp.Nama)}</div>
                        <small class="text-muted">${esc(emp.Role)}</small>
                      </td>
                      <td>${hasGaji ? `<span class="badge badge-info">${esc(g.Jenis)}</span>` : `<span class="badge badge-neutral">Belum diatur</span>`}</td>
                      <td class="text-right tnum fw-600">${hasGaji ? rp(g.Nominal) : '—'}</td>
                      <td class="fw-600 tnum">${hadirCount} hari</td>
                      <td class="text-right tnum fw-700 ${hasGaji ? 'text-primary-blue' : 'text-muted'}">${estimasi !== null ? rp(estimasi) : '—'}</td>
                      <td class="text-right">
                        <button type="button" class="btn btn-sm" style="background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);" onclick="App.openGajiModal('${esc(emp.Nama)}')">Atur</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="mobile-only">
          ${empList.map(emp => {
            const key = emp.Nama.toLowerCase();
            const g = gajiByEmp[key];
            const hasGaji = !!(g && toNum(g.Nominal) > 0);
            const daysMap = absByEmp[key] || {};
            const hadirCount = Object.values(daysMap).filter(rec => normalizeAbsenStatus(rec) === 'hadir').length;
            const estimasi = !hasGaji ? null : (g.Jenis === 'Harian' ? toNum(g.Nominal) * hadirCount : toNum(g.Nominal));
            return `
              <div class="m-card">
                <div class="m-card-row">
                  <div><b>${esc(emp.Nama)}</b><div class="text-muted" style="font-size:12px;">${esc(emp.Role)} • Hadir ${hadirCount} hari</div></div>
                  ${hasGaji ? `<span class="badge badge-info">${esc(g.Jenis)}</span>` : `<span class="badge badge-neutral">Belum diatur</span>`}
                </div>
                <div class="m-card-row" style="padding-top:6px;border-top:1px solid var(--border-subtle);">
                  <div style="font-size:12.5px;">
                    <span class="text-muted">Nominal:</span> <b class="tnum">${hasGaji ? rp(g.Nominal) : '—'}</b>
                    ${estimasi !== null ? `<div class="text-primary-blue fw-700 tnum">Estimasi: ${rp(estimasi)}</div>` : ''}
                  </div>
                  <button type="button" class="btn btn-sm" style="background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);" onclick="App.openGajiModal('${esc(emp.Nama)}')">Atur</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="card" style="margin-bottom:14px;padding:13px 16px;display:flex;flex-direction:column;gap:12px;">
          ${isAdmin() ? `
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <span class="text-muted" style="font-size:13px;">Ketuk tanggal pada kalender untuk mengoreksi.</span>
              <button type="button" class="btn btn-primary btn-sm" onclick="App.openAbsenMassalModal()">👥 Catat Kehadiran Massal</button>
            </div>
          ` : ''}
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <button type="button" class="act-icon-btn" onclick="App.shiftAbsenMonth(-1)" aria-label="Bulan sebelumnya">&lsaquo;</button>
            <b style="font-size:15.5px;">${esc(fmtMonthYear(ym))}</b>
            <button type="button" class="act-icon-btn" onclick="App.shiftAbsenMonth(1)" aria-label="Bulan berikutnya">&rsaquo;</button>
          </div>
        </div>

        <div class="absen-cal-grid">
          ${empList.map(emp => {
            const key = emp.Nama.toLowerCase();
            const daysMap = absByEmp[key] || {};
            let hadirCount = 0, izinCount = 0, alpaCount = 0;
            Object.values(daysMap).forEach(rec => {
              const st = normalizeAbsenStatus(rec);
              if (st === 'alpa') alpaCount++;
              else if (st === 'izin') izinCount++;
              else if (st === 'hadir') hadirCount++;
            });

            const initials = emp.Nama.split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
            let cellsHtml = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(h => `<div class="cal-day-head">${h}</div>`).join('');
            for (let eIdx = 0; eIdx < firstDow; eIdx++) {
              cellsHtml += `<span class="cal-cell empty"></span>`;
            }
            for (let day = 1; day <= daysInMonth; day++) {
              const dateStr = `${ym}-${String(day).padStart(2, '0')}`;
              const rec = daysMap[day];
              const st = normalizeAbsenStatus(rec);
              const isToday = dateStr === today;
              const tip = `${emp.Nama} • ${fmtDate(dateStr)}${rec ? ' (' + (rec.Keterangan || 'Hadir') + (rec.JamMasuk ? ' ' + rec.JamMasuk : '') + ')' : ''}`;
              cellsHtml += `
                <button type="button" class="cal-cell ${st} ${isToday ? 'today' : ''} tnum" ${isAdmin() ? `onclick="App.openKoreksiTanggalModal('${esc(emp.Nama)}', '${dateStr}')"` : 'disabled'} title="${esc(tip)}">${day}</button>
              `;
            }

            return `
              <div class="absen-emp-card">
                <div style="display:flex;align-items:center;gap:10px;">
                  <div class="avatar-circle" style="width:32px;height:32px;font-size:12px;">${esc(initials)}</div>
                  <div style="min-width:0;">
                    <div class="fw-700" style="font-size:14px;line-height:1.2;">${esc(emp.Nama)}</div>
                    <small class="text-muted" style="font-size:11.5px;">${esc(emp.Role)}</small>
                  </div>
                </div>
                <div class="absen-stat-strip">
                  <div><b class="text-success tnum">${hadirCount}</b><small>Hadir</small></div>
                  <div><b class="text-warning tnum">${izinCount}</b><small>Izin</small></div>
                  <div><b class="text-danger tnum">${alpaCount}</b><small>Alpa</small></div>
                </div>
                <div class="cal-days-grid">${cellsHtml}</div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  // ========================================================================
  // VIEW 11: PERSETUJUAN ADMIN
  // ========================================================================
  function viewPersetujuan() {
    const list = (Store.data.persetujuan || []).slice().reverse();
    return `
      <div class="page-header">
        <div>
          <h1>Persetujuan Perubahan &amp; Opname</h1>
          <p>Tinjau permintaan pembatalan/koreksi nota dari Kasir serta hasil Stok Opname fisik.</p>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;">
        ${list.map(p => `
          <div class="card">
            <div class="m-card-row">
              <div><span class="badge badge-info">${esc(p.Jenis)}</span> <b style="font-family:var(--font-mono);margin-left:6px;">${esc(p.Target)}</b></div>
              <span class="badge ${p.Status === 'Disetujui' ? 'badge-success' : (p.Status === 'Ditolak' ? 'badge-danger' : 'badge-warning')}">${esc(p.Status)}</span>
            </div>
            <div style="margin-top:8px;font-size:13px;">Diajukan oleh <b>${esc(p.Pengaju)}</b> (${fmtDateTime(p.Tanggal)}) — Alasan: <i>${esc(p.Alasan)}</i></div>
            ${p.Status === 'Menunggu' ? `
              <div style="margin-top:10px;display:flex;justify-content:flex-end;gap:8px;">
                <button type="button" class="btn btn-success btn-sm" onclick="App.prosesPersetujuan('${esc(p.ID)}', true)">✓ Setujui</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="App.prosesPersetujuan('${esc(p.ID)}', false)">✕ Tolak</button>
              </div>
            ` : ''}
          </div>
        `).join('') || '<div class="card text-center text-muted">Tidak ada permintaan persetujuan.</div>'}
      </div>
    `;
  }

  // ========================================================================
  // VIEW 12: PENGATURAN BERTAB 6 (Hapus Akun Karyawan + Buka Spreadsheet!)
  // ========================================================================
  function viewPengaturan() {
    const d = Store.data;
    const s = d.pengaturan || {};
    const prefs = Printer.getDevicePrefs(s);

    const tabs = [
      { id: 'toko', label: 'Toko & Nota' },
      { id: 'akses', label: 'Hak Akses & Jam Toko' },
      { id: 'pengingat', label: 'Pengingat & API Rahasia' },
      { id: 'karyawan', label: 'Akun Karyawan' },
      { id: 'migrasi', label: 'Migrasi Database' },
      { id: 'cadangan', label: 'Cadangan & Log' }
    ];

    return `
      <div class="page-header">
        <div>
          <h1>Pengaturan Aplikasi</h1>
          <p>Kelola identitas toko, printer thermal, hak akses, token WA Fonnte, akun karyawan, migrasi, dan cadangan spreadsheet.</p>
        </div>
      </div>

      <div class="tab-bar">
        ${tabs.map(t => `<button type="button" class="tab-btn ${UI.settingsTab === t.id ? 'active' : ''}" onclick="App.setSubTab('settingsTab', '${t.id}')">${esc(t.label)}</button>`).join('')}
      </div>

      ${UI.settingsTab === 'toko' ? `
        <div class="grid-2col">
          <form class="card" onsubmit="App.saveSettingsForm(event)">
            <div class="card-head"><div><h3>Informasi Toko &amp; Nota</h3><p>Dicetak otomatis pada kepala dan kaki struk kasir.</p></div></div>
            <div class="form-group"><label>Nama Toko</label><input name="toko_nama" class="input" value="${esc(s.toko_nama || '')}" required></div>
            <div class="form-group"><label>Alamat Toko</label><textarea name="toko_alamat" class="input">${esc(s.toko_alamat || '')}</textarea></div>
            <div class="form-group"><label>Nomor WhatsApp Toko</label><input name="toko_wa" class="input" value="${esc(s.toko_wa || '')}"></div>
            <div class="form-group"><label>Catatan Kaki Struk</label><textarea name="nota_kaki" id="inp-nota-kaki" class="input" oninput="App.updateLiveStrukPreview()">${esc(s.nota_kaki || '')}</textarea></div>
            <div class="form-row">
              <div class="form-group"><label>Riwayat dimuat awal (hari, 0 = semua)</label><input name="riwayat_hari" type="number" min="0" class="input tnum" value="${esc(s.riwayat_hari || '0')}"></div>
              <div class="form-group"><label>PPN Bawaan Kasir (%)</label><input name="ppn_default" type="number" min="0" max="100" class="input tnum" value="${esc(s.ppn_default || '0')}"></div>
            </div>
            <button type="submit" class="btn btn-primary">💾 Simpan Informasi Toko</button>
          </form>

          <div class="card">
            <div class="card-head">
              <div><h3>Printer &amp; Nota</h3><p>Ukuran kertas thermal per perangkat &amp; pratinjau cetak.</p></div>
              <span class="badge badge-neutral">ESC/POS Ready</span>
            </div>
            <div class="form-group">
              <label>Ukuran Kertas Thermal</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <button type="button" class="btn ${prefs.kertas === '58' ? 'btn-primary' : ''}" onclick="App.setPrinterPref('kertas', '58')">🧾 58 mm</button>
                <button type="button" class="btn ${prefs.kertas === '80' ? 'btn-primary' : ''}" onclick="App.setPrinterPref('80' === '80' ? 'kertas' : 'kertas', '80')">🧾 80 mm</button>
              </div>
            </div>
            <div class="form-group">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label>Ukuran Huruf Pratinjau &amp; Cetak (%)</label>
                <span class="badge badge-info tnum" id="lbl-huruf-pct">${prefs.huruf}%</span>
              </div>
              <input type="range" min="50" max="200" step="5" value="${prefs.huruf}" oninput="App.setPrinterPref('huruf', this.value)" style="width:100%;accent-color:var(--primary);">
            </div>
            <div id="live-struk-preview" class="thermal-preview-stage" style="margin:12px 0;"></div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" class="btn" onclick="App.cetakTesStruk()">🖨 Cetak Tes</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'akses' ? `
        <div class="grid-2col">
          <form class="card" onsubmit="App.saveAksesForm(event)">
            <div class="card-head"><div><h3>Hak Akses Kasir &amp; Jam Operasional Toko</h3><p>Divalidasi langsung di server Google Apps Script.</p></div></div>
            ${[
              { k: 'perm_piutang_tambah', l: 'Izinkan Kasir menambah transaksi Piutang / Tempo' },
              { k: 'perm_titipan_tambah', l: 'Izinkan Kasir mencatat Titipan Barang pelanggan' },
              { k: 'perm_opname_input', l: 'Izinkan Kasir menginput Stok Opname fisik' },
              { k: 'perm_riwayat_lihat', l: 'Izinkan Kasir melihat Riwayat Transaksi penuh' },
              { k: 'perm_kendaraan_lihat', l: 'Izinkan Kasir melihat jadwal Kendaraan & Armada' }
            ].map(p => `
              <label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-subtle);cursor:pointer;">
                <input type="checkbox" name="${p.k}" value="1" ${String(s[p.k]) !== '0' ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary);">
                <span>${esc(p.l)}</span>
              </label>
            `).join('')}

            <div class="form-row" style="margin-top:14px;">
              <div class="form-group"><label>Buka Toko</label><input type="time" name="shift_pagi" class="input" value="${esc(s.shift_pagi || '07:00')}"></div>
              <div class="form-group"><label>Tutup Toko</label><input type="time" name="shift_selesai" class="input" value="${esc(s.shift_selesai || '21:00')}"></div>
            </div>
            <button type="submit" class="btn btn-primary">💾 Simpan Hak Akses &amp; Jam Toko</button>
          </form>

          <div class="card">
            <div class="card-head"><div><h3>Kelola Pilihan Dropdown</h3><p>Juga dapat ditambah/diedit/dihapus langsung dari modal Tambah/Ubah Barang.</p></div></div>
            <div class="form-group">
              <label>Pilih Daftar</label>
              <select class="input" onchange="App.setSubTab('dropdownKey', this.value)">
                <option value="opsi_kategori" ${UI.dropdownKey === 'opsi_kategori' ? 'selected' : ''}>Kategori Barang</option>
                <option value="opsi_satuan" ${UI.dropdownKey === 'opsi_satuan' ? 'selected' : ''}>Satuan Barang</option>
                <option value="opsi_lokasi" ${UI.dropdownKey === 'opsi_lokasi' ? 'selected' : ''}>Lokasi Rak / Gudang</option>
                <option value="opsi_pengeluaran" ${UI.dropdownKey === 'opsi_pengeluaran' ? 'selected' : ''}>Kategori Pengeluaran</option>
                <option value="opsi_alasan_keluar" ${UI.dropdownKey === 'opsi_alasan_keluar' ? 'selected' : ''}>Alasan Stok Keluar</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;margin-bottom:12px;">
              <input id="inp-opsi-baru" class="input" placeholder="Ketik pilihan baru...">
              <button type="button" class="btn btn-primary" onclick="App.kelolaOpsi('add')">+ Tambah</button>
            </div>
            <div style="max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
              ${parseJsonList(s[UI.dropdownKey], []).map(item => `
                <div class="m-card-row" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:8px;">
                  <span class="fw-600">${esc(item)}</span>
                  <div class="action-row-inline">
                    <button type="button" class="act-icon-btn" title="Ganti Nama" onclick="App.renameOpsi('${esc(item)}')">${ICONS.edit}</button>
                    <button type="button" class="act-icon-btn danger" title="Hapus" onclick="App.hapusOpsi('${esc(item)}')">${ICONS.trash}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'pengingat' ? `
        <div class="grid-2col">
          <form class="card" onsubmit="App.saveSettingsForm(event)">
            <div class="card-head"><div><h3>Pengingat Pajak &amp; Servis Harian</h3><p>Dikirim otomatis via Email &amp; WhatsApp.</p></div></div>
            <div class="form-row">
              <div class="form-group"><label>Ingatkan H- (hari)</label><input type="number" name="pengingat_hari_sebelum" class="input tnum" value="${esc(s.pengingat_hari_sebelum || '14')}"></div>
              <div class="form-group"><label>Jam Pemeriksaan (WIB)</label><input type="number" min="0" max="23" name="pengingat_jam" class="input tnum" value="${esc(s.pengingat_jam || '7')}"></div>
            </div>
            <div class="form-group"><label>Penerima Email (pisahkan koma)</label><input name="pengingat_email" class="input" value="${esc(s.pengingat_email || '')}"></div>
            <div class="form-group"><label>Nomor WhatsApp Penerima Pengingat</label><input name="pengingat_wa" class="input" value="${esc(s.pengingat_wa || '')}"></div>
            <button type="submit" class="btn btn-primary">💾 Simpan Pengingat</button>
          </form>

          <div class="card">
            <div class="card-head">
              <div><h3>Token API Rahasia (Fonnte WA)</h3><p>Tersimpan aman di Script Properties server.</p></div>
              <span class="badge ${s.fonnte_ada === '1' ? 'badge-success' : 'badge-neutral'}">${s.fonnte_ada === '1' ? 'Terpasang' : 'Kosong'}</span>
            </div>
            ${s.fonnte_mask ? `<div style="padding:10px 12px;background:var(--bg-elevated);border-radius:8px;margin-bottom:12px;font-family:var(--font-mono);font-size:13px;">Token: <b>${esc(s.fonnte_mask)}</b></div>` : ''}
            <div class="form-group"><label>Token Fonnte Baru</label><input id="inp-fonnte-token" type="password" class="input" placeholder="Tempel token API Fonnte..." autocomplete="off"></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" onclick="App.simpanTokenFonnte()">🔐 Simpan Token</button>
              <button type="button" class="btn" onclick="App.tesKirimFonnte()">📲 WA Uji</button>
              ${s.fonnte_ada === '1' ? `<button type="button" class="btn btn-danger" onclick="App.hapusTokenFonnte()">Hapus</button>` : ''}
            </div>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'karyawan' ? `
        <div class="card" style="padding:0;overflow:hidden;">
          <div style="padding:14px 18px;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <h3 style="font-size:16px;">Daftar Akun Admin &amp; Karyawan Kasir</h3>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.openKaryawanModal()">+ Tambah Akun</button>
          </div>

          <div class="table-wrap desktop-only">
            <table class="data-table">
              <thead><tr><th>Nama Lengkap</th><th>Email Login</th><th>Peran</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${(d.karyawan || []).map(k => {
                  const isSelf = String(k.Email || '').toLowerCase() === String(Store.session.user.Email || '').toLowerCase();
                  return `
                    <tr>
                      <td class="fw-700">${esc(k.Nama)} ${isSelf ? '<span class="badge badge-info">Anda</span>' : ''}</td>
                      <td>${esc(k.Email)}</td>
                      <td><span class="badge ${k.Role === 'Admin' ? 'badge-info' : 'badge-neutral'}">${esc(k.Role)}</span></td>
                      <td><span class="badge ${k.Aktif === 'Tidak' ? 'badge-danger' : 'badge-success'}">${k.Aktif === 'Tidak' ? 'Nonaktif' : 'Aktif'}</span></td>
                      <td class="text-right">
                        <div class="action-row-inline">
                          <button type="button" class="act-icon-btn" title="Ubah / Reset PIN" onclick="App.openKaryawanModal('${esc(k.ID)}')">${ICONS.edit}</button>
                          <button type="button" class="act-icon-btn danger" title="${isSelf ? 'Akun yang sedang dipakai tidak dapat dihapus' : 'Hapus Akun Karyawan'}" ${isSelf ? 'disabled style="opacity:0.35;cursor:not-allowed;"' : ''} onclick="App.hapusKaryawan('${esc(k.ID)}')">${ICONS.trash}</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-only" style="padding:12px;">
            ${(d.karyawan || []).map(k => {
              const isSelf = String(k.Email || '').toLowerCase() === String(Store.session.user.Email || '').toLowerCase();
              return `
                <div class="m-card">
                  <div class="m-card-row">
                    <div><b>${esc(k.Nama)}</b><div class="text-muted" style="font-size:12px;">${esc(k.Email)}</div></div>
                    <span class="badge ${k.Role === 'Admin' ? 'badge-info' : 'badge-neutral'}">${esc(k.Role)}</span>
                  </div>
                  <div class="m-card-row" style="padding-top:6px;border-top:1px solid var(--border-subtle);">
                    <span class="badge ${k.Aktif === 'Tidak' ? 'badge-danger' : 'badge-success'}">${k.Aktif === 'Tidak' ? 'Nonaktif' : 'Aktif'}</span>
                    <div class="action-row-inline">
                      <button type="button" class="act-icon-btn" title="Ubah / Reset PIN" onclick="App.openKaryawanModal('${esc(k.ID)}')">${ICONS.edit}</button>
                      <button type="button" class="act-icon-btn danger" title="Hapus Akun" ${isSelf ? 'disabled style="opacity:0.35;"' : ''} onclick="App.hapusKaryawan('${esc(k.ID)}')">${ICONS.trash}</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'migrasi' ? `
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Migrasi &amp; Delta-Sync Database dari Spreadsheet Lama</h3>
              <p>Spreadsheet lama hanya dibaca. Pencocokan berbasis nama header, idempoten tanpa duplikat, dan tidak menimpa data baru.</p>
            </div>
          </div>
          <div class="form-group">
            <label>URL atau ID Google Spreadsheet Lama</label>
            <input id="inp-migrasi-url" class="input" placeholder="https://docs.google.com/spreadsheets/d/1AbCdEf.../edit" value="${esc(UI.migrasiSourceUrl)}">
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" class="btn" onclick="App.jalankanMigrasi(true)">🔍 1. Pindai (Dry-Run)</button>
            <button type="button" class="btn btn-primary" onclick="App.jalankanMigrasi(false)">🚀 2. Eksekusi Impor</button>
          </div>
          ${UI.migrasiResult ? `
            <div style="padding:12px;border-radius:10px;background:var(--bg-elevated);font-size:13px;">
              <b>Hasil ${UI.migrasiResult.dryRun ? 'Pindai (Dry-Run)' : 'Migrasi'}</b>:
              Sumber <b>${num(UI.migrasiResult.ringkasan.sumber)}</b> •
              Baru <b class="text-success">+${num(UI.migrasiResult.ringkasan.baru)}</b> •
              Dilengkapi <b class="text-primary-blue">${num(UI.migrasiResult.ringkasan.dilengkapi)}</b> •
              Dilewati <b>${num(UI.migrasiResult.ringkasan.dilewati)}</b>
            </div>
          ` : ''}
        </div>
      ` : ''}

      ${UI.settingsTab === 'cadangan' ? `
        <div class="grid-2col" style="margin-bottom:16px;">
          <div class="card">
            <div class="card-head"><div><h3>Database Spreadsheet &amp; Cadangan Drive</h3><p>Buka langsung Google Sheets database utama atau buat salinan cadangan.</p></div></div>
            <div class="form-group">
              <label>Mode Pencadangan Otomatis</label>
              <select id="sel-backup-mode" class="input" onchange="App.ubahModeBackup(this.value)">
                <option value="satu" ${s.backup_mode === 'satu' ? 'selected' : ''}>Satu Berkas Terbaru (Backup_Kasir_Terbaru)</option>
                <option value="harian" ${s.backup_mode === 'harian' ? 'selected' : ''}>Salinan Harian Bertanggal</option>
                <option value="mati" ${s.backup_mode === 'mati' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-success" onclick="App.bukaSpreadsheet()">📊 Buka Spreadsheet ↗</button>
              <button type="button" class="btn btn-primary" onclick="App.cadangkanSekarang()">☁ Cadangkan Sekarang</button>
              <button type="button" class="btn" onclick="App.openGantiPinModal()">🔑 Ganti PIN Saya</button>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><div><h3>Status Sinkronisasi &amp; Ketahanan</h3><p>Telemetri koneksi REST API &amp; antrean mutasi lokal.</p></div></div>
            <div style="display:grid;gap:8px;font-size:13.5px;margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;"><span>Status Jaringan</span><b>${Store.isOnline ? '🟢 Online' : '🟠 Offline'}</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Mode Backend</span><b>${Store.isDemoMode ? 'Pratinjau Lokal' : 'Google Apps Script API'}</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Antrean Offline</span><b class="tnum">${Store.queue.length} mutasi</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Respons Server</span><b class="tnum">${Store.lastSyncMs || 0} ms</b></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn" onclick="App.forceSync()">🔄 Sinkronkan Paksa</button>
              <button type="button" class="btn btn-danger" onclick="window.ApiStore.clearCacheAndReload()">Hapus Cache Lokal</button>
            </div>
          </div>
        </div>

        <div class="card" style="padding:0;overflow:hidden;">
          <div style="padding:14px 18px;border-bottom:1px solid var(--border-subtle);"><h3 style="font-size:16px;">Log Aktivitas Terbaru</h3></div>
          <div style="padding:12px;display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto;">
            ${(d.logAktivitas || []).slice(0, 40).map(l => `
              <div style="padding:8px 12px;border:1px solid var(--border-subtle);border-radius:8px;font-size:12.5px;">
                <div class="m-card-row"><b>${esc(l.Pengguna)}</b><span class="badge badge-neutral">${esc(l.Aksi)}</span></div>
                <div class="text-muted" style="margin-top:2px;">${fmtDateTime(l.Waktu)} • <span style="font-family:var(--font-mono);word-break:break-all;">${esc(l.Data)}</span></div>
              </div>
            `).join('') || '<p class="text-center text-muted">Belum ada log aktivitas.</p>'}
          </div>
        </div>
      ` : ''}
    `;
  }

  // ========================================================================
  // VIEW 13: PUSAT OPERASIONAL MOBILE ("Lainnya")
  // ========================================================================
  function viewPusatOperasional() {
    const u = Store.session.user;
    const items = MENU_DEFS.filter(m => ['beranda','barang','kasir','riwayat'].indexOf(m.id) === -1 && canAccessMenu(m));
    return `
      <div class="page-header">
        <div><h1>Pusat Operasional</h1><p>${esc(u.Nama)} • ${isAdmin() ? 'Administrator Toko' : 'Kasir Operasional'}</p></div>
      </div>
      <div class="ops-hub-grid" style="margin-bottom:18px;">
        ${items.map(m => `
          <button type="button" class="ops-card" onclick="App.navigateTo('${m.id}')">
            <span class="kpi-icon">${m.icon}</span>
            <b style="font-size:14.5px;">${esc(m.label)}</b>
            <small class="text-primary-blue fw-600">Buka &rarr;</small>
          </button>
        `).join('')}
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px;">
        ${isAdmin() ? `<button type="button" class="btn btn-success btn-block" onclick="App.bukaSpreadsheet()">📊 Buka Google Spreadsheet ↗</button>` : ''}
        <button type="button" class="btn btn-block" onclick="App.forceSync()">🔄 Sinkronkan Database Google Sheets</button>
        <button type="button" class="btn btn-block" onclick="App.cetakTesStruk()">🖨 Tes Kertas Thermal Struk (58mm/80mm)</button>
        <button type="button" class="btn btn-danger btn-block" onclick="App.logout()">⎋ Keluar / Ganti Akun Kasir</button>
      </div>
    `;
  }

  // ========================================================================
  // AKSI KASIR POS (Termasuk Stepper Kurang & Tambah Langsung di Katalog!)
  // ========================================================================
  function selectProdUnit(barangId, unitIdx) {
    const b = (Store.data.barang || []).find(x => x.ID === barangId);
    if (!b) return;
    const units = getUnitsForBarang(b);
    UI.selectedUnitByBarang[barangId] = units[unitIdx] || units[0];
    renderCurrentView();
  }

  function addBarangToCart(barangId) {
    stepBarangCard(barangId, 1);
  }

  function stepBarangCard(barangId, delta) {
    const b = (Store.data.barang || []).find(x => x.ID === barangId);
    if (!b) return;
    const units = getUnitsForBarang(b);
    const chosen = UI.selectedUnitByBarang[b.ID] || units[0];
    const bill = getActiveBill();

    const idx = bill.items.findIndex(it => it.BarangID === b.ID && it.Satuan === chosen.satuan);
    if (idx > -1) {
      const next = Number((toNum(bill.items[idx].Qty) + delta).toFixed(4));
      if (next <= 0) bill.items.splice(idx, 1);
      else bill.items[idx].Qty = next;
    } else if (delta > 0) {
      bill.items.push({
        BarangID: b.ID,
        Nama: b.Nama,
        Satuan: chosen.satuan,
        Isi: chosen.isi,
        HargaSatuan: chosen.harga,
        Qty: delta,
        Diskon: 0
      });
    }
    Store.saveBills();
    renderCurrentView();
  }

  function openBillSwitcherModal() {
    openModal('Pilih Bill Paralel Aktif', `
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${Store.bills.map((bl, idx) => {
          const t = calcBillTotals(bl);
          return `
            <button type="button" class="btn ${idx === Store.activeBillIndex ? 'btn-primary' : ''}" style="justify-content:space-between;height:48px;" onclick="App.switchBill(${idx});App.closeModal();">
              <span>${esc(bl.label)} — ${esc(bl.pelanggan)} (${bl.items.length} item)</span>
              <b class="tnum">${rp(t.total)}</b>
            </button>
          `;
        }).join('')}
      </div>
    `, `<button type="button" class="btn" onclick="App.closeModal()">Tutup</button>`);
  }

  function stepCartQty(idx, delta) {
    const bill = getActiveBill();
    if (!bill.items[idx]) return;
    const next = Number((toNum(bill.items[idx].Qty) + delta).toFixed(4));
    if (next <= 0) bill.items.splice(idx, 1);
    else bill.items[idx].Qty = next;
    Store.saveBills();
    renderCurrentView();
  }

  function setCartQty(idx, val) {
    const bill = getActiveBill();
    if (!bill.items[idx]) return;
    const n = toNum(val);
    if (n <= 0) bill.items.splice(idx, 1);
    else bill.items[idx].Qty = n;
    Store.saveBills();
    renderCurrentView();
  }

  function setCartItemDiscount(idx, val) {
    const bill = getActiveBill();
    if (!bill.items[idx]) return;
    bill.items[idx].Diskon = Math.max(0, toNum(val));
    Store.saveBills();
    renderCurrentView();
  }

  function removeCartItem(idx) {
    const bill = getActiveBill();
    bill.items.splice(idx, 1);
    Store.saveBills();
    renderCurrentView();
  }

  function setBillDiscMode(mode) {
    const bill = getActiveBill();
    const next = mode === 'pct' ? 'pct' : 'rp';
    if ((bill.diskonMode || 'rp') === next) return;
    bill.diskonMode = next;
    bill.diskonInput = 0;
    bill.diskonNota = 0;
    Store.saveBills();
    renderCurrentView();
  }

  function updateBillMeta(key, val) {
    const bill = getActiveBill();
    if (key === 'diskonInput') {
      const n = Math.max(0, toNum(val));
      bill.diskonInput = bill.diskonMode === 'pct' ? Math.min(100, n) : n;
      calcBillTotals(bill);
    } else {
      bill[key] = Math.max(0, toNum(val));
    }
    Store.saveBills();
    renderCurrentView();
  }

  function setBillCustomer(nama) {
    const bill = getActiveBill();
    bill.pelanggan = nama;
    const plg = (Store.data.pelanggan || []).find(p => p.Nama === nama);
    bill.waPelanggan = plg ? String(plg.WhatsApp || '') : '';
    Store.saveBills();
  }

  function addParallelBill() {
    const nextNum = Store.bills.length + 1;
    Store.bills.push(Store.newEmptyBill('Bill ' + nextNum));
    Store.activeBillIndex = Store.bills.length - 1;
    Store.saveBills();
    toast('Bill ' + nextNum + ' dibuat. Bill sebelumnya aman ditahan.', 'info');
    renderCurrentView();
  }

  function switchBill(idx) {
    Store.activeBillIndex = idx;
    Store.saveBills();
    renderCurrentView();
  }

  function clearActiveBill() {
    if (Store.bills.length > 1) {
      Store.bills.splice(Store.activeBillIndex, 1);
      Store.activeBillIndex = Math.max(0, Store.activeBillIndex - 1);
    } else {
      Store.bills[0] = Store.newEmptyBill('Bill 1');
    }
    Store.saveBills();
    renderCurrentView();
  }

  function openCheckoutModal() {
    const bill = getActiveBill();
    if (!bill.items.length) return;
    const totals = calcBillTotals(bill);

    const minusItems = [];
    bill.items.forEach(it => {
      const b = (Store.data.barang || []).find(x => x.ID === it.BarangID);
      if (b) {
        const butuhDasar = toNum(it.Qty) * toNum(it.Isi || 1);
        if (toNum(b.Stok) - butuhDasar < 0) {
          minusItems.push(`${b.Nama} (Stok: ${b.Stok} ${b.Satuan}, Dijual: ${butuhDasar} ${b.Satuan})`);
        }
      }
    });

    const in30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    openModal('Pembayaran Kasir — ' + bill.label, `
      ${minusItems.length > 0 ? `
        <div style="padding:10px 12px;border-radius:10px;background:var(--warning-bg);border:1px solid var(--warning-border);color:var(--warning);margin-bottom:14px;font-size:13px;">
          <b>⚠ Perhatian: Stok Menjadi Minus!</b><br>
          ${minusItems.map(esc).join('<br>')}
          <div style="margin-top:6px;"><label style="display:flex;align-items:center;gap:6px;font-weight:700;cursor:pointer;"><input type="checkbox" id="chk-konfirmasi-minus"> Saya konfirmasi tetap lanjutkan penjualan</label></div>
        </div>
      ` : ''}

      <div style="padding:14px;border-radius:12px;background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div><div style="font-size:12px;color:var(--text-secondary);">Total Tagihan (${esc(bill.pelanggan)})</div><div class="fw-700 tnum text-primary-blue" style="font-size:25px;">${rp(totals.total)}</div></div>
        <span class="badge badge-info">${bill.items.length} Item</span>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Metode Pembayaran</label>
          <select id="co-metode" class="input" onchange="App.onCheckoutMetodeChange()">
            <option value="Tunai">Tunai (Cash)</option>
            <option value="Transfer">Transfer Bank</option>
            <option value="QRIS">QRIS</option>
            <option value="Kombinasi">Kombinasi Tunai + Transfer</option>
            <option value="Piutang">Piutang / Tempo Proyek</option>
          </select>
        </div>
        <div class="form-group">
          <label id="lbl-co-bayar">Nominal Diterima (Rp)</label>
          <input id="co-bayar" type="text" inputmode="numeric" data-rupiah="1" class="input tnum fw-700" value="${fmtRibuan(totals.total)}" oninput="App.updateCheckoutKembalian(${totals.total})">
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(${totals.total}, ${totals.total})">Uang Pas</button>
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(0, ${totals.total})">Rp 0 (Tempo)</button>
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(${Math.ceil(totals.total / 50000) * 50000}, ${totals.total})">${rp(Math.ceil(totals.total / 50000) * 50000)}</button>
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(${Math.ceil(totals.total / 100000) * 100000}, ${totals.total})">${rp(Math.ceil(totals.total / 100000) * 100000)}</button>
      </div>

      <div id="co-tempo-wrap" class="form-group" hidden>
        <label>Tanggal Jatuh Tempo Piutang</label>
        <input id="co-tempo-tgl" type="date" class="input" value="${in30}">
      </div>

      <div id="co-kembali-box" style="padding:10px 14px;border-radius:10px;background:var(--bg-elevated);display:flex;justify-content:space-between;margin-bottom:12px;">
        <span>Kembalian</span><b id="co-kembali-val" class="tnum text-success">Rp 0</b>
      </div>

      <div class="form-group">
        <label>Catatan Nota / Pengiriman (Opsional)</label>
        <input id="co-catatan" class="input" placeholder="Misal: Kirim sore ke proyek..." value="${esc(bill.catatan || '')}">
      </div>

      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
        <input type="checkbox" id="co-titipan" style="width:17px;height:17px;accent-color:var(--primary);">
        <span>Tandai sebagai <b>Barang Titipan Pelanggan</b></span>
      </label>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary btn-lg" onclick="App.submitCheckout(${minusItems.length > 0})">✓ Selesaikan &amp; Cetak Nota</button>
    `);
  }

  function onCheckoutMetodeChange() {
    const m = $('co-metode').value;
    $('co-tempo-wrap').hidden = m !== 'Piutang';
    const bill = getActiveBill();
    const totals = calcBillTotals(bill);
    $('co-bayar').value = m === 'Piutang' ? '0' : fmtRibuan(totals.total);
    updateCheckoutKembalian(totals.total);
  }

  function setQuickCash(val, total) {
    $('co-bayar').value = val === 0 ? '0' : fmtRibuan(val);
    if (val < total) {
      $('co-metode').value = 'Piutang';
      $('co-tempo-wrap').hidden = false;
    }
    updateCheckoutKembalian(total);
  }

  function updateCheckoutKembalian(total) {
    const bayar = toNum($('co-bayar').value);
    const m = $('co-metode').value;
    const box = $('co-kembali-box');
    if (bayar >= total) {
      box.innerHTML = `<span>Kembalian</span><b class="tnum text-success">${rp(bayar - total)}</b>`;
    } else {
      box.innerHTML = `<span>${m === 'Piutang' ? 'Sisa Masuk Piutang' : 'Kurang Bayar'}</span><b class="tnum text-danger">${rp(total - bayar)}</b>`;
    }
  }

  async function submitCheckout(hasMinusWarning) {
    if (hasMinusWarning) {
      const chk = $('chk-konfirmasi-minus');
      if (!chk || !chk.checked) {
        toast('Centang konfirmasi "Stok Menjadi Minus" terlebih dahulu.', 'warning');
        return;
      }
    }

    const bill = getActiveBill();
    const totals = calcBillTotals(bill);
    const metode = $('co-metode').value;
    const bayar = toNum($('co-bayar').value);
    if (metode !== 'Piutang' && bayar < totals.total) {
      toast('Nominal bayar kurang dari total! Pilih metode "Piutang" jika pembayaran tempo.', 'danger');
      return;
    }

    const now = new Date().toISOString().slice(0, 19);
    const tglCompact = todayStr().replace(/-/g, '');
    const urut = String(((Store.data.transaksi || []).length + 1)).padStart(4, '0');
    const noNota = 'TRX-' + tglCompact + '-' + urut;
    const clientId = 'CLI-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);

    const payload = {
      No: noNota, Tanggal: now, ClientID: clientId,
      Pelanggan: bill.pelanggan, waPelanggan: bill.waPelanggan,
      items: bill.items.map(it => Object.assign({}, it, {
        Subtotal: Math.max(0, Math.round(toNum(it.Qty) * toNum(it.HargaSatuan) - toNum(it.Diskon)))
      })),
      Diskon: totals.diskon, PPNPersen: totals.ppnPersen, Ongkir: totals.ongkir,
      Metode: metode, Bayar: bayar,
      TempoTanggal: metode === 'Piutang' ? ($('co-tempo-tgl').value || todayStr()) : '',
      Catatan: $('co-catatan').value.trim(),
      isTitipan: $('co-titipan').checked
    };

    const sCfg = (Store.data && Store.data.pengaturan) || {};
    const txLocal = {
      No: noNota, Tanggal: now, Pelanggan: payload.Pelanggan,
      Subtotal: totals.subtotal, Diskon: totals.diskon, Total: totals.total,
      Bayar: bayar, Kembalian: Math.max(0, bayar - totals.total), Metode: metode,
      Kasir: Store.session.user.Nama,
      Status: (metode === 'Piutang' && bayar < totals.total) ? 'Piutang' : 'Selesai',
      Catatan: payload.Catatan, ClientID: clientId,
      Shift: (sCfg.shift_pagi || '07:00') + '–' + (sCfg.shift_selesai || '21:00'),
      TempoTanggal: payload.TempoTanggal, Ongkir: totals.ongkir,
      PPNPersen: totals.ppnPersen, PPN: totals.ppn, qrToken: noNota + '.LOCALQR'
    };

    closeModal();
    UI.mobileCartOpen = false;
    clearActiveBill();

    const res = await Store.enqueueOrSend('transaksi.simpan', payload, (snap) => {
      snap.transaksi = [txLocal].concat(snap.transaksi || []);
      payload.items.forEach(it => {
        snap.detailTransaksi.push(Object.assign({ No: noNota }, it));
        const b = (snap.barang || []).find(x => x.ID === it.BarangID);
        if (b) b.Stok = Number((toNum(b.Stok) - toNum(it.Qty) * toNum(it.Isi || 1)).toFixed(4));
      });
      if (metode === 'Piutang' && totals.total > bayar) {
        const initRiw = bayar > 0 ? [{ tanggal: now, jumlah: bayar, metode: 'DP Kasir', ket: 'DP awal saat transaksi', oleh: Store.session.user.Nama }] : [];
        snap.piutang.unshift({
          ID: 'PTG-' + Date.now(), No: noNota, Pelanggan: payload.Pelanggan, Tanggal: now,
          Jumlah: totals.total, SudahDibayar: bayar, Sisa: totals.total - bayar,
          JatuhTempo: payload.TempoTanggal, Status: 'Belum Lunas',
          Riwayat: JSON.stringify(initRiw), Catatan: payload.Catatan
        });
      }
      if (payload.isTitipan) {
        payload.items.forEach(it => {
          snap.titipan.unshift({
            ID: 'TTP-' + Date.now(), Pelanggan: payload.Pelanggan, Barang: it.Nama,
            Jumlah: it.Qty, Satuan: it.Satuan, Tanggal: now, Status: 'Dititipkan', Catatan: payload.Catatan, No: noNota
          });
        });
      }
    });

    if (res && res.data && res.data.transaksi) {
      const srvTx = res.data.transaksi;
      const idx = (Store.data.transaksi || []).findIndex(t => t.ClientID === clientId);
      if (idx > -1) {
        Store.data.transaksi[idx] = srvTx;
        Store.saveSnapshot();
      }
      openReceiptModal(srvTx.No);
    } else {
      openReceiptModal(noNota);
    }
    toast(res && res.offlineQueued ? 'Transaksi disimpan di antrean Offline!' : 'Transaksi berhasil disimpan!', 'success');
    renderCurrentView();
  }

  function openReceiptModal(noTx) {
    const d = Store.data;
    const tx = (d.transaksi || []).find(t => String(t.No) === String(noTx));
    if (!tx) { toast('Transaksi tidak ditemukan.', 'danger'); return; }
    const details = (d.detailTransaksi || []).filter(dt => String(dt.No) === String(noTx));
    const prefs = Printer.getDevicePrefs(d.pengaturan);
    const strukData = Printer.mapTransaksiToStruk(tx, details, d.pengaturan);
    const previewHtml = Printer.renderPreviewHtml(strukData, prefs);

    const plg = (d.pelanggan || []).find(p => p.Nama === tx.Pelanggan);
    const waDefault = plg ? String(plg.WhatsApp || '') : '';

    openModal('Nota #' + tx.No, `
      <div class="thermal-preview-stage" style="margin-bottom:14px;">${previewHtml}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
        <button type="button" class="btn btn-primary" onclick="App.doReceiptAction('print', '${esc(tx.No)}')">🖨 Cetak (${prefs.kertas}mm)</button>
        <button type="button" class="btn btn-success" onclick="App.doReceiptAction('wa_png', '${esc(tx.No)}', '${esc(waDefault)}')">📲 Bagikan WA PNG</button>
        <button type="button" class="btn" onclick="App.doReceiptAction('png', '${esc(tx.No)}')">⬇ Unduh PNG</button>
        <button type="button" class="btn" onclick="App.doReceiptAction('bt', '${esc(tx.No)}')">🔵 Bluetooth</button>
        <button type="button" class="btn" onclick="App.doReceiptAction('rawbt', '${esc(tx.No)}')">🤖 RawBT</button>
        <button type="button" class="btn" onclick="App.openFonnteNotaModal('${esc(tx.No)}', '${esc(waDefault)}')">⚡ WA Fonnte</button>
        <button type="button" class="btn" onclick="App.cetakSuratJalan('${esc(tx.No)}')">📄 Surat Jalan QR</button>
      </div>
    `, `<button type="button" class="btn" onclick="App.closeModal()">Tutup</button>`, true);
  }

  async function doReceiptAction(mode, noTx, waPhone) {
    const d = Store.data;
    const tx = (d.transaksi || []).find(t => String(t.No) === String(noTx));
    if (!tx) return;
    const details = (d.detailTransaksi || []).filter(dt => String(dt.No) === String(noTx));
    const prefs = Printer.getDevicePrefs(d.pengaturan);
    const strukData = Printer.mapTransaksiToStruk(tx, details, d.pengaturan);

    try {
      if (mode === 'print') Printer.printBrowser(strukData, prefs);
      else if (mode === 'png') { await Printer.downloadPng(strukData, prefs); toast('Gambar nota PNG diunduh.', 'success'); }
      else if (mode === 'wa_png') {
        const r = await Printer.shareWhatsAppPng(strukData, prefs, waPhone);
        toast(r.message, 'success');
      } else if (mode === 'bt') {
        await Printer.printWebBluetooth(strukData, prefs);
        toast('Terkirim ke printer Bluetooth!', 'success');
      } else if (mode === 'rawbt') {
        Printer.printRawBt(strukData, prefs);
      }
    } catch (e) {
      toast(e.message || 'Gagal memproses struk.', 'danger');
    }
  }

  function openFonnteNotaModal(noTx, waDefault) {
    openModal('Kirim Nota Otomatis via Fonnte WA', `
      <div class="form-group">
        <label>Nomor WhatsApp Pelanggan</label>
        <input id="inp-wa-otomatis" class="input" placeholder="0812..." value="${esc(waDefault || '')}">
      </div>
    `, `
      <button type="button" class="btn" onclick="App.openReceiptModal('${esc(noTx)}')">Kembali</button>
      <button type="button" class="btn btn-primary" onclick="App.kirimNotaFonnte('${esc(noTx)}')">⚡ Kirim Sekarang</button>
    `);
  }

  async function kirimNotaFonnte(noTx) {
    const tujuan = $('inp-wa-otomatis').value.trim();
    if (!tujuan) { toast('Masukkan nomor WhatsApp pelanggan.', 'warning'); return; }
    const tx = (Store.data.transaksi || []).find(t => String(t.No) === String(noTx));
    const details = (Store.data.detailTransaksi || []).filter(d => String(d.No) === String(noTx));
    const s = Store.data.pengaturan || {};
    const pesan = `*${s.toko_nama || 'TB. Kian Jaya'}*\nNo: *${tx.No}*\nPelanggan: ${tx.Pelanggan}\n`
      + details.map(d => `- ${d.Nama} (${d.Qty} ${d.Satuan} x ${rp(d.HargaSatuan)})`).join('\n')
      + `\n*TOTAL: ${rp(tx.Total)}* (${tx.Status})\n${Printer.buildVerifyUrl(tx.qrToken || tx.No)}`;

    const res = await Store.callServer('wa.kirim', { tujuan, pesan, refId: noTx });
    if (res && (res.ok || res.success)) {
      toast('Nota berhasil dikirim otomatis via Fonnte!', 'success');
      closeModal();
    } else {
      toast((res && res.pesan) || 'Gagal kirim WA. Pastikan Token Fonnte aktif.', 'danger');
    }
  }

  function cetakSuratJalan(noTx) {
    const tx = (Store.data.transaksi || []).find(t => String(t.No) === String(noTx));
    const details = (Store.data.detailTransaksi || []).filter(d => String(d.No) === String(noTx));
    const s = Store.data.pengaturan || {};
    if (!tx) return;
    Printer.printDokumenResmi({
      tokoNama: s.toko_nama, tokoAlamat: s.toko_alamat, tokoWa: s.toko_wa,
      judul: 'SURAT JALAN & FAKTUR MATERIAL', nomor: tx.No, tanggal: fmtDateTime(tx.Tanggal),
      subjek: tx.Pelanggan, keterangan: details.map(d => `${d.Nama} (${d.Qty} ${d.Satuan})`).join(', '),
      nominal: tx.Total, metode: tx.Metode + ' • ' + tx.Status, qrToken: tx.qrToken || tx.No, oleh: tx.Kasir
    });
  }

  // ========================================================================
  // MODAL CRUD BARANG: Kapital Otomatis, SKU Inisial, Kelola Kategori/Satuan/Lokasi,
  //                    Titik Ribuan Otomatis, Foto Kamera HP + File + Hapus Foto!
  // ========================================================================
  let _tempKonversi = [];
  let _tempFotoUrl = '';
  let _editingBarangId = '';

  function openBarangModal(id, isCopy) {
    const d = Store.data;
    const s = d.pengaturan || {};
    const src = id ? (d.barang || []).find(b => b.ID === id) : null;
    _editingBarangId = (src && !isCopy) ? src.ID : '';
    _tempKonversi = src ? parseJsonList(src.Konversi, []) : [];
    _tempFotoUrl = (src && !isCopy) ? String(src.Foto || '') : '';
    UI.skuManualEdited = !!(src && !isCopy);

    const kategoris = parseJsonList(s.opsi_kategori, []);
    const satuans = parseJsonList(s.opsi_satuan, []);
    const lokasis = parseJsonList(s.opsi_lokasi, []);

    const beli = src ? toNum(src.HargaBeli) : 0;
    const jual = src ? toNum(src.HargaJual) : 0;
    const pct = beli > 0 ? (((jual - beli) / beli) * 100).toFixed(1) : '15';
    const initNama = src ? capitalizeWords(isCopy ? src.Nama + ' Varian' : src.Nama) : '';
    const initKode = (src && !isCopy) ? src.Kode : (initNama ? generateSkuFromName(initNama, '') : '');

    openModal(isCopy ? 'Salin Barang (Varian Baru)' : (src ? 'Ubah Data Barang' : 'Tambah Barang Baru'), `
      <form id="form-barang" onsubmit="App.submitBarangForm(event, '${esc(_editingBarangId)}')">
        <div class="form-row">
          <div class="form-group">
            <label>Nama Barang / Material * <small class="text-muted">(Otomatis Kapital)</small></label>
            <input id="brg-nama" class="input" required placeholder="Contoh: Semen Gresik 50kg" value="${esc(initNama)}" oninput="App.onBarangNamaInput(this)">
          </div>
          <div class="form-group">
            <div class="label-with-tools">
              <label style="margin:0;">Kode SKU (Inisial)</label>
              <button type="button" class="mini-tool-btn" onclick="App.regenerateSkuManual()" title="Buat ulang SKU dari inisial nama">↻ Auto Inisial</button>
            </div>
            <input id="brg-kode" class="input" style="font-family:var(--font-mono);" placeholder="SG001" value="${esc(initKode)}" oninput="App.onSkuManualInput()">
          </div>
        </div>

        <div class="form-row-3">
          <div class="form-group">
            <div class="label-with-tools">
              <label style="margin:0;">Kategori</label>
              <div class="mini-tool-group">
                <button type="button" class="mini-tool-btn" title="Tambah Kategori" onclick="App.quickOpsiModal('opsi_kategori', 'brg-kat', 'add')">+</button>
                <button type="button" class="mini-tool-btn" title="Edit Kategori Terpilih" onclick="App.quickOpsiModal('opsi_kategori', 'brg-kat', 'rename')">✎</button>
                <button type="button" class="mini-tool-btn danger" title="Hapus Kategori Terpilih" onclick="App.quickOpsiModal('opsi_kategori', 'brg-kat', 'delete')">🗑</button>
              </div>
            </div>
            <select id="brg-kat" class="input">${kategoris.map(k => `<option value="${esc(k)}" ${src && src.Kategori === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
          </div>

          <div class="form-group">
            <div class="label-with-tools">
              <label style="margin:0;">Satuan Dasar</label>
              <div class="mini-tool-group">
                <button type="button" class="mini-tool-btn" title="Tambah Satuan" onclick="App.quickOpsiModal('opsi_satuan', 'brg-sat', 'add')">+</button>
                <button type="button" class="mini-tool-btn" title="Edit Satuan Terpilih" onclick="App.quickOpsiModal('opsi_satuan', 'brg-sat', 'rename')">✎</button>
                <button type="button" class="mini-tool-btn danger" title="Hapus Satuan Terpilih" onclick="App.quickOpsiModal('opsi_satuan', 'brg-sat', 'delete')">🗑</button>
              </div>
            </div>
            <select id="brg-sat" class="input">${satuans.map(st => `<option value="${esc(st)}" ${src && src.Satuan === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}</select>
          </div>

          <div class="form-group">
            <div class="label-with-tools">
              <label style="margin:0;">Lokasi Rak / Gudang</label>
              <div class="mini-tool-group">
                <button type="button" class="mini-tool-btn" title="Tambah Lokasi" onclick="App.quickOpsiModal('opsi_lokasi', 'brg-lok', 'add')">+</button>
                <button type="button" class="mini-tool-btn" title="Edit Lokasi Terpilih" onclick="App.quickOpsiModal('opsi_lokasi', 'brg-lok', 'rename')">✎</button>
                <button type="button" class="mini-tool-btn danger" title="Hapus Lokasi Terpilih" onclick="App.quickOpsiModal('opsi_lokasi', 'brg-lok', 'delete')">🗑</button>
              </div>
            </div>
            <select id="brg-lok" class="input"><option value="">- Tanpa Lokasi -</option>${lokasis.map(l => `<option value="${esc(l)}" ${src && src.Lokasi === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
          </div>
        </div>

        <div class="form-row-3">
          <div class="form-group"><label>Harga Beli / Modal (Rp)</label><input id="brg-beli" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" placeholder="0" value="${beli ? fmtRibuan(beli) : ''}" oninput="App.syncMarkupFromHarga()"></div>
          <div class="form-group"><label>Markup Keuntungan (%)</label><input id="brg-markup" type="number" step="0.1" class="input tnum" value="${pct}" oninput="App.hitungHargaDariMarkup()"></div>
          <div class="form-group"><label>Harga Jual Dasar (Rp) *</label><input id="brg-jual" type="text" inputmode="numeric" data-rupiah="1" class="input tnum fw-700" required placeholder="0" value="${jual ? fmtRibuan(jual) : ''}" oninput="App.syncMarkupFromHarga()"></div>
        </div>

        <div class="form-row-3">
          <div class="form-group"><label>Stok Fisik</label><input id="brg-stok" type="number" step="any" class="input tnum" value="${src ? toNum(src.Stok) : 0}"></div>
          <div class="form-group"><label>Batas Stok Minimum</label><input id="brg-min" type="number" step="any" class="input tnum" value="${src ? toNum(src.StokMin) : 0}"></div>
          <div class="form-group"><label>Barcode EAN / Scanner</label><input id="brg-barcode" class="input" value="${esc(src && !isCopy ? (src.Barcode || '') : '')}"></div>
        </div>

        <!-- Multi Satuan Bertingkat -->
        <div style="padding:12px;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-elevated);margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">
            <div><b>Multi-Satuan Bertingkat (Konversi)</b><div class="text-muted" style="font-size:12px;">Contoh: Dasar Kg &rarr; tambah Kotak (isi 25, harga 485.000)</div></div>
            <button type="button" class="btn btn-sm" onclick="App.addKonversiRow()">+ Satuan Jual</button>
          </div>
          <div id="konversi-rows"></div>
        </div>

        <!-- Foto Barang: Kamera HP, Pilih dari File/Galeri & Tombol Hapus Foto! -->
        <div class="form-group" style="margin-bottom:0;">
          <label>Foto Barang (Opsional)</label>
          <input id="inp-foto-kamera" type="file" accept="image/*" capture="environment" hidden onchange="App.handleFotoBarangFile(event)">
          <input id="inp-foto-galeri" type="file" accept="image/*" hidden onchange="App.handleFotoBarangFile(event)">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-sm" onclick="document.getElementById('inp-foto-kamera').click()">📷 Ambil Kamera HP</button>
            <button type="button" class="btn btn-sm" onclick="document.getElementById('inp-foto-galeri').click()">📁 Pilih dari File / Galeri</button>
            <button type="button" id="btn-hapus-foto-brg" class="btn btn-danger btn-sm" ${!_tempFotoUrl ? 'hidden' : ''} onclick="App.hapusFotoBarangModal()">🗑 Hapus Foto</button>
          </div>
          <div id="foto-preview-box" style="margin-top:8px;">
            ${_tempFotoUrl ? `<img src="${esc(_tempFotoUrl)}" alt="Foto Barang" style="height:72px;border-radius:10px;border:1px solid var(--border-color);">` : '<small class="text-muted">Belum ada foto dipilih.</small>'}
          </div>
        </div>
      </form>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="submit" form="form-barang" class="btn btn-primary">💾 Simpan Barang</button>
    `, true);

    renderKonversiRows();
  }

  function onBarangNamaInput(inp) {
    const start = inp.selectionStart;
    const end = inp.selectionEnd;
    const cap = capitalizeWords(inp.value);
    if (inp.value !== cap) {
      inp.value = cap;
      try { inp.setSelectionRange(start, end); } catch (e) {}
    }
    if (!UI.skuManualEdited && $('brg-kode')) {
      $('brg-kode').value = generateSkuFromName(cap, _editingBarangId);
    }
  }

  function onSkuManualInput() {
    UI.skuManualEdited = true;
  }

  function regenerateSkuManual() {
    const nama = $('brg-nama') ? $('brg-nama').value : '';
    if (!nama.trim()) { toast('Ketik Nama Barang terlebih dahulu.', 'warning'); return; }
    $('brg-kode').value = generateSkuFromName(nama, _editingBarangId);
    UI.skuManualEdited = false;
  }

  // Kelola Kategori, Satuan & Lokasi langsung di dalam Modal Barang (Tambah, Edit, Hapus)
  async function quickOpsiModal(jenisKey, selectId, mode) {
    const sel = $(selectId);
    if (!sel) return;
    const labelMap = { opsi_kategori: 'Kategori', opsi_satuan: 'Satuan', opsi_lokasi: 'Lokasi Rak/Gudang' };
    const namaLabel = labelMap[jenisKey] || 'Pilihan';
    const currentVal = sel.value;
    let list = parseJsonList((Store.data.pengaturan || {})[jenisKey], []);

    if (mode === 'add') {
      const baruRaw = prompt('Tambah ' + namaLabel + ' baru:', '');
      if (!baruRaw || !baruRaw.trim()) return;
      const baru = capitalizeWords(baruRaw.trim());
      if (list.indexOf(baru) === -1) list.push(baru);
      await Store.enqueueOrSend('pengaturan.opsi', { jenis: jenisKey, mode: 'add', nilai: baru }, (snap) => {
        snap.pengaturan[jenisKey] = JSON.stringify(list);
      });
      rebuildModalSelectOptions(sel, list, baru, jenisKey === 'opsi_lokasi');
      toast(namaLabel + ' "' + baru + '" ditambahkan.', 'success');
    } else if (mode === 'rename') {
      if (!currentVal) { toast('Pilih ' + namaLabel + ' yang ingin diubah terlebih dahulu.', 'warning'); return; }
      const gantiRaw = prompt('Ubah nama ' + namaLabel + ' "' + currentVal + '" menjadi:', currentVal);
      if (!gantiRaw || !gantiRaw.trim() || gantiRaw.trim() === currentVal) return;
      const ganti = capitalizeWords(gantiRaw.trim());
      list = list.map(x => x === currentVal ? ganti : x);
      await Store.enqueueOrSend('pengaturan.opsi', { jenis: jenisKey, mode: 'rename', nilai: currentVal, nilaiBaru: ganti }, (snap) => {
        snap.pengaturan[jenisKey] = JSON.stringify(list);
        const colMap = { opsi_kategori: 'Kategori', opsi_satuan: 'Satuan', opsi_lokasi: 'Lokasi' };
        const col = colMap[jenisKey];
        if (col) (snap.barang || []).forEach(b => { if (b[col] === currentVal) b[col] = ganti; });
      });
      rebuildModalSelectOptions(sel, list, ganti, jenisKey === 'opsi_lokasi');
      toast(namaLabel + ' diubah ke "' + ganti + '".', 'success');
    } else if (mode === 'delete') {
      if (!currentVal) { toast('Pilih ' + namaLabel + ' yang ingin dihapus.', 'warning'); return; }
      if (!confirm('Hapus ' + namaLabel + ' "' + currentVal + '" dari daftar pilihan?')) return;
      list = list.filter(x => x !== currentVal);
      await Store.enqueueOrSend('pengaturan.opsi', { jenis: jenisKey, mode: 'delete', nilai: currentVal }, (snap) => {
        snap.pengaturan[jenisKey] = JSON.stringify(list);
      });
      rebuildModalSelectOptions(sel, list, list[0] || '', jenisKey === 'opsi_lokasi');
      toast(namaLabel + ' "' + currentVal + '" dihapus.', 'info');
    }
  }

  function rebuildModalSelectOptions(sel, list, selectedVal, allowEmpty) {
    const prefix = allowEmpty ? '<option value="">- Tanpa Lokasi -</option>' : '';
    sel.innerHTML = prefix + list.map(x => `<option value="${esc(x)}" ${x === selectedVal ? 'selected' : ''}>${esc(x)}</option>`).join('');
  }

  function hapusFotoBarangModal() {
    _tempFotoUrl = '';
    if ($('inp-foto-kamera')) $('inp-foto-kamera').value = '';
    if ($('inp-foto-galeri')) $('inp-foto-galeri').value = '';
    if ($('btn-hapus-foto-brg')) $('btn-hapus-foto-brg').hidden = true;
    if ($('foto-preview-box')) $('foto-preview-box').innerHTML = '<small class="text-muted">Foto dihapus (klik Simpan Barang untuk menerapkan).</small>';
  }

  function renderKonversiRows() {
    const box = $('konversi-rows');
    if (!box) return;
    if (!_tempKonversi.length) {
      box.innerHTML = '<small class="text-muted">Belum ada satuan tambahan (hanya memakai satuan dasar).</small>';
      return;
    }
    box.innerHTML = _tempKonversi.map((k, i) => `
      <div style="display:grid;grid-template-columns:1.2fr 0.8fr 1.1fr auto;gap:8px;margin-bottom:6px;align-items:center;">
        <input class="input" style="min-height:36px;" placeholder="Satuan (mis. Dus)" value="${esc(k.satuan)}" oninput="App.editKonv(${i}, 'satuan', this.value)">
        <input type="number" step="any" class="input tnum" style="min-height:36px;" placeholder="Isi" value="${k.isi}" oninput="App.editKonv(${i}, 'isi', this.value)">
        <input type="text" inputmode="numeric" data-rupiah="1" class="input tnum" style="min-height:36px;" placeholder="Harga Jual" value="${k.harga ? fmtRibuan(k.harga) : ''}" oninput="App.editKonv(${i}, 'harga', this.value)">
        <button type="button" class="act-icon-btn danger" onclick="App.removeKonv(${i})">${ICONS.trash}</button>
      </div>
    `).join('');
  }

  function addKonversiRow() {
    _tempKonversi.push({ satuan: '', isi: 1, harga: 0 });
    renderKonversiRows();
  }

  function editKonv(i, key, val) {
    if (!_tempKonversi[i]) return;
    _tempKonversi[i][key] = key === 'satuan' ? capitalizeWords(val) : toNum(val);
  }

  function removeKonv(i) {
    _tempKonversi.splice(i, 1);
    renderKonversiRows();
  }

  function hitungHargaDariMarkup() {
    const beli = toNum($('brg-beli').value);
    const pct = toNum($('brg-markup').value);
    if (beli > 0) $('brg-jual').value = fmtRibuan(Math.round(beli * (1 + pct / 100)));
  }

  function syncMarkupFromHarga() {
    const beli = toNum($('brg-beli').value);
    const jual = toNum($('brg-jual').value);
    if (beli > 0) $('brg-markup').value = (((jual - beli) / beli) * 100).toFixed(1);
  }

  function handleFotoBarangFile(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        const cv = document.createElement('canvas');
        const maxSide = 520;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const compressed = cv.toDataURL('image/jpeg', 0.8);
        _tempFotoUrl = compressed;
        if ($('btn-hapus-foto-brg')) $('btn-hapus-foto-brg').hidden = false;
        if ($('foto-preview-box')) $('foto-preview-box').innerHTML = `<img src="${compressed}" alt="Foto" style="height:72px;border-radius:10px;border:1px solid var(--border-color);">`;
        if (!Store.isDemoMode && Store.isOnline) {
          const up = await Store.callServer('barang.foto', { base64: compressed });
          if (up && up.data && up.data.url) _tempFotoUrl = up.data.url;
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function submitBarangForm(ev, existingId) {
    ev.preventDefault();
    const id = existingId || ('BRG-' + Date.now());
    const nama = capitalizeWords($('brg-nama').value.trim());
    const kode = $('brg-kode').value.trim() || generateSkuFromName(nama, existingId);
    const cleanKonv = _tempKonversi.filter(k => String(k.satuan).trim() && toNum(k.isi) > 0);

    const row = {
      ID: id,
      Nama: nama,
      Kode: kode,
      Kategori: $('brg-kat').value,
      Satuan: $('brg-sat').value,
      Lokasi: $('brg-lok').value,
      HargaBeli: toNum($('brg-beli').value),
      HargaJual: toNum($('brg-jual').value),
      Stok: toNum($('brg-stok').value),
      StokMin: toNum($('brg-min').value),
      Barcode: $('brg-barcode').value.trim(),
      Konversi: JSON.stringify(cleanKonv),
      Foto: _tempFotoUrl,
      Diubah: new Date().toISOString().slice(0, 19)
    };

    closeModal();
    await Store.enqueueOrSend('barang.simpan', row, (snap) => {
      const idx = (snap.barang || []).findIndex(b => b.ID === id);
      if (idx > -1) snap.barang[idx] = row;
      else snap.barang.unshift(row);
    });
    toast('Barang "' + row.Nama + '" (' + row.Kode + ') disimpan!', 'success');
    renderCurrentView();
  }

  async function hapusBarang(id) {
    const b = (Store.data.barang || []).find(x => x.ID === id);
    if (!b || !confirm('Hapus barang "' + b.Nama + '"?')) return;
    await Store.enqueueOrSend('barang.hapus', { ID: id, Nama: b.Nama }, (snap) => {
      snap.barang = (snap.barang || []).filter(x => x.ID !== id);
    });
    toast('Barang dihapus.', 'info');
    renderCurrentView();
  }

  function openBulkBarangModal() {
    const ids = Object.keys(UI.selectedBarangIds).filter(k => UI.selectedBarangIds[k]);
    if (!ids.length) { toast('Centang minimal 1 barang terlebih dahulu.', 'warning'); return; }
    const s = Store.data.pengaturan || {};
    const kategoris = parseJsonList(s.opsi_kategori, []);
    openModal(`Ubah Massal (${ids.length} Barang Terpilih)`, `
      <div class="form-group"><label>Pindahkan ke Kategori</label><select id="blk-kat" class="input"><option value="">-- Tetap --</option>${kategoris.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}</select></div>
      <div class="form-group"><label>Set Harga Jual dari Markup Modal (%)</label><input id="blk-markup" type="number" step="0.1" class="input tnum" placeholder="Misal: 18"></div>
      <div class="form-group"><label>Atau Naikkan/Turunkan Harga Jual Saat Ini (%)</label><input id="blk-naik" type="number" step="0.1" class="input tnum" placeholder="Misal: 5 atau -5"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBulkBarang()">Terapkan</button>
    `);
  }

  async function submitBulkBarang() {
    const ids = Object.keys(UI.selectedBarangIds).filter(k => UI.selectedBarangIds[k]);
    const kat = $('blk-kat').value;
    const markupPersen = $('blk-markup').value;
    const naikPersen = $('blk-naik').value;
    closeModal();

    await Store.enqueueOrSend('barang.bulk', { ids, Kategori: kat, markupPersen, naikPersen }, (snap) => {
      (snap.barang || []).forEach(b => {
        if (ids.indexOf(b.ID) === -1) return;
        if (kat) b.Kategori = kat;
        if (markupPersen !== '') b.HargaJual = Math.round(toNum(b.HargaBeli) * (1 + toNum(markupPersen) / 100));
        else if (naikPersen !== '') b.HargaJual = Math.round(toNum(b.HargaJual) * (1 + toNum(naikPersen) / 100));
      });
    });
    UI.selectedBarangIds = {};
    toast('Perubahan massal berhasil diterapkan!', 'success');
    renderCurrentView();
  }

  // ========================================================================
  // MODAL OPERASIONAL LAINNYA (Semua Input Nominal Berformat Titik Ribuan!)
  // ========================================================================
  function openPelangganModal(id, fromPos) {
    const p = id ? (Store.data.pelanggan || []).find(x => x.ID === id) : null;
    openModal(p ? 'Ubah Pelanggan' : 'Tambah Pelanggan Baru', `
      <div class="form-group"><label>Nama Lengkap / Proyek *</label><input id="plg-nama" class="input" value="${esc(p ? p.Nama : '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>Nomor WhatsApp</label><input id="plg-wa" class="input" placeholder="0812..." value="${esc(p ? p.WhatsApp : '')}"></div>
        <div class="form-group"><label>Tipe Pelanggan</label><select id="plg-tipe" class="input">${['Eceran','Kontraktor','Proyek','Toko Binaan'].map(t => `<option value="${t}" ${p && p.Tipe === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label>Alamat</label><input id="plg-alamat" class="input" value="${esc(p ? p.Alamat : '')}"></div>
      <div class="form-group"><label>Catatan</label><input id="plg-cat" class="input" value="${esc(p ? p.Catatan : '')}"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPelanggan('${p ? esc(p.ID) : ''}', ${!!fromPos})">Simpan</button>
    `);
  }

  async function submitPelanggan(existingId, fromPos) {
    const nama = capitalizeWords($('plg-nama').value.trim());
    if (!nama) { toast('Nama pelanggan wajib diisi.', 'warning'); return; }
    const row = {
      ID: existingId || ('PLG-' + Date.now()),
      Nama: nama,
      WhatsApp: $('plg-wa').value.trim(),
      Tipe: $('plg-tipe').value,
      Alamat: $('plg-alamat').value.trim(),
      Catatan: $('plg-cat').value.trim()
    };
    closeModal();
    await Store.enqueueOrSend('pelanggan.simpan', row, (snap) => {
      const idx = (snap.pelanggan || []).findIndex(x => x.ID === row.ID);
      if (idx > -1) snap.pelanggan[idx] = row;
      else snap.pelanggan.push(row);
    });
    if (fromPos) setBillCustomer(row.Nama);
    toast('Pelanggan disimpan.', 'success');
    renderCurrentView();
  }

  async function hapusPelanggan(id) {
    const p = (Store.data.pelanggan || []).find(x => x.ID === id);
    if (!p || !confirm('Hapus pelanggan "' + p.Nama + '"?')) return;
    await Store.enqueueOrSend('pelanggan.hapus', { ID: id }, (snap) => {
      snap.pelanggan = (snap.pelanggan || []).filter(x => x.ID !== id);
    });
    toast('Pelanggan dihapus.', 'info');
    renderCurrentView();
  }

  function openStokMasukModal() {
    const d = Store.data;
    openModal('Catat Stok Masuk Gudang', `
      <div class="form-group">
        <label>Pilih Barang *</label>
        <select id="sm-brg" class="input">${(d.barang || []).map(b => `<option value="${esc(b.ID)}">${esc(b.Nama)} (Stok: ${b.Stok} ${esc(b.Satuan)})</option>`).join('')}</select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Qty Masuk (Satuan Dasar) *</label><input id="sm-qty" type="number" step="any" min="0.01" class="input tnum" value="10"></div>
        <div class="form-group"><label>Harga Beli per Satuan (Rp)</label><input id="sm-harga" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" placeholder="Kosongkan = harga lama"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Supplier</label><input id="sm-sup" class="input" list="list-sup" placeholder="Nama Supplier"><datalist id="list-sup">${(d.supplier || []).map(s => `<option value="${esc(s.Nama)}">`).join('')}</datalist></div>
        <div class="form-group"><label>Status Pembayaran</label><select id="sm-tipe" class="input"><option value="Lunas">Lunas</option><option value="Hutang">Hutang Supplier (Tempo)</option><option value="Konsinyasi">Konsinyasi / Titipan</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Jatuh Tempo (bila Hutang)</label><input id="sm-tempo" type="date" class="input"></div>
        <div class="form-group"><label>No. Referensi</label><input id="sm-ref" class="input" placeholder="SJ-001"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitStokMasuk()">Simpan Stok Masuk</button>
    `);
  }

  async function submitStokMasuk() {
    const brgId = $('sm-brg').value;
    const qty = toNum($('sm-qty').value);
    if (!brgId || qty <= 0) return;
    const b = (Store.data.barang || []).find(x => x.ID === brgId);
    const harga = toNum($('sm-harga').value) || toNum(b.HargaBeli);
    const tipeBayar = $('sm-tipe').value;
    const sup = $('sm-sup').value.trim() || '-';
    const payload = {
      BarangID: brgId, Qty: qty, Satuan: b.Satuan, Isi: 1, HargaBeli: harga,
      Supplier: sup, tipeBayar: tipeBayar, JatuhTempo: $('sm-tempo').value, Referensi: $('sm-ref').value
    };
    closeModal();
    await Store.enqueueOrSend('stok.masuk', payload, (snap) => {
      const target = (snap.barang || []).find(x => x.ID === brgId);
      if (target) { target.Stok = toNum(target.Stok) + qty; target.HargaBeli = harga; }
      const hId = (tipeBayar === 'Hutang' || tipeBayar === 'Konsinyasi') ? ('HTG-' + Date.now()) : '';
      snap.stokMasuk.push({
        ID: 'SM-' + Date.now(), Tanggal: new Date().toISOString().slice(0, 19),
        Barang: b.Nama, Satuan: b.Satuan, Qty: qty, HargaBeli: harga, Supplier: sup,
        Catatan: payload.Referensi, Pencatat: Store.session.user.Nama, HutangID: hId
      });
      if (hId) {
        snap.hutangSupplier.push({
          ID: hId, Tanggal: new Date().toISOString().slice(0, 19), Supplier: sup,
          Referensi: payload.Referensi || hId, Total: qty * harga, Dibayar: 0, Sisa: qty * harga,
          JatuhTempo: payload.JatuhTempo, Status: tipeBayar === 'Konsinyasi' ? 'Konsinyasi' : 'Belum Lunas'
        });
      }
    });
    toast('Stok masuk berhasil ditambahkan!', 'success');
    renderCurrentView();
  }

  function openStokKeluarModal() {
    const d = Store.data;
    const alasans = parseJsonList((d.pengaturan || {}).opsi_alasan_keluar, ['Rusak / Pecah Gudang']);
    openModal('Catat Stok Keluar', `
      <div class="form-group"><label>Pilih Barang</label><select id="sk-brg" class="input">${(d.barang || []).map(b => `<option value="${esc(b.ID)}">${esc(b.Nama)} (Stok: ${b.Stok} ${esc(b.Satuan)})</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Qty Keluar</label><input id="sk-qty" type="number" step="any" min="0.01" class="input tnum" value="1"></div>
        <div class="form-group"><label>Alasan</label><select id="sk-alasan" class="input">${alasans.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="sk-cat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitStokKeluar()">Simpan</button>
    `);
  }

  async function submitStokKeluar() {
    const brgId = $('sk-brg').value;
    const qty = toNum($('sk-qty').value);
    const alasan = $('sk-alasan').value;
    const cat = $('sk-cat').value.trim();
    const b = (Store.data.barang || []).find(x => x.ID === brgId);
    if (!b || qty <= 0) return;
    closeModal();
    await Store.enqueueOrSend('stok.keluar', { BarangID: brgId, Qty: qty, Satuan: b.Satuan, Isi: 1, Alasan: alasan, Catatan: cat }, (snap) => {
      const target = (snap.barang || []).find(x => x.ID === brgId);
      if (target) target.Stok = toNum(target.Stok) - qty;
      snap.stokKeluar.push({
        ID: 'SK-' + Date.now(), Tanggal: new Date().toISOString().slice(0, 19),
        Barang: b.Nama, Satuan: b.Satuan, Qty: qty, Alasan: alasan, Catatan: cat, Pencatat: Store.session.user.Nama
      });
    });
    toast('Stok keluar tercatat.', 'info');
    renderCurrentView();
  }

  function openOpnameModal() {
    const d = Store.data;
    openModal('Input Stok Opname Fisik', `
      <p class="text-muted" style="margin-top:0;">Isi stok fisik nyata pada barang yang diperiksa (kosongkan yang tidak diubah).</p>
      <div style="max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
        ${(d.barang || []).map(b => `
          <div style="display:grid;grid-template-columns:1fr 90px 100px;gap:8px;align-items:center;padding-bottom:6px;border-bottom:1px solid var(--border-subtle);">
            <div><b>${esc(b.Nama)}</b><div class="text-muted" style="font-size:12px;">Sistem: ${b.Stok} ${esc(b.Satuan)}</div></div>
            <span class="badge badge-neutral">${esc(b.Satuan)}</span>
            <input type="number" step="any" class="input tnum opname-inp" style="min-height:36px;" data-brg-id="${esc(b.ID)}" placeholder="Fisik...">
          </div>
        `).join('')}
      </div>
      ${isAdmin() ? `<label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;"><input type="checkbox" id="opn-auto" checked> <span>Langsung terapkan ke stok sistem (Admin)</span></label>` : ''}
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitOpname()">Kirim Opname</button>
    `, true);
  }

  async function submitOpname() {
    const items = [];
    document.querySelectorAll('.opname-inp').forEach(inp => {
      if (inp.value !== '') items.push({ BarangID: inp.getAttribute('data-brg-id'), StokFisik: toNum(inp.value) });
    });
    if (!items.length) { toast('Isi minimal 1 stok fisik barang.', 'warning'); return; }
    const langsung = isAdmin() && $('opn-auto') && $('opn-auto').checked;
    closeModal();
    await Store.enqueueOrSend('opname.ajukan', { items, langsungSetujui: langsung }, (snap) => {
      const batch = 'OPN-' + Date.now();
      items.forEach(it => {
        const b = (snap.barang || []).find(x => x.ID === it.BarangID);
        if (!b) return;
        snap.stokOpname.push({
          ID: 'OPI-' + Math.random(), Batch: batch, Tanggal: new Date().toISOString().slice(0, 19),
          Barang: b.Nama + ' [' + b.ID + ']', StokSistem: b.Stok, StokFisik: it.StokFisik,
          Selisih: it.StokFisik - toNum(b.Stok), Status: langsung ? 'Disetujui' : 'Menunggu', Pengaju: Store.session.user.Nama
        });
        if (langsung) b.Stok = it.StokFisik;
      });
    });
    toast(langsung ? 'Stok opname diterapkan!' : 'Stok opname menunggu persetujuan Admin.', 'success');
    renderCurrentView();
  }

  function openSupplierModal() {
    openModal('Tambah Supplier Baru', `
      <div class="form-group"><label>Nama Supplier *</label><input id="sup-nama" class="input"></div>
      <div class="form-group"><label>Telepon / WA</label><input id="sup-telp" class="input"></div>
      <div class="form-group"><label>Alamat</label><input id="sup-alamat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitSupplier()">Simpan</button>
    `);
  }

  async function submitSupplier() {
    const Nama = capitalizeWords($('sup-nama').value.trim());
    if (!Nama) return;
    const row = { ID: 'SUP-' + Date.now(), Nama, Telepon: $('sup-telp').value.trim(), Alamat: $('sup-alamat').value.trim(), Catatan: '' };
    closeModal();
    await Store.enqueueOrSend('supplier.simpan', row, (snap) => { snap.supplier.push(row); });
    toast('Supplier ditambahkan.', 'success');
    renderCurrentView();
  }

  async function hapusSupplier(id) {
    const s = (Store.data.supplier || []).find(x => x.ID === id);
    if (!s || !confirm('Hapus supplier "' + s.Nama + '"?')) return;
    await Store.enqueueOrSend('supplier.hapus', { ID: id }, (snap) => {
      snap.supplier = (snap.supplier || []).filter(x => x.ID !== id);
    });
    toast('Supplier dihapus.', 'info');
    renderCurrentView();
  }

  function openBayarHutangModal(id) {
    const h = (Store.data.hutangSupplier || []).find(x => x.ID === id);
    if (!h) return;
    openModal('Bayar Cicilan Hutang — ' + h.Supplier, `
      <p>Sisa Hutang: <b class="text-danger tnum">${rp(h.Sisa)}</b></p>
      <div class="form-group"><label>Nominal Pembayaran (Rp)</label><input id="htg-bayar" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="${fmtRibuan(h.Sisa)}"></div>
      <div class="form-group"><label>Catatan / Ref Transfer</label><input id="htg-cat" class="input" placeholder="Transfer BCA"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBayarHutang('${esc(h.ID)}')">Simpan Pembayaran</button>
    `);
  }

  async function submitBayarHutang(id) {
    const jml = toNum($('htg-bayar').value);
    if (jml <= 0) return;
    const cat = $('htg-cat').value.trim();
    closeModal();
    await Store.enqueueOrSend('hutang.bayar', { ID: id, Jumlah: jml, Catatan: cat }, (snap) => {
      const h = (snap.hutangSupplier || []).find(x => x.ID === id);
      if (h) {
        h.Dibayar = toNum(h.Dibayar) + jml;
        h.Sisa = Math.max(0, toNum(h.Total) - h.Dibayar);
        h.Status = h.Sisa <= 0 ? 'Lunas' : 'Belum Lunas';
      }
    });
    toast('Pembayaran hutang supplier tercatat.', 'success');
    renderCurrentView();
  }

  function openPengeluaranModal(id) {
    const kats = parseJsonList((Store.data.pengaturan || {}).opsi_pengeluaran, ['Operasional']);
    const existing = id ? (Store.data.pengeluaran || []).find(x => x.ID === id) : null;
    if (existing && existing.Kategori && kats.indexOf(existing.Kategori) === -1) {
      kats.unshift(existing.Kategori);
    }
    openModal(existing ? 'Ubah Catatan Pengeluaran' : 'Catat Pengeluaran Toko', `
      <div class="form-group"><label>Kategori</label><select id="exp-kat" class="input">${kats.map(k => `<option value="${esc(k)}" ${existing && existing.Kategori === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></div>
      <div class="form-group"><label>Nominal (Rp) *</label><input id="exp-jml" type="text" inputmode="numeric" data-rupiah="1" class="input tnum fw-700" placeholder="0" value="${existing ? fmtRibuan(existing.Jumlah) : ''}"></div>
      <div class="form-group"><label>Keterangan Pengeluaran <small class="text-muted">(Opsional)</small></label><input id="exp-ket" class="input" placeholder="Boleh dikosongkan, misal: Solar Truk Elf" value="${esc(existing ? (existing.Keterangan || '') : '')}"></div>
    `, `
      ${existing && isAdmin() ? `<button type="button" class="btn btn-danger" style="margin-right:auto;" onclick="App.closeModal();App.hapusPengeluaran('${esc(existing.ID)}')">🗑 Hapus</button>` : ''}
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPengeluaran('${existing ? esc(existing.ID) : ''}')">Simpan</button>
    `);
  }

  async function submitPengeluaran(existingId) {
    const ket = $('exp-ket').value.trim();
    const jml = toNum($('exp-jml').value);
    if (jml <= 0) {
      toast('Nominal pengeluaran wajib lebih dari 0.', 'warning');
      return;
    }
    const old = existingId ? (Store.data.pengeluaran || []).find(x => x.ID === existingId) : null;
    const row = {
      ID: existingId || ('EXP-' + Date.now()),
      Tanggal: (old && old.Tanggal) || new Date().toISOString().slice(0, 19),
      Kategori: $('exp-kat').value,
      Keterangan: ket,
      Jumlah: jml,
      Pencatat: Store.session.user.Nama
    };
    closeModal();
    await Store.enqueueOrSend('pengeluaran.simpan', row, (snap) => {
      const idx = (snap.pengeluaran || []).findIndex(x => x.ID === row.ID);
      if (idx > -1) snap.pengeluaran[idx] = row;
      else snap.pengeluaran.push(row);
    });
    toast(existingId ? 'Pengeluaran berhasil diperbarui.' : 'Pengeluaran tercatat.', 'success');
    renderCurrentView();
  }

  async function hapusPengeluaran(id) {
    const e = (Store.data.pengeluaran || []).find(x => x.ID === id);
    if (!e || !confirm(`Hapus pengeluaran "${e.Keterangan || e.Kategori}" (${rp(e.Jumlah)})?`)) return;
    await Store.enqueueOrSend('pengeluaran.hapus', { ID: id }, (snap) => {
      snap.pengeluaran = (snap.pengeluaran || []).filter(x => x.ID !== id);
    });
    toast('Catatan pengeluaran dihapus.', 'info');
    renderCurrentView();
  }

  function openPiutangManualModal() {
    openModal('Catat Piutang Pelanggan', `
      <div class="form-group"><label>Nama Pelanggan *</label><input id="ptg-plg" class="input"></div>
      <div class="form-row">
        <div class="form-group"><label>Jumlah Piutang (Rp) *</label><input id="ptg-jml" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" placeholder="0"></div>
        <div class="form-group"><label>Jatuh Tempo</label><input id="ptg-tempo" type="date" class="input" value="${todayStr()}"></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="ptg-cat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPiutangManual()">Simpan</button>
    `);
  }

  async function submitPiutangManual() {
    const Pelanggan = capitalizeWords($('ptg-plg').value.trim());
    const Jumlah = toNum($('ptg-jml').value);
    if (!Pelanggan || Jumlah <= 0) return;
    const row = {
      ID: 'PTG-' + Date.now(), No: 'INV-' + Date.now().toString().slice(-5),
      Pelanggan, Tanggal: new Date().toISOString().slice(0, 19),
      Jumlah, SudahDibayar: 0, Sisa: Jumlah, JatuhTempo: $('ptg-tempo').value,
      Status: 'Belum Lunas', Riwayat: '[]', Catatan: $('ptg-cat').value
    };
    closeModal();
    await Store.enqueueOrSend('piutang.tambah', row, (snap) => { snap.piutang.unshift(row); });
    toast('Piutang dicatat.', 'success');
    renderCurrentView();
  }

  function openRiwayatPiutangModal(id) {
    const pt = (Store.data.piutang || []).find(x => x.ID === id);
    if (!pt) return;
    const riw = parsePiutangRiwayat(pt).slice().reverse();
    openModal('Riwayat Pembayaran Piutang — ' + pt.Pelanggan, `
      <div style="padding:12px 14px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-subtle);margin-bottom:14px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
        <div><small class="text-muted">Total Nota</small><div class="fw-700 tnum">${rp(pt.Jumlah)}</div></div>
        <div><small class="text-muted">Sudah Dibayar</small><div class="fw-700 tnum text-success">${rp(pt.SudahDibayar)}</div></div>
        <div><small class="text-muted">Sisa Piutang</small><div class="fw-700 tnum text-danger">${rp(pt.Sisa)}</div></div>
      </div>
      <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px;">No. Nota: <b style="font-family:var(--font-mono);">${esc(pt.No)}</b> • Jatuh Tempo: <b>${fmtDate(pt.JatuhTempo)}</b></div>
      <div style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;">
        ${riw.length === 0 ? `<p class="text-center text-muted" style="padding:16px 0;">Belum ada riwayat pembayaran cicilan.</p>` : riw.map((r, i) => `
          <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:10px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <b class="text-success tnum">+ ${rp(r.jumlah)}</b>
              <span class="badge badge-neutral">${esc(r.metode || 'Tunai/Transfer')}</span>
            </div>
            <div class="text-muted" style="font-size:12px;margin-top:3px;">
              ${fmtDateTime(r.tanggal)} • Diterima oleh <b>${esc(r.oleh || '-')}</b>
            </div>
            ${r.ket ? `<div style="font-size:12.5px;margin-top:2px;">Catatan: ${esc(r.ket)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `, `
      ${toNum(pt.SudahDibayar) > 0 ? `<button type="button" class="btn" onclick="App.cetakKwitansiPiutang('${esc(pt.ID)}')">🧾 Kwitansi QR</button>` : ''}
      ${toNum(pt.Sisa) > 0 ? `<button type="button" class="btn btn-primary" onclick="App.openBayarPiutangModal('${esc(pt.ID)}')">+ Bayar Cicilan</button>` : ''}
      <button type="button" class="btn" onclick="App.closeModal()">Tutup</button>
    `);
  }

  function openBayarPiutangModal(id) {
    const pt = (Store.data.piutang || []).find(x => x.ID === id);
    if (!pt) return;
    openModal('Terima Pembayaran Piutang — ' + pt.Pelanggan, `
      <p>Sisa Tagihan Nota <b>${esc(pt.No)}</b>: <b class="text-danger tnum">${rp(pt.Sisa)}</b></p>
      <div class="form-row">
        <div class="form-group"><label>Nominal Diterima (Rp)</label><input id="byr-ptg-jml" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="${fmtRibuan(pt.Sisa)}"></div>
        <div class="form-group"><label>Metode</label><select id="byr-ptg-met" class="input"><option>Transfer</option><option>Tunai</option><option>QRIS</option></select></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="byr-ptg-cat" class="input" placeholder="Cicilan / Pelunasan"></div>
    `, `
      <button type="button" class="btn" style="margin-right:auto;" onclick="App.openRiwayatPiutangModal('${esc(pt.ID)}')">🕒 Lihat Riwayat</button>
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBayarPiutang('${esc(pt.ID)}')">Simpan &amp; Kwitansi QR</button>
    `);
  }

  async function submitBayarPiutang(id) {
    const jml = toNum($('byr-ptg-jml').value);
    if (jml <= 0) return;
    const met = $('byr-ptg-met').value;
    const cat = $('byr-ptg-cat').value.trim();
    closeModal();
    const waktu = new Date().toISOString().slice(0, 19);
    const kwLocal = 'KW-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6);
    const res = await Store.enqueueOrSend('piutang.bayar', { ID: id, Jumlah: jml, Metode: met, Catatan: cat }, (snap) => {
      const p = (snap.piutang || []).find(x => x.ID === id);
      if (p) {
        const riw = parsePiutangRiwayat(p);
        riw.push({ tanggal: waktu, jumlah: jml, metode: met, ket: cat || 'Cicilan', oleh: Store.session.user.Nama, noKwitansi: kwLocal });
        p.Riwayat = JSON.stringify(riw);
        p.SudahDibayar = toNum(p.SudahDibayar) + jml;
        p.Sisa = Math.max(0, toNum(p.Jumlah) - p.SudahDibayar);
        p.Status = p.Sisa <= 0 ? 'Lunas' : 'Belum Lunas';
        p._lastKw = kwLocal;
      }
    });
    toast('Pembayaran piutang berhasil dicatat!', 'success');
    renderCurrentView();
    if (res && res.data && res.data.noKwitansi) {
      const pt = (Store.data.piutang || []).find(x => x.ID === id);
      if (pt) {
        pt._lastKw = res.data.qrToken || res.data.noKwitansi;
        if (res.data.piutang && res.data.piutang.Riwayat) pt.Riwayat = res.data.piutang.Riwayat;
        Store.saveSnapshot();
      }
    }
  }

  function cetakKwitansiPiutang(id) {
    const pt = (Store.data.piutang || []).find(x => x.ID === id);
    const s = Store.data.pengaturan || {};
    if (!pt) return;
    const nomor = String(pt._lastKw || ('KW-' + pt.No)).split('.')[0];
    Printer.printDokumenResmi({
      tokoNama: s.toko_nama, tokoAlamat: s.toko_alamat, tokoWa: s.toko_wa,
      judul: 'KWITANSI PELUNASAN PIUTANG',
      nomor: nomor, tanggal: fmtDate(todayStr()), subjek: pt.Pelanggan,
      keterangan: 'Pembayaran Nota ' + pt.No + ' (Sisa: ' + rp(pt.Sisa) + ')',
      nominal: pt.SudahDibayar, metode: pt.Status, qrToken: pt._lastKw || nomor, oleh: Store.session.user.Nama
    });
  }

  function openTitipanModal() {
    openModal('Catat Barang Titipan Pelanggan', `
      <div class="form-group"><label>Nama Pelanggan *</label><input id="ttp-plg" class="input"></div>
      <div class="form-row">
        <div class="form-group"><label>Nama Barang *</label><input id="ttp-brg" class="input" placeholder="Semen Gresik 50kg"></div>
        <div class="form-group"><label>Jumlah &amp; Satuan</label><div style="display:flex;gap:6px;"><input id="ttp-jml" type="number" class="input tnum" value="10"><input id="ttp-sat" class="input" value="Sak"></div></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="ttp-cat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitTitipan()">Simpan</button>
    `);
  }

  async function submitTitipan() {
    const Pelanggan = capitalizeWords($('ttp-plg').value.trim());
    const Barang = capitalizeWords($('ttp-brg').value.trim());
    const Jumlah = toNum($('ttp-jml').value);
    if (!Pelanggan || !Barang || Jumlah <= 0) return;
    const row = { ID: 'TTP-' + Date.now(), Pelanggan, Barang, Jumlah, Satuan: $('ttp-sat').value || 'Sak', Tanggal: new Date().toISOString().slice(0, 19), Status: 'Dititipkan', Catatan: $('ttp-cat').value, No: '-' };
    closeModal();
    await Store.enqueueOrSend('titipan.simpan', row, (snap) => { snap.titipan.unshift(row); });
    toast('Titipan barang dicatat.', 'success');
    renderCurrentView();
  }

  function openRiwayatTitipanModal(id) {
    const tp = (Store.data.titipan || []).find(x => x.ID === id);
    if (!tp) return;
    const parsed = parseTitipanCatatan(tp.Catatan);
    const riw = parsed.riwayat.slice().reverse();
    openModal('Riwayat Pengambilan Titipan — ' + tp.Pelanggan, `
      <div style="padding:12px 14px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-subtle);margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div class="fw-700">${esc(tp.Barang)}</div>
          <small class="text-muted">Dititipkan: ${fmtDate(tp.Tanggal)}${parsed.note ? ' • ' + esc(parsed.note) : ''}</small>
        </div>
        <div style="text-align:right;">
          <span class="badge ${tp.Status === 'Sudah Diambil' ? 'badge-success' : 'badge-warning'}">${esc(tp.Status)}</span>
          <div class="fw-700 tnum" style="margin-top:4px;">Sisa: ${tp.Status === 'Sudah Diambil' ? '0' : num(tp.Jumlah)} ${esc(tp.Satuan)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;">
        ${riw.length === 0 ? `<p class="text-center text-muted" style="padding:16px 0;">Belum ada riwayat pengambilan barang.</p>` : riw.map(r => `
          <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:10px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <b class="text-primary-blue tnum">Diambil ${num(r.jumlah)} ${esc(r.satuan || tp.Satuan)}</b>
              <small class="text-muted tnum">Sisa: ${num(r.sisa)} ${esc(r.satuan || tp.Satuan)}</small>
            </div>
            <div class="text-muted" style="font-size:12px;margin-top:3px;">
              ${fmtDateTime(r.tanggal)} • Diserahkan oleh <b>${esc(r.oleh || '-')}</b>
            </div>
            ${r.ket ? `<div style="font-size:12.5px;margin-top:2px;">Catatan: ${esc(r.ket)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `, `
      ${tp.Status !== 'Sudah Diambil' ? `<button type="button" class="btn btn-primary" onclick="App.openAmbilTitipanModal('${esc(tp.ID)}')">+ Serahkan Barang</button>` : ''}
      <button type="button" class="btn" onclick="App.closeModal()">Tutup</button>
    `);
  }

  function openAmbilTitipanModal(id) {
    const tp = (Store.data.titipan || []).find(x => x.ID === id);
    if (!tp) return;
    const parsed = parseTitipanCatatan(tp.Catatan);
    openModal('Serahkan Barang Titipan — ' + tp.Pelanggan, `
      <p style="margin-top:0;">Barang: <b>${esc(tp.Barang)}</b> • Sisa Titipan: <b class="text-primary-blue tnum">${num(tp.Jumlah)} ${esc(tp.Satuan)}</b></p>
      <div class="form-row">
        <div class="form-group">
          <label>Jumlah Diambil (${esc(tp.Satuan)}) *</label>
          <input id="amb-ttp-jml" type="number" step="any" min="0.01" max="${toNum(tp.Jumlah)}" class="input tnum fw-700" value="${toNum(tp.Jumlah)}">
        </div>
        <div class="form-group">
          <label>Catatan Pengambilan (Opsional)</label>
          <input id="amb-ttp-ket" class="input" placeholder="Misal: Diambil supir proyek">
        </div>
      </div>
      ${parsed.riwayat.length > 0 ? `<small class="text-muted">Sudah tercatat ${parsed.riwayat.length}× pengambilan sebelumnya.</small>` : ''}
    `, `
      <button type="button" class="btn" style="margin-right:auto;" onclick="App.openRiwayatTitipanModal('${esc(tp.ID)}')">🕒 Lihat Riwayat</button>
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitAmbilTitipan('${esc(tp.ID)}')">Konfirmasi Serahkan</button>
    `);
  }

  function ambilTitipan(id) {
    openAmbilTitipanModal(id);
  }

  async function submitAmbilTitipan(id) {
    const tp = (Store.data.titipan || []).find(x => x.ID === id);
    if (!tp) return;
    const qty = toNum($('amb-ttp-jml').value);
    const ket = $('amb-ttp-ket').value.trim();
    if (qty <= 0) {
      toast('Jumlah pengambilan harus lebih dari 0.', 'warning');
      return;
    }
    if (qty > toNum(tp.Jumlah)) {
      toast('Jumlah pengambilan melebihi sisa titipan (' + tp.Jumlah + ' ' + tp.Satuan + ').', 'warning');
      return;
    }
    closeModal();
    const waktu = new Date().toISOString().slice(0, 19);
    await Store.enqueueOrSend('titipan.ambil', { ID: id, JumlahAmbil: qty, CatatanAmbil: ket }, (snap) => {
      const t = (snap.titipan || []).find(x => x.ID === id);
      if (t) {
        const parsed = parseTitipanCatatan(t.Catatan);
        const sisa = Math.max(0, Number((toNum(t.Jumlah) - qty).toFixed(4)));
        parsed.riwayat.push({
          tanggal: waktu,
          jumlah: qty,
          satuan: t.Satuan,
          sisa: sisa,
          ket: ket,
          oleh: Store.session.user.Nama
        });
        t.Catatan = packTitipanCatatan(parsed.note, parsed.riwayat);
        t.Status = sisa <= 0 ? 'Sudah Diambil' : `Diambil Sebagian (Sisa ${sisa} ${t.Satuan})`;
        t.Jumlah = sisa;
      }
    });
    toast('Pengambilan barang titipan berhasil dicatat!', 'success');
    renderCurrentView();
  }

  function openTerbitTagihanModal() {
    const d = Store.data;
    const ym = todayStr().slice(0, 7);
    openModal('Terbitkan Tagihan Proyek / Kontraktor', `
      <div class="form-group"><label>Pelanggan / Kontraktor *</label><input id="tg-plg" class="input" list="tg-plg-list" placeholder="CV Bangun Mandiri"><datalist id="tg-plg-list">${(d.pelanggan || []).map(p => `<option value="${esc(p.Nama)}">`).join('')}</datalist></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis Tagihan</label><select id="tg-jenis" class="input"><option value="Bulanan">Bulanan (Multi-Periode)</option><option value="Sekali">Sekali Bayar (Termin Proyek)</option></select></div>
        <div class="form-group"><label>Periode (pisahkan koma)</label><input id="tg-per" class="input" value="${ym}" placeholder="2026-12, 2027-01"></div>
      </div>
      <div class="form-group"><label>Judul Tagihan</label><input id="tg-judul" class="input" value="Suplai Material Proyek"></div>
      <div class="form-row-3">
        <div class="form-group"><label>Nominal Asal (Rp)</label><input id="tg-asal" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="2.500.000"></div>
        <div class="form-group"><label>Potongan / Diskon (Rp)</label><input id="tg-pot" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="0"></div>
        <div class="form-group"><label>Jatuh Tempo</label><input id="tg-tempo" type="date" class="input" value="${todayStr()}"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitTerbitTagihan()">Terbitkan</button>
    `);
  }

  async function submitTerbitTagihan() {
    const NamaPelanggan = capitalizeWords($('tg-plg').value.trim());
    const JumlahAsal = toNum($('tg-asal').value);
    const Potongan = toNum($('tg-pot').value);
    if (!NamaPelanggan || JumlahAsal <= 0) return;
    const Periodes = $('tg-per').value.split(',').map(s => s.trim()).filter(Boolean);
    const Jenis = $('tg-jenis').value;
    const NamaTagihan = $('tg-judul').value.trim();
    const JatuhTempo = $('tg-tempo').value;
    closeModal();

    await Store.enqueueOrSend('billing.terbit', { NamaPelanggan, Jenis, Periodes, NamaTagihan, JumlahAsal, Potongan, JatuhTempo }, (snap) => {
      Periodes.forEach(per => {
        snap.tagihan.unshift({
          TagihanID: 'TGH-' + Date.now() + Math.random().toString(36).slice(2, 4),
          SubjekID: NamaPelanggan, NamaPelanggan, Jenis, Periode: per, KodeTagihan: per,
          NamaTagihan: NamaTagihan + ' (' + per + ')', JumlahAsal, Potongan, Jumlah: Math.max(0, JumlahAsal - Potongan),
          Status: 'Belum Bayar', TanggalTerbit: new Date().toISOString().slice(0, 19), JatuhTempo
        });
      });
    });
    toast('Tagihan berhasil diterbitkan!', 'success');
    renderCurrentView();
  }

  function openBayarMultiTagihanModal() {
    const unpaid = (Store.data.tagihan || []).filter(t => t.Status === 'Belum Bayar');
    if (!unpaid.length) { toast('Tidak ada tagihan berstatus Belum Bayar.', 'info'); return; }
    openModal('1 Bukti Transfer untuk Banyak Tagihan', `
      <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
        ${unpaid.map(t => `
          <label style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border-subtle);border-radius:8px;cursor:pointer;">
            <span><input type="checkbox" class="chk-multi-tg" value="${esc(t.TagihanID)}" checked> <b>${esc(t.NamaPelanggan)}</b> — ${esc(t.NamaTagihan)}</span>
            <b class="tnum">${rp(t.Jumlah)}</b>
          </label>
        `).join('')}
      </div>
      <div class="form-row">
        <div class="form-group"><label>Metode Pembayaran</label><select id="mtg-met" class="input"><option>Transfer Bank</option><option>Tunai</option><option>QRIS</option></select></div>
        <div class="form-group"><label>No. Referensi / Bukti</label><input id="mtg-ref" class="input" placeholder="TRF-BCA-001"></div>
      </div>
      ${isAdmin() ? `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="mtg-auto" checked> <span>Langsung verifikasi Lunas &amp; terbitkan Kwitansi (Admin)</span></label>` : ''}
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitMultiTagihan()">Kirim Pembayaran</button>
    `, true);
  }

  async function submitMultiTagihan() {
    const ids = Array.from(document.querySelectorAll('.chk-multi-tg:checked')).map(c => c.value);
    if (!ids.length) { toast('Pilih minimal 1 tagihan.', 'warning'); return; }
    const Metode = $('mtg-met').value;
    const NoReferensi = $('mtg-ref').value.trim();
    const langsungVerifikasi = isAdmin() && $('mtg-auto') && $('mtg-auto').checked;
    closeModal();

    await Store.enqueueOrSend('billing.submitProof', { tagihanIds: ids, Metode, NoReferensi, langsungVerifikasi }, (snap) => {
      const grp = 'GRP-' + Date.now();
      const kw = langsungVerifikasi ? ('KW-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)) : '';
      (snap.tagihan || []).forEach(t => {
        if (ids.indexOf(t.TagihanID) === -1) return;
        t.Status = langsungVerifikasi ? 'Lunas' : 'Menunggu Verifikasi';
        snap.pembayaran.push({
          PembayaranID: 'PBY-' + Math.random(), TagihanID: t.TagihanID, SubjekID: t.SubjekID,
          Jumlah: t.Jumlah, Metode, NoReferensi, Status: langsungVerifikasi ? 'Terverifikasi' : 'Menunggu',
          TanggalBayar: new Date().toISOString().slice(0, 19), GrupBayar: grp, NoKwitansi: kw
        });
      });
    });
    toast(langsungVerifikasi ? 'Tagihan Lunas & Kwitansi terbit!' : 'Bukti masuk antrean verifikasi.', 'success');
    renderCurrentView();
  }

  async function verifikasiGrupTagihan(grupBayar, terima) {
    await Store.enqueueOrSend('billing.verify', { GrupBayar: grupBayar, terima }, (snap) => {
      const kw = terima ? ('KW-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)) : '';
      const tgIds = [];
      (snap.pembayaran || []).forEach(p => {
        if ((p.GrupBayar || p.PembayaranID) === grupBayar) {
          p.Status = terima ? 'Terverifikasi' : 'Ditolak';
          p.NoKwitansi = kw;
          tgIds.push(p.TagihanID);
        }
      });
      (snap.tagihan || []).forEach(t => {
        if (tgIds.indexOf(t.TagihanID) > -1) t.Status = terima ? 'Lunas' : 'Belum Bayar';
      });
    });
    toast(terima ? 'Pembayaran diverifikasi & Kwitansi diterbitkan!' : 'Bukti ditolak.', terima ? 'success' : 'warning');
    renderCurrentView();
  }

  async function batalTagihan(id) {
    if (!confirm('Batalkan tagihan ini?')) return;
    await Store.enqueueOrSend('billing.batal', { TagihanID: id }, (snap) => {
      const t = (snap.tagihan || []).find(x => x.TagihanID === id);
      if (t) t.Status = 'Dibatalkan';
    });
    toast('Tagihan dibatalkan.', 'info');
    renderCurrentView();
  }

  function cetakKwitansiTagihan(tagihanId) {
    const tg = (Store.data.tagihan || []).find(t => t.TagihanID === tagihanId);
    const pb = (Store.data.pembayaran || []).find(p => p.TagihanID === tagihanId && p.Status === 'Terverifikasi');
    const s = Store.data.pengaturan || {};
    if (!tg) return;
    const kw = (pb && pb.NoKwitansi) || ('KW-' + tg.TagihanID);
    Printer.printDokumenResmi({
      tokoNama: s.toko_nama, tokoAlamat: s.toko_alamat, tokoWa: s.toko_wa,
      judul: 'KWITANSI TAGIHAN PROYEK', nomor: kw, tanggal: fmtDate(tg.TanggalLunas || todayStr()),
      subjek: tg.NamaPelanggan, keterangan: tg.NamaTagihan, nominal: tg.Jumlah,
      metode: (pb && pb.Metode) || 'Terverifikasi', qrToken: (pb && pb.qrToken) || kw, oleh: Store.session.user.Nama
    });
  }

  // Kendaraan (Tambah, Ubah, Hapus & Popup Riwayat Servis!)
  function openKendaraanModal(id) {
    const k = id ? (Store.data.kendaraan || []).find(x => x.ID === id) : null;
    openModal(k ? 'Ubah Armada Kendaraan' : 'Tambah Armada Kendaraan', `
      <div class="form-row">
        <div class="form-group"><label>Nama Kendaraan *</label><input id="knd-nama" class="input" value="${esc(k ? k.Nama : '')}" placeholder="Isuzu Elf / Pickup Putih"></div>
        <div class="form-group"><label>Nomor Polisi</label><input id="knd-nopol" class="input" value="${esc(k ? k.NoPolisi : '')}" placeholder="B 9142 TDA"></div>
      </div>
      <div class="form-row-3">
        <div class="form-group"><label>Jenis</label><select id="knd-jenis" class="input">${['Truk Engkel','Pick Up','Dump Truck','Motor Kurir'].map(j => `<option value="${j}" ${k && k.Jenis === j ? 'selected' : ''}>${j}</option>`).join('')}</select></div>
        <div class="form-group"><label>Pengemudi</label><input id="knd-supir" class="input" value="${esc(k ? k.Pengemudi : '')}"></div>
        <div class="form-group"><label>Warna / Kapasitas</label><input id="knd-kap" class="input" value="${esc(k ? k.Kapasitas : '4.5 Ton')}" placeholder="PUTIH / 4.5 Ton"></div>
      </div>
      <div class="form-group"><label>Odometer Saat Ini (KM)</label><input id="knd-odo" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="${k && toNum(k.Odometer) ? fmtRibuan(k.Odometer) : '0'}"></div>
    `, `
      ${k ? `<button type="button" class="btn btn-danger" style="margin-right:auto;" onclick="App.closeModal();App.hapusKendaraan('${esc(k.ID)}')">🗑 Hapus</button>` : ''}
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitKendaraan('${k ? esc(k.ID) : ''}')">Simpan</button>
    `);
  }

  async function submitKendaraan(existingId) {
    const Nama = capitalizeWords($('knd-nama').value.trim());
    const NoPolisi = ($('knd-nopol').value.trim() || '-').toUpperCase();
    if (!Nama) { toast('Nama kendaraan wajib diisi.', 'warning'); return; }
    const row = { ID: existingId || ('KND-' + Date.now()), Nama, NoPolisi, Jenis: $('knd-jenis').value, Pengemudi: $('knd-supir').value.trim(), Kapasitas: $('knd-kap').value.trim(), Odometer: toNum($('knd-odo').value) };
    closeModal();
    await Store.enqueueOrSend('kendaraan.simpan', row, (snap) => {
      const i = (snap.kendaraan || []).findIndex(x => x.ID === row.ID);
      if (i > -1) snap.kendaraan[i] = row; else snap.kendaraan.push(row);
    });
    UI.selectedKendaraanId = row.ID;
    toast('Data kendaraan disimpan.', 'success');
    renderCurrentView();
  }

  async function hapusKendaraan(id) {
    const k = (Store.data.kendaraan || []).find(x => x.ID === id);
    if (!k) return;
    if (!confirm(`Hapus kendaraan "${k.Nama} (${k.NoPolisi})" beserta jadwal pengingat & riwayat servisnya?`)) return;

    await Store.enqueueOrSend('kendaraan.hapus', { ID: id }, (snap) => {
      snap.kendaraan = (snap.kendaraan || []).filter(x => x.ID !== id);
      snap.catatanServis = (snap.catatanServis || []).filter(x => x.KendaraanID !== id);
      snap.jadwalPengingat = (snap.jadwalPengingat || []).filter(x => x.KendaraanID !== id);
    });
    if (UI.selectedKendaraanId === id) {
      UI.selectedKendaraanId = (Store.data.kendaraan[0] && Store.data.kendaraan[0].ID) || '';
    }
    toast('Kendaraan "' + k.Nama + '" berhasil dihapus.', 'info');
    renderCurrentView();
  }

  function openRiwayatServisPopup(kndId) {
    const k = (Store.data.kendaraan || []).find(x => x.ID === kndId);
    if (!k) return;
    const list = (Store.data.catatanServis || []).filter(s => s.KendaraanID === kndId).slice().reverse();
    openModal('Riwayat Servis & Oli — ' + k.Nama, `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span class="text-muted">Odometer: <b>${num(k.Odometer)} km</b></span>
        ${isAdmin() ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openServisModal('${esc(k.ID)}')">+ Catat Servis Baru</button>` : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${list.map(sv => `
          <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:10px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;justify-content:space-between;gap:8px;"><b>${esc(sv.Jenis)}</b><b class="tnum">${rp(sv.Biaya)}</b></div>
              <div class="text-muted">${fmtDate(sv.Tanggal)} • KM ${num(sv.Odometer)} • ${esc(sv.Bengkel || '-')}</div>
              ${sv.BerikutTanggal || sv.BerikutKm ? `<div class="text-primary-blue" style="font-size:12px;margin-top:2px;">Berikutnya: ${sv.BerikutTanggal ? fmtDate(sv.BerikutTanggal) : ''} ${sv.BerikutKm ? ' / ' + num(sv.BerikutKm) + ' km' : ''}</div>` : ''}
            </div>
            ${isAdmin() ? `<button type="button" class="act-icon-btn danger" title="Hapus Riwayat Servis" onclick="App.hapusServis('${esc(sv.ID)}', '${esc(k.ID)}', true)">${ICONS.trash}</button>` : ''}
          </div>
        `).join('') || '<p class="text-center text-muted">Belum ada catatan servis untuk kendaraan ini.</p>'}
      </div>
    `, `<button type="button" class="btn" onclick="App.closeModal()">Tutup</button>`);
  }

  async function hapusServis(id, kndId, reopenPopup) {
    const sv = (Store.data.catatanServis || []).find(x => x.ID === id);
    if (!sv || !confirm(`Hapus catatan servis "${sv.Jenis}" (${fmtDate(sv.Tanggal)})?`)) return;
    await Store.enqueueOrSend('servis.hapus', { ID: id }, (snap) => {
      snap.catatanServis = (snap.catatanServis || []).filter(x => x.ID !== id);
    });
    toast('Riwayat servis & oli dihapus.', 'info');
    renderCurrentView();
    if (reopenPopup && kndId) openRiwayatServisPopup(kndId);
  }

  function openServisModal(kndId) {
    const list = Store.data.kendaraan || [];
    openModal('Catat Riwayat Servis & Ganti Oli', `
      <div class="form-group"><label>Pilih Armada</label><select id="srv-knd" class="input">${list.map(k => `<option value="${esc(k.ID)}" ${k.ID === kndId ? 'selected' : ''}>${esc(k.Nama)} (${esc(k.NoPolisi)})</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis Servis</label><input id="srv-jenis" class="input" value="Servis Rutin & Ganti Oli"></div>
        <div class="form-group"><label>Odometer Saat Servis (KM)</label><input id="srv-odo" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="143.000"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Biaya Servis (Rp)</label><input id="srv-biaya" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="650.000"></div>
        <div class="form-group"><label>Nama Bengkel</label><input id="srv-bengkel" class="input" placeholder="Bengkel Resmi"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Jadwal Servis Berikutnya</label><input id="srv-next-tgl" type="date" class="input"></div>
        <div class="form-group"><label>Target Odometer Berikutnya (KM)</label><input id="srv-next-km" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" placeholder="148.000"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitServis()">Simpan Servis</button>
    `);
  }

  async function submitServis() {
    const KendaraanID = $('srv-knd').value;
    if (!KendaraanID) return;
    const row = {
      ID: 'SRV-' + Date.now(), KendaraanID, Tanggal: todayStr(), Jenis: $('srv-jenis').value.trim(),
      Odometer: toNum($('srv-odo').value), Biaya: toNum($('srv-biaya').value), Bengkel: $('srv-bengkel').value.trim(),
      BerikutTanggal: $('srv-next-tgl').value, BerikutKm: toNum($('srv-next-km').value), Pencatat: Store.session.user.Nama
    };
    closeModal();
    await Store.enqueueOrSend('servis.simpan', row, (snap) => {
      snap.catatanServis.push(row);
      const k = (snap.kendaraan || []).find(x => x.ID === KendaraanID);
      if (k && row.Odometer > toNum(k.Odometer)) k.Odometer = row.Odometer;
    });
    toast('Riwayat servis berhasil dicatat!', 'success');
    renderCurrentView();
  }

  function openPengingatModal(kndId) {
    const list = Store.data.kendaraan || [];
    openModal('Buat Pengingat Pajak STNK / KIR / Servis', `
      <div class="form-group"><label>Armada Kendaraan</label><select id="png-knd" class="input">${list.map(k => `<option value="${esc(k.ID)}" ${k.ID === kndId ? 'selected' : ''}>${esc(k.Nama)} (${esc(k.NoPolisi)})</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis</label><select id="png-jenis" class="input"><option>Pajak STNK</option><option>Uji KIR</option><option>Servis &amp; Oli</option></select></div>
        <div class="form-group"><label>Tanggal Jatuh Tempo *</label><input id="png-tempo" type="date" class="input" value="${todayStr()}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Judul Pengingat *</label><input id="png-judul" class="input" value="Pajak Tahunan STNK"></div>
        <div class="form-group"><label>Estimasi Biaya (Rp)</label><input id="png-est" type="text" inputmode="numeric" data-rupiah="1" class="input tnum" value="1.500.000"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPengingat()">Simpan Jadwal</button>
    `);
  }

  async function submitPengingat() {
    const Judul = $('png-judul').value.trim();
    if (!Judul) return;
    const row = { ID: 'PNG-' + Date.now(), KendaraanID: $('png-knd').value, Jenis: $('png-jenis').value, Judul, JatuhTempo: $('png-tempo').value, TanggalPengingat: $('png-tempo').value, Estimasi: toNum($('png-est').value), Status: 'Aktif' };
    closeModal();
    await Store.enqueueOrSend('pengingat.simpan', row, (snap) => { snap.jadwalPengingat.push(row); });
    toast('Jadwal pengingat disimpan.', 'success');
    renderCurrentView();
  }

  async function selesaikanPengingat(id) {
    const nextDate = prompt('Tandai selesai! Masukkan tanggal jadwal berikutnya (YYYY-MM-DD) atau kosongkan jika tidak dijadwalkan ulang:', '');
    if (nextDate === null) return;
    await Store.enqueueOrSend('pengingat.selesai', { ID: id, BerikutJatuhTempo: nextDate.trim() }, (snap) => {
      const j = (snap.jadwalPengingat || []).find(x => x.ID === id);
      if (j) {
        j.Status = 'Selesai';
        if (nextDate.trim()) {
          snap.jadwalPengingat.push(Object.assign({}, j, { ID: 'PNG-' + Date.now(), JatuhTempo: nextDate.trim(), Status: 'Aktif' }));
        }
      }
    });
    toast('Jadwal pengingat ditandai selesai!', 'success');
    renderCurrentView();
  }

  // Absensi Kalender, Kehadiran Massal, Gaji Terdaftar, Persetujuan & Void
  function shiftAbsenMonth(delta) {
    if (!UI.absenYm) UI.absenYm = todayStr().slice(0, 7);
    const [y, m] = UI.absenYm.split('-').map(Number);
    const dt = new Date(y, (m - 1) + delta, 1);
    UI.absenYm = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    renderCurrentView();
  }

  function openKoreksiTanggalModal(karyawan, tanggal) {
    if (!isAdmin()) return;
    const rec = (Store.data.absensi || []).find(a => String(a.Tanggal || '').slice(0, 10) === tanggal && String(a.Karyawan || '').toLowerCase() === String(karyawan).toLowerCase());
    const curSt = normalizeAbsenStatus(rec);
    openModal('Koreksi Kehadiran — ' + karyawan, `
      <p style="margin-top:0;">Tanggal: <b>${fmtDate(tanggal)}</b> ${rec ? `• Saat ini: <span class="badge ${curSt === 'alpa' ? 'badge-danger' : (curSt === 'izin' ? 'badge-warning' : 'badge-success')}">${esc(rec.Keterangan || 'Hadir')}</span>` : '• <span class="text-muted">Belum tercatat</span>'}</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">
        <button type="button" class="btn ${curSt === 'hadir' ? 'btn-success' : ''}" onclick="App.simpanKoreksiTanggal('${esc(karyawan)}', '${esc(tanggal)}', 'Hadir', false)">✓ Hadir</button>
        <button type="button" class="btn" style="${curSt === 'izin' ? 'background:var(--warning-bg);color:var(--warning);border-color:var(--warning-border);' : ''}" onclick="App.simpanKoreksiTanggal('${esc(karyawan)}', '${esc(tanggal)}', 'Izin', false)">◑ Izin</button>
        <button type="button" class="btn ${curSt === 'alpa' ? 'btn-danger' : ''}" onclick="App.simpanKoreksiTanggal('${esc(karyawan)}', '${esc(tanggal)}', 'Alpa', false)">✕ Alpa</button>
      </div>
      ${rec ? `<button type="button" class="btn btn-danger btn-sm btn-block" onclick="App.simpanKoreksiTanggal('${esc(karyawan)}', '${esc(tanggal)}', '', true)">🗑 Kosongkan Catatan Tanggal Ini</button>` : ''}
    `, `<button type="button" class="btn" onclick="App.closeModal()">Tutup</button>`);
  }

  async function simpanKoreksiTanggal(karyawan, tanggal, status, hapus) {
    closeModal();
    await Store.enqueueOrSend('absensi.ubah', { Karyawan: karyawan, Tanggal: tanggal, Status: status, hapus: !!hapus }, (snap) => {
      snap.absensi = snap.absensi || [];
      const idx = snap.absensi.findIndex(a => String(a.Tanggal || '').slice(0, 10) === tanggal && String(a.Karyawan || '').toLowerCase() === String(karyawan).toLowerCase());
      if (hapus) {
        if (idx > -1) snap.absensi.splice(idx, 1);
      } else {
        const jam = status === 'Hadir' ? ((idx > -1 && snap.absensi[idx].JamMasuk) || '07:00') : '';
        const row = {
          ID: idx > -1 ? snap.absensi[idx].ID : ('ABS-' + Date.now()),
          Tanggal: tanggal,
          Karyawan: karyawan,
          JamMasuk: jam,
          JamPulang: idx > -1 ? (snap.absensi[idx].JamPulang || '') : '',
          Keterangan: status
        };
        if (idx > -1) snap.absensi[idx] = row;
        else snap.absensi.push(row);
      }
    });
    toast(hapus ? 'Catatan tanggal dikosongkan.' : `${karyawan} (${fmtDate(tanggal)}) -> ${status}`, 'success');
    renderCurrentView();
  }

  function openAbsenMassalModal() {
    const d = Store.data;
    const tgl = todayStr();
    const kars = (d.karyawan || []).filter(k => k.Aktif !== 'Tidak');
    openModal('Catat Kehadiran Massal', `
      <div class="form-group">
        <label>Tanggal Kehadiran</label>
        <input id="mass-abs-tgl" type="date" class="input" value="${tgl}">
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;">
        ${kars.map(k => {
          const rec = (d.absensi || []).find(a => String(a.Tanggal || '').slice(0, 10) === tgl && String(a.Karyawan || '').toLowerCase() === String(k.Nama || '').toLowerCase());
          const st = normalizeAbsenStatus(rec) || 'hadir';
          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid var(--border-subtle);border-radius:10px;">
              <div><b>${esc(k.Nama)}</b><div class="text-muted" style="font-size:11.5px;">${esc(k.Role)}</div></div>
              <select class="input mass-abs-sel" style="width:140px;min-height:36px;" data-kar="${esc(k.Nama)}">
                <option value="Hadir" ${st === 'hadir' ? 'selected' : ''}>Hadir</option>
                <option value="Izin" ${st === 'izin' ? 'selected' : ''}>Izin</option>
                <option value="Alpa" ${st === 'alpa' ? 'selected' : ''}>Alpa</option>
              </select>
            </div>
          `;
        }).join('')}
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitAbsenMassal()">Simpan Semua</button>
    `);
  }

  async function submitAbsenMassal() {
    const tgl = $('mass-abs-tgl').value || todayStr();
    const items = [];
    document.querySelectorAll('.mass-abs-sel').forEach(sel => {
      const kar = sel.getAttribute('data-kar');
      if (kar && sel.value) items.push({ Karyawan: kar, Tanggal: tgl, Status: sel.value });
    });
    if (!items.length) return;
    closeModal();
    await Store.enqueueOrSend('absensi.ubah', { items }, (snap) => {
      snap.absensi = snap.absensi || [];
      items.forEach((it, i) => {
        const idx = snap.absensi.findIndex(a => String(a.Tanggal || '').slice(0, 10) === it.Tanggal && String(a.Karyawan || '').toLowerCase() === it.Karyawan.toLowerCase());
        const row = {
          ID: idx > -1 ? snap.absensi[idx].ID : ('ABS-' + Date.now() + '-' + i),
          Tanggal: it.Tanggal,
          Karyawan: it.Karyawan,
          JamMasuk: it.Status === 'Hadir' ? ((idx > -1 && snap.absensi[idx].JamMasuk) || '07:00') : '',
          JamPulang: idx > -1 ? (snap.absensi[idx].JamPulang || '') : '',
          Keterangan: it.Status
        };
        if (idx > -1) snap.absensi[idx] = row;
        else snap.absensi.push(row);
      });
    });
    UI.absenYm = tgl.slice(0, 7);
    toast(`Kehadiran massal (${items.length} karyawan) tersimpan!`, 'success');
    renderCurrentView();
  }

  async function catatAbsensi(tipe) {
    const res = await Store.enqueueOrSend('absensi.catat', { tipe }, (snap) => {
      const today = todayStr();
      const jam = new Date().toTimeString().slice(0, 5);
      const u = Store.session.user.Nama;
      const rec = (snap.absensi || []).find(a => String(a.Tanggal || '').slice(0, 10) === today && a.Karyawan === u);
      if (tipe === 'masuk' && !rec) {
        snap.absensi.push({ ID: 'ABS-' + Date.now(), Tanggal: today, Karyawan: u, JamMasuk: jam, JamPulang: '', Keterangan: 'Hadir' });
      } else if (tipe === 'pulang' && rec) {
        rec.JamPulang = jam;
      }
    });
    toast(res.pesan || ('Absen ' + tipe + ' berhasil dicatat!'), 'success');
    renderCurrentView();
  }

  function openGajiModal(preselectedNama) {
    const d = Store.data;
    const kars = (d.karyawan || []).slice();
    if (preselectedNama && !kars.some(k => String(k.Nama || '').toLowerCase() === String(preselectedNama).toLowerCase())) {
      kars.unshift({ Nama: preselectedNama, Role: 'Karyawan' });
    }
    const targetNama = preselectedNama || (kars[0] && kars[0].Nama) || '';
    const existing = (d.gaji || []).find(g => String(g.Karyawan || '').toLowerCase() === String(targetNama).toLowerCase());

    openModal('Atur Skema & Nominal Gaji', `
      <div class="form-group">
        <label>Karyawan</label>
        <select id="gji-kar" class="input" onchange="App.onGajiKaryawanChange(this.value)">
          ${kars.map(k => `<option value="${esc(k.Nama)}" ${String(k.Nama).toLowerCase() === String(targetNama).toLowerCase() ? 'selected' : ''}>${esc(k.Nama)}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Skema Gaji</label>
          <select id="gji-jenis" class="input">
            <option value="Bulanan" ${!existing || existing.Jenis === 'Bulanan' ? 'selected' : ''}>Bulanan</option>
            <option value="Harian" ${existing && existing.Jenis === 'Harian' ? 'selected' : ''}>Harian (× Hari Hadir)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Nominal Gaji (Rp) *</label>
          <input id="gji-nom" type="text" inputmode="numeric" data-rupiah="1" class="input tnum fw-700" placeholder="0" value="${existing && toNum(existing.Nominal) > 0 ? fmtRibuan(existing.Nominal) : ''}">
        </div>
      </div>
    `, `
      ${existing ? `<button type="button" class="btn btn-danger" style="margin-right:auto;" onclick="App.submitGaji(true)">Reset (Belum diatur)</button>` : ''}
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitGaji(false)">Simpan Gaji</button>
    `);
  }

  function onGajiKaryawanChange(nama) {
    const existing = (Store.data.gaji || []).find(g => String(g.Karyawan || '').toLowerCase() === String(nama).toLowerCase());
    if ($('gji-jenis')) $('gji-jenis').value = existing ? existing.Jenis : 'Bulanan';
    if ($('gji-nom')) $('gji-nom').value = existing && toNum(existing.Nominal) > 0 ? fmtRibuan(existing.Nominal) : '';
  }

  async function submitGaji(isReset) {
    const kar = $('gji-kar').value;
    if (!kar) return;
    const nom = isReset ? 0 : toNum($('gji-nom').value);
    if (!isReset && nom <= 0) {
      toast('Masukkan nominal gaji lebih dari 0.', 'warning');
      return;
    }
    const existing = (Store.data.gaji || []).find(g => String(g.Karyawan || '').toLowerCase() === String(kar).toLowerCase());
    const payload = isReset
      ? { ID: existing ? existing.ID : '', Karyawan: kar, reset: true, Nominal: 0 }
      : { ID: (existing && existing.ID) || ('GJI-' + Date.now()), Karyawan: kar, Jenis: $('gji-jenis').value, Nominal: nom, BerlakuMulai: todayStr(), DiubahOleh: Store.session.user.Nama };

    closeModal();
    await Store.enqueueOrSend('gaji.simpan', payload, (snap) => {
      snap.gaji = snap.gaji || [];
      const idx = snap.gaji.findIndex(g => String(g.Karyawan || '').toLowerCase() === String(kar).toLowerCase());
      if (isReset) {
        if (idx > -1) snap.gaji.splice(idx, 1);
      } else {
        if (idx > -1) snap.gaji[idx] = payload;
        else snap.gaji.push(payload);
      }
    });
    toast(isReset ? `Pengaturan gaji ${kar} direset.` : `Gaji ${kar} disimpan (${rp(nom)}).`, 'success');
    renderCurrentView();
  }

  async function hapusGaji(id) {
    if (!confirm('Hapus pengaturan gaji ini?')) return;
    await Store.enqueueOrSend('gaji.hapus', { ID: id }, (snap) => {
      snap.gaji = (snap.gaji || []).filter(x => x.ID !== id);
    });
    toast('Data gaji dihapus.', 'info');
    renderCurrentView();
  }

  async function voidTransaksi(noTx) {
    const alasan = prompt((isAdmin() ? 'Batalkan (VOID) transaksi #' : 'Ajukan pembatalan transaksi #') + noTx + '.\nMasukkan alasan:', 'Salah input item / permintaan pembeli');
    if (!alasan) return;
    await Store.enqueueOrSend('transaksi.batal', { No: noTx, Alasan: alasan }, (snap) => {
      const tx = (snap.transaksi || []).find(t => t.No === noTx);
      if (!tx) return;
      if (isAdmin()) {
        tx.Status = 'Batal';
      } else {
        tx.Status = 'Menunggu Persetujuan';
        snap.persetujuan.push({ ID: 'ACC-' + Date.now(), Jenis: 'BATAL_TRANSAKSI', Target: noTx, DataSesudah: alasan, Pengaju: Store.session.user.Nama, Tanggal: new Date().toISOString().slice(0, 19), Status: 'Menunggu', Alasan: alasan });
      }
    });
    toast(isAdmin() ? 'Transaksi dibatalkan & stok dikembalikan.' : 'Permintaan pembatalan dikirim ke Admin.', 'info');
    renderCurrentView();
  }

  async function prosesPersetujuan(id, setuju) {
    await Store.enqueueOrSend('persetujuan.proses', { ID: id, setuju }, (snap) => {
      const p = (snap.persetujuan || []).find(x => x.ID === id);
      if (p) {
        p.Status = setuju ? 'Disetujui' : 'Ditolak';
        if (p.Jenis === 'BATAL_TRANSAKSI') {
          const tx = (snap.transaksi || []).find(t => t.No === p.Target);
          if (tx) tx.Status = setuju ? 'Batal' : 'Selesai';
        }
      }
    });
    toast(setuju ? 'Pengajuan disetujui!' : 'Pengajuan ditolak.', setuju ? 'success' : 'warning');
    renderChrome();
    renderCurrentView();
  }

  // ========================================================================
  // PENGATURAN, HAPUS AKUN KARYAWAN & BUKA SPREADSHEET
  // ========================================================================
  function setPrinterPref(key, val) {
    const next = Printer.saveDevicePrefs({ [key]: key === 'huruf' ? Number(val) : String(val) });
    if ($('lbl-huruf-pct')) $('lbl-huruf-pct').textContent = next.huruf + '%';
    if (key === 'kertas') renderCurrentView();
    else updateLiveStrukPreview();
  }

  function updateLiveStrukPreview() {
    const box = $('live-struk-preview');
    if (!box || !Store.data) return;
    const s = Object.assign({}, Store.data.pengaturan || {});
    if ($('inp-nota-kaki')) s.nota_kaki = $('inp-nota-kaki').value;
    const prefs = Printer.getDevicePrefs(s);
    const sampleTx = {
      No: 'INV/2026/12/0142', Tanggal: todayStr() + 'T10:24:00',
      Kasir: 'Admin Toko', Pelanggan: 'Umum',
      Subtotal: 4150000, Diskon: 50000, PPNPersen: 11, PPN: 451000, Ongkir: 100000,
      Total: 4651000, Bayar: 4651000, Kembalian: 0, Metode: 'TUNAI / QRIS', Status: 'Selesai',
      qrToken: 'INV-2026-0142.SAMPLEHMAC'
    };
    const sampleDetails = [
      { Nama: 'Semen Gresik PCC 50kg', Qty: 10, Satuan: 'Sak', HargaSatuan: 65000, Diskon: 0, Subtotal: 650000 },
      { Nama: 'Besi Beton 10mm SNI', Qty: 25, Satuan: 'Batang', HargaSatuan: 72000, Diskon: 0, Subtotal: 1800000 },
      { Nama: 'Cat Tembok Dulux 25kg', Qty: 2, Satuan: 'Pail', HargaSatuan: 850000, Diskon: 0, Subtotal: 1700000 }
    ];
    box.innerHTML = Printer.renderPreviewHtml(Printer.mapTransaksiToStruk(sampleTx, sampleDetails, s), prefs);
  }

  function cetakTesStruk() {
    const s = Store.data.pengaturan || {};
    const prefs = Printer.getDevicePrefs(s);
    const sampleTx = {
      No: 'TEST-PRINT-01', Tanggal: new Date().toISOString().slice(0, 19),
      Kasir: Store.session.user.Nama, Pelanggan: 'Uji Printer Thermal',
      Subtotal: 65000, Diskon: 0, PPNPersen: 0, PPN: 0, Ongkir: 0,
      Total: 65000, Bayar: 100000, Kembalian: 35000, Metode: 'Tunai', Status: 'Selesai',
      qrToken: 'TEST-PRINT-01.TESQR'
    };
    const sampleDetails = [{ Nama: 'Semen Gresik PCC 50kg (Tes Cetak)', Qty: 1, Satuan: 'Sak', HargaSatuan: 65000, Diskon: 0, Subtotal: 65000 }];
    Printer.printBrowser(Printer.mapTransaksiToStruk(sampleTx, sampleDetails, s), prefs);
  }

  async function saveSettingsForm(ev) {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const obj = {};
    fd.forEach((v, k) => { obj[k] = String(v); });
    await Store.enqueueOrSend('pengaturan.simpan', { settings: obj }, (snap) => {
      Object.assign(snap.pengaturan, obj);
    });
    toast('Pengaturan berhasil disimpan!', 'success');
    renderChrome();
    renderCurrentView();
  }

  async function saveAksesForm(ev) {
    ev.preventDefault();
    const form = ev.target;
    const obj = {
      perm_piutang_tambah: form.perm_piutang_tambah.checked ? '1' : '0',
      perm_titipan_tambah: form.perm_titipan_tambah.checked ? '1' : '0',
      perm_opname_input: form.perm_opname_input.checked ? '1' : '0',
      perm_riwayat_lihat: form.perm_riwayat_lihat.checked ? '1' : '0',
      perm_kendaraan_lihat: form.perm_kendaraan_lihat.checked ? '1' : '0',
      shift_pagi: form.shift_pagi.value || '07:00',
      shift_selesai: form.shift_selesai.value || '21:00'
    };
    await Store.enqueueOrSend('pengaturan.simpan', { settings: obj }, (snap) => {
      Object.assign(snap.pengaturan, obj);
    });
    toast('Hak akses & jam operasional toko diperbarui!', 'success');
    renderChrome();
  }

  async function kelolaOpsi() {
    const raw = $('inp-opsi-baru').value.trim();
    if (!raw) return;
    const val = capitalizeWords(raw);
    $('inp-opsi-baru').value = '';
    await Store.enqueueOrSend('pengaturan.opsi', { jenis: UI.dropdownKey, mode: 'add', nilai: val }, (snap) => {
      const list = parseJsonList(snap.pengaturan[UI.dropdownKey], []);
      if (list.indexOf(val) === -1) list.push(val);
      snap.pengaturan[UI.dropdownKey] = JSON.stringify(list);
    });
    renderCurrentView();
  }

  async function renameOpsi(oldName) {
    const nilaiBaru = prompt('Ganti nama "' + oldName + '" menjadi:', oldName);
    if (!nilaiBaru || nilaiBaru.trim() === oldName) return;
    const clean = capitalizeWords(nilaiBaru.trim());
    await Store.enqueueOrSend('pengaturan.opsi', { jenis: UI.dropdownKey, mode: 'rename', nilai: oldName, nilaiBaru: clean }, (snap) => {
      const list = parseJsonList(snap.pengaturan[UI.dropdownKey], []).map(x => x === oldName ? clean : x);
      snap.pengaturan[UI.dropdownKey] = JSON.stringify(list);
    });
    toast('Pilihan & data terkait berhasil diganti ke "' + clean + '".', 'success');
    renderCurrentView();
  }

  async function hapusOpsi(val) {
    if (!confirm('Hapus pilihan "' + val + '" dari dropdown?')) return;
    await Store.enqueueOrSend('pengaturan.opsi', { jenis: UI.dropdownKey, mode: 'delete', nilai: val }, (snap) => {
      const list = parseJsonList(snap.pengaturan[UI.dropdownKey], []).filter(x => x !== val);
      snap.pengaturan[UI.dropdownKey] = JSON.stringify(list);
    });
    renderCurrentView();
  }

  async function simpanTokenFonnte() {
    const t = $('inp-fonnte-token').value.trim();
    if (!t) { toast('Masukkan token Fonnte terlebih dahulu.', 'warning'); return; }
    const res = await Store.callServer('wa.token', { token: t });
    if (res && (res.ok || res.success)) {
      $('inp-fonnte-token').value = '';
      Store.data.pengaturan.fonnte_ada = '1';
      Store.data.pengaturan.fonnte_mask = (res.data && res.data.fonnte_mask) || (t.slice(0, 4) + '••••••');
      Store.saveSnapshot();
      toast('Token Fonnte diamankan di Script Properties!', 'success');
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Gagal menyimpan token.', 'danger');
    }
  }

  async function hapusTokenFonnte() {
    if (!confirm('Hapus token Fonnte dari Script Properties?')) return;
    await Store.callServer('wa.token', { hapus: true });
    Store.data.pengaturan.fonnte_ada = '0';
    Store.data.pengaturan.fonnte_mask = '';
    Store.saveSnapshot();
    toast('Token Fonnte dihapus.', 'info');
    renderCurrentView();
  }

  async function tesKirimFonnte() {
    const tujuan = prompt('Masukkan nomor WhatsApp tujuan tes:', Store.data.pengaturan.pengingat_wa || Store.data.pengaturan.toko_wa || '');
    if (!tujuan) return;
    const res = await Store.callServer('wa.tes', { tujuan });
    toast((res && res.pesan) || 'Selesai', res && (res.ok || res.success) ? 'success' : 'danger');
  }

  function openKaryawanModal(id) {
    const k = id ? (Store.data.karyawan || []).find(x => x.ID === id) : null;
    const isSelf = k && String(k.Email || '').toLowerCase() === String(Store.session.user.Email || '').toLowerCase();
    openModal(k ? 'Ubah Akun Karyawan' : 'Tambah Akun Karyawan', `
      <div class="form-group"><label>Nama Lengkap *</label><input id="kar-nama" class="input" value="${esc(k ? k.Nama : '')}"></div>
      <div class="form-group"><label>Email Login *</label><input id="kar-email" type="email" class="input" value="${esc(k ? k.Email : '')}"></div>
      <div class="form-row">
        <div class="form-group"><label>Peran</label><select id="kar-role" class="input"><option value="Kasir" ${k && k.Role === 'Kasir' ? 'selected' : ''}>Kasir</option><option value="Admin" ${k && k.Role === 'Admin' ? 'selected' : ''}>Admin</option></select></div>
        <div class="form-group"><label>Status</label><select id="kar-aktif" class="input"><option value="Ya" ${!k || k.Aktif !== 'Tidak' ? 'selected' : ''}>Aktif</option><option value="Tidak" ${k && k.Aktif === 'Tidak' ? 'selected' : ''}>Nonaktif</option></select></div>
      </div>
      <div class="form-group"><label>PIN 6-Digit ${k ? '(Kosongkan jika tidak diganti)' : '(Default 123456)'}</label><input id="kar-pin" type="password" maxlength="6" pattern="\\d{6}" class="input tnum" placeholder="123456"></div>
    `, `
      ${k && !isSelf ? `<button type="button" class="btn btn-danger" style="margin-right:auto;" onclick="App.closeModal();App.hapusKaryawan('${esc(k.ID)}')">🗑 Hapus Akun</button>` : ''}
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitKaryawan('${k ? esc(k.ID) : ''}')">Simpan Akun</button>
    `);
  }

  async function submitKaryawan(existingId) {
    const Nama = capitalizeWords($('kar-nama').value.trim());
    const Email = $('kar-email').value.trim().toLowerCase();
    const PIN = $('kar-pin').value.trim();
    if (!Nama || !Email) return;
    if (PIN && !/^\d{6}$/.test(PIN)) { toast('PIN harus 6 digit angka.', 'warning'); return; }
    const row = { ID: existingId || ('KRY-' + Date.now()), Nama, Email, Role: $('kar-role').value, Aktif: $('kar-aktif').value, PIN };
    closeModal();
    await Store.enqueueOrSend('karyawan.simpan', row, (snap) => {
      const safe = { ID: row.ID, Nama, Email, Role: row.Role, Aktif: row.Aktif, _demoPin: PIN || '123456' };
      const idx = (snap.karyawan || []).findIndex(x => x.ID === row.ID);
      if (idx > -1) snap.karyawan[idx] = safe; else snap.karyawan.push(safe);
    });
    toast('Akun karyawan disimpan.', 'success');
    renderCurrentView();
  }

  async function hapusKaryawan(id) {
    const k = (Store.data.karyawan || []).find(x => x.ID === id);
    if (!k) return;
    if (String(k.Email || '').toLowerCase() === String(Store.session.user.Email || '').toLowerCase()) {
      toast('Tidak dapat menghapus akun yang sedang Anda gunakan saat ini.', 'warning');
      return;
    }
    if (!confirm(`Hapus akun karyawan "${k.Nama} (${k.Email})"? Sesi login akun tersebut juga akan langsung dicabut.`)) return;

    const res = await Store.enqueueOrSend('karyawan.hapus', { ID: id }, (snap) => {
      snap.karyawan = (snap.karyawan || []).filter(x => x.ID !== id);
    });
    if (res && (res.ok || res.success)) {
      toast('Akun karyawan "' + k.Nama + '" berhasil dihapus.', 'info');
    } else {
      toast((res && res.pesan) || 'Gagal menghapus akun.', 'danger');
    }
    renderCurrentView();
  }

  function bukaSpreadsheet() {
    const s = (Store.data && Store.data.pengaturan) || {};
    const url = s.spreadsheet_url || localStorage.getItem('tb_kasirku_custom_ss_url') || '';
    if (url) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    if (Store.isDemoMode) {
      toast('Mode Pratinjau Lokal aktif. Setelah dihubungkan ke backend Apps Script (dan re-deploy), tombol ini otomatis membuka Google Spreadsheet database Anda!', 'info');
      return;
    }
    // Jika backend versi sebelumnya belum mengirim spreadsheet_url, izinkan simpan URL sekali atau ingatkan update deployment
    const manual = prompt('Backend belum mengirimkan URL Spreadsheet (perbarui kode KasirStok.gs di Apps Script → Kelola deployment → Versi baru), atau tempel URL Google Spreadsheet Anda di sini untuk disimpan:', '');
    if (manual && manual.trim().startsWith('http')) {
      localStorage.setItem('tb_kasirku_custom_ss_url', manual.trim());
      window.open(manual.trim(), '_blank', 'noopener');
    }
  }

  async function jalankanMigrasi(dryRun) {
    const url = $('inp-migrasi-url').value.trim();
    UI.migrasiSourceUrl = url;
    if (!url) { toast('Masukkan URL atau ID Google Spreadsheet aplikasi lama.', 'warning'); return; }
    if (!dryRun && !confirm('Jalankan eksekusi migrasi sekarang? Spreadsheet lama hanya dibaca dan data aplikasi baru tidak akan ditimpa.')) return;

    toast(dryRun ? 'Memindai spreadsheet lama (Dry-Run)...' : 'Mengeksekusi migrasi batch...', 'info');
    if (Store.isDemoMode) {
      UI.migrasiResult = {
        dryRun,
        sourceTitle: 'Simulasi Spreadsheet Lama',
        ringkasan: { sumber: 142, baru: 38, dilengkapi: 4, dilewati: 100 },
        detail: []
      };
      renderCurrentView();
      return;
    }

    const res = await Store.callServer('migrasi.run', { sourceId: url, dryRun });
    if (res && (res.ok || res.success)) {
      UI.migrasiResult = res.data;
      toast(res.pesan, 'success');
      if (!dryRun) await Store.refreshBootstrap(true);
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Migrasi gagal.', 'danger');
    }
  }

  async function ubahModeBackup(mode) {
    await Store.enqueueOrSend('pengaturan.simpan', { settings: { backup_mode: mode } }, (snap) => {
      snap.pengaturan.backup_mode = mode;
    });
    toast('Mode pencadangan diubah ke "' + mode + '".', 'success');
  }

  async function cadangkanSekarang() {
    toast('Membuat cadangan database di Google Drive...', 'info');
    const res = await Store.callServer('backup.jalankan', {});
    toast((res && res.pesan) || 'Cadangan selesai.', res && (res.ok || res.success) ? 'success' : 'danger');
  }

  function openGantiPinModal() {
    openModal('Ganti PIN 6-Digit Saya', `
      <div class="form-group"><label>PIN Lama</label><input id="gp-lama" type="password" maxlength="6" class="input tnum"></div>
      <div class="form-group"><label>PIN Baru (6 Digit Angka)</label><input id="gp-baru" type="password" maxlength="6" class="input tnum"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitGantiPin()">Simpan PIN Baru</button>
    `);
  }

  async function submitGantiPin() {
    const pinLama = $('gp-lama').value.trim();
    const pinBaru = $('gp-baru').value.trim();
    if (!/^\d{6}$/.test(pinBaru)) { toast('PIN baru wajib 6 digit angka.', 'warning'); return; }
    const res = await Store.callServer('auth.gantiPin', { pinLama, pinBaru });
    if (res && (res.ok || res.success)) {
      closeModal();
      toast('PIN berhasil diperbarui!', 'success');
    } else {
      toast((res && res.pesan) || 'Gagal mengganti PIN.', 'danger');
    }
  }

  async function syncCrm() {
    const res = await Store.callServer('crm.sync', {});
    if (res && (res.ok || res.success)) {
      if (!Store.isDemoMode) await Store.refreshBootstrap(true);
      toast(res.pesan || 'CRM berhasil disinkronkan!', 'success');
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Gagal sinkron CRM.', 'danger');
    }
  }

  async function toggleCrmOptOut(kontakId) {
    const c = (Store.data.crmKontak || []).find(x => x.KontakID === kontakId);
    if (!c) return;
    const next = c.OptOut === 'YA' ? 'TIDAK' : 'YA';
    await Store.enqueueOrSend('crm.simpan', Object.assign({}, c, { OptOut: next }), (snap) => {
      const t = (snap.crmKontak || []).find(x => x.KontakID === kontakId);
      if (t) t.OptOut = next;
    });
    renderCurrentView();
  }

  function openBlastWaModal() {
    openModal('Broadcast WhatsApp Terkendali', `
      <div class="form-group"><label>Sasaran Segmen</label><select id="blw-seg" class="input"><option value="SEMUA">Semua Kontak Aktif (Non Opt-Out)</option><option value="Kontraktor">Kontraktor</option><option value="Proyek">Proyek</option><option value="Eceran">Eceran</option></select></div>
      <div class="form-group"><label>Isi Pesan (gunakan <code>{nama}</code>)</label><textarea id="blw-pesan" class="input">Halo Bapak/Ibu *{nama}*,\nStok Semen & Besi Beton SNI minggu ini siap kirim. Hubungi kami untuk pemesanan!</textarea></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBlastWa()">Masukkan Antrean</button>
    `);
  }

  async function submitBlastWa() {
    const segmen = $('blw-seg').value;
    const pesan = $('blw-pesan').value.trim();
    if (!pesan) return;
    closeModal();
    const res = await Store.callServer('blast.kirim', { segmen, pesan });
    toast((res && res.pesan) || 'Broadcast dimasukkan ke antrean.', 'success');
  }

  // ========================================================================
  // FILTER, CSV EKSPOR, SINKRONISASI PAKSA & VERIFIKASI QR PUBLIK
  // ========================================================================
  function setFilter(key, val) {
    UI[key] = val;
    const activeEl = document.activeElement;
    const activeId = activeEl && activeEl.id;
    const selStart = activeEl && activeEl.selectionStart;
    renderCurrentView();
    if (activeId && $(activeId)) {
      const el = $(activeId);
      el.focus();
      try { if (typeof selStart === 'number') el.setSelectionRange(selStart, selStart); } catch (e) {}
    }
  }

  function setSubTab(key, val) {
    UI[key] = val;
    renderCurrentView();
  }

  function setPosKat(kat) {
    UI.posKat = kat;
    renderCurrentView();
  }

  function onPosSearchInput(val) {
    UI.posQ = val;
    const grid = $('pos-product-grid');
    if (!grid) return;
    const q = val.toLowerCase().trim();
    const bill = getActiveBill();
    const products = (Store.data.barang || []).filter(b => {
      if (UI.posKat !== 'SEMUA' && b.Kategori !== UI.posKat) return false;
      if (q && !(String(b.Nama || '').toLowerCase().includes(q) || String(b.Kode || '').toLowerCase().includes(q) || String(b.Barcode || '').includes(q))) return false;
      return true;
    });
    grid.innerHTML = products.length === 0 ? `<div class="card text-muted">Barang tidak ditemukan.</div>` : products.map(b => renderPosProductCard(b, bill)).join('');
  }

  function onPosSearchKey(ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      const q = UI.posQ.trim();
      if (!q) return;
      const exact = (Store.data.barang || []).find(b =>
        String(b.Barcode || '') === q || String(b.Kode || '').toLowerCase() === q.toLowerCase()
      );
      if (exact) {
        addBarangToCart(exact.ID);
        UI.posQ = '';
        renderCurrentView();
        if ($('pos-search-input')) $('pos-search-input').focus();
        toast(exact.Nama + ' ditambahkan via Barcode!', 'success');
      }
    }
  }

  function toggleSelectBarang(id, checked) {
    UI.selectedBarangIds[id] = checked;
    renderCurrentView();
  }

  function toggleAllBarang(checked) {
    (Store.data.barang || []).forEach(b => { UI.selectedBarangIds[b.ID] = checked; });
    renderCurrentView();
  }

  function selectKendaraan(id) {
    UI.selectedKendaraanId = id;
    renderCurrentView();
  }

  function toggleMobileCart(open) {
    UI.mobileCartOpen = open;
    const dr = $('pos-cart-drawer');
    if (dr) dr.classList.toggle('mobile-open', open);
  }

  function exportBarangCsv() {
    const rows = (Store.data.barang || []).map(b => [b.Kode, b.Nama, b.Kategori, b.Satuan, b.HargaBeli, b.HargaJual, b.Stok, b.StokMin, b.Lokasi, b.Barcode]);
    exportCsv('Katalog-Barang-' + todayStr() + '.csv', ['Kode','Nama','Kategori','Satuan','HargaBeli','HargaJual','Stok','StokMin','Lokasi','Barcode'], rows);
  }

  function exportRiwayatCsv() {
    const rows = (Store.data.transaksi || []).map(t => [t.No, t.Tanggal, t.Pelanggan, t.Subtotal, t.Diskon, t.PPN, t.Ongkir, t.Total, t.Metode, t.Kasir, t.Status]);
    exportCsv('Riwayat-Transaksi-' + todayStr() + '.csv', ['No','Tanggal','Pelanggan','Subtotal','Diskon','PPN','Ongkir','Total','Metode','Kasir','Status'], rows);
  }

  async function forceSync() {
    toast('Menyinkronkan langsung dari Google Sheets...', 'info');
    await Store.drainQueue();
    const res = await Store.refreshBootstrap(true);
    if (res && (res.ok || res.success)) {
      toast('Data berhasil diperbarui langsung dari Spreadsheet!', 'success');
      renderChrome();
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Gagal menyinkronkan.', 'danger');
    }
  }

  async function loadAllHistory() {
    toast('Memuat seluruh arsip riwayat lama...', 'info');
    const res = await Store.callServer('sync.paksa', { allHistory: true });
    if (res && (res.ok || res.success) && res.data) {
      Store.data = res.data;
      Store.saveSnapshot();
      renderCurrentView();
      toast('Seluruh riwayat berhasil dimuat.', 'success');
    }
  }

  function logout() {
    Store.setSession(null);
    $('app-root').hidden = true;
    $('login-root').hidden = false;
  }

  async function checkPublicQrVerificationRoute() {
    const h = String(window.location.hash || '');
    const m = h.match(/^#(?:verifikasi|kwitansi)=(.+)$/i);
    if (!m) return false;

    const tokenQr = decodeURIComponent(m[1]);
    $('boot-overlay').hidden = true;
    $('login-root').hidden = true;
    $('app-root').hidden = true;
    const vRoot = $('verify-root');
    vRoot.hidden = false;
    vRoot.innerHTML = `<div class="login-shell"><div class="login-card text-center"><div class="spinner" style="margin:0 auto 12px;"></div><b>Memverifikasi Tanda Tangan Kriptografi QR (HMAC-SHA256)...</b></div></div>`;

    try {
      const res = await Store.callServer('doc.verify', { tokenQr });
      if (res && (res.ok || res.success) && res.data) {
        const d = res.data;
        vRoot.innerHTML = `
          <div class="login-shell">
            <div class="login-card">
              <div class="text-center" style="margin-bottom:18px;">
                <span class="badge ${d.verified ? 'badge-success' : 'badge-danger'}" style="font-size:14px;padding:6px 14px;">
                  ${d.verified ? '✓ DOKUMEN ASLI & TERVERIFIKASI HMAC' : '⚠ DOKUMEN DIBATALKAN (VOID)'}
                </span>
                <h2 style="margin-top:12px;">${esc(d.toko)}</h2>
                <p class="text-muted" style="margin:4px 0 0;">Sistem Verifikasi Bukti Keaslian QR</p>
              </div>
              <div style="display:grid;gap:10px;padding:14px;border-radius:10px;background:var(--bg-elevated);font-size:13.5px;">
                <div style="display:flex;justify-content:space-between;"><span>Nomor Dokumen</span><b style="font-family:var(--font-mono);">${esc(d.nomor)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Jenis</span><b>${esc(d.jenis)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Pelanggan</span><b>${esc(d.subjekTersamar)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Nominal</span><b class="tnum text-primary-blue">${rp(d.total)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Tanggal Terbit</span><b>${fmtDateTime(d.tanggalTerbit)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Petugas</span><b>${esc(d.diterbitkanOleh)}</b></div>
              </div>
              <div style="margin-top:18px;">
                <button type="button" class="btn btn-primary btn-block" onclick="window.location.hash='';window.location.reload();">Buka Aplikasi Kasir</button>
              </div>
            </div>
          </div>
        `;
      } else {
        vRoot.innerHTML = `
          <div class="login-shell">
            <div class="login-card text-center">
              <span class="badge badge-danger" style="font-size:14px;padding:6px 14px;">✕ VERIFIKASI GAGAL / QR TIDAK SAH</span>
              <p style="margin:14px 0;">${esc((res && res.pesan) || 'Tanda tangan QR tidak valid.')}</p>
              <button type="button" class="btn btn-block" onclick="window.location.hash='';window.location.reload();">Kembali</button>
            </div>
          </div>
        `;
      }
    } catch (e) {
      vRoot.innerHTML = `<div class="login-shell"><div class="login-card text-center"><p class="text-danger">Gagal menghubungi server verifikasi: ${esc(e.message)}</p></div></div>`;
    }
    return true;
  }

  // ========================================================================
  // INISIALISASI APLIKASI & DELEGASI FORMATTER RIBUAN OTOMATIS GLOBAL
  // ========================================================================
  async function boot() {
    const savedTheme = localStorage.getItem('tb_kasirku_theme_v2') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      UI.deferredInstallPrompt = e;
      if ($('btn-pwa-install')) $('btn-pwa-install').hidden = false;
    });

    const watchdogTimer = setTimeout(() => {
      if ($('boot-watchdog')) $('boot-watchdog').hidden = false;
    }, 20000);

    Store.init();
    Store.subscribe(() => {
      if (Store.session && Store.data) renderChrome();
    });

    if (await checkPublicQrVerificationRoute()) {
      clearTimeout(watchdogTimer);
      return;
    }

    window.addEventListener('hashchange', () => {
      checkPublicQrVerificationRoute();
    });

    wireGlobalListeners();

    if ($('demo-login-helper')) {
      $('demo-login-helper').hidden = !Store.isDemoMode;
    }

    if (Store.session && Store.session.token) {
      if (Store.data) {
        clearTimeout(watchdogTimer);
        $('boot-overlay').hidden = true;
        $('app-root').hidden = false;
        renderChrome();
        renderCurrentView();
        if (Store.isOnline) {
          Store.drainQueue();
          Store.refreshBootstrap(false).then(() => {
            renderChrome();
            renderCurrentView();
          }).catch(() => {});
        }
        return;
      }

      try {
        const res = await Store.refreshBootstrap(false);
        clearTimeout(watchdogTimer);
        $('boot-overlay').hidden = true;
        if (res && (res.ok || res.success) && Store.data) {
          $('app-root').hidden = false;
          renderChrome();
          renderCurrentView();
          return;
        }
      } catch (e) {}
    }

    clearTimeout(watchdogTimer);
    $('boot-overlay').hidden = true;
    $('login-root').hidden = false;
  }

  function wireGlobalListeners() {
    // Delegasi Global: Otomatis format titik ribuan saat mengetik di semua input [data-rupiah="1"]!
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t && t.tagName === 'INPUT' && t.getAttribute('data-rupiah') === '1') {
        formatRupiahInputLive(t);
      }
    }, true);

    $('btn-brand-collapse').addEventListener('click', () => {
      $('app-root').classList.toggle('collapsed');
    });

    $('btn-logout-side').addEventListener('click', logout);
    $('btn-sync-paksa').addEventListener('click', forceSync);

    $('btn-theme-toggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', cur);
      localStorage.setItem('tb_kasirku_theme_v2', cur);
    });

    $('btn-notif-bell').addEventListener('click', () => {
      const pendingAcc = (Store.data.persetujuan || []).filter(x => x.Status === 'Menunggu').length;
      if (isAdmin() && pendingAcc > 0) navigateTo('persetujuan');
      else navigateTo('kendaraan');
    });

    $('btn-pwa-install').addEventListener('click', async () => {
      if (!UI.deferredInstallPrompt) return;
      UI.deferredInstallPrompt.prompt();
      const { outcome } = await UI.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') $('btn-pwa-install').hidden = true;
      UI.deferredInstallPrompt = null;
    });

    $('btn-toggle-pin').addEventListener('click', () => {
      const inp = $('login-pin');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    document.querySelectorAll('[data-demo-login]').forEach(btn => {
      btn.addEventListener('click', () => {
        $('login-email').value = btn.getAttribute('data-demo-login');
        $('login-pin').value = '123456';
      });
    });

    $('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('login-error');
      const btn = $('btn-login-submit');
      errBox.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Memverifikasi...';

      try {
        const email = $('login-email').value.trim();
        const pin = $('login-pin').value.trim();
        const res = await Store.callServer('auth.login', { email, pin });
        if (!res || !(res.ok || res.success)) {
          errBox.textContent = (res && res.pesan) || 'Email atau PIN salah.';
          errBox.hidden = false;
          return;
        }
        Store.setSession(res.data);
        await Store.refreshBootstrap(false);
        $('login-root').hidden = true;
        $('app-root').hidden = false;
        $('login-pin').value = '';
        navigateTo('beranda');
        toast(res.pesan || 'Berhasil masuk!', 'success');
      } catch (err) {
        errBox.textContent = 'Gagal terhubung ke server: ' + (err.message || err);
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Masuk';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('modal-root').hidden) {
        closeModal();
      }
      if (e.key === 'F2') {
        e.preventDefault();
        const inp = $('pos-search-input') || $('search-barang-input');
        if (inp) { inp.focus(); inp.select(); }
        else if (Store.session) {
          navigateTo('kasir');
          setTimeout(() => { if ($('pos-search-input')) $('pos-search-input').focus(); }, 30);
        }
      }
    });
  }

  global.App = {
    navigateTo, closeModal, setFilter, setSubTab, setPosKat,
    onPosSearchInput, onPosSearchKey,
    selectProdUnit, addBarangToCart, stepBarangCard, openBillSwitcherModal,
    stepCartQty, setCartQty, setCartItemDiscount, removeCartItem,
    setBillDiscMode, updateBillMeta, setBillCustomer, addParallelBill, switchBill, clearActiveBill, toggleMobileCart,
    openCheckoutModal, onCheckoutMetodeChange, setQuickCash, updateCheckoutKembalian, submitCheckout,
    openReceiptModal, doReceiptAction, openFonnteNotaModal, kirimNotaFonnte, cetakSuratJalan,
    openBarangModal, onBarangNamaInput, onSkuManualInput, regenerateSkuManual,
    quickOpsiModal, hapusFotoBarangModal,
    addKonversiRow, editKonv, removeKonv, hitungHargaDariMarkup, syncMarkupFromHarga,
    handleFotoBarangFile, submitBarangForm, hapusBarang, toggleSelectBarang, toggleAllBarang,
    openBulkBarangModal, submitBulkBarang, exportBarangCsv, exportRiwayatCsv,
    openPelangganModal, submitPelanggan, hapusPelanggan,
    openStokMasukModal, submitStokMasuk, openStokKeluarModal, submitStokKeluar, openOpnameModal, submitOpname,
    openSupplierModal, submitSupplier, hapusSupplier, openBayarHutangModal, submitBayarHutang,
    openPengeluaranModal, submitPengeluaran, hapusPengeluaran,
    openPiutangManualModal, submitPiutangManual, openRiwayatPiutangModal, openBayarPiutangModal, submitBayarPiutang, cetakKwitansiPiutang,
    openTitipanModal, submitTitipan, openRiwayatTitipanModal, openAmbilTitipanModal, ambilTitipan, submitAmbilTitipan,
    openTerbitTagihanModal, submitTerbitTagihan, openBayarMultiTagihanModal, submitMultiTagihan,
    verifikasiGrupTagihan, batalTagihan, cetakKwitansiTagihan,
    selectKendaraan, openKendaraanModal, submitKendaraan, hapusKendaraan, openRiwayatServisPopup,
    openServisModal, submitServis, hapusServis, openPengingatModal, submitPengingat, selesaikanPengingat,
    shiftAbsenMonth, openKoreksiTanggalModal, simpanKoreksiTanggal, openAbsenMassalModal, submitAbsenMassal,
    catatAbsensi, openGajiModal, onGajiKaryawanChange, submitGaji, hapusGaji,
    voidTransaksi, prosesPersetujuan,
    setPrinterPref, updateLiveStrukPreview, cetakTesStruk,
    saveSettingsForm, saveAksesForm, kelolaOpsi, renameOpsi, hapusOpsi,
    simpanTokenFonnte, hapusTokenFonnte, tesKirimFonnte,
    openKaryawanModal, submitKaryawan, hapusKaryawan, bukaSpreadsheet, jalankanMigrasi,
    ubahModeBackup, cadangkanSekarang, openGantiPinModal, submitGantiPin,
    syncCrm, toggleCrmOptOut, openBlastWaModal, submitBlastWa,
    forceSync, loadAllHistory, logout
  };

  document.addEventListener('DOMContentLoaded', boot);
})(window);
