// Full-Screen Built-In PDF.js Paper Reader with Page Navigation, Zoom, Fit Width/Page, Search, Resume & Answer/Solution Panel

let _pdfMod = null;
let PR = {
  open: false,
  isResource: false,
  storageKey: null,
  allowDownload: true,
  paper: null,
  questions: [],
  doc: null,
  page: 1,
  numPages: 0,
  scale: 1.2,
  fitMode: 'width', // 'width' | 'page' | 'custom'
  sideTab: 'none', // 'none' | 'keys' | 'solutions'
  searchQ: '',
  searchMatches: [],
  searchIdx: 0,
  practiceAns: {},
  practiceRes: {}
};

async function ensurePdfJs() {
  if (_pdfMod) return _pdfMod;
  _pdfMod = await import('/vendor/pdfjs/pdf.min.mjs');
  _pdfMod.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
  return _pdfMod;
}

function getSavedPdfPage(paperId) {
  const prefPages = APP.user?.preferences?.pdf_pages || {};
  if (prefPages[paperId]) return Number(prefPages[paperId]);
  try {
    const ls = JSON.parse(localStorage.getItem('gate26_pdf_pages') || '{}');
    return Number(ls[paperId] || 1);
  } catch { return 1; }
}

let _pdfSaveTimer = null;
function savePdfPage(paperId, pageNum) {
  try {
    const ls = JSON.parse(localStorage.getItem('gate26_pdf_pages') || '{}');
    ls[paperId] = pageNum;
    localStorage.setItem('gate26_pdf_pages', JSON.stringify(ls));
  } catch {}
  if (APP.user) {
    const nextPages = { ...(APP.user.preferences?.pdf_pages || {}), [paperId]: pageNum };
    APP.user.preferences = { ...(APP.user.preferences || {}), pdf_pages: nextPages };
    clearTimeout(_pdfSaveTimer);
    _pdfSaveTimer = setTimeout(() => {
      api('/api/auth/preferences', { method: 'PATCH', body: { preferences: { pdf_pages: nextPages } } }).catch(() => {});
    }, 500);
  }
}

async function openPaperReader(paperId) {
  const detail = await api(`/api/papers/${paperId}`);
  PR.isResource = false;
  PR.storageKey = paperId;
  PR.allowDownload = true;
  PR.paper = detail.paper;
  PR.questions = detail.questions || [];
  PR.open = true;
  PR.sideTab = 'none';
  PR.searchQ = '';
  PR.searchMatches = [];
  PR.fitMode = 'width';
  PR.page = Math.max(1, getSavedPdfPage(paperId));
  PR.doc = null;
  PR.numPages = 0;

  renderReaderOverlay();

  if (!PR.paper.pdf_path) return;
  try {
    const pdfjs = await ensurePdfJs();
    PR.doc = await pdfjs.getDocument(PR.paper.pdf_path).promise;
    PR.numPages = PR.doc.numPages;
    if (PR.page > PR.numPages) PR.page = 1;
    updateReaderToolbar();
    await renderCurrentPdfPage();
  } catch (err) {
    const status = $('#pr-status');
    if (status) status.textContent = 'Could not load PDF: ' + err.message;
  }
}

