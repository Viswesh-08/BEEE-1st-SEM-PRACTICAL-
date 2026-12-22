/* 3D Classroom Scene, 8 Workbenches, Camera Controller & Catenary Wire Builder */
window.LabScene = (function () {
  let scene, camera, renderer, controls, raycaster, mouse;
  const deskGroups = [];
  const deskRegistries = [];
  const wireGroups = []; // per-desk wire container
  let activeDeskIndex = null;
  let camAnim = null;
  let hoveredObj = null;
  let pointerDownPos = { x: 0, y: 0 };

  const callbacks = {
    onDeskSelect: null,
    onTerminalClick: null,
    onApparatusClick: null,
    onHoverChange: null
  };

  const CLASSROOM_CAM = { pos: new THREE.Vector3(0, 5.4, 9.2), target: new THREE.Vector3(0, 0.7, 0.2) };

  function init(canvas, cbs) {
    Object.assign(callbacks, cbs);
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdce4ec);
    scene.fog = new THREE.Fog(0xdce4ec, 14, 28);

    camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.05, 60);
    camera.position.copy(CLASSROOM_CAM.pos);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 0.45;
    controls.maxDistance = 16;
    controls.target.copy(CLASSROOM_CAM.target);

    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    buildLighting();
    buildClassroomShell();
    buildEightWorkbenches();

    window.addEventListener('resize', onResize);
    canvas.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onClick);

    animate();
  }

  function buildLighting() {
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.75);
    scene.add(hemi);

    const dir1 = new THREE.DirectionalLight(0xfffbeb, 0.85);
    dir1.position.set(4, 8, 5);
    dir1.castShadow = true;
    dir1.shadow.mapSize.set(2048, 2048);
    dir1.shadow.camera.near = 1;
    dir1.shadow.camera.far = 22;
    dir1.shadow.camera.left = -8;
    dir1.shadow.camera.right = 8;
    dir1.shadow.camera.top = 8;
    dir1.shadow.camera.bottom = -8;
    scene.add(dir1);

    const fill = new THREE.DirectionalLight(0xe0f2fe, 0.35);
    fill.position.set(-5, 5, -4);
    scene.add(fill);
  }

  function buildClassroomShell() {
    // Tiled Laboratory Floor
    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = 256; tileCanvas.height = 256;
    const ctx = tileCanvas.getContext('2d');
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.strokeRect(128, 0, 128, 128);
    ctx.strokeRect(0, 128, 128, 128);
    ctx.strokeRect(128, 128, 128, 128);
    const floorTex = new THREE.CanvasTexture(tileCanvas);
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(10, 8);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 16),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Back Wall + Side Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 5.5), wallMat);
    backWall.position.set(0, 2.75, -5.8);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.5), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-9.5, 2.75, 0);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.5), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(9.5, 2.75, 0);
    scene.add(rightWall);

    // Chalkboard / Whiteboard at front of classroom
    const boardCanvas = document.createElement('canvas');
    boardCanvas.width = 1024; boardCanvas.height = 360;
    const bctx = boardCanvas.getContext('2d');
    bctx.fillStyle = '#14532d';
    bctx.fillRect(0, 0, 1024, 360);
    bctx.strokeStyle = '#92400e';
    bctx.lineWidth = 16;
    bctx.strokeRect(0, 0, 1024, 360);
    bctx.fillStyle = '#f8fafc';
    bctx.font = 'bold 40px sans-serif';
    bctx.textAlign = 'center';
    bctx.fillText('EE23133 — BEEE PRACTICAL LABORATORY', 512, 86);
    bctx.font = '24px monospace';
    bctx.fillStyle = '#fde047';
    bctx.fillText('8 WORKBENCHES  |  WIRE CIRCUITS  |  RECORD READINGS  |  PLOT GRAPHS', 512, 146);
    bctx.font = '22px sans-serif';
    bctx.fillStyle = '#e2e8f0';
    bctx.fillText('Click any desk in the room to enter & perform the practical experiment', 512, 230);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.9, 0.08),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(boardCanvas), roughness: 0.6 })
    );
    board.position.set(0, 2.6, -5.73);
    scene.add(board);

    // Ceiling fluorescent light fixtures
    [-3.5, 3.5].forEach(x => {
      [-2.2, 2.2].forEach(z => {
        const fix = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.06, 0.28),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        fix.position.set(x, 4.9, z);
        scene.add(fix);
      });
    });
  }

  function buildEightWorkbenches() {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc29564, roughness: 0.62 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.45 });
    const stoolMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

    // 2 rows x 4 columns
    const cols = [-4.2, -1.4, 1.4, 4.2];
    const rows = [-2.2, 1.8];

    window.LAB_EXPERIMENTS.forEach((exp, idx) => {
      const r = Math.floor(idx / 4);
      const c = idx % 4;
      const dx = cols[c];
      const dz = rows[r];

      const deskGroup = new THREE.Group();
      deskGroup.position.set(dx, 0, dz);

      // Oak Tabletop (1.8m x 1.05m, top at y = 0.80)
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 1.05), woodMat);
      top.position.y = 0.77;
      top.castShadow = true;
      top.receiveShadow = true;
      top.userData = { type: 'desk', deskIndex: idx, name: `Desk ${exp.number}: ${exp.shortTitle}` };
      deskGroup.add(top);

      // 4 Steel Legs
      [[-0.82, -0.45], [0.82, -0.45], [-0.82, 0.45], [0.82, 0.45]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), legMat);
        leg.position.set(lx, 0.37, lz);
        leg.castShadow = true;
        deskGroup.add(leg);
      });

      // Lab Stool in front
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 18), stoolMat);
      seat.position.set(0, 0.50, 0.78);
      seat.castShadow = true;
      deskGroup.add(seat);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.48, 12), legMat);
      stem.position.set(0, 0.25, 0.78);
      deskGroup.add(stem);

      // Front Nameplate Placard (EXP 01 .. EXP 08)
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 360; pCanvas.height = 90;
      const pctx = pCanvas.getContext('2d');
      pctx.fillStyle = '#0f172a';
      pctx.fillRect(0, 0, 360, 90);
      pctx.strokeStyle = '#38bdf8';
      pctx.lineWidth = 4;
      pctx.strokeRect(4, 4, 352, 82);
      pctx.fillStyle = '#38bdf8';
      pctx.font = 'bold 20px monospace';
      pctx.textAlign = 'center';
      pctx.fillText(`DESK 0${exp.number}`, 180, 32);
      pctx.fillStyle = '#f8fafc';
      pctx.font = 'bold 22px sans-serif';
      pctx.fillText(exp.shortTitle, 180, 68);

      const placard = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.14, 0.02),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pCanvas) })
      );
      placard.position.set(0, 0.67, 0.53);
      placard.userData = { type: 'desk', deskIndex: idx, name: `Desk ${exp.number}: ${exp.shortTitle}` };
      deskGroup.add(placard);

      // Apparatus Surface Group (origin at tabletop y = 0.80)
      const surfaceGroup = new THREE.Group();
      surfaceGroup.position.y = 0.80;
      deskGroup.add(surfaceGroup);

      const registry = window.Apparatus3D.buildDeskApparatus(idx, surfaceGroup);
      deskRegistries.push(registry);

      const wiresContainer = new THREE.Group();
      surfaceGroup.add(wiresContainer);
      wireGroups.push(wiresContainer);

      scene.add(deskGroup);
      deskGroups.push(deskGroup);
    });
  }

  function flyTo(pos, target) {
    camAnim = {
      startPos: camera.position.clone(),
      endPos: pos.clone(),
      startTarget: controls.target.clone(),
      endTarget: target.clone(),
      progress: 0
    };
  }

  function enterClassroomView() {
    activeDeskIndex = null;
    flyTo(CLASSROOM_CAM.pos, CLASSROOM_CAM.target);
  }

  function focusDesk(deskIndex, corner = 'front') {
    activeDeskIndex = deskIndex;
    const dPos = deskGroups[deskIndex].position;
    const target = new THREE.Vector3(dPos.x, 1.02, dPos.z);
    let offset = new THREE.Vector3(0, 0.92, 1.65);
    if (corner === 'left') offset.set(-1.35, 0.78, 1.15);
    else if (corner === 'right') offset.set(1.35, 0.78, 1.15);
    else if (corner === 'top') offset.set(0, 1.62, 0.45);
    flyTo(dPos.clone().add(offset), target);
  }

  function focusApparatusObject(obj) {
    const worldPos = new THREE.Vector3();
    obj.getWorldPosition(worldPos);
    flyTo(worldPos.clone().add(new THREE.Vector3(0, 0.42, 0.75)), worldPos);
  }

  // Draw realistic 3D catenary wire between two terminal groups on a desk
  function renderWires(deskIndex, connectedPairs) {
    const container = wireGroups[deskIndex];
    while (container.children.length > 0) {
      container.remove(container.children[0]);
    }
    const reg = deskRegistries[deskIndex];
    connectedPairs.forEach(pair => {
      const tA = reg.terminals[pair.from];
      const tB = reg.terminals[pair.to];
      if (!tA || !tB) return;

      const pA = tA.position.clone();
      const pB = tB.position.clone();
      const mid = pA.clone().lerp(pB, 0.5);
      mid.y += 0.14 + Math.min(0.18, pA.distanceTo(pB) * 0.22);
      mid.z += 0.08;

      const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
      const geom = new THREE.TubeGeometry(curve, 22, 0.0065, 8, false);
      const mat = new THREE.MeshStandardMaterial({ color: pair.color, roughness: 0.45, metalness: 0.1 });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.castShadow = true;
      container.add(mesh);
    });
  }

  function highlightRecommendedTerminals(deskIndex, nextPair, selectedTerminalId) {
    const reg = deskRegistries[deskIndex];
    Object.values(reg.terminals).forEach(t => {
      const id = t.userData.terminalId;
      const ring = t.userData.ring;
      if (id === selectedTerminalId) {
        ring.material.color.setHex(0x22c55e);
        ring.material.opacity = 0.95;
      } else if (nextPair && (id === nextPair.from || id === nextPair.to)) {
        ring.material.color.setHex(0x38bdf8);
        ring.material.opacity = 0.85;
      } else {
        ring.material.opacity = 0;
      }
    });
  }

  function updateLiveDeskVisuals(deskIndex, sim, state) {
    const reg = deskRegistries[deskIndex];
    if (reg && reg.setLiveVisuals) {
      reg.setLiveVisuals(sim, state);
    }
  }

  function getInteractiveHit(clientX, clientY) {
    mouse.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(scene.children, true);

    // Inside a desk: prioritize terminal sockets over apparatus bodies so wiring never misses
    if (activeDeskIndex !== null) {
      for (let i = 0; i < hits.length; i++) {
        let obj = hits[i].object;
        while (obj) {
          if (obj.userData && obj.userData.type === 'terminal' && obj.userData.deskIndex === activeDeskIndex) {
            return obj;
          }
          obj = obj.parent;
        }
      }
    }

    for (let i = 0; i < hits.length; i++) {
      let obj = hits[i].object;
      while (obj) {
        if (obj.userData && obj.userData.type) {
          return obj;
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  function onMouseMove(e) {
    const hit = getInteractiveHit(e.clientX, e.clientY);
    if (hit !== hoveredObj) {
      hoveredObj = hit;
      if (callbacks.onHoverChange) {
        callbacks.onHoverChange(hit, e.clientX, e.clientY);
      }
    } else if (hit && callbacks.onHoverChange) {
      callbacks.onHoverChange(hit, e.clientX, e.clientY);
    }
  }

  function onClick(e) {
    // Ignore clicks that were actually camera orbit drags
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const hit = getInteractiveHit(e.clientX, e.clientY);
    if (!hit) return;
    const ud = hit.userData;
    if (activeDeskIndex === null) {
      if (ud.deskIndex !== undefined && callbacks.onDeskSelect) {
        callbacks.onDeskSelect(ud.deskIndex);
      }
    } else {
      if (ud.type === 'terminal' && ud.deskIndex === activeDeskIndex && callbacks.onTerminalClick) {
        callbacks.onTerminalClick(ud.terminalId, ud.label);
      } else if (ud.type === 'apparatus' && ud.deskIndex === activeDeskIndex && callbacks.onApparatusClick) {
        callbacks.onApparatusClick(hit, ud.name, ud.spec);
      }
    }
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate() {
    requestAnimationFrame(animate);

    if (camAnim) {
      camAnim.progress = Math.min(1, camAnim.progress + 0.05);
      const t = 1 - Math.pow(1 - camAnim.progress, 3);
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
      if (camAnim.progress >= 1) camAnim = null;
    }

    // Spin motor pulleys in real time when running!
    deskRegistries.forEach(reg => {
      if (reg.animatables && reg.animatables.pulley && reg.animatables.motorSpeed > 0) {
        reg.animatables.pulley.rotation.z -= (reg.animatables.motorSpeed / 1500) * 0.22;
      }
    });

    controls.update();
    renderer.render(scene, camera);
  }

  return {
    init,
    enterClassroomView,
    focusDesk,
    focusApparatusObject,
    renderWires,
    highlightRecommendedTerminals,
    updateLiveDeskVisuals
  };
})();
