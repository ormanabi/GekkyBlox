// BloxVerse Core 3D Engine: Renderer, Wedge/OBB Physics, R6 Controller, Combat, Tycoon, AI & BloxScript VM
(function () {
  function createWedgeGeometry() {
    // Unit wedge: x in [-0.5, 0.5], y in [-0.5, 0.5], z in [-0.5, 0.5]
    // Low edge at z = -0.5 (y = -0.5), High face at z = +0.5 (y = -0.5..+0.5)
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array([
      // Bottom (y = -0.5)
      -0.5, -0.5, -0.5,  0.5, -0.5, -0.5,  0.5, -0.5,  0.5,
      -0.5, -0.5, -0.5,  0.5, -0.5,  0.5, -0.5, -0.5,  0.5,
      // Back vertical wall (z = +0.5)
      -0.5, -0.5,  0.5,  0.5, -0.5,  0.5,  0.5,  0.5,  0.5,
      -0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5,  0.5,  0.5,
      // Sloped top: (-0.5,-0.5,-0.5) -> (0.5,0.5,0.5) -> (0.5,-0.5,-0.5)
      -0.5, -0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5, -0.5,
      -0.5, -0.5, -0.5, -0.5,  0.5,  0.5,  0.5,  0.5,  0.5,
      // Left triangle (x = -0.5)
      -0.5, -0.5, -0.5, -0.5, -0.5,  0.5, -0.5,  0.5,  0.5,
      // Right triangle (x = +0.5)
       0.5, -0.5, -0.5,  0.5,  0.5,  0.5,  0.5, -0.5,  0.5
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function makeBillboardLabel(text, bgColor = 'rgba(15,23,42,0.85)', textColor = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 80;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(10, 10, 364, 60, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = 'bold 24px Segoe UI, sans-serif';
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 192, 41);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(5.6, 1.18, 1);
    return sp;
  }

  class BloxEngine {
    constructor(containerEl) {
      this.container = containerEl;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.2, 1200);
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.container.appendChild(this.renderer.domElement);

      this.wedgeGeo = createWedgeGeometry();
      this.boxGeo = new THREE.BoxGeometry(1, 1, 1);
      this.sphereGeo = new THREE.SphereGeometry(0.5, 22, 16);
      this.cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 22);

      // Lights
      this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
      this.scene.add(this.hemiLight);

      this.sunLight = new THREE.DirectionalLight(0xffffff, 1.35);
      this.sunLight.position.set(85, 145, 75);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      const d = 110;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.camera.near = 10;
      this.sunLight.shadow.camera.far = 360;
      this.sunLight.shadow.bias = -0.0006;
      this.scene.add(this.sunLight);
      this.scene.add(this.sunLight.target);

      this.worldGroup = new THREE.Group();
      this.dynamicGroup = new THREE.Group();
      this.fxGroup = new THREE.Group();
      this.skyDecorGroup = new THREE.Group();
      this.scene.add(this.skyDecorGroup, this.worldGroup, this.dynamicGroup, this.fxGroup);

      // Runtime state
      this.mode = 'idle'; // 'idle' | 'play' | 'studio_edit' | 'studio_play'
      this.worldData = null;
      this.partRuntime = new Map(); // id -> { data, mesh, basePos, baseRot, hiddenByTycoon, fadeState, scriptHooks, npc, nextbot, dropperTimer, prevPos }
      this.unlockedTycoonTags = new Set();
      this.ores = [];
      this.projectiles = [];
      this.particles = [];

      // Player state
      this.player = {
        rig: null,
        pos: new THREE.Vector3(0, 6, 0),
        vel: new THREE.Vector3(0, 0, 0),
        spawnPos: new THREE.Vector3(0, 6, 0),
        onGround: false,
        groundPart: null,
        hp: 100,
        maxHp: 100,
        deadTimer: 0,
        coins: 0,
        score: 0,
        stage: 1,
        survivalTime: 0,
        tools: [],
        equippedIdx: -1,
        toolCooldown: 0,
        btoolsBuildMode: 'place',
        yaw: 0,
        pitch: 0.32,
        camDist: 16,
        shiftLock: false,
        victoryReached: false
      };

      // Input state
      this.keys = {};
      this.rmbDown = false;
      this.onLog = null;
      this.onHudUpdate = null;
      this.onToast = null;
      this.customFrameHook = null;

      this._bindInputs();
      this.clock = new THREE.Clock();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    log(msg, level = 'info') {
      if (this.onLog) this.onLog(msg, level);
    }

    toast(msg) {
      if (this.onToast) this.onToast(msg);
    }

    _bindInputs() {
      window.addEventListener('resize', () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
        this.keys[e.code] = true;

        if (this.isPlaying()) {
          if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
            if (!e.repeat) {
              this.player.shiftLock = !this.player.shiftLock;
              const ch = document.getElementById('shiftlock-crosshair');
              if (ch) ch.classList.toggle('hidden', !this.player.shiftLock);
              if (this.player.shiftLock) {
                this.renderer.domElement.requestPointerLock?.();
              } else if (document.pointerLockElement) {
                document.exitPointerLock?.();
              }
            }
          }
          if (e.code === 'KeyR' && !e.ctrlKey) {
            this.killPlayer('Karakter sıfırlandı!');
          }
          if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
            const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
            this.equipToolSlot(idx);
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      const dom = this.renderer.domElement;
      dom.addEventListener('contextmenu', (e) => e.preventDefault());
      dom.addEventListener('mousedown', (e) => {
        window.SFX?.init();
        if (e.button === 2) {
          this.rmbDown = true;
        } else if (e.button === 0 && this.isPlaying()) {
          this._handlePlayClick(e);
        }
      });
      window.addEventListener('mouseup', (e) => {
        if (e.button === 2) this.rmbDown = false;
      });
      window.addEventListener('mousemove', (e) => {
        if (!this.isPlaying()) return;
        if (this.rmbDown || document.pointerLockElement === dom || this.player.shiftLock) {
          this.player.yaw -= e.movementX * 0.0045;
          this.player.pitch = THREE.MathUtils.clamp(this.player.pitch + e.movementY * 0.0038, -1.05, 1.35);
        }
      });
      dom.addEventListener('wheel', (e) => {
        if (!this.isPlaying()) return;
        this.player.camDist = THREE.MathUtils.clamp(this.player.camDist + (e.deltaY > 0 ? 2.2 : -2.2), 0, 48);
      }, { passive: true });
    }

    isPlaying() {
      return this.mode === 'play' || this.mode === 'studio_play';
    }

    applySky(skyMode = 'day') {
      while (this.skyDecorGroup.children.length) {
        this.skyDecorGroup.remove(this.skyDecorGroup.children[0]);
      }
      if (skyMode === 'night') {
        this.scene.background = new THREE.Color('#070b19');
        this.scene.fog = new THREE.FogExp2('#070b19', 0.0028);
        this.hemiLight.intensity = 0.38;
        this.sunLight.intensity = 0.55;
        this.sunLight.color.set('#93c5fd');
        // Stars
        const starVerts = [];
        for (let i = 0; i < 450; i++) {
          const r = 420;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI * 0.48;
          starVerts.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) + 40, r * Math.sin(phi) * Math.sin(theta));
        }
        const sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
        this.skyDecorGroup.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2 })));
      } else if (skyMode === 'sunset') {
        this.scene.background = new THREE.Color('#fb7185');
        this.scene.fog = new THREE.FogExp2('#fda4af', 0.0022);
        this.hemiLight.intensity = 0.78;
        this.sunLight.intensity = 1.25;
        this.sunLight.color.set('#fde047');
      } else if (skyMode === 'backrooms') {
        this.scene.background = new THREE.Color('#2d2612');
        this.scene.fog = new THREE.FogExp2('#2d2612', 0.011);
        this.hemiLight.intensity = 0.72;
        this.sunLight.intensity = 0.65;
        this.sunLight.color.set('#fef08a');
      } else {
        // Classic bright Roblox day sky + blocky clouds
        this.scene.background = new THREE.Color('#60a5fa');
        this.scene.fog = new THREE.FogExp2('#93c5fd', 0.0016);
        this.hemiLight.intensity = 0.92;
        this.sunLight.intensity = 1.38;
        this.sunLight.color.set('#ffffff');
        const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
        for (let i = 0; i < 18; i++) {
          const cloud = new THREE.Mesh(this.boxGeo, cloudMat);
          cloud.scale.set(28 + (i % 4) * 14, 4.5, 18 + (i % 3) * 10);
          cloud.position.set((i * 73 % 480) - 240, 125 + (i % 3) * 14, ((i * 131) % 480) - 240);
          this.skyDecorGroup.add(cloud);
        }
      }
    }

    clearScene() {
      while (this.worldGroup.children.length) this.worldGroup.remove(this.worldGroup.children[0]);
      while (this.dynamicGroup.children.length) this.dynamicGroup.remove(this.dynamicGroup.children[0]);
      while (this.fxGroup.children.length) this.fxGroup.remove(this.fxGroup.children[0]);
      this.partRuntime.clear();
      this.unlockedTycoonTags.clear();
      this.ores = [];
      this.projectiles = [];
      this.particles = [];
      this.player.rig = null;
    }

    loadWorld(worldJson, mode = 'play') {
      this.clearScene();
      this.worldData = JSON.parse(JSON.stringify(worldJson));
      this.mode = mode;
      this.applySky(this.worldData.meta?.sky || 'day');

      for (const pData of this.worldData.parts) {
        this.addPartToScene(pData);
      }

      if (this.isPlaying()) {
        this._initPlaySession();
      } else {
        // In Studio Edit mode, show tycoon-locked parts slightly translucent so the creator can edit them!
        for (const rt of this.partRuntime.values()) {
          rt.mesh.visible = true;
        }
      }
    }

    createMeshForPart(pData) {
      let geo = this.boxGeo;
      if (pData.shape === 'Sphere') geo = this.sphereGeo;
      else if (pData.shape === 'Cylinder') geo = this.cylGeo;
      else if (pData.shape === 'Wedge') geo = this.wedgeGeo;

      if (pData.behavior === 'Nextbot') {
        const group = new THREE.Group();
        const tex = window.BloxTextures.getNextbotTexture(pData.params?.variant || 'obunga');
        const plane = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
        );
        group.add(plane);
        group.position.fromArray(pData.position);
        group.scale.set(pData.size[0] || 5, pData.size[1] || 8, 1);
        group.userData.partId = pData.id;
        return group;
      }

      if (pData.behavior === 'NPC') {
        const container = new THREE.Group();
        const botRig = window.BloxAvatar.createR6Character({
          name: pData.params?.name || 'Gladyatör Bot',
          headColor: '#fde047',
          torsoColor: pData.params?.torsoColor || pData.color || '#dc2626',
          armColor: '#fde047',
          legColor: '#1e293b',
          face: 'angry',
          hat: 'valkyrie',
          tagColor: '#fca5a5'
        }, true);
        botRig.setTool('sword');
        // Offset rig so center aligns with part position (height 5)
        botRig.root.position.y = -2.5;
        container.add(botRig.root);
        container.position.fromArray(pData.position);
        container.userData.partId = pData.id;
        container.userData.botRig = botRig;
        return container;
      }

      const mat = window.BloxTextures.createPartMaterial(pData);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.fromArray(pData.position);
      mesh.scale.fromArray(pData.size);
      mesh.rotation.set(
        THREE.MathUtils.degToRad(pData.rotation?.[0] || 0),
        THREE.MathUtils.degToRad(pData.rotation?.[1] || 0),
        THREE.MathUtils.degToRad(pData.rotation?.[2] || 0)
      );
      mesh.castShadow = pData.transparency < 0.5;
      mesh.receiveShadow = true;
      mesh.userData.partId = pData.id;

      if (pData.behavior === 'TycoonButton' && pData.params?.title) {
        const lbl = makeBillboardLabel(pData.params.title, 'rgba(15,23,42,0.88)', '#fde047');
        lbl.position.set(0, 3.6 / Math.max(0.2, pData.size[1]), 0);
        lbl.scale.set(5.6 / Math.max(0.5, pData.size[0]), 1.18 / Math.max(0.2, pData.size[1]), 1);
        mesh.add(lbl);
      } else if (pData.behavior === 'Victory') {
        const lbl = makeBillboardLabel('🏆 ZAFER KUPASI 🏆', 'rgba(234,179,8,0.92)', '#0f172a');
        lbl.position.set(0, 1.0, 0);
        lbl.scale.set(1.8, 0.32, 1);
        mesh.add(lbl);
      } else if (pData.behavior === 'ToolGiver' && pData.params?.tool) {
        const names = { sword: '⚔️ Kılıç Al', rocket: '🚀 Roketatar Al', coil: '⚡ Hız Yayı Al', btools: '🔨 BTools Al' };
        const lbl = makeBillboardLabel(names[pData.params.tool] || 'Eşya Al', 'rgba(2,132,199,0.9)', '#ffffff');
        lbl.position.set(0, 3.5, 0);
        lbl.scale.set(1.2, 1.5, 1);
        mesh.add(lbl);
      }

      return mesh;
    }

    addPartToScene(pData) {
      const mesh = this.createMeshForPart(pData);
      this.worldGroup.add(mesh);
      const rt = {
        data: pData,
        mesh,
        basePos: new THREE.Vector3().fromArray(pData.position),
        baseRot: new THREE.Euler(
          THREE.MathUtils.degToRad(pData.rotation?.[0] || 0),
          THREE.MathUtils.degToRad(pData.rotation?.[1] || 0),
          THREE.MathUtils.degToRad(pData.rotation?.[2] || 0)
        ),
        prevPos: new THREE.Vector3().fromArray(pData.position),
        vel: new THREE.Vector3(),
        fadeState: 'solid',
        fadeTimer: 0,
        dropperTimer: 0.6,
        touchCooldown: 0,
        scriptHooks: null,
        npcState: pData.behavior === 'NPC' ? {
          hp: pData.params?.hp || 100,
          maxHp: pData.params?.hp || 100,
          velY: 0,
          atkCooldown: 0,
          deadTimer: 0
        } : null
      };
      this.partRuntime.set(pData.id, rt);
      return rt;
    }

    rebuildPartMesh(partId) {
      const rt = this.partRuntime.get(partId);
      if (!rt) return null;
      this.worldGroup.remove(rt.mesh);
      rt.mesh = this.createMeshForPart(rt.data);
      rt.basePos.fromArray(rt.data.position);
      rt.baseRot.set(
        THREE.MathUtils.degToRad(rt.data.rotation?.[0] || 0),
        THREE.MathUtils.degToRad(rt.data.rotation?.[1] || 0),
        THREE.MathUtils.degToRad(rt.data.rotation?.[2] || 0)
      );
      this.worldGroup.add(rt.mesh);
      return rt.mesh;
    }

    removePart(partId) {
      const rt = this.partRuntime.get(partId);
      if (!rt) return;
      this.worldGroup.remove(rt.mesh);
      this.partRuntime.delete(partId);
      if (this.worldData) {
        this.worldData.parts = this.worldData.parts.filter(x => x.id !== partId);
      }
    }

    _initPlaySession() {
      // Find SpawnLocation
      let spawn = new THREE.Vector3(0, 6, 0);
      for (const rt of this.partRuntime.values()) {
        if (rt.data.behavior === 'SpawnLocation') {
          spawn.set(rt.data.position[0], rt.data.position[1] + rt.data.size[1] * 0.5 + 0.5, rt.data.position[2]);
          break;
        }
      }
      this.player.spawnPos.copy(spawn);
      this.player.pos.copy(spawn);
      this.player.vel.set(0, 0, 0);
      this.player.hp = 100;
      this.player.deadTimer = 0;
      this.player.coins = 0;
      this.player.score = 0;
      this.player.stage = 1;
      this.player.survivalTime = 0;
      this.player.victoryReached = false;
      this.player.shiftLock = false;
      const eco = window.BloxAvatar.loadEconomy ? window.BloxAvatar.loadEconomy() : { equippedGears: [] };
      const mergedTools = [...(this.worldData.meta?.starterTools || [])];
      (eco.equippedGears || []).forEach(g => {
        if (!mergedTools.includes(g)) mergedTools.push(g);
      });
      this.player.tools = mergedTools;
      this.player.equippedIdx = this.player.tools.length > 0 ? 0 : -1;
      this.player.trailTimer = 0;

      const ch = document.getElementById('shiftlock-crosshair');
      if (ch) ch.classList.add('hidden');

      // Build Player R6 Character
      const avatarCfg = window.BloxAvatar.loadAvatarConfig();
      this.player.rig = window.BloxAvatar.createR6Character(avatarCfg, true);
      this.player.rig.root.position.copy(this.player.pos);
      if (this.player.equippedIdx >= 0) {
        this.player.rig.setTool(this.player.tools[this.player.equippedIdx]);
      }
      this.dynamicGroup.add(this.player.rig.root);

      // Initialize Tycoon Visibility
      this.unlockedTycoonTags.clear();
      this._refreshTycoonVisibility();

      // Compile BloxScripts
      for (const rt of this.partRuntime.values()) {
        if (rt.data.script && rt.data.script.trim()) {
          this._compileScriptForPart(rt);
        }
      }

      if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData.meta);
    }

    _refreshTycoonVisibility() {
      for (const rt of this.partRuntime.values()) {
        const tag = rt.data.params?.tycoonTag;
        if (tag) {
          const unlocked = this.unlockedTycoonTags.has(tag);
          rt.mesh.visible = unlocked;
          rt.hiddenByTycoon = !unlocked;
        } else {
          rt.hiddenByTycoon = false;
        }
      }
    }

    _compileScriptForPart(rt) {
      const engine = this;
      const partApi = {
        get name() { return rt.data.name; },
        get position() { return { x: rt.mesh.position.x, y: rt.mesh.position.y, z: rt.mesh.position.z }; },
        setPosition(x, y, z) { rt.mesh.position.set(x, y, z); },
        move(dx, dy, dz) { rt.mesh.position.x += dx; rt.mesh.position.y += dy; rt.mesh.position.z += dz; },
        rotate(rx, ry, rz) {
          rt.mesh.rotation.x += THREE.MathUtils.degToRad(rx);
          rt.mesh.rotation.y += THREE.MathUtils.degToRad(ry);
          rt.mesh.rotation.z += THREE.MathUtils.degToRad(rz);
        },
        setColor(hex) {
          rt.data.color = hex;
          const m = rt.mesh.material;
          if (Array.isArray(m)) m.forEach(sub => sub.color?.set(hex));
          else {
            m?.color?.set(hex);
            if (m?.emissive && (rt.data.material === 'Neon' || rt.data.material === 'Lava')) m.emissive.set(hex);
          }
        },
        setTransparency(t) {
          rt.data.transparency = t;
          const m = rt.mesh.material;
          const mats = Array.isArray(m) ? m : [m];
          mats.forEach(sub => { if (sub) { sub.transparent = t > 0; sub.opacity = 1 - t; } });
        },
        destroy() { rt.mesh.visible = false; rt.hiddenByTycoon = true; }
      };

      const playerApi = {
        giveCoins(n) { engine.player.coins += n; window.SFX?.coin(); },
        addScore(n) { engine.player.score += n; },
        damage(hp) { engine.damagePlayer(hp); },
        heal(hp) { engine.player.hp = Math.min(engine.player.maxHp, engine.player.hp + hp); },
        launch(vy) { engine.player.vel.y = vy; engine.player.onGround = false; window.SFX?.spring(); },
        teleport(x, y, z) { engine.player.pos.set(x, y, z); engine.player.vel.set(0, 0, 0); },
        setWalkSpeed(s) { if (engine.worldData?.meta) engine.worldData.meta.walkSpeed = s; },
        giveTool(toolId) { engine.givePlayerTool(toolId); }
      };

      const worldApi = {
        toast(txt) { engine.toast(String(txt)); },
        explode(x, y, z) { engine.spawnExplosion(new THREE.Vector3(x, y, z), 12); }
      };

      const printFn = (...args) => {
        engine.log(`[${rt.data.name}] ` + args.map(a => String(a)).join(' '), 'print');
      };

      try {
        const wrapper = new Function('part', 'player', 'world', 'print', `
          ${rt.data.script}
          return {
            onStart: typeof onStart === 'function' ? onStart : null,
            onUpdate: typeof onUpdate === 'function' ? onUpdate : null,
            onTouch: typeof onTouch === 'function' ? onTouch : null,
            onClick: typeof onClick === 'function' ? onClick : null
          };
        `);
        rt.scriptHooks = wrapper(partApi, playerApi, worldApi, printFn);
        if (rt.scriptHooks.onStart) rt.scriptHooks.onStart();
      } catch (err) {
        this.log(`[Script Hatası - ${rt.data.name}]: ${err.message}`, 'err');
      }
    }

    givePlayerTool(toolId) {
      if (!this.player.tools.includes(toolId)) {
        this.player.tools.push(toolId);
        this.equipToolSlot(this.player.tools.length - 1);
        const names = { sword: 'Kılıç', rocket: 'Roketatar', coil: 'Hız/Zıplama Yayı', btools: 'İnşa Çekici (BTools)' };
        this.toast(`🎒 Envantere eklendi: ${names[toolId] || toolId}!`);
        window.SFX?.buy();
      }
    }

    equipToolSlot(idx) {
      if (idx < 0 || idx >= this.player.tools.length) return;
      if (this.player.equippedIdx === idx) {
        this.player.equippedIdx = -1;
        this.player.rig?.setTool(null);
      } else {
        this.player.equippedIdx = idx;
        this.player.rig?.setTool(this.player.tools[idx]);
        window.SFX?.click();
      }
      if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData?.meta);
    }

    _handlePlayClick(e) {
      if (this.player.deadTimer > 0) return;

      // Also check if clicked a scripted part with onClick
      const rect = this.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        this.player.shiftLock ? 0 : ((e.clientX - rect.left) / rect.width) * 2 - 1,
        this.player.shiftLock ? 0 : -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, this.camera);
      const visibleMeshes = [];
      for (const rt of this.partRuntime.values()) {
        if (rt.mesh.visible && !rt.hiddenByTycoon) visibleMeshes.push(rt.mesh);
      }
      const hits = raycaster.intersectObjects(visibleMeshes, true);
      let hitPartId = null;
      let hitPoint = null;
      let hitNormal = null;
      if (hits.length > 0) {
        hitPoint = hits[0].point;
        hitNormal = hits[0].face?.normal?.clone()?.transformDirection(hits[0].object.matrixWorld) || new THREE.Vector3(0, 1, 0);
        let obj = hits[0].object;
        while (obj && !obj.userData.partId) obj = obj.parent;
        if (obj) hitPartId = obj.userData.partId;
      }

      if (hitPartId) {
        const rt = this.partRuntime.get(hitPartId);
        if (rt?.scriptHooks?.onClick && hits[0].distance < 32) {
          try { rt.scriptHooks.onClick(); } catch (err) { this.log(err.message, 'err'); }
        }
      }

      const activeTool = this.player.equippedIdx >= 0 ? this.player.tools[this.player.equippedIdx] : null;
      if (!activeTool || this.player.toolCooldown > 0) return;

      if (activeTool === 'sword' || activeTool === 'lasersword') {
        const isLaser = activeTool === 'lasersword';
        this.player.toolCooldown = isLaser ? 0.24 : 0.32;
        this.player.rig?.triggerSwing();
        window.SFX?.swordSwing();
        const fwd = new THREE.Vector3(Math.sin(this.player.rig.root.rotation.y), 0, Math.cos(this.player.rig.root.rotation.y));
        this.player.vel.x += fwd.x * (isLaser ? 13 : 9);
        this.player.vel.z += fwd.z * (isLaser ? 13 : 9);

        for (const rt of this.partRuntime.values()) {
          if (!rt.mesh.visible) continue;
          if (rt.data.behavior === 'NPC' && rt.npcState && rt.npcState.deadTimer <= 0) {
            const dist = rt.mesh.position.distanceTo(this.player.pos);
            if (dist < (isLaser ? 10.5 : 8.5)) {
              rt.npcState.hp -= (isLaser ? 95 : 38);
              window.SFX?.swordHit();
              const kb = rt.mesh.position.clone().sub(this.player.pos).setY(0).normalize();
              rt.mesh.position.addScaledVector(kb, isLaser ? 5.5 : 3.2);
              rt.npcState.velY = 24;
              this.spawnBurst(rt.mesh.position, isLaser ? '#ff007f' : '#ef4444', 12);
              if (rt.npcState.hp <= 0) {
                this._defeatBot(rt);
              }
            }
          } else if (rt.data.behavior === 'Nextbot') {
            const dist = rt.mesh.position.distanceTo(this.player.pos);
            if (dist < 10.5) {
              const kb = rt.mesh.position.clone().sub(this.player.pos).setY(0).normalize();
              rt.mesh.position.addScaledVector(kb, isLaser ? 24 : 14);
              window.SFX?.swordHit();
              this.toast('⚔️ Nextbot geri püskürtüldü!');
            }
          }
        }
      } else if (activeTool === 'rocket') {
        this.player.toolCooldown = 0.65;
        this.player.rig?.triggerSwing();
        window.SFX?.jump();
        const start = this.player.pos.clone().add(new THREE.Vector3(0, 3.6, 0));
        const target = hitPoint || raycaster.ray.at(80, new THREE.Vector3());
        const dir = target.clone().sub(start).normalize();
        const rocketMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#ff3b5c', emissive: '#ff2a00', emissiveIntensity: 0.9 })
        );
        rocketMesh.position.copy(start).addScaledVector(dir, 2.2);
        this.fxGroup.add(rocketMesh);
        this.projectiles.push({ mesh: rocketMesh, vel: dir.multiplyScalar(78), life: 3.0 });
      } else if (activeTool === 'btools') {
        this.player.rig?.triggerSwing();
        if (e.altKey && hitPartId) {
          const rt = this.partRuntime.get(hitPartId);
          if (rt && rt.data.name !== 'Baseplate' && rt.data.behavior !== 'SpawnLocation') {
            this.spawnBurst(rt.mesh.position, rt.data.color, 8);
            this.removePart(hitPartId);
            window.SFX?.oof();
          }
        } else if (hitPoint && hits[0].distance < 65) {
          const snapPos = hitPoint.clone().addScaledVector(hitNormal, 2.0);
          snapPos.set(Math.round(snapPos.x / 2) * 2, Math.max(1, Math.round(snapPos.y)), Math.round(snapPos.z / 2) * 2);
          const colors = ['#38bdf8', '#f43f5e', '#22c55e', '#fbbf24', '#a855f7'];
          const newP = window.BloxPresets.makePart({
            name: 'InsaBlok',
            position: [snapPos.x, snapPos.y, snapPos.z],
            size: [4, 2, 4],
            color: colors[Math.floor(Math.random() * colors.length)],
            material: 'Plastic'
          });
          this.worldData.parts.push(newP);
          this.addPartToScene(newP);
          window.SFX?.click();
        }
      }
    }

    _defeatBot(rt) {
      rt.npcState.deadTimer = 5.5;
      rt.mesh.visible = false;
      this.player.score += 100;
      this.player.coins += 35;
      window.BloxAvatar?.addGekkyBux?.(20);
      window.SFX?.oof();
      this.spawnBurst(rt.mesh.position, '#fbbf24', 22);
      this.toast(`💥 ${rt.data.params?.name || 'Gladyatör'} yenildi! +100 Skor (+20 G$)`);
    }

    spawnBurst(origin, colorHex = '#fbbf24', count = 14) {
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(this.boxGeo, new THREE.MeshBasicMaterial({ color: colorHex }));
        m.scale.setScalar(0.45 + Math.random() * 0.45);
        m.position.copy(origin);
        this.fxGroup.add(m);
        this.particles.push({
          mesh: m,
          vel: new THREE.Vector3((Math.random() - 0.5) * 26, Math.random() * 24 + 4, (Math.random() - 0.5) * 26),
          life: 0.75 + Math.random() * 0.45
        });
      }
    }

    spawnExplosion(center, radius = 13) {
      window.SFX?.explosion();
      const sphere = new THREE.Mesh(
        this.sphereGeo,
        new THREE.MeshBasicMaterial({ color: '#ff7b00', transparent: true, opacity: 0.78 })
      );
      sphere.position.copy(center);
      sphere.scale.setScalar(2);
      this.fxGroup.add(sphere);
      this.particles.push({ mesh: sphere, vel: new THREE.Vector3(), life: 0.32, expandRate: radius * 5.5 });
      this.spawnBurst(center, '#fde047', 18);

      // Rocket-jump player if close!
      const pDist = this.player.pos.distanceTo(center);
      if (pDist < radius * 1.25) {
        const push = this.player.pos.clone().add(new THREE.Vector3(0, 3, 0)).sub(center).normalize();
        const factor = (1 - pDist / (radius * 1.35)) * 58;
        this.player.vel.addScaledVector(push, factor);
        this.player.vel.y = Math.max(this.player.vel.y, 38);
        this.player.onGround = false;
      }

      // Damage bots & push Nextbots
      for (const rt of this.partRuntime.values()) {
        if (!rt.mesh.visible) continue;
        const d = rt.mesh.position.distanceTo(center);
        if (d < radius) {
          if (rt.data.behavior === 'NPC' && rt.npcState && rt.npcState.deadTimer <= 0) {
            rt.npcState.hp -= 65;
            if (rt.npcState.hp <= 0) this._defeatBot(rt);
          } else if (rt.data.behavior === 'Nextbot') {
            const push = rt.mesh.position.clone().sub(center).setY(0).normalize();
            rt.mesh.position.addScaledVector(push, 22);
          }
        }
      }
    }

    damagePlayer(amount, reason = 'Hasar aldın!') {
      if (this.player.deadTimer > 0) return;
      this.player.hp = Math.max(0, this.player.hp - amount);
      window.SFX?.oof();
      if (this.player.hp <= 0) {
        this.killPlayer(reason);
      }
    }

    killPlayer(reason = 'Oof! Yeniden doğuluyor...') {
      if (this.player.deadTimer > 0) return;
      this.player.hp = 0;
      this.player.deadTimer = 1.35;
      window.SFX?.oof();
      if (this.player.rig) {
        this.player.rig.root.visible = false;
        this.spawnBurst(this.player.pos.clone().add(new THREE.Vector3(0, 3, 0)), '#f5cd30', 16);
      }
      this.toast(`💀 ${reason}`);
    }

    respawnPlayer() {
      this.player.hp = this.player.maxHp;
      this.player.deadTimer = 0;
      this.player.pos.copy(this.player.spawnPos);
      this.player.vel.set(0, 0, 0);
      if (this.player.rig) {
        this.player.rig.root.visible = true;
        this.player.rig.root.position.copy(this.player.pos);
      }
    }

    _updateWorldBehaviors(dt, elapsed) {
      for (const rt of this.partRuntime.values()) {
        const b = rt.data.behavior;
        const params = rt.data.params || {};
        rt.prevPos.copy(rt.mesh.position);
        if (rt.touchCooldown > 0) rt.touchCooldown = Math.max(0, rt.touchCooldown - dt);

        if (rt.hiddenByTycoon) continue;

        if (b === 'Coin') {
          if (rt.fadeState === 'collected') {
            rt.fadeTimer -= dt;
            if (rt.fadeTimer <= 0) {
              rt.fadeState = 'solid';
              rt.mesh.visible = true;
            }
          } else {
            rt.mesh.rotation.y += dt * 3.0;
            rt.mesh.position.y = rt.basePos.y + Math.sin(elapsed * 3.5 + rt.basePos.x) * 0.35;
          }
        } else if (b === 'Victory') {
          rt.mesh.rotation.y += dt * 1.8;
        } else if (b === 'Spinner') {
          rt.mesh.rotation.y += dt * (params.speed || 1.8);
        } else if (b === 'Moving') {
          const axis = params.axis || 'x';
          const range = params.range ?? 8;
          const spd = params.speed ?? 2.0;
          rt.mesh.position.copy(rt.basePos);
          rt.mesh.position[axis] = rt.basePos[axis] + Math.sin(elapsed * spd) * range;
        } else if (b === 'Disappearing') {
          if (rt.fadeState === 'fading') {
            rt.fadeTimer -= dt;
            const mats = Array.isArray(rt.mesh.material) ? rt.mesh.material : [rt.mesh.material];
            mats.forEach(m => { if (m) { m.transparent = true; m.opacity = Math.max(0.1, rt.fadeTimer / (params.delay || 0.6)); } });
            if (rt.fadeTimer <= 0) {
              rt.fadeState = 'gone';
              rt.fadeTimer = params.respawn || 2.5;
              rt.mesh.visible = false;
            }
          } else if (rt.fadeState === 'gone') {
            rt.fadeTimer -= dt;
            if (rt.fadeTimer <= 0) {
              rt.fadeState = 'solid';
              rt.mesh.visible = true;
              const mats = Array.isArray(rt.mesh.material) ? rt.mesh.material : [rt.mesh.material];
              mats.forEach(m => { if (m) m.opacity = rt.data.material === 'Glass' ? 0.45 : 1.0; });
            }
          }
        } else if (b === 'Conveyor') {
          const mats = Array.isArray(rt.mesh.material) ? rt.mesh.material : [rt.mesh.material];
          if (mats[2]?.map) {
            mats[2].map.offset.y -= dt * ((params.speed || 12) * 0.12);
          }
        } else if (b === 'TycoonDropper') {
          rt.dropperTimer -= dt;
          if (rt.dropperTimer <= 0 && this.ores.length < 36) {
            rt.dropperTimer = params.interval || 1.6;
            const off = params.dropOffset || [0, -1.5, 0];
            const oreMesh = new THREE.Mesh(
              this.boxGeo,
              new THREE.MeshStandardMaterial({
                color: params.oreColor || '#38bdf8',
                emissive: params.oreColor || '#38bdf8',
                emissiveIntensity: 0.6
              })
            );
            oreMesh.scale.set(1.3, 1.3, 1.3);
            oreMesh.position.set(rt.mesh.position.x + off[0], rt.mesh.position.y + off[1], rt.mesh.position.z + off[2]);
            this.dynamicGroup.add(oreMesh);
            this.ores.push({
              mesh: oreMesh,
              vel: new THREE.Vector3(0, 0, 0),
              value: params.value || 15,
              upgradedBy: new Set(),
              life: 16
            });
          }
        } else if (b === 'Nextbot') {
          // Always face camera & relentlessly chase player!
          rt.mesh.lookAt(this.camera.position.x, rt.mesh.position.y, this.camera.position.z);
          if (this.player.deadTimer <= 0) {
            const toPlayer = this.player.pos.clone().sub(rt.mesh.position);
            const horizDist = Math.hypot(toPlayer.x, toPlayer.z);
            const spd = params.speed || 17.5;
            if (horizDist > 0.5) {
              rt.mesh.position.x += (toPlayer.x / horizDist) * spd * dt;
              rt.mesh.position.z += (toPlayer.z / horizDist) * spd * dt;
            }
            // Gently match elevation + bobbing
            const targetY = Math.max(4.5, this.player.pos.y + 4.0);
            rt.mesh.position.y = THREE.MathUtils.lerp(rt.mesh.position.y, targetY, dt * 2.4) + Math.sin(elapsed * 8) * 0.08;
            if (horizDist < 2.9 && Math.abs(rt.mesh.position.y - (this.player.pos.y + 3.5)) < 4.5) {
              this.killPlayer(`${params.label || 'NEXTBOT'} seni yakaladı!`);
            }
          }
        } else if (b === 'NPC' && rt.npcState) {
          if (rt.npcState.deadTimer > 0) {
            rt.npcState.deadTimer -= dt;
            if (rt.npcState.deadTimer <= 0) {
              rt.npcState.hp = rt.npcState.maxHp;
              rt.mesh.position.copy(rt.basePos);
              rt.npcState.velY = 0;
              rt.mesh.visible = true;
            }
          } else {
            const botRig = rt.mesh.userData.botRig;
            const toP = this.player.pos.clone().sub(rt.mesh.position);
            const dist = Math.hypot(toP.x, toP.z);
            let moveSpd = 0;
            if (this.player.deadTimer <= 0 && dist < 52 && dist > 2.4) {
              moveSpd = params.speed || 14;
              rt.mesh.position.x += (toP.x / dist) * moveSpd * dt;
              rt.mesh.position.z += (toP.z / dist) * moveSpd * dt;
              rt.mesh.rotation.y = Math.atan2(toP.x, toP.z);
            }
            // Keep bot above arena floor or respawn if knocked off sky island!
            rt.npcState.velY -= 95 * dt;
            rt.mesh.position.y += rt.npcState.velY * dt;
            if (rt.mesh.position.y < rt.basePos.y && Math.hypot(rt.mesh.position.x - rt.basePos.x, rt.mesh.position.z - rt.basePos.z) < 48) {
              rt.mesh.position.y = rt.basePos.y;
              rt.npcState.velY = 0;
            }
            if (rt.mesh.position.y < -35) {
              this._defeatBot(rt);
            }
            if (rt.npcState.atkCooldown > 0) rt.npcState.atkCooldown -= dt;
            if (this.player.deadTimer <= 0 && dist < 3.6 && Math.abs(rt.mesh.position.y - this.player.pos.y) < 4.5 && rt.npcState.atkCooldown <= 0) {
              rt.npcState.atkCooldown = 0.95;
              botRig?.triggerSwing();
              this.damagePlayer(params.damage || 18, `${params.name || 'Gladyatör'} seni kılıçla vurdu!`);
            }
            botRig?.animate(dt, moveSpd, true);
          }
        }

        // Custom BloxScript update
        if (rt.scriptHooks?.onUpdate) {
          try { rt.scriptHooks.onUpdate(dt); } catch (e) {}
        }

        rt.vel.copy(rt.mesh.position).sub(rt.prevPos).divideScalar(Math.max(dt, 0.0001));
      }

      // Update Tycoon Ores
      for (let i = this.ores.length - 1; i >= 0; i--) {
        const ore = this.ores[i];
        ore.life -= dt;
        ore.vel.y -= 75 * dt;
        ore.mesh.position.addScaledVector(ore.vel, dt);

        let collected = false;
        for (const rt of this.partRuntime.values()) {
          if (!rt.mesh.visible || rt.hiddenByTycoon) continue;
          const pPos = rt.mesh.position;
          const hs = [rt.data.size[0] * 0.5 + 0.65, rt.data.size[1] * 0.5 + 0.65, rt.data.size[2] * 0.5 + 0.65];
          if (
            Math.abs(ore.mesh.position.x - pPos.x) < hs[0] &&
            Math.abs(ore.mesh.position.y - pPos.y) < hs[1] &&
            Math.abs(ore.mesh.position.z - pPos.z) < hs[2]
          ) {
            if (rt.data.behavior === 'TycoonCollector') {
              this.player.coins += ore.value;
              this.player.score += ore.value;
              window.SFX?.coin();
              this.spawnBurst(ore.mesh.position, '#22c55e', 5);
              collected = true;
              break;
            } else if (rt.data.behavior === 'TycoonUpgrader' && !ore.upgradedBy.has(rt.data.id)) {
              ore.upgradedBy.add(rt.data.id);
              ore.value = Math.round(ore.value * (rt.data.params?.multiplier || 2));
              const nc = rt.data.params?.newColor || '#d946ef';
              ore.mesh.material.color.set(nc);
              ore.mesh.material.emissive.set(nc);
              ore.mesh.scale.setScalar(1.65);
            } else if (rt.data.canCollide !== false) {
              ore.mesh.position.y = pPos.y + hs[1];
              ore.vel.y = 0;
              if (rt.data.behavior === 'Conveyor') {
                const spd = rt.data.params?.speed || 12;
                ore.vel.x = (rt.data.params?.dirX || 0) * spd;
                ore.vel.z = (rt.data.params?.dirZ ?? 1) * spd;
              }
            }
          }
        }

        if (collected || ore.life <= 0 || ore.mesh.position.y < -50) {
          this.dynamicGroup.remove(ore.mesh);
          this.ores.splice(i, 1);
        }
      }

      // Update Projectiles & Particles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.life -= dt;
        pr.mesh.position.addScaledVector(pr.vel, dt);
        let hit = pr.life <= 0;
        if (!hit) {
          for (const rt of this.partRuntime.values()) {
            if (!rt.mesh.visible || rt.hiddenByTycoon || rt.data.canCollide === false) continue;
            const dx = Math.abs(pr.mesh.position.x - rt.mesh.position.x);
            const dy = Math.abs(pr.mesh.position.y - rt.mesh.position.y);
            const dz = Math.abs(pr.mesh.position.z - rt.mesh.position.z);
            if (dx < rt.data.size[0] * 0.5 + 0.6 && dy < rt.data.size[1] * 0.5 + 0.6 && dz < rt.data.size[2] * 0.5 + 0.6) {
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          const pos = pr.mesh.position.clone();
          this.fxGroup.remove(pr.mesh);
          this.projectiles.splice(i, 1);
          this.spawnExplosion(pos, 13);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.expandRate) {
          pt.mesh.scale.addScalar(pt.expandRate * dt);
          pt.mesh.material.opacity = Math.max(0, pt.life * 2.2);
        } else {
          pt.vel.y -= 55 * dt;
          pt.mesh.position.addScaledVector(pt.vel, dt);
          pt.mesh.rotation.x += dt * 5;
          pt.mesh.rotation.y += dt * 4;
        }
        if (pt.life <= 0) {
          this.fxGroup.remove(pt.mesh);
          this.particles.splice(i, 1);
        }
      }
    }

    _updatePlayerPhysics(dt) {
      const p = this.player;
      if (p.toolCooldown > 0) p.toolCooldown = Math.max(0, p.toolCooldown - dt);

      if (p.deadTimer > 0) {
        p.deadTimer -= dt;
        if (p.deadTimer <= 0) this.respawnPlayer();
        return;
      }

      p.survivalTime += dt;
      if (this.worldData?.meta?.id === 'builtin_nextbot') {
        p.score = Math.floor(p.survivalTime * 10) + p.coins * 5;
      }

      const activeTool = p.equippedIdx >= 0 ? p.tools[p.equippedIdx] : null;
      const baseSpeed = (this.worldData?.meta?.walkSpeed || 20) * (activeTool === 'coil' ? 1.45 : 1.0);
      const jumpPower = (this.worldData?.meta?.jumpPower || 52) * (activeTool === 'coil' ? 1.32 : 1.0);
      const gravity = this.worldData?.meta?.gravity || 115;

      // Camera-relative movement input
      let mx = 0, mz = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) mz -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) mz += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;

      const moveVec = new THREE.Vector3();
      if (mx !== 0 || mz !== 0) {
        const len = Math.hypot(mx, mz);
        mx /= len; mz /= len;
        const sinY = Math.sin(p.yaw), cosY = Math.cos(p.yaw);
        moveVec.x = mx * cosY + mz * sinY;
        moveVec.z = -mx * sinY + mz * cosY;
      }

      const accel = p.onGround ? 16 : 7.5;
      p.vel.x = THREE.MathUtils.lerp(p.vel.x, moveVec.x * baseSpeed, Math.min(1, dt * accel));
      p.vel.z = THREE.MathUtils.lerp(p.vel.z, moveVec.z * baseSpeed, Math.min(1, dt * accel));

      // Carry velocity from moving platforms / conveyors
      if (p.onGround && p.groundPart) {
        const gp = p.groundPart;
        p.pos.x += gp.vel.x * dt;
        p.pos.y += gp.vel.y * dt;
        p.pos.z += gp.vel.z * dt;
        if (gp.data.behavior === 'Conveyor') {
          const cSpd = gp.data.params?.speed || 12;
          p.pos.x += (gp.data.params?.dirX || 0) * cSpd * dt;
          p.pos.z += (gp.data.params?.dirZ ?? 1) * cSpd * dt;
        }
      }

      if (this.keys['Space'] && p.onGround) {
        p.vel.y = jumpPower;
        p.onGround = false;
        p.groundPart = null;
        window.SFX?.jump();
      } else if (this.keys['Space'] && activeTool === 'jetpack') {
        p.vel.y = Math.min(44, p.vel.y + 185 * dt);
        p.onGround = false;
        if (Math.random() < 0.55) {
          this.spawnBurst(p.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), '#00e5ff', 2);
        }
      }

      // Avatar Trail / Aura Particles
      const trailType = p.rig?.config?.trail;
      if (trailType && trailType !== 'none' && Math.hypot(p.vel.x, p.vel.z) > 3.5) {
        p.trailTimer = (p.trailTimer || 0) - dt;
        if (p.trailTimer <= 0) {
          p.trailTimer = 0.07;
          const tCol = trailType === 'fire' ? '#ff4500'
                     : trailType === 'cyber' ? '#00e5ff'
                     : ['#ff006e', '#00f5d4', '#fee440', '#8338ec'][Math.floor(Math.random() * 4)];
          this.spawnBurst(p.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), tCol, 1);
        }
      }

      p.vel.y -= gravity * dt;

      // Sub-step collision for crisp reliability
      const steps = 2;
      const subDt = dt / steps;
      p.onGround = false;
      p.groundPart = null;

      for (let s = 0; s < steps; s++) {
        p.pos.addScaledVector(p.vel, subDt);
        this._resolvePlayerCollisions();
      }

      // Void check
      if (p.pos.y < -65) {
        this.killPlayer('Boşluğa düştün!');
        return;
      }

      // Rotate character smoothly
      if (p.rig) {
        p.rig.root.position.copy(p.pos);
        if (p.shiftLock || p.camDist < 1.5) {
          p.rig.root.rotation.y = p.yaw + Math.PI;
        } else if (moveVec.lengthSq() > 0.01) {
          const targetAngle = Math.atan2(moveVec.x, moveVec.z);
          let diff = targetAngle - p.rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          p.rig.root.rotation.y += diff * Math.min(1, dt * 14);
        }
        p.rig.root.visible = p.deadTimer <= 0 && p.camDist >= 1.5;
        p.rig.animate(dt, Math.hypot(p.vel.x, p.vel.z), p.onGround);
      }

      // Orbit / Shift-Lock / First-person Camera
      const headFocus = p.pos.clone().add(new THREE.Vector3(0, 4.3, 0));
      const rightVec = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
      if (p.shiftLock && p.camDist >= 1.5) {
        headFocus.addScaledVector(rightVec, 1.75);
      }
      const camOffset = new THREE.Vector3(
        Math.sin(p.yaw) * Math.cos(p.pitch) * p.camDist,
        Math.sin(p.pitch) * p.camDist,
        Math.cos(p.yaw) * Math.cos(p.pitch) * p.camDist
      );
      this.camera.position.copy(headFocus).add(camOffset);
      this.camera.lookAt(headFocus.clone().sub(camOffset.clone().normalize().multiplyScalar(p.camDist < 1.5 ? 6 : 0)));
    }

    _resolvePlayerCollisions() {
      const p = this.player;
      const pRadius = 0.85;
      const pHalfH = 2.5;
      const centerWorld = new THREE.Vector3(p.pos.x, p.pos.y + pHalfH, p.pos.z);
      const invQuat = new THREE.Quaternion();
      const localCenter = new THREE.Vector3();
      const pushWorld = new THREE.Vector3();

      for (const rt of this.partRuntime.values()) {
        if (!rt.mesh.visible || rt.hiddenByTycoon) continue;
        const b = rt.data.behavior;
        if (b === 'Nextbot' || b === 'NPC') continue;

        const sx = rt.data.size[0] * 0.5;
        const sy = rt.data.size[1] * 0.5;
        const sz = rt.data.size[2] * 0.5;

        // Broadphase sphere check
        const dx0 = centerWorld.x - rt.mesh.position.x;
        const dy0 = centerWorld.y - rt.mesh.position.y;
        const dz0 = centerWorld.z - rt.mesh.position.z;
        const maxR = Math.hypot(sx, sy, sz) + 3.5;
        if (dx0 * dx0 + dy0 * dy0 + dz0 * dz0 > maxR * maxR) continue;

        // Transform player center into part's local space (handles spinning bars, rotated bridges, wedges!)
        invQuat.copy(rt.mesh.quaternion).invert();
        localCenter.copy(centerWorld).sub(rt.mesh.position).applyQuaternion(invQuat);

        // Non-collidable pickups (Coins, Upgraders)
        if (rt.data.canCollide === false) {
          if (Math.abs(localCenter.x) < sx + pRadius && Math.abs(localCenter.y) < sy + pHalfH && Math.abs(localCenter.z) < sz + pRadius) {
            this._onPartTouched(rt);
          }
          continue;
        }

        // Wedge sloped ramp handling
        if (rt.data.shape === 'Wedge') {
          if (Math.abs(localCenter.x) < sx + pRadius * 0.85 && Math.abs(localCenter.z) < sz + pRadius * 0.85) {
            const t = THREE.MathUtils.clamp((localCenter.z + sz) / (2 * sz), 0, 1);
            const slopeTopY = -sy + t * (2 * sy);
            const feetLocalY = localCenter.y - pHalfH;
            if (feetLocalY < slopeTopY && feetLocalY > -sy - 1.5 && p.vel.y <= 15) {
              localCenter.y = slopeTopY + pHalfH;
              const correctedWorld = localCenter.clone().applyQuaternion(rt.mesh.quaternion).add(rt.mesh.position);
              p.pos.y = correctedWorld.y - pHalfH;
              centerWorld.y = correctedWorld.y;
              p.vel.y = Math.max(0, p.vel.y);
              p.onGround = true;
              p.groundPart = rt;
              this._onPartTouched(rt);
            }
          }
          continue;
        }

        // OBB vs Player Box in Part Local Space
        const ox = (sx + pRadius) - Math.abs(localCenter.x);
        const oy = (sy + pHalfH) - Math.abs(localCenter.y);
        const oz = (sz + pRadius) - Math.abs(localCenter.z);

        if (ox > 0 && oy > 0 && oz > 0) {
          this._onPartTouched(rt);
          if (p.deadTimer > 0) return;

          // Step-up assistance for small ledges (< 1.15 studs)
          const feetBottom = localCenter.y - pHalfH;
          if (feetBottom >= sy - 1.15 && p.vel.y <= 4) {
            localCenter.y = sy + pHalfH;
            const wPos = localCenter.clone().applyQuaternion(rt.mesh.quaternion).add(rt.mesh.position);
            p.pos.set(wPos.x, wPos.y - pHalfH, wPos.z);
            centerWorld.copy(wPos);
            p.vel.y = 0;
            p.onGround = true;
            p.groundPart = rt;
            continue;
          }

          // Minimum penetration axis
          pushWorld.set(0, 0, 0);
          if (oy <= ox && oy <= oz) {
            pushWorld.y = localCenter.y >= 0 ? oy : -oy;
          } else if (ox <= oz) {
            pushWorld.x = localCenter.x >= 0 ? ox : -ox;
          } else {
            pushWorld.z = localCenter.z >= 0 ? oz : -oz;
          }
          pushWorld.applyQuaternion(rt.mesh.quaternion);
          p.pos.add(pushWorld);
          centerWorld.add(pushWorld);

          if (pushWorld.y > 0.001) {
            if (p.vel.y < 0) p.vel.y = 0;
            p.onGround = true;
            p.groundPart = rt;
          } else if (pushWorld.y < -0.001 && p.vel.y > 0) {
            p.vel.y = 0;
          }
        }
      }
    }

    _onPartTouched(rt) {
      const b = rt.data.behavior;
      const params = rt.data.params || {};

      if (b === 'Kill' || (b === 'Spinner' && params.kill)) {
        this.killPlayer('Lav/Lazer engeline değdin!');
        return;
      }

      if (b === 'JumpPad' && rt.touchCooldown <= 0) {
        rt.touchCooldown = 0.25;
        this.player.vel.y = params.power || 80;
        this.player.onGround = false;
        window.SFX?.spring();
      } else if (b === 'Checkpoint') {
        const stg = params.stage || 2;
        if (stg > this.player.stage) {
          this.player.stage = stg;
          this.player.spawnPos.set(rt.mesh.position.x, rt.mesh.position.y + 1.5, rt.mesh.position.z);
          this.player.score += 50;
          window.BloxAvatar?.addGekkyBux?.(15);
          window.SFX?.checkpoint();
          this.spawnBurst(rt.mesh.position, '#22c55e', 14);
          this.toast(`🚩 Kayıt Noktası: Etap ${stg}! (+15 G$)`);
        }
      } else if (b === 'Coin' && rt.fadeState !== 'collected') {
        rt.fadeState = 'collected';
        rt.fadeTimer = 8.0;
        rt.mesh.visible = false;
        const val = params.value || 10;
        this.player.coins += val;
        this.player.score += val;
        window.BloxAvatar?.addGekkyBux?.(3);
        window.SFX?.coin();
        this.spawnBurst(rt.mesh.position, '#fbbf24', 8);
      } else if (b === 'Disappearing' && rt.fadeState === 'solid') {
        rt.fadeState = 'fading';
        rt.fadeTimer = params.delay || 0.6;
      } else if (b === 'ToolGiver' && params.tool) {
        this.givePlayerTool(params.tool);
      } else if (b === 'TycoonButton' && rt.touchCooldown <= 0) {
        rt.touchCooldown = 0.8;
        const cost = params.cost || 0;
        const tag = params.targetTag;
        if (tag && !this.unlockedTycoonTags.has(tag)) {
          if (this.player.coins >= cost) {
            this.player.coins -= cost;
            this.unlockedTycoonTags.add(tag);
            rt.mesh.visible = false;
            rt.hiddenByTycoon = true;
            this._refreshTycoonVisibility();
            window.SFX?.buy();
            this.spawnBurst(rt.mesh.position, '#22c55e', 16);
            this.toast(`🏭 Satın alındı: ${params.title || tag}!`);
          } else {
            this.toast(`⚠️ Yetersiz Altın! Gereken: ${cost} Altın`);
          }
        }
      } else if (b === 'Victory' && !this.player.victoryReached) {
        this.player.victoryReached = true;
        this.player.score += 500;
        this.player.coins += 200;
        window.BloxAvatar?.addGekkyBux?.(100);
        window.SFX?.victory();
        this.spawnBurst(rt.mesh.position, '#fde047', 35);
        this.toast('🏆 TEBRİKLER! PARKURU TAMAMLADIN! (+100 G$ GekkyBux)');
      }

      if (rt.scriptHooks?.onTouch && rt.touchCooldown <= 0) {
        rt.touchCooldown = 0.45;
        try { rt.scriptHooks.onTouch(this.player); } catch (err) { this.log(err.message, 'err'); }
      }
    }

    _loop() {
      requestAnimationFrame(this._loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      if (this.isPlaying()) {
        this._updateWorldBehaviors(dt, elapsed);
        this._updatePlayerPhysics(dt);
        if (this.onHudUpdate) this.onHudUpdate(this.player, this.worldData?.meta);
      } else if (this.customFrameHook) {
        this.customFrameHook(dt, elapsed);
      }

      if (this.mode !== 'idle') {
        this.renderer.render(this.scene, this.camera);
      }
    }
  }

  window.BloxEngine = BloxEngine;
})();