async function openResourcePdfViewer(pdfUrl, title, subtitle = '', allowDownload = false, storageKey = null) {
  if (!pdfUrl) return toast('No viewable PDF file URL attached to this resource.');
  const key = storageKey || ('res_' + btoa(unescape(encodeURIComponent(pdfUrl))).slice(0, 20));
  PR.isResource = true;
  PR.storageKey = key;
  PR.allowDownload = !!allowDownload;
  PR.paper = {
    id: key,
    year: subtitle || 'Study PDF',
    session_set: title || 'Study PDF',
    verification_status: allowDownload ? 'Permitted PDF' : 'View Only',
    pdf_path: pdfUrl
  };
  PR.questions = [];
  PR.open = true;
  PR.sideTab = 'none';
  PR.searchQ = '';
  PR.searchMatches = [];
  PR.fitMode = 'width';
  PR.page = Math.max(1, getSavedPdfPage(key));
  PR.doc = null;
  PR.numPages = 0;

  renderReaderOverlay();
  try {
    const pdfjs = await ensurePdfJs();
    PR.doc = await pdfjs.getDocument(pdfUrl).promise;
    PR.numPages = PR.doc.numPages;
    if (PR.page > PR.numPages) PR.page = 1;
    updateReaderToolbar();
    await renderCurrentPdfPage();
  } catch (err) {
    const status = $('#pr-status');
    if (status) status.textContent = 'Could not load PDF in viewer: ' + err.message;
  }
}

function closePaperReader() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  PR.open = false;
  PR.doc = null;
  const el = $('#paper-reader-root');
  if (el) el.remove();
}

