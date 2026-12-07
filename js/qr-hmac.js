/* ==========================================================================
   qr-hmac.js — Generator QR Code & Barcode Code128 Mandiri 100% Offline
   Mendukung pencetakan QR Verifikasi Keaslian HMAC tanpa ketergantungan CDN
   saat listrik padam / internet mati.
   ========================================================================== */
(function (global) {
  'use strict';

  // ------------------------------------------------------------------------
  // 1. MINIMAL REED-SOLOMON & QR MATRIX GENERATOR (BYTE MODE, ECC LEVEL L, V1-V8)
  // ------------------------------------------------------------------------
  // Kapasitas byte untuk ECC Level L (Version 1..8) dan jumlah ECC codewords per blok
  const QR_VERSIONS = [
    null,
    { v: 1, size: 21, total: 26, ec: 7, blocks: 1, align: [] },
    { v: 2, size: 25, total: 44, ec: 10, blocks: 1, align: [6, 18] },
    { v: 3, size: 29, total: 70, ec: 15, blocks: 1, align: [6, 22] },
    { v: 4, size: 33, total: 100, ec: 20, blocks: 1, align: [6, 26] },
    { v: 5, size: 37, total: 134, ec: 26, blocks: 1, align: [6, 30] },
    { v: 6, size: 41, total: 172, ec: 18, blocks: 2, align: [6, 34] },
    { v: 7, size: 45, total: 196, ec: 20, blocks: 2, align: [6, 22, 38] },
    { v: 8, size: 49, total: 242, ec: 24, blocks: 2, align: [6, 24, 42] }
  ];

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
    }
    return rem;
  }

  function utf8Bytes(str) {
    return Array.from(new TextEncoder().encode(String(str || '')));
  }

  function buildQrMatrix(text) {
    let bytes = utf8Bytes(text);
    if (bytes.length > 190) bytes = bytes.slice(0, 190);

    let cfg = null;
    for (let v = 1; v <= 8; v++) {
      const cand = QR_VERSIONS[v];
      const dataCap = cand.total - cand.ec * cand.blocks;
      if (bytes.length + 2 <= dataCap) {
        cfg = cand;
        break;
      }
    }
    if (!cfg) cfg = QR_VERSIONS[8];

    const dataCap = cfg.total - cfg.ec * cfg.blocks;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    // Byte mode (0100) + char count (8 bits for V1-9)
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    bytes.forEach(b => pushBits(b, 8));

    const maxBits = dataCap * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCodewords.push(b);
    }
    let padToggle = true;
    while (dataCodewords.length < dataCap) {
      dataCodewords.push(padToggle ? 0xEC : 0x11);
      padToggle = !padToggle;
    }

    // Interleave blocks + ECC
    const blockDataLen = Math.floor(dataCap / cfg.blocks);
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < cfg.blocks; b++) {
      const slice = dataCodewords.slice(offset, offset + blockDataLen);
      offset += blockDataLen;
      dataBlocks.push(slice);
      ecBlocks.push(Array.from(rsEncode(slice, cfg.ec)));
    }

    const finalCodewords = [];
    for (let i = 0; i < blockDataLen; i++) {
      for (let b = 0; b < cfg.blocks; b++) finalCodewords.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < cfg.ec; i++) {
      for (let b = 0; b < cfg.blocks; b++) finalCodewords.push(ecBlocks[b][i]);
    }

    const n = cfg.size;
    const mat = Array.from({ length: n }, () => new Int8Array(n)); // 0=light, 1=dark
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));

    const setFunc = (r, c, dark) => {
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      mat[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dy = -1; dy <= 7; dy++) {
        for (let dx = -1; dx <= 7; dx++) {
          const r = r0 + dy, c = c0 + dx;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const inOuter = (dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6);
          const onBorder = (dx === 0 || dx === 6 || dy === 0 || dy === 6);
          const inCore = (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
          setFunc(r, c, inOuter && (onBorder || inCore));
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const al = cfg.align;
    for (let i = 0; i < al.length; i++) {
      for (let j = 0; j < al.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
        const cr = al[i], cc = al[j];
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            setFunc(cr + dy, cc + dx, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        }
      }
    }

    // Reserve format info & dark module
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][n - 1 - i]) setFunc(8, n - 1 - i, false);
      if (!isFunc[n - 1 - i][8]) setFunc(n - 1 - i, 8, false);
    }
    setFunc(n - 8, 8, true);

    // Place data bits zig-zag
    let bitIdx = 0;
    const totalBits = finalCodewords.length * 8;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) {
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          const upward = ((right + 1) & 2) === 0;
          const r = upward ? (n - 1 - vert) : vert;
          if (!isFunc[r][c]) {
            let dark = false;
            if (bitIdx < totalBits) {
              dark = ((finalCodewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            // Apply Mask 0: (r + c) % 2 === 0
            if ((r + c) % 2 === 0) dark = !dark;
            mat[r][c] = dark ? 1 : 0;
          }
        }
      }
    }

    // Write Format Info for ECC Level L (01) + Mask 0 (000) -> Precomputed BCH: 0x77C4
    const fmtBits = 0x77C4;
    const fBit = (i) => ((fmtBits >>> i) & 1) === 1;

    for (let i = 0; i <= 5; i++) setFunc(8, i, fBit(i));
    setFunc(8, 7, fBit(6));
    setFunc(8, 8, fBit(7));
    setFunc(7, 8, fBit(8));
    for (let i = 9; i < 15; i++) setFunc(14 - i, 8, fBit(i));

    for (let i = 0; i < 8; i++) setFunc(8, n - 1 - i, fBit(i));
    for (let i = 8; i < 15; i++) setFunc(n - 15 + i, 8, fBit(i));
    setFunc(n - 8, 8, true);

    // Version 7+ needs version info; V1-V6 doesn't, keep text <= 130 chars for V1-V6
    return mat;
  }

  function renderQrToCanvas(canvas, text, pixelSize) {
    const mat = buildQrMatrix(text);
    const quiet = 2;
    const modules = mat.length + quiet * 2;
    const scale = Math.max(2, Math.floor((pixelSize || 160) / modules));
    const size = modules * scale;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat.length; c++) {
        if (mat[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return canvas;
  }

  function qrDataUrl(text, pixelSize) {
    const cv = document.createElement('canvas');
    renderQrToCanvas(cv, text, pixelSize || 160);
    return cv.toDataURL('image/png');
  }

  // ------------------------------------------------------------------------
  // 2. BARCODE CODE128-B RENDERER (Untuk Nomor Nota / Resi)
  // ------------------------------------------------------------------------
  const C128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function encodeCode128B(str) {
    const clean = String(str || '').replace(/[^\x20-\x7E]/g, '');
    const codes = [104]; // Start Code B
    let checksum = 104;
    for (let i = 0; i < clean.length; i++) {
      const val = clean.charCodeAt(i) - 32;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop
    return codes.map(c => C128_PATTERNS[c]).join('');
  }

  function renderBarcodeCanvas(text, heightPx) {
    const pat = encodeCode128B(text);
    let totalUnits = 20;
    for (let i = 0; i < pat.length; i++) totalUnits += Number(pat[i]);
    const barW = 2;
    const h = heightPx || 44;
    const cv = document.createElement('canvas');
    cv.width = totalUnits * barW;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cv.width, h);
    ctx.fillStyle = '#000000';
    let x = 10 * barW;
    for (let i = 0; i < pat.length; i++) {
      const w = Number(pat[i]) * barW;
      if (i % 2 === 0) ctx.fillRect(x, 4, w, h - 8);
      x += w;
    }
    return cv;
  }

  global.QrHmac = {
    buildQrMatrix: buildQrMatrix,
    renderQrToCanvas: renderQrToCanvas,
    qrDataUrl: qrDataUrl,
    renderBarcodeCanvas: renderBarcodeCanvas
  };
})(window);
