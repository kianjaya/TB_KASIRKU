/* ==========================================================================
   struk-printer.js — Mesin Cetak Struk Thermal 58/80mm Citra Hitam-Putih
                      Presisi, ESC/POS Web Bluetooth, RawBT, PNG & WhatsApp
   Mengimplementasikan: PRD 5.4, 5.5, gas-struk-resi-printer & gas-doc-engine
   ========================================================================== */
(function (global) {
  'use strict';

  const PREF_KEY = 'tb_kasirku_printer_pref_v2';

  function getDevicePrefs(serverSettings) {
    let local = {};
    try { local = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch (e) {}
    return {
      kertas: String(local.kertas || (serverSettings && serverSettings.nota_kertas) || '80'),
      huruf: Math.min(200, Math.max(50, Number(local.huruf || (serverSettings && serverSettings.nota_huruf) || 100)))
    };
  }

  function saveDevicePrefs(prefs) {
    const cur = getDevicePrefs();
    const next = Object.assign({}, cur, prefs);
    try { localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch (e) {}
    return next;
  }

  function fmtNum(n) {
    return Math.round(Number(n || 0)).toLocaleString('id-ID');
  }

  function fmtRp(n) {
    return 'Rp ' + fmtNum(n);
  }

  function buildVerifyUrl(qrToken) {
    if (!qrToken) return '';
    const base = window.location.href.split('#')[0].split('?')[0];
    return base + '#verifikasi=' + encodeURIComponent(qrToken);
  }

  // Petakan transaksi + detail menjadi kamus data standar Struk
  function mapTransaksiToStruk(tx, details, settings) {
    settings = settings || {};
    const tglRaw = String(tx.Tanggal || new Date().toISOString());
    const [tglPart, jamPart] = tglRaw.indexOf('T') > -1
      ? [tglRaw.split('T')[0], tglRaw.split('T')[1].slice(0, 5)]
      : [tglRaw.slice(0, 10), tglRaw.slice(11, 16) || '00:00'];

    const sisaPiutang = Math.max(0, Number(tx.Total || 0) - Number(tx.Bayar || 0));
    const statusLabel = tx.Status === 'Batal'
      ? 'VOID / BATAL'
      : (tx.Status === 'Piutang' || sisaPiutang > 0 ? 'PIUTANG / TEMPO' : 'LUNAS');

    return {
      TOKO_NAMA: settings.toko_nama || 'TB. Kian Jaya',
      TOKO_ALAMAT: settings.toko_alamat || 'Jl. Raya Industri No. 88, Bekasi',
      TOKO_WA: settings.toko_wa || '0812-8899-4455',
      NOTA: tx.No || 'TRX-PREVIEW',
      TANGGAL: tglPart.split('-').reverse().join('/'),
      JAM: jamPart,
      KASIR: tx.Kasir || 'Admin Toko',
      PELANGGAN: tx.Pelanggan || 'Umum',
      ITEM: (details || []).map(d => ({
        NAMA: d.Nama,
        QTY: d.Qty,
        SATUAN: d.Satuan || 'Pcs',
        HARGA: Number(d.HargaSatuan || 0),
        DISKON: Number(d.Diskon || 0),
        SUB: Number(d.Subtotal || (Number(d.Qty || 0) * Number(d.HargaSatuan || 0)))
      })),
      SUBTOTAL: Number(tx.Subtotal || 0),
      DISKON: Number(tx.Diskon || 0),
      PPN_PERSEN: Number(tx.PPNPersen || 0),
      PPN: Number(tx.PPN || 0),
      ONGKIR: Number(tx.Ongkir || 0),
      TOTAL: Number(tx.Total || 0),
      METODE: tx.Metode || 'Tunai',
      DITERIMA: Number(tx.Bayar || 0),
      KEMBALI: Number(tx.Kembalian || 0),
      SISA_PIUTANG: sisaPiutang,
      JATUH_TEMPO: tx.TempoTanggal || '-',
      STATUS: statusLabel,
      CATATAN: tx.Catatan || '',
      CATATAN_KAKI: settings.nota_kaki || 'Barang yang sudah dibeli tidak dapat ditukar/dikembalikan. Terima kasih!',
      QR_TOKEN: tx.qrToken || '',
      URL_VERIFIKASI: buildVerifyUrl(tx.qrToken || tx.No)
    };
  }

  // ------------------------------------------------------------------------
  // 1. RENDER HTML PRATINJAU STRUK (Untuk Pengaturan & Modal Nota)
  // ------------------------------------------------------------------------
  function renderPreviewHtml(data, opts) {
    opts = opts || {};
    const kertas = String(opts.kertas || '80');
    const huruf = Number(opts.huruf || 100);
    const fontSize = Math.round(12 * (huruf / 100) * 10) / 10;
    const qrImg = (opts.showQr !== false && data.URL_VERIFIKASI && global.QrHmac)
      ? `<div style="text-align:center;margin:8px 0 4px;"><img src="${global.QrHmac.qrDataUrl(data.URL_VERIFIKASI, 108)}" alt="QR Verifikasi" style="width:96px;height:96px;image-rendering:pixelated;"><div style="font-size:0.8em;color:#333;">Scan Verifikasi Nota Asli</div></div>`
      : '';

    const itemsHtml = data.ITEM.map(it => `
      <div style="margin-bottom:4px;">
        <div style="font-weight:700;">${esc(it.NAMA)}</div>
        <div style="display:flex;justify-content:space-between;">
          <span>${it.QTY} ${esc(it.SATUAN)} x ${fmtNum(it.HARGA)}${it.DISKON > 0 ? ' (-' + fmtNum(it.DISKON) + ')' : ''}</span>
          <span>${fmtNum(it.SUB)}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="thermal-paper ${kertas === '58' ? 'w58' : ''}" style="font-size:${fontSize}px;">
        <div style="text-align:center;font-weight:700;font-size:1.15em;">${esc(data.TOKO_NAMA)}</div>
        <div style="text-align:center;font-size:0.92em;">${esc(data.TOKO_ALAMAT)}</div>
        <div style="text-align:center;font-size:0.92em;">WA: ${esc(data.TOKO_WA)}</div>
        <div style="border-top:1px dashed #000;margin:7px 0;"></div>
        <div style="display:flex;justify-content:space-between;font-size:0.92em;">
          <span>No: ${esc(data.NOTA)}</span>
          <span>${esc(data.TANGGAL)} ${esc(data.JAM)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.92em;">
          <span>Kasir: ${esc(data.KASIR)}</span>
          <span>Plg: ${esc(data.PELANGGAN)}</span>
        </div>
        <div style="border-top:1px dashed #000;margin:7px 0;"></div>
        ${itemsHtml}
        <div style="border-top:1px dashed #000;margin:7px 0;"></div>
        <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${fmtNum(data.SUBTOTAL)}</span></div>
        ${data.DISKON > 0 ? `<div style="display:flex;justify-content:space-between;"><span>Diskon</span><span>-${fmtNum(data.DISKON)}</span></div>` : ''}
        ${data.PPN > 0 ? `<div style="display:flex;justify-content:space-between;"><span>PPN ${data.PPN_PERSEN}%</span><span>${fmtNum(data.PPN)}</span></div>` : ''}
        ${data.ONGKIR > 0 ? `<div style="display:flex;justify-content:space-between;"><span>Ongkir</span><span>${fmtNum(data.ONGKIR)}</span></div>` : ''}
        <div style="border-top:1px dashed #000;margin:7px 0;"></div>
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:1.12em;">
          <span>TOTAL</span><span>${fmtRp(data.TOTAL)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:4px;">
          <span>Metode (${esc(data.METODE)})</span><span>${fmtNum(data.DITERIMA)}</span>
        </div>
        ${data.KEMBALI > 0 ? `<div style="display:flex;justify-content:space-between;"><span>Kembali</span><span>${fmtNum(data.KEMBALI)}</span></div>` : ''}
        ${data.SISA_PIUTANG > 0 ? `<div style="display:flex;justify-content:space-between;font-weight:700;"><span>Sisa Tempo (${esc(data.JATUH_TEMPO)})</span><span>${fmtRp(data.SISA_PIUTANG)}</span></div>` : ''}
        ${data.CATATAN ? `<div style="margin-top:5px;font-size:0.9em;">Cat: ${esc(data.CATATAN)}</div>` : ''}
        <div style="text-align:center;margin:8px 0 4px;">
          <span style="background:#000;color:#fff;padding:2px 8px;font-weight:700;font-size:0.92em;">${esc(data.STATUS)}</span>
        </div>
        ${qrImg}
        <div style="border-top:1px dashed #000;margin:7px 0;"></div>
        <div style="text-align:center;font-size:0.9em;">${esc(data.CATATAN_KAKI)}</div>
      </div>
    `;
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ------------------------------------------------------------------------
  // 2. RENDER CITRA MONOKROM PRESISI (576px = 80mm, 384px = 58mm — PRD 5.4)
  // ------------------------------------------------------------------------
  function wrapTextCanvas(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    words.forEach(w => {
      const test = current ? (current + ' ' + w) : w;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = w;
      }
    });
    if (current) lines.push(current);
    return lines.length ? lines : [''];
  }

  function renderMonochromeCanvas(data, opts) {
    opts = opts || {};
    const kertas = String(opts.kertas || '80');
    const huruf = Math.min(200, Math.max(50, Number(opts.huruf || 100)));
    const widthPx = kertas === '58' ? 384 : 576;
    const pad = kertas === '58' ? 10 : 16;
    const innerW = widthPx - pad * 2;
    const baseFont = Math.round((kertas === '58' ? 20 : 24) * (huruf / 100));
    const lineH = Math.round(baseFont * 1.35);

    // First pass: collect drawing commands to measure exact canvas height
    const measureCv = document.createElement('canvas');
    const mCtx = measureCv.getContext('2d');
    const cmds = [];
    let y = pad + 4;

    const addCenter = (txt, bold, scaleMul) => {
      const fSize = Math.round(baseFont * (scaleMul || 1));
      const font = (bold ? '700 ' : '500 ') + fSize + 'px "Courier New", monospace';
      mCtx.font = font;
      wrapTextCanvas(mCtx, txt, innerW).forEach(ln => {
        cmds.push({ t: 'center', txt: ln, y: y + fSize, font: font });
        y += Math.round(fSize * 1.35);
      });
    };

    const addLeft = (txt, bold) => {
      const font = (bold ? '700 ' : '500 ') + baseFont + 'px "Courier New", monospace';
      mCtx.font = font;
      wrapTextCanvas(mCtx, txt, innerW).forEach(ln => {
        cmds.push({ t: 'left', txt: ln, y: y + baseFont, font: font });
        y += lineH;
      });
    };

    const addLR = (left, right, bold, scaleMul) => {
      const fSize = Math.round(baseFont * (scaleMul || 1));
      const font = (bold ? '700 ' : '500 ') + fSize + 'px "Courier New", monospace';
      mCtx.font = font;
      const rW = mCtx.measureText(String(right)).width + 12;
      const lLines = wrapTextCanvas(mCtx, String(left), Math.max(80, innerW - rW));
      lLines.forEach((ln, idx) => {
        cmds.push({
          t: 'lr',
          left: ln,
          right: idx === lLines.length - 1 ? String(right) : '',
          y: y + fSize,
          font: font
        });
        y += Math.round(fSize * 1.35);
      });
    };

    const addDash = () => {
      y += 6;
      cmds.push({ t: 'dash', y: y });
      y += 10;
    };

    addCenter(data.TOKO_NAMA, true, 1.2);
    addCenter(data.TOKO_ALAMAT, false, 0.9);
    addCenter('WA: ' + data.TOKO_WA, false, 0.9);
    addDash();
    addLR('No: ' + data.NOTA, data.TANGGAL + ' ' + data.JAM, false, 0.9);
    addLR('Kasir: ' + data.KASIR, 'Plg: ' + data.PELANGGAN, false, 0.9);
    addDash();

    data.ITEM.forEach(it => {
      addLeft(it.NAMA, true);
      const subLeft = it.QTY + ' ' + it.SATUAN + ' x ' + fmtNum(it.HARGA) + (it.DISKON > 0 ? ' (-' + fmtNum(it.DISKON) + ')' : '');
      addLR(subLeft, fmtNum(it.SUB), false, 0.95);
    });

    addDash();
    addLR('Subtotal', fmtNum(data.SUBTOTAL), false);
    if (data.DISKON > 0) addLR('Diskon', '-' + fmtNum(data.DISKON), false);
    if (data.PPN > 0) addLR('PPN (' + data.PPN_PERSEN + '%)', fmtNum(data.PPN), false);
    if (data.ONGKIR > 0) addLR('Ongkir', fmtNum(data.ONGKIR), false);
    addDash();
    addLR('TOTAL', fmtRp(data.TOTAL), true, 1.15);
    addLR('Metode (' + data.METODE + ')', fmtNum(data.DITERIMA), false);
    if (data.KEMBALI > 0) addLR('Kembali', fmtNum(data.KEMBALI), false);
    if (data.SISA_PIUTANG > 0) addLR('Sisa Tempo (' + data.JATUH_TEMPO + ')', fmtRp(data.SISA_PIUTANG), true, 0.95);
    if (data.CATATAN) addLeft('Catatan: ' + data.CATATAN, false);

    // Status Box
    y += 10;
    cmds.push({ t: 'box', txt: data.STATUS, y: y, h: baseFont + 14 });
    y += baseFont + 24;

    // QR Code Keaslian HMAC
    let qrCanvas = null;
    if (opts.showQr !== false && data.URL_VERIFIKASI && global.QrHmac) {
      qrCanvas = document.createElement('canvas');
      global.QrHmac.renderQrToCanvas(qrCanvas, data.URL_VERIFIKASI, kertas === '58' ? 150 : 180);
      cmds.push({ t: 'qr', cv: qrCanvas, y: y });
      y += qrCanvas.height + 6;
      addCenter('Verifikasi Keaslian QR', false, 0.8);
    }

    // Barcode Nomor Nota
    if (opts.showBarcode && global.QrHmac) {
      const barCv = global.QrHmac.renderBarcodeCanvas(data.NOTA, 42);
      cmds.push({ t: 'bar', cv: barCv, y: y + 4 });
      y += 52;
    }

    addDash();
    addCenter(data.CATATAN_KAKI, false, 0.88);
    y += pad + 14;

    // Second pass: draw crisp monochrome bitmap
    const cv = document.createElement('canvas');
    cv.width = widthPx;
    cv.height = y;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.textBaseline = 'alphabetic';

    cmds.forEach(c => {
      if (c.t === 'center') {
        ctx.font = c.font;
        ctx.textAlign = 'center';
        ctx.fillText(c.txt, widthPx / 2, c.y);
      } else if (c.t === 'left') {
        ctx.font = c.font;
        ctx.textAlign = 'left';
        ctx.fillText(c.txt, pad, c.y);
      } else if (c.t === 'lr') {
        ctx.font = c.font;
        ctx.textAlign = 'left';
        ctx.fillText(c.left, pad, c.y);
        if (c.right) {
          ctx.textAlign = 'right';
          ctx.fillText(c.right, widthPx - pad, c.y);
        }
      } else if (c.t === 'dash') {
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pad, c.y);
        ctx.lineTo(widthPx - pad, c.y);
        ctx.stroke();
        ctx.restore();
      } else if (c.t === 'box') {
        ctx.font = '700 ' + baseFont + 'px "Courier New", monospace';
        const tw = ctx.measureText(c.txt).width + 28;
        const bx = (widthPx - tw) / 2;
        ctx.fillStyle = '#000000';
        ctx.fillRect(bx, c.y, tw, c.h);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(c.txt, widthPx / 2, c.y + baseFont + 3);
        ctx.fillStyle = '#000000';
      } else if (c.t === 'qr' || c.t === 'bar') {
        const dx = Math.round((widthPx - c.cv.width) / 2);
        ctx.drawImage(c.cv, dx, c.y);
      }
    });

    // Strict black/white threshold (no blurry anti-aliased gray pixels on thermal heads!)
    const img = ctx.getImageData(0, 0, cv.width, cv.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      const bw = lum < 175 ? 0 : 255;
      d[i] = bw; d[i + 1] = bw; d[i + 2] = bw; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }

  function canvasToBlob(cv) {
    return new Promise(resolve => cv.toBlob(b => resolve(b), 'image/png'));
  }

  // ------------------------------------------------------------------------
  // 3. CETAK BROWSER, WEB BLUETOOTH ESC/POS, RAWBT, UNDUH PNG & WHATSAPP
  // ------------------------------------------------------------------------
  function printBrowser(data, opts) {
    const cv = renderMonochromeCanvas(data, opts);
    const url = cv.toDataURL('image/png');
    let area = document.getElementById('print-area');
    if (!area) {
      area = document.createElement('div');
      area.id = 'print-area';
      document.body.appendChild(area);
    }
    area.innerHTML = `<img class="thermal-bitmap" src="${url}" alt="Struk Thermal">`;
    const imgEl = area.querySelector('img');
    imgEl.onload = () => {
      window.print();
    };
  }

  async function downloadPng(data, opts) {
    const cv = renderMonochromeCanvas(data, opts);
    const blob = await canvasToBlob(cv);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Nota-' + (data.NOTA || 'Kasir').replace(/[^A-Za-z0-9_-]/g, '_') + '.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1500);
    return blob;
  }

  // Rantai Cadangan 3 Lapis Kirim Gambar Nota ke WhatsApp (PRD 5.5)
  async function shareWhatsAppPng(data, opts, waPhone) {
    const cv = renderMonochromeCanvas(data, opts);
    const blob = await canvasToBlob(cv);
    const fileName = 'Nota-' + (data.NOTA || 'Kasir') + '.png';
    const file = new File([blob], fileName, { type: 'image/png' });
    const teksRingkas = `*${data.TOKO_NAMA}*\nNota: *${data.NOTA}*\nTanggal: ${data.TANGGAL} ${data.JAM}\nPelanggan: ${data.PELANGGAN}\n*Total: ${fmtRp(data.TOTAL)}* (${data.STATUS})\n${data.URL_VERIFIKASI ? 'Verifikasi Nota: ' + data.URL_VERIFIKASI : ''}`;

    const cleanPhone = String(waPhone || '').replace(/[^\d]/g, '').replace(/^0/, '62');
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(teksRingkas)}`
      : `https://wa.me/?text=${encodeURIComponent(teksRingkas)}`;

    // Lapis 1: Web Share API dengan Berkas Gambar PNG (Ponsel Android/iOS)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Nota ' + data.NOTA,
          text: teksRingkas,
          files: [file]
        });
        return { method: 'web-share', message: 'Nota PNG dibagikan lewat menu perangkat.' };
      } catch (err) {
        if (err && err.name === 'AbortError') return { method: 'cancelled', message: 'Berbagi dibatalkan.' };
      }
    }

    // Lapis 2: Salin Gambar PNG ke Clipboard + Buka WhatsApp Web/App (Tinggal Ctrl+V)
    if (navigator.clipboard && window.ClipboardItem) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        window.open(waUrl, '_blank', 'noopener');
        return {
          method: 'clipboard-wa',
          message: 'Gambar nota PNG tersalin ke Clipboard! Di ruang chat WhatsApp tekan Ctrl+V (Tempel) lalu kirim.'
        };
      } catch (e) {}
    }

    // Lapis 3: Unduh Gambar PNG otomatis + Buka wa.me dengan teks nota
    await downloadPng(data, opts);
    window.open(waUrl, '_blank', 'noopener');
    return {
      method: 'download-wa',
      message: 'Gambar nota PNG telah diunduh dan WhatsApp dibuka.'
    };
  }

  // Konversi baris teks sederhana ke ESC/POS untuk Web Bluetooth & RawBT
  function buildEscPosBytes(data, kertas) {
    const cols = String(kertas) === '58' ? 32 : 48;
    const enc = new TextEncoder();
    const chunks = [];
    const push = (arr) => chunks.push(new Uint8Array(arr));
    const line = (s) => chunks.push(enc.encode(s + '\n'));
    const lr = (l, r) => {
      const sp = Math.max(1, cols - l.length - r.length);
      return l + ' '.repeat(sp) + r;
    };

    push([0x1B, 0x40]); // Init
    push([0x1B, 0x61, 0x01]); // Center
    push([0x1B, 0x45, 0x01]); // Bold ON
    line(data.TOKO_NAMA);
    push([0x1B, 0x45, 0x00]); // Bold OFF
    line(data.TOKO_ALAMAT);
    line('WA: ' + data.TOKO_WA);
    push([0x1B, 0x61, 0x00]); // Left
    line('-'.repeat(cols));
    line(lr('No: ' + data.NOTA, data.TANGGAL + ' ' + data.JAM));
    line(lr('Kasir: ' + data.KASIR, 'Plg: ' + data.PELANGGAN));
    line('-'.repeat(cols));
    data.ITEM.forEach(it => {
      line(it.NAMA.slice(0, cols));
      line(lr(' ' + it.QTY + ' ' + it.SATUAN + ' x ' + fmtNum(it.HARGA), fmtNum(it.SUB)));
    });
    line('-'.repeat(cols));
    line(lr('Subtotal', fmtNum(data.SUBTOTAL)));
    if (data.DISKON > 0) line(lr('Diskon', '-' + fmtNum(data.DISKON)));
    if (data.PPN > 0) line(lr('PPN ' + data.PPN_PERSEN + '%', fmtNum(data.PPN)));
    if (data.ONGKIR > 0) line(lr('Ongkir', fmtNum(data.ONGKIR)));
    line('-'.repeat(cols));
    push([0x1B, 0x45, 0x01]);
    line(lr('TOTAL', fmtRp(data.TOTAL)));
    push([0x1B, 0x45, 0x00]);
    line(lr('Metode (' + data.METODE + ')', fmtNum(data.DITERIMA)));
    if (data.KEMBALI > 0) line(lr('Kembali', fmtNum(data.KEMBALI)));
    if (data.SISA_PIUTANG > 0) line(lr('Sisa Tempo', fmtRp(data.SISA_PIUTANG)));
    push([0x1B, 0x61, 0x01]);
    line('[' + data.STATUS + ']');
    line(data.CATATAN_KAKI);
    line('\n\n');
    push([0x1D, 0x56, 0x41, 0x10]); // Partial cut

    const totalLen = chunks.reduce((a, b) => a + b.length, 0);
    const out = new Uint8Array(totalLen);
    let off = 0;
    chunks.forEach(c => { out.set(c, off); off += c.length; });
    return out;
  }

  async function printWebBluetooth(data, opts) {
    if (!navigator.bluetooth) {
      throw new Error('Web Bluetooth tidak didukung di browser ini. Gunakan Chrome atau tombol Cetak Browser.');
    }
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb',
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455'
      ]
    });
    const server = await device.gatt.connect();
    const services = await server.getPrimaryServices();
    let writeChar = null;
    for (const svc of services) {
      const chars = await svc.getCharacteristics();
      writeChar = chars.find(c => c.properties.write || c.properties.writeWithoutResponse);
      if (writeChar) break;
    }
    if (!writeChar) throw new Error('Karakteristik tulis printer Bluetooth tidak ditemukan.');

    const bytes = buildEscPosBytes(data, (opts && opts.kertas) || '80');
    const chunkSz = 120;
    for (let i = 0; i < bytes.length; i += chunkSz) {
      const slice = bytes.slice(i, i + chunkSz);
      if (writeChar.properties.writeWithoutResponse) await writeChar.writeValueWithoutResponse(slice);
      else await writeChar.writeValue(slice);
    }
    return true;
  }

  function printRawBt(data, opts) {
    const bytes = buildEscPosBytes(data, (opts && opts.kertas) || '80');
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    const a = document.createElement('a');
    a.href = 'rawbt:base64,' + b64;
    a.click();
  }

  // Cetak Kwitansi Resmi / Surat Jalan A5 dengan QR Keaslian HMAC
  function printDokumenResmi(doc) {
    const verifyUrl = buildVerifyUrl(doc.qrToken || doc.nomor);
    const qrSrc = global.QrHmac ? global.QrHmac.qrDataUrl(verifyUrl, 140) : '';
    let area = document.getElementById('print-area');
    if (!area) {
      area = document.createElement('div');
      area.id = 'print-area';
      document.body.appendChild(area);
    }
    area.innerHTML = `
      <div style="padding:24px 32px;font-family:Arial,sans-serif;color:#111;max-width:780px;margin:0 auto;border:2px solid #111;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:12px;margin-bottom:16px;">
          <div>
            <div style="font-size:20px;font-weight:700;">${esc(doc.tokoNama || 'TB. Kian Jaya')}</div>
            <div style="font-size:12px;color:#333;">${esc(doc.tokoAlamat || '')}</div>
            <div style="font-size:12px;color:#333;">WA: ${esc(doc.tokoWa || '')}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:18px;font-weight:700;letter-spacing:0.05em;">${esc(doc.judul || 'KWITANSI PEMBAYARAN')}</div>
            <div style="font-size:13px;font-family:monospace;margin-top:4px;">No: <b>${esc(doc.nomor)}</b></div>
            <div style="font-size:12px;">Tanggal: ${esc(doc.tanggal)}</div>
          </div>
        </div>
        <table style="width:100%;font-size:13.5px;margin-bottom:16px;border-collapse:collapse;">
          <tr><td style="padding:5px 0;width:160px;color:#444;">Telah Terima Dari / Kepada</td><td style="padding:5px 0;font-weight:700;">: ${esc(doc.subjek)}</td></tr>
          <tr><td style="padding:5px 0;color:#444;">Untuk Keperluan</td><td style="padding:5px 0;">: ${esc(doc.keterangan)}</td></tr>
          <tr><td style="padding:5px 0;color:#444;">Nominal Terverifikasi</td><td style="padding:5px 0;font-size:17px;font-weight:700;">: ${fmtRp(doc.nominal)}</td></tr>
          <tr><td style="padding:5px 0;color:#444;">Metode / Status</td><td style="padding:5px 0;">: ${esc(doc.metode || 'Transfer / Tunai')} — <b>SAH & TERVERIFIKASI</b></td></tr>
        </table>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:12px;border-top:1px dashed #888;">
          <div style="display:flex;align-items:center;gap:12px;">
            ${qrSrc ? `<img src="${qrSrc}" alt="QR HMAC" style="width:92px;height:92px;">` : ''}
            <div style="font-size:11px;color:#333;max-width:300px;">
              <b>Bukti Keaslian Digital (HMAC-SHA256)</b><br>
              Pindai QR ini untuk memverifikasi keaslian dokumen langsung ke server ${esc(doc.tokoNama || 'TB. Kian Jaya')}.
            </div>
          </div>
          <div style="text-align:center;font-size:12.5px;">
            <div>Petugas / Otorisator,</div>
            <div style="height:48px;"></div>
            <div style="font-weight:700;text-decoration:underline;">${esc(doc.oleh || 'Admin Toko')}</div>
          </div>
        </div>
      </div>
    `;
    setTimeout(() => window.print(), 120);
  }

  global.StrukPrinter = {
    getDevicePrefs: getDevicePrefs,
    saveDevicePrefs: saveDevicePrefs,
    mapTransaksiToStruk: mapTransaksiToStruk,
    renderPreviewHtml: renderPreviewHtml,
    renderMonochromeCanvas: renderMonochromeCanvas,
    printBrowser: printBrowser,
    downloadPng: downloadPng,
    shareWhatsAppPng: shareWhatsAppPng,
    printWebBluetooth: printWebBluetooth,
    printRawBt: printRawBt,
    printDokumenResmi: printDokumenResmi,
    buildVerifyUrl: buildVerifyUrl
  };
})(window);
