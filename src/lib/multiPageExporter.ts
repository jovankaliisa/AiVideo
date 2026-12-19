export interface GeneratedAppFile {
  name: string;
  description: string;
  mimeType: string;
  content: string;
}

const SHARED_CSS = `/* Access UG Tutorial Studio — Shared Styles (GitHub Pages Ready) */
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: #0B1120;
  color: #F1F5F9;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  min-height: 100vh;
}
a { color: inherit; text-decoration: none; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 14px 24px;
  background: #0F172A;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}
.brand { font-size: 16px; font-weight: 700; white-space: nowrap; }
.nav {
  display: flex;
  align-items: center;
  gap: 18px;
  overflow-x: auto;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 500;
}
.nav a { color: #94A3B8; padding: 4px 0; border-bottom: 2px solid transparent; transition: color 0.15s; }
.nav a:hover { color: #F8FAFC; }
.nav a.active { color: #FFFFFF; border-bottom-color: #3B82F6; }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: #1E293B;
  color: #F8FAFC;
  cursor: pointer;
  white-space: nowrap;
}
.btn:hover { background: #334155; }
.btn.primary { background: #2563EB; border-color: #2563EB; color: #FFFFFF; }
.btn.primary:hover { background: #3B82F6; }
.btn.emerald { background: #059669; border-color: #059669; color: #FFFFFF; }
.btn.emerald:hover { background: #10B981; }
.btn.danger { color: #FDA4AF; border-color: rgba(244, 63, 94, 0.35); background: transparent; }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.container { max-width: 1080px; margin: 0 auto; padding: 32px 20px 64px; }
h1 { font-size: clamp(26px, 4vw, 38px); margin: 0 0 10px; line-height: 1.15; }
.lead { color: #94A3B8; font-size: 15px; line-height: 1.6; max-width: 680px; margin: 0 0 28px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
.card {
  background: #0F172A;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 12px;
  padding: 20px;
}
.card h2 { font-size: 17px; margin: 0 0 8px; }
.card p { font-size: 13px; color: #94A3B8; line-height: 1.55; margin: 0 0 16px; }
.dropzone {
  border: 1.5px dashed rgba(96, 165, 250, 0.45);
  background: rgba(15, 23, 42, 0.7);
  border-radius: 12px;
  padding: 36px 20px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.dropzone:hover, .dropzone.drag { border-color: #3B82F6; background: rgba(37, 99, 235, 0.08); }
.slides-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
  margin-top: 16px;
}
.slide-item {
  background: #0B1120;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.slide-item img { width: 100%; height: 180px; object-fit: cover; object-position: top; background: #020617; }
.slide-meta { padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
.slide-name { font-size: 12px; color: #E2E8F0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.slide-btns { display: flex; gap: 4px; }
.slide-btns button { flex: 1; padding: 5px; font-size: 11px; border-radius: 6px; border: 1px solid rgba(148, 163, 184, 0.2); background: #1E293B; color: #E2E8F0; cursor: pointer; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
.field label { font-size: 13px; font-weight: 600; color: #E2E8F0; }
.field input, .field textarea, .field select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #0B1120;
  color: #F8FAFC;
  font: inherit;
  font-size: 14px;
}
.segmented {
  display: inline-flex;
  background: #0B1120;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  padding: 3px;
  gap: 4px;
}
.segmented button {
  padding: 7px 14px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #94A3B8;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.segmented button.active { background: #1E293B; color: #FFFFFF; }
.options-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; margin-bottom: 20px; }
.progress-box {
  margin-top: 20px;
  padding: 16px;
  border-radius: 10px;
  background: #0F172A;
  border: 1px solid rgba(59, 130, 246, 0.4);
}
.bar { height: 8px; background: #1E293B; border-radius: 99px; overflow: hidden; margin-top: 10px; }
.bar-fill { height: 100%; width: 0%; background: #3B82F6; transition: width 0.15s; }
.result-box {
  margin-top: 24px;
  padding: 20px;
  border-radius: 12px;
  background: #0F172A;
  border: 1px solid rgba(16, 185, 129, 0.45);
}
.result-box video, .video-card video {
  width: 100%;
  max-height: 420px;
  background: #020617;
  border-radius: 8px;
  margin-bottom: 12px;
}
.video-card {
  background: #0F172A;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.meta { font-size: 12px; color: #94A3B8; font-variant-numeric: tabular-nums; }
.row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.empty { text-align: center; padding: 48px 20px; color: #94A3B8; background: #0F172A; border: 1px dashed rgba(148,163,184,0.22); border-radius: 12px; }
`;

