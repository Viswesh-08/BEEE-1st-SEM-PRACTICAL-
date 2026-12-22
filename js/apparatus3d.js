/* Procedural 3D Apparatus Builders with Live 3D Displays & Moving Indicators */
window.Apparatus3D = (function () {
  function makeCanvasTexture(w, h, drawFn) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  // Reusable Live 7-Segment / Digital 3D Display
  function createLiveDisplay(w, h, fgColor = '#ef4444', label = '') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;

    let lastText = null;
    function setText(text) {
      if (text === lastText) return;
      lastText = text;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 256, 112);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 252, 108);
      if (label) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, 128, 28);
      }
      ctx.fillStyle = fgColor;
      ctx.font = 'bold 44px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text, 128, label ? 84 : 74);
      tex.needsUpdate = true;
    }
    setText('OFF');

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    return { mesh, setText };
  }

  const matMetalGrey = () => new THREE.MeshStandardMaterial({ color: 0x7c8591, metalness: 0.65, roughness: 0.35 });
  const matMetalDark = () => new THREE.MeshStandardMaterial({ color: 0x262b33, metalness: 0.7, roughness: 0.4 });
  const matRedSteel = () => new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.35, roughness: 0.4 });
  const matBakelite = () => new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.55, metalness: 0.08 });
  const matChrome = () => new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.9, roughness: 0.15 });

  // Clickable terminal banana socket with generous invisible hit-sphere
  function addTerminal(parent, id, label, colorHex, x, y, z, deskIndex, registry) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.026, 16),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.15 })
    );
    collar.rotation.x = Math.PI / 2;
    grp.add(collar);

    const bore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.028, 12),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.2 })
    );
    bore.rotation.x = Math.PI / 2;
    grp.add(bore);

    // Generous invisible hit sphere for effortless clicking
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    grp.add(hitSphere);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.042, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    ring.position.z = 0.018;
    grp.add(ring);

    grp.userData = { type: 'terminal', deskIndex, terminalId: id, label, ring, colorHex };
    parent.add(grp);
    registry.terminals[id] = grp;
    return grp;
  }

  function tagApparatus(mesh, deskIndex, name, spec) {
    mesh.traverse(c => {
      if (c.isMesh && !c.userData.type) {
        c.userData = { type: 'apparatus', deskIndex, name, spec };
      }
    });
  }

  // Analog Meter with moving needle AND live digital readout strip
  function createAnalogMeter(title, scaleText, colorCase, deskIndex, spec) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.25, 0.16),
      new THREE.MeshStandardMaterial({ color: colorCase, roughness: 0.45, metalness: 0.1 })
    );
    body.castShadow = true;
    grp.add(body);

    const dialTex = makeCanvasTexture(256, 180, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.85, 84, Math.PI * 1.18, Math.PI * 1.82);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let i = 0; i <= 10; i++) {
        const ang = Math.PI * 1.18 + (i / 10) * (Math.PI * 0.64);
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(ang) * 72, h * 0.85 + Math.sin(ang) * 72);
        ctx.lineTo(w / 2 + Math.cos(ang) * 86, h * 0.85 + Math.sin(ang) * 86);
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 118);
      ctx.font = '15px monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText(scaleText, w / 2, 146);
    });

    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.135), new THREE.MeshBasicMaterial({ map: dialTex }));
    face.position.set(0, 0.04, 0.081);
    grp.add(face);

    const pivot = new THREE.Group();
    pivot.position.set(0, -0.005, 0.084);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.072, 0.004), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
    needle.position.y = 0.036;
    pivot.add(needle);
    pivot.rotation.z = 0.55;
    grp.add(pivot);
    grp.userData.needlePivot = pivot;

    const liveDisp = createLiveDisplay(0.18, 0.055, '#38bdf8');
    liveDisp.mesh.position.set(0, -0.068, 0.082);
    liveDisp.setText('0.00');
    grp.add(liveDisp.mesh);
    grp.userData.setDisplay = liveDisp.setText;

    tagApparatus(grp, deskIndex, title, spec);
    return grp;
  }

  function createBreadboard(deskIndex) {
    const grp = new THREE.Group();
    const tex = makeCanvasTexture(512, 300, (ctx, w, h) => {
      ctx.fillStyle = '#f3f1ea';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(20, 22); ctx.lineTo(w - 20, 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, h - 22); ctx.lineTo(w - 20, h - 22); ctx.stroke();
      ctx.strokeStyle = '#2563eb';
      ctx.beginPath(); ctx.moveTo(20, 44); ctx.lineTo(w - 20, 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, h - 44); ctx.lineTo(w - 20, h - 44); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      for (let x = 28; x < w - 24; x += 12) {
        for (let r = 0; r < 5; r++) {
          ctx.fillRect(x, 65 + r * 14, 5, 5);
          ctx.fillRect(x, 165 + r * 14, 5, 5);
        }
      }
      ctx.fillStyle = '#d6d3cb';
      ctx.fillRect(10, 142, w - 20, 14);
    });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.03, 0.34),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
    );
    board.castShadow = true;
    grp.add(board);
    tagApparatus(grp, deskIndex, "840-Tie Solderless Breadboard", "840 Tie Points, ABS body with phosphor bronze clips");
    return grp;
  }

  function createRPS(deskIndex, title = "DC REGULATED POWER SUPPLY (0-30)V") {
    const grp = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.28, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.25 })
    );
    box.castShadow = true;
    grp.add(box);

    const tex = makeCanvasTexture(380, 220, (ctx, w, h) => {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, w, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 22);
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText("VOLTAGE ADJ", 265, 165);
    });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.26), new THREE.MeshBasicMaterial({ map: tex }));
    front.position.z = 0.161;
    grp.add(front);

    const liveDisp = createLiveDisplay(0.18, 0.08, '#ef4444', 'OUTPUT V');
    liveDisp.mesh.position.set(-0.09, 0.02, 0.163);
    grp.add(liveDisp.mesh);
    grp.userData.setDisplay = liveDisp.setText;

    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 20), matMetalDark());
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.09, -0.01, 0.175);
    grp.add(knob);
    grp.userData.knob = knob;

    tagApparatus(grp, deskIndex, "DC Regulated Power Supply", "Range: (0-30)V DC, Current limited");
    return grp;
  }

  function createBrakeDrumRig(deskIndex, motorLabel) {
    const grp = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.56), matRedSteel());
    base.position.y = 0.02;
    base.castShadow = true;
    grp.add(base);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 24), matMetalGrey());
    motor.rotation.x = Math.PI / 2;
    motor.position.set(0, 0.22, -0.04);
    motor.castShadow = true;
    grp.add(motor);

    const pulley = new THREE.Group();
    pulley.position.set(0, 0.22, 0.21);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 28), matChrome());
    drum.rotation.x = Math.PI / 2;
    pulley.add(drum);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.018, 28), matRedSteel());
    rim.rotation.x = Math.PI / 2;
    rim.position.z = 0.042;
    pulley.add(rim);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.04, 0.022), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    mark.position.set(0, 0.09, 0.045);
    pulley.add(mark);
    grp.add(pulley);
    grp.userData.pulley = pulley;

    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.06), matRedSteel());
    leftPost.position.set(-0.24, 0.34, 0.20);
    grp.add(leftPost);
    const rightPost = leftPost.clone();
    rightPost.position.x = 0.24;
    grp.add(rightPost);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.08), matRedSteel());
    topBar.position.set(0, 0.65, 0.20);
    grp.add(topBar);

    const springNeedles = [];
    [-0.12, 0.12].forEach((bx, idx) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 10, 20), matRedSteel());
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(bx, 0.72, 0.20);
      grp.add(wheel);

      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 12), matChrome());
      rod.position.set(bx, 0.62, 0.20);
      grp.add(rod);

      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.03, 24),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
      );
      dial.rotation.x = Math.PI / 2;
      dial.position.set(bx, 0.48, 0.21);
      grp.add(dial);

      const sLabel = idx === 0 ? "S1" : "S2";
      const sTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(w / 2, h / 2, 60, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(sLabel, w / 2, 46);
        ctx.font = '16px monospace'; ctx.fillText("Kg", w / 2, 98);
      });
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.072, 24), new THREE.MeshBasicMaterial({ map: sTex }));
      face.position.set(bx, 0.48, 0.226);
      grp.add(face);

      const nPivot = new THREE.Group();
      nPivot.position.set(bx, 0.48, 0.229);
      const nBar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.055, 0.004), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
      nBar.position.y = 0.025;
      nPivot.add(nBar);
      grp.add(nPivot);
      springNeedles.push(nPivot);
    });
    grp.userData.springNeedles = springNeedles;

    tagApparatus(grp, deskIndex, motorLabel, "Brake Drum Dynamometer with Dual Spring Balances S1, S2 & Handwheels");
    return grp;
  }

  function createBakelitePanel(deskIndex, headerTitle, drawOverlayFn) {
    const grp = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.78, 0.08), matBakelite());
    frame.castShadow = true;
    grp.add(frame);

    const tex = makeCanvasTexture(1024, 580, (ctx, w, h) => {
      ctx.fillStyle = '#3b2820';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d6c7b2';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(headerTitle, w / 2, 54);
      if (drawOverlayFn) drawOverlayFn(ctx, w, h);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.74), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.041;
    grp.add(face);

    tagApparatus(grp, deskIndex, `${headerTitle} Test Panel`, "Bakelite Trainer Panel with MCB, Meters & Banana Terminals");
    return grp;
  }

  function buildDeskApparatus(deskIndex, parentGroup) {
    const registry = { terminals: {}, animatables: {}, setLiveVisuals: null };

    if (deskIndex === 0) {
      // DESK 1: KIRCHHOFF'S LAW
      const rps = createRPS(0, "DC POWER SUPPLY (0-30)V");
      rps.position.set(-0.52, 0.14, -0.25);
      parentGroup.add(rps);
      addTerminal(parentGroup, "rps_pos", "RPS (+)", 0xdc2626, -0.40, 0.06, -0.07, 0, registry);
      addTerminal(parentGroup, "rps_neg", "RPS (−)", 0x1e293b, -0.32, 0.06, -0.07, 0, registry);

      const bb = createBreadboard(0);
      bb.position.set(-0.02, 0.015, 0.14);
      parentGroup.add(bb);

      const rSpecs = [
        { pos: [-0.14, 0.045, 0.08], name: "330 Ω Resistor", inId: "r330_in", outId: "r330_out" },
        { pos: [0.06, 0.045, 0.04], name: "220 Ω Resistor (1)", inId: "r220a_in", outId: "r220a_out" },
        { pos: [0.06, 0.045, 0.22], name: "220 Ω Resistor (2)", inId: "r220b_in", outId: "r220b_out" }
      ];
      rSpecs.forEach(rs => {
        const res = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.5 }));
        res.rotation.z = Math.PI / 2;
        res.position.set(...rs.pos);
        parentGroup.add(res);
        tagApparatus(res, 0, rs.name, "Carbon Film Resistor (0.5W)");
        addTerminal(parentGroup, rs.inId, `${rs.name} In`, 0xca8a04, rs.pos[0] - 0.06, 0.04, rs.pos[2], 0, registry);
        addTerminal(parentGroup, rs.outId, `${rs.name} Out`, 0xca8a04, rs.pos[0] + 0.06, 0.04, rs.pos[2], 0, registry);
      });
      addTerminal(parentGroup, "node_a", "Junction Node A", 0x2563eb, -0.02, 0.04, 0.14, 0, registry);

      const ammPositions = [[-0.08, 0.125, -0.26], [0.22, 0.125, -0.26], [0.52, 0.125, -0.26]];
      const ammeters = ammPositions.map((p, i) => {
        const m = createAnalogMeter(`M${i + 1} (mA / V)`, "0-50mA / 0-30V", 0x1e293b, 0, "Moving Coil Meter");
        m.position.set(...p);
        parentGroup.add(m);
        addTerminal(parentGroup, `amm${i + 1}_pos`, `Meter M${i + 1} (+)`, 0xdc2626, p[0] - 0.05, 0.04, p[2] + 0.10, 0, registry);
        addTerminal(parentGroup, `amm${i + 1}_neg`, `Meter M${i + 1} (−)`, 0x1e293b, p[0] + 0.05, 0.04, p[2] + 0.10, 0, registry);
        return m;
      });

      registry.setLiveVisuals = (sim, state) => {
        const isOn = state.wired && state.power;
        rps.userData.setDisplay(isOn ? `${Number(state.voltage || 0).toFixed(1)} V` : 'OFF');
        rps.userData.knob.rotation.z = -(Number(state.voltage || 0) / 30) * 4.2;
        const isKCL = state.mode === "KCL (Current Law)";
        const maxV = isKCL ? 50 : 30;
        const unit = isKCL ? 'mA' : 'V';
        [sim.raw.m1, sim.raw.m2, sim.raw.m3].forEach((val, idx) => {
          const v = val || 0;
          ammeters[idx].userData.needlePivot.rotation.z = 0.55 - Math.min(1, v / maxV) * 1.1;
          ammeters[idx].userData.setDisplay(isOn ? `${v.toFixed(2)} ${unit}` : `0.00 ${unit}`);
        });
      };
    } else if (deskIndex === 1) {
      // DESK 2: DC SHUNT MOTOR
      const panel = createBakelitePanel(1, "DC SHUNT MOTOR", (ctx) => {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText("DC 220V MCB", 140, 175);
        ctx.fillText("3-POINT STARTER", 360, 130);
        ctx.fillText("+ V -", 550, 215);
        ctx.fillText("L     A     F", 340, 470);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(880, 380, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.font = 'bold 30px sans-serif'; ctx.fillText("M", 880, 391);
      });
      panel.position.set(-0.08, 0.39, -0.34);
      parentGroup.add(panel);

      // 4 Live Digital Displays on Panel (VL, Ia, If, RPM)
      const dVL = createLiveDisplay(0.16, 0.08, '#ef4444', 'VL (V)');
      dVL.mesh.position.set(-0.02, 0.59, -0.295);
      parentGroup.add(dVL.mesh);
      const dIa = createLiveDisplay(0.16, 0.08, '#ef4444', 'Ia (A)');
      dIa.mesh.position.set(0.16, 0.59, -0.295);
      parentGroup.add(dIa.mesh);
      const dIf = createLiveDisplay(0.16, 0.08, '#ef4444', 'If (A)');
      dIf.mesh.position.set(0.34, 0.59, -0.295);
      parentGroup.add(dIf.mesh);
      const dRPM = createLiveDisplay(0.16, 0.08, '#38bdf8', 'RPM');
      dRPM.mesh.position.set(0.51, 0.59, -0.295);
      parentGroup.add(dRPM.mesh);

      const starterPivot = new THREE.Group();
      starterPivot.position.set(-0.28, 0.42, -0.29);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), matRedSteel());
      handle.position.y = 0.06;
      starterPivot.add(handle);
      starterPivot.rotation.z = 0.6;
      parentGroup.add(starterPivot);

      addTerminal(parentGroup, "dc_pos", "220V DC (+)", 0xdc2626, -0.58, 0.18, -0.29, 1, registry);
      addTerminal(parentGroup, "mcb_pos", "MCB (+)", 0xdc2626, -0.58, 0.48, -0.29, 1, registry);
      addTerminal(parentGroup, "mcb_neg", "Supply (−)", 0x1e293b, -0.48, 0.18, -0.29, 1, registry);
      addTerminal(parentGroup, "starter_l", "Starter (L)", 0xdc2626, -0.36, 0.14, -0.29, 1, registry);
      addTerminal(parentGroup, "starter_a", "Starter (A)", 0xca8a04, -0.28, 0.14, -0.29, 1, registry);
      addTerminal(parentGroup, "starter_f", "Starter (F)", 0x2563eb, -0.20, 0.14, -0.29, 1, registry);
      addTerminal(parentGroup, "volt_pos", "Voltmeter (+)", 0xdc2626, -0.06, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "volt_neg", "Voltmeter (−)", 0x1e293b, 0.02, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_a_pos", "Armature Ammeter (+)", 0xdc2626, 0.10, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_a_neg", "Armature Ammeter (−)", 0x1e293b, 0.18, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_f_pos", "Field Ammeter (+)", 0xdc2626, 0.30, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_f_neg", "Field Ammeter (−)", 0x1e293b, 0.38, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_f1", "Motor Field (F1)", 0x2563eb, 0.16, 0.36, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_f2", "Motor Field (F2)", 0x2563eb, 0.16, 0.18, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_a1", "Motor Armature (A1)", 0xca8a04, 0.42, 0.36, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_a2", "Motor Armature (A2)", 0xca8a04, 0.42, 0.18, -0.29, 1, registry);

      const rheoGrp = new THREE.Group();
      rheoGrp.position.set(-0.36, 0.09, 0.17);
      // Detailed wirewound texture on tubular rheostat
      const coilTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
        ctx.fillStyle = '#14532d';
        ctx.fillRect(0, 0, w, h);
        // Porcelain & dense nichrome wire windings
        ctx.fillStyle = '#166534';
        ctx.fillRect(28, 0, w - 56, h);
        for (let x = 32; x < w - 32; x += 6) {
          ctx.fillStyle = x % 12 === 0 ? '#cbd5e1' : '#64748b';
          ctx.fillRect(x, 0, 3, h);
        }
        // Green enameled end collars
        ctx.fillStyle = '#15803d';
        ctx.fillRect(0, 0, 28, h);
        ctx.fillRect(w - 28, 0, 28, h);
      });
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.44, 24),
        new THREE.MeshStandardMaterial({ map: coilTex, roughness: 0.4, metalness: 0.35 })
      );
      tube.rotation.z = Math.PI / 2;
      tube.castShadow = true;
      rheoGrp.add(tube);

      // Cast-iron end brackets / feet
      [-0.22, 0.22].forEach(bx => {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.13), matMetalDark());
        bracket.position.set(bx, -0.02, 0);
        bracket.castShadow = true;
        rheoGrp.add(bracket);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.16), matMetalDark());
        foot.position.set(bx, -0.08, 0);
        rheoGrp.add(foot);
      });

      // Top chrome guide rod
      const guideRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 12), matChrome());
      guideRod.rotation.z = Math.PI / 2;
      guideRod.position.y = 0.085;
      rheoGrp.add(guideRod);

      // Sliding contact carriage + knurled bakelite knob
      const slider = new THREE.Group();
      slider.position.y = 0.085;
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.05), matMetalDark());
      slider.add(carriage);
      const sliderKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.04, 16), matMetalDark());
      sliderKnob.position.y = 0.035;
      slider.add(sliderKnob);
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.035, 0.02), matChrome());
      wiper.position.y = -0.025;
      slider.add(wiper);
      rheoGrp.add(slider);

      // External front binding-post mounts so terminals sit completely outside the rheostat body
      const postLeft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.06), matMetalDark());
      postLeft.position.set(-0.22, -0.05, 0.085);
      rheoGrp.add(postLeft);
      const postRight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.06), matMetalDark());
      postRight.position.set(0.22, -0.05, 0.085);
      rheoGrp.add(postRight);

      tagApparatus(rheoGrp, 1, "Field Rheostat (300 Ω / 1.5 A)", "Wirewound tubular rheostat with external binding posts & sliding contact");
      parentGroup.add(rheoGrp);
      addTerminal(parentGroup, "rheo_in", "Rheostat In", 0x2563eb, -0.58, 0.06, 0.27, 1, registry);
      addTerminal(parentGroup, "rheo_out", "Rheostat Out", 0x2563eb, -0.14, 0.06, 0.27, 1, registry);

      const motorRig = createBrakeDrumRig(1, "DC Shunt Motor + Brake Drum");
      motorRig.position.set(0.36, 0, 0.14);
      motorRig.scale.setScalar(0.76);
      parentGroup.add(motorRig);

      registry.setLiveVisuals = (sim, state) => {
        starterPivot.rotation.z = 0.6 - (Number(state.starter || 0) / 100) * 1.2;
        slider.position.x = -0.18 + (Number(state.rheostat || 0) / 100) * 0.36;
        registry.animatables.motorSpeed = sim.raw.N || 0;
        registry.animatables.pulley = motorRig.userData.pulley;
        const on = state.wired && state.power;
        dVL.setText(on ? '220 V' : 'OFF');
        dIa.setText(sim.raw.Ia ? `${sim.raw.Ia}` : '0.00');
        dIf.setText(sim.raw.If ? `${sim.raw.If}` : '0.00');
        dRPM.setText(sim.raw.N ? `${sim.raw.N}` : '0');
        const needles = motorRig.userData.springNeedles;
        needles[0].rotation.z = -((sim.raw.S1 || 0) / 20) * 4.2;
        needles[1].rotation.z = -((sim.raw.S2 || 0) / 20) * 4.2;
      };
    } else if (deskIndex === 2) {
      // DESK 3: SINGLE PHASE TRANSFORMER
      const panel = createBakelitePanel(2, "LOAD TEST ON 1-Φ TRANSFORMER", (ctx) => {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText("230V AC MCB", 145, 175);
        ctx.fillText("P1-P2          S1-S2", 680, 460);
      });
      panel.position.set(0, 0.39, -0.34);
      parentGroup.add(panel);

      const dV1 = createLiveDisplay(0.15, 0.08, '#ef4444', 'V1 (V)');
      dV1.mesh.position.set(-0.02, 0.59, -0.295);
      parentGroup.add(dV1.mesh);
      const dA1 = createLiveDisplay(0.15, 0.08, '#ef4444', 'I1 (A)');
      dA1.mesh.position.set(0.16, 0.59, -0.295);
      parentGroup.add(dA1.mesh);
      const dV2 = createLiveDisplay(0.15, 0.08, '#ef4444', 'V2 (V)');
      dV2.mesh.position.set(0.34, 0.59, -0.295);
      parentGroup.add(dV2.mesh);
      const dA2 = createLiveDisplay(0.15, 0.08, '#ef4444', 'I2 (A)');
      dA2.mesh.position.set(0.52, 0.59, -0.295);
      parentGroup.add(dA2.mesh);

      const variac = new THREE.Group();
      variac.position.set(-0.48, 0.12, 0.14);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 24), matMetalGrey());
      drum.castShadow = true;
      variac.add(drum);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20), matMetalDark());
      dial.position.y = 0.13;
      variac.add(dial);
      tagApparatus(variac, 2, "Auto Transformer (Variac)", "Range: 0-270V AC, 10A");
      parentGroup.add(variac);

      const watt = createAnalogMeter("WATTMETER (W)", "300V / 10A", 0x111827, 2, "Dynamometer Wattmeter");
      watt.position.set(0.02, 0.125, 0.16);
      parentGroup.add(watt);

      const loadBank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.24), matRedSteel());
      loadBank.position.set(0.48, 0.12, 0.15);
      loadBank.castShadow = true;
      tagApparatus(loadBank, 2, "Resistive Load Bank", "230V, 10A Step Load");
      parentGroup.add(loadBank);

      // 8 Load Indicator Bulbs on top of Load Bank
      const loadBulbs = [];
      for (let i = 0; i < 8; i++) {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.015, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0x334155 })
        );
        bulb.position.set(0.34 + i * 0.04, 0.25, 0.15);
        parentGroup.add(bulb);
        loadBulbs.push(bulb);
      }

      addTerminal(parentGroup, "ac_p", "230V AC (P)", 0xdc2626, -0.56, 0.18, -0.29, 2, registry);
      addTerminal(parentGroup, "icdp_p", "ICDP Switch (P)", 0xdc2626, -0.56, 0.45, -0.29, 2, registry);
      addTerminal(parentGroup, "variac_in", "Variac In", 0xdc2626, -0.56, 0.06, 0.28, 2, registry);
      addTerminal(parentGroup, "variac_out", "Variac Out", 0xea580c, -0.40, 0.06, 0.28, 2, registry);
      addTerminal(parentGroup, "v1_pos", "Voltmeter V1 (+)", 0xdc2626, -0.06, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "v1_neg", "Voltmeter V1 (−)", 0x1e293b, 0.02, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "amm1_in", "A1 (+)", 0xdc2626, 0.14, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "amm1_out", "A1 (−)", 0x1e293b, 0.22, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "watt_m", "Wattmeter (M)", 0xca8a04, -0.05, 0.04, 0.26, 2, registry);
      addTerminal(parentGroup, "watt_l", "Wattmeter (L)", 0xca8a04, 0.02, 0.04, 0.26, 2, registry);
      addTerminal(parentGroup, "watt_v", "Wattmeter (V)", 0x1e293b, 0.09, 0.04, 0.26, 2, registry);
      addTerminal(parentGroup, "tx_p1", "Transformer P1", 0xca8a04, 0.08, 0.34, -0.29, 2, registry);
      addTerminal(parentGroup, "tx_p2", "Transformer P2", 0x1e293b, 0.08, 0.18, -0.29, 2, registry);
      addTerminal(parentGroup, "tx_s1", "Transformer S1", 0x2563eb, 0.30, 0.34, -0.29, 2, registry);
      addTerminal(parentGroup, "tx_s2", "Transformer S2", 0x1e293b, 0.30, 0.18, -0.29, 2, registry);
      addTerminal(parentGroup, "v2_pos", "Voltmeter V2 (+)", 0x2563eb, 0.30, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "v2_neg", "Voltmeter V2 (−)", 0x1e293b, 0.38, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "amm2_in", "A2 (+)", 0x2563eb, 0.45, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "amm2_out", "A2 (−)", 0x1e293b, 0.53, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "load_in", "Load In", 0x2563eb, 0.38, 0.06, 0.28, 2, registry);
      addTerminal(parentGroup, "load_out", "Load Out", 0x1e293b, 0.56, 0.06, 0.28, 2, registry);

      registry.setLiveVisuals = (sim, state) => {
        dial.rotation.y = -(Number(state.variac || 0) / 230) * 4.5;
        const on = state.wired && state.power;
        const pi = sim.raw.Pi || 0;
        watt.userData.needlePivot.rotation.z = 0.55 - Math.min(1, pi / 1200) * 1.1;
        watt.userData.setDisplay(on ? `${pi.toFixed(0)} W` : '0 W');
        dV1.setText(on ? `${sim.raw.V1 || 0}` : 'OFF');
        dA1.setText(on ? `${sim.raw.I1 || 0}` : '0.00');
        dV2.setText(on ? `${sim.raw.V2 || 0}` : 'OFF');
        dA2.setText(on ? `${sim.raw.I2 || 0}` : '0.00');
        const activeSteps = on ? Number(state.loadSteps || 0) : 0;
        loadBulbs.forEach((b, i) => b.material.color.setHex(i < activeSteps ? 0xfacc15 : 0x334155));
      };
    } else if (deskIndex === 3) {
      // DESK 4: SINGLE-PHASE INDUCTION MOTOR
      const panel = createBakelitePanel(3, "1-Φ SQUIRREL CAGE INDUCTION MOTOR", (ctx) => {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText("230V 1Φ AC MCB", 150, 175);
      });
      panel.position.set(-0.08, 0.39, -0.34);
      parentGroup.add(panel);

      const dV = createLiveDisplay(0.16, 0.08, '#ef4444', 'VOLT (V)');
      dV.mesh.position.set(0.02, 0.59, -0.295);
      parentGroup.add(dV.mesh);
      const dI = createLiveDisplay(0.16, 0.08, '#ef4444', 'AMP (A)');
      dI.mesh.position.set(0.22, 0.59, -0.295);
      parentGroup.add(dI.mesh);
      const dRPM = createLiveDisplay(0.16, 0.08, '#38bdf8', 'RPM');
      dRPM.mesh.position.set(0.42, 0.59, -0.295);
      parentGroup.add(dRPM.mesh);

      const variac = new THREE.Group();
      variac.position.set(-0.50, 0.12, 0.16);
      variac.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 24), matMetalGrey()));
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 20), matMetalDark());
      dial.position.y = 0.13;
      variac.add(dial);
      tagApparatus(variac, 3, "Auto Transformer", "1-φ Variac 0-270V");
      parentGroup.add(variac);

      const watt = createAnalogMeter("WATTMETER (W)", "300V / 10A", 0x111827, 3, "UPF Wattmeter");
      watt.position.set(-0.14, 0.125, 0.16);
      parentGroup.add(watt);

      const motorRig = createBrakeDrumRig(3, "1-φ Squirrel Cage Induction Motor");
      motorRig.position.set(0.36, 0, 0.14);
      motorRig.scale.setScalar(0.76);
      parentGroup.add(motorRig);

      addTerminal(parentGroup, "ac_p", "230V AC (P)", 0xdc2626, -0.58, 0.18, -0.29, 3, registry);
      addTerminal(parentGroup, "icdp_p", "ICDP (P)", 0xdc2626, -0.58, 0.45, -0.29, 3, registry);
      addTerminal(parentGroup, "icdp_n", "Neutral (N)", 0x1e293b, -0.46, 0.18, -0.29, 3, registry);
      addTerminal(parentGroup, "variac_in", "Variac In", 0xdc2626, -0.58, 0.06, 0.30, 3, registry);
      addTerminal(parentGroup, "variac_out", "Variac Out", 0xea580c, -0.42, 0.06, 0.30, 3, registry);
      addTerminal(parentGroup, "volt_pos", "Voltmeter (+)", 0xdc2626, -0.02, 0.50, -0.29, 3, registry);
      addTerminal(parentGroup, "volt_neg", "Voltmeter (−)", 0x1e293b, 0.06, 0.50, -0.29, 3, registry);
      addTerminal(parentGroup, "amm_in", "Ammeter (+)", 0xdc2626, 0.24, 0.50, -0.29, 3, registry);
      addTerminal(parentGroup, "amm_out", "Ammeter (−)", 0x1e293b, 0.32, 0.50, -0.29, 3, registry);
      addTerminal(parentGroup, "watt_m", "Wattmeter (M)", 0xca8a04, -0.21, 0.04, 0.26, 3, registry);
      addTerminal(parentGroup, "watt_l", "Wattmeter (L)", 0xca8a04, -0.14, 0.04, 0.26, 3, registry);
      addTerminal(parentGroup, "watt_v", "Wattmeter (V)", 0x1e293b, -0.07, 0.04, 0.26, 3, registry);
      addTerminal(parentGroup, "motor_a1", "Motor (A1)", 0x2563eb, 0.36, 0.34, -0.29, 3, registry);
      addTerminal(parentGroup, "motor_a2", "Motor (A2)", 0x1e293b, 0.36, 0.18, -0.29, 3, registry);

      registry.setLiveVisuals = (sim, state) => {
        dial.rotation.y = -(Number(state.variac || 0) / 230) * 4.5;
        const on = state.wired && state.power;
        const pi = sim.raw.Pi || 0;
        watt.userData.needlePivot.rotation.z = 0.55 - Math.min(1, pi / 1400) * 1.1;
        watt.userData.setDisplay(on ? `${pi.toFixed(0)} W` : '0 W');
        dV.setText(on ? `${state.variac}` : 'OFF');
        dI.setText(sim.raw.I ? `${sim.raw.I}` : '0.00');
        dRPM.setText(sim.raw.N ? `${sim.raw.N}` : '0');
        registry.animatables.motorSpeed = sim.raw.N || 0;
        registry.animatables.pulley = motorRig.userData.pulley;
        const needles = motorRig.userData.springNeedles;
        needles[0].rotation.z = -((sim.raw.S1 || 0) / 20) * 4.2;
        needles[1].rotation.z = -((sim.raw.S2 || 0) / 20) * 4.2;
      };
    } else if (deskIndex === 4) {
      // DESK 5: PN JUNCTION DIODE
      const rps = createRPS(4, "DC SUPPLY (0-30)V");
      rps.position.set(-0.46, 0.14, -0.24);
      parentGroup.add(rps);
      addTerminal(parentGroup, "rps_pos", "RPS (+)", 0xdc2626, -0.34, 0.06, -0.06, 4, registry);
      addTerminal(parentGroup, "rps_neg", "RPS (−)", 0x1e293b, -0.26, 0.06, -0.06, 4, registry);

      const amm = createAnalogMeter("DIODE mA/µA", "0-100mA / µA", 0x1e293b, 4, "Clear-cased MC Ammeter");
      amm.position.set(0.06, 0.125, -0.24);
      parentGroup.add(amm);
      addTerminal(parentGroup, "amm_pos", "Ammeter (+)", 0xdc2626, 0.01, 0.04, -0.14, 4, registry);
      addTerminal(parentGroup, "amm_neg", "Ammeter (−)", 0x1e293b, 0.11, 0.04, -0.14, 4, registry);

      const volt = createAnalogMeter("DIODE V", "0-1V / 0-30V", 0x1e293b, 4, "Clear-cased MC Voltmeter");
      volt.position.set(0.42, 0.125, -0.24);
      parentGroup.add(volt);
      addTerminal(parentGroup, "volt_pos", "Voltmeter (+)", 0x16a34a, 0.37, 0.04, -0.14, 4, registry);
      addTerminal(parentGroup, "volt_neg", "Voltmeter (−)", 0x1e293b, 0.47, 0.04, -0.14, 4, registry);

      const bb = createBreadboard(4);
      bb.position.set(0.06, 0.015, 0.15);
      parentGroup.add(bb);

      const res = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 12), new THREE.MeshStandardMaterial({ color: 0xd6b88d }));
      res.rotation.z = Math.PI / 2;
      res.position.set(-0.08, 0.045, 0.15);
      tagApparatus(res, 4, "1 kΩ Resistor", "Current limiting resistor");
      parentGroup.add(res);
      addTerminal(parentGroup, "r1k_in", "1kΩ In", 0xdc2626, -0.14, 0.04, 0.15, 4, registry);
      addTerminal(parentGroup, "r1k_out", "1kΩ Out", 0xea580c, -0.02, 0.04, 0.15, 4, registry);

      const diodeGrp = new THREE.Group();
      diodeGrp.position.set(0.14, 0.045, 0.15);
      const diodeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 12), matMetalDark());
      diodeBody.rotation.z = Math.PI / 2;
      diodeGrp.add(diodeBody);
      const cathodeBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.014, 12), matChrome());
      cathodeBand.rotation.z = Math.PI / 2;
      cathodeBand.position.x = 0.02;
      diodeGrp.add(cathodeBand);
      tagApparatus(diodeGrp, 4, "PN Junction Diode (1N4007)", "Silicon Rectifier Diode (silver band = Cathode)");
      parentGroup.add(diodeGrp);
      addTerminal(parentGroup, "diode_a", "Diode Anode (+)", 0xea580c, 0.08, 0.04, 0.15, 4, registry);
      addTerminal(parentGroup, "diode_k", "Diode Cathode (−)", 0x2563eb, 0.20, 0.04, 0.15, 4, registry);

      registry.setLiveVisuals = (sim, state) => {
        const on = state.wired && state.power;
        rps.userData.setDisplay(on ? `${Number(state.voltage || 0).toFixed(1)} V` : 'OFF');
        rps.userData.knob.rotation.z = -(Number(state.voltage || 0) / 30) * 4.2;
        const isFwd = state.bias === "Forward Bias";
        diodeGrp.rotation.y = isFwd ? 0 : Math.PI;
        const idAbs = Math.abs(sim.raw.Id || 0);
        const vdAbs = Math.abs(sim.raw.Vd || 0);
        amm.userData.needlePivot.rotation.z = 0.55 - Math.min(1, idAbs / 30) * 1.1;
        volt.userData.needlePivot.rotation.z = 0.55 - Math.min(1, vdAbs / (isFwd ? 1 : 30)) * 1.1;
        amm.userData.setDisplay(on ? (isFwd ? `${idAbs.toFixed(2)} mA` : `${(idAbs * 100).toFixed(1)} µA`) : '0.00');
        volt.userData.setDisplay(on ? `${vdAbs.toFixed(2)} V` : '0.00 V');
      };
    } else if (deskIndex === 5) {
      // DESK 6: LVDT
      const consoleBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.16, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
      );
      consoleBox.position.set(0, 0.08, 0.02);
      consoleBox.castShadow = true;
      tagApparatus(consoleBox, 5, "ET-LVDT Trainer Kit", "Blue PCB Trainer with Oscillator, Amplifier, Rectifier & 4-Digit LED");
      parentGroup.add(consoleBox);

      const tex = makeCanvasTexture(640, 380, (ctx, w, h) => {
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText("ET-LVDT TRAINER", 24, 34);
        ctx.font = '16px sans-serif';
        ctx.fillText("OSCILLATOR      LVDT      AMPLIFIER      RECTIFIER", 40, 125);
      });
      const topFace = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.55), new THREE.MeshBasicMaterial({ map: tex }));
      topFace.rotation.x = -Math.PI / 2;
      topFace.position.set(0, 0.161, 0.02);
      parentGroup.add(topFace);

      // Live 4-Digit Red LED Display on top of LVDT Trainer
      const lvdtDisp = createLiveDisplay(0.28, 0.11, '#ef4444', 'OUTPUT (mV)');
      lvdtDisp.mesh.rotation.x = -Math.PI / 2;
      lvdtDisp.mesh.position.set(0.14, 0.164, -0.15);
      parentGroup.add(lvdtDisp.mesh);

      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.28, 20), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
      coil.rotation.z = Math.PI / 2;
      coil.position.set(-0.20, 0.19, 0.18);
      tagApparatus(coil, 5, "LVDT Sensor Coil", "Primary & Dual Differential Secondary");
      parentGroup.add(coil);

      const coreRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 14), matChrome());
      coreRod.rotation.z = Math.PI / 2;
      coreRod.position.set(0.06, 0.19, 0.18);
      tagApparatus(coreRod, 5, "Micrometer Screw Gauge", "±10 mm Core Displacement");
      parentGroup.add(coreRod);

      addTerminal(parentGroup, "osc_out", "Oscillator Out", 0xca8a04, -0.26, 0.17, 0.02, 5, registry);
      addTerminal(parentGroup, "lvdt_pri", "LVDT Primary", 0xca8a04, -0.14, 0.17, 0.02, 5, registry);
      addTerminal(parentGroup, "lvdt_sec", "LVDT Secondary", 0xdc2626, 0.02, 0.17, 0.02, 5, registry);
      addTerminal(parentGroup, "amp_in", "Amplifier In", 0xdc2626, 0.14, 0.17, 0.02, 5, registry);
      addTerminal(parentGroup, "amp_gnd", "Amp GND", 0x1e293b, 0.14, 0.17, 0.10, 5, registry);
      addTerminal(parentGroup, "rect_gnd", "Rectifier GND", 0x1e293b, 0.28, 0.17, 0.10, 5, registry);
      addTerminal(parentGroup, "rect_out", "Rectifier Out", 0x2563eb, 0.36, 0.17, 0.02, 5, registry);
      addTerminal(parentGroup, "disp_in", "Display (+)", 0x2563eb, 0.36, 0.17, -0.10, 5, registry);

      registry.setLiveVisuals = (sim, state) => {
        coreRod.position.x = 0.06 + (Number(state.displacement || 0) / 10) * 0.07;
        const on = state.wired && state.power;
        const v = sim.raw.vout || 0;
        lvdtDisp.setText(on ? `${v > 0 ? '+' : ''}${v.toFixed(1)}` : 'OFF');
      };
    } else if (deskIndex === 6) {
      // DESK 7: RTD PT-100
      const consoleBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.18, 0.50),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
      );
      consoleBox.position.set(-0.14, 0.09, 0.02);
      consoleBox.castShadow = true;
      tagApparatus(consoleBox, 6, "RTD PT-100 Transducer Module", "Black Trainer Console with Wheatstone Bridge & Display");
      parentGroup.add(consoleBox);

      const topFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.46),
        new THREE.MeshBasicMaterial({
          map: makeCanvasTexture(512, 320, (ctx, w, h) => {
            ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.strokeRect(8, 8, w - 16, h - 16);
            ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 22px sans-serif';
            ctx.fillText("RTD PT-100 TRANSDUCER", 24, 38);
          })
        })
      );
      topFace.rotation.x = -Math.PI / 2;
      topFace.position.set(-0.14, 0.181, 0.02);
      parentGroup.add(topFace);

      // Live 3D Temperature & Resistance Displays on RTD Module
      const rtdTempDisp = createLiveDisplay(0.24, 0.11, '#ef4444', 'TEMP (°C)');
      rtdTempDisp.mesh.rotation.x = -Math.PI / 2;
      rtdTempDisp.mesh.position.set(-0.27, 0.184, -0.05);
      parentGroup.add(rtdTempDisp.mesh);

      const rtdResDisp = createLiveDisplay(0.24, 0.11, '#38bdf8', 'RTD (Ω)');
      rtdResDisp.mesh.rotation.x = -Math.PI / 2;
      rtdResDisp.mesh.position.set(0.01, 0.184, -0.05);
      parentGroup.add(rtdResDisp.mesh);

      const beaker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.26, 24),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.6, roughness: 0.1 })
      );
      beaker.position.set(0.42, 0.13, 0.05);
      tagApparatus(beaker, 6, "Heated Water Bath", "Electric Water Bath (30-100 °C)");
      parentGroup.add(beaker);

      const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 12), matChrome());
      probe.position.set(0.42, 0.22, 0.05);
      tagApparatus(probe, 6, "PT-100 Sensor Probe", "Platinum RTD (100 Ω at 0 °C)");
      parentGroup.add(probe);

      addTerminal(parentGroup, "rtd_probe_1", "PT-100 (White)", 0xe2e8f0, 0.30, 0.26, 0.05, 6, registry);
      addTerminal(parentGroup, "rtd_probe_2", "PT-100 (Red)", 0xdc2626, 0.34, 0.26, 0.09, 6, registry);
      addTerminal(parentGroup, "mod_in1", "Bridge In 1", 0xe2e8f0, -0.34, 0.19, 0.14, 6, registry);
      addTerminal(parentGroup, "mod_in2", "Bridge In 2", 0xdc2626, -0.24, 0.19, 0.14, 6, registry);
      addTerminal(parentGroup, "mod_out_pos", "Amp Out (+)", 0xca8a04, -0.02, 0.19, 0.14, 6, registry);
      addTerminal(parentGroup, "mod_out_neg", "Amp Out (−)", 0x1e293b, 0.06, 0.19, 0.14, 6, registry);
      addTerminal(parentGroup, "disp_pos", "Display (+)", 0xca8a04, 0.14, 0.19, -0.06, 6, registry);
      addTerminal(parentGroup, "disp_neg", "Display (−)", 0x1e293b, 0.20, 0.19, -0.06, 6, registry);

      registry.setLiveVisuals = (sim, state) => {
        const t = Number(state.temp || 30);
        const on = state.wired && state.power;
        const heat = on ? (t - 30) / 70 : 0;
        beaker.material.color.setRGB(0.72 + heat * 0.28, 0.9 - heat * 0.45, 0.99 - heat * 0.7);
        rtdTempDisp.setText(on ? `${t.toFixed(1)} °C` : 'OFF');
        rtdResDisp.setText(on ? `${(sim.raw.R || 111.55).toFixed(1)} Ω` : '---');
      };
    } else {
      // DESK 8: THERMISTOR
      const abron = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.34, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
      );
      abron.position.set(-0.16, 0.17, -0.08);
      abron.castShadow = true;
      tagApparatus(abron, 7, "Abron Thermistor Trainer", "Temperature Measurement by Thermistor with Zero/Gain & Heater");
      parentGroup.add(abron);

      const tex = makeCanvasTexture(512, 260, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#dc2626'; ctx.font = 'bold 18px sans-serif';
        ctx.fillText("TEMPERATURE MEASUREMENT BY THERMISTOR", 45, 28);
        ctx.fillStyle = '#334155'; ctx.font = '14px sans-serif';
        ctx.fillText("POWER ON   HEATER ON        GLASS THERMOMETER", 28, 210);
      });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.31), new THREE.MeshBasicMaterial({ map: tex }));
      front.position.set(-0.16, 0.17, 0.102);
      parentGroup.add(front);

      const thTempDisp = createLiveDisplay(0.22, 0.09, '#ef4444', 'TEMP (°C)');
      thTempDisp.mesh.position.set(-0.02, 0.24, 0.105);
      parentGroup.add(thTempDisp.mesh);

      const thResDisp = createLiveDisplay(0.20, 0.08, '#38bdf8', 'Rt (kΩ)');
      thResDisp.mesh.position.set(-0.26, 0.24, 0.105);
      parentGroup.add(thResDisp.mesh);

      // Rising red mercury column in glass thermometer slot
      const mercury = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.015, 0.01),
        new THREE.MeshBasicMaterial({ color: 0xdc2626 })
      );
      mercury.position.set(-0.16, 0.055, 0.106);
      parentGroup.add(mercury);

      const bath = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.24, 24),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, transparent: true, opacity: 0.65, roughness: 0.15 })
      );
      bath.position.set(0.42, 0.12, 0.08);
      tagApparatus(bath, 7, "Oven / Water Bath", "Heated Bath with Glass Thermometer");
      parentGroup.add(bath);

      const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 12), matMetalDark());
      probe.position.set(0.42, 0.20, 0.08);
      tagApparatus(probe, 7, "NTC Thermistor Probe", "10 kΩ at 25 °C");
      parentGroup.add(probe);

      addTerminal(parentGroup, "th_probe_1", "Thermistor Lead 1", 0xdc2626, 0.30, 0.24, 0.08, 7, registry);
      addTerminal(parentGroup, "th_probe_2", "Thermistor Lead 2", 0x1e293b, 0.34, 0.24, 0.12, 7, registry);
      addTerminal(parentGroup, "br_a", "Bridge (A)", 0xca8a04, -0.34, 0.16, 0.11, 7, registry);
      addTerminal(parentGroup, "br_c", "Bridge (C)", 0x1e293b, -0.34, 0.09, 0.11, 7, registry);
      addTerminal(parentGroup, "br_b", "Bridge (B)", 0xca8a04, -0.22, 0.13, 0.11, 7, registry);
      addTerminal(parentGroup, "diff_in", "Diff Amp In", 0xca8a04, -0.10, 0.13, 0.11, 7, registry);
      addTerminal(parentGroup, "amp_out", "Analog Output", 0xdc2626, 0.08, 0.16, 0.11, 7, registry);
      addTerminal(parentGroup, "disp_in", "7-Seg Display In", 0x2563eb, 0.08, 0.24, 0.11, 7, registry);

      registry.setLiveVisuals = (sim, state) => {
        const t = Number(state.temp || 30);
        const on = state.wired && state.power;
        const heat = on ? (t - 30) / 70 : 0;
        bath.material.color.setRGB(0.98, 0.88 - heat * 0.45, 0.54 - heat * 0.35);
        thTempDisp.setText(on ? `${t.toFixed(1)} °C` : 'OFF');
        thResDisp.setText(on ? `${(sim.raw.Rk || 8.25).toFixed(2)} kΩ` : '---');
        mercury.scale.x = 0.25 + heat * 0.75;
      };
    }

    return registry;
  }

  return { buildDeskApparatus };
})();
