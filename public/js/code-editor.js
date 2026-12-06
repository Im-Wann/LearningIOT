// Editor kode interaktif ESP32/Arduino untuk BelajarIOT: syntax highlight, autocomplete pintar, auto-bracket, & cek sintaks instan.

window.MoraCodeEditor = (function () {
  const COMPLETIONS = [
    {
      label: 'digitalWrite',
      kind: 'fn',
      insert: 'digitalWrite($0, HIGH);',
      signature: 'digitalWrite(pin, HIGH | LOW)',
      doc: 'Nyalakan (HIGH) atau matikan (LOW) listrik pada pin GPIO.',
      tags: 'led lampu output nyala padam pin'
    },
    {
      label: 'digitalWrite (LOW)',
      kind: 'snip',
      insert: 'digitalWrite($0, LOW);',
      signature: 'digitalWrite(pin, LOW)',
      doc: 'Matikan listrik (0V) pada pin GPIO agar LED/relay padam.',
      tags: 'led lampu mati padam low'
    },
    {
      label: 'pinMode',
      kind: 'fn',
      insert: 'pinMode($0, OUTPUT);',
      signature: 'pinMode(pin, OUTPUT | INPUT)',
      doc: 'Atur peran pin di setup(): OUTPUT (lampu/buzzer) atau INPUT (tombol/sensor).',
      tags: 'pin setup output input'
    },
    {
      label: 'digitalRead',
      kind: 'fn',
      insert: 'int status = digitalRead($0);',
      signature: 'digitalRead(pin) -> HIGH | LOW',
      doc: 'Baca status tombol atau sakelar pada pin (1 = ditekan, 0 = lepas).',
      tags: 'tombol button sakelar switch baca input'
    },
    {
      label: 'analogRead',
      kind: 'fn',
      insert: 'int nilai = analogRead($0);',
      signature: 'analogRead(pin) -> 0..1023',
      doc: 'Baca nilai putaran potensiometer (0 sampai 1023).',
      tags: 'potensio analog baca nilai'
    },
    {
      label: 'delay',
      kind: 'fn',
      insert: 'delay($0);',
      signature: 'delay(milidetik)',
      doc: 'Tunggu sementara sebelum lanjut (1000 = 1 detik, 500 = setengah detik).',
      tags: 'tunggu jeda waktu detik'
    },
    {
      label: 'Serial.begin',
      kind: 'fn',
      insert: 'Serial.begin(115200);',
      signature: 'Serial.begin(115200)',
      doc: 'Aktifkan komunikasi Serial Monitor di dalam setup().',
      tags: 'serial monitor mulai setup'
    },
    {
      label: 'Serial.println',
      kind: 'fn',
      insert: 'Serial.println("$0");',
      signature: 'Serial.println("pesan")',
      doc: 'Tampilkan teks atau status ke panel Serial Monitor.',
      tags: 'serial print cetak pesan teks log'
    },
    {
      label: 'tone',
      kind: 'fn',
      insert: 'tone($0, 1000);',
      signature: 'tone(pin, frekuensiHz)',
      doc: 'Bunyikan piezo buzzer pada pin dengan nada tertentu (misal 1000 Hz).',
      tags: 'buzzer suara nada bunyi alarm'
    },
    {
      label: 'noTone',
      kind: 'fn',
      insert: 'noTone($0);',
      signature: 'noTone(pin)',
      doc: 'Hentikan bunyi piezo buzzer pada pin.',
      tags: 'buzzer diam hentikan suara'
    },
    {
      label: 'readDistanceCm',
      kind: 'fn',
      insert: 'int jarak = readDistanceCm();',
      signature: 'readDistanceCm() -> cm',
      doc: 'Baca jarak benda dalam sentimeter dari sensor ultrasonik HC-SR04.',
      tags: 'jarak hcsr04 ultrasonik sensor'
    },
    {
      label: 'readTempC',
      kind: 'fn',
      insert: 'int suhu = readTempC();',
      signature: 'readTempC() -> Celsius',
      doc: 'Baca suhu ruangan dalam derajat Celsius dari sensor DHT22.',
      tags: 'suhu temperatur dht22 panas sensor'
    },
    {
      label: 'readMotion',
      kind: 'fn',
      insert: 'int gerak = readMotion();',
      signature: 'readMotion() -> 1 | 0',
      doc: 'Deteksi ada atau tidaknya gerakan manusia dari sensor PIR.',
      tags: 'gerak motion pir sensor'
    },
    {
      label: 'readLightPct',
      kind: 'fn',
      insert: 'int cahaya = readLightPct();',
      signature: 'readLightPct() -> 0..100',
      doc: 'Baca persentase terang/gelap cahaya dari sensor LDR.',
      tags: 'cahaya terang gelap ldr sensor'
    },
    {
      label: 'servoWrite',
      kind: 'fn',
      insert: 'servoWrite(18, $0);',
      signature: 'servoWrite(pin, sudut 0..180)',
      doc: 'Gerakkan lengan motor Servo SG90 ke sudut 0 sampai 180 derajat.',
      tags: 'servo motor pintu sudut gerak'
    },
    {
      label: 'oledPrint',
      kind: 'fn',
      insert: 'oledPrint("$0");',
      signature: 'oledPrint("teks")',
      doc: 'Tampilkan tulisan ringkas pada layar OLED 0.96 inci.',
      tags: 'oled layar teks display'
    },
    {
      label: 'if ... else',
      kind: 'snip',
      insert: 'if ($0) {\n    \n  } else {\n    \n  }',
      signature: 'if (syarat) { ... } else { ... }',
      doc: 'Jalankan perintah berbeda sesuai kondisi sensor atau tombol.',
      tags: 'jika kondisi percabangan syarat'
    },
    {
      label: 'if',
      kind: 'kw',
      insert: 'if ($0) {\n    \n  }',
      signature: 'if (syarat) { ... }',
      doc: 'Jalankan kode di dalam kurung kurawal hanya jika syarat terpenuhi.',
      tags: 'jika syarat kondisi'
    },
    {
      label: 'blink (Lampu Kedip)',
      kind: 'snip',
      insert: 'digitalWrite(2, HIGH);\n  delay(500);\n  digitalWrite(2, LOW);\n  delay(500);$0',
      signature: 'Cuplikan kedip LED 0.5 detik',
      doc: 'Langsung sisipkan pola nyala-tunggu-padam untuk LED di Pin D2.',
      tags: 'kedip blink lampu led contoh'
    },
    {
      label: 'void setup()',
      kind: 'snip',
      insert: 'void setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);$0\n}',
      signature: 'Bagian persiapan (jalan 1x)',
      doc: 'Dijalankan satu kali saat ESP32 pertama kali menyala.',
      tags: 'setup awal persiapan'
    },
    {
      label: 'void loop()',
      kind: 'snip',
      insert: 'void loop() {\n  $0\n}',
      signature: 'Bagian utama (berulang terus)',
      doc: 'Dijalankan berulang-ulang tanpa henti selama ESP32 menyala.',
      tags: 'loop ulang utama'
    },
    { label: 'HIGH', kind: 'const', insert: 'HIGH', signature: '3.3V (Nyala / Aktif)', doc: 'Nilai tegangan tinggi (1) untuk menyalakan komponen.', tags: 'nyala aktif 1' },
    { label: 'LOW', kind: 'const', insert: 'LOW', signature: '0V (Padam / Mati)', doc: 'Nilai tegangan nol (0) untuk mematikan komponen.', tags: 'padam mati 0' },
    { label: 'OUTPUT', kind: 'const', insert: 'OUTPUT', signature: 'Mode pin keluar', doc: 'Atur pin agar mengirim listrik ke LED, buzzer, atau relay.', tags: 'keluar pinMode' },
    { label: 'INPUT', kind: 'const', insert: 'INPUT', signature: 'Mode pin masuk', doc: 'Atur pin agar membaca sinyal dari tombol atau sensor.', tags: 'masuk pinMode' },
    { label: 'INPUT_PULLUP', kind: 'const', insert: 'INPUT_PULLUP', signature: 'Mode input dengan pull-up', doc: 'Mode input tombol dengan resistor tarik internal.', tags: 'tombol pullup' },
    { label: 'int', kind: 'kw', insert: 'int $0 = 0;', signature: 'int nama = angka;', doc: 'Buat variabel untuk menyimpan bilangan bulat (jarak, suhu, pin).', tags: 'variabel angka' },
    { label: 'const int', kind: 'kw', insert: 'const int $0 = 2;', signature: 'const int PIN = 2;', doc: 'Buat nama tetap untuk nomor pin agar kode mudah dibaca.', tags: 'konstanta pin' }
  ];

  const SIGNATURES = {
    pinMode: 'pinMode(pin, OUTPUT | INPUT) · Contoh: pinMode(2, OUTPUT);',
    digitalWrite: 'digitalWrite(pin, HIGH | LOW) · Contoh: digitalWrite(2, HIGH);',
    digitalRead: 'digitalRead(pin) · Contoh: int tombol = digitalRead(4);',
    analogRead: 'analogRead(pin) · Contoh: int nilai = analogRead(34);',
    delay: 'delay(ms) · 1000 = 1 detik, 500 = 0.5 detik',
    tone: 'tone(pin, frekuensiHz) · Contoh: tone(19, 1000);',
    noTone: 'noTone(pin) · Mematikan suara buzzer di pin',
    servoWrite: 'servoWrite(pin, sudut) · Sudut 0 sampai 180 derajat',
    oledPrint: 'oledPrint("teks") · Tampilkan tulisan di layar OLED',
    println: 'Serial.println("pesan") · Cetak baris baru ke Serial Monitor',
    begin: 'Serial.begin(115200) · Mulai Serial Monitor di setup()',
    readDistanceCm: 'readDistanceCm() · Mengembalikan jarak HC-SR04 dalam cm',
    readTempC: 'readTempC() · Mengembalikan suhu DHT22 dalam Celsius',
    readMotion: 'readMotion() · 1 jika sensor PIR mendeteksi gerakan, 0 jika diam',
    readLightPct: 'readLightPct() · Persentase cahaya LDR (0 gelap - 100 terang)'
  };

  const KW_SET = new Set(['void', 'int', 'float', 'bool', 'char', 'long', 'const', 'if', 'else', 'for', 'while', 'return', 'true', 'false']);
  const FN_SET = new Set([
    'setup', 'loop', 'pinMode', 'digitalWrite', 'digitalRead', 'analogRead', 'delay',
    'tone', 'noTone', 'Serial', 'begin', 'println', 'print',
    'readDistanceCm', 'readTempC', 'readMotion', 'readLightPct', 'servoWrite', 'oledPrint'
  ]);
  const CONST_SET = new Set(['HIGH', 'LOW', 'OUTPUT', 'INPUT', 'INPUT_PULLUP']);
  const PAIRS = { '(': ')', '{': '}', '[': ']', '"': '"' };

  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
  }

  // Tokenizer ringan & cepat untuk syntax highlighting kode Arduino/C++ tanpa ketergantungan eksternal.
  function highlightLine(lineText) {
    const tokenRe = /(\/\/.*$)|("(?:\\.|[^"\\])*")|(#\w+)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/g;
    let out = '';
    let lastIdx = 0;
    let match;
    while ((match = tokenRe.exec(lineText)) !== null) {
      if (match.index > lastIdx) {
        out += escapeHtml(lineText.slice(lastIdx, match.index));
      }
      const [full, comment, strLit, preproc, numLit, ident] = match;
      if (comment) {
        out += `<span class="tok-cm">${escapeHtml(comment)}</span>`;
      } else if (strLit) {
        out += `<span class="tok-str">${escapeHtml(strLit)}</span>`;
      } else if (preproc) {
        out += `<span class="tok-kw">${escapeHtml(preproc)}</span>`;
      } else if (numLit) {
        out += `<span class="tok-num">${escapeHtml(numLit)}</span>`;
      } else if (ident) {
        if (KW_SET.has(ident)) {
          out += `<span class="tok-kw">${escapeHtml(ident)}</span>`;
        } else if (CONST_SET.has(ident)) {
          out += `<span class="tok-const">${escapeHtml(ident)}</span>`;
        } else if (FN_SET.has(ident)) {
          out += `<span class="tok-fn">${escapeHtml(ident)}</span>`;
        } else {
          out += escapeHtml(ident);
        }
      } else {
        out += escapeHtml(full);
      }
      lastIdx = match.index + full.length;
    }
    if (lastIdx < lineText.length) {
      out += escapeHtml(lineText.slice(lastIdx));
    }
    return out || ' ';
  }

  function extractUserVariables(code) {
    const vars = [];
    const seen = new Set();
    const re = /\b(?:int|float|bool|long|const\s+int)\s+([A-Za-z_]\w*)\b/g;
    let m;
    while ((m = re.exec(code)) !== null) {
      const name = m[1];
      if (!seen.has(name) && !KW_SET.has(name)) {
        seen.add(name);
        vars.push({
          label: name,
          kind: 'var',
          insert: name,
          signature: `Variabel lokal: ${name}`,
          doc: 'Variabel yang kamu buat sendiri di dalam sketch.ino.',
          tags: 'variabel lokal'
        });
      }
    }
    return vars;
  }

  function quickLint(code) {
    const lines = code.split('\n');
    let braceBal = 0;
    let parenBal = 0;
    for (let i = 0; i < lines.length; i += 1) {
      const stripped = lines[i].replace(/\/\/.*$/, '');
      let inStr = false;
      for (let c = 0; c < stripped.length; c += 1) {
        const ch = stripped[c];
        if (ch === '"' && stripped[c - 1] !== '\\') {
          inStr = !inStr;
          continue;
        }
        if (inStr) {
          continue;
        }
        if (ch === '{') {
          braceBal += 1;
        } else if (ch === '}') {
          braceBal -= 1;
        } else if (ch === '(') {
          parenBal += 1;
        } else if (ch === ')') {
          parenBal -= 1;
        }
      }
      if (inStr) {
        return { level: 'warn', text: `Baris ${i + 1}: Tanda kutip (") belum ditutup.` };
      }
      if (braceBal < 0) {
        return { level: 'warn', text: `Baris ${i + 1}: Ada kurung kurawal tutup '}' berlebih.` };
      }
      const tr = stripped.trim();
      if (
        tr
        && !tr.startsWith('#')
        && !tr.startsWith('if')
        && !tr.startsWith('else')
        && !tr.startsWith('for')
        && !tr.startsWith('while')
        && !tr.startsWith('void')
        && !tr.endsWith(';')
        && !tr.endsWith('{')
        && !tr.endsWith('}')
        && /\)\s*$/.test(tr)
      ) {
        return { level: 'warn', text: `Baris ${i + 1}: Kemungkinan lupa titik koma (;) di akhir baris.` };
      }
    }
    if (braceBal > 0) {
      return { level: 'warn', text: `Kurang ${braceBal} tanda tutup kurung kurawal '}' di akhir kode.` };
    }
    if (parenBal !== 0) {
      return { level: 'warn', text: 'Ada tanda kurung ( ) yang belum berpasangan.' };
    }
    if (!/void\s+setup\s*\(/.test(code)) {
      return { level: 'warn', text: 'Tip: Tambahkan void setup() { ... } untuk inisialisasi pin.' };
    }
    if (!/void\s+loop\s*\(/.test(code)) {
      return { level: 'warn', text: 'Tip: Tambahkan void loop() { ... } agar perintah berjalan berulang.' };
    }
    return null;
  }

  function detectActiveCallHint(code, cursorPos) {
    const before = code.slice(Math.max(0, cursorPos - 80), cursorPos);
    const m = before.match(/(?:Serial\.)?([A-Za-z_]\w*)\s*\([^()]*$/);
    if (m && SIGNATURES[m[1]]) {
      return SIGNATURES[m[1]];
    }
    return null;
  }

  function attach(opts) {
    const textarea = opts.textarea;
    const gutter = opts.gutter;
    const highlightEl = opts.highlight;
    const popupEl = opts.popup;
    const statusEl = opts.statusBar;
    const onRunShortcut = opts.onRun;

    if (!textarea || !gutter || !highlightEl || !popupEl) {
      return null;
    }

    let runningLine = 0;
    let activeItems = [];
    let selectedIdx = 0;
    let isOpen = false;
    let wordStart = 0;
    let suppressEnterUntil = 0;

    function getCursorMeta() {
      const pos = textarea.selectionStart || 0;
      const before = textarea.value.slice(0, pos);
      const lines = before.split('\n');
      return {
        pos,
        line: lines.length,
        col: lines[lines.length - 1].length + 1
      };
    }

    function renderHighlightAndGutter() {
      const code = textarea.value;
      const lines = code.split('\n');
      const { line: curLine, col: curCol, pos } = getCursorMeta();

      let gutterHtml = '';
      let codeHtml = '';
      for (let i = 0; i < lines.length; i += 1) {
        const lineNo = i + 1;
        const isRun = runningLine === lineNo;
        const isCur = curLine === lineNo;
        const rowCls = isRun ? 'is-exec-line' : (isCur ? 'is-cur-line' : '');
        gutterHtml += `<span class="gutter-num ${rowCls}">${lineNo}</span>`;
        codeHtml += `<span class="code-hl-line ${rowCls}">${highlightLine(lines[i])}</span>`;
      }
      gutter.innerHTML = gutterHtml;
      highlightEl.innerHTML = `${codeHtml}<span class="code-hl-line"> </span>`;
      syncScroll();

      if (statusEl) {
        const callHint = detectActiveCallHint(code, pos);
        const lint = quickLint(code);
        if (callHint) {
          statusEl.className = 'code-status-bar is-hint';
          statusEl.innerHTML = `<span class="status-msg">${escapeHtml(callHint)}</span><span class="status-pos">B${curLine}:K${curCol}</span>`;
        } else if (lint) {
          statusEl.className = 'code-status-bar is-warn';
          statusEl.innerHTML = `<span class="status-msg">${escapeHtml(lint.text)}</span><span class="status-pos">B${curLine}:K${curCol}</span>`;
        } else {
          statusEl.className = 'code-status-bar';
          statusEl.innerHTML = `<span class="status-msg">Ctrl+Space: saran kode · Ctrl+Enter: jalankan</span><span class="status-pos">B${curLine}:K${curCol}</span>`;
        }
      }
    }

    function syncScroll() {
      highlightEl.scrollTop = textarea.scrollTop;
      highlightEl.scrollLeft = textarea.scrollLeft;
      gutter.scrollTop = textarea.scrollTop;
    }

    function closePopup() {
      isOpen = false;
      activeItems = [];
      popupEl.hidden = true;
      popupEl.innerHTML = '';
    }

    function positionPopup() {
      const { line, col } = getCursorMeta();
      const cs = window.getComputedStyle(textarea);
      const fontSize = parseFloat(cs.fontSize) || 13.4;
      const lineH = parseFloat(cs.lineHeight) || fontSize * 1.58;
      const charW = fontSize * 0.6;
      const topPx = (line * lineH) - textarea.scrollTop + 14;
      const leftPx = Math.min(Math.max(8, (col - 1) * charW - textarea.scrollLeft + 10), Math.max(8, textarea.clientWidth - 270));
      const maxTop = Math.max(10, textarea.clientHeight - 196);
      const finalTop = topPx > maxTop ? Math.max(8, topPx - lineH - 192) : Math.max(24, topPx);
      popupEl.style.top = `${Math.round(finalTop)}px`;
      popupEl.style.left = `${Math.round(leftPx)}px`;
    }

    function replaceRange(start, end, text, cursorPos) {
      textarea.focus();
      textarea.setSelectionRange(start, end);
      let ok = false;
      try {
        ok = typeof document.execCommand === 'function' && document.execCommand('insertText', false, text);
      } catch (_e) {
        ok = false;
      }
      if (!ok) {
        textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
      }
      const finalPos = typeof cursorPos === 'number' ? cursorPos : start + text.length;
      textarea.setSelectionRange(finalPos, finalPos);
    }

    function applyCompletion(item) {
      if (!item) {
        return;
      }
      const pos = textarea.selectionStart || 0;
      const rawInsert = item.insert;
      const markerIdx = rawInsert.indexOf('$0');
      const cleanInsert = rawInsert.replace('$0', '');
      const nextCursor = markerIdx >= 0 ? wordStart + markerIdx : wordStart + cleanInsert.length;
      replaceRange(wordStart, pos, cleanInsert, nextCursor);
      closePopup();
      renderHighlightAndGutter();
    }

    function renderPopup() {
      if (!activeItems.length) {
        closePopup();
        return;
      }
      isOpen = true;
      positionPopup();
      popupEl.hidden = false;
      popupEl.innerHTML = `
        <div class="ac-list" role="listbox" aria-label="Saran kode otomatis">
          ${activeItems.map((it, idx) => `
            <button type="button" class="ac-item ${idx === selectedIdx ? 'is-active' : ''}" role="option" aria-selected="${idx === selectedIdx}" data-ac-idx="${idx}">
              <span class="ac-item-top">
                <span class="ac-kind ac-kind-${it.kind}">${escapeHtml(it.kind)}</span>
                <span class="ac-label">${escapeHtml(it.label)}</span>
                <span class="ac-sig">${escapeHtml(it.signature)}</span>
              </span>
              <span class="ac-doc">${escapeHtml(it.doc)}</span>
            </button>
          `).join('')}
        </div>
        <div class="ac-foot">Tab / Enter: pilih · Panah: geser · Esc: tutup</div>
      `;

      popupEl.querySelectorAll('.ac-item').forEach((btn) => {
        btn.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          const idx = Number(btn.dataset.acIdx);
          applyCompletion(activeItems[idx]);
        });
      });

      const activeBtn = popupEl.querySelector('.ac-item.is-active');
      if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
        activeBtn.scrollIntoView({ block: 'nearest' });
      }
    }

    function computeSuggestions(forceOpen) {
      const pos = textarea.selectionStart || 0;
      const val = textarea.value;
      // Jangan munculkan popup di dalam string kutip kecuali dipaksa Ctrl+Space.
      const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
      const linePrefix = val.slice(lineStart, pos);
      const quoteCount = (linePrefix.match(/"/g) || []).length;
      if (!forceOpen && quoteCount % 2 === 1) {
        closePopup();
        return;
      }

      const tokenMatch = linePrefix.match(/([A-Za-z_][A-Za-z0-9_.]*)$/);
      const prefix = tokenMatch ? tokenMatch[1] : '';
      wordStart = pos - prefix.length;

      if (!forceOpen && prefix.length < 1) {
        closePopup();
        return;
      }

      const pool = COMPLETIONS.concat(extractUserVariables(val));
      const q = prefix.toLowerCase();
      const matched = pool
        .map((item) => {
          const lbl = item.label.toLowerCase();
          const tags = (item.tags || '').toLowerCase();
          if (!q) {
            return { item, rank: 2 };
          }
          if (lbl === q) {
            return { item, rank: -1 };
          }
          if (lbl.startsWith(q)) {
            return { item, rank: 0 };
          }
          if (lbl.includes(q)) {
            return { item, rank: 1 };
          }
          if (tags.includes(q)) {
            return { item, rank: 2 };
          }
          return null;
        })
        .filter((x) => x && (forceOpen || x.rank >= 0))
        .sort((a, b) => a.rank - b.rank || a.item.label.localeCompare(b.item.label))
        .slice(0, 7)
        .map((x) => x.item);

      if (!matched.length) {
        closePopup();
        return;
      }
      activeItems = matched;
      selectedIdx = 0;
      renderPopup();
    }

    function toggleCommentLine() {
      const val = textarea.value;
      const pos = textarea.selectionStart || 0;
      const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
      const lineEndIdx = val.indexOf('\n', pos);
      const lineEnd = lineEndIdx < 0 ? val.length : lineEndIdx;
      const line = val.slice(lineStart, lineEnd);
      const match = line.match(/^(\s*)\/\/\s?(.*)$/);
      let replacement;
      let delta;
      if (match) {
        replacement = `${match[1]}${match[2]}`;
        delta = replacement.length - line.length;
      } else {
        const indent = (line.match(/^([ \t]*)/) || ['', ''])[1];
        replacement = `${indent}// ${line.slice(indent.length)}`;
        delta = 3;
      }
      const nextPos = Math.max(lineStart, pos + delta);
      replaceRange(lineStart, lineEnd, replacement, nextPos);
      renderHighlightAndGutter();
    }

    textarea.addEventListener('beforeinput', (ev) => {
      if (ev.inputType === 'insertLineBreak' && Date.now() < suppressEnterUntil) {
        ev.preventDefault();
        suppressEnterUntil = 0;
      }
    });

    textarea.addEventListener('input', () => {
      renderHighlightAndGutter();
      computeSuggestions(false);
    });

    textarea.addEventListener('scroll', syncScroll);
    textarea.addEventListener('click', () => {
      closePopup();
      renderHighlightAndGutter();
    });
    textarea.addEventListener('keyup', (ev) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(ev.key)) {
        renderHighlightAndGutter();
      }
    });
    textarea.addEventListener('blur', () => {
      setTimeout(closePopup, 140);
    });

    textarea.addEventListener('keydown', (ev) => {
      // Ctrl+Space: buka semua saran perintah ESP32/Arduino.
      if (ev.ctrlKey && ev.code === 'Space') {
        ev.preventDefault();
        computeSuggestions(true);
        return;
      }

      // Ctrl+Enter: langsung jalankan simulasi di mesin Mora.
      if (ev.ctrlKey && ev.key === 'Enter') {
        ev.preventDefault();
        closePopup();
        if (typeof onRunShortcut === 'function') {
          onRunShortcut();
        }
        return;
      }

      // Ctrl+/ : komentar atau buka komentar baris aktif.
      if (ev.ctrlKey && ev.key === '/') {
        ev.preventDefault();
        toggleCommentLine();
        return;
      }

      // Navigasi popup autocomplete.
      if (isOpen) {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          selectedIdx = (selectedIdx + 1) % activeItems.length;
          renderPopup();
          return;
        }
        if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          selectedIdx = (selectedIdx - 1 + activeItems.length) % activeItems.length;
          renderPopup();
          return;
        }
        if (ev.key === 'Tab' || ev.key === 'Enter') {
          ev.preventDefault();
          if (ev.key === 'Enter') {
            suppressEnterUntil = Date.now() + 80;
          }
          applyCompletion(activeItems[selectedIdx]);
          return;
        }
        if (ev.key === 'Escape') {
          ev.preventDefault();
          closePopup();
          return;
        }
      }

      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const val = textarea.value;

      // Tab / Shift+Tab indentasi 2 spasi.
      if (ev.key === 'Tab') {
        ev.preventDefault();
        if (ev.shiftKey) {
          const lineStart = val.lastIndexOf('\n', start - 1) + 1;
          if (val.slice(lineStart, lineStart + 2) === '  ') {
            replaceRange(lineStart, lineStart + 2, '', Math.max(lineStart, start - 2));
          }
        } else {
          replaceRange(start, end, '  ', start + 2);
        }
        renderHighlightAndGutter();
        return;
      }

      // Enter pintar: ikut indentasi baris, dan otomatis rapikan blok { | }.
      if (ev.key === 'Enter' && !ev.ctrlKey && !ev.metaKey) {
        ev.preventDefault();
        suppressEnterUntil = Date.now() + 80;
        const lineStart = val.lastIndexOf('\n', start - 1) + 1;
        const curLine = val.slice(lineStart, start);
        const indent = (curLine.match(/^([ \t]*)/) || ['', ''])[1];
        const prevChar = val[start - 1];
        const nextChar = val[end];
        if (prevChar === '{' && nextChar === '}') {
          const ins = `\n${indent}  \n${indent}`;
          replaceRange(start, end, ins, start + indent.length + 3);
        } else {
          const extra = prevChar === '{' ? '  ' : '';
          const ins = `\n${indent}${extra}`;
          replaceRange(start, end, ins, start + ins.length);
        }
        renderHighlightAndGutter();
        return;
      }

      // Auto-tutup kurung dan tanda kutip.
      if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && PAIRS[ev.key] && start === end) {
        const closeCh = PAIRS[ev.key];
        if (ev.key === '"' && val[start] === '"') {
          ev.preventDefault();
          textarea.setSelectionRange(start + 1, start + 1);
          renderHighlightAndGutter();
          return;
        }
        ev.preventDefault();
        replaceRange(start, end, `${ev.key}${closeCh}`, start + 1);
        renderHighlightAndGutter();
        return;
      }

      // Lompati karakter tutup jika pengguna mengetik ulang ')' / '}' / ']'.
      if (!ev.ctrlKey && !ev.metaKey && [')', '}', ']'].includes(ev.key) && start === end && val[start] === ev.key) {
        ev.preventDefault();
        textarea.setSelectionRange(start + 1, start + 1);
        renderHighlightAndGutter();
        return;
      }

      // Backspace hapus pasangan kosong sekaligus (misal '()' atau '""').
      if (ev.key === 'Backspace' && start === end && start > 0) {
        const prevCh = val[start - 1];
        const nextCh = val[start];
        if (PAIRS[prevCh] && PAIRS[prevCh] === nextCh) {
          ev.preventDefault();
          replaceRange(start - 1, start + 1, '', start - 1);
          renderHighlightAndGutter();
        }
      }
    });

    renderHighlightAndGutter();

    return {
      refresh: () => {
        closePopup();
        renderHighlightAndGutter();
      },
      setRunningLine: (lineNum) => {
        runningLine = Number(lineNum) || 0;
        renderHighlightAndGutter();
      },
      openSuggestions: () => {
        textarea.focus();
        computeSuggestions(true);
      }
    };
  }

  return { attach, COMPLETIONS };
})();
