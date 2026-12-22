/* Rich, Colorful, Spacious & Interactive 2-Way Circuit Diagrams for all 8 BEEE Experiments */
window.CircuitDiagram = (function () {
  function svgHeader(title, subtitle) {
    return `
        <defs>
          <pattern id="cdGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1e293b" stroke-width="1" />
          </pattern>
          <linearGradient id="cdBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0b1324" />
            <stop offset="100%" stop-color="#132238" />
          </linearGradient>
        </defs>
        <rect width="720" height="460" fill="url(#cdBg)" />
        <rect width="720" height="460" fill="url(#cdGrid)" opacity="0.65" />
        <rect x="12" y="10" width="696" height="36" rx="8" fill="#1e293b" stroke="#334155" stroke-width="1.5" />
        <text x="360" y="33" text-anchor="middle" font-size="14" font-weight="700" fill="#f8fafc" letter-spacing="0.5">${title}</text>
        ${subtitle ? `<text x="360" y="58" text-anchor="middle" font-size="10.5" fill="#94a3b8">${subtitle}</text>` : ''}
      `;
  }

  function zoneBox(x, y, w, h, label, tint, border) {
    return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${tint}" stroke="${border}" stroke-width="1.2" stroke-dasharray="5 4" />
        <text x="${x + 10}" y="${y + 16}" font-size="10" font-weight="700" fill="${border}" letter-spacing="0.6">${label}</text>
      `;
  }

  function wireSeg(w, pts, isConnected, isNext, isPowered) {
    const visibleColor = w.color === '#1e293b' ? '#e2e8f0' : w.color;
    const stroke = isConnected ? visibleColor : isNext ? '#38bdf8' : '#64748b';
    const width = isConnected ? 4.5 : isNext ? 3.5 : 2.2;
    const dash = isConnected ? (isPowered ? '10 6' : 'none') : isNext ? '6 5' : '4 5';
    const cls = `cd-wire ${isConnected ? 'connected' : ''} ${isNext ? 'next' : ''} ${isConnected && isPowered ? 'energized' : ''}`;
    return `
        <path d="M ${pts}" fill="none" stroke="transparent" stroke-width="16" class="cd-wire-hit" data-from="${w.from}" data-to="${w.to}" style="cursor:pointer;">
          <title>Click to connect: ${w.label}</title>
        </path>
        ${isConnected ? `<path d="M ${pts}" fill="none" stroke="${stroke}" stroke-width="8" opacity="0.22" stroke-linecap="round" stroke-linejoin="round" pointer-events="none" />` : ''}
        <path d="M ${pts}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round" class="${cls}" pointer-events="none" />
      `;
  }

  function termNode(id, x, y, label, selectedTerm, nextPair) {
    const isSel = selectedTerm === id;
    const isNext = nextPair && (nextPair.from === id || nextPair.to === id);
    const fill = isSel ? '#22c55e' : isNext ? '#38bdf8' : '#0f172a';
    const ringColor = isSel ? '#4ade80' : '#38bdf8';
    const r = isSel || isNext ? 7.5 : 6;
    return `
        <g class="cd-term-hit" data-term="${id}" data-label="${label}" style="cursor:pointer;">
          <circle cx="${x}" cy="${y}" r="16" fill="transparent" />
          ${isSel || isNext ? `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${ringColor}" stroke-width="2.2" opacity="0.85" />` : ''}
          <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#f8fafc" stroke-width="2" />
          <title>Terminal: ${label} (Click to wire)</title>
        </g>
      `;
  }

  // Miniature Realistic Dial Meter (Ammeter / Voltmeter)
  function miniMeter(cx, cy, kind, name, range, accent = '#38bdf8') {
    const needleAngle = kind === 'V' ? -25 : 20;
    return `
        <g>
          <rect x="${cx - 32}" y="${cy - 30}" width="64" height="60" rx="8" fill="#1e293b" stroke="${accent}" stroke-width="2" />
          <path d="M ${cx - 22} ${cy + 6} A 22 22 0 0 1 ${cx + 22} ${cy + 6}" fill="#f8fafc" stroke="#64748b" stroke-width="1.5" />
          <path d="M ${cx - 17} ${cy + 3} A 17 17 0 0 1 ${cx + 17} ${cy + 3}" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="2 3" />
          <line x1="${cx}" y1="${cy + 6}" x2="${cx + Math.sin(needleAngle * Math.PI / 180) * 16}" y2="${cy + 6 - Math.cos(needleAngle * Math.PI / 180) * 16}" stroke="#ef4444" stroke-width="2" />
          <circle cx="${cx}" cy="${cy + 6}" r="3" fill="#0f172a" />
          <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="11" font-weight="700" fill="#f8fafc">${kind} (${name})</text>
          <text x="${cx}" y="${cy + 43}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#cbd5e1">${range}</text>
        </g>
      `;
  }

  // Combined 4-Terminal Wattmeter (Current Coil M-L + Pressure Coil C-V)
  function miniWattmeter(x, y, w, h) {
    return `
        <g>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />
          <text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fbbf24">WATTMETER</text>
          <!-- Current coil M-L -->
          <path d="M ${x + 12} ${y + 30} q 8 -10 16 0 q 8 -10 16 0 q 8 -10 16 0" fill="none" stroke="#f8fafc" stroke-width="2" />
          <text x="${x + 12}" y="${y + 44}" font-size="9" font-weight="700" fill="#fbbf24">M</text>
          <text x="${x + w - 16}" y="${y + 44}" font-size="9" font-weight="700" fill="#fbbf24">L</text>
          <!-- Pressure coil C-V -->
          <rect x="${x + 26}" y="${y + 52}" width="38" height="12" rx="2" fill="#334155" stroke="#94a3b8" stroke-width="1.2" />
          <text x="${x + 12}" y="${y + 62}" font-size="9" font-weight="700" fill="#94a3b8">C</text>
          <text x="${x + w - 16}" y="${y + 62}" font-size="9" font-weight="700" fill="#94a3b8">V</text>
        </g>
      `;
  }

  function appCard(x, y, w, h, title, sub, fill = '#1e293b', stroke = '#64748b', titleColor = '#f8fafc') {
    return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <text x="${x + w / 2}" y="${y + (sub ? h / 2 - 3 : h / 2 + 4)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${titleColor}">${title}</text>
        ${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 13}" text-anchor="middle" font-size="9.5" fill="#cbd5e1">${sub}</text>` : ''}
      `;
  }

  function isWireDone(st, w) {
    return st.wiredPairs.some(p => (p.from === w.from && p.to === w.to) || (p.from === w.to && p.to === w.from));
  }

  function buildSVG(exp, st, nextPair, selectedTerm) {
    const on = !!st.controls.power;
    const seg = (idx, pts) => {
      const w = exp.wiring[idx];
      if (!w) return '';
      const done = isWireDone(st, w);
      const next = nextPair && nextPair.from === w.from && nextPair.to === w.to;
      return wireSeg(w, pts, done, next, on);
    };
    const T = (id, x, y, lbl) => termNode(id, x, y, lbl, selectedTerm, nextPair);

    if (exp.id === 'kirchhoff') {
      const isKVL = st.controls.mode === "KVL (Voltage Law)";
      if (isKVL) {
        return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("KIRCHHOFF'S VOLTAGE LAW (KVL) CIRCUIT", "Series Loop: 330 Ω + 220 Ω + 220 Ω with Parallel Voltmeters V1, V2, V3")}
            ${zoneBox(22, 68, 128, 360, "DC SOURCE", "rgba(239,68,68,0.08)", "#f87171")}
            ${zoneBox(164, 68, 534, 360, "SERIES KVL LOOP & PARALLEL VOLTMETERS (0-30V MC)", "rgba(56,189,248,0.06)", "#38bdf8")}

            <!-- Series loop wires -->
            ${seg(0, "86 165 L 86 225 L 185 225")}
            ${seg(1, "285 225 L 340 225")}
            ${seg(2, "440 225 L 495 225")}
            ${seg(7, "595 225 L 650 225 L 650 375 L 86 375 L 86 330")}
            <!-- Parallel Voltmeter leads -->
            ${seg(3, "185 225 L 185 135 L 203 135")}
            ${seg(4, "267 135 L 285 135 L 285 225")}
            ${seg(5, "340 225 L 340 135 L 358 135")}
            ${seg(6, "422 135 L 440 135 L 440 225")}
            ${seg(8, "495 225 L 495 135 L 513 135")}
            <path d="M 577 135 L 595 135 L 595 225" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="4 4" />

            <!-- Components -->
            ${appCard(40, 165, 92, 165, "(0-30)V", "Regulated RPS", "#1e293b", "#ef4444", "#fca5a5")}
            ${appCard(185, 202, 100, 46, "330 Ω", "Resistor 1", "#422006", "#f59e0b", "#fde68a")}
            ${appCard(340, 202, 100, 46, "220 Ω", "Resistor 2", "#422006", "#f59e0b", "#fde68a")}
            ${appCard(495, 202, 100, 46, "220 Ω", "Resistor 3", "#422006", "#f59e0b", "#fde68a")}
            ${miniMeter(235, 135, "V", "V1", "0-30 V", "#38bdf8")}
            ${miniMeter(390, 135, "V", "V2", "0-30 V", "#22c55e")}
            ${miniMeter(545, 135, "V", "V3", "0-30 V", "#eab308")}

            <!-- Terminals -->
            ${T("rps_pos", 86, 165, "RPS (+)")}
            ${T("rps_neg", 86, 330, "RPS (−)")}
            ${T("r330_in", 185, 225, "330Ω In")}
            ${T("r330_out", 285, 225, "330Ω Out")}
            ${T("r220a_in", 340, 225, "220Ω (1) In")}
            ${T("r220a_out", 440, 225, "220Ω (1) Out")}
            ${T("r220b_in", 495, 225, "220Ω (2) In")}
            ${T("r220b_out", 595, 225, "220Ω (2) Out")}
            ${T("amm1_pos", 203, 135, "Voltmeter V1 (+)")}
            ${T("amm1_neg", 267, 135, "Voltmeter V1 (−)")}
            ${T("amm2_pos", 358, 135, "Voltmeter V2 (+)")}
            ${T("amm2_neg", 422, 135, "Voltmeter V2 (−)")}
            ${T("amm3_pos", 513, 135, "Voltmeter V3 (+)")}
            ${T("amm3_neg", 577, 135, "Voltmeter V3 (−)")}
          </svg>
        `;
      }

      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("KIRCHHOFF'S CURRENT LAW (KCL) CIRCUIT", "Click any two terminals or any wire path to connect on 3D breadboard")}
            ${zoneBox(22, 68, 128, 360, "DC SOURCE", "rgba(239,68,68,0.08)", "#f87171")}
            ${zoneBox(164, 68, 534, 360, "840-TIE BREADBOARD NETWORK & MOVING COIL METERS", "rgba(56,189,248,0.06)", "#38bdf8")}

            <!-- Wires -->
            ${seg(0, "86 150 L 86 115 L 185 115")}
            ${seg(1, "285 115 L 332 115")}
            ${seg(2, "398 115 L 455 115")}
            ${seg(3, "455 115 L 455 170")}
            ${seg(4, "455 245 L 455 290")}
            ${seg(5, "455 115 L 620 115 L 620 170")}
            ${seg(6, "620 245 L 620 290")}
            ${seg(7, "455 352 L 455 395 L 86 395 L 86 330")}
            ${seg(8, "620 352 L 620 395 L 455 395")}

            <!-- Components -->
            ${appCard(40, 150, 92, 180, "(0-30)V", "Regulated RPS", "#1e293b", "#ef4444", "#fca5a5")}
            ${appCard(185, 92, 100, 46, "330 Ω", "Carbon Resistor", "#422006", "#f59e0b", "#fde68a")}
            ${miniMeter(365, 115, "A", "I1", "0-50 mA", "#38bdf8")}
            ${appCard(410, 170, 90, 75, "220 Ω", "Branch 1", "#422006", "#f59e0b", "#fde68a")}
            ${miniMeter(455, 320, "A", "I2", "0-50 mA", "#22c55e")}
            ${appCard(575, 170, 90, 75, "220 Ω", "Branch 2", "#422006", "#f59e0b", "#fde68a")}
            ${miniMeter(620, 320, "A", "I3", "0-50 mA", "#eab308")}

            <!-- Terminals -->
            ${T("rps_pos", 86, 150, "RPS (+)")}
            ${T("rps_neg", 86, 330, "RPS (−)")}
            ${T("r330_in", 185, 115, "330Ω In")}
            ${T("r330_out", 285, 115, "330Ω Out")}
            ${T("amm1_pos", 332, 115, "Ammeter I1 (+)")}
            ${T("amm1_neg", 398, 115, "Ammeter I1 (−)")}
            ${T("node_a", 455, 115, "Junction Node A")}
            ${T("r220a_in", 455, 170, "220Ω (1) In")}
            ${T("r220a_out", 455, 245, "220Ω (1) Out")}
            ${T("amm2_pos", 455, 290, "Ammeter I2 (+)")}
            ${T("amm2_neg", 455, 352, "Ammeter I2 (−)")}
            ${T("r220b_in", 620, 170, "220Ω (2) In")}
            ${T("r220b_out", 620, 245, "220Ω (2) Out")}
            ${T("amm3_pos", 620, 290, "Ammeter I3 (+)")}
            ${T("amm3_neg", 620, 352, "Ammeter I3 (−)")}
          </svg>
        `;
    }

    if (exp.id === 'dc_shunt') {
      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("LOAD TEST ON DC SHUNT MOTOR", "220V DC Supply  |  3-Point Starter (L, F, A)  |  Field Rheostat  |  Brake Drum")}
            ${zoneBox(16, 68, 130, 366, "220V DC & MCB", "rgba(239,68,68,0.08)", "#f87171")}
            ${zoneBox(156, 68, 290, 366, "STARTER, METERS & RHEOSTAT", "rgba(56,189,248,0.06)", "#38bdf8")}
            ${zoneBox(456, 68, 248, 366, "DC MOTOR & BRAKE DRUM", "rgba(34,197,94,0.06)", "#4ade80")}

            <!-- Wires -->
            <path d="M 52 350 L 52 395 L 122 395" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
            <line x1="592" y1="225" x2="610" y2="225" stroke="#94a3b8" stroke-width="5" />
            <line x1="592" y1="245" x2="610" y2="245" stroke="#94a3b8" stroke-width="5" />
            ${seg(0, "52 130 L 52 108 L 122 108")}
            ${seg(1, "122 108 L 195 108 L 195 182")}
            ${seg(2, "195 244 L 195 395 L 122 395")}
            ${seg(3, "122 108 L 265 108")}
            ${seg(4, "365 108 L 415 108")}
            ${seg(5, "482 108 L 545 108 L 545 185")}
            ${seg(6, "315 152 L 315 190")}
            ${seg(7, "315 260 L 315 282 L 395 282 L 395 200")}
            ${seg(8, "395 280 L 395 305")}
            ${seg(9, "395 367 L 395 395 L 195 395")}
            ${seg(10, "545 285 L 545 395 L 395 395")}

            <!-- Components -->
            ${appCard(24, 130, 56, 220, "220V", "DC", "#1e293b", "#ef4444", "#fca5a5")}
            ${appCard(92, 86, 50, 44, "MCB", "Fuse", "#450a0a", "#ef4444", "#fecaca")}
            ${miniMeter(195, 212, "V", "VL", "0-300V", "#f87171")}
            ${appCard(265, 82, 100, 70, "3-Pt Starter", "L     F     A", "#0c4a6e", "#38bdf8", "#e0f2fe")}
            ${appCard(265, 190, 96, 70, "Rheostat", "300 Ω / 1.5A", "#14532d", "#22c55e", "#bbf7d0")}
            ${appCard(370, 200, 52, 80, "Field", "F1-F2", "#1e293b", "#60a5fa", "#bfdbfe")}
            ${miniMeter(395, 336, "A", "If", "0-2A", "#4ade80")}
            ${miniMeter(448, 108, "A", "Ia", "0-20A", "#fbbf24")}
            ${appCard(498, 185, 94, 100, "DC Motor", "A1 - A2", "#1e293b", "#94a3b8", "#f8fafc")}
            <circle cx="648" cy="235" r="42" fill="#450a0a" stroke="#ef4444" stroke-width="2.5" />
            <circle cx="648" cy="235" r="26" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5" />
            <text x="648" y="232" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f8fafc">BRAKE</text>
            <text x="648" y="246" text-anchor="middle" font-size="9.5" fill="#fca5a5">S1 / S2</text>

            <!-- Terminals -->
            ${T("dc_pos", 52, 130, "220V DC (+)")}
            ${T("mcb_pos", 122, 108, "MCB (+)")}
            ${T("mcb_neg", 122, 395, "Supply (−)")}
            ${T("volt_pos", 195, 182, "Voltmeter (+)")}
            ${T("volt_neg", 195, 244, "Voltmeter (−)")}
            ${T("starter_l", 265, 108, "Starter (L)")}
            ${T("starter_f", 315, 152, "Starter (F)")}
            ${T("starter_a", 365, 108, "Starter (A)")}
            ${T("rheo_in", 315, 190, "Rheostat In")}
            ${T("rheo_out", 315, 260, "Rheostat Out")}
            ${T("motor_f1", 395, 200, "Motor Field (F1)")}
            ${T("motor_f2", 395, 280, "Motor Field (F2)")}
            ${T("amm_f_pos", 395, 305, "Field Ammeter (+)")}
            ${T("amm_f_neg", 395, 367, "Field Ammeter (−)")}
            ${T("amm_a_pos", 415, 108, "Armature Ammeter (+)")}
            ${T("amm_a_neg", 482, 108, "Armature Ammeter (−)")}
            ${T("motor_a1", 545, 185, "Motor Armature (A1)")}
            ${T("motor_a2", 545, 285, "Motor Armature (A2)")}
          </svg>
        `;
    }

    if (exp.id === 'transformer') {
      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("LOAD TEST ON SINGLE PHASE TRANSFORMER", "230V AC  |  Variac  |  Wattmeter (M-L-C-V)  |  1-φ Transformer  |  Resistive Load")}
            ${zoneBox(16, 68, 175, 366, "SUPPLY & VARIAC", "rgba(239,68,68,0.08)", "#f87171")}
            ${zoneBox(200, 68, 250, 366, "PRIMARY METERS & 1-φ TX", "rgba(245,158,11,0.07)", "#fbbf24")}
            ${zoneBox(460, 68, 244, 366, "SECONDARY & LOAD", "rgba(56,189,248,0.07)", "#38bdf8")}

            <!-- Spacious Orthogonal Wires -->
            <path d="M 48 350 L 48 395 L 235 395" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
            <line x1="155" y1="320" x2="155" y2="395" stroke="#e2e8f0" stroke-width="2.2" />
            ${seg(0, "48 130 L 48 110 L 100 110")}
            ${seg(1, "100 110 L 142 110 L 142 130")}
            ${seg(2, "172 130 L 172 110 L 235 110 L 235 205")}
            ${seg(3, "235 268 L 235 395 L 402 395 L 402 343")}
            ${seg(4, "172 130 L 172 110 L 268 110")}
            ${seg(5, "334 110 L 352 110")}
            ${seg(6, "436 110 L 436 155 L 402 155 L 402 168")}
            ${seg(7, "376 154 L 376 395 L 402 395 L 402 343")}
            ${seg(8, "442 180 L 502 180 L 502 205")}
            ${seg(9, "502 268 L 502 395 L 442 395 L 442 343")}
            ${seg(10, "442 180 L 502 180 L 502 110 L 538 110")}
            ${seg(11, "604 110 L 652 110 L 652 165")}
            ${seg(12, "652 305 L 652 395 L 442 395 L 442 343")}

            <!-- Components -->
            ${appCard(22, 130, 52, 220, "230V", "1-φ AC", "#1e293b", "#ef4444", "#fca5a5")}
            ${appCard(82, 88, 42, 44, "ICDP", "Fuse", "#450a0a", "#ef4444", "#fecaca")}
            ${appCard(128, 130, 54, 190, "Variac", "0-270V", "#0c4a6e", "#38bdf8", "#e0f2fe")}
            ${miniMeter(235, 236, "V", "V1", "0-300V", "#f87171")}
            ${miniMeter(301, 110, "A", "I1", "0-10A", "#fb923c")}
            ${miniWattmeter(350, 82, 88, 72)}
            ${appCard(382, 168, 80, 175, "1-φ TX", "P1-P2 | S1-S2", "#1e293b", "#fbbf24", "#fef08a")}
            ${miniMeter(502, 236, "V", "V2", "0-300V", "#38bdf8")}
            ${miniMeter(571, 110, "A", "I2", "0-10A", "#38bdf8")}
            ${appCard(616, 165, 74, 140, "Resistive", "Load Bank", "#450a0a", "#ef4444", "#fecaca")}

            <!-- Terminals -->
            ${T("ac_p", 48, 130, "230V AC (P)")}
            ${T("icdp_p", 100, 110, "ICDP (P)")}
            ${T("variac_in", 142, 130, "Variac In")}
            ${T("variac_out", 172, 130, "Variac Out")}
            ${T("v1_pos", 235, 205, "Voltmeter V1 (+)")}
            ${T("v1_neg", 235, 268, "Voltmeter V1 (−)")}
            ${T("amm1_in", 268, 110, "A1 (+)")}
            ${T("amm1_out", 334, 110, "A1 (−)")}
            ${T("watt_m", 352, 110, "Wattmeter (M)")}
            ${T("watt_l", 436, 110, "Wattmeter (L)")}
            ${T("watt_v", 376, 154, "Wattmeter (V)")}
            ${T("tx_p1", 402, 168, "Primary P1")}
            ${T("tx_p2", 402, 343, "Primary P2")}
            ${T("tx_s1", 442, 180, "Secondary S1")}
            ${T("tx_s2", 442, 343, "Secondary S2")}
            ${T("v2_pos", 502, 205, "Voltmeter V2 (+)")}
            ${T("v2_neg", 502, 268, "Voltmeter V2 (−)")}
            ${T("amm2_in", 538, 110, "A2 (+)")}
            ${T("amm2_out", 604, 110, "A2 (−)")}
            ${T("load_in", 652, 165, "Load In")}
            ${T("load_out", 652, 305, "Load Out")}
          </svg>
        `;
    }

    if (exp.id === 'induction_motor') {
      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("LOAD TEST ON 1-Φ SQUIRREL CAGE INDUCTION MOTOR", "230V 1-φ AC  |  Variac  |  Voltmeter  |  Ammeter  |  Wattmeter  |  Brake Drum")}
            ${zoneBox(16, 68, 185, 366, "SUPPLY & VARIAC", "rgba(239,68,68,0.08)", "#f87171")}
            ${zoneBox(210, 68, 255, 366, "METERING (V, A, W)", "rgba(245,158,11,0.07)", "#fbbf24")}
            ${zoneBox(474, 68, 230, 366, "1-Φ MOTOR & BRAKE DRUM", "rgba(34,197,94,0.06)", "#4ade80")}

            <!-- Spacious Wires -->
            <path d="M 50 350 L 50 395 L 106 395" fill="none" stroke="#e2e8f0" stroke-width="2.5" />
            <line x1="162" y1="320" x2="162" y2="395" stroke="#e2e8f0" stroke-width="2.2" />
            <line x1="604" y1="225" x2="618" y2="225" stroke="#94a3b8" stroke-width="5" />
            <line x1="604" y1="245" x2="618" y2="245" stroke="#94a3b8" stroke-width="5" />
            ${seg(0, "50 130 L 50 110 L 106 110")}
            ${seg(1, "106 110 L 150 110 L 150 130")}
            ${seg(2, "180 130 L 180 110 L 245 110 L 245 205")}
            ${seg(3, "245 268 L 245 395 L 106 395")}
            ${seg(4, "180 130 L 180 110 L 290 110")}
            ${seg(5, "356 110 L 376 110")}
            ${seg(6, "460 110 L 548 110 L 548 175")}
            ${seg(7, "404 154 L 404 395 L 548 395 L 548 295")}
            ${seg(8, "548 295 L 548 395 L 245 395")}

            <!-- Components -->
            ${appCard(22, 130, 56, 220, "230V", "1-φ AC", "#1e293b", "#ef4444", "#fca5a5")}
            ${appCard(84, 88, 44, 44, "ICDP", "Fuse", "#450a0a", "#ef4444", "#fecaca")}
            ${appCard(134, 130, 56, 190, "Variac", "0-270V", "#0c4a6e", "#38bdf8", "#e0f2fe")}
            ${miniMeter(245, 236, "V", "V", "0-300V", "#f87171")}
            ${miniMeter(323, 110, "A", "I", "0-10A", "#fb923c")}
            ${miniWattmeter(374, 82, 88, 72)}
            <circle cx="548" cy="235" r="58" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5" />
            <text x="548" y="228" text-anchor="middle" font-size="13" font-weight="700" fill="#f8fafc">1-Φ MOTOR</text>
            <text x="548" y="246" text-anchor="middle" font-size="10.5" fill="#93c5fd">ROTOR (A1-A2)</text>
            <circle cx="652" cy="235" r="38" fill="#450a0a" stroke="#ef4444" stroke-width="2.5" />
            <text x="652" y="232" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f8fafc">BRAKE</text>
            <text x="652" y="246" text-anchor="middle" font-size="9.5" fill="#fca5a5">S1 / S2</text>

            <!-- Terminals -->
            ${T("ac_p", 50, 130, "230V AC (P)")}
            ${T("icdp_p", 106, 110, "ICDP (P)")}
            ${T("icdp_n", 106, 395, "Neutral (N)")}
            ${T("variac_in", 150, 130, "Variac In")}
            ${T("variac_out", 180, 130, "Variac Out")}
            ${T("volt_pos", 245, 205, "Voltmeter (+)")}
            ${T("volt_neg", 245, 268, "Voltmeter (−)")}
            ${T("amm_in", 290, 110, "Ammeter (+)")}
            ${T("amm_out", 356, 110, "Ammeter (−)")}
            ${T("watt_m", 376, 110, "Wattmeter (M)")}
            ${T("watt_l", 460, 110, "Wattmeter (L)")}
            ${T("watt_v", 404, 154, "Wattmeter (V)")}
            ${T("motor_a1", 548, 175, "Motor (A1)")}
            ${T("motor_a2", 548, 295, "Motor (A2)")}
          </svg>
        `;
    }

    if (exp.id === 'pn_diode') {
      const isRev = st.controls.bias === "Reverse Bias";
      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader(`PN JUNCTION DIODE (${isRev ? 'REVERSE BIAS' : 'FORWARD BIAS'})`, `${isRev ? 'Reverse Bias: 1N4007 Reversed  |  0-30V  |  0-500 µA' : 'Forward Bias: 1 kΩ Resistor  |  1N4007 Diode  |  0-100 mA'}`)}
            ${zoneBox(22, 68, 140, 360, "DC SUPPLY", "rgba(239,68,68,0.08)", "#f87171")}
            ${zoneBox(176, 68, 522, 360, "BREADBOARD & METERS", "rgba(56,189,248,0.06)", "#38bdf8")}

            ${seg(0, "90 150 L 90 115 L 210 115")}
            ${seg(1, "315 115 L 420 115 L 420 185")}
            ${seg(2, "420 260 L 420 355 L 355 355")}
            ${seg(3, "290 355 L 90 355 L 90 320")}
            ${seg(4, "420 185 L 585 185 L 585 205")}
            ${seg(5, "585 268 L 585 300 L 420 300 L 420 260")}

            ${appCard(40, 150, 100, 170, "(0-30)V", "Regulated RPS", "#1e293b", "#ef4444", "#fca5a5")}
            ${appCard(210, 92, 105, 46, isRev ? "470 Ω" : "1 kΩ", "Series Resistor", "#422006", "#f59e0b", "#fde68a")}
            ${isRev
              ? `<polygon points="396,248 444,248 420,195" fill="#f87171" stroke="#f8fafc" stroke-width="2" />
                 <line x1="396" y1="195" x2="444" y2="195" stroke="#f8fafc" stroke-width="3.5" />`
              : `<polygon points="396,195 444,195 420,248" fill="#38bdf8" stroke="#f8fafc" stroke-width="2" />
                 <line x1="396" y1="248" x2="444" y2="248" stroke="#f8fafc" stroke-width="3.5" />`}
            <text x="382" y="226" text-anchor="end" font-size="12" font-weight="700" fill="#f8fafc">1N4007</text>
            ${miniMeter(322, 355, "A", isRev ? "Ir" : "If", isRev ? "0-500 µA" : "0-100 mA", "#38bdf8")}
            ${miniMeter(585, 236, "V", isRev ? "Vr" : "Vf", isRev ? "0-30 V" : "0-1 V", "#4ade80")}

            ${T("rps_pos", 90, 150, "RPS (+)")}
            ${T("rps_neg", 90, 320, "RPS (−)")}
            ${T("r1k_in", 210, 115, "1kΩ In")}
            ${T("r1k_out", 315, 115, "1kΩ Out")}
            ${T("diode_a", 420, 185, "Diode Anode (+)")}
            ${T("diode_k", 420, 260, "Diode Cathode (−)")}
            ${T("amm_pos", 355, 355, "Ammeter (+)")}
            ${T("amm_neg", 290, 355, "Ammeter (−)")}
            ${T("volt_pos", 585, 205, "Voltmeter (+)")}
            ${T("volt_neg", 585, 268, "Voltmeter (−)")}
          </svg>
        `;
    }

    if (exp.id === 'lvdt') {
      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("CHARACTERISTICS OF LVDT (ET-LVDT TRAINER)", "Oscillator  →  LVDT Coil (±10mm Core)  →  AC Amp  →  Sync Rectifier  →  DPM")}
            ${zoneBox(22, 74, 676, 350, "ET-LVDT TRAINER PCB BLOCK DIAGRAM", "rgba(16,185,129,0.08)", "#34d399")}

            <line x1="415" y1="185" x2="435" y2="185" stroke="#94a3b8" stroke-width="2.5" />
            <line x1="370" y1="225" x2="370" y2="270" stroke="#94a3b8" stroke-width="2" />
            <line x1="470" y1="225" x2="470" y2="270" stroke="#94a3b8" stroke-width="2" />
            ${seg(0, "128 185 L 178 185")}
            ${seg(1, "272 185 L 325 185")}
            ${seg(2, "370 295 L 470 295")}
            ${seg(3, "525 185 L 580 185")}

            ${appCard(38, 145, 90, 80, "OSCILLATOR", "AC Excitation", "#1e293b", "#fbbf24", "#fde047")}
            ${appCard(178, 145, 94, 80, "LVDT COIL", "±10mm Core", "#0c4a6e", "#38bdf8", "#e0f2fe")}
            ${appCard(325, 145, 90, 80, "AC AMP", "Diff Gain", "#1e293b", "#f87171", "#fecaca")}
            ${appCard(435, 145, 90, 80, "RECTIFIER", "Sync + Filter", "#1e293b", "#a78bfa", "#ddd6fe")}
            ${appCard(580, 145, 100, 80, "4-DIGIT DPM", "Output (mV)", "#090d16", "#ef4444", "#fca5a5")}
            ${appCard(325, 270, 90, 50, "AMP GND", "0 V Ref", "#0f172a", "#64748b", "#cbd5e1")}
            ${appCard(435, 270, 90, 50, "RECT GND", "0 V Ref", "#0f172a", "#64748b", "#cbd5e1")}

            ${T("osc_out", 128, 185, "Oscillator Out")}
            ${T("lvdt_pri", 178, 185, "LVDT Primary")}
            ${T("lvdt_sec", 272, 185, "LVDT Secondary")}
            ${T("amp_in", 325, 185, "Amplifier In")}
            ${T("amp_gnd", 370, 295, "Amp GND")}
            ${T("rect_gnd", 470, 295, "Rectifier GND")}
            ${T("rect_out", 525, 185, "Rectifier Out")}
            ${T("disp_in", 580, 185, "Display (+)")}
          </svg>
        `;
    }

    if (exp.id === 'rtd') {
      return `
          <svg viewBox="0 0 720 460" class="cd-svg">
            ${svgHeader("CHARACTERISTICS OF RTD (PT-100)", "PT-100 Probe in Water Bath  →  Wheatstone Bridge  →  Instrumentation Amp  →  DPM")}
            ${zoneBox(22, 74, 676, 350, "RTD PT-100 SIGNAL CONDITIONING MODULE", "rgba(16,185,129,0.08)", "#34d399")}

            ${seg(0, "140 190 L 210 190")}
            ${seg(1, "140 270 L 210 270")}
            ${seg(2, "330 200 L 560 200")}
            ${seg(3, "330 260 L 560 260")}

            ${appCard(40, 150, 100, 160, "PT-100", "Water Bath", "#0c4a6e", "#38bdf8", "#e0f2fe")}
            ${appCard(210, 150, 120, 160, "WHEATSTONE", "Bridge (100 Ω)", "#1e293b", "#fbbf24", "#fef08a")}
            ${appCard(385, 165, 125, 130, "INST. AMP", "Gain & Offset", "#1e293b", "#34d399", "#a7f3d0")}
            ${appCard(560, 165, 118, 130, "4-DIGIT DPM", "Temp °C & Ω", "#090d16", "#ef4444", "#fca5a5")}

            ${T("rtd_probe_1", 140, 190, "PT-100 (White)")}
            ${T("rtd_probe_2", 140, 270, "PT-100 (Red)")}
            ${T("mod_in1", 210, 190, "Bridge In 1")}
            ${T("mod_in2", 210, 270, "Bridge In 2")}
            ${T("mod_out_pos", 330, 200, "Amp Out (+)")}
            ${T("mod_out_neg", 330, 260, "Amp Out (−)")}
            ${T("disp_pos", 560, 200, "Display (+)")}
            ${T("disp_neg", 560, 260, "Display (−)")}
          </svg>
        `;
    }

    // Thermistor
    return `
        <svg viewBox="0 0 720 460" class="cd-svg">
          ${svgHeader("CHARACTERISTICS OF NTC THERMISTOR", "NTC Probe (10 kΩ)  →  Measurement Bridge  →  Differential Amp  →  7-Segment Display")}
          ${zoneBox(22, 74, 676, 350, "ABRON THERMISTOR MEASUREMENT CIRCUIT", "rgba(245,158,11,0.08)", "#fbbf24")}

          ${seg(0, "140 190 L 210 190")}
          ${seg(1, "140 270 L 210 270")}
          ${seg(2, "330 230 L 385 230")}
          ${seg(3, "505 230 L 560 230")}

          ${appCard(40, 150, 100, 160, "NTC Rth", "10 kΩ @ 25°C", "#422006", "#f59e0b", "#fde68a")}
          ${appCard(210, 150, 120, 160, "BRIDGE", "A, B, C Nodes", "#1e293b", "#fbbf24", "#fef08a")}
          ${appCard(385, 165, 120, 130, "DIFF AMP", "Zero / Gain", "#1e293b", "#38bdf8", "#bae6fd")}
          ${appCard(560, 165, 118, 130, "7-SEG DPM", "Temp °C & kΩ", "#090d16", "#ef4444", "#fca5a5")}

          ${T("th_probe_1", 140, 190, "Thermistor Lead 1")}
          ${T("th_probe_2", 140, 270, "Thermistor Lead 2")}
          ${T("br_a", 210, 190, "Bridge (A)")}
          ${T("br_c", 210, 270, "Bridge (C)")}
          ${T("br_b", 330, 230, "Bridge (B)")}
          ${T("diff_in", 385, 230, "Diff Amp In")}
          ${T("amp_out", 505, 230, "Analog Output")}
          ${T("disp_in", 560, 230, "7-Seg Display In")}
        </svg>
      `;
  }

  return { buildSVG };
})();
