/* 3D Flippable Lab Record Sheet (Observation & Practical Record) */
window.LabSheet3D = (function () {
  let currentPage = 1;
  let sheetChart = null;

  const modal = document.getElementById('lab-sheet-modal');
  const leaf1 = document.getElementById('leaf-1');
  const leaf2 = document.getElementById('leaf-2');
  const pageLabel = document.getElementById('sheet-page-label');
  const btnPrev = document.getElementById('btn-prev-page');
  const btnNext = document.getElementById('btn-next-page');

  const PAGE_TITLES = [
    'Page 1 of 3 — Aim, Apparatus, Precautions & Procedure',
    'Page 2 of 3 — Tabular Column, Formula & Model Calculation',
    'Page 3 of 3 — Characteristic Graph, Viva & Result'
  ];

  function updateFlipState() {
    leaf1.classList.toggle('flipped', currentPage > 1);
    leaf2.classList.toggle('flipped', currentPage > 2);
    pageLabel.textContent = PAGE_TITLES[currentPage - 1];
    btnPrev.disabled = currentPage === 1;
    btnNext.disabled = currentPage === 3;
  }

  function open(exp, recordedRows, activeGraphIndex) {
    currentPage = 1;
    renderPages(exp, recordedRows, activeGraphIndex);
    updateFlipState();
    modal.classList.remove('hidden');
  }

  function close() {
    modal.classList.add('hidden');
    if (sheetChart) {
      sheetChart.destroy();
      sheetChart = null;
    }
  }

  function renderPages(exp, rows, graphIdx) {
    // PAGE 1: Aim, Apparatus Required, Precautions, Procedure
    const p1 = document.getElementById('sheet-page-1');
    p1.innerHTML = `
      <div class="record-header">
        <span>Ex. No: 0${exp.number}</span>
        <span>EE23133 — BEEE LAB RECORD</span>
        <span>DATE: ${new Date().toLocaleDateString()}</span>
      </div>
      <div class="record-title">${exp.title}</div>

      <div class="record-section-title">AIM:</div>
      <p class="record-p">${exp.aim}</p>

      <div class="record-section-title">APPARATUS REQUIRED:</div>
      <table class="record-table">
        <thead>
          <tr><th>S.No</th><th>Apparatus</th><th>Range</th><th>Type</th><th>Quantity</th></tr>
        </thead>
        <tbody>
          ${exp.apparatus.map(a => `
            <tr><td>${a.sno}</td><td>${a.name}</td><td>${a.range}</td><td>${a.type}</td><td>${a.qty}</td></tr>
          `).join('')}
        </tbody>
      </table>

      <div class="record-section-title">PRECAUTIONS:</div>
      <ul style="padding-left: 20px; font-size: 13px; line-height: 26px;">
        ${exp.precautions.map(p => `<li>${p}</li>`).join('')}
      </ul>

      <div class="record-section-title">PROCEDURE:</div>
      <ol style="padding-left: 20px; font-size: 13px; line-height: 26px;">
        ${exp.procedure.map(p => `<li>${p}</li>`).join('')}
      </ol>
    `;

    // PAGE 2: Tabular Column, Formula, Live Model Calculation
    const p2 = document.getElementById('sheet-page-2');
    let tabularHtml = '';
    if (exp.id === 'pn_diode') {
      const fwd = rows.filter(r => r.raw.bias === 'Forward');
      const rev = rows.filter(r => r.raw.bias === 'Reverse');
      tabularHtml = `
        <div class="record-section-title">FORWARD BIAS TABULAR COLUMN:</div>
        <table class="record-table">
          <thead><tr><th>S.No</th><th>Supply (V)</th><th>Vf (V)</th><th>If (mA)</th><th>Static R (Ω)</th></tr></thead>
          <tbody>${fwd.length ? fwd.map((r, i) => `<tr><td class="handwriting">${i + 1}</td><td class="handwriting">${r.cells[2]}</td><td class="handwriting">${r.cells[3]}</td><td class="handwriting">${r.cells[4]}</td><td class="handwriting">${r.cells[5]}</td></tr>`).join('') : `<tr><td colspan="5" style="color:#64748b;">No Forward Bias readings yet.</td></tr>`}</tbody>
        </table>
        <div class="record-section-title">REVERSE BIAS TABULAR COLUMN:</div>
        <table class="record-table">
          <thead><tr><th>S.No</th><th>Supply (V)</th><th>Vr (V)</th><th>Ir (µA)</th><th>Reverse R</th></tr></thead>
          <tbody>${rev.length ? rev.map((r, i) => `<tr><td class="handwriting">${i + 1}</td><td class="handwriting">${r.cells[2]}</td><td class="handwriting">${r.cells[3]}</td><td class="handwriting">${r.cells[4]}</td><td class="handwriting">${r.cells[5]}</td></tr>`).join('') : `<tr><td colspan="5" style="color:#64748b;">No Reverse Bias readings yet.</td></tr>`}</tbody>
        </table>
      `;
    } else {
      const rowHtml = rows.length
        ? rows.map((r, i) => `<tr>${r.cells.map((c, ci) => `<td class="handwriting">${ci === 0 ? i + 1 : c}</td>`).join('')}</tr>`).join('')
        : `<tr><td colspan="${exp.tableColumns.length}" style="color:#64748b;font-style:italic;">No readings recorded yet — run the experiment and click "+ Record Reading".</td></tr>`;
      tabularHtml = `
        <div class="record-section-title">TABULAR COLUMN:</div>
        <table class="record-table">
          <thead><tr>${exp.tableColumns.map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${rowHtml}</tbody>
        </table>
      `;
    }

    let calcHtml = '<p class="record-p" style="color:#64748b;">Record at least 1 reading to generate the live Model Calculation from your observed values.</p>';
    if (rows.length > 0) {
      const sample = rows[rows.length - 1];
      calcHtml = `
        <p class="record-p handwriting">
          For Observation #${rows.length}:<br/>
          ${exp.tableColumns.slice(1).map((col, idx) => `${col} = <strong>${sample.cells[idx + 1]}</strong>`).join(' &nbsp;|&nbsp; ')}
        </p>
      `;
    }

    p2.innerHTML = `
      <div class="record-header">
        <span>Ex. No: 0${exp.number}</span>
        <span>OBSERVATION &amp; CALCULATION</span>
      </div>
      ${tabularHtml}

      <div class="record-section-title">FORMULA:</div>
      ${exp.formulasHtml}

      <div class="record-section-title">MODEL CALCULATION (From Your Latest Reading):</div>
      ${calcHtml}
    `;

    // PAGE 3: Live Graph, Viva Questions, Marks Table & Result
    const p3 = document.getElementById('sheet-page-3');
    p3.innerHTML = `
      <div class="record-header">
        <span>Ex. No: 0${exp.number}</span>
        <span>GRAPH, VIVA &amp; RESULT</span>
      </div>
      <div class="record-section-title">MODEL / OBSERVED GRAPH:</div>
      <div style="height: 210px; background: rgba(255,255,255,0.92); border: 1px solid #94a3b8; border-radius: 6px; padding: 8px; margin-bottom: 12px;">
        <canvas id="sheet-chart-canvas"></canvas>
      </div>

      <div class="record-section-title">VIVA QUESTIONS:</div>
      <ol style="padding-left: 20px; font-size: 12.5px; line-height: 22px; margin-bottom: 10px;">
        ${exp.viva.map(v => `<li><strong>${v.q}</strong><br/><span class="handwriting">${v.a}</span></li>`).join('')}
      </ol>

      <table class="rec-marks-table">
        <thead>
          <tr><th colspan="3">REC — DEPT. OF EEE</th></tr>
          <tr><th>PARTICULARS</th><th>MAX MARKS</th><th>OBT MARKS</th></tr>
        </thead>
        <tbody>
          <tr><td>OBSERVATION</td><td>5</td><td class="handwriting">${rows.length > 0 ? '5' : ''}</td></tr>
          <tr><td>ATTENDANCE</td><td>5</td><td class="handwriting">5</td></tr>
          <tr><td>RECORD</td><td>5</td><td class="handwriting">${rows.length > 0 ? '5' : ''}</td></tr>
          <tr><td>VIVA</td><td>5</td><td class="handwriting"></td></tr>
          <tr><td><strong>TOTAL</strong></td><td><strong>20</strong></td><td></td></tr>
        </tbody>
      </table>

      <div class="record-section-title">RESULT:</div>
      <p class="record-p">${exp.result}</p>
    `;

    if (sheetChart) sheetChart.destroy();
    const ctx = document.getElementById('sheet-chart-canvas').getContext('2d');
    const gDef = exp.graphs[graphIdx] || exp.graphs[0];
    if (rows.length > 0 || exp.id === 'pn_diode') {
      sheetChart = new Chart(ctx, gDef.buildChart(rows));
    } else {
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText('Record readings in the experiment workbench to plot your graph here.', 24, 100);
    }
  }

  btnPrev.addEventListener('click', () => {
    if (currentPage > 1) { currentPage--; updateFlipState(); }
  });
  btnNext.addEventListener('click', () => {
    if (currentPage < 3) { currentPage++; updateFlipState(); }
  });
  document.getElementById('btn-close-sheet').addEventListener('click', close);
  document.getElementById('sheet-backdrop').addEventListener('click', close);

  return { open, close };
})();
