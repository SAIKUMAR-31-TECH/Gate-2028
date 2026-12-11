// Pure-Node %PDF-1.4 Multi-Page Document Generator for Topic & Subject Reading Material PDFs

function sanitizePdfText(raw) {
  return String(raw ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\$+/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, 'sqrt($1)')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\left|\\right/g, '')
    .replace(/\\(implies|Rightarrow)/g, '=>')
    .replace(/\\(to|rightarrow)/g, '->')
    .replace(/\\(leftrightarrow|iff)/g, '<->')
    .replace(/\\le\b/g, '<=')
    .replace(/\\ge\b/g, '>=')
    .replace(/\\neq\b/g, '!=')
    .replace(/\\approx\b/g, '~=')
    .replace(/\\times\b/g, 'x')
    .replace(/\\cdot\b/g, '*')
    .replace(/\\infty\b/g, 'infinity')
    .replace(/\\Theta\b/g, 'Theta')
    .replace(/\\Omega\b/g, 'Omega')
    .replace(/\\Sigma\b/g, 'Sum')
    .replace(/\\sum\b/g, 'Sum')
    .replace(/\\log_2\b/g, 'log2')
    .replace(/\\log\b/g, 'log')
    .replace(/\\lfloor/g, 'floor(').replace(/\\rfloor/g, ')')
    .replace(/\\lceil/g, 'ceil(').replace(/\\rceil/g, ')')
    .replace(/\\([A-Za-z]+)/g, '$1')
    .replace(/[•●▪]/g, '-')
    .replace(/[→⇒➔]/g, '->')
    .replace(/[←⇐]/g, '<-')
    .replace(/[↔]/g, '<->')
    .replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=').replace(/≈/g, '~=')
    .replace(/×/g, 'x').replace(/÷/g, '/').replace(/·/g, '*').replace(/−/g, '-')
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[—–]/g, '-')
    .replace(/∈/g, 'in').replace(/∉/g, 'not in').replace(/⊆/g, 'subset').replace(/⊂/g, 'proper subset')
    .replace(/∩/g, 'AND').replace(/∪/g, 'OR').replace(/∅/g, '{}')
    .replace(/∑/g, 'Sum').replace(/∏/g, 'Prod').replace(/√/g, 'sqrt').replace(/∞/g, 'infinity')
    .replace(/∀/g, 'for all ').replace(/∃/g, 'there exists ').replace(/¬/g, 'NOT ')
    .replace(/Θ/g, 'Theta').replace(/Ω/g, 'Omega').replace(/α/g, 'alpha').replace(/β/g, 'beta')
    .replace(/γ/g, 'gamma').replace(/λ/g, 'lambda').replace(/μ/g, 'mu').replace(/σ/g, 'sigma')
    .replace(/Δ/g, 'Delta').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/ⁿ/g, '^n')
    .replace(/[✔✓]/g, '[OK]').replace(/[✘✕]/g, '[X]')
    .replace(/[^\x09\x0A\x20-\x7E]/g, ' ');
}