const SHARED_JS = `/* Access UG Tutorial Studio — Client-Side Engine (IndexedDB Library + Video Maker) */
const VIDEO_DB = 'access_ug_studio_library_v1';
const VIDEO_STORE = 'videos';

function openVideoDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VIDEO_DB, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(VIDEO_STORE)) {
        req.result.createObjectStore(VIDEO_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveVideoRecord(record) {
  const db = await openVideoDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readwrite');
    tx.objectStore(VIDEO_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function loadVideoRecords() {
  const db = await openVideoDb();
  const list = await new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readonly');
    const req = tx.objectStore(VIDEO_STORE).getAll();
    req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

async function removeVideoRecord(id) {
  const db = await openVideoDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readwrite');
    tx.objectStore(VIDEO_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

function fmtSize(bytes) {
  return bytes < 1048576 ? Math.round(bytes / 1024) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
}

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildAutoNarration(slideName, idx, total, command, mode) {
  const clean = (slideName || '').replace(/\\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (idx === 0) {
    return mode === 'command' && command
      ? 'Welcome! ' + command + '.'
      : 'Welcome! Start on this screen and follow along.';
  }
  if (idx === total - 1) {
    return mode === 'command' && command
      ? 'Finally, save and complete the steps. Done!'
      : 'Complete the final action here and save. All done!';
  }
  if (mode === 'command' && command) {
    return 'Step ' + (idx + 1) + ': Continue with ' + command.toLowerCase().slice(0, 60) + '.';
  }
  return clean && !/^screenshot/i.test(clean)
    ? 'Step ' + (idx + 1) + ': ' + clean + '.'
    : 'Step ' + (idx + 1) + ': Review the highlighted area and tap to continue.';
}

function wrapText(ctx, text, maxWidth) {
  const words = (text || '').trim().split(/\\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const cand = cur + ' ' + words[i];
    if (ctx.measureText(cand).width <= maxWidth) cur = cand;
    else { lines.push(cur); cur = words[i]; }
  }
  lines.push(cur);
  return lines;
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderAndRecordTutorial({ title, slides, command, mode, ratio, pace, useVoice, onProgress }) {
  const W = ratio === '9:16' ? 720 : 1280;
  const H = ratio === '9:16' ? 1280 : 720;
  const isP = ratio === '9:16';
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const imgs = await Promise.all(slides.map(s => loadImg(s.dataUrl)));
  const perSlide = pace === 'fast' ? 2.4 : 4.2;
  const totalSec = 2.0 + slides.length * perSlide + 1.8;

  const stream = canvas.captureStream(30);
  const mimes = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const mime = mimes.find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3600000 });
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };

  const drawFrame = (t) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#050E1E'); g.addColorStop(0.5, '#0B2145'); g.addColorStop(1, '#071429');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    if (t < 2.0) {
      ctx.fillStyle = '#93C5FD'; ctx.font = '600 18px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Access UG Tutorial', W / 2, H / 2 - 48);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 ' + (isP ? 42 : 50) + 'px system-ui, sans-serif';
      wrapText(ctx, title, isP ? W - 90 : 820).forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + 8 + i * 52));
    } else if (t >= 2.0 + slides.length * perSlide) {
      ctx.fillStyle = '#10B981'; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 60, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 40px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('All Done!', W / 2, H / 2 + 24);
    } else {
      const st = t - 2.0;
      const idx = Math.min(slides.length - 1, Math.floor(st / perSlide));
      const p = (st % perSlide) / perSlide;
      const img = imgs[idx];
      const text = slides[idx].narration || buildAutoNarration(slides[idx].name, idx, slides.length, command, mode);

      const pa = 720 / 1611;
      const topR = isP ? 116 : 36;
      const botR = isP ? 148 : 96;
      const mh = H - topR - botR;
      const sh = mh - 20;
      const sw = sh * pa;
      const fw = sw + 18;
      const fh = sh + 20;
      const fx = isP ? (W - fw) / 2 : 110;
      const fy = topR + (mh - fh) / 2;

      if (isP) {
        ctx.fillStyle = '#93C5FD'; ctx.font = '600 16px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Step ' + (idx + 1) + ' of ' + slides.length, W / 2, 46);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 24px system-ui, sans-serif';
        ctx.fillText(title, W / 2, 78, W - 64);
      } else {
        const px = fx + fw + 68;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#93C5FD'; ctx.font = '600 16px system-ui, sans-serif';
        ctx.fillText('Step ' + (idx + 1) + ' of ' + slides.length, px, 170);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 36px system-ui, sans-serif';
        wrapText(ctx, title, W - px - 56).forEach((l, i) => ctx.fillText(l, px, 206 + i * 44));
        ctx.fillStyle = '#CBD5E1'; ctx.font = '400 20px system-ui, sans-serif';
        wrapText(ctx, text, W - px - 56).forEach((l, i) => ctx.fillText(l, px, 320 + i * 28));
      }

      ctx.save();
      rr(ctx, fx, fy, fw, fh, 28);
      ctx.fillStyle = '#0F172A'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(148,163,184,0.34)'; ctx.stroke();
      ctx.restore();

      const sx = fx + 9, sy = fy + 10;
      ctx.save();
      rr(ctx, sx, sy, sw, sh, 20);
      ctx.clip();
      if (img) {
        const zoom = 1 + Math.sin(p * Math.PI) * 0.08;
        const ia = img.naturalWidth / img.naturalHeight;
        let dw = sw, dh = sh;
        if (ia > sw / sh) { dh = sh; dw = sh * ia; } else { dw = sw; dh = sw / ia; }
        dw *= zoom; dh *= zoom;
        ctx.drawImage(img, sx + (sw - dw) / 2, sy + (sh - dh) / 2, dw, dh);
      }
      // Animated cursor dot
      const cx = sx + sw * (0.35 + p * 0.25);
      const cy = sy + sh * (0.28 + p * 0.42);
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59,130,246,0.35)'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      ctx.restore();

      // Caption bar
      ctx.font = '500 ' + (isP ? 22 : 19) + 'px system-ui, sans-serif';
      const clines = wrapText(ctx, text, isP ? W - 84 : 780);
      const lh = isP ? 30 : 26;
      const bw = Math.max(...clines.map(l => ctx.measureText(l).width)) + 40;
      const bh = clines.length * lh + 22;
      const bx = (W - bw) / 2, by = H - bh - (isP ? 46 : 28);
      rr(ctx, bx, by, bw, bh, 12);
      ctx.fillStyle = 'rgba(2,6,23,0.86)'; ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      clines.forEach((l, i) => ctx.fillText(l, W / 2, by + 11 + lh * (i + 0.5)));
    }

    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(0, H - 4, W * Math.min(1, t / totalSec), 4);
  };

  drawFrame(0);
  rec.start(250);
  const start = performance.now();

  let lastSpokenIdx = -1;
  if (useVoice && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch {}
  }

  await new Promise((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      drawFrame(elapsed);
      if (useVoice && 'speechSynthesis' in window && elapsed >= 2.0) {
        const idx = Math.floor((elapsed - 2.0) / perSlide);
        if (idx >= 0 && idx < slides.length && idx !== lastSpokenIdx) {
          lastSpokenIdx = idx;
          const utter = new SpeechSynthesisUtterance(
            slides[idx].narration || buildAutoNarration(slides[idx].name, idx, slides.length, command, mode)
          );
          utter.rate = pace === 'fast' ? 1.18 : 1.0;
          try { window.speechSynthesis.speak(utter); } catch {}
        }
      }
      if (onProgress) onProgress(Math.min(1, elapsed / totalSec));
      if (elapsed >= totalSec + 0.1) { rec.stop(); resolve(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  await new Promise(r => { rec.onstop = r; });
  const blob = new Blob(chunks, { type: mime });
  const slug = (title || 'tutorial').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tutorial';
  const filename = slug + '-' + ratio.replace(':', 'x') + '.' + ext;

  const record = {
    id: 'vid-' + Date.now(),
    title: title || 'Tutorial Video',
    filename,
    aspectRatio: ratio,
    duration: Math.round(totalSec),
    sizeBytes: blob.size,
    createdAt: Date.now(),
    blob,
  };
  await saveVideoRecord(record);
  return record;
}
`;

