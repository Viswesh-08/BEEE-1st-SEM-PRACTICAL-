/* Exact Lab Manual Data & Physics Engines for EE23133 BEEE Lab (8 Experiments) */
window.LAB_EXPERIMENTS = [
  {
    id: 'kirchhoff',
    number: 1,
    shortTitle: "Kirchhoff's Law",
    title: "VERIFICATION OF KIRCHHOFF'S LAW",
    aim: "To verify the Kirchhoff's current law (KCL) and Kirchhoff's voltage law (KVL) theoretically and practically of the given network.",
    apparatus: [
      { sno: 1, name: "DC Regulated power supply", range: "(0-30)V", type: "DC", qty: "1" },
      { sno: 2, name: "Bread Board", range: "840 Tie Points", type: "Solderless", qty: "1" },
      { sno: 3, name: "Ammeter", range: "(0-50)mA", type: "MC", qty: "3" },
      { sno: 4, name: "Voltmeter", range: "(0-30)V", type: "MC", qty: "3" },
      { sno: 5, name: "Resistor", range: "220, 330 Ohms", type: "Carbon", qty: "2, 1" },
      { sno: 6, name: "Connecting wires", range: "-", type: "Single Stranded", qty: "As required" }
    ],
    precautions: [
      "Ensure the Regulated DC Power Supply knob is at 0 V before switching ON.",
      "Verify resistor values (330 Ω and two 220 Ω) and polarities of MC Ammeters and Voltmeters.",
      "Connect Ammeters in series and Voltmeters in parallel as per KCL and KVL circuit diagrams."
    ],
    procedure: [
      "Connections are made as per the KCL / KVL circuit diagram on the 840-tie solderless breadboard.",
      "Set the mode (KCL for current law or KVL for voltage law) and switch ON the DC Regulated Power Supply.",
      "Vary the regulated DC power supply to 10 V (and then 15 V) in steps.",
      "Note down all the ammeter readings (I1, I2, I3 in mA) for KCL, or voltmeter readings (V1, V2, V3 in V) for KVL.",
      "Verify practical totals (I1 = I2 + I3 for KCL; V = V1 + V2 + V3 for KVL) against theoretical values.",
      "Reduce supply voltage to 0 V and switch OFF the power supply."
    ],
    wiring: [
      { from: "rps_pos", to: "r330_in", label: "RPS (+) → 330Ω Resistor Input", color: "#dc2626" },
      { from: "r330_out", to: "amm1_pos", label: "330Ω Output → Ammeter I1 (+)", color: "#ea580c" },
      { from: "amm1_neg", to: "node_a", label: "Ammeter I1 (−) → Junction Node A", color: "#2563eb" },
      { from: "node_a", to: "r220a_in", label: "Node A → Branch 1 (220Ω)", color: "#16a34a" },
      { from: "r220a_out", to: "amm2_pos", label: "220Ω (1) → Ammeter I2 (+)", color: "#16a34a" },
      { from: "node_a", to: "r220b_in", label: "Node A → Branch 2 (220Ω)", color: "#ca8a04" },
      { from: "r220b_out", to: "amm3_pos", label: "220Ω (2) → Ammeter I3 (+)", color: "#ca8a04" },
      { from: "amm2_neg", to: "rps_neg", label: "Ammeter I2 (−) → RPS (−)", color: "#1e293b" },
      { from: "amm3_neg", to: "rps_neg", label: "Ammeter I3 (−) → RPS (−)", color: "#1e293b" }
    ],
    controls: [
      { id: "power", type: "switch", label: "DC Regulated Power Supply", default: false },
      { id: "mode", type: "select", label: "Circuit Verification Mode", options: ["KCL (Current Law)", "KVL (Voltage Law)"], default: "KCL (Current Law)" },
      { id: "voltage", type: "range", label: "Applied Supply Voltage (V)", min: 0, max: 30, step: 0.5, default: 10, unit: "V" }
    ],
    tableColumns: [
      "S.No", "Mode", "Applied V (V)", "I1 / V1", "I2 / V2", "I3 / V3", "Practical Sum", "Theoretical Sum"
    ],
    formulasHtml: `
      <p class="record-p"><strong>KCL:</strong> Sum of currents entering a node equals sum of currents leaving: <i>I</i><sub>1</sub> = <i>I</i><sub>2</sub> + <i>I</i><sub>3</sub>, where <i>R</i><sub>eq</sub> = 330 + (220 || 220) = 440 &Omega;.</p>
      <p class="record-p"><strong>KVL:</strong> Sum of voltage drops in a closed loop equals applied voltage: <i>V</i> = <i>V</i><sub>1</sub> + <i>V</i><sub>2</sub> + <i>V</i><sub>3</sub>, where <i>R</i><sub>total</sub> = 330 + 220 + 220 = 770 &Omega;.</p>
    `,
    viva: [
      { q: "State Kirchhoff's Current Law.", a: "The algebraic sum of currents meeting at any junction/node in an electrical circuit is zero (Sum of incoming currents = Sum of outgoing currents)." },
      { q: "State Kirchhoff's Voltage Law.", a: "The algebraic sum of all branch voltages around any closed loop in a network is zero at any instant." },
      { q: "What is the sign convention used in KVL?", a: "A rise in potential (from − to +) is taken as positive (+), and a drop in potential (from + to −) across a resistor is taken as negative (−)." },
      { q: "What is the difference between loop and mesh?", a: "A loop is any closed path in a circuit, whereas a mesh is a loop that does not contain any other loop inside it." }
    ],
    result: "Thus the Kirchhoff's Current and voltage laws are verified theoretically and practically for the given circuit.",
    simulate(state) {
      if (!state.wired || !state.power) {
        return {
          meters: [
            { label: "Applied V", value: "0.0 V" },
            { label: "I1 / V1", value: "0.00" },
            { label: "I2 / V2", value: "0.00" },
            { label: "I3 / V3", value: "0.00" }
          ],
          raw: { V: 0, m1: 0, m2: 0, m3: 0, prac: 0, theo: 0 }
        };
      }
      const V = Number(state.voltage);
      const isKCL = state.mode === "KCL (Current Law)";
      if (isKCL) {
        const theoI1 = (V / 440) * 1000;
        const i1 = +(theoI1 * 0.992).toFixed(2);
        const i2 = +(theoI1 * 0.497).toFixed(2);
        const i3 = +(theoI1 * 0.495).toFixed(2);
        const prac = +(i2 + i3).toFixed(2);
        return {
          meters: [
            { label: "Supply Voltage", value: `${V.toFixed(1)} V` },
            { label: "Ammeter I1", value: `${i1.toFixed(2)} mA` },
            { label: "Ammeter I2", value: `${i2.toFixed(2)} mA` },
            { label: "Ammeter I3", value: `${i3.toFixed(2)} mA` }
          ],
          raw: { mode: "KCL", V, m1: i1, m2: i2, m3: i3, prac, theo: +theoI1.toFixed(2) },
          row: [null, "KCL", V.toFixed(1), `${i1} mA`, `${i2} mA`, `${i3} mA`, `${prac} mA`, `${theoI1.toFixed(2)} mA`]
        };
      } else {
        const iLoop = V / 770;
        const v1 = +(iLoop * 330 * 0.994).toFixed(2);
        const v2 = +(iLoop * 220 * 0.996).toFixed(2);
        const v3 = +(iLoop * 220 * 0.995).toFixed(2);
        const prac = +(v1 + v2 + v3).toFixed(2);
        return {
          meters: [
            { label: "Supply Voltage", value: `${V.toFixed(1)} V` },
            { label: "Voltmeter V1", value: `${v1.toFixed(2)} V` },
            { label: "Voltmeter V2", value: `${v2.toFixed(2)} V` },
            { label: "Voltmeter V3", value: `${v3.toFixed(2)} V` }
          ],
          raw: { mode: "KVL", V, m1: v1, m2: v2, m3: v3, prac, theo: +V.toFixed(2) },
          row: [null, "KVL", V.toFixed(1), `${v1} V`, `${v2} V`, `${v3} V`, `${prac} V`, `${V.toFixed(2)} V`]
        };
      }
    },
    graphs: [
      {
        id: "kcl_kvl",
        label: "Applied Voltage vs Practical & Theoretical Sum",
        buildChart(rows) {
          const pts = rows.map(r => ({ x: Number(r.raw.V), yP: Number(r.raw.prac), yT: Number(r.raw.theo) }));
          return {
            type: "line",
            data: {
              labels: pts.map(p => `${p.x} V`),
              datasets: [
                { label: "Practical Sum", data: pts.map(p => p.yP), borderColor: "#1d4ed8", backgroundColor: "#1d4ed8", tension: 0.2 },
                { label: "Theoretical Sum", data: pts.map(p => p.yT), borderColor: "#dc2626", borderDash: [5, 4], tension: 0.2 }
              ]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Applied Voltage (V)" } }, y: { title: { display: true, text: "Total Current (mA) / Voltage (V)" } } } }
          };
        }
      }
    ]
  },

  {
    id: 'dc_shunt',
    number: 2,
    shortTitle: "DC Shunt Motor",
    title: "LOAD TEST ON DC SHUNT MOTOR",
    aim: "To conduct load test on DC shunt motor and to draw the performance and mechanical characteristics.",
    apparatus: [
      { sno: 1, name: "Voltmeter", range: "(0-300)V", type: "MC", qty: "1" },
      { sno: 2, name: "Ammeter", range: "(0-20)A / (0-2)A", type: "MC", qty: "2" },
      { sno: 3, name: "Rheostat", range: "300 Ω / 1.5 A", type: "Wirewound", qty: "1" },
      { sno: 4, name: "Tachometer", range: "(0-3000) rpm", type: "Digital", qty: "1" },
      { sno: 5, name: "Connecting wires", range: "1.5 sq.mm", type: "Copper", qty: "As required" }
    ],
    precautions: [
      "Motor should be at no load condition while starting.",
      "Field rheostat should be kept in minimum resistance position during starting and stopping.",
      "Before applying load, pour water in brake drum for cooling purpose."
    ],
    procedure: [
      "Connections are made as per the circuit diagram using the 3-point starter (L, A, F), fuses, and meters.",
      "Ensure the motor is at no-load and field rheostat is at minimum resistance.",
      "Close the DC 220V ICDP / MCB switch and gradually move the 3-point starter handle from OFF to ON.",
      "Adjust the field rheostat so that the motor runs at its rated speed (1500 rpm).",
      "Under no-load condition, note down VL, Ia, If, S1, S2 and speed N.",
      "Apply load gradually on the brake drum using the handwheels until rated current is reached; note readings at each step.",
      "Gradually reduce load to zero and switch OFF the DC supply."
    ],
    wiring: [
      { from: "dc_pos", to: "mcb_pos", label: "220V DC (+) → ICDP / MCB (+)", color: "#dc2626" },
      { from: "mcb_pos", to: "volt_pos", label: "MCB (+) → Voltmeter (0-300V) +", color: "#dc2626" },
      { from: "volt_neg", to: "mcb_neg", label: "Voltmeter (0-300V) − → Supply (−)", color: "#1e293b" },
      { from: "mcb_pos", to: "starter_l", label: "MCB (+) → 3-Point Starter (L)", color: "#dc2626" },
      { from: "starter_a", to: "amm_a_pos", label: "Starter (A) → Armature Ammeter (0-20A) +", color: "#ca8a04" },
      { from: "amm_a_neg", to: "motor_a1", label: "Armature Ammeter (−) → Motor Armature (A1)", color: "#ca8a04" },
      { from: "starter_f", to: "rheo_in", label: "Starter (F) → Field Rheostat", color: "#2563eb" },
      { from: "rheo_out", to: "motor_f1", label: "Field Rheostat → Motor Field (F1)", color: "#2563eb" },
      { from: "motor_f2", to: "amm_f_pos", label: "Motor Field (F2) → Field Ammeter (0-2A) +", color: "#16a34a" },
      { from: "amm_f_neg", to: "mcb_neg", label: "Field Ammeter (−) → Supply (−)", color: "#1e293b" },
      { from: "motor_a2", to: "mcb_neg", label: "Motor Armature (A2) → Supply (−)", color: "#1e293b" }
    ],
    controls: [
      { id: "power", type: "switch", label: "220V DC MCB Switch", default: false },
      { id: "starter", type: "range", label: "3-Point Starter Handle (OFF → ON)", min: 0, max: 100, step: 25, default: 0, unit: "%" },
      { id: "rheostat", type: "range", label: "Field Rheostat Position", min: 0, max: 100, step: 5, default: 10, unit: "%" },
      { id: "load", type: "range", label: "Brake Drum Load (Handwheels)", min: 0, max: 16, step: 2, default: 0, unit: "kg" }
    ],
    tableColumns: [
      "S.No", "VL (V)", "Ia (A)", "If (A)", "IL (A)", "S1 (Kg)", "S2 (Kg)", "S1~S2", "N (rpm)", "T (Nm)", "Pm (W)", "Pi (W)", "η%"
    ],
    formulasHtml: `
      <p class="record-p">Radius of brake drum <i>R</i> = Circumference / (2&pi;) = 0.10 m (Circumference = 0.628 m)</p>
      <p class="record-p">Torque <i>T</i> = (<i>S</i><sub>1</sub> ~ <i>S</i><sub>2</sub>) &times; <i>R</i> &times; 9.81 N-m</p>
      <p class="record-p">Input Power <i>P</i><sub>i</sub> = <i>V</i><sub>L</sub> &times; <i>I</i><sub>L</sub> W; Output Power <i>P</i><sub>m</sub> = (2&pi;<i>NT</i>) / 60 W; Efficiency &eta;% = (<i>P</i><sub>m</sub> / <i>P</i><sub>i</sub>) &times; 100%</p>
    `,
    viva: [
      { q: "Why is a starter necessary for a DC motor?", a: "At standstill, back EMF Eb = 0, so armature current Ia = V/Ra would be dangerously high. A starter limits the starting current." },
      { q: "Name the terminals of a 3-point starter.", a: "L (Line), A (Armature), and F (Field)." },
      { q: "What is the function of the NVC (No-Volt Coil)?", a: "It holds the starter handle in the ON position and releases it back to OFF if supply voltage fails." },
      { q: "Why is the DC shunt motor called a constant speed motor?", a: "Because its field flux remains nearly constant and speed drops only slightly from no-load to full-load." },
      { q: "What happens if the field circuit opens while running?", a: "Flux drops to residual value and the motor speed rises dangerously high (runaway speed)." }
    ],
    result: "Thus the load test on DC shunt motor was conducted and its performance and mechanical characteristics are drawn.",
    simulate(state) {
      const running = state.wired && state.power && Number(state.starter) >= 100;
      if (!running) {
        return {
          meters: [
            { label: "Voltage VL", value: state.wired && state.power ? "220.0 V" : "0.0 V" },
            { label: "Armature Ia", value: "0.00 A" },
            { label: "Field If", value: "0.00 A" },
            { label: "Speed N", value: "0 rpm" }
          ],
          raw: { N: 0, T: 0, Pm: 0, Pi: 0, eff: 0 }
        };
      }
      const VL = 220;
      const rheo = Number(state.rheostat) / 100;
      const If = +(1.15 - rheo * 0.35).toFixed(2);
      const loadDiff = Number(state.load);
      const S2 = +(1.2 + loadDiff * 0.15).toFixed(2);
      const S1 = +(S2 + loadDiff).toFixed(2);
      const R = 0.10;
      const T = +(loadDiff * R * 9.81).toFixed(2);
      const N = Math.round((1480 + rheo * 160) - loadDiff * 6.5);
      const Pm = +((2 * Math.PI * N * T) / 60).toFixed(1);
      const noLoadLoss = 310;
      const Pi = +(noLoadLoss + Pm * 1.14 + Math.pow(loadDiff, 1.3) * 8).toFixed(1);
      const Ia = +(Pi / VL - If).toFixed(2);
      const IL = +(Ia + If).toFixed(2);
      const eff = Pi > 0 ? +((Pm / Pi) * 100).toFixed(2) : 0;
      return {
        meters: [
          { label: "Voltage VL", value: `${VL} V` },
          { label: "Armature Ia", value: `${Ia} A` },
          { label: "Field If", value: `${If} A` },
          { label: "Speed N", value: `${N} rpm` }
        ],
        raw: { VL, Ia, If, IL, S1, S2, diff: loadDiff, N, T, Pm, Pi, eff },
        row: [null, VL, Ia, If, IL, S1, S2, loadDiff, N, T, Pm, Pi, `${eff}%`]
      };
    },
    graphs: [
      {
        id: "dc_perf",
        label: "Performance Characteristics (Pm vs N, T, η%)",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.Pm - b.Pm);
          return {
            type: "line",
            data: {
              labels: pts.map(p => `${p.Pm} W`),
              datasets: [
                { label: "Efficiency η (%)", data: pts.map(p => p.eff), borderColor: "#16a34a", yAxisID: "y", tension: 0.3 },
                { label: "Torque T (Nm)", data: pts.map(p => p.T), borderColor: "#dc2626", yAxisID: "y1", tension: 0.2 },
                { label: "Speed N (rpm)", data: pts.map(p => p.N), borderColor: "#2563eb", yAxisID: "y2", tension: 0.2 }
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { title: { display: true, text: "Output Power Pm (Watts)" } },
                y: { type: "linear", position: "left", title: { display: true, text: "η (%)" }, min: 0, max: 100 },
                y1: { type: "linear", position: "right", title: { display: true, text: "T (Nm)" }, grid: { drawOnChartArea: false } },
                y2: { type: "linear", position: "right", display: false, min: 1000, max: 1800 }
              }
            }
          };
        }
      },
      {
        id: "dc_mech",
        label: "Mechanical Characteristics (Torque vs Speed)",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.T - b.T);
          return {
            type: "line",
            data: {
              labels: pts.map(p => `${p.T} Nm`),
              datasets: [{ label: "Speed N (rpm)", data: pts.map(p => p.N), borderColor: "#1d4ed8", tension: 0.25 }]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Torque T (N-m)" } }, y: { title: { display: true, text: "Speed N (rpm)" }, min: 1200, max: 1700 } } }
          };
        }
      }
    ]
  },

  {
    id: 'transformer',
    number: 3,
    shortTitle: "1-φ Transformer",
    title: "LOAD TEST ON A SINGLE PHASE TRANSFORMER",
    aim: "To determine the % efficiency and % regulation of the given single phase transformer by conducting load test on it.",
    apparatus: [
      { sno: 1, name: "Ammeter", range: "(0-10)A", type: "MI", qty: "2" },
      { sno: 2, name: "Voltmeter", range: "(0-300)V", type: "MI", qty: "2" },
      { sno: 3, name: "Wattmeter", range: "300V, 10A", type: "LPF/UPF", qty: "1" },
      { sno: 4, name: "Testing Transformer", range: "1 kVA, 230/115V", type: "1-φ Core", qty: "1" },
      { sno: 5, name: "Auto Transformer", range: "0-270V, 10A", type: "1-φ Variac", qty: "1" },
      { sno: 6, name: "Resistive Load", range: "230V, 10A", type: "Lamp/Heater", qty: "1" },
      { sno: 7, name: "Connecting Wires", range: "1.5 sq.mm", type: "Copper", qty: "As required" }
    ],
    precautions: [
      "Auto Transformer should be in minimum position while starting and stopping.",
      "The Resistive Load should be kept OFF at the time of starting and stopping."
    ],
    procedure: [
      "Connections are made as per the circuit diagram.",
      "Supply is given by closing the 230V AC ICDP Switch.",
      "Rated voltage (230 V) is applied to the primary side by adjusting the single phase variac.",
      "At no load conditions, all meter readings (V1, I1, V2, I2, W) are noted.",
      "The resistive load is increased in steps till the rated current of secondary side is reached.",
      "For each load, maintain primary voltage V1 constant at 230 V and note all meter readings.",
      "Gradually reduce load to zero, bring auto transformer to minimum, and switch OFF supply."
    ],
    wiring: [
      { from: "ac_p", to: "icdp_p", label: "230V AC Phase → ICDP Switch (P)", color: "#dc2626" },
      { from: "icdp_p", to: "variac_in", label: "ICDP → Auto Transformer Input", color: "#dc2626" },
      { from: "variac_out", to: "v1_pos", label: "Variac Output → Primary Voltmeter V1 (+)", color: "#dc2626" },
      { from: "v1_neg", to: "tx_p2", label: "Primary Voltmeter V1 (−) → Primary (P2)", color: "#1e293b" },
      { from: "variac_out", to: "amm1_in", label: "Variac Output → Primary Ammeter (A1)", color: "#ea580c" },
      { from: "amm1_out", to: "watt_m", label: "Ammeter A1 → Wattmeter (M) [M-C shorted]", color: "#ca8a04" },
      { from: "watt_l", to: "tx_p1", label: "Wattmeter (L) → Transformer Primary (P1)", color: "#ca8a04" },
      { from: "watt_v", to: "tx_p2", label: "Wattmeter (V) → Transformer Primary (P2)", color: "#1e293b" },
      { from: "tx_s1", to: "v2_pos", label: "Transformer Secondary (S1) → Voltmeter V2 (+)", color: "#2563eb" },
      { from: "v2_neg", to: "tx_s2", label: "Voltmeter V2 (−) → Secondary (S2)", color: "#1e293b" },
      { from: "tx_s1", to: "amm2_in", label: "Transformer Secondary (S1) → Secondary Ammeter (A2)", color: "#2563eb" },
      { from: "amm2_out", to: "load_in", label: "Ammeter A2 → Resistive Load", color: "#2563eb" },
      { from: "load_out", to: "tx_s2", label: "Resistive Load Return → Secondary (S2)", color: "#1e293b" }
    ],
    controls: [
      { id: "power", type: "switch", label: "230V AC ICDP Switch", default: false },
      { id: "variac", type: "range", label: "Auto Transformer (Variac) Voltage", min: 0, max: 230, step: 10, default: 230, unit: "V" },
      { id: "loadSteps", type: "range", label: "Resistive Load Steps", min: 0, max: 8, step: 1, default: 0, unit: "steps" }
    ],
    tableColumns: [
      "S.No", "I1 (A)", "V1 (V)", "I2 (A)", "V2 (V)", "W (W)", "Pi (W)", "Po (W)", "η%", "% Reg"
    ],
    formulasHtml: `
      <p class="record-p">Output Power <i>P</i><sub>o</sub> = <i>V</i><sub>2</sub> &times; <i>I</i><sub>2</sub> (W); Input Power <i>P</i><sub>i</sub> = Wattmeter reading (W)</p>
      <p class="record-p">Efficiency &eta;% = (<i>P</i><sub>o</sub> / <i>P</i><sub>i</sub>) &times; 100%; Regulation <i>R</i>% = ((<i>V</i><sub>NL</sub> &minus; <i>V</i><sub>2</sub>) / <i>V</i><sub>NL</sub>) &times; 100%</p>
    `,
    viva: [
      { q: "What is the principle of transformer?", a: "Mutual induction between two inductively coupled windings." },
      { q: "When does maximum efficiency occur in a single phase transformer?", a: "When core (iron) losses equal copper (variable) losses." },
      { q: "What is the significance of voltage regulation?", a: "It measures the ability of a transformer to maintain constant secondary terminal voltage from no-load to full-load." },
      { q: "Why is transformer rated in kVA instead of kW?", a: "Core loss depends on voltage and copper loss depends on current, independent of load power factor." }
    ],
    result: "Thus load test on single phase Transformer is conducted and its performance characteristics was drawn.",
    simulate(state) {
      if (!state.wired || !state.power) {
        return {
          meters: [
            { label: "Primary V1", value: "0.0 V" },
            { label: "Primary I1", value: "0.00 A" },
            { label: "Secondary V2", value: "0.0 V" },
            { label: "Secondary I2", value: "0.00 A" },
            { label: "Wattmeter Pi", value: "0.0 W" }
          ],
          raw: { Po: 0, eff: 0, reg: 0 }
        };
      }
      const V1 = Number(state.variac);
      const Vnl = +(V1 * 0.5).toFixed(1);
      const steps = Number(state.loadSteps);
      const I2 = +(steps * 1.05 * (V1 / 230)).toFixed(2);
      const V2 = +(Math.max(0, Vnl - I2 * 0.68)).toFixed(1);
      const Po = +(V2 * I2).toFixed(1);
      const coreLoss = +(32 * Math.pow(V1 / 230, 2)).toFixed(1);
      const cuLoss = +(I2 * I2 * 1.45).toFixed(1);
      const Pi = +(Po + coreLoss + cuLoss).toFixed(1);
      const I1 = V1 > 0 ? +(0.28 * (V1 / 230) + I2 * 0.51).toFixed(2) : 0;
      const eff = Pi > 0 ? +((Po / Pi) * 100).toFixed(2) : 0;
      const reg = Vnl > 0 ? +(((Vnl - V2) / Vnl) * 100).toFixed(2) : 0;
      return {
        meters: [
          { label: "Primary V1", value: `${V1} V` },
          { label: "Primary I1", value: `${I1} A` },
          { label: "Secondary V2", value: `${V2} V` },
          { label: "Secondary I2", value: `${I2} A` },
          { label: "Wattmeter Pi", value: `${Pi} W` }
        ],
        raw: { I1, V1, I2, V2, Pi, Po, eff, reg },
        row: [null, I1, V1, I2, V2, Pi, Pi, Po, `${eff}%`, `${reg}%`]
      };
    },
    graphs: [
      {
        id: "tx_eff",
        label: "% Efficiency vs Output Power",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.Po - b.Po);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.Po} W`), datasets: [{ label: "Efficiency η (%)", data: pts.map(p => p.eff), borderColor: "#16a34a", tension: 0.35 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Output Power Po (Watts)" } }, y: { title: { display: true, text: "Efficiency η (%)" }, min: 0, max: 100 } } }
          };
        }
      },
      {
        id: "tx_reg",
        label: "% Regulation vs Output Power",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.Po - b.Po);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.Po} W`), datasets: [{ label: "% Regulation", data: pts.map(p => p.reg), borderColor: "#dc2626", tension: 0.2 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Output Power Po (Watts)" } }, y: { title: { display: true, text: "Regulation (%)" }, min: 0 } } }
          };
        }
      }
    ]
  },

  {
    id: 'induction_motor',
    number: 4,
    shortTitle: "1-φ Induction Motor",
    title: "LOAD TEST ON SINGLE PHASE SQUIRREL CAGE INDUCTION MOTOR",
    aim: "To determine the performance characteristics of the given 1φ squirrel cage induction motor by conducting load test.",
    apparatus: [
      { sno: 1, name: "Voltmeter", range: "(0-300)V", type: "MI", qty: "1" },
      { sno: 2, name: "Ammeter", range: "(0-10)A", type: "MI", qty: "1" },
      { sno: 3, name: "Wattmeter", range: "300V, 10A", type: "UPF", qty: "1" },
      { sno: 4, name: "Auto Transformer", range: "0-270V, 10A", type: "1-φ Variac", qty: "1" },
      { sno: 5, name: "Tachometer", range: "(0-3000) rpm", type: "Digital", qty: "1" },
      { sno: 6, name: "Connecting wires", range: "1.5 sq.mm", type: "Copper", qty: "As required" }
    ],
    precautions: [
      "Motor should be at no load condition while starting.",
      "Auto transformer should be at minimum position while starting and stopping.",
      "Before applying load, pour water in brake drum for cooling purpose."
    ],
    procedure: [
      "Connections are given as per circuit diagram.",
      "Supply is given by closing ICDP switch.",
      "The induction motor is started with the help of autotransformer.",
      "By varying auto transformer, bring the motor to its rated speed by applying rated voltage (230 V).",
      "Under the no load condition, note down all meter readings.",
      "The motor is loaded gradually and all meter readings are noted till rated current is reached.",
      "Load is gradually reduced to zero and supply is switched OFF."
    ],
    wiring: [
      { from: "ac_p", to: "icdp_p", label: "230V 1φ AC (P) → ICDP Switch", color: "#dc2626" },
      { from: "icdp_p", to: "variac_in", label: "ICDP → Auto Transformer", color: "#dc2626" },
      { from: "variac_out", to: "volt_pos", label: "Variac Output → Voltmeter (0-300V) +", color: "#dc2626" },
      { from: "volt_neg", to: "icdp_n", label: "Voltmeter (0-300V) − → Neutral (N)", color: "#1e293b" },
      { from: "variac_out", to: "amm_in", label: "Variac → Ammeter (A)", color: "#ea580c" },
      { from: "amm_out", to: "watt_m", label: "Ammeter → Wattmeter (M) [M-C shorted]", color: "#ca8a04" },
      { from: "watt_l", to: "motor_a1", label: "Wattmeter (L) → Motor Main/Aux (A1)", color: "#2563eb" },
      { from: "watt_v", to: "motor_a2", label: "Wattmeter (V) → Motor Return (A2)", color: "#1e293b" },
      { from: "motor_a2", to: "icdp_n", label: "Motor (A2) → Neutral (N)", color: "#1e293b" }
    ],
    controls: [
      { id: "power", type: "switch", label: "230V AC ICDP Switch", default: false },
      { id: "variac", type: "range", label: "Auto Transformer Voltage", min: 0, max: 230, step: 10, default: 230, unit: "V" },
      { id: "load", type: "range", label: "Brake Drum Load (S1 ~ S2)", min: 0, max: 14, step: 2, default: 0, unit: "kg" }
    ],
    tableColumns: [
      "S.No", "V (V)", "I (A)", "S1", "S2", "S1~S2", "N (rpm)", "Pi (W)", "T (Nm)", "% Slip", "Po (W)", "η%"
    ],
    formulasHtml: `
      <p class="record-p">Torque <i>T</i> = (<i>S</i><sub>1</sub> ~ <i>S</i><sub>2</sub>) &times; 9.81 &times; <i>R</i> (N-m), where <i>R</i> = 0.095 m</p>
      <p class="record-p">Output Power <i>P</i><sub>o</sub> = (2&pi;<i>NT</i>) / 60 W; Efficiency &eta;% = (<i>P</i><sub>o</sub> / <i>P</i><sub>i</sub>) &times; 100%; % Slip = ((<i>N</i><sub>s</sub> &minus; <i>N</i>) / <i>N</i><sub>s</sub>) &times; 100% (<i>N</i><sub>s</sub> = 1500 rpm)</p>
    `,
    viva: [
      { q: "Why is single phase induction motor not self starting?", a: "A single-phase winding produces a pulsating magnetic field (two equal opposite rotating fields), so net starting torque at standstill is zero." },
      { q: "List the types of starting methods of single phase induction motor.", a: "Split-phase, capacitor-start, capacitor-start capacitor-run, permanent-split capacitor, and shaded-pole." },
      { q: "What type of motor is used in ceiling fan?", a: "Permanent-split capacitor single-phase induction motor." },
      { q: "What is the use of capacitor in single phase induction motor?", a: "To create a phase difference (~90°) between main and auxiliary winding currents to produce a rotating magnetic field." }
    ],
    result: "Thus the performance characteristics of single phase induction motor squirrel cage by conducting load test are determined and graph is plotted.",
    simulate(state) {
      if (!state.wired || !state.power || Number(state.variac) < 80) {
        return {
          meters: [
            { label: "Voltage V", value: state.wired && state.power ? `${state.variac} V` : "0.0 V" },
            { label: "Current I", value: "0.00 A" },
            { label: "Wattmeter Pi", value: "0.0 W" },
            { label: "Speed N", value: "0 rpm" }
          ],
          raw: { Po: 0, T: 0, N: 0, eff: 0, slip: 0 }
        };
      }
      const V = Number(state.variac);
      const diff = Number(state.load);
      const S2 = +(1.0 + diff * 0.14).toFixed(2);
      const S1 = +(S2 + diff).toFixed(2);
      const R = 0.095;
      const T = +(diff * 9.81 * R).toFixed(2);
      const Ns = 1500;
      const N = Math.round(1475 - diff * 7.2);
      const slip = +(((Ns - N) / Ns) * 100).toFixed(2);
      const Po = +((2 * Math.PI * N * T) / 60).toFixed(1);
      const Pi = +(240 + Po * 1.24 + Math.pow(diff, 1.25) * 9).toFixed(1);
      const I = +(Pi / (V * 0.78)).toFixed(2);
      const eff = Pi > 0 ? +((Po / Pi) * 100).toFixed(2) : 0;
      return {
        meters: [
          { label: "Voltage V", value: `${V} V` },
          { label: "Current I", value: `${I} A` },
          { label: "Wattmeter Pi", value: `${Pi} W` },
          { label: "Speed N", value: `${N} rpm` }
        ],
        raw: { V, I, S1, S2, diff, N, Pi, T, slip, Po, eff },
        row: [null, V, I, S1, S2, diff, N, Pi, T, `${slip}%`, Po, `${eff}%`]
      };
    },
    graphs: [
      {
        id: "im_perf",
        label: "Performance Characteristics (Po vs N, T, η%)",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.Po - b.Po);
          return {
            type: "line",
            data: {
              labels: pts.map(p => `${p.Po} W`),
              datasets: [
                { label: "Efficiency η (%)", data: pts.map(p => p.eff), borderColor: "#16a34a", yAxisID: "y", tension: 0.35 },
                { label: "Torque T (Nm)", data: pts.map(p => p.T), borderColor: "#dc2626", yAxisID: "y1", tension: 0.2 },
                { label: "Speed N (rpm)", data: pts.map(p => p.N), borderColor: "#2563eb", yAxisID: "y2", tension: 0.2 }
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { title: { display: true, text: "Output Power Po (Watts)" } },
                y: { type: "linear", position: "left", title: { display: true, text: "η (%)" }, min: 0, max: 100 },
                y1: { type: "linear", position: "right", title: { display: true, text: "T (Nm)" }, grid: { drawOnChartArea: false } },
                y2: { type: "linear", position: "right", display: false, min: 1100, max: 1600 }
              }
            }
          };
        }
      }
    ]
  },

  {
    id: 'pn_diode',
    number: 5,
    shortTitle: "PN Junction Diode",
    title: "CHARACTERISTICS OF PN JUNCTION DIODE",
    aim: "To study the forward and reverse bias V-I characteristics of a PN junction diode and determine its static and dynamic resistance.",
    apparatus: [
      { sno: 1, name: "PN Junction Diode (1N4007)", range: "1A, 1000V", type: "Silicon", qty: "1" },
      { sno: 2, name: "Resistor", range: "1 kΩ", type: "Carbon", qty: "1" },
      { sno: 3, name: "Regulated Power Supply", range: "(0-30)V", type: "DC", qty: "1" },
      { sno: 4, name: "Voltmeter", range: "(0-1)V / (0-30)V", type: "MC", qty: "1" },
      { sno: 5, name: "Ammeter", range: "(0-100)mA / (0-500)µA", type: "MC", qty: "1" },
      { sno: 6, name: "Bread Board & Wires", range: "840 Tie Points", type: "Solderless", qty: "1" }
    ],
    precautions: [
      "Identify the anode (+) and cathode (−, silver band) terminals of the PN junction diode.",
      "Do not exceed the maximum forward current rating of the diode.",
      "Keep RPS voltage at 0 V before switching ON."
    ],
    procedure: [
      "Connect the circuit for Forward Bias on the breadboard (RPS + → 1 kΩ → Diode Anode; Cathode → mA Ammeter → RPS −; Voltmeter across diode).",
      "Switch ON RPS and increase voltage gradually in small steps (0.1 V across diode up to ~0.8 V).",
      "Note down forward voltage Vf (V) and forward current If (mA).",
      "Switch to Reverse Bias (reverse diode polarity and use µA ammeter) and vary supply from 0 to 30 V.",
      "Note down reverse voltage Vr (V) and reverse leakage current Ir (µA).",
      "Plot the V-I characteristics graph and calculate static & dynamic resistance."
    ],
    wiring: [
      { from: "rps_pos", to: "r1k_in", label: "RPS (+) → 1 kΩ Resistor", color: "#dc2626" },
      { from: "r1k_out", to: "diode_a", label: "1 kΩ → Diode Anode (+)", color: "#ea580c" },
      { from: "diode_k", to: "amm_pos", label: "Diode Cathode (−) → Ammeter (+)", color: "#2563eb" },
      { from: "amm_neg", to: "rps_neg", label: "Ammeter (−) → RPS (−)", color: "#1e293b" },
      { from: "diode_a", to: "volt_pos", label: "Diode Anode → Voltmeter (+)", color: "#16a34a" },
      { from: "diode_k", to: "volt_neg", label: "Diode Cathode → Voltmeter (−)", color: "#1e293b" }
    ],
    controls: [
      { id: "power", type: "switch", label: "DC Regulated Power Supply", default: false },
      { id: "bias", type: "select", label: "Biasing Mode", options: ["Forward Bias", "Reverse Bias"], default: "Forward Bias" },
      { id: "voltage", type: "range", label: "RPS Supply Voltage", min: 0, max: 30, step: 0.2, default: 0, unit: "V" }
    ],
    tableColumns: [
      "S.No", "Bias Mode", "Supply (V)", "Diode V (V)", "Current (mA / µA)", "Static R (Ω)"
    ],
    formulasHtml: `
      <p class="record-p">Static Resistance <i>R</i><sub>dc</sub> = <i>V</i><sub>f</sub> / <i>I</i><sub>f</sub> (&Omega;); Dynamic Resistance <i>r</i><sub>ac</sub> = &Delta;<i>V</i><sub>f</sub> / &Delta;<i>I</i><sub>f</sub> (&Omega;)</p>
      <p class="record-p">Cut-in (Knee) Voltage for Silicon PN Diode &approx; 0.65 V &ndash; 0.70 V.</p>
    `,
    viva: [
      { q: "What is the cut-in / knee voltage of a Silicon PN junction diode?", a: "Approximately 0.7 V (0.3 V for Germanium)." },
      { q: "What is meant by depletion region?", a: "A region near the p-n junction depleted of mobile charge carriers, containing only immobile ions." },
      { q: "What happens to the depletion width in forward and reverse bias?", a: "It decreases in forward bias and increases in reverse bias." },
      { q: "Why is a 1 kΩ resistor connected in series with the diode?", a: "To limit the forward current and protect the diode from thermal damage." }
    ],
    result: "Thus the forward and reverse bias V-I characteristics of the PN junction diode are studied and plotted.",
    simulate(state) {
      if (!state.wired || !state.power) {
        return {
          meters: [
            { label: "Supply V", value: "0.0 V" },
            { label: "Diode Voltage", value: "0.00 V" },
            { label: "Diode Current", value: "0.00 mA" }
          ],
          raw: { bias: "Forward Bias", Vd: 0, Id: 0 }
        };
      }
      const Vs = Number(state.voltage);
      const isFwd = state.bias === "Forward Bias";
      if (isFwd) {
        // Solve Vs = Vd + I*1000 approximately for Si diode
        let Vd = 0;
        let Id_mA = 0;
        if (Vs > 0) {
          Vd = Vs < 0.65 ? Vs * 0.96 : +(0.65 + (Vs - 0.65) * 0.012).toFixed(3);
          Vd = Math.min(0.86, +Vd.toFixed(3));
          Id_mA = +Math.max(0, (Vs - Vd)).toFixed(2);
        }
        const Rdc = Id_mA > 0.01 ? ((Vd / (Id_mA / 1000))).toFixed(1) : "∞";
        return {
          meters: [
            { label: "Supply V", value: `${Vs.toFixed(1)} V` },
            { label: "Diode Vf", value: `${Vd.toFixed(2)} V` },
            { label: "Forward If", value: `${Id_mA.toFixed(2)} mA` }
          ],
          raw: { bias: "Forward", Vs, Vd, Id: Id_mA, unit: "mA" },
          row: [null, "Forward", Vs.toFixed(1), Vd.toFixed(2), `${Id_mA.toFixed(2)} mA`, Rdc]
        };
      } else {
        const Vr = Vs;
        const Ir_uA = +(Vr * 0.45 + (Vr > 25 ? (Vr - 25) * 1.8 : 0)).toFixed(2);
        const Rdc = Ir_uA > 0 ? ((Vr / (Ir_uA * 1e-6)) / 1e6).toFixed(2) + " MΩ" : "∞";
        return {
          meters: [
            { label: "Supply V", value: `${Vs.toFixed(1)} V` },
            { label: "Reverse Vr", value: `${Vr.toFixed(1)} V` },
            { label: "Reverse Ir", value: `${Ir_uA.toFixed(2)} µA` }
          ],
          raw: { bias: "Reverse", Vs, Vd: -Vr, Id: -(Ir_uA / 100), unit: "µA" },
          row: [null, "Reverse", Vs.toFixed(1), `-${Vr.toFixed(1)}`, `${Ir_uA.toFixed(2)} µA`, Rdc]
        };
      }
    },
    graphs: [
      {
        id: "diode_vi",
        label: "Combined V-I Characteristics (Model + Observed)",
        buildChart(rows) {
          const modelPts = [
            { x: -30, y: -15 }, { x: -20, y: -9 }, { x: -10, y: -4.5 }, { x: 0, y: 0 },
            { x: 0.4, y: 0.1 }, { x: 0.6, y: 0.5 }, { x: 0.7, y: 4.5 }, { x: 0.78, y: 15 }, { x: 0.85, y: 28 }
          ];
          const obsPts = rows.map(r => ({ x: r.raw.Vd, y: r.raw.Id })).sort((a, b) => a.x - b.x);
          return {
            type: "scatter",
            data: {
              datasets: [
                { label: "Model V-I Curve", data: modelPts, showLine: true, borderColor: "#94a3b8", borderDash: [5, 4], pointRadius: 2, tension: 0.3 },
                { label: "Observed V-I (If mA / -Ir)", data: obsPts, showLine: true, borderColor: "#dc2626", backgroundColor: "#dc2626", pointRadius: 4, tension: 0.25 }
              ]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { type: "linear", title: { display: true, text: "Diode Voltage V (V)  [Reverse −  |  + Forward]" } },
                y: { title: { display: true, text: "Current  [−Ir (µA/100)  |  +If (mA)]" } }
              }
            }
          };
        }
      },
      {
        id: "diode_fwd",
        label: "Forward Bias (Vf vs If)",
        buildChart(rows) {
          const pts = rows.filter(r => r.raw.bias === "Forward").map(r => r.raw).sort((a, b) => a.Vd - b.Vd);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.Vd} V`), datasets: [{ label: "Forward Current If (mA)", data: pts.map(p => p.Id), borderColor: "#16a34a", tension: 0.3 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Forward Voltage Vf (V)" } }, y: { title: { display: true, text: "Forward Current If (mA)" }, min: 0 } } }
          };
        }
      },
      {
        id: "diode_rev",
        label: "Reverse Bias (Vr vs Ir)",
        buildChart(rows) {
          const pts = rows.filter(r => r.raw.bias === "Reverse").map(r => ({ vr: Math.abs(r.raw.Vd), ir: Math.abs(r.raw.Id * 100) })).sort((a, b) => a.vr - b.vr);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.vr} V`), datasets: [{ label: "Reverse Current Ir (µA)", data: pts.map(p => p.ir), borderColor: "#2563eb", tension: 0.3 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Reverse Voltage Vr (V)" } }, y: { title: { display: true, text: "Reverse Current Ir (µA)" }, min: 0 } } }
          };
        }
      }
    ]
  },

  {
    id: 'lvdt',
    number: 6,
    shortTitle: "LVDT",
    title: "CHARACTERISTICS OF LVDT",
    aim: "To study the displacement vs output voltage characteristics of a Linear Variable Differential Transformer (LVDT) trainer.",
    apparatus: [
      { sno: 1, name: "ET-LVDT Trainer Kit", range: "0-199.9 mV", type: "Digital LED", qty: "1" },
      { sno: 2, name: "LVDT Sensor with Micrometer", range: "±10 mm", type: "Inductive", qty: "1" },
      { sno: 3, name: "Patch Cords", range: "4mm Banana", type: "Flexible", qty: "As required" }
    ],
    precautions: [
      "Set the micrometer at the null (0.0 mm) center position before recording.",
      "Do not force the micrometer thimble beyond ±10 mm.",
      "Allow 1 minute warm-up of the oscillator and amplifier circuit."
    ],
    procedure: [
      "Connect the LVDT primary/secondary terminals and output to the digital display on the ET-LVDT trainer.",
      "Switch ON the trainer kit power supply.",
      "Adjust the micrometer screw gauge to the center null position where display shows 00.0 mV.",
      "Move the core to the right (+1 mm to +10 mm in 2 mm steps) and note the output voltage (mV).",
      "Move the core to the left (-1 mm to -10 mm in 2 mm steps) and note the output voltage (mV).",
      "Plot Core Displacement (mm) vs Output Voltage (mV) to verify linearity."
    ],
    wiring: [
      { from: "osc_out", to: "lvdt_pri", label: "Oscillator Output → LVDT Primary Coil", color: "#ca8a04" },
      { from: "lvdt_sec", to: "amp_in", label: "LVDT Secondary Differential → Amplifier Input", color: "#dc2626" },
      { from: "amp_gnd", to: "rect_gnd", label: "Amplifier GND → Rectifier GND", color: "#1e293b" },
      { from: "rect_out", to: "disp_in", label: "Rectifier Output → Digital Display (+)", color: "#2563eb" }
    ],
    controls: [
      { id: "power", type: "switch", label: "ET-LVDT Trainer Power", default: false },
      { id: "displacement", type: "range", label: "Micrometer Core Displacement (mm)", min: -10, max: 10, step: 1, default: 0, unit: "mm" }
    ],
    tableColumns: [
      "S.No", "Core Displacement (mm)", "Output Voltage (mV)", "Sensitivity (mV/mm)"
    ],
    formulasHtml: `
      <p class="record-p">Sensitivity <i>S</i> = &Delta;<i>V</i><sub>out</sub> / &Delta;<i>x</i> (mV/mm); Null Voltage &approx; 0 mV at <i>x</i> = 0 mm.</p>
    `,
    viva: [
      { q: "What does LVDT stand for?", a: "Linear Variable Differential Transformer." },
      { q: "Why is LVDT called a passive transducer?", a: "It requires an external AC excitation voltage on the primary winding to produce an output." },
      { q: "Why are the two secondary windings connected in series opposition?", a: "So that at the central null position the induced voltages cancel out (Vout = S1 - S2 = 0)." },
      { q: "What is the typical linear operating range?", a: "±5 mm to ±10 mm depending on core length." }
    ],
    result: "Thus the displacement versus output voltage characteristics of the LVDT are studied and plotted.",
    simulate(state) {
      if (!state.wired || !state.power) {
        return {
          meters: [
            { label: "Displacement", value: "0.0 mm" },
            { label: "Output Voltage", value: "0.0 mV" }
          ],
          raw: { x: 0, vout: 0 }
        };
      }
      const x = Number(state.displacement);
      // Realistic linear curve with slight saturation near ±10mm
      const vout = +(x * 12.4 - Math.sign(x) * Math.max(0, Math.abs(x) - 8) * 1.4).toFixed(1);
      const sens = x !== 0 ? (Math.abs(vout / x)).toFixed(2) : "12.40";
      return {
        meters: [
          { label: "Displacement", value: `${x > 0 ? "+" : ""}${x.toFixed(1)} mm` },
          { label: "Output Voltage", value: `${vout > 0 ? "+" : ""}${vout.toFixed(1)} mV` }
        ],
        raw: { x, vout, sens },
        row: [null, `${x > 0 ? "+" : ""}${x}`, `${vout}`, sens]
      };
    },
    graphs: [
      {
        id: "lvdt_char",
        label: "Displacement (mm) vs Output Voltage (mV)",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.x - b.x);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.x} mm`), datasets: [{ label: "Output Voltage (mV)", data: pts.map(p => p.vout), borderColor: "#2563eb", tension: 0.15 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Displacement (mm)" } }, y: { title: { display: true, text: "Output Voltage (mV)" } } } }
          };
        }
      }
    ]
  },

  {
    id: 'rtd',
    number: 7,
    shortTitle: "RTD (PT-100)",
    title: "CHARACTERISTICS OF RTD (PT-100)",
    aim: "To study the temperature versus resistance / output voltage characteristics of a Resistance Temperature Detector (PT-100).",
    apparatus: [
      { sno: 1, name: "RTD PT-100 Transducer Module", range: "0-200 °C", type: "Bridge + Amp", qty: "1" },
      { sno: 2, name: "PT-100 Sensor Probe", range: "100 Ω at 0 °C", type: "Platinum", qty: "1" },
      { sno: 3, name: "Water Bath with Heater", range: "30-100 °C", type: "Electric", qty: "1" },
      { sno: 4, name: "Thermometer & Patch Cords", range: "0-110 °C", type: "Glass / 4mm", qty: "1 set" }
    ],
    precautions: [
      "Immerse the PT-100 probe properly in the water bath without touching the heater coil.",
      "Allow temperature to stabilize before recording readings.",
      "Switch OFF the heater after completing the readings."
    ],
    procedure: [
      "Connect the PT-100 sensor probe to the transducer module bridge input and bridge output to the digital display.",
      "Switch ON the RTD trainer module and water bath heater.",
      "Note the room temperature reading (approx. 30 °C) and corresponding resistance R (Ω) and voltage (mV).",
      "Increase the water bath temperature in steps of 10 °C up to 90 °C.",
      "At each temperature, record Temperature (°C), Resistance R_T (Ω), and Output Voltage (mV).",
      "Plot Temperature (°C) vs Resistance (Ω) to verify the positive temperature coefficient."
    ],
    wiring: [
      { from: "rtd_probe_1", to: "mod_in1", label: "PT-100 Probe (White) → Bridge Input 1", color: "#e2e8f0" },
      { from: "rtd_probe_2", to: "mod_in2", label: "PT-100 Probe (Red) → Bridge Input 2", color: "#dc2626" },
      { from: "mod_out_pos", to: "disp_pos", label: "Signal Conditioning (+) → Display (+)", color: "#ca8a04" },
      { from: "mod_out_neg", to: "disp_neg", label: "Signal Conditioning (−) → Display (−)", color: "#1e293b" }
    ],
    controls: [
      { id: "power", type: "switch", label: "RTD Module & Heater Power", default: false },
      { id: "temp", type: "range", label: "Water Bath Temperature (°C)", min: 30, max: 100, step: 5, default: 30, unit: "°C" }
    ],
    tableColumns: [
      "S.No", "Temperature T (°C)", "Resistance Rt (Ω)", "Display Output (mV)"
    ],
    formulasHtml: `
      <p class="record-p"><i>R</i><sub>T</sub> = <i>R</i><sub>0</sub> (1 + &alpha;<i>T</i>), where <i>R</i><sub>0</sub> = 100 &Omega; at 0 &deg;C and &alpha; = 0.00385 &Omega;/&Omega;/&deg;C.</p>
    `,
    viva: [
      { q: "What does PT-100 mean?", a: "Platinum RTD having a resistance of 100 Ω at 0 °C." },
      { q: "Does RTD have a positive or negative temperature coefficient?", a: "Positive Temperature Coefficient (PTC) — resistance increases linearly with temperature." },
      { q: "Why is Platinum preferred for RTDs?", a: "High linearity, wide temperature range, chemical stability, and repeatability." }
    ],
    result: "Thus the temperature versus resistance characteristics of the PT-100 RTD are studied and plotted.",
    simulate(state) {
      if (!state.wired || !state.power) {
        return {
          meters: [
            { label: "Temperature", value: "30.0 °C" },
            { label: "RTD Resistance", value: "--- Ω" },
            { label: "Output", value: "0.0 mV" }
          ],
          raw: { T: 30, R: 111.55, V: 0 }
        };
      }
      const T = Number(state.temp);
      const R = +(100 * (1 + 0.00385 * T)).toFixed(2);
      const V = +((T - 25) * 10.0).toFixed(1);
      return {
        meters: [
          { label: "Temperature", value: `${T.toFixed(1)} °C` },
          { label: "RTD Resistance", value: `${R.toFixed(2)} Ω` },
          { label: "Bridge Output", value: `${V.toFixed(1)} mV` }
        ],
        raw: { T, R, V },
        row: [null, T.toFixed(1), R.toFixed(2), V.toFixed(1)]
      };
    },
    graphs: [
      {
        id: "rtd_char",
        label: "Temperature (°C) vs RTD Resistance (Ω)",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.T - b.T);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.T} °C`), datasets: [{ label: "Resistance Rt (Ω)", data: pts.map(p => p.R), borderColor: "#0284c7", tension: 0.15 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Temperature (°C)" } }, y: { title: { display: true, text: "Resistance (Ω)" } } } }
          };
        }
      }
    ]
  },

  {
    id: 'thermistor',
    number: 8,
    shortTitle: "Thermistor",
    title: "CHARACTERISTICS OF THERMISTOR",
    aim: "To study the temperature versus resistance characteristics of a Negative Temperature Coefficient (NTC) Thermistor.",
    apparatus: [
      { sno: 1, name: "Thermistor Temperature Trainer", range: "0-120 °C", type: "Abron / Digital", qty: "1" },
      { sno: 2, name: "NTC Thermistor Probe", range: "10 kΩ at 25 °C", type: "Semiconductor", qty: "1" },
      { sno: 3, name: "Water Bath / Oven Heater", range: "30-100 °C", type: "Electric", qty: "1" },
      { sno: 4, name: "Glass Thermometer & Wires", range: "0-110 °C", type: "Mercury/Alcohol", qty: "1 set" }
    ],
    precautions: [
      "Adjust Zero and Gain knobs at room temperature before heating.",
      "Do not overheat the thermistor beyond its rated limit (100 °C).",
      "Switch OFF heater after taking readings."
    ],
    procedure: [
      "Connect the NTC Thermistor probe to the measurement bridge terminals (A, C) and amplifier output to the display.",
      "Switch ON POWER ON and HEATER ON switches on the Abron Thermistor unit.",
      "Note initial temperature on the glass thermometer and digital readout.",
      "Heat the water bath / oven in steps of 10 °C from 30 °C to 90 °C.",
      "Record Temperature (°C), Thermistor Resistance R_T (kΩ), and Analog Output (V).",
      "Plot Temperature (°C) vs Resistance (kΩ) to observe the exponential NTC curve."
    ],
    wiring: [
      { from: "th_probe_1", to: "br_a", label: "Thermistor Lead 1 → Bridge Terminal (A)", color: "#dc2626" },
      { from: "th_probe_2", to: "br_c", label: "Thermistor Lead 2 → Bridge Terminal (C)", color: "#1e293b" },
      { from: "br_b", to: "diff_in", label: "Bridge Midpoint (B) → Differential Amp", color: "#ca8a04" },
      { from: "amp_out", to: "disp_in", label: "Analog Output → 7-Segment Display", color: "#2563eb" }
    ],
    controls: [
      { id: "power", type: "switch", label: "POWER ON & HEATER ON", default: false },
      { id: "temp", type: "range", label: "Heater / Bath Temperature (°C)", min: 30, max: 100, step: 5, default: 30, unit: "°C" }
    ],
    tableColumns: [
      "S.No", "Temperature T (°C)", "Resistance Rt (kΩ)", "Analog Output (V)"
    ],
    formulasHtml: `
      <p class="record-p"><i>R</i><sub>T</sub> = <i>R</i><sub>0</sub> &middot; exp(&beta; (1/<i>T</i> &minus; 1/<i>T</i><sub>0</sub>)), where <i>T</i> is in Kelvin, <i>R</i><sub>0</sub> = 10 k&Omega; at 298.15 K, &beta; = 3450 K.</p>
    `,
    viva: [
      { q: "What is an NTC thermistor?", a: "A thermally sensitive semiconductor resistor whose resistance decreases exponentially as temperature increases." },
      { q: "Compare RTD and Thermistor linearity.", a: "RTD has a nearly linear response over a wide range, whereas a Thermistor is non-linear (exponential) but much more sensitive." },
      { q: "List common applications of thermistors.", a: "Digital thermometers, battery pack temperature monitoring, HVAC sensors, and inrush current limiting." }
    ],
    result: "Thus the temperature versus resistance characteristics of the NTC thermistor are studied and plotted.",
    simulate(state) {
      if (!state.wired || !state.power) {
        return {
          meters: [
            { label: "Temperature", value: "30.0 °C" },
            { label: "Thermistor Rt", value: "--- kΩ" },
            { label: "Analog Output", value: "0.00 V" }
          ],
          raw: { T: 30, Rk: 8.25, V: 0 }
        };
      }
      const T = Number(state.temp);
      const Tk = T + 273.15;
      const T0 = 298.15;
      const Rk = +(10 * Math.exp(3450 * (1 / Tk - 1 / T0))).toFixed(2);
      const V = +((T - 25) * 0.065).toFixed(2);
      return {
        meters: [
          { label: "Temperature", value: `${T.toFixed(1)} °C` },
          { label: "Thermistor Rt", value: `${Rk.toFixed(2)} kΩ` },
          { label: "Analog Output", value: `${V.toFixed(2)} V` }
        ],
        raw: { T, Rk, V },
        row: [null, T.toFixed(1), Rk.toFixed(2), V.toFixed(2)]
      };
    },
    graphs: [
      {
        id: "therm_char",
        label: "Temperature (°C) vs Thermistor Resistance (kΩ)",
        buildChart(rows) {
          const pts = rows.map(r => r.raw).sort((a, b) => a.T - b.T);
          return {
            type: "line",
            data: { labels: pts.map(p => `${p.T} °C`), datasets: [{ label: "Resistance Rt (kΩ)", data: pts.map(p => p.Rk), borderColor: "#dc2626", tension: 0.35 }] },
            options: { responsive: true, maintainAspectRatio: false, scales: { x: { title: { display: true, text: "Temperature (°C)" } }, y: { title: { display: true, text: "Resistance (kΩ)" } } } }
          };
        }
      }
    ]
  }
];