function pdfEscape(str) {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapTextLines(text, maxChars = 84) {
  const clean = sanitizePdfText(text).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
  const rawLines = clean.split('\n');
  const out = [];
  for (const rl of rawLines) {
    const trimmed = rl.trimEnd();
    if (!trimmed) { out.push(''); continue; }
    const words = trimmed.split(/\s+/);
    let cur = '';
    for (const w of words) {
      if (!cur) cur = w;
      else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
      else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
  }
  return out;
}

/**
 * Generates a valid multi-page %PDF-1.4 Buffer for GATEPrep 2028 Reading Material.
 * sections: Array of { heading: string, blocks: Array<{ label?: string, text: string }> }
 */
function buildReadingMaterialPdfBuffer(title, subtitle, sections = []) {
  const PAGE_W = 595;
  const PAGE_H = 842;
  const MARGIN_L = 48;
  const TOP_Y = 792;
  const BOTTOM_Y = 54;

  const pages = [];
  let ops = [];
  let y = TOP_Y;

  const newPage = () => {
    if (ops.length) pages.push(ops);
    ops = [];
    y = TOP_Y;
  };

  const ensureSpace = needed => {
    if (y - needed < BOTTOM_Y) newPage();
  };

  const drawText = (txt, font, size, x, yPos, color = '0.07 0.09 0.15') => {
    ops.push(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${yPos} Tm (${pdfEscape(txt)}) Tj ET`);
  };

  const drawWrapped = (text, { font = 'F1', size = 10.5, leading = 14.5, indent = 0, maxChars = 86, color = '0.12 0.16 0.23' } = {}) => {
    const lines = wrapTextLines(text, maxChars);
    for (const ln of lines) {
      ensureSpace(leading);
      if (ln) drawText(ln, font, size, MARGIN_L + indent, y, color);
      y -= leading;
    }
  };

  // Document Cover / Title Header
  for (const tl of wrapTextLines(title, 54)) {
    drawText(tl, 'F2', 17, MARGIN_L, y, '0.11 0.30 0.85');
    y -= 22;
  }
  if (subtitle) {
    drawWrapped(subtitle, { font: 'F1', size: 10, leading: 14, maxChars: 88, color: '0.39 0.45 0.55' });
  }
  ops.push(`0.88 0.91 0.94 RG 1 w ${MARGIN_L} ${y - 4} m ${PAGE_W - MARGIN_L} ${y - 4} l S`);
  y -= 18;

  for (const sec of sections) {
    ensureSpace(38);
    y -= 4;
    for (const hl of wrapTextLines(sec.heading || '', 68)) {
      ensureSpace(18);
      drawText(hl, 'F2', 13, MARGIN_L, y, '0.06 0.09 0.16');
      y -= 17;
    }
    for (const blk of (sec.blocks || [])) {
      if (!blk || (!blk.label && !blk.text)) continue;
      if (blk.label) {
        ensureSpace(16);
        drawText(sanitizePdfText(blk.label), 'F2', 10.5, MARGIN_L, y, '0.11 0.30 0.85');
        y -= 14;
      }
      if (blk.text) {
        drawWrapped(blk.text, { font: 'F1', size: 10, leading: 14, indent: blk.label ? 8 : 0, maxChars: blk.label ? 84 : 88 });
      }
      y -= 4;
    }
    y -= 6;
  }
  if (ops.length) pages.push(ops);

  // Add page numbers footer
  const totalPages = pages.length;
  const pageStreams = pages.map((pOps, idx) => {
    const footer = `BT /F1 8.5 Tf 0.45 0.50 0.58 rg 1 0 0 1 ${MARGIN_L} 28 Tm (GATEPrep 2028 Reading Material PDF   |   Page ${idx + 1} of ${totalPages}) Tj ET`;
    return [...pOps, footer].join('\n');
  });

  // Assemble PDF objects:
  // 1: Catalog, 2: Pages, 3: Helvetica (/F1), 4: Helvetica-Bold (/F2), then per page: Page obj + Contents stream obj
  const objects = [];
  const addObj = body => {
    objects.push(body);
    return objects.length;
  };

  addObj(''); // placeholder 1: Catalog
  addObj(''); // placeholder 2: Pages
  const f1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const pageIds = [];
  for (const streamStr of pageStreams) {
    const streamBuf = Buffer.from(streamStr, 'latin1');
    const contentId = addObj(`<< /Length ${streamBuf.length} >>\nstream\n${streamStr}\nendstream`);
    const pageId = addObj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  }

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] >>`;

  const chunks = ['%PDF-1.4\n'];
  const offsets = [0];
  let byteLen = Buffer.byteLength(chunks[0], 'latin1');

  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteLen);
    const entry = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    chunks.push(entry);
    byteLen += Buffer.byteLength(entry, 'latin1');
  }

  const xrefPos = byteLen;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  chunks.push(xref, trailer);

  return Buffer.from(chunks.join(''), 'latin1');
}

module.exports = { buildReadingMaterialPdfBuffer };