const INDEX_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Access UG Tutorial Studio</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a class="active" href="index.html">Home</a>
      <a href="create-video.html">Create New Video</a>
      <a href="library.html">Library</a>
    </nav>
    <a class="btn primary" href="create-video.html">Create Video</a>
  </header>

  <main class="container">
    <h1>Turn Screenshots into Tutorial Videos</h1>
    <p class="lead">
      Upload screenshots from your system, choose Auto or type a command, and generate smooth scrolling tutorial videos saved directly to your Library for Access UG support pages.
    </p>

    <div class="grid-2">
      <div class="card">
        <h2>Create New Video</h2>
        <p>Upload one or more screenshots in order, type what to explain (or leave it on Auto), and start making your downloadable video.</p>
        <a class="btn primary" href="create-video.html">Open Video Creator</a>
      </div>
      <div class="card">
        <h2>Video Library</h2>
        <p>Watch, manage, and download all generated tutorial videos saved in this browser whenever you need to post them to your system.</p>
        <a class="btn" href="library.html">Open Library (<span id="libCount">0</span>)</a>
      </div>
    </div>
  </main>

  <script src="studio.js"></script>
  <script>
    loadVideoRecords().then(list => {
      const el = document.getElementById('libCount');
      if (el) el.textContent = String(list.length);
    }).catch(() => {});
  </script>
