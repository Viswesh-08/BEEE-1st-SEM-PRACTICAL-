/* Main Application Controller for EE23133 BEEE 3D Virtual Lab */
(function () {
  const EXPS = window.LAB_EXPERIMENTS;
  let activeExpIdx = null;
  let liveChart = null;
  let selectedTerminal = null;
  let autoReadTimer = null;

  // Per-experiment persistent session state
  const sessionState = EXPS.map(exp => {
    const ctrlDefaults = {};
    exp.controls.forEach(c => { ctrlDefaults[c.id] = c.default; });
    return {
      wiredPairs: [],
      controls: ctrlDefaults,
      rows: [],
      graphIdx: 0
    };
  });

  // DOM Elements
  const canvas = document.getElementById('lab-canvas');
  const tooltip = document.getElementById('hover-tooltip');
  const btnRoomView = document.getElementById('btn-room-view');
  const btnToggleSheet = document.getElementById('btn-toggle-sheet');
  const btnResetCam = document.getElementById('btn-reset-cam');
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');
  const classroomBanner = document.getElementById('classroom-banner');
  const deskGrid = document.getElementById('classroom-desk-grid');
  const quickNav = document.getElementById('desk-quick-nav');
  const experimentHud = document.getElementById('experiment-hud');
  const btnMinimizeHud = document.getElementById('btn-minimize-hud');
  const circuitHud = document.getElementById('circuit-hud');
  const btnMinimizeCircuit = document.getElementById('btn-minimize-circuit');
  const cameraPresets = document.getElementById('camera-presets');

  btnMinimizeHud.addEventListener('click', () => {
    const isMin = experimentHud.classList.toggle('minimized');
    btnMinimizeHud.textContent = isMin ? '▢ Maximize' : '— Minimize';
  });

  btnMinimizeCircuit.addEventListener('click', () => {
    const isMin = circuitHud.classList.toggle('minimized');
    btnMinimizeCircuit.textContent = isMin ? '▢ Maximize' : '— Minimize';
  });

  // Initialize Classroom Cards & Top Quick Nav
  EXPS.forEach((exp, idx) => {
    const card = document.createElement('button');
    card.className = 'desk-card-btn';
    card.innerHTML = `<span class="desk-card-num">DESK 0${exp.number}</span><span class="desk-card-name">${exp.shortTitle}</span>`;
    card.addEventListener('click', () => enterDesk(idx));
    deskGrid.appendChild(card);

    const pill = document.createElement('button');
    pill.className = 'desk-pill';
    pill.textContent = `${exp.number}. ${exp.shortTitle}`;
    pill.addEventListener('click', () => enterDesk(idx));
    quickNav.appendChild(pill);
  });

  // Initialize 3D Scene
  window.LabScene.init(canvas, {
    onDeskSelect: (idx) => enterDesk(idx),
    onTerminalClick: (termId, label) => handleTerminalClick(termId, label),
    onApparatusClick: (obj, name, spec) => showApparatusInspector(obj, name, spec),
    onHoverChange: (hit, x, y) => {
      if (!hit || !hit.userData) {
        tooltip.classList.add('hidden');
        return;
      }
      const ud = hit.userData;
      if (activeExpIdx === null && ud.deskIndex !== undefined) {
        const exp = EXPS[ud.deskIndex];
        tooltip.innerHTML = `<strong>Desk 0${exp.number}</strong>${exp.title}<br/><em>Click to enter workbench</em>`;
      } else if (activeExpIdx !== null && ud.deskIndex === activeExpIdx) {
        if (ud.type === 'terminal') {
          tooltip.innerHTML = `<strong>Terminal: ${ud.label}</strong>Click to connect wire`;
        } else if (ud.type === 'apparatus') {
          tooltip.innerHTML = `<strong>${ud.name}</strong>${ud.spec}`;
        } else {
          tooltip.classList.add('hidden');
          return;
        }
      } else {
        tooltip.classList.add('hidden');
        return;
      }
      tooltip.style.left = `${x + 14}px`;
      tooltip.style.top = `${y + 14}px`;
      tooltip.classList.remove('hidden');
    }
  });

  // Navigation Handlers
  btnRoomView.addEventListener('click', exitToClassroom);
  btnResetCam.addEventListener('click', () => {
    if (activeExpIdx === null) window.LabScene.enterClassroomView();
    else window.LabScene.focusDesk(activeExpIdx, 'front');
  });

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (activeExpIdx === null) return;
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.LabScene.focusDesk(activeExpIdx, btn.dataset.cam);
    });
  });

  // HUD Tab Switcher
  document.querySelectorAll('.hud-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.hud-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.hud-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      if (tab.dataset.tab === 'table-graph' && activeExpIdx !== null) {
        renderTableAndGraph();
      }
    });
  });

  function stopAutoReading() {
    if (autoReadTimer) {
      clearInterval(autoReadTimer);
      autoReadTimer = null;
    }
    const autoBtn = document.getElementById('btn-auto-reading');
    if (autoBtn) autoBtn.textContent = '⚡ Auto Reading';
  }

  function exitToClassroom() {
    stopAutoReading();
    activeExpIdx = null;
    selectedTerminal = null;
    window.LabScene.enterClassroomView();
    btnRoomView.classList.add('hidden');
    btnToggleSheet.classList.add('hidden');
    experimentHud.classList.add('hidden');
    circuitHud.classList.add('hidden');
    cameraPresets.classList.add('hidden');
    classroomBanner.classList.remove('hidden');
    headerTitle.textContent = 'BEEE 3D Practical Laboratory';
    headerSubtitle.textContent = 'Click any workbench in the classroom to begin an experiment';
    document.querySelectorAll('.desk-pill').forEach(p => p.classList.remove('active'));
  }

  function enterDesk(idx) {
    stopAutoReading();
    activeExpIdx = idx;
    selectedTerminal = null;
    const exp = EXPS[idx];
    window.LabScene.focusDesk(idx, 'front');

    btnRoomView.classList.remove('hidden');
    btnToggleSheet.classList.remove('hidden');
    classroomBanner.classList.add('hidden');
    experimentHud.classList.remove('hidden');
    circuitHud.classList.remove('hidden');
    cameraPresets.classList.remove('hidden');

    document.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b.dataset.cam === 'front'));
    document.querySelectorAll('.desk-pill').forEach((p, i) => p.classList.toggle('active', i === idx));

    headerTitle.textContent = `Desk 0${exp.number}: ${exp.title}`;
    headerSubtitle.textContent = exp.aim;

    renderWiringPanel();
    renderApparatusChips();
    renderControlsAndProcedure();
    renderTableAndGraph();
    updateSimulation();
  }

  // Wiring Logic
  function getNextUnwiredPair(exp, st) {
    return exp.wiring.find(w => !st.wiredPairs.some(p => (p.from === w.from && p.to === w.to) || (p.from === w.to && p.to === w.from)));
  }

  function handleTerminalClick(termId) {
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    if (!selectedTerminal) {
      selectedTerminal = termId;
    } else if (selectedTerminal === termId) {
      selectedTerminal = null;
    } else {
      // Check if this pair matches any required wiring step (or allow any valid connection)
      const match = exp.wiring.find(w =>
        (w.from === selectedTerminal && w.to === termId) ||
        (w.to === selectedTerminal && w.from === termId)
      );
      if (match && !st.wiredPairs.some(p => (p.from === match.from && p.to === match.to))) {
        st.wiredPairs.push({ ...match });
      } else if (!match) {
        // Still allow user to connect custom wire or warn? Let's add it cleanly with neutral color if not duplicate
        st.wiredPairs.push({ from: selectedTerminal, to: termId, label: `${selectedTerminal} → ${termId}`, color: '#64748b' });
      }
      selectedTerminal = null;
      window.LabScene.renderWires(activeExpIdx, st.wiredPairs);
      renderWiringPanel();
      updateSimulation();
    }
    const nextPair = getNextUnwiredPair(exp, st);
    window.LabScene.highlightRecommendedTerminals(activeExpIdx, nextPair, selectedTerminal);
    renderCircuitDiagram();
  }

  function renderCircuitDiagram() {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const nextPair = getNextUnwiredPair(exp, st);
    const svgWrap = document.getElementById('circuit-diagram-svg');
    svgWrap.innerHTML = window.CircuitDiagram.buildSVG(exp, st, nextPair, selectedTerminal);

    // 2-way terminal clicking directly on the Circuit Diagram
    svgWrap.querySelectorAll('.cd-term-hit').forEach(node => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        handleTerminalClick(node.dataset.term, node.dataset.label);
      });
    });

    // Direct wire-segment click on the Circuit Diagram
    svgWrap.querySelectorAll('.cd-wire-hit').forEach(hit => {
      hit.addEventListener('click', () => {
        const f = hit.dataset.from;
        const t = hit.dataset.to;
        const match = exp.wiring.find(w => w.from === f && w.to === t);
        if (match && !st.wiredPairs.some(p => (p.from === f && p.to === t) || (p.from === t && p.to === f))) {
          selectedTerminal = null;
          st.wiredPairs.push({ ...match });
          window.LabScene.renderWires(activeExpIdx, st.wiredPairs);
          renderWiringPanel();
          updateSimulation();
        }
      });
    });
  }

  function renderWiringPanel() {
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const nextPair = getNextUnwiredPair(exp, st);
    const total = exp.wiring.length;
    const doneCount = exp.wiring.filter(w =>
      st.wiredPairs.some(p => (p.from === w.from && p.to === w.to) || (p.from === w.to && p.to === w.from))
    ).length;

    const badge = document.getElementById('wiring-badge');
    badge.textContent = `${doneCount} / ${total} Connected`;
    badge.className = `badge ${doneCount === total ? 'badge-ok' : 'badge-warn'}`;

    const list = document.getElementById('wiring-steps-list');
    list.innerHTML = exp.wiring.map((w, i) => {
      const isDone = st.wiredPairs.some(p => (p.from === w.from && p.to === w.to) || (p.from === w.to && p.to === w.from));
      const isNext = nextPair && nextPair.from === w.from && nextPair.to === w.to;
      return `
        <div class="wire-step-item ${isDone ? 'done' : isNext ? 'next' : ''}">
          <span><span class="wire-dot" style="background:${w.color}"></span>${i + 1}. ${w.label}</span>
          <span>${isDone ? '✓' : isNext ? 'Next' : ''}</span>
        </div>
      `;
    }).join('');

    window.LabScene.highlightRecommendedTerminals(activeExpIdx, nextPair, selectedTerminal);
    renderCircuitDiagram();
  }

  function renderCircuitDiagram() {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const nextPair = getNextUnwiredPair(exp, st);
    const svgWrap = document.getElementById('circuit-diagram-svg');
    svgWrap.innerHTML = window.CircuitDiagram.buildSVG(exp, st, nextPair, selectedTerminal);

    // 2-way terminal clicking directly on the Circuit Diagram
    svgWrap.querySelectorAll('.cd-term-hit').forEach(node => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        handleTerminalClick(node.dataset.term, node.dataset.label);
      });
    });

    // Direct wire-segment click on the Circuit Diagram
    svgWrap.querySelectorAll('.cd-wire-hit').forEach(hit => {
      hit.addEventListener('click', () => {
        const f = hit.dataset.from;
        const t = hit.dataset.to;
        const match = exp.wiring.find(w => w.from === f && w.to === t);
        if (match && !st.wiredPairs.some(p => (p.from === f && p.to === t) || (p.from === t && p.to === f))) {
          selectedTerminal = null;
          st.wiredPairs.push({ ...match });
          window.LabScene.renderWires(activeExpIdx, st.wiredPairs);
          renderWiringPanel();
          updateSimulation();
        }
      });
    });
  }

  document.getElementById('btn-auto-wire').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const next = getNextUnwiredPair(exp, st);
    if (next) {
      st.wiredPairs.push({ ...next });
      window.LabScene.renderWires(activeExpIdx, st.wiredPairs);
      renderWiringPanel();
      updateSimulation();
    }
  });

  document.getElementById('btn-auto-wire-all').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    st.wiredPairs = exp.wiring.map(w => ({ ...w }));
    window.LabScene.renderWires(activeExpIdx, st.wiredPairs);
    renderWiringPanel();
    updateSimulation();
  });

  document.getElementById('btn-undo-wire').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    const st = sessionState[activeExpIdx];
    st.wiredPairs.pop();
    window.LabScene.renderWires(activeExpIdx, st.wiredPairs);
    renderWiringPanel();
    updateSimulation();
  });

  document.getElementById('btn-clear-wires').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    sessionState[activeExpIdx].wiredPairs = [];
    sessionState[activeExpIdx].controls.power = false;
    window.LabScene.renderWires(activeExpIdx, []);
    renderWiringPanel();
    renderControlsAndProcedure();
    updateSimulation();
  });

  // Apparatus Chips & Inspector
  function renderApparatusChips() {
    const exp = EXPS[activeExpIdx];
    const container = document.getElementById('apparatus-chips');
    const inspector = document.getElementById('apparatus-inspector');
    inspector.classList.add('hidden');
    container.innerHTML = exp.apparatus.map(a => `
      <button class="apparatus-chip" data-name="${a.name}" data-spec="Range: ${a.range} | Type: ${a.type} | Qty: ${a.qty}">
        ${a.name}
      </button>
    `).join('');

    container.querySelectorAll('.apparatus-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        container.querySelectorAll('.apparatus-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        inspector.innerHTML = `<strong>${chip.dataset.name}</strong><br/>${chip.dataset.spec}`;
        inspector.classList.remove('hidden');
      });
    });
  }

  function showApparatusInspector(obj, name, spec) {
    const inspector = document.getElementById('apparatus-inspector');
    inspector.innerHTML = `<strong>${name}</strong><br/>${spec}`;
    inspector.classList.remove('hidden');
  }

  // Controls & Procedure
  function renderControlsAndProcedure() {
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const container = document.getElementById('experiment-controls-container');
    container.innerHTML = '';

    exp.controls.forEach(ctrl => {
      const row = document.createElement('div');
      if (ctrl.type === 'switch') {
        row.className = 'switch-row';
        const isOn = !!st.controls[ctrl.id];
        row.innerHTML = `
          <span style="font-size:12.5px;font-weight:600;">${ctrl.label}</span>
          <button class="switch-btn ${isOn ? 'on' : ''}">${isOn ? 'ON' : 'OFF'}</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          st.controls[ctrl.id] = !st.controls[ctrl.id];
          renderControlsAndProcedure();
          updateSimulation();
        });
      } else if (ctrl.type === 'range') {
        row.className = 'control-row';
        const val = st.controls[ctrl.id];
        row.innerHTML = `
          <div class="control-label-row">
            <span>${ctrl.label}</span>
            <span class="control-val">${val} ${ctrl.unit}</span>
          </div>
          <input type="range" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${val}" />
        `;
        const input = row.querySelector('input');
        const valSpan = row.querySelector('.control-val');
        input.addEventListener('input', () => {
          st.controls[ctrl.id] = Number(input.value);
          valSpan.textContent = `${input.value} ${ctrl.unit}`;
          updateSimulation();
        });
      } else if (ctrl.type === 'select') {
        row.className = 'control-row';
        row.innerHTML = `
          <div class="control-label-row"><span>${ctrl.label}</span></div>
          <select class="graph-select">
            ${ctrl.options.map(opt => `<option value="${opt}" ${st.controls[ctrl.id] === opt ? 'selected' : ''}>${opt}</option>`).join('')}
          </select>
        `;
        row.querySelector('select').addEventListener('change', (e) => {
          st.controls[ctrl.id] = e.target.value;
          updateSimulation();
        });
      }
      container.appendChild(row);
    });

    const procList = document.getElementById('procedure-steps-list');
    procList.innerHTML = exp.procedure.map((step, i) => `
      <li class="${i === 0 ? 'active-step' : ''}">${step}</li>
    `).join('');
  }

  function isFullyWired(exp, st) {
    return exp.wiring.every(w =>
      st.wiredPairs.some(p => (p.from === w.from && p.to === w.to) || (p.from === w.to && p.to === w.from))
    );
  }

  function updateSimulation() {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const wired = isFullyWired(exp, st);
    const stateObj = { ...st.controls, wired };

    const alertBox = document.getElementById('safety-alert');
    const recordBtn = document.getElementById('btn-record-reading');
    const autoBtn = document.getElementById('btn-auto-reading');
    if (!wired) {
      stopAutoReading();
      alertBox.className = 'safety-alert';
      alertBox.textContent = '⚠️ Complete all circuit wire connections before switching ON the power supply.';
      recordBtn.disabled = true;
      autoBtn.disabled = true;
    } else if (!st.controls.power) {
      stopAutoReading();
      alertBox.className = 'safety-alert';
      alertBox.textContent = '🔌 Circuit wired! Turn ON the Power Supply / MCB switch below to begin taking readings.';
      recordBtn.disabled = true;
      autoBtn.disabled = true;
    } else {
      alertBox.className = 'safety-alert ok';
      alertBox.textContent = '✅ Circuit energized. Adjust controls and click "+ Record Reading" to log values.';
      recordBtn.disabled = false;
      autoBtn.disabled = false;
    }

    const sim = exp.simulate(stateObj);
    const metersGrid = document.getElementById('live-meters-grid');
    metersGrid.innerHTML = sim.meters.map(m => `
      <div class="meter-box">
        <span class="meter-label">${m.label}</span>
        <span class="meter-value">${m.value}</span>
      </div>
    `).join('');

    window.LabScene.updateLiveDeskVisuals(activeExpIdx, sim, stateObj);
    renderCircuitDiagram();
  }

  // Record Reading into Tabular Column + Live Graph Update
  document.getElementById('btn-record-reading').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    const wired = isFullyWired(exp, st);
    const sim = exp.simulate({ ...st.controls, wired });
    if (!sim.row) return;
    st.rows.push({ cells: sim.row, raw: sim.raw });
    renderTableAndGraph();
  });

  // Auto Reading: steps through the experiment's primary sweep and records readings automatically
  document.getElementById('btn-auto-reading').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    if (autoReadTimer) {
      stopAutoReading();
      return;
    }
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    if (!isFullyWired(exp, st) || !st.controls.power) return;

    // Ensure 3-point starter is ON for DC Shunt Motor
    if (st.controls.starter !== undefined && Number(st.controls.starter) < 100) {
      st.controls.starter = 100;
    }

    const sweepPresets = {
      kirchhoff: { key: 'voltage', values: [5, 10, 15, 20, 25] },
      dc_shunt: { key: 'load', values: [0, 2, 4, 6, 8, 10, 12] },
      transformer: { key: 'loadSteps', values: [0, 1, 2, 3, 4, 5, 6] },
      induction_motor: { key: 'load', values: [0, 2, 4, 6, 8, 10, 12] },
      pn_diode: {
        steps: [
          { bias: 'Forward Bias', voltage: 0.2 },
          { bias: 'Forward Bias', voltage: 0.5 },
          { bias: 'Forward Bias', voltage: 0.7 },
          { bias: 'Forward Bias', voltage: 2.0 },
          { bias: 'Forward Bias', voltage: 8.0 },
          { bias: 'Forward Bias', voltage: 15.0 },
          { bias: 'Reverse Bias', voltage: 5.0 },
          { bias: 'Reverse Bias', voltage: 10.0 },
          { bias: 'Reverse Bias', voltage: 15.0 },
          { bias: 'Reverse Bias', voltage: 20.0 },
          { bias: 'Reverse Bias', voltage: 25.0 },
          { bias: 'Reverse Bias', voltage: 30.0 }
        ]
      },
      lvdt: { key: 'displacement', values: [-10, -6, -3, 0, 3, 6, 10] },
      rtd: { key: 'temp', values: [30, 40, 50, 60, 70, 80, 90] },
      thermistor: { key: 'temp', values: [30, 40, 50, 60, 70, 80, 90] }
    };

    const sweep = sweepPresets[exp.id];
    if (!sweep) return;

    const totalSteps = sweep.steps ? sweep.steps.length : sweep.values.length;
    let stepIdx = 0;
    document.getElementById('btn-auto-reading').textContent = '⏹ Stop Auto';

    const takeStep = () => {
      if (activeExpIdx === null || !st.controls.power || stepIdx >= totalSteps) {
        stopAutoReading();
        return;
      }
      if (sweep.steps) {
        Object.assign(st.controls, sweep.steps[stepIdx++]);
      } else {
        st.controls[sweep.key] = sweep.values[stepIdx++];
      }
      renderControlsAndProcedure();
      updateSimulation();
      const sim = exp.simulate({ ...st.controls, wired: true });
      if (sim.row) {
        st.rows.push({ cells: sim.row, raw: sim.raw });
        renderTableAndGraph();
      }
    };

    takeStep();
    autoReadTimer = setInterval(takeStep, 450);
  });

  document.getElementById('btn-clear-readings').addEventListener('click', () => {
    if (activeExpIdx === null) return;
    sessionState[activeExpIdx].rows = [];
    renderTableAndGraph();
  });

  function renderTableAndGraph() {
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];

    const table = document.getElementById('live-data-table');
    if (exp.id === 'pn_diode') {
      const fwdRows = st.rows.filter(r => r.raw.bias === 'Forward');
      const revRows = st.rows.filter(r => r.raw.bias === 'Reverse');
      table.innerHTML = `
        <thead>
          <tr><th colspan="5" style="background:#dcfce7;color:#14532d;">FORWARD BIAS TABULAR COLUMN</th></tr>
          <tr><th>S.No</th><th>Supply (V)</th><th>Vf (V)</th><th>If (mA)</th><th>Rdc (Ω)</th></tr>
        </thead>
        <tbody>
          ${fwdRows.length
            ? fwdRows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.cells[2]}</td><td>${r.cells[3]}</td><td>${r.cells[4]}</td><td>${r.cells[5]}</td></tr>`).join('')
            : `<tr><td colspan="5" style="color:#64748b;">No Forward Bias readings yet.</td></tr>`}
        </tbody>
        <thead>
          <tr><th colspan="5" style="background:#dbeafe;color:#1e3a8a;">REVERSE BIAS TABULAR COLUMN</th></tr>
          <tr><th>S.No</th><th>Supply (V)</th><th>Vr (V)</th><th>Ir (µA)</th><th>Rdc</th></tr>
        </thead>
        <tbody>
          ${revRows.length
            ? revRows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.cells[2]}</td><td>${r.cells[3]}</td><td>${r.cells[4]}</td><td>${r.cells[5]}</td></tr>`).join('')
            : `<tr><td colspan="5" style="color:#64748b;">No Reverse Bias readings yet.</td></tr>`}
        </tbody>
      `;
    } else {
      table.innerHTML = `
        <thead><tr>${exp.tableColumns.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>
          ${st.rows.length
            ? st.rows.map((r, i) => `<tr>${r.cells.map((c, ci) => `<td>${ci === 0 ? i + 1 : c}</td>`).join('')}</tr>`).join('')
            : `<tr><td colspan="${exp.tableColumns.length}" style="color:#64748b;">No readings recorded yet.</td></tr>`}
        </tbody>
      `;
    }

    const sel = document.getElementById('graph-selector');
    if (exp.graphs.length > 1) {
      sel.classList.remove('hidden');
      sel.innerHTML = exp.graphs.map((g, i) => `<option value="${i}" ${i === st.graphIdx ? 'selected' : ''}>${g.label}</option>`).join('');
      sel.onchange = () => { st.graphIdx = Number(sel.value); renderTableAndGraph(); };
    } else {
      sel.classList.add('hidden');
    }

    if (liveChart) liveChart.destroy();
    const ctx = document.getElementById('live-chart').getContext('2d');
    const gDef = exp.graphs[st.graphIdx] || exp.graphs[0];
    liveChart = new Chart(ctx, gDef.buildChart(st.rows));
  }

  // Open 3D Flippable Lab Record Sheet
  function openSheet() {
    if (activeExpIdx === null) return;
    const exp = EXPS[activeExpIdx];
    const st = sessionState[activeExpIdx];
    window.LabSheet3D.open(exp, st.rows, st.graphIdx);
  }

  btnToggleSheet.addEventListener('click', openSheet);
  document.getElementById('btn-open-sheet-from-tab').addEventListener('click', openSheet);
})();
