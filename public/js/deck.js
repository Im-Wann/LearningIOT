// Pengendali Materi Dasar IoT: 40% teori ringkas di kiri, 60% praktik interaktif langsung di kanan.

window.BelajarDeck = (function () {
  let slides = [];
  let currentIndex = 0;
  let codeTimer = null;
  let onLaunchProject = null;

  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function clearTimers() {
    if (codeTimer) {
      clearInterval(codeTimer);
      codeTimer = null;
    }
  }

  // LANGKAH 1: Mini-Lab Rumah Pintar (slider suhu + toggle siang/malam -> lihat Sensor -> ESP32 -> Aksi).
  function renderIotHomeLab(host) {
    let tempC = 26;
    let isNight = false;

    host.innerHTML = `
      <div class="lab-head">
        <span class="lab-badge">Praktik Langsung</span>
        <span class="lab-title">Simulasi Rumah Pintar IoT</span>
      </div>

      <div class="lab-controls-row">
        <label class="lab-slider-field" for="lab-temp-slider">
          <span id="lab-temp-readout">Suhu Ruangan: <strong>26 C</strong> (Sejuk)</span>
          <input type="range" id="lab-temp-slider" class="mora-range" min="20" max="40" value="${tempC}">
        </label>
        <button type="button" id="lab-night-btn" class="mini-seg-btn" aria-pressed="false">
          Kondisi: Siang (Terang)
        </button>
      </div>

      <div class="lab-canvas-stage" id="lab-home-svg-host"></div>

      <div class="lab-foot">
        <span class="lab-status-note" id="lab-home-note"></span>
      </div>
    `;

    const slider = host.querySelector('#lab-temp-slider');
    const readout = host.querySelector('#lab-temp-readout');
    const nightBtn = host.querySelector('#lab-night-btn');
    const svgHost = host.querySelector('#lab-home-svg-host');
    const noteEl = host.querySelector('#lab-home-note');

    if (window.MoraUI) {
      window.MoraUI.bindRanges(host);
    }

    function updateVisuals() {
      const fanOn = tempC >= 30;
      const lampOn = isNight;
      const fanStroke = fanOn ? '#E86032' : '#6B655E';
      const lampStroke = lampOn ? '#F59E0B' : '#6B655E';
      const fanClass = fanOn ? 'flow-path is-fast' : '';
      const lampClass = lampOn ? 'flow-path' : '';

      readout.innerHTML = `Suhu Ruangan: <strong>${tempC} C</strong> ${fanOn ? '(Panas)' : '(Sejuk)'}`;
      nightBtn.setAttribute('aria-pressed', String(isNight));
      nightBtn.classList.toggle('primary-btn', isNight);
      nightBtn.textContent = isNight ? 'Kondisi: Malam (Gelap)' : 'Kondisi: Siang (Terang)';

      svgHost.innerHTML = `
        <svg class="lab-svg" viewBox="0 0 560 220" width="560" height="220" role="img" aria-label="Simulasi sensor suhu dan cahaya ke ESP32 lalu menggerakkan kipas dan lampu teras">
          <!-- Sensor Suhu -->
          <rect x="16" y="22" width="136" height="72" rx="8" fill="#252320" stroke="${fanStroke}" stroke-width="1.8"/>
          <text x="84" y="50" text-anchor="middle" fill="#F4F1EC" font-size="12.5" font-weight="700">Sensor Suhu</text>
          <text x="84" y="72" text-anchor="middle" fill="${fanOn ? '#F59E0B' : '#BDB6AC'}" font-family="Consolas, monospace" font-size="13" font-weight="700">${tempC} C</text>

          <!-- Sensor Cahaya -->
          <rect x="16" y="124" width="136" height="72" rx="8" fill="#252320" stroke="${lampStroke}" stroke-width="1.8"/>
          <text x="84" y="152" text-anchor="middle" fill="#F4F1EC" font-size="12.5" font-weight="700">Sensor Cahaya</text>
          <text x="84" y="174" text-anchor="middle" fill="${lampOn ? '#F59E0B' : '#BDB6AC'}" font-family="Consolas, monospace" font-size="12.5" font-weight="700">${isNight ? 'GELAP (10%)' : 'TERANG (85%)'}</text>

          <!-- Jalur ke ESP32 -->
          <path d="M 152 58 L 210 58 L 210 92 L 222 92" fill="none" stroke="${fanStroke}" stroke-width="3" class="${fanClass}"/>
          <path d="M 152 160 L 210 160 L 210 128 L 222 128" fill="none" stroke="${lampStroke}" stroke-width="3" class="${lampClass}"/>

          <!-- Otak ESP32 -->
          <rect x="224" y="42" width="116" height="136" rx="10" fill="#181716" stroke="#E86032" stroke-width="2"/>
          <rect x="252" y="54" width="60" height="36" rx="3" fill="#9E9B97"/>
          <text x="282" y="76" text-anchor="middle" fill="#181614" font-size="11" font-weight="700">ESP32</text>
          <text x="282" y="114" text-anchor="middle" fill="#EAE6DF" font-family="Consolas, monospace" font-size="10">suhu &gt;= 30 ?</text>
          <text x="282" y="132" text-anchor="middle" fill="${fanOn ? '#4ADE80' : '#9A948B'}" font-family="Consolas, monospace" font-size="10.5" font-weight="700">${fanOn ? 'YA -> Kipas ON' : 'TIDAK'}</text>
          <text x="282" y="154" text-anchor="middle" fill="#EAE6DF" font-family="Consolas, monospace" font-size="10">gelap ?</text>
          <text x="282" y="170" text-anchor="middle" fill="${lampOn ? '#FBBF24' : '#9A948B'}" font-family="Consolas, monospace" font-size="10.5" font-weight="700">${lampOn ? 'YA -> Lampu ON' : 'TIDAK'}</text>

          <!-- Jalur ke Aksi -->
          <path d="M 340 92 L 368 92 L 368 58 L 404 58" fill="none" stroke="${fanStroke}" stroke-width="3" class="${fanClass}"/>
          <path d="M 340 128 L 368 128 L 368 160 L 404 160" fill="none" stroke="${lampStroke}" stroke-width="3" class="${lampClass}"/>

          <!-- Aksi 1: Kipas & Notif -->
          <rect x="406" y="22" width="138" height="72" rx="8" fill="${fanOn ? '#382219' : '#252320'}" stroke="${fanStroke}" stroke-width="1.8"/>
          <circle cx="436" cy="58" r="15" fill="none" stroke="${fanOn ? '#F27E56' : '#7D756C'}" stroke-width="2" stroke-dasharray="${fanOn ? '6 4' : 'none'}"/>
          <circle cx="436" cy="58" r="4" fill="${fanOn ? '#F27E56' : '#7D756C'}"/>
          <text x="494" y="52" text-anchor="middle" fill="#F4F1EC" font-size="12" font-weight="700">Kipas</text>
          <text x="494" y="72" text-anchor="middle" fill="${fanOn ? '#4ADE80' : '#9A948B'}" font-family="Consolas, monospace" font-size="11.5" font-weight="700">${fanOn ? 'MENYALA' : 'DIAM'}</text>

          <!-- Aksi 2: Lampu Teras -->
          <rect x="406" y="124" width="138" height="72" rx="8" fill="${lampOn ? '#2D2415' : '#252320'}" stroke="${lampStroke}" stroke-width="1.8"/>
          ${lampOn ? '<circle cx="436" cy="160" r="18" fill="rgba(245,158,11,0.35)"/>' : ''}
          <circle cx="436" cy="160" r="10" fill="${lampOn ? '#F59E0B' : '#4A4540'}" stroke="#181614" stroke-width="1.5"/>
          <text x="494" y="154" text-anchor="middle" fill="#F4F1EC" font-size="12" font-weight="700">Lampu Teras</text>
          <text x="494" y="174" text-anchor="middle" fill="${lampOn ? '#FBBF24' : '#9A948B'}" font-family="Consolas, monospace" font-size="11.5" font-weight="700">${lampOn ? 'MENYALA' : 'PADAM'}</text>
        </svg>
      `;

      noteEl.textContent = fanOn || lampOn
        ? 'ESP32 mengirim perintah otomatis ke perangkat dan status ke HP lewat Wi-Fi.'
        : 'Geser suhu ke 30 C atau ubah ke Malam untuk melihat IoT bereaksi.';
    }

    slider.addEventListener('input', (ev) => {
      tempC = Number(ev.target.value);
      updateVisuals();
    });
    nightBtn.addEventListener('click', () => {
      isNight = !isNight;
      updateVisuals();
    });

    updateVisuals();
  }

  // LANGKAH 2: Mini-Lab Gabungan Hardware + Software (ubah aturan kode dan tekan tombol fisik).
  function renderHwSwLab(host) {
    let pressed = false;
    let mode = 'led';

    function draw() {
      const ledOn = pressed;
      const buzzerOn = pressed && mode === 'alarm';
      const activeStroke = pressed ? '#E86032' : '#6B655E';
      const codeLines = mode === 'led'
        ? [
          'if (digitalRead(4) == HIGH) {',
          '  digitalWrite(2, HIGH);  // Nyalakan LED',
          '}'
        ]
        : [
          'if (digitalRead(4) == HIGH) {',
          '  digitalWrite(2, HIGH);  // Nyalakan LED',
          '  tone(19, 1000);         // Bunyikan Buzzer!',
          '}'
        ];

      host.innerHTML = `
        <div class="lab-head">
          <span class="lab-badge">Praktik Langsung</span>
          <span class="lab-title">Ubah Software, Lihat Reaksi Hardware</span>
        </div>

        <div class="lab-controls-row">
          <button type="button" id="hw-btn-toggle" class="mini-seg-btn ${pressed ? 'primary-btn' : ''}" aria-pressed="${pressed}">
            ${pressed ? 'Hardware: Tombol DITEKAN (HIGH)' : 'Tekan Tombol Hardware'}
          </button>
          <div class="lab-seg-group" role="group" aria-label="Pilih mode software">
            <button type="button" class="mini-seg-btn" data-sw-mode="led" aria-pressed="${mode === 'led'}">Software: LED Saja</button>
            <button type="button" class="mini-seg-btn" data-sw-mode="alarm" aria-pressed="${mode === 'alarm'}">Software: LED + Alarm</button>
          </div>
        </div>

        <div class="lab-code-strip" aria-label="Kode software aktif">
          ${codeLines.map((ln, idx) => `<span class="lab-code-row ${pressed && idx > 0 && idx < codeLines.length - 1 ? 'is-lit' : ''}">${escapeHtml(ln)}</span>`).join('')}
        </div>

        <div class="lab-canvas-stage">
          <svg class="lab-svg" viewBox="0 0 560 156" width="560" height="156" role="img" aria-label="Aliran sinyal dari tombol fisik ke ESP32 lalu menyalakan LED atau buzzer">
            <!-- Hardware Input -->
            <rect x="18" y="34" width="128" height="88" rx="8" fill="#252320" stroke="${activeStroke}" stroke-width="1.8"/>
            <circle cx="82" cy="68" r="18" fill="${pressed ? '#E86032' : '#3B3733'}" stroke="#8C857B" stroke-width="2"/>
            <text x="82" y="106" text-anchor="middle" fill="#EAE6DF" font-size="11.5" font-weight="600">Tombol (Pin D4)</text>

            <line x1="146" y1="78" x2="212" y2="78" stroke="${activeStroke}" stroke-width="3.5" class="${pressed ? 'flow-path' : ''}"/>
            <polygon points="216,78 206,72 206,84" fill="${activeStroke}"/>

            <!-- Otak ESP32 -->
            <rect x="218" y="28" width="124" height="100" rx="10" fill="#181716" stroke="#E86032" stroke-width="2"/>
            <text x="280" y="62" text-anchor="middle" fill="#F4F1EC" font-size="13" font-weight="700">ESP32</text>
            <text x="280" y="84" text-anchor="middle" fill="#BDB6AC" font-family="Consolas, monospace" font-size="10.5">Baca Software</text>
            <text x="280" y="106" text-anchor="middle" fill="${pressed ? '#4ADE80' : '#9A948B'}" font-family="Consolas, monospace" font-size="11" font-weight="700">${pressed ? 'AKTIF (HIGH)' : 'SIAGA (LOW)'}</text>

            <line x1="342" y1="78" x2="404" y2="78" stroke="${activeStroke}" stroke-width="3.5" class="${pressed ? 'flow-path' : ''}"/>
            <polygon points="408,78 398,72 398,84" fill="${activeStroke}"/>

            <!-- Hardware Output -->
            <rect x="410" y="20" width="132" height="116" rx="8" fill="#252320" stroke="${activeStroke}" stroke-width="1.8"/>
            ${ledOn ? '<circle cx="450" cy="60" r="20" fill="rgba(255,59,48,0.4)"/>' : ''}
            <circle cx="450" cy="60" r="12" fill="${ledOn ? '#FF3B30' : '#6E2B25'}" stroke="#181614" stroke-width="1.5"/>
            <text x="450" y="88" text-anchor="middle" fill="#EAE6DF" font-size="10.5">LED</text>

            ${buzzerOn ? '<circle cx="506" cy="60" r="20" fill="none" stroke="#E86032" stroke-width="2" stroke-dasharray="4 3"/>' : ''}
            <circle cx="506" cy="60" r="13" fill="#1B1917" stroke="${buzzerOn ? '#E86032' : '#5E5851'}" stroke-width="1.8"/>
            <circle cx="506" cy="60" r="4" fill="#0B0A0A"/>
            <text x="506" y="88" text-anchor="middle" fill="#EAE6DF" font-size="10.5">${buzzerOn ? 'BIP!' : 'Buzzer'}</text>
            <text x="476" y="118" text-anchor="middle" fill="${pressed ? '#FBBF24' : '#9A948B'}" font-family="Consolas, monospace" font-size="10.5">${buzzerOn ? 'LED + Buzzer ON' : (ledOn ? 'LED ON' : 'Semua Padam')}</text>
          </svg>
        </div>

        <div class="lab-foot">
          <span class="lab-status-note">Perhatikan: hardware tidak diubah sama sekali, cukup ganti software untuk mengubah fungsinya.</span>
          <button type="button" class="mini-seg-btn" id="lab-open-btn-proj">Coba di Simulator</button>
        </div>
      `;

      host.querySelector('#hw-btn-toggle').addEventListener('click', () => {
        pressed = !pressed;
        draw();
      });
      host.querySelectorAll('[data-sw-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          mode = b.dataset.swMode;
          draw();
        });
      });
      host.querySelector('#lab-open-btn-proj').addEventListener('click', () => {
        if (typeof onLaunchProject === 'function') {
          onLaunchProject('button-led');
        }
      });
    }
    draw();
  }

  // LANGKAH 3: Mini-Lab Bahasa Pemrograman IoT (bandingkan C++ Arduino vs MicroPython + jalankan baris demi baris).
  function renderLangLab(host) {
    let lang = 'cpp';
    let step = 0;

    const presets = {
      cpp: {
        badge: 'Dipakai di Simulator ini',
        steps: [
          { line: 'pinMode(2, OUTPUT);', led: false, volt: '0V', explain: 'Siapkan Pin D2 sebagai jalur keluar listrik (OUTPUT).' },
          { line: 'digitalWrite(2, HIGH);', led: true, volt: '3.3V', explain: 'Kirim listrik 3.3V ke Pin D2 -> LED langsung menyala!' },
          { line: 'delay(1000);', led: true, volt: '3.3V', explain: 'Tahan lampu menyala selama 1000 ms (1 detik).' },
          { line: 'digitalWrite(2, LOW);', led: false, volt: '0V', explain: 'Putus listrik di Pin D2 (0V) -> LED padam.' },
          { line: 'delay(1000); // ulangi loop()', led: false, volt: '0V', explain: 'Tunggu 1 detik lalu ulangi otomatis dari atas.' }
        ]
      },
      py: {
        badge: 'Gaya Python ringkas',
        steps: [
          { line: 'led = Pin(2, Pin.OUT)', led: false, volt: '0V', explain: 'Pilih Pin 2 sebagai output dengan sintaks objek Python.' },
          { line: 'led.value(1)', led: true, volt: '3.3V', explain: 'Nilai 1 = kirim 3.3V ke Pin 2 -> LED langsung menyala!' },
          { line: 'time.sleep(1)', led: true, volt: '3.3V', explain: 'Tahan lampu menyala selama 1 detik.' },
          { line: 'led.value(0)', led: false, volt: '0V', explain: 'Nilai 0 = putus tegangan (0V) -> LED padam.' },
          { line: 'time.sleep(1)  # while True', led: false, volt: '0V', explain: 'Tunggu 1 detik lalu ulangi dalam loop while True.' }
        ]
      }
    };

    function draw() {
      const data = presets[lang];
      const cur = data.steps[step % data.steps.length];

      host.innerHTML = `
        <div class="lab-head">
          <span class="lab-badge">Praktik Langsung</span>
          <span class="lab-title">Bandingkan &amp; Jalankan Bahasa IoT</span>
        </div>

        <div class="lab-controls-row">
          <div class="lab-seg-group" role="group" aria-label="Pilih bahasa IoT">
            <button type="button" class="mini-seg-btn" data-lang="cpp" aria-pressed="${lang === 'cpp'}">C++ (Arduino)</button>
            <button type="button" class="mini-seg-btn" data-lang="py" aria-pressed="${lang === 'py'}">MicroPython</button>
          </div>
          <button type="button" id="lang-step-btn" class="mini-seg-btn primary-btn">Jalankan Baris Berikutnya</button>
        </div>

        <div class="lang-compare-grid">
          <div class="lab-code-box">
            <div class="lab-code-meta">${escapeHtml(data.badge)}</div>
            ${data.steps.map((s, idx) => `
              <span class="mini-code-line ${idx === (step % data.steps.length) ? 'is-active' : ''}">${idx + 1}. ${escapeHtml(s.line)}</span>
            `).join('')}
          </div>

          <div class="lang-led-preview">
            <svg viewBox="0 0 150 156" width="150" height="156" aria-hidden="true">
              <rect width="150" height="156" rx="8" fill="#0F0E0D"/>
              ${cur.led ? '<circle cx="75" cy="54" r="34" fill="rgba(255,59,48,0.4)"/>' : ''}
              <line x1="65" y1="74" x2="65" y2="104" stroke="#BDB7AE" stroke-width="3"/>
              <line x1="85" y1="74" x2="85" y2="104" stroke="#BDB7AE" stroke-width="3"/>
              <path d="M 55 72 L 55 50 A 20 20 0 0 1 95 50 L 95 72 Z" fill="${cur.led ? '#FF3B30' : '#7A2923'}" stroke="#141312" stroke-width="1.8"/>
              <rect x="51" y="70" width="48" height="7" rx="2" fill="${cur.led ? '#FF3B30' : '#7A2923'}"/>
              <text x="75" y="126" text-anchor="middle" fill="${cur.led ? '#4ADE80' : '#BDB6AC'}" font-family="Consolas, monospace" font-size="11.5" font-weight="700">Pin D2: ${cur.volt}</text>
              <text x="75" y="144" text-anchor="middle" fill="#EAE6DF" font-size="11">${cur.led ? 'LED MENYALA' : 'LED PADAM'}</text>
            </svg>
          </div>
        </div>

        <div class="lab-foot">
          <span class="lab-status-note">${escapeHtml(cur.explain)}</span>
          <button type="button" class="mini-seg-btn" id="lab-open-blink">Coba di Simulator</button>
        </div>
      `;

      host.querySelectorAll('[data-lang]').forEach((b) => {
        b.addEventListener('click', () => {
          lang = b.dataset.lang;
          step = 0;
          draw();
        });
      });
      host.querySelector('#lang-step-btn').addEventListener('click', () => {
        step = (step + 1) % presets[lang].steps.length;
        draw();
      });
      host.querySelector('#lab-open-blink').addEventListener('click', () => {
        if (typeof onLaunchProject === 'function') {
          onLaunchProject('blink');
        }
      });
    }

    draw();
    clearTimers();
    if (!document.body.classList.contains('motion-paused') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      codeTimer = setInterval(() => {
        if (!document.body.classList.contains('motion-paused')) {
          step = (step + 1) % presets[lang].steps.length;
          draw();
        }
      }, 2200);
    }
  }

  // LANGKAH 4: Eksplorasi Papan ESP32 Presisi (sorotan di ruang koordinat papan sehingga 100% pas).
  function renderEsp32Explorer(host, slide) {
    // Koordinat kotak sorotan memakai ruang lokal papan ESP32 (170 x 328) sebelum rotasi 90 derajat.
    const zones = [
      {
        id: 'wifi',
        label: 'Antena Wi-Fi',
        boxes: [{ x: 45, y: -18, w: 80, h: 42, rx: 5 }],
        desc: 'Jalur tembaga zig-zag ini membuat ESP32 bisa terhubung ke Wi-Fi & Bluetooth langsung tanpa modul tambahan.'
      },
      {
        id: 'chip',
        label: 'Chip ESP32',
        boxes: [{ x: 45, y: 18, w: 80, h: 100, rx: 6 }],
        desc: 'Otak prosesor utama tempat kode programmu disimpan dan dieksekusi terus-menerus.'
      },
      {
        id: 'pins',
        label: 'Pin GPIO',
        boxes: [
          { x: 1, y: 28, w: 20, h: 284, rx: 5 },
          { x: 149, y: 28, w: 20, h: 284, rx: 5 }
        ],
        desc: '30 kaki emas tempat kabel jumper disambung ke breadboard, LED, tombol, buzzer, servo, dan sensor.'
      },
      {
        id: 'usb',
        label: 'Port USB',
        boxes: [{ x: 60, y: 300, w: 50, h: 40, rx: 6 }],
        desc: 'Colokan kabel ke laptop untuk mengirim kode (upload) sekaligus memasok daya listrik 5V.'
      }
    ];
    let activeZone = zones[1];
    let showPhoto = false;

    function draw() {
      const boardSvg = window.WokwiParts
        ? window.WokwiParts.renderBoardSvg('ESP32', {}, null, { x: 0, y: 0, rotate: 0 }, false).replaceAll('tabindex="0"', 'tabindex="-1"')
        : '';

      const hitAreasSvg = zones.map((z) => z.boxes.map((b) => `
        <rect class="esp-hotspot-hit" data-zone="${z.id}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.rx}" fill="transparent"/>
      `).join('')).join('');

      const activeBoxesSvg = activeZone.boxes.map((b) => `
        <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.rx}" fill="rgba(232,96,50,0.18)" stroke="#E86032" stroke-width="2.4" stroke-dasharray="6 4" pointer-events="none"/>
      `).join('');

      host.innerHTML = `
        <div class="lab-head">
          <span class="lab-badge">Praktik Langsung</span>
          <span class="lab-title">Klik Bagian Papan ESP32</span>
          <button type="button" id="esp-photo-toggle" class="mini-seg-btn lab-head-btn" aria-pressed="${showPhoto}">
            ${showPhoto ? 'Kembali ke Vektor' : 'Lihat Foto Asli'}
          </button>
        </div>

        <div class="lab-controls-row">
          <div class="lab-seg-group" role="group" aria-label="Pilih bagian papan ESP32">
            ${zones.map((z) => `
              <button type="button" class="mini-seg-btn" data-zone="${z.id}" aria-pressed="${z.id === activeZone.id && !showPhoto}">
                ${escapeHtml(z.label)}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="lab-canvas-stage">
          ${showPhoto
            ? `<div class="lab-real-photo"><img src="${escapeHtml(slide.image_primary)}" width="480" height="320" alt="Foto asli papan ESP32 DevKit"></div>`
            : `<svg class="lab-svg" viewBox="0 0 560 220" width="560" height="220" role="img" aria-label="Papan ESP32 interaktif dengan sorotan bagian ${escapeHtml(activeZone.label)}">
                <g transform="translate(280 110) rotate(90) scale(1.02) translate(-85 -164)">
                  ${boardSvg}
                  ${hitAreasSvg}
                  ${activeBoxesSvg}
                </g>
              </svg>`}
        </div>

        <div class="lab-foot">
          <span class="lab-status-note"><strong>${escapeHtml(activeZone.label)}:</strong> ${escapeHtml(activeZone.desc)}</span>
        </div>
      `;

      host.querySelectorAll('[data-zone]').forEach((el) => {
        el.addEventListener('click', () => {
          const found = zones.find((z) => z.id === el.dataset.zone);
          if (found) {
            activeZone = found;
            showPhoto = false;
            draw();
          }
        });
      });
      host.querySelector('#esp-photo-toggle').addEventListener('click', () => {
        showPhoto = !showPhoto;
        draw();
      });
    }
    draw();
  }

  // LANGKAH 5: Mini-Lab Sirkuit Pertama (toggle Pin D2 HIGH/LOW + Resistor 220 Ohm -> lihat arus mA & LED).
  function renderCircuitLab(host) {
    let powerOn = true;
    let withResistor = true;

    function draw() {
      const ma = !powerOn ? 0 : (withResistor ? 14 : 85);
      const danger = powerOn && !withResistor;
      const wireColor = !powerOn ? '#6B655E' : (danger ? '#EF4444' : '#F59E0B');
      const flowCls = !powerOn ? '' : (danger ? 'flow-path is-fast' : 'flow-path');
      const note = !powerOn
        ? 'Pin D2 = LOW (0V): Tidak ada dorongan listrik, arus 0 mA, LED padam.'
        : (danger
          ? 'Bahaya (85 mA)! Tanpa resistor, arus terlalu deras dan bisa memutus LED fisik.'
          : 'Aman (14 mA): Arus mengalir stabil dari D2 -> Resistor 220 Ohm -> LED -> GND.');

      host.innerHTML = `
        <div class="lab-head">
          <span class="lab-badge">Praktik Langsung</span>
          <span class="lab-title">Uji Arus Sirkuit LED + Resistor</span>
        </div>

        <div class="lab-controls-row">
          <button type="button" id="cir-power-btn" class="mini-seg-btn ${powerOn ? 'primary-btn' : ''}" aria-pressed="${powerOn}">
            Pin D2: ${powerOn ? 'HIGH (3.3V)' : 'LOW (0V)'}
          </button>
          <button type="button" id="cir-res-btn" class="mini-seg-btn ${!withResistor ? 'primary-btn' : ''}" aria-pressed="${withResistor}">
            Resistor: ${withResistor ? 'Terpasang 220 Ohm' : 'Dilepas!'}
          </button>
          <span class="lab-ma-badge ${danger ? 'is-danger' : ''}">${ma} mA</span>
        </div>

        <div class="lab-canvas-stage">
          <svg class="lab-svg" viewBox="0 0 560 200" width="560" height="200" role="img" aria-label="Sirkuit tertutup dari Pin D2 melalui Breadboard, Resistor, dan LED kembali ke GND">
            <!-- Breadboard alas rakit komponen -->
            <rect x="176" y="16" width="346" height="168" rx="8" fill="#EAE5DC" stroke="#A69F95" stroke-width="1.6"/>
            <line x1="190" y1="28" x2="508" y2="28" stroke="#DC2626" stroke-width="1.6" opacity="0.75"/>
            <line x1="190" y1="172" x2="508" y2="172" stroke="#2563EB" stroke-width="1.6" opacity="0.75"/>
            <rect x="178" y="96" width="342" height="10" fill="#D5CFC5"/>
            <text x="514" y="31" text-anchor="end" fill="#B91C1C" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
            <text x="514" y="175" text-anchor="end" fill="#1D4ED8" font-family="Consolas, monospace" font-size="9" font-weight="700">-</text>
            <text x="190" y="166" fill="#6B655E" font-family="Consolas, monospace" font-size="8.5" font-weight="600">Breadboard</text>

            <path d="M 96 58 L 464 58 L 464 150 L 96 150 Z" fill="none" stroke="#363330" stroke-width="8" stroke-linejoin="round"/>
            <path d="M 96 58 L 464 58 L 464 150 L 96 150 Z" fill="none" stroke="${wireColor}" stroke-width="3.6" stroke-linejoin="round" class="${flowCls}"/>

            <!-- Pin D2 / GND -->
            <rect x="26" y="38" width="112" height="132" rx="8" fill="#181715" stroke="#524C45" stroke-width="1.8"/>
            <text x="82" y="64" text-anchor="middle" fill="${powerOn ? '#F59E0B' : '#9A948B'}" font-family="Consolas, monospace" font-size="11.5" font-weight="700">D2 (+3.3V)</text>
            <text x="82" y="108" text-anchor="middle" fill="#EAE6DF" font-size="13" font-weight="700">ESP32</text>
            <text x="82" y="154" text-anchor="middle" fill="#94A3B8" font-family="Consolas, monospace" font-size="11.5" font-weight="700">GND (-)</text>

            <!-- Resistor -->
            ${withResistor
              ? `<rect x="206" y="42" width="116" height="32" rx="9" fill="#D2B48C" stroke="#7A5F3D" stroke-width="1.8"/>
                 <rect x="228" y="42" width="9" height="32" fill="#B8291E"/>
                 <rect x="248" y="42" width="9" height="32" fill="#B8291E"/>
                 <rect x="268" y="42" width="9" height="32" fill="#6B3E26"/>
                 <rect x="292" y="42" width="8" height="32" fill="#C9A24B"/>
                 <text x="264" y="38" text-anchor="middle" fill="#2A2724" font-size="10" font-weight="700">Resistor 220 Ohm</text>`
              : `<rect x="206" y="42" width="116" height="32" rx="6" fill="#311917" stroke="#EF4444" stroke-width="1.8" stroke-dasharray="4 3"/>
                 <text x="264" y="62" text-anchor="middle" fill="#FCA5A5" font-size="11" font-weight="700">Tanpa Resistor!</text>`}

            <!-- LED -->
            ${powerOn ? `<circle cx="464" cy="104" r="${danger ? 34 : 26}" fill="${danger ? 'rgba(239,68,68,0.52)' : 'rgba(255,59,48,0.38)'}"/>` : ''}
            <circle cx="464" cy="104" r="18" fill="${powerOn ? '#FF3B30' : '#7A2923'}" stroke="#181614" stroke-width="2"/>
            <text x="464" y="108" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="700">LED</text>

            <rect x="218" y="136" width="124" height="28" rx="6" fill="#252320" stroke="#524C45" stroke-width="1.2"/>
            <text x="280" y="154" text-anchor="middle" fill="#EAE6DF" font-family="Consolas, monospace" font-size="10.5">Jalur Pulang GND</text>
          </svg>
        </div>

        <div class="lab-foot">
          <span class="lab-status-note">${escapeHtml(note)}</span>
          <button type="button" class="mini-seg-btn" id="lab-open-led">Rakit di Simulator</button>
        </div>
      `;

      host.querySelector('#cir-power-btn').addEventListener('click', () => {
        powerOn = !powerOn;
        draw();
      });
      host.querySelector('#cir-res-btn').addEventListener('click', () => {
        withResistor = !withResistor;
        draw();
      });
      host.querySelector('#lab-open-led').addEventListener('click', () => {
        if (typeof onLaunchProject === 'function') {
          onLaunchProject('blink');
        }
      });
    }
    draw();
  }

  // LANGKAH 6: Hub Proyek Praktik Siap Pakai (langsung buka di Simulator).
  function renderPracticeHub(host) {
    const cards = [
      { id: 'blink', kind: 'led', color: 'red', title: '1. Lampu Kedip', goal: 'Kontrol LED lewat Pin D2 & delay.' },
      { id: 'button-led', kind: 'button', color: 'standard', title: '2. Sakelar Tombol', goal: 'Baca input tombol lalu nyalakan lampu.' },
      { id: 'distance-alarm', kind: 'hc-sr04', color: 'standard', title: '3. Alarm Jarak', goal: 'Ukur jarak HC-SR04 & bunyikan buzzer.' },
      { id: 'smart-door', kind: 'servo', color: 'standard', title: '4. Pintu Otomatis', goal: 'Sensor gerak PIR + Servo + layar OLED.' }
    ];

    host.innerHTML = `
      <div class="lab-head">
        <span class="lab-badge">Praktik Langsung</span>
        <span class="lab-title">Pilih Proyek untuk Langsung Dicoba</span>
      </div>

      <div class="practice-launch-grid">
        ${cards.map((c) => `
          <button type="button" class="practice-card" data-launch-id="${c.id}">
            <span class="practice-card-thumb">
              ${window.WokwiParts ? window.WokwiParts.renderKitThumbSvg({ kind: c.kind, color: c.color }) : ''}
            </span>
            <span class="practice-card-copy">
              <strong>${escapeHtml(c.title)}</strong>
              <span>${escapeHtml(c.goal)}</span>
            </span>
          </button>
        `).join('')}
      </div>

      <div class="lab-foot">
        <span class="lab-status-note">Atau mulai dari papan ESP32 polos dan tarik sendiri komponen dari Kit ESP32.</span>
        <button type="button" class="mini-seg-btn primary-btn" data-launch-id="blank">Kanvas Kosong</button>
      </div>
    `;

    host.querySelectorAll('[data-launch-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof onLaunchProject === 'function') {
          onLaunchProject(btn.dataset.launchId);
        }
      });
    });
  }

  function renderCurrentSlide() {
    clearTimers();
    if (!slides.length) {
      return;
    }
    const slide = slides[currentIndex];
    const stage = document.getElementById('slide-stage');
    const chapterEl = document.getElementById('slide-chapter');
    const progLabel = document.getElementById('slide-progress-label');
    const progFill = document.getElementById('slide-progress-fill');
    const prevBtn = document.getElementById('btn-prev-slide');
    const nextBtn = document.getElementById('btn-next-slide');

    chapterEl.textContent = slide.chapter;
    progLabel.textContent = `${slide.number} / ${slides.length}`;
    progFill.style.width = `${Math.round((slide.number / slides.length) * 100)}%`;

    prevBtn.disabled = currentIndex === 0;
    nextBtn.textContent = currentIndex === slides.length - 1 ? 'Buka Simulator' : 'Berikutnya';

    const pointsHtml = slide.callouts.map((c) => `
      <div class="lesson-point">
        <dt>${escapeHtml(c.label)}</dt>
        <dd>${escapeHtml(c.detail)}</dd>
      </div>
    `).join('');

    stage.innerHTML = `
      <div class="lesson-layout">
        <div class="lesson-theory">
          <h1 id="slide-title-heading" class="slide-title">${escapeHtml(slide.title)}</h1>
          <p class="slide-subtitle">${escapeHtml(slide.subtitle)}</p>
          <dl class="lesson-points">${pointsHtml}</dl>
          <p class="lesson-takeaway"><strong>Inti:</strong> ${escapeHtml(slide.takeaway)}</p>
        </div>
        <div class="practice-lab" id="slide-animation-host"></div>
      </div>
    `;

    const host = document.getElementById('slide-animation-host');
    if (slide.animation_type === 'iot-home-lab') {
      renderIotHomeLab(host);
    } else if (slide.animation_type === 'hw-sw-lab') {
      renderHwSwLab(host);
    } else if (slide.animation_type === 'lang-lab') {
      renderLangLab(host);
    } else if (slide.animation_type === 'esp32-explorer') {
      renderEsp32Explorer(host, slide);
    } else if (slide.animation_type === 'circuit-lab') {
      renderCircuitLab(host);
    } else {
      renderPracticeHub(host);
    }

    renderDots();
  }

  function renderDots() {
    const wrap = document.getElementById('slide-index-list');
    wrap.innerHTML = slides.map((s, idx) => `
      <button type="button" class="slide-dot" data-slide-idx="${idx}" ${idx === currentIndex ? 'aria-current="step"' : ''} aria-label="Langkah ${s.number}: ${escapeHtml(s.title)}">
        ${s.number}
      </button>
    `).join('');

    wrap.querySelectorAll('.slide-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.dataset.slideIdx);
        renderCurrentSlide();
      });
    });
  }

  function init(slideData, launchCallback) {
    slides = slideData || [];
    onLaunchProject = launchCallback;

    const skipToSim = document.getElementById('btn-skip-to-sim');
    if (skipToSim) {
      skipToSim.addEventListener('click', () => {
        if (typeof onLaunchProject === 'function') {
          onLaunchProject('blink');
        }
      });
    }

    document.getElementById('btn-prev-slide').addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex -= 1;
        renderCurrentSlide();
      }
    });

    document.getElementById('btn-next-slide').addEventListener('click', () => {
      if (currentIndex < slides.length - 1) {
        currentIndex += 1;
        renderCurrentSlide();
      } else if (typeof onLaunchProject === 'function') {
        onLaunchProject('blink');
      }
    });

    document.addEventListener('keydown', (ev) => {
      const materiSection = document.getElementById('view-materi');
      if (!materiSection || materiSection.hidden) {
        return;
      }
      if (ev.target && (ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'INPUT')) {
        return;
      }
      if (ev.key === 'ArrowRight' && currentIndex < slides.length - 1) {
        currentIndex += 1;
        renderCurrentSlide();
      } else if (ev.key === 'ArrowLeft' && currentIndex > 0) {
        currentIndex -= 1;
        renderCurrentSlide();
      }
    });

    renderCurrentSlide();
  }

  return { init, clearTimers };
})();
