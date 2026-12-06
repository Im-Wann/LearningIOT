// Workbench Simulator ala Wokwi: tambah komponen bebas, geser komponen, klik pin-ke-pin untuk pasang kabel, dan eksekusi di Mora.

window.BelajarWorkbench = (function () {
  const BOARD_ID = '__board__';
  const VIEW_W = 780;
  const VIEW_H = 480;

  let projects = [];
  let activeProject = null;
  let activeBoard = 'ESP32';
  let boardPos = { x: 42, y: 56, rotate: 0 };
  let zoomLevel = 1;
  let cam = { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
  let parts = [];
  let wires = [];
  let buttonPressed = {};
  let selectedPartId = null;
  let selectedWireIdx = -1;
  let wiringFrom = null;
  let pointerPos = { x: 0, y: 0 };
  let draggingPart = null;
  let draggingBoard = false;
  let dragOffset = { x: 0, y: 0 };
  let panning = false;
  let panMoved = false;
  let panStartClient = { x: 0, y: 0 };
  let panStartCam = { x: 0, y: 0 };
  let activePins = {};
  let litLeds = [];
  let activeBuzzers = [];
  let activeRelays = [];
  let servoAngle = 0;
  let oledText = 'Siap';
  let pirMotion = false;
  let soundEnabled = true;
  let audioCtx = null;
  let activeOsc = null;
  let activeGain = null;
  let currentMa = 0;
  let isRunning = false;
  let playbackTimer = null;
  let partCounter = 10;
  let projectSelectApi = null;
  let boardSelectApi = null;
  let codeEditorApi = null;
  let editorTab = 'code';

  // Sintesis suara piezo buzzer nyata menggunakan Web Audio API (tanpa berkas mp3 eksternal).
  function ensureAudio() {
    if (!soundEnabled) {
      return null;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      return null;
    }
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function startBuzzerSound(freq) {
    if (!soundEnabled) {
      stopBuzzerSound();
      return;
    }
    const ctx = ensureAudio();
    if (!ctx) {
      return;
    }
    const safeFreq = Math.min(4000, Math.max(180, Number(freq) || 1000));
    if (activeOsc && activeGain) {
      activeOsc.frequency.setTargetAtTime(safeFreq, ctx.currentTime, 0.015);
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(safeFreq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.018);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    activeOsc = osc;
    activeGain = gain;
  }

  function stopBuzzerSound() {
    if (activeOsc && activeGain && audioCtx) {
      try {
        const now = audioCtx.currentTime;
        activeGain.gain.cancelScheduledValues(now);
        activeGain.gain.linearRampToValueAtTime(0.0001, now + 0.02);
        const oscRef = activeOsc;
        setTimeout(() => {
          try {
            oscRef.stop();
            oscRef.disconnect();
          } catch (_e) {}
        }, 30);
      } catch (_e) {}
    }
    activeOsc = null;
    activeGain = null;
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function boardPrefix() {
    return window.WokwiParts.getBoardSpec(activeBoard).prefix;
  }

  function isBoardPinPrefix(pref) {
    return window.WokwiParts.BOARD_CATALOG.some((b) => b.prefix === pref);
  }

  function stopPlayback() {
    if (playbackTimer) {
      clearTimeout(playbackTimer);
      playbackTimer = null;
    }
    stopBuzzerSound();
    if (codeEditorApi) {
      codeEditorApi.setRunningLine(0);
    }
    isRunning = false;
    const runBtn = document.getElementById('btn-run-sim');
    const stopBtn = document.getElementById('btn-stop-sim');
    if (runBtn) {
      runBtn.disabled = false;
    }
    if (stopBtn) {
      stopBtn.disabled = true;
    }
  }

  function allPinCoords() {
    const map = {};
    window.WokwiParts.getBoardPins(activeBoard, boardPos).forEach((p) => {
      map[p.id] = p;
    });
    parts.forEach((part) => {
      window.WokwiParts.getPartPins(part).forEach((p) => {
        map[p.id] = p;
      });
    });
    return map;
  }

  function wireColorFor(w, isActive) {
    if (isActive) {
      return '#E86032';
    }
    const combo = `${w.from_pin} ${w.to_pin}`.toUpperCase();
    if (combo.includes('GND') || combo.includes(':C') || combo.includes(':-')) {
      return '#94A3B8';
    }
    if (combo.includes('3V3') || combo.includes('5V') || combo.includes('VCC')) {
      return '#EF4444';
    }
    if (combo.includes('TRIG') || combo.includes('ECHO') || combo.includes('DATA') || combo.includes('BTN') || combo.includes('SIG')) {
      return '#2DD4BF';
    }
    return '#F59E0B';
  }

  function isWireEnergized(w) {
    const checkSide = (pin) => {
      if (pin.endsWith(':3V3') || pin.endsWith(':5V')) {
        return true;
      }
      const segs = pin.split(':');
      if (segs.length === 2 && isBoardPinPrefix(segs[0])) {
        const key = segs[1].replace(/^D/, '');
        return Boolean(activePins[key]);
      }
      if (litLeds.includes(segs[0]) || activeBuzzers.includes(segs[0])) {
        return true;
      }
      return false;
    };
    return checkSide(w.from_pin) || checkSide(w.to_pin);
  }

  function stepOutFromPin(p, dist) {
    if (p.side === 'left') {
      return { x: p.x - dist, y: p.y };
    }
    if (p.side === 'right') {
      return { x: p.x + dist, y: p.y };
    }
    if (p.side === 'top') {
      return { x: p.x, y: p.y - dist };
    }
    return { x: p.x, y: p.y + dist };
  }

  function pinIdOwner(pinId) {
    const idx = pinId.indexOf(':');
    return idx >= 0 ? pinId.slice(0, idx) : pinId;
  }

  function simplifyOrthoPoints(rawPts) {
    const dedup = [];
    for (const pt of rawPts) {
      const prev = dedup[dedup.length - 1];
      if (!prev || prev.x !== pt.x || prev.y !== pt.y) {
        dedup.push({ x: Math.round(pt.x), y: Math.round(pt.y) });
      }
    }
    const clean = [];
    for (let i = 0; i < dedup.length; i += 1) {
      const p = dedup[i];
      if (clean.length >= 2) {
        const a = clean[clean.length - 2];
        const b = clean[clean.length - 1];
        const sameX = a.x === b.x && b.x === p.x && ((b.y - a.y) * (p.y - b.y) > 0);
        const sameY = a.y === b.y && b.y === p.y && ((b.x - a.x) * (p.x - b.x) > 0);
        if (sameX || sameY) {
          clean[clean.length - 1] = p;
          continue;
        }
      }
      clean.push(p);
    }
    return clean;
  }

  function segmentHitsRect(p1, p2, r) {
    const minX = Math.min(p1.x, p2.x);
    const maxX = Math.max(p1.x, p2.x);
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    if (p1.x === p2.x) {
      return p1.x > r.left && p1.x < r.right && maxY > r.top && minY < r.bottom;
    }
    if (p1.y === p2.y) {
      return p1.y > r.top && p1.y < r.bottom && maxX > r.left && minX < r.right;
    }
    return maxX > r.left && minX < r.right && maxY > r.top && minY < r.bottom;
  }

  function violatesSideDir(pin, nextPt) {
    if (!nextPt) {
      return false;
    }
    const dx = nextPt.x - pin.x;
    const dy = nextPt.y - pin.y;
    if (pin.side === 'top') {
      return dy > 0;
    }
    if (pin.side === 'bottom') {
      return dy < 0;
    }
    if (pin.side === 'left') {
      return dx > 0;
    }
    if (pin.side === 'right') {
      return dx < 0;
    }
    return false;
  }

  function getWireObstacles() {
    const b = window.WokwiParts.getBoardBounds(activeBoard, boardPos);
    const obs = [{
      owner: boardPrefix(),
      left: b.left - 4,
      top: b.top - 4,
      right: b.right + 4,
      bottom: b.bottom + 4
    }];
    parts.forEach((p) => {
      // Breadboard adalah alas papan rakit datar sehingga kabel boleh melintas di atasnya.
      if (p.kind === 'breadboard') {
        return;
      }
      const pb = window.WokwiParts.getPartBounds(p);
      obs.push({
        owner: p.id,
        left: pb.left - 4,
        top: pb.top - 4,
        right: pb.right + 4,
        bottom: pb.bottom + 4
      });
    });
    return obs;
  }

  function isStrictOutwardSeg(pin, otherPt) {
    if (!otherPt) {
      return false;
    }
    if (pin.side === 'top') {
      return otherPt.x === pin.x && otherPt.y < pin.y;
    }
    if (pin.side === 'bottom') {
      return otherPt.x === pin.x && otherPt.y > pin.y;
    }
    if (pin.side === 'left') {
      return otherPt.y === pin.y && otherPt.x < pin.x;
    }
    if (pin.side === 'right') {
      return otherPt.y === pin.y && otherPt.x > pin.x;
    }
    return false;
  }

  function scoreWirePoints(pts, a, b, obstacles) {
    if (pts.length < 2) {
      return 1e9;
    }
    let score = 0;
    if (violatesSideDir(a, pts[1])) {
      score += 80000;
    }
    if (violatesSideDir(b, pts[pts.length - 2])) {
      score += 80000;
    }

    const ownerA = pinIdOwner(a.id);
    const ownerB = pinIdOwner(b.id);
    const lastSegIdx = pts.length - 2;

    for (let i = 0; i <= lastSegIdx; i += 1) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      score += Math.abs(p2.x - p1.x) + Math.abs(p2.y - p1.y);

      if (i > 0) {
        const p0 = pts[i - 1];
        const dx1 = p1.x - p0.x;
        const dy1 = p1.y - p0.y;
        const dx2 = p2.x - p1.x;
        const dy2 = p2.y - p1.y;
        if (dx1 * dx2 + dy1 * dy2 < 0) {
          // Penalti sangat besar agar kabel tidak pernah berbalik 180 derajat menimpa dirinya sendiri.
          score += 120000;
        }
        score += 36;
      }

      for (const r of obstacles) {
        if (i === 0 && r.owner === ownerA && isStrictOutwardSeg(a, p2)) {
          continue;
        }
        if (i === lastSegIdx && r.owner === ownerB && isStrictOutwardSeg(b, p1)) {
          continue;
        }
        if (segmentHitsRect(p1, p2, r)) {
          score += 12000;
        }
      }
    }
    return score;
  }

  // Router kabel ortogonal sadar rintangan: menghindari papan ESP32, badan komponen, dan bebas garis balik di semua sudut rotasi.
  function buildWirePath(a, b, idx, obstacles) {
    const obs = obstacles || getWireObstacles();
    const bBounds = window.WokwiParts.getBoardBounds(activeBoard, boardPos);
    const lane = (idx % 4) * 10;
    const isBoardA = isBoardPinPrefix(pinIdOwner(a.id));
    const isBoardB = isBoardPinPrefix(pinIdOwner(b.id));
    const ownerA = pinIdOwner(a.id);
    const ownerB = pinIdOwner(b.id);
    const pointInsideOtherObs = (pt, selfOwner) => obs.some(
      (r) => r.owner !== selfOwner && pt.x > r.left && pt.x < r.right && pt.y > r.top && pt.y < r.bottom
    );
    const pickStub = (pin, isBoard, selfOwner) => {
      const base = (isBoard ? 24 : 16) + lane;
      const tryDists = [base, isBoard ? 18 : 10, 6];
      for (const d of tryDists) {
        const pt = stepOutFromPin(pin, d);
        if (!pointInsideOtherObs(pt, selfOwner)) {
          return pt;
        }
      }
      return stepOutFromPin(pin, 6);
    };
    const ao = pickStub(a, isBoardA, ownerA);
    const bo = pickStub(b, isBoardB, ownerB);

    const minY = Math.min(ao.y, bo.y, ...obs.map((r) => r.top)) - 14 - lane;
    const maxY = Math.max(ao.y, bo.y, ...obs.map((r) => r.bottom)) + 14 + lane;
    const minX = Math.min(ao.x, bo.x, ...obs.map((r) => r.left)) - 14 - lane;
    const maxX = Math.max(ao.x, bo.x, ...obs.map((r) => r.right)) + 14 + lane;

    const gutterX = [
      bBounds.right + 18 + lane,
      bBounds.left - 18 - lane,
      Math.round((ao.x + bo.x) / 2),
      minX,
      maxX
    ];
    const gutterY = [
      bBounds.top - 18 - lane,
      bBounds.bottom + 18 + lane,
      Math.round((ao.y + bo.y) / 2),
      minY,
      maxY
    ];

    const candidates = [
      [a, { x: b.x, y: a.y }, b],
      [a, { x: a.x, y: b.y }, b],
      [a, ao, { x: bo.x, y: ao.y }, bo, b],
      [a, ao, { x: ao.x, y: bo.y }, bo, b]
    ];

    gutterX.forEach((gx) => {
      candidates.push([a, ao, { x: gx, y: ao.y }, { x: gx, y: bo.y }, bo, b]);
    });
    gutterY.forEach((gy) => {
      candidates.push([a, ao, { x: ao.x, y: gy }, { x: bo.x, y: gy }, bo, b]);
    });

    let bestPts = simplifyOrthoPoints(candidates[2]);
    let bestScore = Infinity;
    for (const raw of candidates) {
      const pts = simplifyOrthoPoints(raw);
      const sc = scoreWirePoints(pts, a, b, obs);
      if (sc < bestScore) {
        bestScore = sc;
        bestPts = pts;
      }
    }

    return bestPts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
  }

  function updateDiagramJson() {
    const pre = document.getElementById('diagram-json-view');
    if (!pre) {
      return;
    }
    const data = {
      version: 1,
      board: activeBoard,
      board_pos: { x: boardPos.x, y: boardPos.y, rotate: boardPos.rotate },
      parts: parts.map((p) => ({
        id: p.id,
        type: p.kind,
        label: p.label,
        x: p.x,
        y: p.y,
        rotate: p.rotate || 0
      })),
      connections: wires.map((w) => [w.from_pin, w.to_pin])
    };
    pre.textContent = JSON.stringify(data, null, 2);
  }

  function syncContextualControls() {
    const hasDist = parts.some((p) => p.kind === 'hc-sr04');
    const hasTemp = parts.some((p) => p.kind === 'dht22');
    const hasPot = parts.some((p) => p.kind === 'pot');
    const hasPir = parts.some((p) => p.kind === 'pir');
    const hasLdr = parts.some((p) => p.kind === 'ldr');

    document.getElementById('ctrl-distance-wrap').hidden = !hasDist;
    document.getElementById('ctrl-temp-wrap').hidden = !hasTemp;
    document.getElementById('ctrl-pot-wrap').hidden = !hasPot;
    document.getElementById('ctrl-pir-wrap').hidden = !hasPir;
    document.getElementById('ctrl-ldr-wrap').hidden = !hasLdr;

    const delBtn = document.getElementById('btn-delete-selected');
    const autoBtn = document.getElementById('btn-auto-wire');
    const rotBtn = document.getElementById('btn-rotate-selected');
    const isBoardSel = selectedPartId === BOARD_ID;
    const selPart = isBoardSel ? null : parts.find((p) => p.id === selectedPartId);
    delBtn.disabled = !selPart && selectedWireIdx < 0;
    autoBtn.disabled = !selPart || selPart.kind === 'breadboard';
    if (rotBtn) {
      rotBtn.disabled = !isBoardSel && !selPart;
    }

    const selInfo = document.getElementById('canvas-selection-info');
    const hudGuide = document.getElementById('canvas-hud-guide');
    const zoomResetBtn = document.getElementById('btn-reset-view');
    if (zoomResetBtn) {
      zoomResetBtn.textContent = `${Math.round(zoomLevel * 100)}%`;
    }
    if (wiringFrom) {
      selInfo.textContent = `Kabel: ${wiringFrom}`;
      if (hudGuide) {
        hudGuide.textContent = `Menyambung dari ${wiringFrom} -> klik pin tujuan (Esc batal)`;
      }
    } else if (isBoardSel) {
      selInfo.textContent = `${activeBoard} (${boardPos.rotate} deg)`;
      if (hudGuide) {
        hudGuide.textContent = `${activeBoard} terpilih · Panah: geser · R: putar 90°`;
      }
    } else if (selPart) {
      selInfo.textContent = `${selPart.label} (${selPart.rotate || 0} deg)`;
      if (hudGuide) {
        hudGuide.textContent = `${selPart.label} terpilih · Panah: geser · R: putar · Del: hapus`;
      }
    } else if (selectedWireIdx >= 0 && wires[selectedWireIdx]) {
      const w = wires[selectedWireIdx];
      selInfo.textContent = `${w.from_pin} -> ${w.to_pin}`;
      if (hudGuide) {
        hudGuide.textContent = 'Kabel terpilih · Tekan Del atau Hapus untuk melepas';
      }
    } else {
      selInfo.textContent = '';
      if (hudGuide) {
        hudGuide.textContent = 'Klik pin kuning untuk pasang kabel · Seret papan atau tekan R untuk putar';
      }
    }
  }

  function renderCanvas() {
    const host = document.getElementById('circuit-canvas');
    const pinMap = allPinCoords();
    const state = {
      selectedPartId,
      wiringFrom,
      litLeds,
      activeBuzzers,
      activeRelays,
      servoAngle,
      oledText,
      pirMotion,
      buttonPressed,
      distanceCm: Number(document.getElementById('slider-distance').value),
      tempC: Number(document.getElementById('slider-temp').value),
      potValue: Number(document.getElementById('slider-pot').value),
      lightPct: Number(document.getElementById('slider-ldr').value)
    };

    const wireObstacles = getWireObstacles();
    const wireNodes = wires.map((w, idx) => {
      const a = pinMap[w.from_pin];
      const b = pinMap[w.to_pin];
      if (!a || !b) {
        return '';
      }
      const energized = isWireEnergized(w);
      const selected = idx === selectedWireIdx;
      const stroke = selected ? '#FFFFFF' : wireColorFor(w, energized);
      const pathD = buildWirePath(a, b, idx, wireObstacles);
      return `
        <g class="wire-group" data-wire-idx="${idx}" role="button" tabindex="0" aria-label="Kabel ${w.from_pin} ke ${w.to_pin}">
          <path d="${pathD}" fill="none" stroke="transparent" stroke-width="14" stroke-linejoin="round"/>
          <path d="${pathD}" fill="none" stroke="#0F0E0D" stroke-width="${selected ? 7 : 6}" stroke-linejoin="round" stroke-linecap="round"/>
          <path d="${pathD}" fill="none" stroke="${stroke}" stroke-width="${selected ? 4 : 3.2}" stroke-linejoin="round" stroke-linecap="round" class="${energized ? 'flow-path' : ''}"/>
          <circle cx="${a.x}" cy="${a.y}" r="3.4" fill="${stroke}" stroke="#0F0E0D" stroke-width="1"/>
          <circle cx="${b.x}" cy="${b.y}" r="3.4" fill="${stroke}" stroke="#0F0E0D" stroke-width="1"/>
        </g>
      `;
    }).join('');

    let previewWire = '';
    if (wiringFrom && pinMap[wiringFrom]) {
      const start = pinMap[wiringFrom];
      previewWire = `<line x1="${start.x}" y1="${start.y}" x2="${pointerPos.x}" y2="${pointerPos.y}" stroke="#E86032" stroke-width="2.5" stroke-dasharray="6 4" pointer-events="none"/>`;
    }

    const breadboardsSvg = parts
      .filter((p) => p.kind === 'breadboard')
      .map((p) => window.WokwiParts.renderPartSvg(p, state))
      .join('');
    const partsSvg = parts
      .filter((p) => p.kind !== 'breadboard')
      .map((p) => window.WokwiParts.renderPartSvg(p, state))
      .join('');

    const savedScrollY = window.scrollY;
    host.innerHTML = `
      <svg id="wokwi-svg" class="wokwi-svg${panning ? ' is-panning' : ''}" viewBox="${cam.x} ${cam.y} ${cam.w} ${cam.h}" preserveAspectRatio="xMidYMid meet" role="application" aria-label="Kanvas sirkuit interaktif ${escapeHtml(activeBoard)}">
        <defs>
          <pattern id="canvas-dots" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.08)"/>
          </pattern>
        </defs>
        <rect id="canvas-bg-rect" x="${cam.x - 1200}" y="${cam.y - 1200}" width="${cam.w + 2400}" height="${cam.h + 2400}" fill="var(--canvas-bg)"/>
        <rect x="${cam.x - 1200}" y="${cam.y - 1200}" width="${cam.w + 2400}" height="${cam.h + 2400}" fill="url(#canvas-dots)" pointer-events="none"/>
        <g id="breadboards-layer">${breadboardsSvg}</g>
        ${window.WokwiParts.renderBoardSvg(activeBoard, activePins, wiringFrom, boardPos, selectedPartId === BOARD_ID)}
        <g id="wires-layer">${wireNodes}${previewWire}</g>
        <g id="parts-layer">${partsSvg}</g>
        <g id="pin-tooltip" class="pin-tooltip" hidden pointer-events="none">
          <rect id="pin-tooltip-bg" x="0" y="0" width="90" height="24" rx="3" fill="#FFFFFF" stroke="#2F6B3F" stroke-width="1.6"/>
          <text id="pin-tooltip-text" x="8" y="16" fill="#181614" font-family="Consolas, monospace" font-size="12" font-weight="700"></text>
        </g>
      </svg>
    `;
    if (window.scrollY !== savedScrollY) {
      window.scrollTo(0, savedScrollY);
    }

    attachSvgEvents();
    updateDiagramJson();
    syncContextualControls();
    updateLineNumbers();
  }

  function svgPoint(svg, clientX, clientY) {
    const ctm = svg.getScreenCTM();
    if (ctm && typeof svg.createSVGPoint === 'function') {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const mapped = pt.matrixTransform(ctm.inverse());
      return { x: Math.round(mapped.x), y: Math.round(mapped.y) };
    }
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round(cam.x + ((clientX - rect.left) / rect.width) * cam.w),
      y: Math.round(cam.y + ((clientY - rect.top) / rect.height) * cam.h)
    };
  }

  function showPinTooltip(svg, pinId, clientEl) {
    const tip = svg.querySelector('#pin-tooltip');
    const bg = svg.querySelector('#pin-tooltip-bg');
    const txt = svg.querySelector('#pin-tooltip-text');
    const pinMap = allPinCoords();
    const pt = pinMap[pinId];
    if (!tip || !pt) {
      return;
    }
    txt.textContent = pinId;
    const width = Math.max(66, pinId.length * 8 + 18);
    bg.setAttribute('width', String(width));
    const tx = Math.min(cam.x + cam.w - width - 8, Math.max(cam.x + 8, pt.x - width / 2));
    const ty = Math.max(cam.y + 8, pt.y - 34);
    tip.setAttribute('transform', `translate(${tx}, ${ty})`);
    tip.removeAttribute('hidden');
  }

  function hidePinTooltip(svg) {
    const tip = svg.querySelector('#pin-tooltip');
    if (tip) {
      tip.setAttribute('hidden', '');
    }
  }

  function handlePinClick(pinId) {
    selectedWireIdx = -1;
    if (!wiringFrom) {
      wiringFrom = pinId;
      renderCanvas();
      return;
    }
    if (wiringFrom === pinId) {
      wiringFrom = null;
      renderCanvas();
      return;
    }
    const exists = wires.some(
      (w) => (w.from_pin === wiringFrom && w.to_pin === pinId) || (w.from_pin === pinId && w.to_pin === wiringFrom)
    );
    if (!exists) {
      wires.push({ from_pin: wiringFrom, to_pin: pinId, color: 'signal' });
    }
    wiringFrom = null;
    renderCanvas();
  }

  function attachSvgEvents() {
    const svg = document.getElementById('wokwi-svg');
    if (!svg) {
      return;
    }

    svg.querySelectorAll('.pin-group').forEach((g) => {
      const pid = g.dataset.pinId;
      g.addEventListener('pointerenter', () => showPinTooltip(svg, pid, g));
      g.addEventListener('focus', () => showPinTooltip(svg, pid, g));
      g.addEventListener('pointerleave', () => hidePinTooltip(svg));
      g.addEventListener('blur', () => hidePinTooltip(svg));
      // Cegah browser menggeser scrollbar saat klik pin dengan mouse/sentuhan.
      g.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      g.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        handlePinClick(pid);
      });
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handlePinClick(pid);
        }
      });
    });

    svg.querySelectorAll('.part-button-cap').forEach((cap) => {
      cap.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      cap.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const bid = cap.dataset.toggleBtn;
        buttonPressed[bid] = !buttonPressed[bid];
        renderCanvas();
        if (isRunning) {
          runSimulation();
        }
      });
    });

    svg.querySelectorAll('.part-pir-dome').forEach((dome) => {
      dome.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      dome.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        pirMotion = !pirMotion;
        const pirBtn = document.getElementById('btn-toggle-pir');
        if (pirBtn) {
          pirBtn.setAttribute('aria-pressed', String(pirMotion));
          pirBtn.textContent = pirMotion ? 'Sensor PIR: Ada Gerakan (HIGH)' : 'Sensor PIR: Diam (LOW)';
        }
        renderCanvas();
      });
    });

    function blurActiveInput() {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
        active.blur();
      }
    }

    const boardNode = svg.querySelector('[data-board-node="1"]');
    if (boardNode) {
      boardNode.addEventListener('pointerdown', (ev) => {
        if (ev.target.closest('.pin-group')) {
          return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        blurActiveInput();
        selectedPartId = BOARD_ID;
        selectedWireIdx = -1;
        draggingBoard = true;
        draggingPart = null;
        panning = false;
        const pt = svgPoint(svg, ev.clientX, ev.clientY);
        dragOffset = { x: pt.x - boardPos.x, y: pt.y - boardPos.y };
        renderCanvas();
      });
    }

    svg.querySelectorAll('.part-node').forEach((node) => {
      const pid = node.dataset.partId;
      node.addEventListener('pointerdown', (ev) => {
        if (ev.target.closest('.pin-group') || ev.target.closest('.part-button-cap') || ev.target.closest('.part-pir-dome')) {
          return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        blurActiveInput();
        selectedPartId = pid;
        selectedWireIdx = -1;
        const p = parts.find((item) => item.id === pid);
        if (!p) {
          return;
        }
        const pt = svgPoint(svg, ev.clientX, ev.clientY);
        draggingPart = p;
        draggingBoard = false;
        panning = false;
        dragOffset = { x: pt.x - p.x, y: pt.y - p.y };
        renderCanvas();
      });
    });

    svg.addEventListener('pointerdown', (ev) => {
      if (ev.target === svg || ev.target.id === 'canvas-bg-rect') {
        ev.preventDefault();
        blurActiveInput();
        panning = true;
        panMoved = false;
        draggingPart = null;
        draggingBoard = false;
        panStartClient = { x: ev.clientX, y: ev.clientY };
        panStartCam = { x: cam.x, y: cam.y };
        svg.classList.add('is-panning');
      }
    });

    svg.querySelectorAll('.wire-group').forEach((wg) => {
      const wIdx = Number(wg.dataset.wireIdx);
      wg.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      wg.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        selectedWireIdx = wIdx;
        selectedPartId = null;
        wiringFrom = null;
        renderCanvas();
      });
      wg.addEventListener('keydown', (ev) => {
        if (ev.key === 'Delete' || ev.key === 'Backspace') {
          wires.splice(wIdx, 1);
          selectedWireIdx = -1;
          renderCanvas();
        }
      });
    });
  }

  function keepBoxInView(targetPos, bounds) {
    const minLeft = cam.x + 20;
    const minTop = cam.y + 48;
    const maxRight = cam.x + cam.w - 20;
    const maxBottom = cam.y + cam.h - 20;
    if (bounds.left < minLeft) {
      targetPos.x += Math.round(minLeft - bounds.left);
    } else if (bounds.right > maxRight) {
      targetPos.x -= Math.round(bounds.right - maxRight);
    }
    if (bounds.top < minTop) {
      targetPos.y += Math.round(minTop - bounds.top);
    } else if (bounds.bottom > maxBottom) {
      targetPos.y -= Math.round(bounds.bottom - maxBottom);
    }
  }

  function rotateSelected() {
    if (selectedPartId === BOARD_ID || !selectedPartId) {
      selectedPartId = BOARD_ID;
      selectedWireIdx = -1;
      boardPos.rotate = window.WokwiParts.normalizeRotation(boardPos.rotate + 90);
      keepBoxInView(boardPos, window.WokwiParts.getBoardBounds(activeBoard, boardPos));
      renderCanvas();
      return;
    }
    const p = parts.find((item) => item.id === selectedPartId);
    if (!p) {
      return;
    }
    p.rotate = window.WokwiParts.normalizeRotation((p.rotate || 0) + 90);
    keepBoxInView(p, window.WokwiParts.getPartBounds(p));
    renderCanvas();
  }

  function nudgeSelected(dx, dy) {
    if (selectedPartId === BOARD_ID) {
      boardPos.x = Math.max(-220, Math.min(920, boardPos.x + dx));
      boardPos.y = Math.max(-180, Math.min(620, boardPos.y + dy));
      renderCanvas();
      return true;
    }
    const p = parts.find((item) => item.id === selectedPartId);
    if (p) {
      p.x = Math.max(-260, Math.min(1080, p.x + dx));
      p.y = Math.max(-180, Math.min(720, p.y + dy));
      renderCanvas();
      return true;
    }
    // Jika tidak ada objek dipilih, tombol panah menggeser kamera kanvas dengan luwes.
    cam.x = Math.max(-360, Math.min(480, cam.x + dx * 2));
    cam.y = Math.max(-260, Math.min(340, cam.y + dy * 2));
    renderCanvas();
    return true;
  }

  function setZoom(nextZoom) {
    const clamped = Math.max(0.65, Math.min(1.85, Math.round(nextZoom * 100) / 100));
    const centerX = cam.x + cam.w / 2;
    const centerY = cam.y + cam.h / 2;
    zoomLevel = clamped;
    cam.w = Math.round(VIEW_W / zoomLevel);
    cam.h = Math.round(VIEW_H / zoomLevel);
    cam.x = Math.round(centerX - cam.w / 2);
    cam.y = Math.round(centerY - cam.h / 2);
    renderCanvas();
  }

  function resetCanvasView() {
    zoomLevel = 1;
    cam = { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
    boardPos = { ...window.WokwiParts.BOARD_DEFAULT_POS };
    renderCanvas();
  }

  function addComponent(kind, color, dropX, dropY) {
    partCounter += 1;
    const foundSpec = window.WokwiParts.KIT_CATALOG.find(
      (k) => k.kind === kind && (k.color === (color || 'standard') || k.kind !== 'led')
    );
    const baseLabel = foundSpec ? foundSpec.label : kind;
    const idMap = {
      'hc-sr04': 'sr',
      resistor: 'res',
      button: 'btn',
      buzzer: 'bz',
      'rgb-led': 'rgb',
      switch: 'sw',
      servo: 'srv',
      oled: 'oled',
      relay: 'rel',
      pir: 'pir',
      ldr: 'ldr',
      breadboard: 'bb'
    };
    const idPrefix = idMap[kind] || kind;
    const newId = `${idPrefix}${partCounter}`;
    const offset = (parts.length % 5) * 44;
    const px = typeof dropX === 'number' ? Math.round(dropX - 32) : (cam.x + 280 + (parts.length % 3) * 120);
    const py = typeof dropY === 'number' ? Math.round(dropY - 32) : (cam.y + 64 + offset);
    const newPart = {
      id: newId,
      kind,
      label: `${baseLabel} ${partCounter - 10}`,
      x: px,
      y: py,
      rotate: 0,
      color: color || 'standard'
    };
    parts.push(newPart);
    selectedPartId = newId;
    selectedWireIdx = -1;
    wiringFrom = null;
    const addMenu = document.getElementById('add-part-menu');
    if (addMenu) {
      addMenu.hidden = true;
    }
    const addBtn = document.getElementById('btn-add-part');
    if (addBtn) {
      addBtn.setAttribute('aria-expanded', 'false');
    }
    renderCanvas();
  }

  function nextFreeGpio() {
    const spec = window.WokwiParts.getBoardSpec(activeBoard);
    const allPins = spec.rightPins.concat(spec.leftPins);
    const preferred = ['D2', 'D4', 'D5', 'D18', 'D19', 'D3', 'D6', 'D7', 'D8', 'D9', 'D10', 'D15', 'D13'];
    const used = new Set(wires.flatMap((w) => [w.from_pin, w.to_pin]));
    for (const pin of preferred) {
      if (allPins.includes(pin) && !used.has(`${spec.prefix}:${pin}`)) {
        return `${spec.prefix}:${pin}`;
      }
    }
    return `${spec.prefix}:D2`;
  }

  function autoWireSelected() {
    const p = parts.find((item) => item.id === selectedPartId);
    if (!p) {
      return;
    }
    const prefix = boardPrefix();
    const gnd = `${prefix}:GND2`;
    const pwr = activeBoard === 'Arduino Uno' ? 'uno:5V' : 'esp:3V3';

    if (p.kind === 'led') {
      const gpio = nextFreeGpio();
      // Tambah resistor 220 Ohm otomatis agar aman bagi pemula.
      partCounter += 1;
      const resId = `res${partCounter}`;
      parts.push({
        id: resId,
        kind: 'resistor',
        label: 'Resistor 220',
        x: Math.max(245, p.x - 106),
        y: p.y + 28,
        color: 'standard'
      });
      wires.push({ from_pin: gpio, to_pin: `${resId}:1`, color: 'signal' });
      wires.push({ from_pin: `${resId}:2`, to_pin: `${p.id}:A`, color: 'signal' });
      wires.push({ from_pin: `${p.id}:C`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'buzzer') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: gpio, to_pin: `${p.id}:+`, color: 'signal' });
      wires.push({ from_pin: `${p.id}:-`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'button') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: gpio, to_pin: `${p.id}:1`, color: 'input' });
      wires.push({ from_pin: `${p.id}:2`, to_pin: pwr, color: 'power' });
    } else if (p.kind === 'dht22') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: gpio, to_pin: `${p.id}:DATA`, color: 'input' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'hc-sr04') {
      const g1 = nextFreeGpio();
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: g1, to_pin: `${p.id}:TRIG`, color: 'input' });
      const g2 = nextFreeGpio();
      wires.push({ from_pin: g2, to_pin: `${p.id}:ECHO`, color: 'input' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'pot') {
      const sigPin = activeBoard === 'Arduino Uno' ? 'uno:A0' : `${prefix}:D34`;
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: sigPin, to_pin: `${p.id}:SIG`, color: 'input' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'rgb-led') {
      const gR = nextFreeGpio();
      wires.push({ from_pin: gR, to_pin: `${p.id}:R`, color: 'signal' });
      const gG = nextFreeGpio();
      wires.push({ from_pin: gG, to_pin: `${p.id}:G`, color: 'signal' });
      const gB = nextFreeGpio();
      wires.push({ from_pin: gB, to_pin: `${p.id}:B`, color: 'signal' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'switch') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: gpio, to_pin: `${p.id}:1`, color: 'input' });
      wires.push({ from_pin: `${p.id}:2`, to_pin: pwr, color: 'power' });
    } else if (p.kind === 'servo') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: gpio, to_pin: `${p.id}:SIG`, color: 'signal' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'oled') {
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
      wires.push({ from_pin: `${prefix}:D22`, to_pin: `${p.id}:SCL`, color: 'input' });
      wires.push({ from_pin: `${prefix}:D21`, to_pin: `${p.id}:SDA`, color: 'input' });
    } else if (p.kind === 'relay') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: gpio, to_pin: `${p.id}:IN`, color: 'signal' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'pir') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: pwr, to_pin: `${p.id}:VCC`, color: 'power' });
      wires.push({ from_pin: gpio, to_pin: `${p.id}:OUT`, color: 'input' });
      wires.push({ from_pin: `${p.id}:GND`, to_pin: gnd, color: 'ground' });
    } else if (p.kind === 'ldr') {
      const gpio = nextFreeGpio();
      wires.push({ from_pin: gpio, to_pin: `${p.id}:1`, color: 'input' });
      wires.push({ from_pin: `${p.id}:2`, to_pin: gnd, color: 'ground' });
    }
    renderCanvas();
  }

  function deleteSelected() {
    if (selectedWireIdx >= 0) {
      wires.splice(selectedWireIdx, 1);
      selectedWireIdx = -1;
      renderCanvas();
      return;
    }
    if (selectedPartId && selectedPartId !== BOARD_ID) {
      const removed = selectedPartId;
      parts = parts.filter((p) => p.id !== removed);
      wires = wires.filter((w) => !w.from_pin.startsWith(`${removed}:`) && !w.to_pin.startsWith(`${removed}:`));
      delete buttonPressed[removed];
      selectedPartId = null;
      renderCanvas();
    }
  }

  function updateLineNumbers() {
    if (codeEditorApi) {
      codeEditorApi.refresh();
      return;
    }
    const editor = document.getElementById('code-editor');
    const gutter = document.getElementById('code-gutter');
    if (!editor || !gutter) {
      return;
    }
    const lineCount = Math.max(1, editor.value.split('\n').length);
    let nums = '';
    for (let i = 1; i <= lineCount; i += 1) {
      nums += `${i}\n`;
    }
    gutter.textContent = nums;
  }

  function appendSerial(text) {
    const out = document.getElementById('serial-output');
    const emptyMsg = out.querySelector('.serial-empty');
    if (emptyMsg) {
      emptyMsg.remove();
    }
    const p = document.createElement('p');
    p.className = 'serial-line';
    p.textContent = `> ${text}`;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  }

  function clearSerial() {
    const out = document.getElementById('serial-output');
    out.innerHTML = '<p class="serial-empty">Belum ada pesan. Tekan Jalankan untuk melihat keluaran Serial Monitor dari Mora.</p>';
  }

  function renderHints(activeLine) {
    const list = document.getElementById('code-hints-list');
    if (!activeProject || !activeProject.hints.length) {
      list.innerHTML = '<li>Tambahkan komponen dengan tombol + Tambah Komponen, sambungkan pin, lalu tekan Jalankan.</li>';
      return;
    }
    list.innerHTML = activeProject.hints.map((h) => `
      <li class="${h.line === activeLine ? 'is-running' : ''}">
        <code>Baris ${h.line}</code>: ${escapeHtml(h.meaning)}
      </li>
    `).join('');
  }

  function remapBoardWires(newBoard) {
    const targetSpec = window.WokwiParts.getBoardSpec(newBoard);
    const validPins = new Set(targetSpec.leftPins.concat(targetSpec.rightPins));
    const remapPin = (pinId) => {
      const segs = pinId.split(':');
      if (segs.length !== 2 || !isBoardPinPrefix(segs[0])) {
        return pinId;
      }
      let p = segs[1];
      if (!validPins.has(p)) {
        if (p.startsWith('GND')) {
          p = 'GND2';
        } else if (p === 'D19' && validPins.has('D9')) {
          p = 'D9';
        } else if (p === 'D18' && validPins.has('D6')) {
          p = 'D6';
        } else if (p === 'D15' && validPins.has('D7')) {
          p = 'D7';
        } else if (validPins.has('D2')) {
          p = 'D2';
        }
      }
      return `${targetSpec.prefix}:${p}`;
    };
    wires = wires.map((w) => ({
      ...w,
      from_pin: remapPin(w.from_pin),
      to_pin: remapPin(w.to_pin)
    }));
  }

  function setBoard(boardId) {
    const spec = window.WokwiParts.getBoardSpec(boardId);
    activeBoard = spec.id;
    remapBoardWires(activeBoard);
    if (boardSelectApi) {
      boardSelectApi.setValue(activeBoard);
    }
    renderCanvas();
  }

  function loadSavedProject(saved) {
    stopPlayback();
    activeProject = {
      id: saved.id,
      title: saved.title,
      board: saved.board,
      summary: saved.notes || '',
      code: saved.code,
      hints: []
    };
    activeBoard = window.WokwiParts.getBoardSpec(saved.board).id;
    boardPos = { ...(saved.boardPos || window.WokwiParts.BOARD_DEFAULT_POS) };
    zoomLevel = 1;
    cam = { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
    parts = (saved.parts || []).map((p) => ({ rotate: 0, ...p }));
    for (const { id } of parts) {
      const suffix = id.match(/\d{1,6}$/)?.[0];
      if (suffix) partCounter = Math.max(partCounter, Number(suffix));
    }
    wires = (saved.wires || []).map((w) => ({ ...w }));
    buttonPressed = {};
    selectedPartId = null;
    selectedWireIdx = -1;
    wiringFrom = null;
    activePins = {};
    litLeds = [];
    activeBuzzers = [];
    currentMa = 0;

    if (boardSelectApi) {
      boardSelectApi.setValue(activeBoard);
    }
    document.getElementById('code-editor').value = saved.code;
    document.getElementById('sim-error-box').hidden = true;
    document.getElementById('sim-warning-box').hidden = true;
    document.getElementById('step-explainer-text').textContent = `"${saved.title}" siap dijalankan.`;

    clearSerial();
    renderHints(0);
    renderCanvas();
  }

  function getSnapshot() {
    return {
      board: activeBoard,
      boardPos: { x: Math.round(boardPos.x), y: Math.round(boardPos.y), rotate: boardPos.rotate },
      code: document.getElementById('code-editor').value,
      parts: parts.map((p) => ({
        id: p.id,
        kind: p.kind,
        label: p.label,
        x: Math.round(p.x),
        y: Math.round(p.y),
        rotate: p.rotate || 0,
        color: p.color || 'standard'
      })),
      wires: wires.map((w) => ({
        from_pin: w.from_pin,
        to_pin: w.to_pin,
        color: w.color || 'signal'
      }))
    };
  }

  function selectProject(projectId) {
    stopPlayback();
    const found = projects.find((p) => p.id === projectId) || projects[0];
    if (!found) {
      return;
    }
    activeProject = found;
    activeBoard = found.board || 'ESP32';
    boardPos = { ...window.WokwiParts.BOARD_DEFAULT_POS };
    zoomLevel = 1;
    cam = { x: 0, y: 0, w: VIEW_W, h: VIEW_H };
    parts = found.parts.map((p) => ({ rotate: 0, ...p }));
    wires = found.wires.map((w) => ({ ...w }));
    buttonPressed = {};
    selectedPartId = null;
    selectedWireIdx = -1;
    wiringFrom = null;
    activePins = {};
    litLeds = [];
    activeBuzzers = [];
    currentMa = 0;

    if (boardSelectApi) {
      boardSelectApi.setValue(activeBoard);
    }
    if (projectSelectApi) {
      projectSelectApi.setValue(activeProject.id);
    }

    document.getElementById('code-editor').value = activeProject.code;
    document.getElementById('sim-error-box').hidden = true;
    document.getElementById('sim-warning-box').hidden = true;
    document.getElementById('step-explainer-text').textContent = 'Siap dijalankan di Mora.';

    clearSerial();
    renderHints(0);
    renderCanvas();
  }

  async function runSimulation() {
    stopPlayback();
    ensureAudio();

    const errBox = document.getElementById('sim-error-box');
    const warnBox = document.getElementById('sim-warning-box');
    errBox.hidden = true;
    warnBox.hidden = true;

    const payload = {
      board: activeBoard,
      code: document.getElementById('code-editor').value,
      parts: parts.map((p) => ({ id: p.id, kind: p.kind, label: p.label, value: 0 })),
      wires: wires.map((w) => ({ from_pin: w.from_pin, to_pin: w.to_pin })),
      button_pressed: buttonPressed,
      distance_cm: Number(document.getElementById('slider-distance').value),
      temp_c: Number(document.getElementById('slider-temp').value),
      humidity_pct: Number(document.getElementById('slider-humidity').value),
      pot_value: Number(document.getElementById('slider-pot').value),
      pir_motion: pirMotion,
      light_pct: Number(document.getElementById('slider-ldr').value)
    };

    document.getElementById('step-explainer-text').textContent = 'Menghitung rangkaian dan kode di mesin Mora...';

    try {
      const resp = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();

      if (!data.ok) {
        errBox.textContent = data.error || 'Kode belum bisa dijalankan. Periksa penulisan setup() dan loop().';
        errBox.hidden = false;
        document.getElementById('step-explainer-text').textContent = 'Simulasi berhenti karena kesalahan kode.';
        return;
      }

      if (data.warnings && data.warnings.length > 0) {
        warnBox.textContent = `Catatan rangkaian: ${data.warnings.join(' | ')}`;
        warnBox.hidden = false;
      }

      clearSerial();
      isRunning = true;
      document.getElementById('btn-run-sim').disabled = true;
      document.getElementById('btn-stop-sim').disabled = false;

      let idx = 0;
      function playStep() {
        if (!isRunning || idx >= data.steps.length) {
          stopPlayback();
          document.getElementById('step-explainer-text').textContent =
            `Siklus selesai (${data.steps.length} langkah dihitung oleh ${data.engine}, arus akhir ${currentMa} mA).`;
          renderCanvas();
          return;
        }
        const st = data.steps[idx];
        activePins = st.pin_states || {};
        litLeds = st.lit_leds || [];
        activeBuzzers = st.active_buzzers || [];
        activeRelays = st.active_relays || [];
        servoAngle = st.servo_angle || 0;
        oledText = st.oled_text || oledText;
        currentMa = st.current_ma || 0;

        if (activeBuzzers.length > 0 && st.buzzer_freq > 0) {
          startBuzzerSound(st.buzzer_freq);
        } else {
          stopBuzzerSound();
        }

        document.getElementById('step-explainer-text').textContent =
          `Langkah ${st.step_index} (Baris ${st.line_number}, arus ${currentMa} mA): ${st.explanation}`;
        if (st.serial_line) {
          appendSerial(st.serial_line);
        }
        if (codeEditorApi) {
          codeEditorApi.setRunningLine(st.line_number);
        }
        renderHints(st.line_number);
        renderCanvas();

        idx += 1;
        const stepWait = Math.min(Math.max(st.delay_ms, 340), 1200);
        playbackTimer = setTimeout(playStep, stepWait);
      }
      playStep();
    } catch (err) {
      errBox.textContent = `Gagal terhubung ke server Mora: ${err.message}.`;
      errBox.hidden = false;
    }
  }

  function switchEditorTab(tabName) {
    editorTab = tabName;
    document.querySelectorAll('[data-ide-tab]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.ideTab === tabName));
    });
    document.getElementById('ide-panel-code').hidden = tabName !== 'code';
    document.getElementById('ide-panel-diagram').hidden = tabName !== 'diagram';
    document.getElementById('ide-panel-hints').hidden = tabName !== 'hints';
    if (tabName === 'diagram') {
      updateDiagramJson();
    }
  }

  function init(projectData) {
    projects = projectData || [];
    const projHost = document.getElementById('project-select-host');
    if (projHost && window.MoraUI) {
      projectSelectApi = window.MoraUI.createSelect(projHost, {
        id: 'project-select',
        ariaLabel: 'Pilih proyek latihan',
        options: projects.map((p) => ({ value: p.id, label: p.title, meta: p.level })),
        value: projects[0] ? projects[0].id : '',
        onChange: (val) => selectProject(val)
      });
    }

    const boardHost = document.getElementById('board-select-host');
    if (boardHost && window.MoraUI) {
      boardSelectApi = window.MoraUI.createSelect(boardHost, {
        id: 'board-select',
        ariaLabel: 'Pilih bentuk papan',
        options: window.WokwiParts.BOARD_CATALOG.map((b) => ({ value: b.id, label: b.name, meta: b.tag })),
        value: activeBoard,
        onChange: (val) => setBoard(val)
      });
    }

    if (window.MoraUI) {
      window.MoraUI.bindRanges(document.getElementById('view-simulator'));
    }

    document.querySelectorAll('[data-ide-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchEditorTab(btn.dataset.ideTab));
    });

    document.getElementById('btn-run-sim').addEventListener('click', runSimulation);
    document.getElementById('btn-stop-sim').addEventListener('click', () => {
      stopPlayback();
      activePins = {};
      litLeds = [];
      activeBuzzers = [];
      document.getElementById('step-explainer-text').textContent = 'Simulasi dihentikan.';
      renderCanvas();
    });

    // Sidebar visual ESP32 Kit (grid kartu bergambar SVG + kategori + pencarian + drag-and-drop).
    const ideRoot = document.getElementById('wokwi-ide');
    const kitSidebar = document.getElementById('kit-sidebar');
    const toggleKitBtn = document.getElementById('btn-toggle-kit');
    const closeKitBtn = document.getElementById('btn-close-kit');
    const kitGrid = document.getElementById('kit-sidebar-grid');
    const kitSearch = document.getElementById('kit-search');
    let activeKitGroup = 'Semua';

    function setKitOpen(open) {
      if (!kitSidebar || !ideRoot || !toggleKitBtn) {
        return;
      }
      kitSidebar.hidden = !open;
      ideRoot.classList.toggle('is-kit-closed', !open);
      toggleKitBtn.setAttribute('aria-expanded', String(open));
    }

    function renderKitSidebar() {
      if (!kitGrid || !window.WokwiParts) {
        return;
      }
      const query = (kitSearch ? kitSearch.value : '').trim().toLowerCase();
      const filtered = window.WokwiParts.KIT_CATALOG.filter((item) => {
        const matchGroup = activeKitGroup === 'Semua'
          || item.group === activeKitGroup;
        const matchText = !query || window.learningIotSearch(item.label, query) || item.kind.toLowerCase().includes(query);
        return matchGroup && matchText;
      });

      if (filtered.length === 0) {
        kitGrid.innerHTML = '<p class="kit-empty">Komponen tidak ditemukan. Hapus kata kunci pencarian.</p>';
        return;
      }

      kitGrid.innerHTML = filtered.map((item) => `
        <button type="button" class="kit-tile" draggable="true" data-kit-kind="${escapeHtml(item.kind)}" data-kit-color="${escapeHtml(item.color)}" title="Tarik ke kanvas atau klik untuk memasang ${escapeHtml(item.label)}">
          <span class="kit-tile-visual">${window.WokwiParts.renderKitThumbSvg(item)}</span>
          <span class="kit-tile-name">${escapeHtml(item.label)}</span>
        </button>
      `).join('');

      kitGrid.querySelectorAll('.kit-tile').forEach((tile) => {
        tile.addEventListener('dragstart', (ev) => {
          ev.dataTransfer.setData('application/x-belajariot-part', JSON.stringify({
            kind: tile.dataset.kitKind,
            color: tile.dataset.kitColor
          }));
          ev.dataTransfer.effectAllowed = 'copy';
        });
        tile.addEventListener('click', () => {
          addComponent(tile.dataset.kitKind, tile.dataset.kitColor);
        });
      });
    }

    if (toggleKitBtn) {
      toggleKitBtn.addEventListener('click', () => {
        setKitOpen(kitSidebar.hidden);
      });
    }
    if (closeKitBtn) {
      closeKitBtn.addEventListener('click', () => {
        setKitOpen(false);
        if (toggleKitBtn) {
          toggleKitBtn.focus();
        }
      });
    }
    if (kitSearch) {
      kitSearch.addEventListener('input', renderKitSidebar);
    }
    document.querySelectorAll('[data-kit-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKitGroup = btn.dataset.kitGroup;
        document.querySelectorAll('[data-kit-group]').forEach((other) => {
          other.setAttribute('aria-pressed', String(other === btn));
        });
        renderKitSidebar();
      });
    });

    // Drawer ESP32 Kit mulai tertutup agar ruang kiri (kode) dan kanan (kanvas ESP) lega sejak awal.
    setKitOpen(false);
    renderKitSidebar();

    const rotBtn = document.getElementById('btn-rotate-selected');
    if (rotBtn) {
      rotBtn.addEventListener('click', rotateSelected);
    }
    const resetViewBtn = document.getElementById('btn-reset-view');
    if (resetViewBtn) {
      resetViewBtn.addEventListener('click', resetCanvasView);
    }
    const zoomInBtn = document.getElementById('btn-zoom-in');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => setZoom(zoomLevel + 0.15));
    }
    const zoomOutBtn = document.getElementById('btn-zoom-out');
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => setZoom(zoomLevel - 0.15));
    }
    document.getElementById('btn-auto-wire').addEventListener('click', autoWireSelected);
    document.getElementById('btn-delete-selected').addEventListener('click', deleteSelected);
    document.getElementById('btn-clear-wires').addEventListener('click', () => {
      wires = [];
      selectedWireIdx = -1;
      wiringFrom = null;
      activePins = {};
      litLeds = [];
      activeBuzzers = [];
      renderCanvas();
    });

    document.getElementById('btn-reset-code').addEventListener('click', () => {
      if (activeProject) {
        document.getElementById('code-editor').value = activeProject.code;
        document.getElementById('sim-error-box').hidden = true;
        updateLineNumbers();
      }
    });

    document.getElementById('btn-clear-serial').addEventListener('click', clearSerial);
    if (window.MoraCodeEditor) {
      codeEditorApi = window.MoraCodeEditor.attach({
        textarea: document.getElementById('code-editor'),
        gutter: document.getElementById('code-gutter'),
        highlight: document.getElementById('code-highlight'),
        popup: document.getElementById('code-autocomplete'),
        statusBar: document.getElementById('code-status-bar'),
        onRun: runSimulation
      });
    }
    const suggestBtn = document.getElementById('btn-code-suggest');
    if (suggestBtn) {
      suggestBtn.addEventListener('click', () => {
        switchEditorTab('code');
        if (codeEditorApi) {
          codeEditorApi.openSuggestions();
        }
      });
    }

    document.getElementById('slider-distance').addEventListener('input', (ev) => {
      document.getElementById('val-distance').textContent = `${ev.target.value} cm`;
      renderCanvas();
    });

    document.getElementById('slider-temp').addEventListener('input', (ev) => {
      document.getElementById('val-temp').textContent = `${ev.target.value} C`;
      renderCanvas();
    });

    document.getElementById('slider-humidity').addEventListener('input', (ev) => {
      document.getElementById('val-humidity').textContent = `${ev.target.value}%`;
    });

    document.getElementById('slider-pot').addEventListener('input', (ev) => {
      document.getElementById('val-pot').textContent = ev.target.value;
      renderCanvas();
    });

    document.getElementById('slider-ldr').addEventListener('input', (ev) => {
      document.getElementById('val-ldr').textContent = `${ev.target.value}%`;
      renderCanvas();
    });

    const pirBtn = document.getElementById('btn-toggle-pir');
    if (pirBtn) {
      pirBtn.addEventListener('click', () => {
        pirMotion = !pirMotion;
        pirBtn.setAttribute('aria-pressed', String(pirMotion));
        pirBtn.textContent = pirMotion ? 'Sensor PIR: Ada Gerakan (HIGH)' : 'Sensor PIR: Diam (LOW)';
        renderCanvas();
      });
    }

    const soundBtn = document.getElementById('btn-sound-toggle');
    const soundLabel = document.getElementById('sound-toggle-label');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
        if (soundLabel) {
          soundLabel.textContent = soundEnabled ? 'Suara: Nyala' : 'Suara: Bisu';
        }
        if (!soundEnabled) {
          stopBuzzerSound();
        }
      });
    }

    const canvasHost = document.getElementById('circuit-canvas');
    if (canvasHost) {
      canvasHost.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        ev.dataTransfer.dropEffect = 'copy';
        canvasHost.classList.add('is-drop-target');
      });
      canvasHost.addEventListener('dragleave', () => {
        canvasHost.classList.remove('is-drop-target');
      });
      canvasHost.addEventListener('wheel', (ev) => {
        if (!ev.ctrlKey) {
          return;
        }
        ev.preventDefault();
        setZoom(zoomLevel + (ev.deltaY < 0 ? 0.12 : -0.12));
      }, { passive: false });
      canvasHost.addEventListener('drop', (ev) => {
        ev.preventDefault();
        canvasHost.classList.remove('is-drop-target');
        const raw = ev.dataTransfer.getData('application/x-belajariot-part');
        if (!raw) {
          return;
        }
        try {
          const parsed = JSON.parse(raw);
          const svg = document.getElementById('wokwi-svg');
          if (svg) {
            const pt = svgPoint(svg, ev.clientX, ev.clientY);
            addComponent(parsed.kind, parsed.color, pt.x, pt.y);
          } else {
            addComponent(parsed.kind, parsed.color);
          }
        } catch (_e) {}
      });
    }

    function finishPointerDrag() {
      if (panning && !panMoved) {
        selectedPartId = null;
        selectedWireIdx = -1;
        wiringFrom = null;
      }
      const hadActive = Boolean(draggingPart || draggingBoard || panning);
      draggingPart = null;
      draggingBoard = false;
      panning = false;
      if (hadActive) {
        renderCanvas();
      }
    }

    window.addEventListener('pointermove', (ev) => {
      if (!draggingBoard && !draggingPart && !panning && !wiringFrom) {
        return;
      }
      const svg = document.getElementById('wokwi-svg');
      if (!svg) {
        return;
      }
      const pt = svgPoint(svg, ev.clientX, ev.clientY);
      pointerPos = pt;
      if (draggingBoard) {
        boardPos.x = Math.max(-220, Math.min(920, Math.round(pt.x - dragOffset.x)));
        boardPos.y = Math.max(-180, Math.min(620, Math.round(pt.y - dragOffset.y)));
        renderCanvas();
      } else if (draggingPart) {
        let nextX = Math.max(-260, Math.min(1080, pt.x - dragOffset.x));
        let nextY = Math.max(-180, Math.min(720, pt.y - dragOffset.y));
        if (!ev.shiftKey) {
          const firstPin = window.WokwiParts.getPartPins(draggingPart)[0];
          if (firstPin) {
            const pinOffsetY = firstPin.y - draggingPart.y;
            const boardPins = window.WokwiParts.getBoardPins(activeBoard, boardPos);
            for (const bp of boardPins) {
              if (Math.abs((nextY + pinOffsetY) - bp.y) <= 6) {
                nextY = bp.y - pinOffsetY;
                break;
              }
            }
          }
        }
        draggingPart.x = Math.round(nextX);
        draggingPart.y = Math.round(nextY);
        renderCanvas();
      } else if (panning) {
        const rect = svg.getBoundingClientRect();
        const dxClient = ev.clientX - panStartClient.x;
        const dyClient = ev.clientY - panStartClient.y;
        if (Math.abs(dxClient) > 3 || Math.abs(dyClient) > 3) {
          panMoved = true;
        }
        cam.x = Math.max(-360, Math.min(480, Math.round(panStartCam.x - (dxClient / rect.width) * cam.w)));
        cam.y = Math.max(-260, Math.min(340, Math.round(panStartCam.y - (dyClient / rect.height) * cam.h)));
        renderCanvas();
      } else if (wiringFrom) {
        const line = svg.querySelector('#wires-layer line');
        if (line) {
          line.setAttribute('x2', String(pt.x));
          line.setAttribute('y2', String(pt.y));
        }
      }
    });

    window.addEventListener('pointerup', finishPointerDrag);
    window.addEventListener('pointercancel', finishPointerDrag);

    document.addEventListener('keydown', (ev) => {
      const simSection = document.getElementById('view-simulator');
      if (!simSection || simSection.hidden) {
        return;
      }
      const saveModal = document.getElementById('save-modal');
      if (saveModal && !saveModal.hidden) {
        return;
      }

      if (ev.key === 'Escape') {
        if (wiringFrom) {
          wiringFrom = null;
          renderCanvas();
        }
        if (kitSidebar && !kitSidebar.hidden) {
          setKitOpen(false);
          if (toggleKitBtn) {
            toggleKitBtn.focus();
          }
        }
        return;
      }

      const active = document.activeElement;
      const inEditable = active && (
        active.tagName === 'INPUT'
        || active.tagName === 'TEXTAREA'
        || active.tagName === 'SELECT'
        || active.isContentEditable
      );
      if (inEditable || ev.ctrlKey || ev.metaKey || ev.altKey) {
        return;
      }

      if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        rotateSelected();
        return;
      }

      const step = ev.shiftKey ? 24 : 8;
      if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        nudgeSelected(-step, 0);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        nudgeSelected(step, 0);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        nudgeSelected(0, -step);
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        nudgeSelected(0, step);
      } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
        if ((selectedPartId && selectedPartId !== BOARD_ID) || selectedWireIdx >= 0) {
          ev.preventDefault();
          deleteSelected();
        }
      }
    });

    if (projects.length > 0) {
      selectProject(projects[0].id);
    }
  }

  return { init, selectProject, setBoard, loadSavedProject, getSnapshot, stopPlayback };
})();