</body>
</html>
`;

const CREATE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Create New Video — Access UG Studio</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a href="index.html">Home</a>
      <a class="active" href="create-video.html">Create New Video</a>
      <a href="library.html">Library</a>
    </nav>
    <a class="btn" href="library.html">View Library</a>
  </header>

  <main class="container">
    <h1>Create New Video</h1>
    <p class="lead">
      Add your screenshots in order, choose Auto or enter a command telling what the video should explain, then click Start Making Video.
    </p>

    <div class="card">
      <div class="field">
        <label>1. Screenshots</label>
        <input id="fileInput" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden />
        <div id="dropzone" class="dropzone">
          <div style="font-weight:600; font-size:15px; margin-bottom:6px;">Click or drag screenshots here</div>
          <div style="color:#94A3B8; font-size:13px;">JPEG, PNG, or WebP · Pick multiple screenshots at once</div>
        </div>
        <div id="slidesList" class="slides-list"></div>
      </div>

      <div class="field">
        <label>2. Command or Auto Mode</label>
        <div class="segmented" style="margin-bottom:8px;">
          <button id="modeAuto" type="button" class="active">Auto</button>
          <button id="modeCmd" type="button">Command</button>
        </div>
        <input id="titleInput" type="text" placeholder="Tutorial title (e.g. How to Add a Student)" />
        <textarea id="commandInput" rows="3" placeholder="Optional in Auto mode, or write your command (e.g. Explain how to add a student and save parent login)..."></textarea>
      </div>

      <div class="options-row">
        <div class="field" style="margin-bottom:0; min-width:140px;">
          <label for="selRatio">Format</label>
          <select id="selRatio">
            <option value="9:16">9:16 Mobile</option>
            <option value="16:9">16:9 Desktop</option>
          </select>
        </div>
        <div class="field" style="margin-bottom:0; min-width:140px;">
          <label for="selPace">Speed / Length</label>
          <select id="selPace">
            <option value="fast">Fast (~15–20s)</option>
            <option value="detailed">Detailed</option>
          </select>
        </div>
        <div class="field" style="margin-bottom:0; min-width:170px;">
          <label for="selAudio">Audio</label>
          <select id="selAudio">
            <option value="silent">Video Only (Clean File)</option>
            <option value="voice">Speak Live While Recording</option>
          </select>
        </div>
      </div>

      <div class="row">
        <button id="btnStart" type="button" class="btn primary" style="padding:12px 24px; font-size:14px;">Start Making Video</button>
        <span id="errText" style="color:#FDA4AF; font-size:13px;"></span>
      </div>

      <div id="progressBox" class="progress-box" style="display:none;">
        <div id="progressLabel" style="font-size:13px; color:#BFDBFE;">Processing screenshots...</div>
        <div class="bar"><div id="progressFill" class="bar-fill"></div></div>
      </div>

      <div id="resultBox" class="result-box" style="display:none;">
        <h2 style="margin:0 0 10px; color:#6EE7B7;">Video Ready & Saved to Library</h2>
        <video id="resultVideo" controls playsinline></video>
        <div class="row">
          <a id="downloadBtn" class="btn emerald">Download Video</a>
          <a class="btn" href="library.html">Open Library</a>
        </div>
      </div>
    </div>
  </main>

  <script src="studio.js"></script>
  <script>
    let slides = [];
    let mode = 'auto';

    const fileInput = document.getElementById('fileInput');
    const dropzone = document.getElementById('dropzone');
    const slidesList = document.getElementById('slidesList');
    const modeAuto = document.getElementById('modeAuto');
    const modeCmd = document.getElementById('modeCmd');
    const titleInput = document.getElementById('titleInput');
    const commandInput = document.getElementById('commandInput');
    const selRatio = document.getElementById('selRatio');
    const selPace = document.getElementById('selPace');
    const selAudio = document.getElementById('selAudio');
    const btnStart = document.getElementById('btnStart');
    const errText = document.getElementById('errText');
    const progressBox = document.getElementById('progressBox');
    const progressLabel = document.getElementById('progressLabel');
    const progressFill = document.getElementById('progressFill');
    const resultBox = document.getElementById('resultBox');
    const resultVideo = document.getElementById('resultVideo');
    const downloadBtn = document.getElementById('downloadBtn');

    modeAuto.onclick = () => { mode = 'auto'; modeAuto.classList.add('active'); modeCmd.classList.remove('active'); };
    modeCmd.onclick = () => { mode = 'command'; modeCmd.classList.add('active'); modeAuto.classList.remove('active'); };

    dropzone.onclick = () => fileInput.click();
    dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('drag'); };
    dropzone.ondragleave = () => dropzone.classList.remove('drag');
    dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove('drag'); handleFiles(e.dataTransfer.files); };
    fileInput.onchange = (e) => { handleFiles(e.target.files); fileInput.value = ''; };

    function handleFiles(fileList) {
      const arr = Array.from(fileList || []).sort((a, b) => a.name.localeCompare(b.name));
      arr.forEach(file => {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type)) return;
        const r = new FileReader();
        r.onload = () => {
          slides.push({ name: file.name, dataUrl: r.result });
          renderSlides();
        };
        r.readAsDataURL(file);
      });
    }

    function renderSlides() {
      slidesList.innerHTML = '';
      slides.forEach((s, idx) => {
        const el = document.createElement('div');
        el.className = 'slide-item';
        el.innerHTML = '<img src="' + escHtml(s.dataUrl) + '" alt="Slide" />' +
          '<div class="slide-meta"><div class="slide-name">' + (idx + 1) + '. ' + escHtml(s.name) + '</div>' +
          '<div class="slide-btns">' +
          '<button type="button" data-act="up">Prev</button>' +
          '<button type="button" data-act="down">Next</button>' +
          '<button type="button" data-act="del">Del</button>' +
          '</div></div>';
        el.querySelector('[data-act="up"]').onclick = () => { if (idx > 0) { const [x] = slides.splice(idx, 1); slides.splice(idx - 1, 0, x); renderSlides(); } };
        el.querySelector('[data-act="down"]').onclick = () => { if (idx < slides.length - 1) { const [x] = slides.splice(idx, 1); slides.splice(idx + 1, 0, x); renderSlides(); } };
        el.querySelector('[data-act="del"]').onclick = () => { slides.splice(idx, 1); renderSlides(); };
        slidesList.appendChild(el);
      });
    }

    btnStart.onclick = async () => {
      errText.textContent = '';
      if (!slides.length) {
        errText.textContent = 'Please upload at least one screenshot first.';
        return;
      }
      btnStart.disabled = true;
      resultBox.style.display = 'none';
      progressBox.style.display = 'block';
      progressFill.style.width = '0%';
      progressLabel.textContent = 'Making video... 0%';

      try {
        const title = titleInput.value.trim() || (commandInput.value.trim().slice(0, 42) || 'Access UG Tutorial');
        const record = await renderAndRecordTutorial({
          title,
          slides,
          command: commandInput.value.trim(),
          mode,
          ratio: selRatio.value,
          pace: selPace.value,
          useVoice: selAudio.value === 'voice',
          onProgress: (p) => {
            const pct = Math.round(p * 100);
            progressFill.style.width = pct + '%';
            progressLabel.textContent = 'Making video... ' + pct + '%';
          }
        });
        const url = URL.createObjectURL(record.blob);
        resultVideo.src = url;
        downloadBtn.href = url;
        downloadBtn.download = record.filename;
        progressBox.style.display = 'none';
        resultBox.style.display = 'block';
      } catch (err) {
        errText.textContent = err && err.message ? err.message : 'Could not create video.';
        progressBox.style.display = 'none';
      } finally {
        btnStart.disabled = false;
      }
    };
  </script>
</body>
</html>
`;

