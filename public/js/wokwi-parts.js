// Gambar vektor top-down presisi untuk 6 varian ESP32 (detail PCB akurat), Arduino Uno R3, dan komponen simulator.

window.WokwiParts = (function () {
  const svgText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const BOARD_CATALOG = [
    {
      id: 'ESP32',
      name: 'ESP32',
      prefix: 'esp',
      tag: 'Wi-Fi + Bluetooth',
      summary: 'Papan klasik 30 pin Micro-USB. Cocok untuk semua proyek dasar.',
      w: 170,
      h: 328,
      usb: 'micro',
      rgb: false,
      shieldText: 'ESP32',
      leftPins: ['EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'GND1', 'D13', '3V3'],
      rightPins: ['GND2', 'D23', 'D22', 'TX', 'RX', 'D21', 'GND3', 'D19', 'D18', 'D5', 'D17', 'D16', 'D4', 'D2', 'D15']
    },
    {
      id: 'ESP32-S2',
      name: 'ESP32-S2',
      prefix: 'esp32s2',
      tag: 'Wi-Fi + USB OTG',
      summary: 'Varian ramping Wi-Fi dengan dukungan USB OTG langsung.',
      w: 164,
      h: 332,
      usb: 'micro',
      rgb: true,
      shieldText: 'ESP32-S2',
      leftPins: ['3V3', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'GND1', '5V'],
      rightPins: ['GND2', 'D13', 'D14', 'D15', 'D16', 'D17', 'D18', 'D19', 'D20', 'D21', 'TX', 'RX', 'D33', 'D34', 'EN', 'GND3']
    },
    {
      id: 'ESP32-S3',
      name: 'ESP32-S3',
      prefix: 'esp32s3',
      tag: 'Dual USB-C + AI Edge',
      summary: 'Dual USB-C, pin GPIO melimpah, siap untuk layar dan AI ringan.',
      w: 172,
      h: 344,
      usb: 'dual-c',
      rgb: true,
      shieldText: 'ESP32-S3',
      leftPins: ['3V3', 'EN', 'D4', 'D5', 'D6', 'D7', 'D15', 'D16', 'D17', 'D18', 'D8', 'D3', 'D46', 'D9', 'D10', 'GND1', '5V'],
      rightPins: ['GND2', 'TX', 'RX', 'D1', 'D2', 'D42', 'D41', 'D40', 'D39', 'D38', 'D37', 'D36', 'D35', 'D19', 'D20', 'D21', 'GND3']
    },
    {
      id: 'ESP32-C3',
      name: 'ESP32-C3',
      prefix: 'esp32c3',
      tag: 'Mungil + RISC-V',
      summary: 'Bodi paling ringkas dan hemat daya dengan USB-C.',
      w: 152,
      h: 242,
      usb: 'usbc',
      rgb: true,
      shieldText: 'ESP32-C3',
      leftPins: ['5V', 'GND1', '3V3', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'],
      rightPins: ['GND2', 'D7', 'D8', 'D9', 'D10', 'D18', 'D19', 'TX', 'RX', 'EN']
    },
    {
      id: 'ESP32-C6',
      name: 'ESP32-C6',
      prefix: 'esp32c6',
      tag: 'Wi-Fi 6 + Zigbee',
      summary: 'Dual USB-C untuk Smart Home modern (Wi-Fi 6, Zigbee, Matter).',
      w: 168,
      h: 312,
      usb: 'dual-c',
      rgb: true,
      shieldText: 'ESP32-C6',
      leftPins: ['3V3', 'EN', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'GND1', '5V'],
      rightPins: ['GND2', 'TX', 'RX', 'D10', 'D11', 'D15', 'D18', 'D19', 'D20', 'D21', 'D22', 'D23', 'GND3', 'D14']
    },
    {
      id: 'ESP32-H2',
      name: 'ESP32-H2',
      prefix: 'esp32h2',
      tag: 'Zigbee + BLE Hemat Daya',
      summary: 'Khusus jaringan hemat baterai (Zigbee, Thread, BLE) tanpa Wi-Fi.',
      w: 164,
      h: 294,
      usb: 'dual-c',
      rgb: true,
      shieldText: 'ESP32-H2',
      leftPins: ['3V3', 'EN', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D8', 'D9', 'D10', 'GND1', '5V'],
      rightPins: ['GND2', 'TX', 'RX', 'D11', 'D12', 'D13', 'D14', 'D15', 'D18', 'D19', 'D22', 'D23', 'GND3']
    },
    {
      id: 'Arduino Uno',
      name: 'Arduino Uno R3',
      prefix: 'uno',
      tag: '5V Klasik',
      summary: 'Papan belajar elektronika 5V klasik untuk latihan kabel dasar.',
      w: 176,
      h: 304,
      usb: 'usb-b',
      rgb: false,
      shieldText: 'ARDUINO',
      leftPins: ['RST', '3V3', '5V', 'GND1', 'GND2', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
      rightPins: ['D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2']
    }
  ];

  const KIT_CATALOG = [
    { kind: 'breadboard', color: 'standard', label: 'Breadboard', swatch: '#EAE5DC', group: 'Dasar' },
    { kind: 'resistor', color: 'standard', label: 'Resistor 220', swatch: '#C8A981', group: 'Dasar' },
    { kind: 'led', color: 'red', label: 'LED Merah', swatch: '#DC2626', group: 'Output' },
    { kind: 'led', color: 'amber', label: 'LED Kuning', swatch: '#D97706', group: 'Output' },
    { kind: 'led', color: 'green', label: 'LED Hijau', swatch: '#16A34A', group: 'Output' },
    { kind: 'rgb-led', color: 'standard', label: 'RGB LED', swatch: '#7C3AED', group: 'Output' },
    { kind: 'buzzer', color: 'standard', label: 'Buzzer', swatch: '#23201E', group: 'Output' },
    { kind: 'servo', color: 'standard', label: 'Servo SG90', swatch: '#2563EB', group: 'Output' },
    { kind: 'oled', color: 'standard', label: 'OLED 0.96"', swatch: '#0F172A', group: 'Output' },
    { kind: 'relay', color: 'standard', label: 'Relay 1-Ch', swatch: '#1D4ED8', group: 'Output' },
    { kind: 'button', color: 'standard', label: 'Tombol', swatch: '#524C45', group: 'Input' },
    { kind: 'switch', color: 'standard', label: 'Sakelar', swatch: '#3F3C38', group: 'Input' },
    { kind: 'pot', color: 'standard', label: 'Potensio', swatch: '#2F4554', group: 'Input' },
    { kind: 'hc-sr04', color: 'standard', label: 'HC-SR04', swatch: '#2A4659', group: 'Sensor' },
    { kind: 'dht22', color: 'standard', label: 'DHT22', swatch: '#BDB6AC', group: 'Sensor' },
    { kind: 'pir', color: 'standard', label: 'Sensor PIR', swatch: '#E2DDD5', group: 'Sensor' },
    { kind: 'ldr', color: 'standard', label: 'Sensor LDR', swatch: '#B45309', group: 'Sensor' }
  ];

  const BOARD_DEFAULT_POS = { x: 42, y: 56, rotate: 0 };

  const PART_DIMS = {
    led: { w: 60, h: 74 },
    'rgb-led': { w: 66, h: 74 },
    resistor: { w: 92, h: 38 },
    button: { w: 68, h: 54 },
    switch: { w: 72, h: 44 },
    buzzer: { w: 68, h: 74 },
    servo: { w: 88, h: 88 },
    oled: { w: 108, h: 92 },
    relay: { w: 88, h: 82 },
    'hc-sr04': { w: 118, h: 80 },
    dht22: { w: 76, h: 92 },
    pir: { w: 80, h: 84 },
    ldr: { w: 60, h: 68 },
    pot: { w: 72, h: 78 },
    breadboard: { w: 236, h: 128 }
  };

  function getPartDims(kind) {
    return PART_DIMS[kind] || { w: 80, h: 80 };
  }

  function normalizeRotation(deg) {
    const n = Math.round((Number(deg) || 0) / 90) * 90;
    return ((n % 360) + 360) % 360;
  }

  function rotatePoint(px, py, cx, cy, deg) {
    const rot = normalizeRotation(deg);
    const dx = px - cx;
    const dy = py - cy;
    if (rot === 90) {
      return { x: Math.round(cx - dy), y: Math.round(cy + dx) };
    }
    if (rot === 180) {
      return { x: Math.round(cx - dx), y: Math.round(cy - dy) };
    }
    if (rot === 270) {
      return { x: Math.round(cx + dy), y: Math.round(cy - dx) };
    }
    return { x: Math.round(px), y: Math.round(py) };
  }

  function rotateSide(side, deg) {
    const order = ['top', 'right', 'bottom', 'left'];
    const idx = order.indexOf(side);
    if (idx < 0) {
      return side;
    }
    const steps = normalizeRotation(deg) / 90;
    return order[(idx + steps) % 4];
  }

  function getRotatedBounds(x, y, w, h, deg) {
    const rot = normalizeRotation(deg);
    if (rot === 90 || rot === 270) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      return {
        left: Math.round(cx - h / 2),
        top: Math.round(cy - w / 2),
        right: Math.round(cx + h / 2),
        bottom: Math.round(cy + w / 2),
        w: h,
        h: w
      };
    }
    return {
      left: Math.round(x),
      top: Math.round(y),
      right: Math.round(x + w),
      bottom: Math.round(y + h),
      w,
      h
    };
  }

  function getBoardBounds(boardId, boardPos) {
    const spec = getBoardSpec(boardId);
    const pos = boardPos || BOARD_DEFAULT_POS;
    const bx = Number.isFinite(pos.x) ? pos.x : BOARD_DEFAULT_POS.x;
    const by = Number.isFinite(pos.y) ? pos.y : BOARD_DEFAULT_POS.y;
    return getRotatedBounds(bx, by, spec.w, spec.h, pos.rotate);
  }

  function getPartBounds(part) {
    const dims = getPartDims(part.kind);
    return getRotatedBounds(part.x, part.y, dims.w, dims.h, part.rotate);
  }

  function getBoardSpec(boardId) {
    return BOARD_CATALOG.find((b) => b.id === boardId) || BOARD_CATALOG[0];
  }

  function getBoardLocalPins(boardId) {
    const spec = getBoardSpec(boardId);
    const pins = [];
    const usableH = spec.h - 72;
    const stepL = spec.leftPins.length > 1 ? usableH / (spec.leftPins.length - 1) : 18;
    const stepR = spec.rightPins.length > 1 ? usableH / (spec.rightPins.length - 1) : 18;
    const startY = 42;

    spec.leftPins.forEach((name, idx) => {
      pins.push({
        id: `${spec.prefix}:${name}`,
        short: name.replace(/GND\d/, 'GND'),
        side: 'left',
        x: 10,
        y: Math.round(startY + idx * stepL)
      });
    });

    spec.rightPins.forEach((name, idx) => {
      pins.push({
        id: `${spec.prefix}:${name}`,
        short: name.replace(/GND\d/, 'GND'),
        side: 'right',
        x: spec.w - 10,
        y: Math.round(startY + idx * stepR)
      });
    });
    return pins;
  }

  function getBoardPins(boardId, boardPos) {
    const spec = getBoardSpec(boardId);
    const pos = boardPos || BOARD_DEFAULT_POS;
    const bx = Number.isFinite(pos.x) ? pos.x : BOARD_DEFAULT_POS.x;
    const by = Number.isFinite(pos.y) ? pos.y : BOARD_DEFAULT_POS.y;
    const rot = normalizeRotation(pos.rotate);
    const cx = spec.w / 2;
    const cy = spec.h / 2;

    return getBoardLocalPins(boardId).map((p) => {
      const rp = rotatePoint(p.x, p.y, cx, cy, rot);
      return {
        id: p.id,
        short: p.short,
        side: rotateSide(p.side, rot),
        x: Math.round(bx + rp.x),
        y: Math.round(by + rp.y)
      };
    });
  }

  function getPartLocalPins(part) {
    if (part.kind === 'led') {
      return [
        { id: `${part.id}:A`, short: 'A (+)', side: 'bottom', x: 20, y: 66 },
        { id: `${part.id}:C`, short: 'C (-)', side: 'bottom', x: 40, y: 66 }
      ];
    }
    if (part.kind === 'resistor') {
      return [
        { id: `${part.id}:1`, short: '1', side: 'left', x: 4, y: 18 },
        { id: `${part.id}:2`, short: '2', side: 'right', x: 88, y: 18 }
      ];
    }
    if (part.kind === 'button') {
      return [
        { id: `${part.id}:1`, short: 'IN', side: 'left', x: 4, y: 26 },
        { id: `${part.id}:2`, short: 'OUT', side: 'right', x: 64, y: 26 }
      ];
    }
    if (part.kind === 'buzzer') {
      return [
        { id: `${part.id}:+`, short: '+', side: 'bottom', x: 22, y: 66 },
        { id: `${part.id}:-`, short: '-', side: 'bottom', x: 46, y: 66 }
      ];
    }
    if (part.kind === 'dht22') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 18, y: 84 },
        { id: `${part.id}:DATA`, short: 'DATA', side: 'bottom', x: 38, y: 84 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 58, y: 84 }
      ];
    }
    if (part.kind === 'hc-sr04') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 26, y: 72 },
        { id: `${part.id}:TRIG`, short: 'TRIG', side: 'bottom', x: 48, y: 72 },
        { id: `${part.id}:ECHO`, short: 'ECHO', side: 'bottom', x: 70, y: 72 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 92, y: 72 }
      ];
    }
    if (part.kind === 'pot') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 16, y: 70 },
        { id: `${part.id}:SIG`, short: 'SIG', side: 'bottom', x: 36, y: 70 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 56, y: 70 }
      ];
    }
    if (part.kind === 'rgb-led') {
      return [
        { id: `${part.id}:R`, short: 'R', side: 'bottom', x: 12, y: 66 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 26, y: 66 },
        { id: `${part.id}:G`, short: 'G', side: 'bottom', x: 40, y: 66 },
        { id: `${part.id}:B`, short: 'B', side: 'bottom', x: 54, y: 66 }
      ];
    }
    if (part.kind === 'switch') {
      return [
        { id: `${part.id}:1`, short: '1', side: 'left', x: 4, y: 22 },
        { id: `${part.id}:2`, short: '2', side: 'right', x: 68, y: 22 }
      ];
    }
    if (part.kind === 'servo') {
      return [
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 24, y: 80 },
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 44, y: 80 },
        { id: `${part.id}:SIG`, short: 'SIG', side: 'bottom', x: 64, y: 80 }
      ];
    }
    if (part.kind === 'oled') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 24, y: 84 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 44, y: 84 },
        { id: `${part.id}:SCL`, short: 'SCL', side: 'bottom', x: 64, y: 84 },
        { id: `${part.id}:SDA`, short: 'SDA', side: 'bottom', x: 84, y: 84 }
      ];
    }
    if (part.kind === 'relay') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 22, y: 74 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 44, y: 74 },
        { id: `${part.id}:IN`, short: 'IN', side: 'bottom', x: 66, y: 74 }
      ];
    }
    if (part.kind === 'pir') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 20, y: 76 },
        { id: `${part.id}:OUT`, short: 'OUT', side: 'bottom', x: 40, y: 76 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 60, y: 76 }
      ];
    }
    if (part.kind === 'ldr') {
      return [
        { id: `${part.id}:1`, short: '1', side: 'bottom', x: 20, y: 60 },
        { id: `${part.id}:2`, short: '2', side: 'bottom', x: 40, y: 60 }
      ];
    }
    if (part.kind === 'breadboard') {
      return [
        { id: `${part.id}:V1`, short: 'V+', side: 'left', x: 20, y: 18 },
        { id: `${part.id}:V2`, short: 'V+', side: 'right', x: 216, y: 18 },
        { id: `${part.id}:G1`, short: 'GND', side: 'left', x: 20, y: 110 },
        { id: `${part.id}:G2`, short: 'GND', side: 'right', x: 216, y: 110 },
        { id: `${part.id}:A1`, short: 'A1', side: 'top', x: 68, y: 44 },
        { id: `${part.id}:A2`, short: 'A2', side: 'bottom', x: 68, y: 84 },
        { id: `${part.id}:B1`, short: 'B1', side: 'top', x: 118, y: 44 },
        { id: `${part.id}:B2`, short: 'B2', side: 'bottom', x: 118, y: 84 },
        { id: `${part.id}:C1`, short: 'C1', side: 'top', x: 168, y: 44 },
        { id: `${part.id}:C2`, short: 'C2', side: 'bottom', x: 168, y: 84 }
      ];
    }
    return [];
  }

  function getPartPins(part) {
    const dims = getPartDims(part.kind);
    const rot = normalizeRotation(part.rotate);
    const cx = dims.w / 2;
    const cy = dims.h / 2;
    return getPartLocalPins(part).map((p) => {
      const rp = rotatePoint(p.x, p.y, cx, cy, rot);
      return {
        id: p.id,
        short: p.short,
        side: rotateSide(p.side, rot),
        x: Math.round(part.x + rp.x),
        y: Math.round(part.y + rp.y)
      };
    });
  }

  function renderEspFamilyBody(spec, bx, by, activePins) {
    const w = spec.w;
    const h = spec.h;
    const cx = bx + w / 2;
    // Lebar shield dihitung ketat agar tidak pernah menyentuh label pin kiri/kanan.
    const shieldW = Math.min(72, w - 84);
    const shieldH = spec.id === 'ESP32-C3' ? 72 : 92;
    const shieldX = cx - shieldW / 2;
    const shieldY = by + 22;
    const gpio2High = Boolean(activePins && activePins['2']);

    // Castellated solder pads di sisi kiri/kanan/bawah modul ESP-WROOM.
    let castPads = '';
    for (let i = 0; i < 9; i += 1) {
      const px = shieldX + 6 + i * ((shieldW - 12) / 8);
      castPads += `<rect x="${px - 1.5}" y="${shieldY + shieldH + 1}" width="3" height="5" fill="#9A958C"/>`;
    }

    // SMD resistors & capacitors dekoratif realistis di area tengah PCB.
    const midY = shieldY + shieldH + 14;
    const smdBlock = `
      <!-- AMS1117 3.3V Voltage Regulator (SOT-223) -->
      <rect x="${cx - 12}" y="${midY + 6}" width="24" height="14" rx="1.5" fill="#1F1D1B" stroke="#4D4843" stroke-width="1"/>
      <rect x="${cx - 7}" y="${midY + 1}" width="14" height="5" fill="#C9C5BE"/>
      <rect x="${cx - 9}" y="${midY + 20}" width="3.5" height="4" fill="#C9C5BE"/>
      <rect x="${cx - 1.7}" y="${midY + 20}" width="3.5" height="4" fill="#C9C5BE"/>
      <rect x="${cx + 5.5}" y="${midY + 20}" width="3.5" height="4" fill="#C9C5BE"/>
      <!-- Small SMD passives beside regulator -->
      <rect x="${cx - 28}" y="${midY + 4}" width="8" height="4" rx="0.5" fill="#B88E4A"/>
      <rect x="${cx - 28}" y="${midY + 13}" width="8" height="4" rx="0.5" fill="#9A958C"/>
      <rect x="${cx + 20}" y="${midY + 4}" width="8" height="4" rx="0.5" fill="#B88E4A"/>
      <rect x="${cx + 20}" y="${midY + 13}" width="8" height="4" rx="0.5" fill="#9A958C"/>
      <!-- CP2102 USB-UART QFN square IC -->
      <rect x="${cx - 12}" y="${midY + 34}" width="24" height="24" rx="1.5" fill="#23211F" stroke="#524D47" stroke-width="1"/>
      <circle cx="${cx - 7}" cy="${midY + 39}" r="1.4" fill="#8C8780"/>
      <!-- Power LED (merah redup) + Onboard GPIO2 LED (menyala saat D2 HIGH) -->
      <rect x="${cx - 22}" y="${midY + 42}" width="6" height="4" rx="0.8" fill="#B83B12"/>
      <rect x="${cx + 16}" y="${midY + 42}" width="6" height="4" rx="0.8" fill="${gpio2High ? '#38BDF8' : '#3A4A58'}"/>
      ${gpio2High ? `<circle cx="${cx + 19}" cy="${midY + 44}" r="6" fill="rgba(56,189,248,0.45)"/>` : ''}
    `;

    let usbPorts = '';
    if (spec.usb === 'dual-c') {
      usbPorts = `
        <rect x="${cx - 28}" y="${by + h - 18}" width="22" height="24" rx="4" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.3"/>
        <rect x="${cx + 6}" y="${by + h - 18}" width="22" height="24" rx="4" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.3"/>
      `;
    } else if (spec.usb === 'usbc') {
      usbPorts = `
        <rect x="${cx - 13}" y="${by + h - 16}" width="26" height="22" rx="5" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.3"/>
      `;
    } else {
      usbPorts = `
        <path d="M ${cx - 16} ${by + h - 22} H ${cx + 16} V ${by + h + 4} L ${cx + 19} ${by + h + 7} H ${cx - 19} L ${cx - 16} ${by + h + 4} Z" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.3"/>
        <rect x="${cx - 10}" y="${by + h - 13}" width="20" height="12" rx="1" fill="#8E8981"/>
      `;
    }

    const rgbLed = spec.rgb
      ? `<rect x="${cx - 5}" y="${midY - 6}" width="10" height="10" rx="1.5" fill="#F2EFEA" stroke="#7A736B" stroke-width="0.9"/>
         <circle cx="${cx}" cy="${midY - 1}" r="2.6" fill="#E85D2F"/>`
      : '';

    const shieldFill = spec.id === 'ESP32' ? '#9E9B97' : '#CFCBC4';
    const shieldInk = spec.id === 'ESP32' ? '#F2F0EC' : '#35322F';
    const fontSize = spec.id === 'ESP32' ? 14 : 11;

    return `
      <!-- Main Black PCB with subtle copper border -->
      <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="7" fill="#161514" stroke="#363330" stroke-width="1.8"/>
      <!-- Pin header black plastic strips -->
      <rect x="${bx + 4}" y="${by + 30}" width="12" height="${h - 48}" rx="2" fill="#201E1C"/>
      <rect x="${bx + w - 16}" y="${by + 30}" width="12" height="${h - 48}" rx="2" fill="#201E1C"/>
      <!-- Top PCB Antenna extension -->
      <rect x="${shieldX}" y="${by - 14}" width="${shieldW}" height="38" rx="1.5" fill="#252321" stroke="#45413D" stroke-width="1.2"/>
      <path d="M ${shieldX + 7} ${by + 14} V ${by - 5} H ${shieldX + 16} V ${by + 10} H ${shieldX + 25} V ${by - 5} H ${shieldX + 34} V ${by + 10} H ${shieldX + 43} V ${by - 5} H ${shieldX + 52} V ${by + 14}" fill="none" stroke="#856E3E" stroke-width="2.2" stroke-linecap="square"/>
      <circle cx="${shieldX + shieldW - 14}" cy="${by + 17}" r="1.8" fill="#E2BE42"/>
      <circle cx="${shieldX + shieldW - 7}" cy="${by + 17}" r="1.8" fill="#E2BE42"/>
      <!-- Module carrier PCB & RF Metal Shield -->
      <rect x="${shieldX - 2}" y="${shieldY - 2}" width="${shieldW + 4}" height="${shieldH + 10}" rx="2" fill="#22201E"/>
      <rect x="${shieldX}" y="${shieldY}" width="${shieldW}" height="${shieldH}" rx="2.5" fill="${shieldFill}" stroke="#6B6761" stroke-width="1.3"/>
      ${castPads}
      <text x="${cx}" y="${shieldY + 34}" text-anchor="middle" fill="${shieldInk}" font-family="Segoe UI, sans-serif" font-size="${fontSize}" font-weight="700">${spec.shieldText}</text>
      <!-- Espressif-style signal wave icon -->
      <circle cx="${cx}" cy="${shieldY + 58}" r="14" fill="none" stroke="#6B6761" stroke-width="1.3" opacity="0.6"/>
      <path d="M ${cx - 9} ${shieldY + 57} A 10 10 0 0 1 ${cx + 9} ${shieldY + 57}" fill="none" stroke="#6B6761" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M ${cx - 5} ${shieldY + 62} A 6 6 0 0 1 ${cx + 5} ${shieldY + 62}" fill="none" stroke="#6B6761" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${shieldY + 66}" r="2" fill="#6B6761"/>
      ${rgbLed}
      ${spec.id === 'ESP32-C3' ? '' : smdBlock}
      <!-- EN / RST & BOOT buttons -->
      <rect x="${bx + 36}" y="${by + h - 42}" width="13" height="16" rx="1.5" fill="#46423D" stroke="#6E6962" stroke-width="1"/>
      <circle cx="${bx + 42.5}" cy="${by + h - 34}" r="3.2" fill="#1F1D1B"/>
      <text x="${bx + 42.5}" y="${by + h - 46}" text-anchor="middle" fill="#BDB6AC" font-family="Consolas, monospace" font-size="7">EN</text>
      <rect x="${bx + w - 49}" y="${by + h - 42}" width="13" height="16" rx="1.5" fill="#46423D" stroke="#6E6962" stroke-width="1"/>
      <circle cx="${bx + w - 42.5}" cy="${by + h - 34}" r="3.2" fill="#1F1D1B"/>
      <text x="${bx + w - 42.5}" y="${by + h - 46}" text-anchor="middle" fill="#BDB6AC" font-family="Consolas, monospace" font-size="7">BOOT</text>
      ${usbPorts}
    `;
  }

  function renderBoardSvg(boardId, activePins, wiringFrom, boardPos, isSelected) {
    const spec = getBoardSpec(boardId);
    const pos = boardPos || BOARD_DEFAULT_POS;
    const bx = Number.isFinite(pos.x) ? pos.x : BOARD_DEFAULT_POS.x;
    const by = Number.isFinite(pos.y) ? pos.y : BOARD_DEFAULT_POS.y;
    const rot = normalizeRotation(pos.rotate);
    const cx = spec.w / 2;
    const cy = spec.h / 2;
    const pins = getBoardLocalPins(boardId);
    const selectOutline = isSelected
      ? `<rect x="-6" y="-18" width="${spec.w + 12}" height="${spec.h + 28}" rx="10" fill="none" stroke="#E86032" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/>`
      : '';

    const pinNodes = pins.map((p) => {
      const gpioKey = p.short.replace(/^D/, '');
      const isHigh = Boolean(activePins && activePins[gpioKey]);
      const isStart = wiringFrom === p.id;
      const fill = isStart ? '#FFFFFF' : (isHigh ? '#EA580C' : '#E2BE42');
      const stroke = isStart ? '#EA580C' : (isHigh ? '#FFFFFF' : '#6A5616');
      const isLeft = p.side === 'left';
      const labelX = isLeft ? p.x + 8 : p.x - 8;
      const anchor = isLeft ? 'start' : 'end';
      return `
        <g class="pin-group" data-pin-id="${p.id}" data-pin-label="${p.id}" tabindex="0" role="button" aria-label="Pin ${p.id}">
          <circle cx="${p.x}" cy="${p.y}" r="8" fill="transparent"/>
          <circle class="pin-pad" cx="${p.x}" cy="${p.y}" r="4.2" fill="${fill}" stroke="${stroke}" stroke-width="${isStart ? 2.4 : 1.2}"/>
          <text x="${labelX}" y="${p.y + 2.8}" text-anchor="${anchor}" fill="#DED9D0" font-family="Consolas, monospace" font-size="7.4" pointer-events="none">${p.short}</text>
        </g>
      `;
    }).join('');

    let boardBody = '';
    if (spec.id === 'Arduino Uno') {
      const w = spec.w;
      const h = spec.h;
      boardBody = `
        <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="#1F4A5C" stroke="#366E85" stroke-width="2"/>
        <rect x="62" y="-8" width="52" height="32" rx="3" fill="#C9C5BE" stroke="#6E6A63" stroke-width="1.4"/>
        <rect x="70" y="-2" width="36" height="18" rx="1" fill="#8C8780"/>
        <rect x="128" y="6" width="26" height="34" rx="3" fill="#23211F" stroke="#4D4843" stroke-width="1"/>
        <rect x="60" y="132" width="56" height="118" rx="4" fill="#1D1B1A" stroke="#4A4642" stroke-width="1.2"/>
        <circle cx="88" cy="144" r="4.5" fill="#2F2C2A"/>
        <text x="88" y="194" text-anchor="middle" fill="#B5AFA6" font-family="Consolas, monospace" font-size="8.5">ATmega328P</text>
        <text x="88" y="78" text-anchor="middle" fill="#F4F1EC" font-family="Segoe UI, sans-serif" font-size="14" font-weight="700">ARDUINO</text>
        <text x="88" y="96" text-anchor="middle" fill="#D5D0C8" font-family="Consolas, monospace" font-size="11">UNO R3</text>
        <circle cx="36" cy="24" r="7" fill="#D5D0C8" stroke="#524C45" stroke-width="1.2"/>
        <circle cx="36" cy="24" r="3.8" fill="#B83B12"/>
      `;
    } else {
      boardBody = renderEspFamilyBody(spec, 0, 0, activePins);
    }

    return `
      <g class="board-svg" data-board-node="1" transform="translate(${bx}, ${by}) rotate(${rot} ${cx} ${cy})">
        ${selectOutline}
        ${boardBody}
        ${pinNodes}
      </g>
    `;
  }

  function renderBoardPreviewSvg(boardId) {
    const spec = getBoardSpec(boardId);
    const bodySvg = spec.id === 'Arduino Uno'
      ? renderBoardSvg(boardId, {}, null, { x: 0, y: 0, rotate: 0 }, false)
      : renderEspFamilyBody(spec, 0, 0, {});
    const pins = getBoardLocalPins(boardId).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#E2BE42"/>`).join('');
    const cx = spec.w / 2;
    const cy = spec.h / 2;
    return `
      <svg class="board-preview-svg" viewBox="0 0 380 200" width="380" height="200" aria-hidden="true">
        <rect width="380" height="200" fill="#181715"/>
        <g transform="translate(190 100) rotate(90) scale(0.84) translate(${-cx} ${-cy})">
          ${bodySvg}
          ${spec.id === 'Arduino Uno' ? '' : pins}
        </g>
      </svg>
    `;
  }

  function renderPartSvg(part, state) {
    const x = part.x;
    const y = part.y;
    const rot = normalizeRotation(part.rotate);
    const dims = getPartDims(part.kind);
    const cx = dims.w / 2;
    const cy = dims.h / 2;
    const isSelected = state.selectedPartId === part.id;
    const localPins = getPartLocalPins(part);
    const selectBox = isSelected ? 'stroke="#E86032" stroke-width="2" stroke-dasharray="4 3"' : 'stroke="transparent"';

    const pinHtml = localPins.map((p) => {
      const isStart = state.wiringFrom === p.id;
      return `
        <g class="pin-group" data-pin-id="${p.id}" data-pin-label="${p.id}" tabindex="0" role="button" aria-label="Pin ${p.id}">
          <circle cx="${p.x}" cy="${p.y}" r="9" fill="transparent"/>
          <circle class="pin-pad" cx="${p.x}" cy="${p.y}" r="4.8" fill="${isStart ? '#FFFFFF' : '#E2BE42'}" stroke="${isStart ? '#E86032' : '#574612'}" stroke-width="${isStart ? 2.4 : 1.3}"/>
        </g>
      `;
    }).join('');

    let body = '';
    let labelText = part.label || '';
    const boxW = dims.w;
    const boxH = dims.h;

    if (part.kind === 'led') {
      const isLit = state.litLeds.includes(part.id);
      const palettes = {
        red: { off: '#8C2D25', on: '#FF3B30', glow: 'rgba(255,59,48,0.42)' },
        amber: { off: '#8F6218', on: '#F59E0B', glow: 'rgba(245,158,11,0.42)' },
        green: { off: '#26613A', on: '#22C55E', glow: 'rgba(34,197,94,0.42)' }
      };
      const pal = palettes[part.color] || palettes.red;
      body = `
        ${isLit ? `<circle cx="30" cy="24" r="24" fill="${pal.glow}"/>` : ''}
        <line x1="20" y1="42" x2="20" y2="66" stroke="#BDB7AE" stroke-width="3"/>
        <line x1="40" y1="42" x2="40" y2="66" stroke="#BDB7AE" stroke-width="3"/>
        <path d="M 14 40 L 14 22 A 16 16 0 0 1 46 22 L 46 40 Z" fill="${isLit ? pal.on : pal.off}" stroke="#1E1C1A" stroke-width="1.6"/>
        <rect x="11" y="38" width="38" height="6" rx="2" fill="${isLit ? pal.on : pal.off}" stroke="#1E1C1A" stroke-width="1.4"/>
        <ellipse cx="24" cy="18" rx="4" ry="6" fill="#FFFFFF" opacity="${isLit ? 0.65 : 0.25}"/>
        <text x="11" y="59" text-anchor="middle" fill="#F4F1EC" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
        <text x="49" y="59" text-anchor="middle" fill="#D6D2CB" font-family="Consolas, monospace" font-size="9" font-weight="700">-</text>
      `;
    } else if (part.kind === 'resistor') {
      body = `
        <line x1="4" y1="18" x2="88" y2="18" stroke="#BDB7AE" stroke-width="3.5"/>
        <rect x="18" y="8" width="56" height="20" rx="7" fill="#D2B48C" stroke="#7A5F3D" stroke-width="1.4"/>
        <rect x="27" y="8" width="6" height="20" fill="#B8291E"/>
        <rect x="38" y="8" width="6" height="20" fill="#B8291E"/>
        <rect x="49" y="8" width="6" height="20" fill="#6B3E26"/>
        <rect x="62" y="8" width="5" height="20" fill="#C9A24B"/>
      `;
    } else if (part.kind === 'button') {
      const pressed = Boolean(state.buttonPressed[part.id]);
      labelText = part.label ? `${part.label}${pressed ? ' (ON)' : ''}` : '';
      body = `
        <line x1="4" y1="26" x2="14" y2="26" stroke="#BDB7AE" stroke-width="3.2"/>
        <line x1="54" y1="26" x2="64" y2="26" stroke="#BDB7AE" stroke-width="3.2"/>
        <rect x="12" y="4" width="44" height="44" rx="5" fill="#2A2724" stroke="#5E5851" stroke-width="1.5"/>
        <rect x="16" y="8" width="36" height="36" rx="3" fill="#C9C5BE"/>
        <circle cx="34" cy="26" r="13" fill="${pressed ? '#B83B12' : '#24211F'}" stroke="#4D4843" stroke-width="1.5" class="part-button-cap" data-toggle-btn="${part.id}"/>
      `;
    } else if (part.kind === 'buzzer') {
      const active = state.activeBuzzers.includes(part.id);
      labelText = part.label ? `${part.label}${active ? ' (BIP!)' : ''}` : '';
      body = `
        ${active ? '<circle cx="34" cy="30" r="32" fill="none" stroke="#E86032" stroke-width="2" stroke-dasharray="5 4"/>' : ''}
        <line x1="22" y1="54" x2="22" y2="66" stroke="#BDB7AE" stroke-width="3"/>
        <line x1="46" y1="54" x2="46" y2="66" stroke="#BDB7AE" stroke-width="3"/>
        <circle cx="34" cy="30" r="26" fill="#23201E" stroke="${active ? '#E86032' : '#57524C'}" stroke-width="2"/>
        <circle cx="34" cy="30" r="7" fill="#0E0D0C" stroke="#7A736B" stroke-width="1.5"/>
        <text x="20" y="21" fill="#E6E1D9" font-family="Segoe UI, sans-serif" font-size="11" font-weight="700">+</text>
      `;
    } else if (part.kind === 'dht22') {
      body = `
        <line x1="18" y1="70" x2="18" y2="84" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="38" y1="70" x2="38" y2="84" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="58" y1="70" x2="58" y2="84" stroke="#BDB7AE" stroke-width="2.8"/>
        <rect x="8" y="6" width="60" height="64" rx="5" fill="#F2EFEA" stroke="#8C857B" stroke-width="1.6"/>
        <g fill="#524C45" opacity="0.72">
          <rect x="16" y="14" width="12" height="7" rx="1"/><rect x="32" y="14" width="12" height="7" rx="1"/><rect x="48" y="14" width="12" height="7" rx="1"/>
          <rect x="16" y="26" width="12" height="7" rx="1"/><rect x="32" y="26" width="12" height="7" rx="1"/><rect x="48" y="26" width="12" height="7" rx="1"/>
        </g>
        <text x="38" y="54" text-anchor="middle" fill="#B83B12" font-family="Consolas, monospace" font-size="11" font-weight="700">${state.tempC} C</text>
      `;
    } else if (part.kind === 'hc-sr04') {
      body = `
        <line x1="26" y1="58" x2="26" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="48" y1="58" x2="48" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="70" y1="58" x2="70" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="92" y1="58" x2="92" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <rect x="6" y="6" width="106" height="54" rx="5" fill="#2A4659" stroke="#4D6E85" stroke-width="1.6"/>
        <circle cx="32" cy="33" r="18" fill="#C9C5BE" stroke="#59544E" stroke-width="1.5"/>
        <circle cx="32" cy="33" r="12" fill="#3B3835"/>
        <circle cx="86" cy="33" r="18" fill="#C9C5BE" stroke="#59544E" stroke-width="1.5"/>
        <circle cx="86" cy="33" r="12" fill="#3B3835"/>
        <text x="59" y="36" text-anchor="middle" fill="#F4F1EC" font-family="Consolas, monospace" font-size="9.5" font-weight="700">${state.distanceCm}cm</text>
      `;
    } else if (part.kind === 'pot') {
      const angle = -135 + (state.potValue / 1023) * 270;
      labelText = part.label ? `${part.label} (${state.potValue})` : '';
      body = `
        <line x1="16" y1="56" x2="16" y2="70" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="36" y1="56" x2="36" y2="70" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="56" y1="56" x2="56" y2="70" stroke="#BDB7AE" stroke-width="2.8"/>
        <rect x="8" y="6" width="56" height="52" rx="6" fill="#2F4554" stroke="#526E82" stroke-width="1.4"/>
        <circle cx="36" cy="32" r="18" fill="#D5D0C8" stroke="#4A4540" stroke-width="1.6"/>
        <g transform="rotate(${angle} 36 32)">
          <line x1="36" y1="32" x2="36" y2="17" stroke="#B83B12" stroke-width="3" stroke-linecap="round"/>
        </g>
      `;
    } else if (part.kind === 'rgb-led') {
      const rOn = state.litLeds.includes(`${part.id}:R`);
      const gOn = state.litLeds.includes(`${part.id}:G`);
      const bOn = state.litLeds.includes(`${part.id}:B`);
      const anyOn = rOn || gOn || bOn;
      const mixFill = anyOn
        ? `rgb(${rOn ? 245 : 40}, ${gOn ? 210 : 40}, ${bOn ? 250 : 45})`
        : '#D5D0C8';
      body = `
        ${anyOn ? `<circle cx="33" cy="24" r="24" fill="${mixFill}" opacity="0.38"/>` : ''}
        <line x1="12" y1="42" x2="12" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <line x1="26" y1="42" x2="26" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <line x1="40" y1="42" x2="40" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <line x1="54" y1="42" x2="54" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <path d="M 16 40 L 16 22 A 17 17 0 0 1 50 22 L 50 40 Z" fill="${mixFill}" stroke="#3A3632" stroke-width="1.6"/>
        <rect x="12" y="38" width="42" height="6" rx="2" fill="${mixFill}" stroke="#3A3632" stroke-width="1.3"/>
      `;
    } else if (part.kind === 'switch') {
      const on = Boolean(state.buttonPressed[part.id]);
      labelText = part.label ? `${part.label} (${on ? 'ON' : 'OFF'})` : '';
      body = `
        <line x1="4" y1="22" x2="14" y2="22" stroke="#BDB7AE" stroke-width="3"/>
        <line x1="58" y1="22" x2="68" y2="22" stroke="#BDB7AE" stroke-width="3"/>
        <rect x="12" y="6" width="48" height="32" rx="5" fill="#2A2724" stroke="#5E5851" stroke-width="1.5"/>
        <rect x="18" y="14" width="36" height="16" rx="8" fill="#161514" stroke="#4D4843" stroke-width="1"/>
        <rect x="${on ? 35 : 20}" y="15" width="17" height="14" rx="6" fill="${on ? '#E85D2F' : '#A6A098'}" class="part-button-cap" data-toggle-btn="${part.id}"/>
      `;
    } else if (part.kind === 'servo') {
      const deg = state.servoAngle || 0;
      labelText = part.label ? `${part.label} (${deg} deg)` : '';
      body = `
        <line x1="24" y1="64" x2="24" y2="80" stroke="#78716C" stroke-width="2.6"/>
        <line x1="44" y1="64" x2="44" y2="80" stroke="#EF4444" stroke-width="2.6"/>
        <line x1="64" y1="64" x2="64" y2="80" stroke="#F59E0B" stroke-width="2.6"/>
        <rect x="10" y="14" width="68" height="50" rx="4" fill="#1E4A7A" stroke="#3B72B0" stroke-width="1.6"/>
        <rect x="2" y="24" width="84" height="10" rx="2" fill="#1E4A7A" stroke="#3B72B0" stroke-width="1"/>
        <circle cx="34" cy="39" r="14" fill="#16375C" stroke="#5C8EC4" stroke-width="1.4"/>
        <g transform="rotate(${deg - 90} 34 39)">
          <rect x="30" y="12" width="8" height="32" rx="4" fill="#F2EFEA" stroke="#6B655E" stroke-width="1.2"/>
          <circle cx="34" cy="39" r="4" fill="#B83B12"/>
        </g>
      `;
    } else if (part.kind === 'oled') {
      const txt = (state.oledText || 'Siap').slice(0, 15);
      body = `
        <line x1="24" y1="70" x2="24" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="44" y1="70" x2="44" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="64" y1="70" x2="64" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="84" y1="70" x2="84" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <rect x="4" y="6" width="100" height="66" rx="5" fill="#1F3B57" stroke="#3D638A" stroke-width="1.5"/>
        <rect x="10" y="14" width="88" height="46" rx="2" fill="#0A1017" stroke="#2D4359" stroke-width="1.2"/>
        <text x="54" y="32" text-anchor="middle" fill="#67E8F9" font-family="Consolas, monospace" font-size="8.2">OLED 128x64</text>
        <text x="54" y="48" text-anchor="middle" fill="#F4F1EC" font-family="Consolas, monospace" font-size="9.5" font-weight="700">${svgText(txt)}</text>
      `;
    } else if (part.kind === 'relay') {
      const active = state.activeRelays.includes(part.id);
      body = `
        <line x1="22" y1="60" x2="22" y2="74" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="44" y1="60" x2="44" y2="74" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="66" y1="60" x2="66" y2="74" stroke="#BDB7AE" stroke-width="2.6"/>
        <rect x="6" y="6" width="76" height="56" rx="4" fill="#234733" stroke="#3E7557" stroke-width="1.5"/>
        <rect x="14" y="12" width="40" height="40" rx="3" fill="#1D4ED8" stroke="#60A5FA" stroke-width="1.2"/>
        <rect x="58" y="14" width="18" height="36" rx="2" fill="#22C55E" stroke="#15803D" stroke-width="1"/>
        <circle cx="34" cy="24" r="4" fill="${active ? '#FF3B30' : '#4A4540'}"/>
        <text x="34" y="44" text-anchor="middle" fill="#E6E1D9" font-family="Consolas, monospace" font-size="8.2">${active ? 'ON' : 'OFF'}</text>
      `;
    } else if (part.kind === 'pir') {
      const motion = Boolean(state.pirMotion);
      labelText = part.label ? `${part.label}${motion ? ' (GERAK!)' : ''}` : '';
      body = `
        <line x1="20" y1="62" x2="20" y2="76" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="40" y1="62" x2="40" y2="76" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="60" y1="62" x2="60" y2="76" stroke="#BDB7AE" stroke-width="2.6"/>
        <rect x="8" y="6" width="64" height="58" rx="5" fill="#234733" stroke="${motion ? '#E85D2F' : '#3E7557'}" stroke-width="1.8"/>
        <circle cx="40" cy="35" r="22" fill="#F2EFEA" stroke="#B6AEA2" stroke-width="1.5" class="part-pir-dome" data-toggle-pir="1"/>
        <circle cx="40" cy="35" r="13" fill="none" stroke="#CFC7BC" stroke-width="1.2" pointer-events="none"/>
        <circle cx="40" cy="35" r="5" fill="${motion ? '#E85D2F' : '#BDB6AC'}" pointer-events="none"/>
      `;
    } else if (part.kind === 'ldr') {
      labelText = part.label ? `${part.label} (${state.lightPct}%)` : '';
      body = `
        <line x1="20" y1="44" x2="20" y2="60" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="40" y1="44" x2="40" y2="60" stroke="#BDB7AE" stroke-width="2.8"/>
        <circle cx="30" cy="26" r="18" fill="#D9A36B" stroke="#7A4E22" stroke-width="1.6"/>
        <path d="M 18 20 H 42 M 18 26 H 42 M 18 32 H 42" stroke="#991B1B" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (part.kind === 'breadboard') {
      let holes = '';
      for (let col = 0; col < 15; col += 1) {
        const hx = 34 + col * 12;
        holes += `<rect x="${hx}" y="16" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="108" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="35" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="44" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="53" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="71" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="80" width="3.5" height="3.5" rx="0.6"/>`;
        holes += `<rect x="${hx}" y="89" width="3.5" height="3.5" rx="0.6"/>`;
      }
      body = `
        <rect x="3" y="3" width="230" height="122" rx="7" fill="#F2EFE9" stroke="#ABA49A" stroke-width="1.6"/>
        <rect x="8" y="8" width="220" height="112" rx="4" fill="#FAF8F4" stroke="#DED8CE" stroke-width="1"/>
        <!-- Jalur daya atas (+ merah) dan bawah (- biru) -->
        <line x1="16" y1="12" x2="220" y2="12" stroke="#DC2626" stroke-width="1.6"/>
        <line x1="16" y1="116" x2="220" y2="116" stroke="#2563EB" stroke-width="1.6"/>
        <text x="11" y="21" fill="#B91C1C" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
        <text x="11" y="113" fill="#1D4ED8" font-family="Consolas, monospace" font-size="10" font-weight="700">-</text>
        <!-- Parit tengah IC -->
        <rect x="8" y="60" width="220" height="8" fill="#E3DDD3"/>
        <line x1="8" y1="60" x2="228" y2="60" stroke="#CCC5B9" stroke-width="0.9"/>
        <line x1="8" y1="68" x2="228" y2="68" stroke="#CCC5B9" stroke-width="0.9"/>
        <!-- Matriks lubang tie-point breadboard -->
        <g fill="#3E3A35" opacity="0.78">${holes}</g>
        <!-- Penanda 3 jalur vertikal aktif A / B / C -->
        <line x1="68" y1="44" x2="68" y2="84" stroke="#B8542C" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.45"/>
        <line x1="118" y1="44" x2="118" y2="84" stroke="#B8542C" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.45"/>
        <line x1="168" y1="44" x2="168" y2="84" stroke="#B8542C" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.45"/>
      `;
    }

    // Label tetap tegak terbaca di atas batas kotak hasil rotasi.
    const labelY = rot % 180 === 0 ? -6 : Math.round(cy - boxW / 2 - 8);
    const labelSvg = labelText
      ? `<text x="${cx}" y="${labelY}" text-anchor="middle" fill="#F3EFEA" stroke="#181715" stroke-width="3" stroke-linejoin="round" paint-order="stroke" font-family="Segoe UI, sans-serif" font-size="10" font-weight="600" pointer-events="none">${svgText(labelText)}</text>`
      : '';

    return `
      <g class="part-node" data-part-id="${part.id}" transform="translate(${x}, ${y})">
        <g transform="rotate(${rot} ${cx} ${cy})">
          <rect class="part-drag-hit" x="-4" y="-4" width="${boxW + 8}" height="${boxH + 8}" rx="8" fill="transparent" ${selectBox}/>
          ${body}
          ${pinHtml}
        </g>
        ${labelSvg}
      </g>
    `;
  }

  // Pratinjau mini SVG realistis untuk setiap kartu di sidebar visual ESP32 Kit.
  function renderKitThumbSvg(item) {
    const fakePart = { id: 'thumb', kind: item.kind, label: '', x: 0, y: 0, rotate: 0, color: item.color || 'standard' };
    const fakeState = {
      selectedPartId: null,
      wiringFrom: null,
      litLeds: item.kind === 'rgb-led' ? ['thumb:R', 'thumb:B'] : [],
      activeBuzzers: [],
      activeRelays: [],
      servoAngle: 45,
      oledText: 'IoT OK',
      pirMotion: false,
      buttonPressed: {},
      distanceCm: 20,
      tempC: 26,
      potValue: 512,
      lightPct: 75
    };
    const d = getPartDims(item.kind);
    const padX = 12;
    const padY = 10;
    const vbW = d.w + padX * 2;
    const vbH = d.h + padY * 2;
    const rawSvg = renderPartSvg(fakePart, fakeState).replaceAll('tabindex="0"', 'tabindex="-1"');
    return `
      <svg class="kit-thumb-svg" viewBox="${-padX} ${-padY} ${vbW} ${vbH}" width="96" height="64" aria-hidden="true">
        ${rawSvg}
      </svg>
    `;
  }

  return {
    BOARD_CATALOG,
    BOARD_DEFAULT_POS,
    KIT_CATALOG,
    getBoardSpec,
    getBoardBounds,
    getBoardPins,
    getPartDims,
    getPartBounds,
    getPartPins,
    normalizeRotation,
    renderBoardSvg,
    renderBoardPreviewSvg,
    renderPartSvg,
    renderKitThumbSvg
  };
})();
