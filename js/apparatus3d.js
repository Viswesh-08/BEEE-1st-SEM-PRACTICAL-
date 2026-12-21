/* Procedural 3D Apparatus Builders for all 8 BEEE Experiments */
window.Apparatus3D = (function () {
  // Helper: Create crisp CanvasTexture for panels, dials, breadboards, and meters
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

  // Shared materials
  const matMetalGrey = () => new THREE.MeshStandardMaterial({ color: 0x7c8591, metalness: 0.65, roughness: 0.35 });
  const matMetalDark = () => new THREE.MeshStandardMaterial({ color: 0x262b33, metalness: 0.7, roughness: 0.4 });
  const matRedSteel = () => new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.35, roughness: 0.4 });
  const matBakelite = () => new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.55, metalness: 0.08 });
  const matChrome = () => new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.9, roughness: 0.15 });

  // Add a clickable terminal banana socket to a parent group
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

    // Pulsing highlight ring (hidden until active/recommended)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.038, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    ring.position.z = 0.016;
    grp.add(ring);

    grp.userData = {
      type: 'terminal',
      deskIndex,
      terminalId: id,
      label,
      ring,
      colorHex
    };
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

  // Reusable Analog Meter Box (Ammeter / Voltmeter / Wattmeter)
  function createAnalogMeter(title, scaleText, colorCase, deskIndex, spec) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.16),
      new THREE.MeshStandardMaterial({ color: colorCase, roughness: 0.45, metalness: 0.1 })
    );
    body.castShadow = true;
    grp.add(body);

    const dialTex = makeCanvasTexture(256, 200, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.78, 86, Math.PI * 1.18, Math.PI * 1.82);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let i = 0; i <= 10; i++) {
        const ang = Math.PI * 1.18 + (i / 10) * (Math.PI * 0.64);
        const x1 = w / 2 + Math.cos(ang) * 76;
        const y1 = h * 0.78 + Math.sin(ang) * 76;
        const x2 = w / 2 + Math.cos(ang) * 88;
        const y2 = h * 0.78 + Math.sin(ang) * 88;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 118);
      ctx.font = '18px monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText(scaleText, w / 2, 152);
    });

    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.19, 0.14),
      new THREE.MeshBasicMaterial({ map: dialTex })
    );
    face.position.set(0, 0.025, 0.081);
    grp.add(face);

    // Moving needle pivot
    const pivot = new THREE.Group();
    pivot.position.set(0, -0.02, 0.084);
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.005, 0.075, 0.004),
      new THREE.MeshBasicMaterial({ color: 0xdc2626 })
    );
    needle.position.y = 0.037;
    pivot.add(needle);
    pivot.rotation.z = 0.55; // zero position (left)
    grp.add(pivot);
    grp.userData.needlePivot = pivot;

    tagApparatus(grp, deskIndex, title, spec);
    return grp;
  }

  // Reusable 840-Tie Breadboard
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

  // Reusable DC Regulated Power Supply (0-30V)
  function createRPS(deskIndex, title = "DC REGULATED POWER SUPPLY (0-30V)") {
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
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(28, 52, 130, 56);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 34px monospace';
      ctx.fillText("00.0 V", 93, 92);
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText("VOLTAGE ADJ", 265, 165);
    });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.26), new THREE.MeshBasicMaterial({ map: tex }));
    front.position.z = 0.161;
    grp.add(front);

    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 20), matMetalDark());
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.09, -0.01, 0.175);
    grp.add(knob);
    grp.userData.knob = knob;

    tagApparatus(grp, deskIndex, "DC Regulated Power Supply", "Range: (0-30)V DC, Current limited");
    return grp;
  }

  // Reusable Brake Drum Dynamometer with dual Spring Balances (inspired by image copy.png)
  function createBrakeDrumRig(deskIndex, motorLabel) {
    const grp = new THREE.Group();

    // Baseplate
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.56), matRedSteel());
    base.position.y = 0.02;
    base.castShadow = true;
    grp.add(base);

    // Ribbed Motor Body
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 24), matMetalGrey());
    motor.rotation.x = Math.PI / 2;
    motor.position.set(0, 0.22, -0.04);
    motor.castShadow = true;
    grp.add(motor);

    // Red-rimmed Brake Drum Pulley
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

    // Red Steel Frame (2 Uprights + Top Crossbar)
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.06), matRedSteel());
    leftPost.position.set(-0.24, 0.34, 0.20);
    grp.add(leftPost);
    const rightPost = leftPost.clone();
    rightPost.position.x = 0.24;
    grp.add(rightPost);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.08), matRedSteel());
    topBar.position.set(0, 0.65, 0.20);
    grp.add(topBar);

    // Two Top Handwheels + Circular Spring Balances S1 & S2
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
    });

    tagApparatus(grp, deskIndex, motorLabel, "Brake Drum Dynamometer with Dual Spring Balances S1, S2 & Handwheels");
    return grp;
  }

  // Reusable Vertical Bakelite Test Panel (inspired by image.png, image copy 2.png, image copy 3.png)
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

  // Build apparatus for each of the 8 Desks
  function buildDeskApparatus(deskIndex, parentGroup) {
    const registry = {
      terminals: {},
      animatables: {},
      setLiveVisuals: null
    };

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

      // 3 Color-Banded Resistors on Breadboard (330Ω, 220Ω, 220Ω)
      const rSpecs = [
        { pos: [-0.14, 0.045, 0.08], name: "330 Ω Resistor", inId: "r330_in", outId: "r330_out" },
        { pos: [0.06, 0.045, 0.04], name: "220 Ω Resistor (1)", inId: "r220a_in", outId: "r220a_out" },
        { pos: [0.06, 0.045, 0.22], name: "220 Ω Resistor (2)", inId: "r220b_in", outId: "r220b_out" }
      ];
      rSpecs.forEach(rs => {
        const res = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.08, 12),
          new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.5 })
        );
        res.rotation.z = Math.PI / 2;
        res.position.set(...rs.pos);
        parentGroup.add(res);
        tagApparatus(res, 0, rs.name, "Carbon Film Resistor (0.5W)");
        addTerminal(parentGroup, rs.inId, `${rs.name} In`, 0xca8a04, rs.pos[0] - 0.06, 0.04, rs.pos[2], 0, registry);
        addTerminal(parentGroup, rs.outId, `${rs.name} Out`, 0xca8a04, rs.pos[0] + 0.06, 0.04, rs.pos[2], 0, registry);
      });
      addTerminal(parentGroup, "node_a", "Junction Node A", 0x2563eb, -0.02, 0.04, 0.14, 0, registry);

      // 3 MC Ammeters (0-50mA)
      const ammPositions = [[-0.08, 0.12, -0.26], [0.22, 0.12, -0.26], [0.52, 0.12, -0.26]];
      const ammeters = ammPositions.map((p, i) => {
        const m = createAnalogMeter(`I${i + 1} (mA)`, "0 - 50 mA MC", 0x1e293b, 0, "Moving Coil Ammeter (0-50)mA");
        m.position.set(...p);
        parentGroup.add(m);
        addTerminal(parentGroup, `amm${i + 1}_pos`, `Ammeter I${i + 1} (+)`, 0xdc2626, p[0] - 0.05, 0.04, p[2] + 0.10, 0, registry);
        addTerminal(parentGroup, `amm${i + 1}_neg`, `Ammeter I${i + 1} (−)`, 0x1e293b, p[0] + 0.05, 0.04, p[2] + 0.10, 0, registry);
        return m;
      });

      registry.setLiveVisuals = (sim, state) => {
        const maxV = state.mode === "KCL (Current Law)" ? 50 : 30;
        [sim.raw.m1, sim.raw.m2, sim.raw.m3].forEach((val, idx) => {
          const norm = Math.min(1, (val || 0) / maxV);
          ammeters[idx].userData.needlePivot.rotation.z = 0.55 - norm * 1.1;
        });
        rps.userData.knob.rotation.z = -(Number(state.voltage || 0) / 30) * 4.2;
      };
    } else if (deskIndex === 1) {
      // DESK 2: DC SHUNT MOTOR (matching image.png + image copy.png)
      const panel = createBakelitePanel(1, "DC SHUNT MOTOR", (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText("DC 220V MCB", 140, 175);
        ctx.fillText("3-POINT STARTER", 360, 130);
        ctx.fillText("+ V - (0-500V)", 565, 190);
        ctx.fillText("+ A - (0-20A)", 715, 190);
        ctx.fillText("+ A - (0-2A)", 865, 190);
        ctx.fillText("L     A     F", 340, 470);
        // Field & Armature symbols
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(880, 380, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.font = 'bold 30px sans-serif'; ctx.fillText("M", 880, 391);
        ctx.font = '18px monospace'; ctx.fillText("Z - ZZ (Field)", 680, 460);
      });
      panel.position.set(-0.08, 0.39, -0.34);
      parentGroup.add(panel);

      // Starter Handle
      const starterPivot = new THREE.Group();
      starterPivot.position.set(-0.28, 0.42, -0.29);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), matRedSteel());
      handle.position.y = 0.06;
      starterPivot.add(handle);
      starterPivot.rotation.z = 0.6;
      parentGroup.add(starterPivot);

      // Panel Terminals
      addTerminal(parentGroup, "dc_pos", "220V DC (+)", 0xdc2626, -0.58, 0.18, -0.29, 1, registry);
      addTerminal(parentGroup, "mcb_pos", "MCB (+)", 0xdc2626, -0.58, 0.48, -0.29, 1, registry);
      addTerminal(parentGroup, "mcb_neg", "Supply (−)", 0x1e293b, -0.48, 0.18, -0.29, 1, registry);
      addTerminal(parentGroup, "starter_l", "Starter (L)", 0xdc2626, -0.36, 0.14, -0.29, 1, registry);
      addTerminal(parentGroup, "starter_a", "Starter (A)", 0xca8a04, -0.28, 0.14, -0.29, 1, registry);
      addTerminal(parentGroup, "starter_f", "Starter (F)", 0x2563eb, -0.20, 0.14, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_a_pos", "Armature Ammeter (+)", 0xdc2626, 0.10, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_a_neg", "Armature Ammeter (−)", 0x1e293b, 0.18, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_f_pos", "Field Ammeter (+)", 0xdc2626, 0.30, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "amm_f_neg", "Field Ammeter (−)", 0x1e293b, 0.38, 0.50, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_f1", "Motor Field (F1)", 0x2563eb, 0.16, 0.36, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_f2", "Motor Field (F2)", 0x2563eb, 0.16, 0.18, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_a1", "Motor Armature (A1)", 0xca8a04, 0.42, 0.36, -0.29, 1, registry);
      addTerminal(parentGroup, "motor_a2", "Motor Armature (A2)", 0xca8a04, 0.42, 0.18, -0.29, 1, registry);

      // Green Tubular Field Rheostat in front left
      const rheoGrp = new THREE.Group();
      rheoGrp.position.set(-0.36, 0.08, 0.18);
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.46, 20),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 })
      );
      tube.rotation.z = Math.PI / 2;
      rheoGrp.add(tube);
      const slider = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.07), matMetalDark());
      slider.position.y = 0.07;
      rheoGrp.add(slider);
      tagApparatus(rheoGrp, 1, "Field Rheostat (300 Ω / 1.5 A)", "Wirewound tubular rheostat");
      parentGroup.add(rheoGrp);
      addTerminal(parentGroup, "rheo_in", "Rheostat In", 0x2563eb, -0.56, 0.06, 0.18, 1, registry);
      addTerminal(parentGroup, "rheo_out", "Rheostat Out", 0x2563eb, -0.16, 0.06, 0.18, 1, registry);

      // Brake Drum DC Shunt Motor on right
      const motorRig = createBrakeDrumRig(1, "DC Shunt Motor + Brake Drum");
      motorRig.position.set(0.36, 0, 0.14);
      motorRig.scale.setScalar(0.76);
      parentGroup.add(motorRig);

      registry.setLiveVisuals = (sim, state) => {
        starterPivot.rotation.z = 0.6 - (Number(state.starter || 0) / 100) * 1.2;
        slider.position.x = -0.18 + (Number(state.rheostat || 0) / 100) * 0.36;
        registry.animatables.motorSpeed = sim.raw.N || 0;
        registry.animatables.pulley = motorRig.userData.pulley;
      };
    } else if (deskIndex === 2) {
      // DESK 3: SINGLE PHASE TRANSFORMER (matching image copy 2.png)
      const panel = createBakelitePanel(2, "LOAD TEST ON 1-Φ TRANSFORMER", (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText("230V AC MCB", 145, 175);
        ctx.fillText("V1 (0-500V)", 510, 175);
        ctx.fillText("A1 (0-20A)", 640, 175);
        ctx.fillText("V2 (0-500V)", 770, 175);
        ctx.fillText("A2 (0-20A)", 900, 175);
        ctx.fillText("P1-P2          S1-S2", 680, 460);
      });
      panel.position.set(0, 0.39, -0.34);
      parentGroup.add(panel);

      // Auto Transformer (Variac) on left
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

      // Analog Wattmeter in center
      const watt = createAnalogMeter("WATTMETER (W)", "300V / 10A", 0x111827, 2, "Dynamometer Wattmeter");
      watt.position.set(0.02, 0.12, 0.16);
      parentGroup.add(watt);

      // Resistive Load Bank on right
      const loadBank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.24), matRedSteel());
      loadBank.position.set(0.48, 0.12, 0.15);
      loadBank.castShadow = true;
      tagApparatus(loadBank, 2, "Resistive Load Bank", "230V, 10A Step Load");
      parentGroup.add(loadBank);

      // Terminals
      addTerminal(parentGroup, "ac_p", "230V AC (P)", 0xdc2626, -0.56, 0.18, -0.29, 2, registry);
      addTerminal(parentGroup, "icdp_p", "ICDP Switch (P)", 0xdc2626, -0.56, 0.45, -0.29, 2, registry);
      addTerminal(parentGroup, "variac_in", "Variac In", 0xdc2626, -0.56, 0.06, 0.28, 2, registry);
      addTerminal(parentGroup, "variac_out", "Variac Out", 0xea580c, -0.40, 0.06, 0.28, 2, registry);
      addTerminal(parentGroup, "amm1_in", "A1 (+)", 0xdc2626, 0.14, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "amm1_out", "A1 (−)", 0x1e293b, 0.22, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "watt_m", "Wattmeter (M)", 0xca8a04, -0.05, 0.04, 0.26, 2, registry);
      addTerminal(parentGroup, "watt_l", "Wattmeter (L)", 0xca8a04, 0.02, 0.04, 0.26, 2, registry);
      addTerminal(parentGroup, "watt_v", "Wattmeter (V)", 0x1e293b, 0.09, 0.04, 0.26, 2, registry);
      addTerminal(parentGroup, "tx_p1", "Transformer P1", 0xca8a04, 0.08, 0.34, -0.29, 2, registry);
      addTerminal(parentGroup, "tx_p2", "Transformer P2", 0x1e293b, 0.08, 0.18, -0.29, 2, registry);
      addTerminal(parentGroup, "tx_s1", "Transformer S1", 0x2563eb, 0.30, 0.34, -0.29, 2, registry);
      addTerminal(parentGroup, "tx_s2", "Transformer S2", 0x1e293b, 0.30, 0.18, -0.29, 2, registry);
      addTerminal(parentGroup, "amm2_in", "A2 (+)", 0x2563eb, 0.45, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "amm2_out", "A2 (−)", 0x1e293b, 0.53, 0.50, -0.29, 2, registry);
      addTerminal(parentGroup, "load_in", "Load In", 0x2563eb, 0.38, 0.06, 0.28, 2, registry);
      addTerminal(parentGroup, "load_out", "Load Out", 0x1e293b, 0.56, 0.06, 0.28, 2, registry);

      registry.setLiveVisuals = (sim, state) => {
        dial.rotation.y = -(Number(state.variac || 0) / 230) * 4.5;
        const normW = Math.min(1, (sim.raw.Pi || 0) / 1200);
        watt.userData.needlePivot.rotation.z = 0.55 - normW * 1.1;
      };
    } else if (deskIndex === 3) {
      // DESK 4: SINGLE-PHASE SQUIRREL CAGE INDUCTION MOTOR
      const panel = createBakelitePanel(3, "1-Φ SQUIRREL CAGE INDUCTION MOTOR", (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText("230V 1Φ AC MCB", 150, 175);
        ctx.fillText("VOLTMETER (0-300V)", 530, 175);
        ctx.fillText("AMMETER (0-10A)", 760, 175);
      });
      panel.position.set(-0.08, 0.39, -0.34);
      parentGroup.add(panel);

      const variac = new THREE.Group();
      variac.position.set(-0.50, 0.12, 0.16);
      variac.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 24), matMetalGrey()));
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 20), matMetalDark());
      dial.position.y = 0.13;
      variac.add(dial);
      tagApparatus(variac, 3, "Auto Transformer", "1-φ Variac 0-270V");
      parentGroup.add(variac);

      const watt = createAnalogMeter("WATTMETER (W)", "300V / 10A", 0x111827, 3, "UPF Wattmeter");
      watt.position.set(-0.14, 0.12, 0.16);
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
      addTerminal(parentGroup, "amm_in", "Ammeter (+)", 0xdc2626, 0.24, 0.50, -0.29, 3, registry);
      addTerminal(parentGroup, "amm_out", "Ammeter (−)", 0x1e293b, 0.32, 0.50, -0.29, 3, registry);
      addTerminal(parentGroup, "watt_m", "Wattmeter (M)", 0xca8a04, -0.21, 0.04, 0.26, 3, registry);
      addTerminal(parentGroup, "watt_l", "Wattmeter (L)", 0xca8a04, -0.14, 0.04, 0.26, 3, registry);
      addTerminal(parentGroup, "watt_v", "Wattmeter (V)", 0x1e293b, -0.07, 0.04, 0.26, 3, registry);
      addTerminal(parentGroup, "motor_a1", "Motor (A1)", 0x2563eb, 0.36, 0.34, -0.29, 3, registry);
      addTerminal(parentGroup, "motor_a2", "Motor (A2)", 0x1e293b, 0.36, 0.18, -0.29, 3, registry);

      registry.setLiveVisuals = (sim, state) => {
        dial.rotation.y = -(Number(state.variac || 0) / 230) * 4.5;
        const normW = Math.min(1, (sim.raw.Pi || 0) / 1400);
        watt.userData.needlePivot.rotation.z = 0.55 - normW * 1.1;
        registry.animatables.motorSpeed = sim.raw.N || 0;
        registry.animatables.pulley = motorRig.userData.pulley;
      };
    } else if (deskIndex === 4) {
      // DESK 5: PN JUNCTION DIODE (matching image copy 4.png)
      const rps = createRPS(4, "DC SUPPLY (0-30)V");
      rps.position.set(-0.46, 0.14, -0.24);
      parentGroup.add(rps);
      addTerminal(parentGroup, "rps_pos", "RPS (+)", 0xdc2626, -0.34, 0.06, -0.06, 4, registry);
      addTerminal(parentGroup, "rps_neg", "RPS (−)", 0x1e293b, -0.26, 0.06, -0.06, 4, registry);

      const amm = createAnalogMeter("DIODE mA", "0-100mA / µA", 0x1e293b, 4, "Clear-cased MC Ammeter");
      amm.position.set(0.06, 0.12, -0.24);
      parentGroup.add(amm);
      addTerminal(parentGroup, "amm_pos", "Ammeter (+)", 0xdc2626, 0.01, 0.04, -0.14, 4, registry);
      addTerminal(parentGroup, "amm_neg", "Ammeter (−)", 0x1e293b, 0.11, 0.04, -0.14, 4, registry);

      const volt = createAnalogMeter("DIODE V", "0-1V / 0-30V", 0x1e293b, 4, "Clear-cased MC Voltmeter");
      volt.position.set(0.42, 0.12, -0.24);
      parentGroup.add(volt);
      addTerminal(parentGroup, "volt_pos", "Voltmeter (+)", 0x16a34a, 0.37, 0.04, -0.14, 4, registry);
      addTerminal(parentGroup, "volt_neg", "Voltmeter (−)", 0x1e293b, 0.47, 0.04, -0.14, 4, registry);

      const bb = createBreadboard(4);
      bb.position.set(0.06, 0.015, 0.15);
      parentGroup.add(bb);

      // 1kΩ Resistor + 1N4007 Diode
      const res = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 12), new THREE.MeshStandardMaterial({ color: 0xd6b88d }));
      res.rotation.z = Math.PI / 2;
      res.position.set(-0.08, 0.045, 0.15);
      tagApparatus(res, 4, "1 kΩ Resistor", "Current limiting resistor");
      parentGroup.add(res);
      addTerminal(parentGroup, "r1k_in", "1kΩ In", 0xdc2626, -0.14, 0.04, 0.15, 4, registry);
      addTerminal(parentGroup, "r1k_out", "1kΩ Out", 0xea580c, -0.02, 0.04, 0.15, 4, registry);

      const diode = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 12), matMetalDark());
      diode.rotation.z = Math.PI / 2;
      diode.position.set(0.14, 0.045, 0.15);
      tagApparatus(diode, 4, "PN Junction Diode (1N4007)", "Silicon Rectifier Diode");
      parentGroup.add(diode);
      addTerminal(parentGroup, "diode_a", "Diode Anode (+)", 0xea580c, 0.08, 0.04, 0.15, 4, registry);
      addTerminal(parentGroup, "diode_k", "Diode Cathode (−)", 0x2563eb, 0.20, 0.04, 0.15, 4, registry);

      registry.setLiveVisuals = (sim, state) => {
        const normI = Math.min(1, Math.abs(sim.raw.Id || 0) / 30);
        const normV = Math.min(1, Math.abs(sim.raw.Vd || 0) / (state.bias === "Forward Bias" ? 1 : 30));
        amm.userData.needlePivot.rotation.z = 0.55 - normI * 1.1;
        volt.userData.needlePivot.rotation.z = 0.55 - normV * 1.1;
        rps.userData.knob.rotation.z = -(Number(state.voltage || 0) / 30) * 4.2;
      };
    } else if (deskIndex === 5) {
      // DESK 6: LVDT (matching image copy 5.png)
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
        ctx.fillText("OSCILLATOR      LVDT      AMPLIFIER      RECTIFIER", 40, 120);
        ctx.fillStyle = '#111827';
        ctx.fillRect(340, 42, 160, 52);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 30px monospace';
        ctx.fillText("000.0", 362, 78);
      });
      const topFace = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.55), new THREE.MeshBasicMaterial({ map: tex }));
      topFace.rotation.x = -Math.PI / 2;
      topFace.position.set(0, 0.161, 0.02);
      parentGroup.add(topFace);

      // White Cylindrical LVDT Coil + Moving Iron Core & Micrometer
      const coil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.28, 20),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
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
      };
    } else if (deskIndex === 6) {
      // DESK 7: RTD PT-100 (matching image copy 6.png)
      const consoleBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.18, 0.50),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
      );
      consoleBox.position.set(-0.14, 0.09, 0.02);
      consoleBox.castShadow = true;
      tagApparatus(consoleBox, 6, "RTD PT-100 Transducer Module", "Black Trainer Console with Wheatstone Bridge & Display");
      parentGroup.add(consoleBox);

      // Heated Water Bath Beaker + PT-100 Probe on right
      const beaker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.26, 24),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 })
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
        const heat = state.power ? (t - 30) / 70 : 0;
        beaker.material.color.setRGB(0.72 + heat * 0.25, 0.9 - heat * 0.3, 0.99 - heat * 0.45);
      };
    } else {
      // DESK 8: THERMISTOR (matching image copy 7.png)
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
        ctx.fillStyle = '#0f172a'; ctx.fillRect(320, 50, 150, 56);
        ctx.fillStyle = '#ef4444'; ctx.font = 'bold 34px monospace';
        ctx.fillText("30.0", 346, 90);
        ctx.fillStyle = '#334155'; ctx.font = '14px sans-serif';
        ctx.fillText("POWER ON   HEATER ON", 28, 220);
      });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.31), new THREE.MeshBasicMaterial({ map: tex }));
      front.position.set(-0.16, 0.17, 0.102);
      parentGroup.add(front);

      const bath = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.24, 24),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, transparent: true, opacity: 0.6, roughness: 0.15 })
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
        const heat = state.power ? (t - 30) / 70 : 0;
        bath.material.color.setRGB(0.98, 0.88 - heat * 0.45, 0.54 - heat * 0.35);
      };
    }

    return registry;
  }

  return { buildDeskApparatus };
})();