function toggleNativeFullscreen() {
  const root = $('#paper-reader-root');
  if (!root) return;
  if (!document.fullscreenElement) {
    root.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function renderReaderOverlay() {
  let root = $('#paper-reader-root');
  if (root) root.remove();
  root = document.createElement('div');
  root.id = 'paper-reader-root';
  root.className = 'pr-overlay';

  const p = PR.paper;
  root.innerHTML = `
    <div class="pr-bar">
      <div class="row" style="gap:8px">
        <button class="btn g sm" onclick="closePaperReader()">← Back</button>
        <div>
          <b style="font-size:14px">${PR.isResource ? esc(p.session_set) : `GATE CS ${p.year} · ${esc(p.session_set)}`}</b>
          <span class="pill" style="margin-left:6px">${esc(p.verification_status)}</span>
        </div>
      </div>

      <div class="row" style="gap:6px">
        <button class="btn g sm" onclick="prGoPage(PR.page - 1)" title="Previous Page">◀ Prev</button>
        <span class="mu" style="font-size:13px">Page <input id="pr-page-inp" type="number" min="1" value="${PR.page}" style="width:56px;padding:3px 6px" onchange="prGoPage(Number(this.value))"> / <span id="pr-total">${PR.numPages || '…'}</span></span>
        <button class="btn g sm" onclick="prGoPage(PR.page + 1)" title="Next Page">Next ▶</button>
      </div>

      <div class="row" style="gap:5px">
        <button class="btn ${PR.fitMode === 'width' ? '' : 'g'} sm" id="pr-fitw" onclick="prSetFit('width')">Fit Width</button>
        <button class="btn ${PR.fitMode === 'page' ? '' : 'g'} sm" id="pr-fitp" onclick="prSetFit('page')">Fit Page</button>
        <button class="btn g sm" onclick="prZoom(-0.2)">−</button>
        <span class="mu" id="pr-zoom-lbl" style="min-width:44px;text-align:center">${Math.round(PR.scale * 100)}%</span>
        <button class="btn g sm" onclick="prZoom(0.2)">+</button>
      </div>

      <div class="row" style="gap:5px">
        <input id="pr-search-inp" type="search" value="${esc(PR.searchQ)}" placeholder="Search in PDF..." style="width:140px;padding:4px 8px" onkeydown="if(event.key==='Enter')prSearchPdf()">
        <button class="btn g sm" onclick="prSearchPdf()">Find</button>
        <span id="pr-search-status" class="mu" style="font-size:12px"></span>
      </div>

      <div class="row" style="gap:5px">
        ${!PR.isResource ? `
          <button class="btn ${PR.sideTab === 'keys' ? '' : 'g'} sm" onclick="prToggleSide('keys')">Answer Key (${PR.questions.length})</button>
          <button class="btn ${PR.sideTab === 'solutions' ? '' : 'g'} sm" onclick="prToggleSide('solutions')">Solutions & Practice</button>
          ${PR.questions.length ? `<button class="btn ok-btn sm" onclick="closePaperReader();startPaperTimedAttempt(${p.id})">⏱ Timed Attempt</button>` : ''}
        ` : ''}
        ${(p.pdf_path && PR.allowDownload) ? `<a class="btn g sm" href="${esc(p.pdf_path)}?download=1" download>⬇ Download</a>` : ''}
        <button class="btn g sm" onclick="prPrintPdf()" title="Print PDF">🖨</button>
        <button class="btn g sm" onclick="toggleNativeFullscreen()" title="Browser Fullscreen">⛶</button>
      </div>
    </div>

    <div class="pr-body">
      <div id="pr-canvas-wrap" class="pr-canvas-wrap">
        <div id="pr-status" class="mu" style="padding:16px">${p.pdf_path ? 'Loading PDF pages...' : 'No PDF file stored for this paper.'}</div>
        <canvas id="pr-canvas" class="pr-canvas"></canvas>
      </div>
      <div id="pr-side" class="pr-side" style="display:${PR.sideTab === 'none' ? 'none' : 'block'}"></div>
    </div>
  `;
  document.body.appendChild(root);
  if (PR.sideTab !== 'none') renderReaderSidePanel();
}

function updateReaderToolbar() {
  const tot = $('#pr-total'), inp = $('#pr-page-inp'), zLbl = $('#pr-zoom-lbl');
  const fw = $('#pr-fitw'), fp = $('#pr-fitp');
  if (tot) tot.textContent = PR.numPages;
  if (inp) inp.value = PR.page;
  if (zLbl) zLbl.textContent = Math.round(PR.scale * 100) + '%';
  if (fw) fw.className = `btn ${PR.fitMode === 'width' ? '' : 'g'} sm`;
  if (fp) fp.className = `btn ${PR.fitMode === 'page' ? '' : 'g'} sm`;
}

async function renderCurrentPdfPage() {
  if (!PR.doc) return;
  const canvas = $('#pr-canvas'), wrap = $('#pr-canvas-wrap'), status = $('#pr-status');
  if (!canvas || !wrap) return;
  if (status) status.textContent = '';

  const page = await PR.doc.getPage(PR.page);
  const baseVp = page.getViewport({ scale: 1 });
  const availW = Math.max(280, wrap.clientWidth - 36);
  const availH = Math.max(300, wrap.clientHeight - 36);

  if (PR.fitMode === 'width') {
    PR.scale = Math.max(0.5, Math.min(2.6, availW / baseVp.width));
  } else if (PR.fitMode === 'page') {
    PR.scale = Math.max(0.4, Math.min(2.6, Math.min(availW / baseVp.width, availH / baseVp.height)));
  }

  const vp = page.getViewport({ scale: PR.scale });
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(vp.width * dpr);
  canvas.height = Math.floor(vp.height * dpr);
  canvas.style.width = Math.floor(vp.width) + 'px';
  canvas.style.height = Math.floor(vp.height) + 'px';

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;

  savePdfPage(PR.paper.id, PR.page);
  updateReaderToolbar();
}

async function prGoPage(n) {
  if (!PR.doc) return;
  const target = Math.max(1, Math.min(PR.numPages, Math.floor(n || 1)));
  PR.page = target;
  await renderCurrentPdfPage();
}

async function prSetFit(mode) {
  PR.fitMode = mode;
  await renderCurrentPdfPage();
}

async function prZoom(delta) {
  PR.fitMode = 'custom';
  PR.scale = Math.max(0.4, Math.min(3.0, PR.scale + delta));
  await renderCurrentPdfPage();
}

async function prSearchPdf() {
  if (!PR.doc) return;
  const q = ($('#pr-search-inp').value || '').trim().toLowerCase();
  const st = $('#pr-search-status');
  if (!q) { PR.searchMatches = []; if (st) st.textContent = ''; return; }

  if (q !== PR.searchQ || !PR.searchMatches.length) {
    PR.searchQ = q;
    PR.searchMatches = [];
    PR.searchIdx = 0;
    if (st) st.textContent = 'Searching…';
    for (let i = 1; i <= PR.numPages; i++) {
      const p = await PR.doc.getPage(i);
      const tc = await p.getTextContent();
      const txt = tc.items.map(it => it.str).join(' ');
      if (txt.toLowerCase().includes(q)) {
        PR.searchMatches.push(i);
      }
    }
  } else {
    PR.searchIdx = (PR.searchIdx + 1) % PR.searchMatches.length;
  }

  if (!PR.searchMatches.length) {
    if (st) st.textContent = '0 matches';
    toast('No text matches found in this PDF.');
    return;
  }
  const matchedPage = PR.searchMatches[PR.searchIdx];
  if (st) st.textContent = `Match ${PR.searchIdx + 1}/${PR.searchMatches.length} (p.${matchedPage})`;
  await prGoPage(matchedPage);
}

function prPrintPdf() {
  if (!PR.paper?.pdf_path) return;
  const w = window.open(PR.paper.pdf_path, '_blank');
  if (w) setTimeout(() => { try { w.print(); } catch {} }, 800);
}

function prToggleSide(tab) {
  PR.sideTab = PR.sideTab === tab ? 'none' : tab;
  const side = $('#pr-side');
  if (side) side.style.display = PR.sideTab === 'none' ? 'none' : 'block';
  if (PR.sideTab !== 'none') renderReaderSidePanel();
  if (PR.fitMode === 'width') renderCurrentPdfPage();
}

function renderReaderSidePanel() {
  const side = $('#pr-side');
  if (!side) return;
  const qs = PR.questions;

  if (PR.sideTab === 'keys') {
    side.innerHTML = `
      <div class="between" style="margin-bottom:10px">
        <h3 style="margin:0">Answer Key (${qs.length} Qs)</h3>
        <button class="btn g sm" onclick="prToggleSide('keys')">✕</button>
      </div>
      <div class="mu" style="margin-bottom:8px">Official keys and verified keys are clearly distinguished.</div>
      ${qs.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Q#</th><th>Subject</th><th>Type</th><th>Key</th><th>Status</th></tr></thead>
        <tbody>${qs.map(q => `
          <tr style="cursor:pointer" onclick="PR.sideTab='solutions';renderReaderSidePanel();const el=document.getElementById('pr-q-${q.id}');if(el)el.scrollIntoView({behavior:'smooth'})">
            <td><b>${esc(q.question_number || q.id)}</b></td>
            <td>${esc(q.subject_name)}</td>
            <td>${q.q_type}</td>
            <td><b>${q.answer_status === 'missing' ? 'Missing' : esc(formatExpectedAnswer(q))}</b></td>
            <td><span class="pill">${esc(q.answer_status)}</span></td>
          </tr>
        `).join('')}</tbody>
      </table></div>` : '<div class="mu">No extracted question records linked to this PDF yet.</div>'}
    `;
    return;
  }

  side.innerHTML = `
    <div class="between" style="margin-bottom:10px">
      <h3 style="margin:0">Questions, Practice & Solutions (${qs.length})</h3>
      <button class="btn g sm" onclick="prToggleSide('solutions')">✕</button>
    </div>
    ${qs.length ? qs.map((q, idx) => {
      const sel = PR.practiceAns[q.id];
      const res = PR.practiceRes[q.id];
      return `<div id="pr-q-${q.id}" class="card compact" style="margin-bottom:10px">
        <div class="between">
          <span class="pill ac">${esc(q.question_number || 'Q' + (idx + 1))} · ${q.q_type} · ${q.marks}m</span>
          <span class="pill">${esc(q.subject_name)}${q.topic_name ? ' · ' + esc(q.topic_name) : ''}</span>
        </div>
        <div style="margin:8px 0;font-size:13.5px;white-space:pre-wrap">${formatMath(q.stem)}</div>
        ${q.q_type === 'MCQ' ? q.options.map((opt, j) => `
          <label class="opt" style="padding:6px 9px;font-size:13px">
            <input type="radio" name="prq_${q.id}" ${Number(sel) === j && sel !== undefined ? 'checked' : ''} onchange="PR.practiceAns[${q.id}]=${j}">
            <span><b>${String.fromCharCode(65 + j)}.</b> ${formatMath(opt)}</span>
          </label>
        `).join('') : q.q_type === 'MSQ' ? q.options.map((opt, j) => {
          const arr = Array.isArray(sel) ? sel : [];
          return `<label class="opt" style="padding:6px 9px;font-size:13px"><input type="checkbox" ${arr.includes(j) ? 'checked' : ''} onchange="const s=new Set(PR.practiceAns[${q.id}]||[]);if(this.checked)s.add(${j});else s.delete(${j});PR.practiceAns[${q.id}]=[...s].sort()"><span><b>${String.fromCharCode(65 + j)}.</b> ${formatMath(opt)}</span></label>`;
        }).join('') : `<input type="text" value="${esc(sel ?? '')}" placeholder="Answer" oninput="PR.practiceAns[${q.id}]=this.value" style="width:160px">`}
        <div class="row" style="margin-top:8px">
          <button class="btn sm" onclick="prCheckPaperQuestion(${q.id})">Check</button>
          <button class="btn g sm" onclick="PR.practiceRes[${q.id}]={revealed:true};renderReaderSidePanel()">Show Solution</button>
        </div>
        ${res ? `<div class="feedback-box ${res.is_correct === true ? 'ok' : res.is_correct === false ? 'bad' : ''}" style="margin-top:8px;padding:10px">
          ${res.is_correct !== undefined ? `<b>${res.is_correct ? '✔ Correct' : '✘ Incorrect'}</b> · ` : ''}
          <b>Answer (${esc(q.answer_status)}):</b> ${q.answer_status === 'missing' ? 'Missing' : esc(formatExpectedAnswer(q))}
          <div style="margin-top:6px;white-space:pre-wrap;font-size:13px">${q.solution ? `<b>[${esc(q.solution.source_type)}]</b> ${formatMath(q.solution.steps_md || q.solution.why_correct)}` : '<span class="mu">Solution not available yet.</span>'}</div>
        </div>` : ''}
      </div>`;
    }).join('') : '<div class="mu">No extracted questions linked to this paper yet.</div>'}
  `;
}

async function prCheckPaperQuestion(qId) {
  const q = PR.questions.find(x => x.id === qId);
  if (!q) return;
  const sel = PR.practiceAns[qId];
  if (sel === undefined || sel === '' || (Array.isArray(sel) && !sel.length)) return toast('Select or enter an answer first.');
  let ok = false;
  if (q.q_type === 'MCQ') ok = Number(sel) === Number(q.answer_key);
  else if (q.q_type === 'MSQ') {
    const a = [...sel].sort((x, y) => x - y), e = [...(q.answer_key || [])].sort((x, y) => x - y);
    ok = a.length === e.length && a.every((v, i) => v === e[i]);
  } else {
    ok = Number.isFinite(Number(sel)) && Math.abs(Number(sel) - Number(q.answer_key)) <= 0.01;
  }
  PR.practiceRes[qId] = { is_correct: ok, revealed: true };
  renderReaderSidePanel();
}

document.addEventListener('keydown', e => {
  if (!PR.open) return;
  if (e.key === 'Escape') closePaperReader();
  if (document.activeElement?.tagName !== 'INPUT') {
    if (e.key === 'ArrowRight') prGoPage(PR.page + 1);
    if (e.key === 'ArrowLeft') prGoPage(PR.page - 1);
  }
});