const LIBRARY_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Video Library — Access UG Studio</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a href="index.html">Home</a>
      <a href="create-video.html">Create New Video</a>
      <a class="active" href="library.html">Library</a>
    </nav>
    <a class="btn primary" href="create-video.html">Create Video</a>
  </header>

  <main class="container">
    <h1>Video Library</h1>
    <p class="lead">Every video you create is saved right here in your browser. Watch, download to your device, or delete videos anytime.</p>
    <div id="libraryGrid" class="grid-3"></div>
  </main>

  <script src="studio.js"></script>
  <script>
    const grid = document.getElementById('libraryGrid');
    async function renderLibrary() {
      const list = await loadVideoRecords();
      if (!list.length) {
        grid.className = '';
        grid.innerHTML = '<div class="empty"><p style="margin:0 0 14px;">No videos created yet.</p><a class="btn primary" href="create-video.html">Create Your First Video</a></div>';
        return;
      }
      grid.className = 'grid-3';
      grid.innerHTML = '';
      list.forEach(item => {
        const url = URL.createObjectURL(item.blob);
        const card = document.createElement('div');
        card.className = 'video-card';
        card.innerHTML =
          '<video controls playsinline src="' + url + '"></video>' +
          '<div style="font-size:14px; font-weight:600; color:#F8FAFC;">' + escHtml(item.title) + '</div>' +
          '<div class="meta">' + escHtml(item.aspectRatio) + ' · ' + escHtml(item.duration) + 's · ' + escHtml(fmtSize(item.sizeBytes)) + '</div>' +
          '<div class="row" style="margin-top:6px;">' +
          '<a class="btn emerald" style="flex:1;" href="' + url + '" download="' + escHtml(item.filename) + '">Download Video</a>' +
          '<button type="button" class="btn danger">Delete</button>' +
          '</div>';
        card.querySelector('button.danger').onclick = async () => {
          await removeVideoRecord(item.id);
          URL.revokeObjectURL(url);
          renderLibrary();
        };
        grid.appendChild(card);
      });
    }
    renderLibrary();
  </script>
