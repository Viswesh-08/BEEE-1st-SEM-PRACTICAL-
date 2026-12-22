/* Large, Spacious, Interactive 2-Way SVG Circuit Diagrams for all 8 BEEE Experiments */
window.CircuitDiagram = (function () {
  function wireSeg(w, pts, isConnected, isNext, isPowered) {
    const stroke = isConnected ? w.color : isNext ? '#0284c7' : '#cbd5e1';
    const width = isConnected ? 4.2 : isNext ? 3.2 : 2.2;
    const dash = isConnected ? (isPowered ? '10 6' : 'none') : isNext ? '6 4' : '4 4';
    const cls = `cd-wire ${isConnected ? 'connected' : ''} ${isNext ? 'next' : ''} ${isConnected && isPowered ? 'energized' : ''}`;
    return `
      <path d="M ${pts}" fill="none" stroke="transparent" stroke-width="14" class="cd-wire-hit" data-from="${w.from}" data-to="${w.to}" style="cursor:pointer;">
        <title>Click to connect: ${w.label}</title>
      </path>
      <path d="M ${pts}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round" class="${cls}" pointer-events="none" />
    `;
  }

  function termNode(id, x, y, label, selectedTerm, nextPair) {
    const isSel = selectedTerm === id;
    const isNext = nextPair && (nextPair.from === id || nextPair.to === id);
    const fill = isSel ? '#22c55e' : isNext ? '#0284c7' : '#1e293b';
    const r = isSel || isNext ? 7 : 5.5;
    return `
      <g class="cd-term-hit" data-term="${id}" data-label="${label}" style="cursor:pointer;">
        <circle cx="${x}" cy="${y}" r="14" fill="transparent" />
        ${isSel || isNext ? `<circle cx="${x}" cy="${y}" r="10.5" fill="none" stroke="${fill}" stroke-width="2" opacity="0.6" />` : ''}
        <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="2" />
        <title>Terminal: ${label} (Click to wire)</title>
      </g>
    `;
  }

  function meter(cx, cy, letter, sub, range) {
    return `
      <circle cx="${cx}" cy="${cy}" r="22" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" />
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">${letter}</text>
      ${sub ? `<text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">${sub}</text>` : ''}
      ${range ? `<text x="${cx}" y="${cy + 46}" text-anchor="middle" font-size="9.5" fill="#475569">${range}</text>` : ''}
    `;
  }

  function box(x, y, w, h, title, sub = '', fill = '#fef3c7') {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="#0f172a" stroke-width="2" />
      <text x="${x + w / 2}" y="${y + (sub ? h / 2 - 2 : h / 2 + 4)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">${title}</text>
      ${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" font-size="9.5" fill="#334155">${sub}</text>` : ''}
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
      return `
        <svg viewBox="0 0 600 320" class="cd-svg">
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">KIRCHHOFF'S LAW CIRCUIT (KCL / KVL)</text>
          <!-- Wires -->
          ${seg(0, "65 95 L 65 65 L 145 65")}
          ${seg(1, "230 65 L 278 65")}
          ${seg(2, "322 65 L 380 65")}
          ${seg(3, "380 65 L 380 110")}
          ${seg(4, "380 170 L 380 205")}
          ${seg(5, "380 65 L 515 65 L 515 110")}
          ${seg(6, "515 170 L 515 205")}
          ${seg(7, "380 249 L 380 282 L 65 282 L 65 225")}
          ${seg(8, "515 249 L 515 282 L 380 282")}
          <!-- Components -->
          ${box(25, 95, 80, 130, "(0-30)V", "Regulated RPS", "#e0f2fe")}
          ${box(145, 45, 85, 40, "330 Ω", "Resistor")}
          ${meter(300, 65, "A", "I1", "0-50 mA")}
          ${box(340, 110, 80, 60, "220 Ω", "Branch 1")}
          ${meter(380, 227, "A", "I2", "0-50 mA")}
          ${box(475, 110, 80, 60, "220 Ω", "Branch 2")}
          ${meter(515, 227, "A", "I3", "0-50 mA")}
          <!-- Clickable Terminal Nodes -->
          ${T("rps_pos", 65, 95, "RPS (+)")}
          ${T("rps_neg", 65, 225, "RPS (−)")}
          ${T("r330_in", 145, 65, "330Ω In")}
          ${T("r330_out", 230, 65, "330Ω Out")}
          ${T("amm1_pos", 278, 65, "Ammeter I1 (+)")}
          ${T("amm1_neg", 322, 65, "Ammeter I1 (−)")}
          ${T("node_a", 380, 65, "Junction Node A")}
          ${T("r220a_in", 380, 110, "220Ω (1) In")}
          ${T("r220a_out", 380, 170, "220Ω (1) Out")}
          ${T("amm2_pos", 380, 205, "Ammeter I2 (+)")}
          ${T("amm2_neg", 380, 249, "Ammeter I2 (−)")}
          ${T("r220b_in", 515, 110, "220Ω (2) In")}
          ${T("r220b_out", 515, 170, "220Ω (2) Out")}
          ${T("amm3_pos", 515, 205, "Ammeter I3 (+)")}
          ${T("amm3_neg", 515, 249, "Ammeter I3 (−)")}
        </svg>
      `;
    }

    if (exp.id === 'dc_shunt') {
      return `
        <svg viewBox="0 0 600 330" class="cd-svg">
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">LOAD TEST ON DC SHUNT MOTOR</text>
          <!-- Wires -->
          ${seg(0, "45 70 L 105 70")}
          ${seg(1, "135 70 L 165 70 L 165 140")}
          ${seg(2, "165 184 L 165 288 L 105 288")}
          ${seg(3, "135 70 L 240 70")}
          ${seg(4, "335 70 L 390 70")}
          ${seg(5, "434 70 L 490 70 L 490 135")}
          ${seg(6, "287 98 L 287 132")}
          ${seg(7, "287 190 L 287 205 L 355 205 L 355 150")}
          ${seg(8, "355 215 L 355 232")}
          ${seg(9, "355 276 L 355 288 L 165 288")}
          ${seg(10, "490 215 L 490 288 L 355 288")}
          <!-- Components -->
          ${box(16, 100, 58, 150, "220V", "DC Supply", "#fee2e2")}
          ${box(95, 50, 45, 40, "MCB", "Fuse", "#fef2f2")}
          ${meter(165, 162, "V", "Voltmeter", "0-300V")}
          ${box(240, 44, 95, 54, "3-Pt Starter", "L     F     A", "#e0f2fe")}
          ${box(248, 132, 78, 58, "Rheostat", "300 Ω", "#dcfce7")}
          ${box(330, 148, 50, 66, "Field", "F1 - F2", "#f1f5f9")}
          ${meter(355, 254, "A", "If", "0-2A")}
          ${meter(412, 70, "A", "Ia", "0-20A")}
          ${box(454, 135, 72, 80, "Motor M", "A1 - A2", "#f1f5f9")}
          <circle cx="562" cy="175" r="28" fill="#fff1f2" stroke="#b91c1c" stroke-width="2.2" />
          <text x="562" y="173" text-anchor="middle" font-size="10.5" font-weight="700">Brake</text>
          <text x="562" y="186" text-anchor="middle" font-size="9.5">S1 / S2</text>
          <!-- Terminals -->
          ${T("dc_pos", 45, 70, "220V DC (+)")}
          ${T("mcb_pos", 135, 70, "MCB (+)")}
          ${T("mcb_neg", 105, 288, "Supply (−)")}
          ${T("volt_pos", 165, 140, "Voltmeter (+)")}
          ${T("volt_neg", 165, 184, "Voltmeter (−)")}
          ${T("starter_l", 240, 70, "Starter (L)")}
          ${T("starter_f", 287, 98, "Starter (F)")}
          ${T("starter_a", 335, 70, "Starter (A)")}
          ${T("rheo_in", 287, 132, "Rheostat In")}
          ${T("rheo_out", 287, 190, "Rheostat Out")}
          ${T("motor_f1", 355, 148, "Motor Field (F1)")}
          ${T("motor_f2", 355, 215, "Motor Field (F2)")}
          ${T("amm_f_pos", 355, 232, "Field Ammeter (+)")}
          ${T("amm_f_neg", 355, 276, "Field Ammeter (−)")}
          ${T("amm_a_pos", 390, 70, "Armature Ammeter (+)")}
          ${T("amm_a_neg", 434, 70, "Armature Ammeter (−)")}
          ${T("motor_a1", 490, 135, "Motor Armature (A1)")}
          ${T("motor_a2", 490, 215, "Motor Armature (A2)")}
        </svg>
      `;
    }

    if (exp.id === 'transformer') {
      return `
        <svg viewBox="0 0 600 330" class="cd-svg">
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">LOAD TEST ON 1-Φ TRANSFORMER</text>
          <!-- Wires -->
          ${seg(0, "45 70 L 95 70")}
          ${seg(1, "95 70 L 135 70")}
          ${seg(2, "175 70 L 205 70 L 205 140")}
          ${seg(3, "205 184 L 205 284 L 365 284")}
          ${seg(4, "175 70 L 245 70")}
          ${seg(5, "289 70 L 315 70")}
          ${seg(6, "365 70 L 365 115")}
          ${seg(7, "338 98 L 338 284 L 365 284")}
          ${seg(8, "415 115 L 415 70 L 455 70 L 455 140")}
          ${seg(9, "455 184 L 455 284 L 415 284")}
          ${seg(10, "455 70 L 495 70")}
          ${seg(11, "539 70 L 560 70 L 560 120")}
          ${seg(12, "560 220 L 560 284 L 415 284")}
          <!-- Components -->
          ${box(16, 100, 58, 150, "230V", "1-φ AC", "#fee2e2")}
          ${box(82, 50, 42, 40, "ICDP", "Fuse")}
          ${box(130, 55, 50, 145, "Variac", "0-270V", "#e0f2fe")}
          ${meter(205, 162, "V1", "Prim V", "0-300V")}
          ${meter(267, 70, "A1", "Prim A", "0-10A")}
          ${box(315, 48, 60, 46, "Wattmeter", "M-L | C-V")}
          ${box(350, 115, 80, 130, "1-φ TX", "P1-P2 | S1-S2", "#f1f5f9")}
          ${meter(455, 162, "V2", "Sec V", "0-300V")}
          ${meter(517, 70, "A2", "Sec A", "0-10A")}
          ${box(530, 120, 58, 100, "Resistive", "Load", "#fef2f2")}
          <!-- Terminals -->
          ${T("ac_p", 45, 70, "230V AC (P)")}
          ${T("icdp_p", 95, 70, "ICDP (P)")}
          ${T("variac_in", 135, 70, "Variac In")}
          ${T("variac_out", 175, 70, "Variac Out")}
          ${T("v1_pos", 205, 140, "Voltmeter V1 (+)")}
          ${T("v1_neg", 205, 184, "Voltmeter V1 (−)")}
          ${T("amm1_in", 245, 70, "A1 (+)")}
          ${T("amm1_out", 289, 70, "A1 (−)")}
          ${T("watt_m", 315, 70, "Wattmeter (M)")}
          ${T("watt_l", 365, 70, "Wattmeter (L)")}
          ${T("watt_v", 338, 98, "Wattmeter (V)")}
          ${T("tx_p1", 365, 115, "Primary P1")}
          ${T("tx_p2", 365, 245, "Primary P2")}
          ${T("tx_s1", 415, 115, "Secondary S1")}
          ${T("tx_s2", 415, 245, "Secondary S2")}
          ${T("v2_pos", 455, 140, "Voltmeter V2 (+)")}
          ${T("v2_neg", 455, 184, "Voltmeter V2 (−)")}
          ${T("amm2_in", 495, 70, "A2 (+)")}
          ${T("amm2_out", 539, 70, "A2 (−)")}
          ${T("load_in", 560, 120, "Load In")}
          ${T("load_out", 560, 220, "Load Out")}
        </svg>
      `;
    }

    if (exp.id === 'induction_motor') {
      return `
        <svg viewBox="0 0 600 330" class="cd-svg">
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">LOAD TEST ON 1-Φ INDUCTION MOTOR</text>
          ${seg(0, "45 70 L 105 70")}
          ${seg(1, "105 70 L 150 70")}
          ${seg(2, "195 70 L 225 70 L 225 140")}
          ${seg(3, "225 184 L 225 284 L 105 284")}
          ${seg(4, "195 70 L 270 70")}
          ${seg(5, "314 70 L 345 70")}
          ${seg(6, "405 70 L 465 70 L 465 120")}
          ${seg(7, "375 98 L 375 284 L 465 284")}
          ${seg(8, "465 220 L 465 284 L 225 284")}
          ${box(16, 100, 58, 150, "230V", "1-φ AC", "#fee2e2")}
          ${box(90, 50, 42, 40, "ICDP", "Fuse")}
          ${box(148, 55, 50, 145, "Variac", "0-270V", "#e0f2fe")}
          ${meter(225, 162, "V", "Voltmeter", "0-300V")}
          ${meter(292, 70, "A", "Ammeter", "0-10A")}
          ${box(345, 48, 60, 46, "Wattmeter", "M-L | C-V")}
          <circle cx="465" cy="170" r="46" fill="#f1f5f9" stroke="#0f172a" stroke-width="2.2" />
          <text x="465" y="166" text-anchor="middle" font-size="11.5" font-weight="700">1-φ IM</text>
          <text x="465" y="182" text-anchor="middle" font-size="9.5">ROTOR (A1-A2)</text>
          <circle cx="555" cy="170" r="30" fill="#fff1f2" stroke="#b91c1c" stroke-width="2.2" />
          <text x="555" y="168" text-anchor="middle" font-size="10.5" font-weight="700">Brake</text>
          <text x="555" y="181" text-anchor="middle" font-size="9.5">S1 / S2</text>
          ${T("ac_p", 45, 70, "230V AC (P)")}
          ${T("icdp_p", 105, 70, "ICDP (P)")}
          ${T("icdp_n", 105, 284, "Neutral (N)")}
          ${T("variac_in", 150, 70, "Variac In")}
          ${T("variac_out", 195, 70, "Variac Out")}
          ${T("volt_pos", 225, 140, "Voltmeter (+)")}
          ${T("volt_neg", 225, 184, "Voltmeter (−)")}
          ${T("amm_in", 270, 70, "Ammeter (+)")}
          ${T("amm_out", 314, 70, "Ammeter (−)")}
          ${T("watt_m", 345, 70, "Wattmeter (M)")}
          ${T("watt_l", 405, 70, "Wattmeter (L)")}
          ${T("watt_v", 375, 98, "Wattmeter (V)")}
          ${T("motor_a1", 465, 120, "Motor (A1)")}
          ${T("motor_a2", 465, 220, "Motor (A2)")}
        </svg>
      `;
    }

    if (exp.id === 'pn_diode') {
      return `
        <svg viewBox="0 0 600 320" class="cd-svg">
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">PN JUNCTION DIODE CHARACTERISTICS</text>
          ${seg(0, "75 95 L 75 65 L 165 65")}
          ${seg(1, "245 65 L 340 65 L 340 120")}
          ${seg(2, "340 180 L 340 250 L 282 250")}
          ${seg(3, "238 250 L 75 250 L 75 225")}
          ${seg(4, "340 120 L 455 120 L 455 140")}
          ${seg(5, "455 184 L 455 215 L 340 215 L 340 180")}
          ${box(35, 95, 80, 130, "(0-30)V", "DC RPS", "#e0f2fe")}
          ${box(165, 45, 80, 40, "1 kΩ", "Series R")}
          <polygon points="320,130 360,130 340,172" fill="#0f172a" />
          <line x1="320" y1="172" x2="360" y2="172" stroke="#0f172a" stroke-width="3" />
          <text x="305" y="154" text-anchor="end" font-size="11" font-weight="700">1N4007</text>
          ${meter(260, 250, "A", "Ammeter", "mA / µA")}
          ${meter(455, 162, "V", "Voltmeter", "Diode V")}
          ${T("rps_pos", 75, 95, "RPS (+)")}
          ${T("rps_neg", 75, 225, "RPS (−)")}
          ${T("r1k_in", 165, 65, "1kΩ In")}
          ${T("r1k_out", 245, 65, "1kΩ Out")}
          ${T("diode_a", 340, 120, "Diode Anode (+)")}
          ${T("diode_k", 340, 180, "Diode Cathode (−)")}
          ${T("amm_pos", 282, 250, "Ammeter (+)")}
          ${T("amm_neg", 238, 250, "Ammeter (−)")}
          ${T("volt_pos", 455, 140, "Voltmeter (+)")}
          ${T("volt_neg", 455, 184, "Voltmeter (−)")}
        </svg>
      `;
    }

    if (exp.id === 'lvdt') {
      return `
        <svg viewBox="0 0 600 320" class="cd-svg">
          <rect x="14" y="34" width="572" height="270" rx="10" fill="#ecfdf5" stroke="#15803d" stroke-width="2" />
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">ET-LVDT TRAINER PCB CIRCUIT</text>
          ${seg(0, "105 110 L 160 110")}
          ${seg(1, "230 110 L 285 110")}
          ${seg(2, "320 195 L 405 195")}
          ${seg(3, "450 110 L 505 110")}
          ${box(30, 80, 75, 60, "Oscillator", "AC Exc", "#ffffff")}
          ${box(160, 80, 70, 60, "LVDT", "Pri / Sec", "#ffffff")}
          ${box(285, 80, 75, 60, "AC Amp", "Gain", "#ffffff")}
          ${box(395, 80, 75, 60, "Rectifier", "Sync", "#ffffff")}
          ${box(505, 80, 68, 60, "DPM", "Output mV", "#e0f2fe")}
          ${box(285, 175, 70, 40, "Amp GND", "0V", "#f1f5f9")}
          ${box(395, 175, 70, 40, "Rect GND", "0V", "#f1f5f9")}
          ${T("osc_out", 105, 110, "Oscillator Out")}
          ${T("lvdt_pri", 160, 110, "LVDT Primary")}
          ${T("lvdt_sec", 230, 110, "LVDT Secondary")}
          ${T("amp_in", 285, 110, "Amplifier In")}
          ${T("amp_gnd", 320, 195, "Amp GND")}
          ${T("rect_gnd", 405, 195, "Rectifier GND")}
          ${T("rect_out", 450, 110, "Rectifier Out")}
          ${T("disp_in", 505, 110, "Display (+)")}
        </svg>
      `;
    }

    if (exp.id === 'rtd') {
      return `
        <svg viewBox="0 0 600 320" class="cd-svg">
          <rect x="14" y="34" width="572" height="270" rx="10" fill="#ecfdf5" stroke="#15803d" stroke-width="2" />
          <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">RTD PT-100 BRIDGE &amp; CONDITIONING CIRCUIT</text>
          ${seg(0, "105 125 L 165 125")}
          ${seg(1, "105 185 L 165 185")}
          ${seg(2, "255 135 L 485 135")}
          ${seg(3, "255 175 L 485 175")}
          ${box(28, 100, 77, 110, "PT-100", "Water Bath", "#e0f2fe")}
          ${box(165, 95, 90, 120, "Wheatstone", "Bridge", "#ffffff")}
          ${box(310, 110, 110, 90, "Inst. Amp", "Signal Cond.", "#ffffff")}
          ${box(485, 115, 85, 80, "DPM", "Temp °C / Ω", "#fee2e2")}
          ${T("rtd_probe_1", 105, 125, "PT-100 (White)")}
          ${T("rtd_probe_2", 105, 185, "PT-100 (Red)")}
          ${T("mod_in1", 165, 125, "Bridge In 1")}
          ${T("mod_in2", 165, 185, "Bridge In 2")}
          ${T("mod_out_pos", 255, 135, "Amp Out (+)")}
          ${T("mod_out_neg", 255, 175, "Amp Out (−)")}
          ${T("disp_pos", 485, 135, "Display (+)")}
          ${T("disp_neg", 485, 175, "Display (−)")}
        </svg>
      `;
    }

    // Thermistor
    return `
      <svg viewBox="0 0 600 320" class="cd-svg">
        <rect x="14" y="34" width="572" height="270" rx="10" fill="#ecfdf5" stroke="#15803d" stroke-width="2" />
        <text x="300" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">NTC THERMISTOR BRIDGE CIRCUIT</text>
        ${seg(0, "105 125 L 165 125")}
        ${seg(1, "105 185 L 165 185")}
        ${seg(2, "255 155 L 320 155")}
        ${seg(3, "420 155 L 485 155")}
        ${box(28, 100, 77, 110, "NTC Rth", "10 kΩ Probe", "#fef3c7")}
        ${box(165, 95, 90, 120, "Bridge", "A, B, C", "#ffffff")}
        ${box(320, 110, 100, 90, "Diff Amp", "Gain/Zero", "#ffffff")}
        ${box(485, 115, 85, 80, "DPM", "Temp °C / kΩ", "#fee2e2")}
        ${T("th_probe_1", 105, 125, "Thermistor Lead 1")}
        ${T("th_probe_2", 105, 185, "Thermistor Lead 2")}
        ${T("br_a", 165, 125, "Bridge (A)")}
        ${T("br_c", 165, 185, "Bridge (C)")}
        ${T("br_b", 255, 155, "Bridge (B)")}
        ${T("diff_in", 320, 155, "Diff Amp In")}
        ${T("amp_out", 420, 155, "Analog Output")}
        ${T("disp_in", 485, 155, "7-Seg Display In")}
      </svg>
    `;
  }

  return { buildSVG };
})();
