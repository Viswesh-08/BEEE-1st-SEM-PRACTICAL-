/* Interactive Live SVG Circuit Diagrams for all 8 BEEE Experiments */
window.CircuitDiagram = (function () {
  function wireSeg(w, x1, y1, x2, y2, pts, isConnected, isNext, isPowered) {
    const d = pts ? `M ${pts}` : `M ${x1} ${y1} L ${x2} ${y2}`;
    const stroke = isConnected ? w.color : isNext ? '#0284c7' : '#94a3b8';
    const width = isConnected ? 3.4 : isNext ? 2.8 : 1.6;
    const dash = isConnected ? (isPowered ? '8 5' : 'none') : isNext ? '5 4' : '3 3';
    const cls = `cd-wire ${isConnected ? 'connected' : ''} ${isNext ? 'next' : ''} ${isConnected && isPowered ? 'energized' : ''}`;
    return `
      <path d="${d}" fill="none" stroke="transparent" stroke-width="12" class="cd-wire-hit" data-from="${w.from}" data-to="${w.to}" style="cursor:pointer;">
        <title>${w.label}</title>
      </path>
      <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round" class="${cls}" pointer-events="none" />
    `;
  }

  function nodeDot(x, y, label, active) {
    return `
      <circle cx="${x}" cy="${y}" r="4.5" fill="${active ? '#22c55e' : '#1e293b'}" stroke="#ffffff" stroke-width="1.5" />
      ${label ? `<text x="${x}" y="${y - 8}" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">${label}</text>` : ''}
    `;
  }

  function meterCircle(cx, cy, letter, sub) {
    return `
      <circle cx="${cx}" cy="${cy}" r="14" fill="#ffffff" stroke="#0f172a" stroke-width="2" />
      <text x="${cx}" cy="${cy + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${letter}</text>
      ${sub ? `<text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="8.5" fill="#475569">${sub}</text>` : ''}
    `;
  }

  function resistorBox(x, y, w, h, label) {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#fef3c7" stroke="#0f172a" stroke-width="1.8" />
      <text x="${x + w / 2}" y="${y + h / 2 + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">${label}</text>
    `;
  }

  function isWireDone(st, w) {
    return st.wiredPairs.some(p => (p.from === w.from && p.to === w.to) || (p.from === w.to && p.to === w.from));
  }

  function buildSVG(exp, st, nextPair) {
    const on = !!st.controls.power;
    const W = (idx) => exp.wiring[idx];
    const seg = (idx, pts) => {
      const w = W(idx);
      if (!w) return '';
      const done = isWireDone(st, w);
      const next = nextPair && nextPair.from === w.from && nextPair.to === w.to;
      return wireSeg(w, 0, 0, 0, 0, pts, done, next, on);
    };

    if (exp.id === 'kirchhoff') {
      return `
        <svg viewBox="0 0 360 190" class="cd-svg">
          <!-- RPS -->
          <line x1="35" y1="60" x2="35" y2="140" stroke="#0f172a" stroke-width="2" />
          <line x1="23" y1="88" x2="47" y2="88" stroke="#0f172a" stroke-width="3" />
          <line x1="28" y1="100" x2="42" y2="100" stroke="#0f172a" stroke-width="2" />
          <text x="35" y="156" text-anchor="middle" font-size="9" font-weight="700">(0-30)V RPS</text>
          <!-- Wires -->
          ${seg(0, "35 60 L 35 38 L 80 38")}
          ${seg(1, "132 38 L 160 38")}
          ${seg(2, "188 38 L 220 38")}
          ${seg(3, "220 38 L 220 62")}
          ${seg(4, "220 100 L 220 116")}
          ${seg(5, "220 38 L 305 38 L 305 62")}
          ${seg(6, "305 100 L 305 116")}
          ${seg(7, "220 144 L 220 164 L 35 164 L 35 140")}
          ${seg(8, "305 144 L 305 164 L 220 164")}
          <!-- Components -->
          ${resistorBox(80, 29, 52, 18, "330 Ω")}
          ${meterCircle(174, 38, "A", "I1")}
          ${resistorBox(198, 62, 44, 38, "220 Ω")}
          ${meterCircle(220, 130, "A", "I2")}
          ${resistorBox(283, 62, 44, 38, "220 Ω")}
          ${meterCircle(305, 130, "A", "I3")}
          ${nodeDot(220, 38, "A", true)}
        </svg>
      `;
    }

    if (exp.id === 'dc_shunt') {
      return `
        <svg viewBox="0 0 380 205" class="cd-svg">
          <text x="26" y="102" text-anchor="middle" font-size="9" font-weight="700">220V DC</text>
          <!-- Wires matching manual circuit -->
          ${seg(0, "26 42 L 70 42")}
          ${seg(1, "86 42 L 86 85")}
          ${seg(2, "86 113 L 86 175 L 26 175")}
          ${seg(3, "86 42 L 150 42")}
          ${seg(4, "202 42 L 245 42")}
          ${seg(5, "273 42 L 305 42 L 305 74")}
          ${seg(6, "176 54 L 176 80")}
          ${seg(7, "176 118 L 176 132 L 210 132")}
          ${seg(8, "210 132 L 210 154")}
          ${seg(9, "210 175 L 86 175")}
          ${seg(10, "305 124 L 305 175 L 210 175")}
          <!-- Components -->
          <rect x="44" y="34" width="24" height="16" fill="#fef2f2" stroke="#b91c1c" stroke-width="1.5" />
          <text x="56" y="45" text-anchor="middle" font-size="8" font-weight="700">MCB</text>
          ${meterCircle(86, 99, "V", "0-300V")}
          <rect x="148" y="26" width="58" height="28" rx="3" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.8" />
          <text x="177" y="39" text-anchor="middle" font-size="8" font-weight="700">3-Pt Starter</text>
          <text x="177" y="49" text-anchor="middle" font-size="8">L   F   A</text>
          ${resistorBox(154, 80, 44, 38, "Rheo")}
          ${resistorBox(194, 114, 32, 34, "F1-F2")}
          ${meterCircle(210, 165, "A", "If")}
          ${meterCircle(259, 42, "A", "Ia")}
          ${meterCircle(305, 99, "M", "A1-A2")}
          <circle cx="348" cy="99" r="20" fill="#f8fafc" stroke="#b91c1c" stroke-width="2" />
          <text x="348" y="102" text-anchor="middle" font-size="8" font-weight="700">Brake</text>
        </svg>
      `;
    }

    if (exp.id === 'transformer') {
      return `
        <svg viewBox="0 0 380 200" class="cd-svg">
          <text x="24" y="102" text-anchor="middle" font-size="8.5" font-weight="700">230V AC</text>
          ${seg(0, "24 42 L 62 42")}
          ${seg(1, "62 42 L 88 42")}
          ${seg(2, "112 42 L 128 42 L 128 84")}
          ${seg(3, "128 112 L 128 168 L 210 168")}
          ${seg(4, "128 42 L 154 42")}
          ${seg(5, "182 42 L 204 42")}
          ${seg(6, "228 42 L 228 66")}
          ${seg(7, "216 56 L 216 168")}
          ${seg(8, "264 66 L 264 42 L 284 42")}
          ${seg(9, "284 112 L 284 168 L 264 168")}
          ${seg(10, "264 42 L 306 42")}
          ${seg(11, "334 42 L 352 42 L 352 76")}
          ${seg(12, "352 132 L 352 168 L 264 168")}
          <!-- Components -->
          ${resistorBox(84, 34, 32, 80, "Variac")}
          ${meterCircle(128, 98, "V1", "")}
          ${meterCircle(168, 42, "A1", "")}
          ${resistorBox(200, 30, 34, 24, "W (M-L)")}
          <rect x="218" y="66" width="54" height="72" rx="4" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8" />
          <text x="245" y="100" text-anchor="middle" font-size="9" font-weight="700">1-φ TX</text>
          <text x="245" y="114" text-anchor="middle" font-size="8">P1-P2 | S1-S2</text>
          ${meterCircle(284, 98, "V2", "")}
          ${meterCircle(320, 42, "A2", "")}
          ${resistorBox(334, 76, 36, 56, "Load")}
        </svg>
      `;
    }

    if (exp.id === 'induction_motor') {
      return `
        <svg viewBox="0 0 380 200" class="cd-svg">
          <text x="24" y="102" text-anchor="middle" font-size="8.5" font-weight="700">230V AC</text>
          ${seg(0, "24 42 L 62 42")}
          ${seg(1, "62 42 L 90 42")}
          ${seg(2, "120 42 L 136 42 L 136 84")}
          ${seg(3, "136 112 L 136 168 L 24 168")}
          ${seg(4, "136 42 L 166 42")}
          ${seg(5, "194 42 L 220 42")}
          ${seg(6, "250 42 L 284 42 L 284 72")}
          ${seg(7, "235 56 L 235 168 L 284 168")}
          ${seg(8, "284 128 L 284 168 L 136 168")}
          ${resistorBox(88, 34, 34, 80, "Variac")}
          ${meterCircle(136, 98, "V", "")}
          ${meterCircle(180, 42, "A", "")}
          ${resistorBox(216, 30, 38, 24, "W (M-L)")}
          <circle cx="284" cy="100" r="26" fill="#f8fafc" stroke="#0f172a" stroke-width="2" />
          <text x="284" y="98" text-anchor="middle" font-size="9" font-weight="700">1-φ IM</text>
          <text x="284" y="110" text-anchor="middle" font-size="8">ROTOR</text>
          <circle cx="344" cy="100" r="20" fill="#f8fafc" stroke="#b91c1c" stroke-width="2" />
          <text x="344" y="103" text-anchor="middle" font-size="8" font-weight="700">S1 / S2</text>
        </svg>
      `;
    }

    if (exp.id === 'pn_diode') {
      return `
        <svg viewBox="0 0 360 185" class="cd-svg">
          <line x1="42" y1="55" x2="42" y2="140" stroke="#0f172a" stroke-width="2" />
          <line x1="30" y1="85" x2="54" y2="85" stroke="#0f172a" stroke-width="3" />
          <line x1="34" y1="97" x2="50" y2="97" stroke="#0f172a" stroke-width="2" />
          <text x="42" y="156" text-anchor="middle" font-size="9" font-weight="700">(0-30)V RPS</text>
          ${seg(0, "42 55 L 42 38 L 92 38")}
          ${seg(1, "142 38 L 195 38 L 195 66")}
          ${seg(2, "195 104 L 195 142 L 154 142")}
          ${seg(3, "126 142 L 42 142")}
          ${seg(4, "195 66 L 265 66 L 265 82")}
          ${seg(5, "265 110 L 265 130 L 195 130")}
          ${resistorBox(92, 29, 50, 18, "1 kΩ")}
          <!-- Diode symbol -->
          <polygon points="183,70 207,70 195,96" fill="#0f172a" />
          <line x1="183" y1="96" x2="207" y2="96" stroke="#0f172a" stroke-width="2.5" />
          <text x="172" y="88" font-size="8.5" font-weight="700">1N4007</text>
          ${meterCircle(140, 142, "A", "mA/µA")}
          ${meterCircle(265, 96, "V", "Diode V")}
        </svg>
      `;
    }

    if (exp.id === 'lvdt') {
      return `
        <svg viewBox="0 0 380 185" class="cd-svg">
          <rect x="6" y="8" width="368" height="168" rx="8" fill="#ecfdf5" stroke="#15803d" stroke-width="2" />
          <text x="18" y="26" font-size="9.5" font-weight="700" fill="#14532d">ET-LVDT TRAINER PCB CIRCUIT</text>
          ${seg(0, "68 62 L 104 62")}
          ${seg(1, "152 62 L 184 62")}
          ${seg(2, "210 110 L 264 110")}
          ${seg(3, "290 62 L 326 62")}
          ${resistorBox(14, 44, 54, 36, "OSC")}
          ${resistorBox(104, 44, 48, 36, "LVDT")}
          ${resistorBox(184, 44, 54, 36, "AC AMP")}
          ${resistorBox(246, 44, 52, 36, "RECT")}
          ${resistorBox(314, 44, 50, 36, "DPM")}
          ${resistorBox(184, 98, 48, 26, "GND")}
          ${resistorBox(246, 98, 48, 26, "REF")}
        </svg>
      `;
    }

    if (exp.id === 'rtd') {
      return `
        <svg viewBox="0 0 380 185" class="cd-svg">
          <rect x="6" y="8" width="368" height="168" rx="8" fill="#ecfdf5" stroke="#15803d" stroke-width="2" />
          <text x="18" y="26" font-size="9.5" font-weight="700" fill="#14532d">RTD PT-100 BRIDGE &amp; CONDITIONING</text>
          ${seg(0, "56 76 L 96 76")}
          ${seg(1, "56 108 L 96 108")}
          ${seg(2, "166 86 L 204 86 L 298 86")}
          ${seg(3, "166 110 L 298 110")}
          ${resistorBox(14, 62, 44, 56, "PT-100")}
          ${resistorBox(96, 60, 70, 62, "Bridge")}
          ${resistorBox(188, 66, 56, 50, "Inst Amp")}
          ${resistorBox(298, 66, 60, 50, "DPM (°C)")}
        </svg>
      `;
    }

    // Thermistor
    return `
      <svg viewBox="0 0 380 185" class="cd-svg">
        <rect x="6" y="8" width="368" height="168" rx="8" fill="#ecfdf5" stroke="#15803d" stroke-width="2" />
        <text x="18" y="26" font-size="9.5" font-weight="700" fill="#14532d">NTC THERMISTOR BRIDGE CIRCUIT</text>
        ${seg(0, "56 76 L 96 76")}
        ${seg(1, "56 108 L 96 108")}
        ${seg(2, "166 90 L 194 90")}
        ${seg(3, "252 90 L 298 90")}
        ${resistorBox(14, 62, 44, 56, "NTC Rth")}
        ${resistorBox(96, 60, 70, 62, "Bridge")}
        ${resistorBox(194, 66, 58, 50, "Diff Amp")}
        ${resistorBox(298, 66, 60, 50, "DPM (°C)")}
      </svg>
    `;
  }

  return { buildSVG };
})();
