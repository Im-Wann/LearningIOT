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
      w: 108,
      h: 222,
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
      w: 108,
      h: 234,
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
      w: 108,
      h: 246,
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
      w: 108,
      h: 166,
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
      w: 108,
      h: 210,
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
      w: 108,
      h: 198,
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
      w: 148,
      h: 220,
      usb: 'usb-b',
      rgb: false,
      shieldText: 'ARDUINO',
      leftPins: ['RST', '3V3', '5V', 'GND1', 'GND2', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'],
      rightPins: ['D13', 'D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2']
    }
  ];

  const KIT_CATALOG = [
    { kind: 'breadboard', color: 'standard', label: 'Mini Breadboard', swatch: '#EAE5DC', group: 'Dasar' },
    { kind: 'breadboard-medium', color: 'standard', label: 'Medium Breadboard', swatch: '#EAE5DC', group: 'Dasar' },
    { kind: 'breadboard-large', color: 'standard', label: 'Large Breadboard', swatch: '#EAE5DC', group: 'Dasar' },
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

  const BOARD_DEFAULT_POS = { x: 56, y: 118, rotate: 0 };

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
    breadboard: { w: 400, h: 228 },
    'breadboard-medium': { w: 580, h: 228 },
    'breadboard-large': { w: 796, h: 228 }
  };

  const BREADBOARD_SPECS = {
    breadboard: { cols: 30, railGroups: 5, w: 400, h: 228 },
    'breadboard-medium': { cols: 45, railGroups: 7, w: 580, h: 228 },
    'breadboard-large': { cols: 63, railGroups: 10, w: 796, h: 228 }
  };

  function isBreadboardKind(kind) {
    return Boolean(BREADBOARD_SPECS[kind]);
  }

  function getBreadboardSpec(kind) {
    return BREADBOARD_SPECS[kind] || BREADBOARD_SPECS.breadboard;
  }

  function buildBreadboardHoles(cols, railGroups) {
    const holes = [];
    const railSpan = railGroups * 6 - 1;
    const railStartCol = (cols - railSpan) / 2;
    for (let g = 0; g < railGroups; g += 1) {
      for (let i = 0; i < 5; i += 1) {
        const idx = g * 5 + i + 1;
        const hx = Math.round(26 + (railStartCol + g * 6 + i) * 12);
        holes.push({ key: `tp${idx}`, strip: 'tp', railLabel: '+ Atas', x: hx, y: 18 });
        holes.push({ key: `tn${idx}`, strip: 'tn', railLabel: '- Atas', x: hx, y: 30 });
        holes.push({ key: `bp${idx}`, strip: 'bp', railLabel: '+ Bawah', x: hx, y: 198 });
        holes.push({ key: `bn${idx}`, strip: 'bn', railLabel: '- Bawah', x: hx, y: 210 });
      }
    }
    const topRows = [
      { name: 'a', y: 54 },
      { name: 'b', y: 66 },
      { name: 'c', y: 78 },
      { name: 'd', y: 90 },
      { name: 'e', y: 102 }
    ];
    const botRows = [
      { name: 'f', y: 126 },
      { name: 'g', y: 138 },
      { name: 'h', y: 150 },
      { name: 'i', y: 162 },
      { name: 'j', y: 174 }
    ];
    for (let col = 1; col <= cols; col += 1) {
      const hx = 26 + (col - 1) * 12;
      topRows.forEach((r) => {
        holes.push({ key: `${r.name}${col}`, strip: `t${col}`, railLabel: '', x: hx, y: r.y });
      });
      botRows.forEach((r) => {
        holes.push({ key: `${r.name}${col}`, strip: `b${col}`, railLabel: '', x: hx, y: r.y });
      });
    }
    return holes;
  }

  const BREADBOARD_HOLES_BY_KIND = {
    breadboard: buildBreadboardHoles(30, 5),
    'breadboard-medium': buildBreadboardHoles(45, 7),
    'breadboard-large': buildBreadboardHoles(63, 10)
  };

  // Tata letak lubang mini breadboard 400 tie-point standar Wokwi (pitch 12px).
  const BREADBOARD_HOLES = BREADBOARD_HOLES_BY_KIND.breadboard;

  const LEGACY_BB_PIN_MAP = {
    V1: 'tp1',
    V2: 'tp25',
    G1: 'bn1',
    G2: 'bn25',
    A1: 'a10',
    A2: 'e10',
    B1: 'a15',
    B2: 'e15',
    C1: 'a20',
    C2: 'e20'
  };

  function remapLegacyBreadboardPin(pinId) {
    const idx = String(pinId || '').indexOf(':');
    if (idx < 0) {
      return pinId;
    }
    const pid = pinId.slice(0, idx);
    const key = pinId.slice(idx + 1);
    const mapped = LEGACY_BB_PIN_MAP[key];
    return mapped ? `${pid}:${mapped}` : pinId;
  }

  function getBreadboardStrip(pinId, parts) {
    const idx = String(pinId || '').indexOf(':');
    if (idx < 0) {
      return '';
    }
    const pid = pinId.slice(0, idx);
    const hole = pinId.slice(idx + 1);
    if (Array.isArray(parts)) {
      const owner = parts.find((p) => p.id === pid);
      if (!owner || !isBreadboardKind(owner.kind)) {
        return '';
      }
    }
    if (hole === 'V1' || hole === 'V2' || /^tp\d+$/.test(hole)) return `${pid}:tp`;
    if (/^tn\d+$/.test(hole)) return `${pid}:tn`;
    if (/^bp\d+$/.test(hole)) return `${pid}:bp`;
    if (hole === 'G1' || hole === 'G2' || /^bn\d+$/.test(hole)) return `${pid}:bn`;
    if (hole === 'A1' || hole === 'A2') return `${pid}:la`;
    if (hole === 'B1' || hole === 'B2') return `${pid}:lb`;
    if (hole === 'C1' || hole === 'C2') return `${pid}:lc`;
    const m = /^([a-j])(\d+)$/i.exec(hole);
    if (m) {
      const col = Number(m[2]);
      if (col >= 1 && col <= 63) {
        const row = m[1].toLowerCase();
        return `${pid}:${row <= 'e' ? 't' : 'b'}${col}`;
      }
    }
    return '';
  }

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
    const step = 12;
    const startY = spec.id === 'Arduino Uno' ? 36 : 26;
    const pinInset = spec.id === 'Arduino Uno' ? 10 : 6;

    spec.leftPins.forEach((name, idx) => {
      pins.push({
        id: `${spec.prefix}:${name}`,
        short: name.replace(/GND\d/, 'GND'),
        side: 'left',
        x: pinInset,
        y: Math.round(startY + idx * step)
      });
    });

    spec.rightPins.forEach((name, idx) => {
      pins.push({
        id: `${spec.prefix}:${name}`,
        short: name.replace(/GND\d/, 'GND'),
        side: 'right',
        x: spec.w - pinInset,
        y: Math.round(startY + idx * step)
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
        { id: `${part.id}:A`, short: 'A (+)', side: 'bottom', x: 18, y: 66 },
        { id: `${part.id}:C`, short: 'C (-)', side: 'bottom', x: 42, y: 66 }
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
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 14, y: 84 },
        { id: `${part.id}:DATA`, short: 'DATA', side: 'bottom', x: 38, y: 84 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 62, y: 84 }
      ];
    }
    if (part.kind === 'hc-sr04') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 23, y: 72 },
        { id: `${part.id}:TRIG`, short: 'TRIG', side: 'bottom', x: 47, y: 72 },
        { id: `${part.id}:ECHO`, short: 'ECHO', side: 'bottom', x: 71, y: 72 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 95, y: 72 }
      ];
    }
    if (part.kind === 'pot') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 12, y: 70 },
        { id: `${part.id}:SIG`, short: 'SIG', side: 'bottom', x: 36, y: 70 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 60, y: 70 }
      ];
    }
    if (part.kind === 'rgb-led') {
      return [
        { id: `${part.id}:R`, short: 'R', side: 'bottom', x: 15, y: 66 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 27, y: 66 },
        { id: `${part.id}:G`, short: 'G', side: 'bottom', x: 39, y: 66 },
        { id: `${part.id}:B`, short: 'B', side: 'bottom', x: 51, y: 66 }
      ];
    }
    if (part.kind === 'switch') {
      return [
        { id: `${part.id}:1`, short: '1', side: 'left', x: 6, y: 22 },
        { id: `${part.id}:2`, short: '2', side: 'right', x: 66, y: 22 }
      ];
    }
    if (part.kind === 'servo') {
      return [
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 20, y: 80 },
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 44, y: 80 },
        { id: `${part.id}:SIG`, short: 'SIG', side: 'bottom', x: 68, y: 80 }
      ];
    }
    if (part.kind === 'oled') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 18, y: 84 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 42, y: 84 },
        { id: `${part.id}:SCL`, short: 'SCL', side: 'bottom', x: 66, y: 84 },
        { id: `${part.id}:SDA`, short: 'SDA', side: 'bottom', x: 90, y: 84 }
      ];
    }
    if (part.kind === 'relay') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 20, y: 74 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 44, y: 74 },
        { id: `${part.id}:IN`, short: 'IN', side: 'bottom', x: 68, y: 74 }
      ];
    }
    if (part.kind === 'pir') {
      return [
        { id: `${part.id}:VCC`, short: 'VCC', side: 'bottom', x: 16, y: 76 },
        { id: `${part.id}:OUT`, short: 'OUT', side: 'bottom', x: 40, y: 76 },
        { id: `${part.id}:GND`, short: 'GND', side: 'bottom', x: 64, y: 76 }
      ];
    }
    if (part.kind === 'ldr') {
      return [
        { id: `${part.id}:1`, short: '1', side: 'bottom', x: 18, y: 60 },
        { id: `${part.id}:2`, short: '2', side: 'bottom', x: 42, y: 60 }
      ];
    }
    if (isBreadboardKind(part.kind)) {
      const holes = BREADBOARD_HOLES_BY_KIND[part.kind] || BREADBOARD_HOLES;
      return holes.map((h) => ({
        id: `${part.id}:${h.key}`,
        short: h.key,
        side: 'any',
        strip: `${part.id}:${h.strip}`,
        railLabel: h.railLabel,
        x: h.x,
        y: h.y
      }));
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
        strip: p.strip || '',
        railLabel: p.railLabel || '',
        x: Math.round(part.x + rp.x),
        y: Math.round(part.y + rp.y)
      };
    });
  }

  function renderEspFamilyBody(spec, bx, by, activePins) {
    const w = spec.w;
    const h = spec.h;
    const cx = bx + w / 2;
    const isC3 = spec.id === 'ESP32-C3';
    // Lebar shield dihitung ketat agar label pin kiri/kanan tidak pernah bertabrakan.
    const shieldW = Math.min(48, w - 60);
    const shieldH = isC3 ? 44 : 60;
    const shieldX = cx - shieldW / 2;
    const shieldY = by + 14;
    const gpio2High = Boolean(activePins && activePins['2']);

    let castPads = '';
    for (let i = 0; i < 7; i += 1) {
      const px = shieldX + 5 + i * ((shieldW - 10) / 6);
      castPads += `<rect x="${px - 1.2}" y="${shieldY + shieldH + 1}" width="2.4" height="3.5" fill="#9A958C"/>`;
    }

    const midY = shieldY + shieldH + 8;
    const smdBlock = `
      <!-- AMS1117 3.3V Voltage Regulator -->
      <rect x="${cx - 9}" y="${midY + 5}" width="18" height="10" rx="1.2" fill="#1F1D1B" stroke="#4D4843" stroke-width="0.9"/>
      <rect x="${cx - 5}" y="${midY + 1}" width="10" height="4" fill="#C9C5BE"/>
      <rect x="${cx - 7}" y="${midY + 15}" width="2.6" height="3" fill="#C9C5BE"/>
      <rect x="${cx - 1.3}" y="${midY + 15}" width="2.6" height="3" fill="#C9C5BE"/>
      <rect x="${cx + 4.4}" y="${midY + 15}" width="2.6" height="3" fill="#C9C5BE"/>
      <!-- Small SMD passives -->
      <rect x="${cx - 21}" y="${midY + 4}" width="6" height="3" rx="0.4" fill="#B88E4A"/>
      <rect x="${cx - 21}" y="${midY + 10}" width="6" height="3" rx="0.4" fill="#9A958C"/>
      <rect x="${cx + 15}" y="${midY + 4}" width="6" height="3" rx="0.4" fill="#B88E4A"/>
      <rect x="${cx + 15}" y="${midY + 10}" width="6" height="3" rx="0.4" fill="#9A958C"/>
      <!-- CP2102 USB-UART IC -->
      <rect x="${cx - 9}" y="${midY + 25}" width="18" height="18" rx="1.2" fill="#23211F" stroke="#524D47" stroke-width="0.9"/>
      <circle cx="${cx - 5}" cy="${midY + 29}" r="1.1" fill="#8C8780"/>
      <!-- Power LED + Onboard GPIO2 LED -->
      <rect x="${cx - 17}" y="${midY + 32}" width="5" height="3.2" rx="0.6" fill="#B83B12"/>
      <rect x="${cx + 12}" y="${midY + 32}" width="5" height="3.2" rx="0.6" fill="${gpio2High ? '#38BDF8' : '#3A4A58'}"/>
      ${gpio2High ? `<circle cx="${cx + 14.5}" cy="${midY + 33.6}" r="5" fill="rgba(56,189,248,0.45)"/>` : ''}
    `;

    let usbPorts = '';
    if (spec.usb === 'dual-c') {
      usbPorts = `
        <rect x="${cx - 20}" y="${by + h - 14}" width="16" height="18" rx="3" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.1"/>
        <rect x="${cx + 4}" y="${by + h - 14}" width="16" height="18" rx="3" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.1"/>
      `;
    } else if (spec.usb === 'usbc') {
      usbPorts = `
        <rect x="${cx - 10}" y="${by + h - 13}" width="20" height="17" rx="4" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.1"/>
      `;
    } else {
      usbPorts = `
        <path d="M ${cx - 12} ${by + h - 16} H ${cx + 12} V ${by + h + 3} L ${cx + 14} ${by + h + 5} H ${cx - 14} L ${cx - 12} ${by + h + 3} Z" fill="#CFCBC4" stroke="#6E6A63" stroke-width="1.1"/>
        <rect x="${cx - 8}" y="${by + h - 10}" width="16" height="9" rx="1" fill="#8E8981"/>
      `;
    }

    const rgbLed = spec.rgb
      ? `<rect x="${cx - 4}" y="${midY - 4}" width="8" height="8" rx="1.2" fill="#F2EFEA" stroke="#7A736B" stroke-width="0.8"/>
         <circle cx="${cx}" cy="${midY}" r="2.1" fill="#E85D2F"/>`
      : '';

    const shieldFill = spec.id === 'ESP32' ? '#9E9B97' : '#CFCBC4';
    const shieldInk = spec.id === 'ESP32' ? '#F2F0EC' : '#35322F';
    const fontSize = spec.id === 'ESP32' ? 11 : (isC3 ? 8.5 : 9);
    const waveCy = shieldY + (isC3 ? 33 : 42);
    const waveR = isC3 ? 8 : 10;

    return `
      <!-- Main Black PCB -->
      <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="6" fill="#161514" stroke="#363330" stroke-width="1.5"/>
      <!-- Pin header black plastic strips -->
      <rect x="${bx + 2}" y="${by + 18}" width="8" height="${h - 32}" rx="1.5" fill="#201E1C"/>
      <rect x="${bx + w - 10}" y="${by + 18}" width="8" height="${h - 32}" rx="1.5" fill="#201E1C"/>
      <!-- Top PCB Antenna extension -->
      <rect x="${shieldX}" y="${by - 10}" width="${shieldW}" height="25" rx="1.5" fill="#252321" stroke="#45413D" stroke-width="1.1"/>
      <path d="M ${shieldX + 5} ${by + 10} V ${by - 4} H ${shieldX + 12} V ${by + 7} H ${shieldX + 19} V ${by - 4} H ${shieldX + 26} V ${by + 7} H ${shieldX + 33} V ${by - 4} H ${shieldX + 39} V ${by + 10}" fill="none" stroke="#856E3E" stroke-width="1.8" stroke-linecap="square"/>
      <circle cx="${shieldX + shieldW - 10}" cy="${by + 11}" r="1.4" fill="#E2BE42"/>
      <circle cx="${shieldX + shieldW - 5}" cy="${by + 11}" r="1.4" fill="#E2BE42"/>
      <!-- Module carrier PCB & RF Metal Shield -->
      <rect x="${shieldX - 1.5}" y="${shieldY - 1.5}" width="${shieldW + 3}" height="${shieldH + 6}" rx="1.5" fill="#22201E"/>
      <rect x="${shieldX}" y="${shieldY}" width="${shieldW}" height="${shieldH}" rx="2" fill="${shieldFill}" stroke="#6B6761" stroke-width="1.1"/>
      ${castPads}
      <text x="${cx}" y="${shieldY + (isC3 ? 19 : 23)}" text-anchor="middle" fill="${shieldInk}" font-family="Segoe UI, sans-serif" font-size="${fontSize}" font-weight="700">${spec.shieldText}</text>
      <!-- Espressif-style signal wave icon -->
      <circle cx="${cx}" cy="${waveCy}" r="${waveR}" fill="none" stroke="#6B6761" stroke-width="1.1" opacity="0.6"/>
      <path d="M ${cx - 6.5} ${waveCy - 0.5} A 7 7 0 0 1 ${cx + 6.5} ${waveCy - 0.5}" fill="none" stroke="#6B6761" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M ${cx - 3.5} ${waveCy + 3} A 4 4 0 0 1 ${cx + 3.5} ${waveCy + 3}" fill="none" stroke="#6B6761" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${waveCy + 5.5}" r="1.5" fill="#6B6761"/>
      ${rgbLed}
      ${isC3 ? '' : smdBlock}
      <!-- EN / RST & BOOT buttons -->
      <rect x="${bx + 24}" y="${by + h - 30}" width="10" height="12" rx="1.2" fill="#46423D" stroke="#6E6962" stroke-width="0.9"/>
      <circle cx="${bx + 29}" cy="${by + h - 24}" r="2.4" fill="#1F1D1B"/>
      <text x="${bx + 29}" y="${by + h - 33}" text-anchor="middle" fill="#BDB6AC" font-family="Consolas, monospace" font-size="5.5">EN</text>
      <rect x="${bx + w - 34}" y="${by + h - 30}" width="10" height="12" rx="1.2" fill="#46423D" stroke="#6E6962" stroke-width="0.9"/>
      <circle cx="${bx + w - 29}" cy="${by + h - 24}" r="2.4" fill="#1F1D1B"/>
      <text x="${bx + w - 29}" y="${by + h - 33}" text-anchor="middle" fill="#BDB6AC" font-family="Consolas, monospace" font-size="5.5">BOOT</text>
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
      ? `<rect x="-5" y="-14" width="${spec.w + 10}" height="${spec.h + 22}" rx="8" fill="none" stroke="#E86032" stroke-width="1.8" stroke-dasharray="5 4" pointer-events="none"/>`
      : '';

    const pinNodes = pins.map((p) => {
      const gpioKey = p.short.replace(/^D/, '');
      const isHigh = Boolean(activePins && activePins[gpioKey]);
      const isStart = wiringFrom === p.id;
      const fill = isStart ? '#FFFFFF' : (isHigh ? '#EA580C' : '#E2BE42');
      const stroke = isStart ? '#EA580C' : (isHigh ? '#FFFFFF' : '#6A5616');
      const isLeft = p.side === 'left';
      const labelX = isLeft ? p.x + 5.5 : p.x - 5.5;
      const anchor = isLeft ? 'start' : 'end';
      return `
        <g class="pin-group" data-pin-id="${p.id}" data-pin-label="${p.id}" tabindex="0" role="button" aria-label="Pin ${p.id}">
          <circle cx="${p.x}" cy="${p.y}" r="6" fill="transparent"/>
          <circle class="pin-pad" cx="${p.x}" cy="${p.y}" r="3" fill="${fill}" stroke="${stroke}" stroke-width="${isStart ? 2 : 1}"/>
          <text x="${labelX}" y="${p.y + 2}" text-anchor="${anchor}" fill="#DED9D0" font-family="Consolas, monospace" font-size="5.8" pointer-events="none">${p.short}</text>
        </g>
      `;
    }).join('');

    let boardBody = '';
    if (spec.id === 'Arduino Uno') {
      const w = spec.w;
      const h = spec.h;
      boardBody = `
        <rect x="0" y="0" width="${w}" height="${h}" rx="7" fill="#1F4A5C" stroke="#366E85" stroke-width="1.8"/>
        <rect x="52" y="-6" width="42" height="24" rx="2.5" fill="#C9C5BE" stroke="#6E6A63" stroke-width="1.2"/>
        <rect x="58" y="-1" width="30" height="14" rx="1" fill="#8C8780"/>
        <rect x="106" y="4" width="22" height="26" rx="2.5" fill="#23211F" stroke="#4D4843" stroke-width="1"/>
        <rect x="50" y="96" width="48" height="88" rx="3" fill="#1D1B1A" stroke="#4A4642" stroke-width="1.1"/>
        <circle cx="74" cy="106" r="3.8" fill="#2F2C2A"/>
        <text x="74" y="144" text-anchor="middle" fill="#B5AFA6" font-family="Consolas, monospace" font-size="7.2">ATmega328P</text>
        <text x="74" y="56" text-anchor="middle" fill="#F4F1EC" font-family="Segoe UI, sans-serif" font-size="11.5" font-weight="700">ARDUINO</text>
        <text x="74" y="70" text-anchor="middle" fill="#D5D0C8" font-family="Consolas, monospace" font-size="9">UNO R3</text>
        <circle cx="30" cy="20" r="5.5" fill="#D5D0C8" stroke="#524C45" stroke-width="1.1"/>
        <circle cx="30" cy="20" r="3" fill="#B83B12"/>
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
    const pins = getBoardLocalPins(boardId).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.2" fill="#E2BE42"/>`).join('');
    const cx = spec.w / 2;
    const cy = spec.h / 2;
    const scale = Math.min(310 / spec.h, 150 / spec.w).toFixed(2);
    return `
      <svg class="board-preview-svg" viewBox="0 0 380 200" width="380" height="200" aria-hidden="true">
        <rect width="380" height="200" fill="#181715"/>
        <g transform="translate(190 100) rotate(90) scale(${scale}) translate(${-cx} ${-cy})">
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

    const pinHtml = isBreadboardKind(part.kind)
      ? ''
      : localPins.map((p) => {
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
        <line x1="18" y1="42" x2="18" y2="66" stroke="#BDB7AE" stroke-width="3"/>
        <line x1="42" y1="42" x2="42" y2="66" stroke="#BDB7AE" stroke-width="3"/>
        <path d="M 14 40 L 14 22 A 16 16 0 0 1 46 22 L 46 40 Z" fill="${isLit ? pal.on : pal.off}" stroke="#1E1C1A" stroke-width="1.6"/>
        <rect x="11" y="38" width="38" height="6" rx="2" fill="${isLit ? pal.on : pal.off}" stroke="#1E1C1A" stroke-width="1.4"/>
        <ellipse cx="24" cy="18" rx="4" ry="6" fill="#FFFFFF" opacity="${isLit ? 0.65 : 0.25}"/>
        <text x="10" y="59" text-anchor="middle" fill="#F4F1EC" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
        <text x="50" y="59" text-anchor="middle" fill="#D6D2CB" font-family="Consolas, monospace" font-size="9" font-weight="700">-</text>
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
        <line x1="14" y1="70" x2="14" y2="84" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="38" y1="70" x2="38" y2="84" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="62" y1="70" x2="62" y2="84" stroke="#BDB7AE" stroke-width="2.8"/>
        <rect x="8" y="6" width="60" height="64" rx="5" fill="#F2EFEA" stroke="#8C857B" stroke-width="1.6"/>
        <g fill="#524C45" opacity="0.72">
          <rect x="16" y="14" width="12" height="7" rx="1"/><rect x="32" y="14" width="12" height="7" rx="1"/><rect x="48" y="14" width="12" height="7" rx="1"/>
          <rect x="16" y="26" width="12" height="7" rx="1"/><rect x="32" y="26" width="12" height="7" rx="1"/><rect x="48" y="26" width="12" height="7" rx="1"/>
        </g>
        <text x="38" y="54" text-anchor="middle" fill="#B83B12" font-family="Consolas, monospace" font-size="11" font-weight="700">${state.tempC} C</text>
      `;
    } else if (part.kind === 'hc-sr04') {
      body = `
        <line x1="23" y1="58" x2="23" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="47" y1="58" x2="47" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="71" y1="58" x2="71" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="95" y1="58" x2="95" y2="72" stroke="#BDB7AE" stroke-width="2.6"/>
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
        <line x1="12" y1="56" x2="12" y2="70" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="36" y1="56" x2="36" y2="70" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="60" y1="56" x2="60" y2="70" stroke="#BDB7AE" stroke-width="2.8"/>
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
        <line x1="15" y1="42" x2="15" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <line x1="27" y1="42" x2="27" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <line x1="39" y1="42" x2="39" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <line x1="51" y1="42" x2="51" y2="66" stroke="#BDB7AE" stroke-width="2.5"/>
        <path d="M 16 40 L 16 22 A 17 17 0 0 1 50 22 L 50 40 Z" fill="${mixFill}" stroke="#3A3632" stroke-width="1.6"/>
        <rect x="12" y="38" width="42" height="6" rx="2" fill="${mixFill}" stroke="#3A3632" stroke-width="1.3"/>
      `;
    } else if (part.kind === 'switch') {
      const on = Boolean(state.buttonPressed[part.id]);
      labelText = part.label ? `${part.label} (${on ? 'ON' : 'OFF'})` : '';
      body = `
        <line x1="6" y1="22" x2="14" y2="22" stroke="#BDB7AE" stroke-width="3"/>
        <line x1="58" y1="22" x2="66" y2="22" stroke="#BDB7AE" stroke-width="3"/>
        <rect x="12" y="6" width="48" height="32" rx="5" fill="#2A2724" stroke="#5E5851" stroke-width="1.5"/>
        <rect x="18" y="14" width="36" height="16" rx="8" fill="#161514" stroke="#4D4843" stroke-width="1"/>
        <rect x="${on ? 35 : 20}" y="15" width="17" height="14" rx="6" fill="${on ? '#E85D2F' : '#A6A098'}" class="part-button-cap" data-toggle-btn="${part.id}"/>
      `;
    } else if (part.kind === 'servo') {
      const deg = state.servoAngle || 0;
      labelText = part.label ? `${part.label} (${deg} deg)` : '';
      body = `
        <line x1="20" y1="64" x2="20" y2="80" stroke="#78716C" stroke-width="2.6"/>
        <line x1="44" y1="64" x2="44" y2="80" stroke="#EF4444" stroke-width="2.6"/>
        <line x1="68" y1="64" x2="68" y2="80" stroke="#F59E0B" stroke-width="2.6"/>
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
        <line x1="18" y1="70" x2="18" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="42" y1="70" x2="42" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="66" y1="70" x2="66" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="90" y1="70" x2="90" y2="84" stroke="#BDB7AE" stroke-width="2.6"/>
        <rect x="4" y="6" width="100" height="66" rx="5" fill="#1F3B57" stroke="#3D638A" stroke-width="1.5"/>
        <rect x="10" y="14" width="88" height="46" rx="2" fill="#0A1017" stroke="#2D4359" stroke-width="1.2"/>
        <text x="54" y="32" text-anchor="middle" fill="#67E8F9" font-family="Consolas, monospace" font-size="8.2">OLED 128x64</text>
        <text x="54" y="48" text-anchor="middle" fill="#F4F1EC" font-family="Consolas, monospace" font-size="9.5" font-weight="700">${svgText(txt)}</text>
      `;
    } else if (part.kind === 'relay') {
      const active = state.activeRelays.includes(part.id);
      body = `
        <line x1="20" y1="60" x2="20" y2="74" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="44" y1="60" x2="44" y2="74" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="68" y1="60" x2="68" y2="74" stroke="#BDB7AE" stroke-width="2.6"/>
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
        <line x1="16" y1="62" x2="16" y2="76" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="40" y1="62" x2="40" y2="76" stroke="#BDB7AE" stroke-width="2.6"/>
        <line x1="64" y1="62" x2="64" y2="76" stroke="#BDB7AE" stroke-width="2.6"/>
        <rect x="8" y="6" width="64" height="58" rx="5" fill="#234733" stroke="${motion ? '#E85D2F' : '#3E7557'}" stroke-width="1.8"/>
        <circle cx="40" cy="35" r="22" fill="#F2EFEA" stroke="#B6AEA2" stroke-width="1.5" class="part-pir-dome" data-toggle-pir="1"/>
        <circle cx="40" cy="35" r="13" fill="none" stroke="#CFC7BC" stroke-width="1.2" pointer-events="none"/>
        <circle cx="40" cy="35" r="5" fill="${motion ? '#E85D2F' : '#BDB6AC'}" pointer-events="none"/>
      `;
    } else if (part.kind === 'ldr') {
      labelText = part.label ? `${part.label} (${state.lightPct}%)` : '';
      body = `
        <line x1="18" y1="44" x2="18" y2="60" stroke="#BDB7AE" stroke-width="2.8"/>
        <line x1="42" y1="44" x2="42" y2="60" stroke="#BDB7AE" stroke-width="2.8"/>
        <circle cx="30" cy="26" r="18" fill="#D9A36B" stroke="#7A4E22" stroke-width="1.6"/>
        <path d="M 18 20 H 42 M 18 26 H 42 M 18 32 H 42" stroke="#991B1B" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (isBreadboardKind(part.kind)) {
      const bbSpec = getBreadboardSpec(part.kind);
      const bw = bbSpec.w;
      const bh = bbSpec.h;
      const bbHoles = BREADBOARD_HOLES_BY_KIND[part.kind] || BREADBOARD_HOLES;
      if (part.id === 'thumb') {
        const thumbCols = Math.max(12, Math.round(bbSpec.cols / 2));
        const stepX = (bw - 56) / Math.max(1, thumbCols - 1);
        let thumbHoles = '';
        for (let c = 0; c < thumbCols; c += 1) {
          const hx = Math.round(28 + c * stepX);
          thumbHoles += `<rect x="${hx}" y="22" width="7" height="7" rx="1"/><rect x="${hx}" y="60" width="7" height="7" rx="1"/><rect x="${hx}" y="82" width="7" height="7" rx="1"/><rect x="${hx}" y="138" width="7" height="7" rx="1"/><rect x="${hx}" y="160" width="7" height="7" rx="1"/><rect x="${hx}" y="198" width="7" height="7" rx="1"/>`;
        }
        body = `
          <rect x="4" y="4" width="${bw - 8}" height="${bh - 8}" rx="10" fill="#EAE4DA" stroke="#ABA49A" stroke-width="3"/>
          <rect x="12" y="12" width="${bw - 24}" height="${bh - 24}" rx="6" fill="#FAF8F4" stroke="#DED8CE" stroke-width="2"/>
          <line x1="22" y1="18" x2="${bw - 22}" y2="18" stroke="#DC2626" stroke-width="3"/>
          <line x1="22" y1="40" x2="${bw - 22}" y2="40" stroke="#2563EB" stroke-width="3"/>
          <rect x="12" y="106" width="${bw - 24}" height="16" fill="#E3DDD3"/>
          <line x1="22" y1="188" x2="${bw - 22}" y2="188" stroke="#DC2626" stroke-width="3"/>
          <line x1="22" y1="210" x2="${bw - 22}" y2="210" stroke="#2563EB" stroke-width="3"/>
          <g fill="#3E3A35">${thumbHoles}</g>
        `;
      } else {
        const plugged = state.pluggedHoles;
        const mountPreview = state.mountPreviewHoles;
        const numCols = [1];
        for (let c = 5; c <= bbSpec.cols; c += 5) {
          numCols.push(c);
        }
        if (numCols[numCols.length - 1] !== bbSpec.cols) {
          numCols.push(bbSpec.cols);
        }
        const colNums = numCols.map((c) => {
          const lx = 26 + (c - 1) * 12;
          return `<text x="${lx}" y="46" text-anchor="middle">${c}</text><text x="${lx}" y="186" text-anchor="middle">${c}</text>`;
        }).join('');
        const rightLabelX = bw - 14;
        const rowLabels = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map((r, i) => {
          const ly = (i < 5 ? 54 + i * 12 : 126 + (i - 5) * 12) + 2.5;
          return `<text x="14" y="${ly}" text-anchor="middle">${r}</text><text x="${rightLabelX}" y="${ly}" text-anchor="middle">${r}</text>`;
        }).join('');
        const holeRects = bbHoles.map((h) => {
          const pid = `${part.id}:${h.key}`;
          const isStart = state.wiringFrom === pid;
          const isPlugged = Boolean(plugged && plugged.has(pid));
          const isPreview = Boolean(mountPreview && mountPreview.has(pid));
          const cls = `bb-hole${isStart ? ' is-wire-start' : ''}${isPlugged ? ' is-plugged' : ''}${isPreview ? ' is-mount-preview' : ''}`;
          return `<rect class="${cls}" x="${h.x - 2.5}" y="${h.y - 2.5}" width="5" height="5" rx="0.8" data-pin-id="${pid}" data-bb-net="${part.id}:${h.strip}" role="button" tabindex="-1" aria-label="Lubang ${pid}"/>`;
        }).join('');
        body = `
          <rect x="2" y="2" width="${bw - 4}" height="${bh - 4}" rx="8" fill="#EAE4DA" stroke="#ABA49A" stroke-width="1.8"/>
          <rect x="8" y="8" width="${bw - 16}" height="${bh - 16}" rx="5" fill="#FAF8F4" stroke="#DED8CE" stroke-width="1"/>
          <!-- Jalur daya atas (+ merah, - biru) -->
          <line x1="22" y1="11" x2="${bw - 22}" y2="11" stroke="#DC2626" stroke-width="1.5"/>
          <line x1="22" y1="36" x2="${bw - 22}" y2="36" stroke="#2563EB" stroke-width="1.5"/>
          <text x="14" y="21" text-anchor="middle" fill="#B91C1C" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
          <text x="${rightLabelX}" y="21" text-anchor="middle" fill="#B91C1C" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
          <text x="14" y="33" text-anchor="middle" fill="#1D4ED8" font-family="Consolas, monospace" font-size="10" font-weight="700">-</text>
          <text x="${rightLabelX}" y="33" text-anchor="middle" fill="#1D4ED8" font-family="Consolas, monospace" font-size="10" font-weight="700">-</text>
          <!-- Jalur daya bawah (+ merah, - biru) -->
          <line x1="22" y1="191" x2="${bw - 22}" y2="191" stroke="#DC2626" stroke-width="1.5"/>
          <line x1="22" y1="217" x2="${bw - 22}" y2="217" stroke="#2563EB" stroke-width="1.5"/>
          <text x="14" y="201" text-anchor="middle" fill="#B91C1C" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
          <text x="${rightLabelX}" y="201" text-anchor="middle" fill="#B91C1C" font-family="Consolas, monospace" font-size="9" font-weight="700">+</text>
          <text x="14" y="213" text-anchor="middle" fill="#1D4ED8" font-family="Consolas, monospace" font-size="10" font-weight="700">-</text>
          <text x="${rightLabelX}" y="213" text-anchor="middle" fill="#1D4ED8" font-family="Consolas, monospace" font-size="10" font-weight="700">-</text>
          <!-- Parit tengah IC -->
          <rect x="8" y="109" width="${bw - 16}" height="10" fill="#E3DDD3"/>
          <line x1="8" y1="109" x2="${bw - 8}" y2="109" stroke="#CCC5B9" stroke-width="0.9"/>
          <line x1="8" y1="119" x2="${bw - 8}" y2="119" stroke="#CCC5B9" stroke-width="0.9"/>
          <!-- Label baris dan nomor kolom Wokwi -->
          <g fill="#7A736A" font-family="Consolas, monospace" font-size="6.8" font-weight="700" pointer-events="none">
            ${colNums}
            ${rowLabels}
          </g>
          <!-- Lubang tie-point interaktif -->
          <g>${holeRects}</g>
        `;
      }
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
    BREADBOARD_HOLES,
    KIT_CATALOG,
    getBoardSpec,
    getBoardBounds,
    getBoardPins,
    getPartDims,
    getPartBounds,
    getPartPins,
    isBreadboardKind,
    getBreadboardSpec,
    getBreadboardStrip,
    remapLegacyBreadboardPin,
    normalizeRotation,
    renderBoardSvg,
    renderBoardPreviewSvg,
    renderPartSvg,
    renderKitThumbSvg
  };
})();