</body>
</html>
`;

const README_MD = `# Access UG Tutorial Studio (Static Web App)

Multi-page web app ready for **GitHub Pages** or any static web host.

## Included Files
- \`index.html\` — Home menu linking to **Create New Video** and **Library**
- \`create-video.html\` — Upload screenshots, choose **Auto** or **Command** mode, and click **Start Making Video**
- \`library.html\` — Persistent browser Library to watch, download, and delete all made videos
- \`styles.css\` — Shared dark studio layout
- \`studio.js\` — IndexedDB video library, Canvas animation engine, and MediaRecorder video export

## How to Upload to GitHub Pages
1. Create a new GitHub repository and upload all 6 files above to the root folder.
2. Open **Settings → Pages** in GitHub.
3. Under **Source**, choose your main branch and click **Save**.
4. Open the live URL to create tutorial videos and view your Library on any device.

*Note: Static HTML files never store private API keys. For cloud AI screenshot analysis and studio-grade AI voiceover generation, deploy the full server-backed repository with your API key configured on the server.*
`;

export function getMultiPageAppFiles(): GeneratedAppFile[] {
  return [
    {
      name: 'index.html',
      description: 'Home dashboard linking to Create New Video and Video Library.',
      mimeType: 'text/html;charset=utf-8',
      content: INDEX_HTML,
    },
    {
      name: 'create-video.html',
      description: 'Upload screenshots, pick Auto or Command mode, and click Start Making Video.',
      mimeType: 'text/html;charset=utf-8',
      content: CREATE_HTML,
    },
    {
      name: 'library.html',
      description: 'Browse, watch, download, and manage every generated video stored in the browser.',
      mimeType: 'text/html;charset=utf-8',
      content: LIBRARY_HTML,
    },
    {
      name: 'styles.css',
      description: 'Shared responsive dark studio styling across all pages.',
      mimeType: 'text/css;charset=utf-8',
      content: SHARED_CSS,
    },
    {
      name: 'studio.js',
      description: 'IndexedDB video library, animated tutorial renderer, and video exporter.',
      mimeType: 'text/javascript;charset=utf-8',
      content: SHARED_JS,
    },
    {
      name: 'README.md',
      description: 'Quick 4-step instructions to upload and publish on GitHub Pages.',
      mimeType: 'text/markdown;charset=utf-8',
      content: README_MD,
    },
  ];
}
