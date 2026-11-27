// GekkyBlox Studio IDE: Multi-Category Toolbox (30+ Prefabs & Multi-Part Models + User Prefab Saver), 3D Gizmos, Explorer, Properties & BloxScript
(function () {
  const TOOLBOX_ITEMS = [
    // Yapı Blokları (build)
    { id: 'block', cat: 'build', icon: '🧱', label: 'Blok (Part)', make: () => [{ name: 'Blok', shape: 'Block', size: [4, 2, 4], color: '#38bdf8', material: 'Plastic' }] },
    { id: 'sphere', cat: 'build', icon: '🔵', label: 'Küre', make: () => [{ name: 'Kure', shape: 'Sphere', size: [4, 4, 4], color: '#ec4899', material: 'SmoothPlastic' }] },
    { id: 'cylinder', cat: 'build', icon: '🛢️', label: 'Silindir', make: () => [{ name: 'Silindir', shape: 'Cylinder', size: [4, 4, 4], color: '#a855f7', material: 'Plastic' }] },
    { id: 'wedge', cat: 'build', icon: '📐', label: 'Rampa (Kama)', make: () => [{ name: 'Rampa', shape: 'Wedge', size: [6, 4, 8], color: '#f59e0b', material: 'Plastic' }] },
    { id: 'glass_wall', cat: 'build', icon: '🪟', label: 'Cam Duvar', make: () => [{ name: 'CamDuvar', shape: 'Block', size: [10, 8, 1], color: '#38bdf8', material: 'Glass' }] },
    { id: 'neon_pillar', cat: 'build', icon: '柱', label: 'Neon Sütun', make: () => [{ name: 'NeonSutun', shape: 'Cylinder', size: [2.5, 14, 2.5], color: '#00f5d4', material: 'Neon' }] },
    { id: 'wood_bridge', cat: 'build', icon: '🌉', label: 'Ahşap Köprü', make: () => [{ name: 'AhsapKopru', shape: 'Block', size: [6, 0.8, 22], color: '#92400e', material: 'Wood' }] },
    { id: 'ice_floor', cat: 'build', icon: '🧊', label: 'Buz Pisti', make: () => [{ name: 'BuzZemin', shape: 'Block', size: [16, 1, 16], color: '#7dd3fc', material: 'Ice' }] },

    // Oyun Mekanikleri (mech)
    { id: 'spawn', cat: 'mech', icon: '💠', label: 'Doğuş Noktası', make: () => [{ name: 'SpawnLocation', shape: 'Block', size: [6, 0.6, 6], color: '#94a3b8', behavior: 'SpawnLocation' }] },
    { id: 'lava', cat: 'mech', icon: '🔥', label: 'Lav Bloğu', make: () => [{ name: 'LavBlogu', shape: 'Block', size: [6, 1, 6], color: '#ff2a00', material: 'Lava', behavior: 'Kill' }] },
    { id: 'jumppad', cat: 'mech', icon: '⚡', label: 'Zıplama Pedi', make: () => [{ name: 'ZiplamaPedi', shape: 'Block', size: [5, 0.7, 5], color: '#fde047', material: 'Neon', behavior: 'JumpPad', params: { power: 85 } }] },
    { id: 'conveyor', cat: 'mech', icon: '⏩', label: 'Hız Bandı', make: () => [{ name: 'HizBandi', shape: 'Block', size: [5, 1, 14], color: '#1e293b', behavior: 'Conveyor', params: { speed: 15, dirX: 0, dirZ: 1 } }] },
    { id: 'checkpoint', cat: 'mech', icon: '🚩', label: 'Checkpoint', make: () => [{ name: 'Checkpoint', shape: 'Block', size: [5, 0.6, 5], color: '#22c55e', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }] },
    { id: 'coin', cat: 'mech', icon: '🪙', label: 'Altın', make: () => [{ name: 'Altin', shape: 'Cylinder', size: [2, 0.5, 2], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 15 } }] },
    { id: 'spinner', cat: 'mech', icon: '🌀', label: 'Dönen Lazer', make: () => [{ name: 'DonerLazer', shape: 'Block', size: [12, 1, 1], color: '#ff0055', material: 'Neon', behavior: 'Spinner', params: { speed: 2.0, kill: true } }] },
    { id: 'moving', cat: 'mech', icon: '↔️', label: 'Gezen Platform', make: () => [{ name: 'GezenPlatform', shape: 'Block', size: [7, 1.2, 7], color: '#10b981', behavior: 'Moving', params: { axis: 'x', range: 9, speed: 2.0 } }] },
    { id: 'disappear', cat: 'mech', icon: '💨', label: 'Kaybolan Cam', make: () => [{ name: 'KaybolanCam', shape: 'Block', size: [5, 1, 5], color: '#38bdf8', material: 'Glass', behavior: 'Disappearing', params: { delay: 0.6, respawn: 2.5 } }] },
    { id: 'victory', cat: 'mech', icon: '🏆', label: 'Zafer Kupası', make: () => [{ name: 'ZaferKupasi', shape: 'Cylinder', size: [3.5, 6, 3.5], color: '#fde047', material: 'Neon', behavior: 'Victory' }] },

    // Silahlar & NPC'ler (npc)
    { id: 'sword_giver', cat: 'npc', icon: '⚔️', label: 'Kılıç Verici', make: () => [{ name: 'KilicVerici', shape: 'Block', size: [4, 0.7, 4], color: '#fbbf24', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'sword' } }] },
    { id: 'laser_giver', cat: 'npc', icon: '🗡️', label: 'Lazer Kılıcı Pedi', make: () => [{ name: 'LazerKilicVerici', shape: 'Block', size: [4, 0.7, 4], color: '#ff007f', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'lasersword' } }] },
    { id: 'rocket_giver', cat: 'npc', icon: '🚀', label: 'Roket Verici', make: () => [{ name: 'RoketVerici', shape: 'Block', size: [4, 0.7, 4], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'rocket' } }] },
    { id: 'jetpack_giver', cat: 'npc', icon: '🛸', label: 'Jetpack Verici', make: () => [{ name: 'JetpackVerici', shape: 'Block', size: [4, 0.7, 4], color: '#00e5ff', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'jetpack' } }] },
    { id: 'npc_glad', cat: 'npc', icon: '🤖', label: 'Gladyatör Bot', make: () => [{ name: 'GladyatorBot', shape: 'Block', size: [2.5, 5, 2.5], color: '#dc2626', behavior: 'NPC', params: { name: 'Savaşçı Bot', hp: 100, speed: 14, damage: 18, torsoColor: '#dc2626' } }] },
    { id: 'npc_zombie', cat: 'npc', icon: '🧟', label: 'Zombi Bot', make: () => [{ name: 'ZombiBot', shape: 'Block', size: [2.5, 5, 2.5], color: '#15803d', behavior: 'NPC', params: { name: 'Zombi', hp: 80, speed: 16, damage: 15, torsoColor: '#166534' } }] },
    { id: 'nextbot_obunga', cat: 'npc', icon: '👁️', label: 'Nextbot Obunga', make: () => [{ name: 'Nextbot_Obunga', shape: 'Block', size: [4.5, 8, 1], color: '#ff0044', behavior: 'Nextbot', params: { variant: 'obunga', speed: 17.5, label: 'OBUNGA' } }] },
    { id: 'nextbot_skull', cat: 'npc', icon: '💀', label: 'Nextbot Kafatası', make: () => [{ name: 'Nextbot_Skull', shape: 'Block', size: [4.5, 8, 1], color: '#ef4444', behavior: 'Nextbot', params: { variant: 'skull', speed: 19, label: 'KAFATASI' } }] },

    // Hazır Çok-Parçalı Modeller (models)
    { id: 'mdl_tree', cat: 'models', icon: '🌳', label: 'Klasik Ağaç', make: () => [
      { name: 'AgacGovde', shape: 'Cylinder', offset: [0, 3, 0], size: [2.2, 8, 2.2], color: '#78350f', material: 'Wood' },
      { name: 'AgacYaprak', shape: 'Sphere', offset: [0, 9, 0], size: [9, 8, 9], color: '#15803d', material: 'Grass' }
    ] },
    { id: 'mdl_house', cat: 'models', icon: '🏠', label: 'Klasik Ev', make: () => [
      { name: 'EvTaban', shape: 'Block', offset: [0, 0, 0], size: [18, 0.8, 18], color: '#d6d3d1', material: 'Wood' },
      { name: 'EvDuvarArka', shape: 'Block', offset: [0, 5, -8.5], size: [18, 10, 1], color: '#fde047', material: 'Brick' },
      { name: 'EvDuvarSol', shape: 'Block', offset: [-8.5, 5, 0], size: [1, 10, 18], color: '#fde047', material: 'Brick' },
      { name: 'EvDuvarSag', shape: 'Block', offset: [8.5, 5, 0], size: [1, 10, 18], color: '#fde047', material: 'Brick' },
      { name: 'EvCati1', shape: 'Wedge', offset: [0, 12.5, -4.5], size: [20, 5, 10], rotation: [0, 180, 0], color: '#dc2626', material: 'Plastic' },
      { name: 'EvCati2', shape: 'Wedge', offset: [0, 12.5, 4.5], size: [20, 5, 10], rotation: [0, 0, 0], color: '#dc2626', material: 'Plastic' }
    ] },
    { id: 'mdl_tower', cat: 'models', icon: '🗼', label: 'Gözetleme Kulesi', make: () => [
      { name: 'KuleAyak1', shape: 'Block', offset: [-4, 7, -4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'KuleAyak2', shape: 'Block', offset: [4, 7, -4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'KuleAyak3', shape: 'Block', offset: [-4, 7, 4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'KuleAyak4', shape: 'Block', offset: [4, 7, 4], size: [1.5, 16, 1.5], color: '#78350f', material: 'Wood' },
      { name: 'KuleTeras', shape: 'Block', offset: [0, 15.5, 0], size: [12, 1, 12], color: '#92400e', material: 'Wood' },
      { name: 'KuleZiplama', shape: 'Block', offset: [0, 0, 7], size: [4, 0.6, 4], color: '#00e5ff', material: 'Neon', behavior: 'JumpPad', params: { power: 76 } }
    ] },
    { id: 'mdl_stairs', cat: 'models', icon: '🪜', label: 'Merdiven Seti', make: () =>
      Array.from({ length: 6 }, (_, i) => ({
        name: `Basamak_${i + 1}`, shape: 'Block', offset: [0, i * 1.2, -i * 2], size: [6, 1.2, 2.2], color: '#38bdf8', material: 'Plastic'
      }))
    },
    { id: 'disco_script', cat: 'models', icon: '📜', label: 'Kodlu Sihirli Blok', make: () => [{
      name: 'SihirliBlok',
      shape: 'Block',
      size: [6, 1.5, 6],
      color: '#d946ef',
      material: 'Neon',
      script: `// Dokununca renk değiştirir ve zıplatır!\nfunction onTouch(player) {\n  const cols = ['#ff006e', '#00f5d4', '#fee440', '#3a86ff'];\n  part.setColor(cols[Math.floor(Math.random() * cols.length)]);\n  player.launch(78);\n  player.giveCoins(10);\n  print('Sihirli blok çalıştı!');\n}`
    }] }
  ];

  const SCRIPT_SNIPPETS = {
    disco: `// Dokununca rastgele renk değiştirir ve +10 Altın verir
function onTouch(player) {
  const renkler = ['#ff006e', '#00f5d4', '#fee440', '#8338ec', '#3a86ff'];
  part.setColor(renkler[Math.floor(Math.random() * renkler.length)]);
  player.giveCoins(10);
  print(part.name + ' dokunuldu! +10 Altın');
}`,
    spinner: `// Her karede kendi etrafında döner
function onUpdate(dt) {
  part.rotate(0, 90 * dt, 0);
}`,
    elevator: `// Yukarı-aşağı hareket eden asansör
let zaman = 0;
let baslangicY = 0;
function onStart() {
  baslangicY = part.position.y;
}
function onUpdate(dt) {
  zaman += dt * 2;
  part.setPosition(part.position.x, baslangicY + Math.sin(zaman) * 8, part.position.z);
}`,
    mine: `// Üzerine basınca veya tıklayınca patlayan mayın!
function onTouch(player) {
  const p = part.position;
  world.explode(p.x, p.y, p.z);
  world.toast('💥 GÜM! Mayına bastın!');
  part.destroy();
}
function onClick() {
  const p = part.position;
  world.explode(p.x, p.y, p.z);
}`,
    teleporter: `// Oyuncuyu yüksek bir kuleye ışınlar
function onTouch(player) {
  player.teleport(0, 35, 0);
  world.toast('✨ Gökyüzüne ışınlandın!');
}`,
    weaponpad: `// Dokunan oyuncuya Lazer Kılıcı ve Jetpack verir
function onTouch(player) {
  player.giveTool('lasersword');
  player.giveTool('jetpack');
  player.setWalkSpeed(28);
}`
  };

  const QUICK_COLORS = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#22c55e', '#10b981',
    '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#a855f7', '#ec4899',
    '#f8fafc', '#94a3b8', '#475569', '#1e293b', '#78350f', '#111827'
  ];

  class BloxStudio {
    constructor(engine, app) {
      this.engine = engine;
      this.app = app;
      this.active = false;
      this.playtesting = false;
      this.selectedId = null;
      this.toolMode = 'translate';
      this.snapMove = 1.0;
      this.editSnapshot = null;
      this.toolboxCategory = 'all';
      this.userPrefabs = this._loadUserPrefabs();

      this.undoStack = [];
      this.redoStack = [];

      this.camPos = new THREE.Vector3(0, 22, 42);
      this.camYaw = 0;
      this.camPitch = -0.38;

      this.gridHelper = new THREE.GridHelper(256, 64, 0x00b2ff, 0x263147);
      this.gridHelper.position.y = 1.02;
      this.gridHelper.visible = false;
      this.engine.scene.add(this.gridHelper);

      this.selectionBox = new THREE.BoxHelper(new THREE.Mesh(), 0x00d2ff);
      this.selectionBox.visible = false;
      this.engine.scene.add(this.selectionBox);

      this.gizmo = new window.TransformControls(this.engine.camera, this.engine.renderer.domElement);
      this.gizmo.setTranslationSnap(this.snapMove);
      this.gizmo.setRotationSnap(THREE.MathUtils.degToRad(15));
      this.gizmo.setScaleSnap(0.5);
      this.gizmo.visible = false;
      this.gizmo.enabled = false;
      this.engine.scene.add(this.gizmo);

      this.isDraggingGizmo = false;
      this.gizmo.addEventListener('dragging-changed', (ev) => {
        this.isDraggingGizmo = ev.value;
        if (ev.value) this.pushUndo();
        else this._commitTransformFromMesh(true);
      });
      this.gizmo.addEventListener('change', () => {
        if (this.isDraggingGizmo) this._commitTransformFromMesh(false);
      });

      this._initUI();
      this._bindViewportEvents();
    }

    _loadUserPrefabs() {
      try {
        const raw = localStorage.getItem('gekkyblox_user_toolbox');
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return [];
    }

    saveSelectedToToolbox() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) {
        this.engine.toast('⚠️ Araç kutusuna kaydetmek için önce bir parça seçin!');
        return;
      }
      const copy = JSON.parse(JSON.stringify(rt.data));
      delete copy.id;
      this.userPrefabs.unshift({
        id: 'usr_' + Date.now(),
        cat: 'mine',
        icon: '⭐',
        label: copy.name,
        partTemplate: copy
      });
      try {
        localStorage.setItem('gekkyblox_user_toolbox', JSON.stringify(this.userPrefabs));
      } catch (_) {}
      this.toolboxCategory = 'mine';
      this.renderToolbox();
      window.SFX?.buy();
      this.engine.log(`⭐ "${copy.name}" Araç Kutusu -> Benimkiler sekmesine kaydedildi!`, 'success');
    }

    _initUI() {
      document.querySelectorAll('[data-tb-cat]').forEach(btn => {
        btn.onclick = () => {
          this.toolboxCategory = btn.getAttribute('data-tb-cat');
          document.querySelectorAll('[data-tb-cat]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderToolbox();
        };
      });
      document.getElementById('toolbox-search')?.addEventListener('input', () => this.renderToolbox());
      document.getElementById('btn-save-prefab')?.addEventListener('click', () => this.saveSelectedToToolbox());
      document.getElementById('explorer-search')?.addEventListener('input', () => this.refreshExplorer());

      document.querySelectorAll('[data-snippet]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-snippet');
          const ta = document.getElementById('script-textarea');
          if (ta && SCRIPT_SNIPPETS[key]) {
            ta.value = SCRIPT_SNIPPETS[key];
            window.SFX?.click();
          }
        });
      });

      this.renderToolbox();
    }

    renderToolbox() {
      const tbGrid = document.getElementById('toolbox-grid');
      if (!tbGrid) return;
      tbGrid.innerHTML = '';
      const q = (document.getElementById('toolbox-search')?.value || '').toLowerCase().trim();

      const allItems = [
        ...TOOLBOX_ITEMS,
        ...this.userPrefabs.map(u => ({
          id: u.id,
          cat: 'mine',
          icon: u.icon || '⭐',
          label: u.label,
          make: () => [JSON.parse(JSON.stringify(u.partTemplate))]
        }))
      ];

      const filtered = allItems.filter(it => {
        if (this.toolboxCategory !== 'all' && it.cat !== this.toolboxCategory) return false;
        if (q && !it.label.toLowerCase().includes(q)) return false;
        return true;
      });

      if (filtered.length === 0) {
        tbGrid.innerHTML = `<div style="grid-column:1/-1;font-size:11.5px;color:var(--text-muted);text-align:center;padding:14px">Bu kategoride öğe yok. Seçili parçayı ⭐ butonuyla buraya kaydedebilirsin!</div>`;
        return;
      }

      filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'toolbox-item';
        card.innerHTML = `<span class="icon">${item.icon}</span><span>${item.label}</span>`;
        card.addEventListener('click', () => this.spawnPrefabList(item.make()));
        tbGrid.appendChild(card);
      });
    }

    _bindViewportEvents() {
      const dom = this.engine.renderer.domElement;
      let downPos = { x: 0, y: 0 };

      dom.addEventListener('mousedown', (e) => {
        if (!this.active || this.playtesting) return;
        downPos = { x: e.clientX, y: e.clientY };
      });

      dom.addEventListener('mouseup', (e) => {
        if (!this.active || this.playtesting || e.button !== 0) return;
        if (this.isDraggingGizmo) return;
        if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

        const rect = dom.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        const ray = new THREE.Raycaster();
        ray.setFromCamera(ndc, this.engine.camera);
        const meshes = [];
        for (const rt of this.engine.partRuntime.values()) meshes.push(rt.mesh);
        const hits = ray.intersectObjects(meshes, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj && !obj.userData.partId) obj = obj.parent;
          if (obj?.userData?.partId) {
            this.selectPart(obj.userData.partId);
            return;
          }
        }
        this.selectPart(null);
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.active || this.playtesting) return;
        if (this.engine.rmbDown) {
          this.camYaw -= e.movementX * 0.0042;
          this.camPitch = THREE.MathUtils.clamp(this.camPitch - e.movementY * 0.0042, -1.48, 1.48);
        }
      });

      dom.addEventListener('wheel', (e) => {
        if (!this.active || this.playtesting) return;
        const fwd = this._getCamForward();
        this.camPos.addScaledVector(fwd, e.deltaY < 0 ? 5.5 : -5.5);
      }, { passive: true });

      window.addEventListener('keydown', (e) => {
        if (!this.active) return;
        const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

        if (e.code === 'F5') {
          e.preventDefault();
          if (e.shiftKey || this.playtesting) this.stopPlaytest();
          else this.startPlaytest();
          return;
        }

        if (this.playtesting || typing) return;

        if (e.ctrlKey && e.code === 'KeyZ') { e.preventDefault(); this.undo(); }
        else if (e.ctrlKey && e.code === 'KeyY') { e.preventDefault(); this.redo(); }
        else if (e.ctrlKey && e.code === 'KeyD') { e.preventDefault(); this.duplicateSelected(); }
        else if (e.ctrlKey && e.code === 'KeyS') { e.preventDefault(); this.saveProject(); }
        else if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); this.deleteSelected(); }
        else if (e.code === 'KeyF') { this.focusSelected(); }
        else if (e.code === 'Digit1') { this.setToolMode('select'); }
        else if (e.code === 'Digit2') { this.setToolMode('translate'); }
        else if (e.code === 'Digit3') { this.setToolMode('rotate'); }
        else if (e.code === 'Digit4') { this.setToolMode('scale'); }
      });
    }

    _getCamForward() {
      return new THREE.Vector3(
        -Math.sin(this.camYaw) * Math.cos(this.camPitch),
        Math.sin(this.camPitch),
        -Math.cos(this.camYaw) * Math.cos(this.camPitch)
      ).normalize();
    }

    openWorld(worldJson) {
      this.active = true;
      this.playtesting = false;
      this.undoStack = [];
      this.redoStack = [];
      document.getElementById('studio-ui')?.classList.remove('hidden', 'playtesting');

      this.engine.loadWorld(worldJson, 'studio_edit');
      this.gridHelper.visible = true;
      this.gizmo.enabled = true;

      this.camPos.set(0, 22, 42);
      this.camYaw = 0;
      this.camPitch = -0.38;

      this.engine.customFrameHook = (dt) => this._updateStudioFrame(dt);
      this.setToolMode(this.toolMode);
      this.selectPart('__workspace__');
      this.refreshExplorer();
      this.engine.log(`GekkyBlox Studio hazır: "${this.engine.worldData.meta.title}" yüklendi.`, 'success');
    }

    closeStudio() {
      if (this.playtesting) this.stopPlaytest();
      this.active = false;
      this.gizmo.detach();
      this.gizmo.visible = false;
      this.gizmo.enabled = false;
      this.gridHelper.visible = false;
      this.selectionBox.visible = false;
      this.engine.customFrameHook = null;
      document.getElementById('studio-ui')?.classList.add('hidden');
    }

    _updateStudioFrame(dt) {
      if (this.playtesting) return;
      const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
      if (!typing) {
        const fast = this.engine.keys['ShiftLeft'] || this.engine.keys['ShiftRight'] ? 2.4 : 1.0;
        const speed = 34 * fast * dt;
        const fwd = this._getCamForward();
        const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();

        if (this.engine.keys['KeyW']) this.camPos.addScaledVector(fwd, speed);
        if (this.engine.keys['KeyS']) this.camPos.addScaledVector(fwd, -speed);
        if (this.engine.keys['KeyD']) this.camPos.addScaledVector(right, speed);
        if (this.engine.keys['KeyA']) this.camPos.addScaledVector(right, -speed);
        if (this.engine.keys['KeyE'] || this.engine.keys['Space']) this.camPos.y += speed;
        if (this.engine.keys['KeyQ']) this.camPos.y -= speed;
      }

      this.engine.camera.position.copy(this.camPos);
      this.engine.camera.lookAt(this.camPos.clone().add(this._getCamForward()));

      if (this.selectionBox.visible) this.selectionBox.update();
    }

    setToolMode(mode) {
      this.toolMode = mode;
      document.querySelectorAll('[data-gizmo-mode]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-gizmo-mode') === mode);
      });
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt || mode === 'select') {
        this.gizmo.detach();
        this.gizmo.visible = false;
      } else {
        this.gizmo.setMode(mode);
        this.gizmo.attach(rt.mesh);
        this.gizmo.visible = true;
      }
    }

    setGridSnap(val) {
      this.snapMove = parseFloat(val) || 0;
      this.gizmo.setTranslationSnap(this.snapMove > 0 ? this.snapMove : null);
      this.gizmo.setScaleSnap(this.snapMove > 0 ? Math.max(0.25, this.snapMove * 0.5) : null);
    }

    pushUndo() {
      if (!this.engine.worldData) return;
      this.undoStack.push(JSON.stringify(this.engine.worldData));
      if (this.undoStack.length > 35) this.undoStack.shift();
      this.redoStack = [];
    }

    undo() {
      if (!this.undoStack.length) return;
      this.redoStack.push(JSON.stringify(this.engine.worldData));
      this._reloadEditState(JSON.parse(this.undoStack.pop()));
      this.engine.log('Geri alındı (Undo).', 'info');
    }

    redo() {
      if (!this.redoStack.length) return;
      this.undoStack.push(JSON.stringify(this.engine.worldData));
      this._reloadEditState(JSON.parse(this.redoStack.pop()));
      this.engine.log('İleri alındı (Redo).', 'info');
    }

    _reloadEditState(worldObj) {
      const keepSel = this.selectedId;
      this.gizmo.detach();
      this.engine.loadWorld(worldObj, 'studio_edit');
      this.refreshExplorer();
      this.selectPart(this.engine.partRuntime.has(keepSel) ? keepSel : '__workspace__');
    }

    spawnPrefabList(items) {
      this.pushUndo();
      const fwd = this._getCamForward();
      const base = this.camPos.clone().addScaledVector(fwd, 20);
      const snap = this.snapMove || 1;
      base.set(
        Math.round(base.x / snap) * snap,
        Math.max(1.6, Math.round(base.y / snap) * snap),
        Math.round(base.z / snap) * snap
      );
      let lastId = null;
      items.forEach(raw => {
        const off = raw.offset || [0, 0, 0];
        delete raw.offset;
        const pData = window.BloxPresets.makePart(Object.assign({}, raw, {
          id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
          position: [base.x + off[0], base.y + off[1], base.z + off[2]]
        }));
        this.engine.worldData.parts.push(pData);
        this.engine.addPartToScene(pData);
        lastId = pData.id;
      });
      this.refreshExplorer();
      if (lastId) this.selectPart(lastId);
      window.SFX?.click();
      this.engine.log(`Araç kutusundan ${items.length} parça eklendi.`, 'info');
    }

    duplicateSelected() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      this.pushUndo();
      const copy = JSON.parse(JSON.stringify(rt.data));
      copy.id = 'p_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      copy.name = copy.name + '_Kopya';
      copy.position[1] += copy.size[1];
      this.engine.worldData.parts.push(copy);
      this.engine.addPartToScene(copy);
      this.refreshExplorer();
      this.selectPart(copy.id);
      window.SFX?.click();
    }

    deleteSelected() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      this.pushUndo();
      const deletedName = rt.data.name;
      this.gizmo.detach();
      this.gizmo.visible = false;
      this.selectionBox.visible = false;
      this.engine.removePart(this.selectedId);
      this.selectedId = null;
      this.refreshExplorer();
      this.renderProperties();
      window.SFX?.oof();
      this.engine.log(`Silindi: ${deletedName}`, 'warn');
    }

    focusSelected() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      const fwd = this._getCamForward();
      const dist = Math.max(12, Math.hypot(...rt.data.size) * 1.6);
      this.camPos.copy(rt.mesh.position).addScaledVector(fwd, -dist);
    }

    selectPart(id) {
      this.selectedId = id;
      const rt = id && id !== '__workspace__' ? this.engine.partRuntime.get(id) : null;
      if (rt) {
        this.selectionBox.setFromObject(rt.mesh);
        this.selectionBox.visible = true;
        if (this.toolMode !== 'select') {
          this.gizmo.setMode(this.toolMode);
          this.gizmo.attach(rt.mesh);
          this.gizmo.visible = true;
        } else {
          this.gizmo.detach();
          this.gizmo.visible = false;
        }
      } else {
        this.selectionBox.visible = false;
        this.gizmo.detach();
        this.gizmo.visible = false;
      }
      this.refreshExplorerSelection();
      this.renderProperties();
    }

    _commitTransformFromMesh(rebuildTexture) {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      const r2 = (v) => Math.round(v * 100) / 100;
      rt.data.position = [r2(rt.mesh.position.x), r2(rt.mesh.position.y), r2(rt.mesh.position.z)];
      rt.data.rotation = [
        r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.x)),
        r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.y)),
        r2(THREE.MathUtils.radToDeg(rt.mesh.rotation.z))
      ];
      rt.data.size = [
        Math.max(0.2, r2(rt.mesh.scale.x)),
        Math.max(0.2, r2(rt.mesh.scale.y)),
        Math.max(0.2, r2(rt.mesh.scale.z))
      ];
      rt.mesh.scale.fromArray(rt.data.size);

      if (rebuildTexture) {
        const newMesh = this.engine.rebuildPartMesh(rt.data.id);
        if (newMesh && this.toolMode !== 'select') this.gizmo.attach(newMesh);
        if (newMesh) this.selectionBox.setFromObject(newMesh);
      }
      this.renderProperties();
    }

    refreshExplorer() {
      const list = document.getElementById('explorer-list');
      if (!list || !this.engine.worldData) return;
      const q = (document.getElementById('explorer-search')?.value || '').toLowerCase().trim();
      list.innerHTML = '';

      const wsRow = document.createElement('div');
      wsRow.className = 'explorer-item' + (this.selectedId === '__workspace__' ? ' selected' : '');
      wsRow.dataset.id = '__workspace__';
      wsRow.innerHTML = `<span>🌍 Workspace (${this.engine.worldData.parts.length})</span><span>⚙️</span>`;
      wsRow.onclick = () => this.selectPart('__workspace__');
      list.appendChild(wsRow);

      for (const p of this.engine.worldData.parts) {
        if (q && !p.name.toLowerCase().includes(q) && !p.behavior.toLowerCase().includes(q)) continue;
        const row = document.createElement('div');
        row.className = 'explorer-item' + (this.selectedId === p.id ? ' selected' : '');
        row.dataset.id = p.id;
        const badge = p.script && p.script.trim() ? '📜' : (p.behavior !== 'Normal' ? '⚡' : '🧊');
        row.innerHTML = `<span>${badge} ${p.name}</span><span style="opacity:0.55;font-size:10px">${p.behavior}</span>`;
        row.onclick = () => this.selectPart(p.id);
        row.ondblclick = () => { this.selectPart(p.id); this.focusSelected(); };
        list.appendChild(row);
      }
    }

    refreshExplorerSelection() {
      document.querySelectorAll('#explorer-list .explorer-item').forEach(el => {
        el.classList.toggle('selected', el.dataset.id === this.selectedId);
      });
    }

    renderProperties() {
      const box = document.getElementById('properties-panel');
      if (!box || !this.engine.worldData) return;

      if (this.selectedId === '__workspace__') {
        const meta = this.engine.worldData.meta;
        const tools = new Set(meta.starterTools || []);
        box.innerHTML = `
          <div style="font-weight:800;color:#38bdf8;margin-bottom:4px">🌍 Dünya & Oyun Ayarları</div>
          <div class="prop-row"><label>Oyun Adı</label><input id="ws-title" class="prop-input" value="${meta.title || ''}"></div>
          <div class="prop-row"><label>Açıklama</label><input id="ws-desc" class="prop-input" value="${meta.description || ''}"></div>
          <div class="prop-row"><label>Gökyüzü</label>
            <select id="ws-sky" class="prop-select">
              <option value="day" ${meta.sky === 'day' ? 'selected' : ''}>☀️ Gündüz</option>
              <option value="sunset" ${meta.sky === 'sunset' ? 'selected' : ''}>🌇 Gün Batımı</option>
              <option value="night" ${meta.sky === 'night' ? 'selected' : ''}>🌙 Yıldızlı Gece</option>
              <option value="backrooms" ${meta.sky === 'backrooms' ? 'selected' : ''}>👁️ Korku / Sisli</option>
            </select>
          </div>
          <div class="prop-row"><label>Yürüme Hızı</label><input id="ws-speed" type="number" class="prop-input" value="${meta.walkSpeed || 20}"></div>
          <div class="prop-row"><label>Zıplama Gücü</label><input id="ws-jump" type="number" class="prop-input" value="${meta.jumpPower || 52}"></div>
          <div class="prop-row"><label>Yerçekimi</label><input id="ws-grav" type="number" class="prop-input" value="${meta.gravity || 115}"></div>
          <div style="font-size:11.5px;color:#94a3b8;margin-top:6px;font-weight:700">Başlangıç Envanteri (StarterPack):</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px">
            <label><input type="checkbox" data-starter="sword" ${tools.has('sword') ? 'checked' : ''}> ⚔️ Kılıç</label>
            <label><input type="checkbox" data-starter="lasersword" ${tools.has('lasersword') ? 'checked' : ''}> 🗡️ Lazer Kılıcı</label>
            <label><input type="checkbox" data-starter="rocket" ${tools.has('rocket') ? 'checked' : ''}> 🚀 Roketatar</label>
            <label><input type="checkbox" data-starter="jetpack" ${tools.has('jetpack') ? 'checked' : ''}> 🛸 Jetpack</label>
            <label><input type="checkbox" data-starter="coil" ${tools.has('coil') ? 'checked' : ''}> ⚡ Hız Yayı</label>
            <label><input type="checkbox" data-starter="btools" ${tools.has('btools') ? 'checked' : ''}> 🔨 BTools</label>
          </div>
        `;
        box.querySelector('#ws-title').oninput = (e) => { meta.title = e.target.value; };
        box.querySelector('#ws-desc').oninput = (e) => { meta.description = e.target.value; };
        box.querySelector('#ws-sky').onchange = (e) => { meta.sky = e.target.value; this.engine.applySky(meta.sky); };
        box.querySelector('#ws-speed').onchange = (e) => { meta.walkSpeed = parseFloat(e.target.value) || 20; };
        box.querySelector('#ws-jump').onchange = (e) => { meta.jumpPower = parseFloat(e.target.value) || 52; };
        box.querySelector('#ws-grav').onchange = (e) => { meta.gravity = parseFloat(e.target.value) || 115; };
        box.querySelectorAll('[data-starter]').forEach(chk => {
          chk.onchange = () => {
            const arr = [];
            box.querySelectorAll('[data-starter]:checked').forEach(c => arr.push(c.getAttribute('data-starter')));
            meta.starterTools = arr;
          };
        });
        return;
      }

      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) {
        box.innerHTML = `<div style="color:#64748b;font-size:12px;padding:12px;text-align:center">Düzenlemek için sahneden veya Gezgin listesinden bir parça seçin.</div>`;
        return;
      }

      const d = rt.data;
      const swatches = QUICK_COLORS.map(c => `<div class="color-swatch" data-qcol="${c}" style="width:20px;height:20px;background:${c}"></div>`).join('');
      const hasScript = d.script && d.script.trim().length > 0;

      box.innerHTML = `
        <button id="btn-open-script" class="btn ${hasScript ? 'btn-play' : 'btn-accent'}" style="width:100%;justify-content:center;margin-bottom:4px">
          📜 ${hasScript ? 'BloxScript Düzenle (Aktif)' : 'BloxScript Kodu Ekle'}
        </button>
        <div class="prop-row"><label>Ad (Name)</label><input id="pr-name" class="prop-input" value="${d.name}"></div>
        <div class="prop-row"><label>Şekil</label>
          <select id="pr-shape" class="prop-select">
            ${['Block', 'Sphere', 'Cylinder', 'Wedge'].map(s => `<option value="${s}" ${d.shape === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Renk</label><input id="pr-color" type="color" class="prop-input" style="height:28px;padding:2px" value="${d.color || '#a3a2a5'}"></div>
        <div class="swatch-row" style="gap:4px;margin:2px 0">${swatches}</div>
        <div class="prop-row"><label>Materyal</label>
          <select id="pr-mat" class="prop-select">
            ${['Plastic', 'SmoothPlastic', 'Neon', 'Grass', 'Wood', 'Brick', 'Metal', 'Glass', 'Ice', 'Lava', 'ForceField'].map(m => `<option value="${m}" ${d.material === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="prop-row"><label>Saydamlık</label><input id="pr-trans" type="number" step="0.1" min="0" max="0.95" class="prop-input" value="${d.transparency || 0}"></div>
        <div class="prop-row"><label>Konum</label>
          <div class="vec3-inputs">
            <input id="pr-px" type="number" step="0.5" class="prop-input" value="${d.position[0]}">
            <input id="pr-py" type="number" step="0.5" class="prop-input" value="${d.position[1]}">
            <input id="pr-pz" type="number" step="0.5" class="prop-input" value="${d.position[2]}">
          </div>
        </div>
        <div class="prop-row"><label>Boyut</label>
          <div class="vec3-inputs">
            <input id="pr-sx" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[0]}">
            <input id="pr-sy" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[1]}">
            <input id="pr-sz" type="number" step="0.5" min="0.2" class="prop-input" value="${d.size[2]}">
          </div>
        </div>
        <div class="prop-row"><label>Döndürme</label>
          <div class="vec3-inputs">
            <input id="pr-rx" type="number" step="15" class="prop-input" value="${d.rotation?.[0] || 0}">
            <input id="pr-ry" type="number" step="15" class="prop-input" value="${d.rotation?.[1] || 0}">
            <input id="pr-rz" type="number" step="15" class="prop-input" value="${d.rotation?.[2] || 0}">
          </div>
        </div>
        <div class="prop-row"><label>Çarpışma</label><input id="pr-collide" type="checkbox" ${d.canCollide !== false ? 'checked' : ''}></div>
        <div class="prop-row"><label>Davranış</label>
          <select id="pr-beh" class="prop-select">
            ${['Normal', 'SpawnLocation', 'Kill', 'JumpPad', 'Conveyor', 'Checkpoint', 'Coin', 'Spinner', 'Moving', 'Disappearing', 'ToolGiver', 'NPC', 'Nextbot', 'Victory'].map(b => `<option value="${b}" ${d.behavior === b ? 'selected' : ''}>${b}</option>`).join('')}
          </select>
        </div>
      `;

      const rebuild = () => {
        this.pushUndo();
        const m = this.engine.rebuildPartMesh(d.id);
        if (m) {
          this.selectionBox.setFromObject(m);
          if (this.toolMode !== 'select') this.gizmo.attach(m);
        }
        this.refreshExplorer();
      };

      box.querySelector('#btn-open-script').onclick = () => this.openScriptEditor();
      box.querySelector('#pr-name').onchange = (e) => { d.name = e.target.value || 'Part'; this.refreshExplorer(); };
      box.querySelector('#pr-shape').onchange = (e) => { d.shape = e.target.value; rebuild(); };
      box.querySelector('#pr-color').oninput = (e) => { d.color = e.target.value; rebuild(); };
      box.querySelectorAll('[data-qcol]').forEach(sw => {
        sw.onclick = () => { d.color = sw.getAttribute('data-qcol'); rebuild(); this.renderProperties(); };
      });
      box.querySelector('#pr-mat').onchange = (e) => { d.material = e.target.value; rebuild(); };
      box.querySelector('#pr-trans').onchange = (e) => { d.transparency = THREE.MathUtils.clamp(parseFloat(e.target.value) || 0, 0, 0.95); rebuild(); };
      box.querySelector('#pr-collide').onchange = (e) => { d.canCollide = e.target.checked; };
      box.querySelector('#pr-beh').onchange = (e) => { d.behavior = e.target.value; d.params = d.params || {}; rebuild(); };

      ['px', 'py', 'pz', 'sx', 'sy', 'sz', 'rx', 'ry', 'rz'].forEach(k => {
        box.querySelector('#pr-' + k).onchange = () => {
          d.position = [parseFloat(box.querySelector('#pr-px').value) || 0, parseFloat(box.querySelector('#pr-py').value) || 0, parseFloat(box.querySelector('#pr-pz').value) || 0];
          d.size = [Math.max(0.2, parseFloat(box.querySelector('#pr-sx').value) || 1), Math.max(0.2, parseFloat(box.querySelector('#pr-sy').value) || 1), Math.max(0.2, parseFloat(box.querySelector('#pr-sz').value) || 1)];
          d.rotation = [parseFloat(box.querySelector('#pr-rx').value) || 0, parseFloat(box.querySelector('#pr-ry').value) || 0, parseFloat(box.querySelector('#pr-rz').value) || 0];
          rebuild();
        };
      });
    }

    openScriptEditor() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (!rt) return;
      document.getElementById('script-part-name').textContent = rt.data.name;
      document.getElementById('script-textarea').value = rt.data.script || `// ${rt.data.name} için BloxScript\nfunction onTouch(player) {\n  print('${rt.data.name} bloğuna dokunuldu!');\n}\n`;
      document.getElementById('script-modal').classList.remove('hidden');
    }

    saveScriptEditor() {
      const rt = this.selectedId ? this.engine.partRuntime.get(this.selectedId) : null;
      if (rt) {
        this.pushUndo();
        rt.data.script = document.getElementById('script-textarea').value;
        this.refreshExplorer();
        this.renderProperties();
        this.engine.log(`📜 ${rt.data.name} scripti kaydedildi! F5 ile test edebilirsin.`, 'success');
      }
      document.getElementById('script-modal').classList.add('hidden');
    }

    startPlaytest() {
      if (this.playtesting || !this.engine.worldData) return;
      this.playtesting = true;
      this.editSnapshot = JSON.parse(JSON.stringify(this.engine.worldData));
      this.gizmo.detach();
      this.gizmo.visible = false;
      this.gizmo.enabled = false;
      this.gridHelper.visible = false;
      this.selectionBox.visible = false;

      document.getElementById('studio-ui')?.classList.add('playtesting');
      document.getElementById('btn-studio-play')?.classList.add('hidden');
      document.getElementById('btn-studio-stop')?.classList.remove('hidden');
      document.getElementById('play-hud')?.classList.remove('hidden');
      document.getElementById('hud-leave-btn').textContent = '⏹️ Testi Durdur';

      this.engine.loadWorld(this.editSnapshot, 'studio_play');
      this.engine.log('▶️ Test modu başlatıldı! Durdurmak için Shift+F5 veya üstteki Durdur butonuna basın.', 'success');
    }

    stopPlaytest() {
      if (!this.playtesting) return;
      this.playtesting = false;
      if (document.pointerLockElement) document.exitPointerLock?.();

      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('studio-ui')?.classList.remove('playtesting');
      document.getElementById('btn-studio-play')?.classList.remove('hidden');
      document.getElementById('btn-studio-stop')?.classList.add('hidden');

      this.gridHelper.visible = true;
      this.gizmo.enabled = true;
      this.engine.loadWorld(this.editSnapshot, 'studio_edit');
      this.engine.customFrameHook = (dt) => this._updateStudioFrame(dt);
      this.refreshExplorer();
      this.selectPart('__workspace__');
      this.app.refreshMiniProfile();
      this.engine.log('⏹️ Test durduruldu, sahne düzenleme konumuna geri döndü.', 'info');
    }

    saveProject() {
      if (!this.engine.worldData) return;
      this.app.saveCustomWorld(this.engine.worldData);
      window.SFX?.buy();
      this.engine.log(`💾 "${this.engine.worldData.meta.title}" kaydedildi!`, 'success');
      this.engine.toast(`💾 "${this.engine.worldData.meta.title}" Dünyalarıma kaydedildi!`);
    }

    exportStandaloneExe() {
      if (!this.engine.worldData) return;
      this.saveProject();
      window.HostBridge.exportGameExe(this.engine.worldData);
    }
  }

  window.BloxStudio = BloxStudio;
})();
