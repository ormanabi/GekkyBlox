// GekkyBlox Built-in Playable Games & Studio Templates
(function () {
  let _uid = 1;
  function p(overrides) {
    return Object.assign({
      id: 'p_' + (_uid++),
      name: 'Part',
      shape: 'Block', // Block | Sphere | Cylinder | Wedge
      position: [0, 2, 0],
      size: [4, 1, 4],
      rotation: [0, 0, 0],
      color: '#a3a2a5',
      material: 'Plastic',
      transparency: 0,
      anchored: true,
      canCollide: true,
      behavior: 'Normal',
      params: {},
      script: ''
    }, overrides);
  }

  // ==================== 1. MEGA GÖKKUŞAĞI OBBY ====================
  function createObbyWorld() {
    _uid = 100;
    const parts = [];
    // Starter Plaza
    parts.push(p({ name: 'BaslangicAdasi', position: [0, 0, 0], size: [26, 2, 26], color: '#38bdf8', material: 'Plastic' }));
    parts.push(p({ name: 'SpawnLocation', position: [0, 1.25, 4], size: [6, 0.5, 6], color: '#94a3b8', behavior: 'SpawnLocation' }));
    parts.push(p({ name: 'KemerSol', position: [-9, 6, -11], size: [2, 10, 2], color: '#f43f5e', material: 'Neon' }));
    parts.push(p({ name: 'KemerSag', position: [9, 6, -11], size: [2, 10, 2], color: '#f43f5e', material: 'Neon' }));
    parts.push(p({ name: 'KemerUst', position: [0, 11.5, -11], size: [20, 2, 2], color: '#fbbf24', material: 'Neon' }));

    // Stage 1: Rainbow Stepping Pads
    const rainbow = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];
    rainbow.forEach((col, i) => {
      const x = Math.sin(i * 0.85) * 4.5;
      const z = -19 - i * 8.5;
      const y = 1 + i * 0.9;
      parts.push(p({ name: `GokkusagiBlok_${i + 1}`, position: [x, y, z], size: [5.5, 1.2, 5.5], color: col, material: 'Plastic' }));
      if (i % 2 === 1) {
        parts.push(p({ name: `Altin_${i}`, shape: 'Cylinder', position: [x, y + 2.6, z], size: [1.6, 0.4, 1.6], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 10 } }));
      }
    });

    // Checkpoint 1
    parts.push(p({ name: 'Platform_Etap2', position: [0, 7.5, -84], size: [16, 2, 16], color: '#334155' }));
    parts.push(p({ name: 'Checkpoint_1', position: [0, 8.75, -84], size: [5, 0.5, 5], color: '#22c55e', material: 'Neon', behavior: 'Checkpoint', params: { stage: 2 } }));

    // Stage 2: Lava Checkerboard Bridge
    parts.push(p({ name: 'LavKopruZemin', position: [0, 7.5, -116], size: [14, 1.5, 44], color: '#e2e8f0' }));
    for (let i = 0; i < 6; i++) {
      const z = -98 - i * 6.5;
      parts.push(p({
        name: `LavEngel_${i + 1}`,
        position: [0, 8.5, z],
        size: [14, 0.7, 2.3],
        color: '#ff2a00',
        material: 'Lava',
        behavior: 'Kill'
      }));
    }

    // Checkpoint 2
    parts.push(p({ name: 'Platform_Etap3', position: [0, 7.5, -148], size: [16, 2, 16], color: '#334155' }));
    parts.push(p({ name: 'Checkpoint_2', position: [0, 8.75, -148], size: [5, 0.5, 5], color: '#22c55e', material: 'Neon', behavior: 'Checkpoint', params: { stage: 3 } }));

    // Stage 3: Spinning LaserSweeper Platforms
    for (let i = 0; i < 3; i++) {
      const z = -168 - i * 16;
      parts.push(p({ name: `DonerAda_${i + 1}`, shape: 'Cylinder', position: [0, 7.5, z], size: [12, 1.5, 12], color: '#6366f1' }));
      parts.push(p({
        name: `DonerLazer_${i + 1}`,
        position: [0, 9.3, z],
        size: [11.5, 0.9, 0.9],
        color: '#ff0055',
        material: 'Neon',
        behavior: 'Spinner',
        params: { speed: (i % 2 === 0 ? 1.9 : -2.2), kill: true }
      }));
      parts.push(p({ name: `AltinDoner_${i}`, shape: 'Cylinder', position: [0, 11.8, z], size: [1.6, 0.4, 1.6], rotation: [0, 0, 90], color: '#fbbf24', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 25 } }));
    }

    // Checkpoint 3
    parts.push(p({ name: 'Platform_Etap4', position: [0, 7.5, -218], size: [16, 2, 16], color: '#334155' }));
    parts.push(p({ name: 'Checkpoint_3', position: [0, 8.75, -218], size: [5, 0.5, 5], color: '#22c55e', material: 'Neon', behavior: 'Checkpoint', params: { stage: 4 } }));

    // Stage 4: Disappearing Neon Tiles & Moving Platforms
    for (let i = 0; i < 4; i++) {
      const z = -232 - i * 8;
      parts.push(p({
        name: `KaybolanCam_${i}L`,
        position: [-3.5, 8, z],
        size: [5, 1, 5],
        color: '#38bdf8',
        material: 'Glass',
        behavior: 'Disappearing',
        params: { delay: 0.55, respawn: 2.5 }
      }));
      parts.push(p({
        name: `KaybolanCam_${i}R`,
        position: [3.5, 8, z],
        size: [5, 1, 5],
        color: '#ec4899',
        material: 'Glass',
        behavior: 'Disappearing',
        params: { delay: 0.55, respawn: 2.5 }
      }));
    }

    // Moving Platforms + Jump Pad Climb
    parts.push(p({
      name: 'GezenPlatform_1',
      position: [0, 8.5, -270],
      size: [7, 1.2, 7],
      color: '#f59e0b',
      behavior: 'Moving',
      params: { axis: 'x', range: 9, speed: 2.2 }
    }));
    parts.push(p({
      name: 'GezenPlatform_2',
      position: [0, 10, -286],
      size: [7, 1.2, 7],
      color: '#10b981',
      behavior: 'Moving',
      params: { axis: 'y', range: 5, speed: 2.0 }
    }));

    // Jump Pad Tower to Victory Island
    parts.push(p({ name: 'ZiplamaKulesiAlt', position: [0, 12, -304], size: [12, 2, 12], color: '#475569' }));
    parts.push(p({ name: 'SuperZiplamaPedi', position: [0, 13.3, -304], size: [5, 0.6, 5], color: '#fde047', material: 'Neon', behavior: 'JumpPad', params: { power: 92 } }));

    // Victory Island!
    parts.push(p({ name: 'ZaferAdasi', position: [0, 32, -334], size: [30, 2.5, 30], color: '#fbbf24', material: 'Plastic' }));
    parts.push(p({ name: 'Checkpoint_Final', position: [0, 33.5, -323], size: [5, 0.5, 5], color: '#22c55e', material: 'Neon', behavior: 'Checkpoint', params: { stage: 5 } }));
    parts.push(p({ name: 'ZaferKupasi', shape: 'Cylinder', position: [0, 36.5, -338], size: [3.5, 6, 3.5], color: '#fde047', material: 'Neon', behavior: 'Victory' }));
    parts.push(p({ name: 'YayVerici', position: [-8, 33.6, -335], size: [4, 0.7, 4], color: '#00e5ff', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'coil' } }));
    parts.push(p({ name: 'RoketVerici', position: [8, 33.6, -335], size: [4, 0.7, 4], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tool: 'rocket' } }));

    return {
      meta: {
        id: 'builtin_obby',
        title: 'Mega Gökkuşağı Obby',
        author: 'GekkyBlox Resmi',
        description: '5 etaplı dev gökkuşağı parkuru! Dönen lazerlerden kaç, kaybolan camları geç, zıplama pediyle Zafer Kupasına ulaş!',
        sky: 'day',
        gravity: 115,
        walkSpeed: 20,
        jumpPower: 52,
        starterTools: []
      },
      parts
    };
  }

  // ==================== 2. NEXTBOT KAÇIŞ: ARKA ODALAR ====================
  function createNextbotWorld() {
    _uid = 300;
    const parts = [];
    // Giant Backrooms Floor
    parts.push(p({ name: 'ArkaOdalarZemin', position: [0, 0, 0], size: [150, 2, 150], color: '#bfa75a', material: 'Plastic' }));
    // Perimeter Walls
    parts.push(p({ name: 'DuvarKuzey', position: [0, 12, -75], size: [152, 24, 3], color: '#d4be74', material: 'Brick' }));
    parts.push(p({ name: 'DuvarGuney', position: [0, 12, 75], size: [152, 24, 3], color: '#d4be74', material: 'Brick' }));
    parts.push(p({ name: 'DuvarBati', position: [-75, 12, 0], size: [3, 24, 152], color: '#d4be74', material: 'Brick' }));
    parts.push(p({ name: 'DuvarDogu', position: [75, 12, 0], size: [3, 24, 152], color: '#d4be74', material: 'Brick' }));

    parts.push(p({ name: 'SpawnLocation', position: [0, 1.3, 0], size: [7, 0.5, 7], color: '#38bdf8', behavior: 'SpawnLocation' }));

    // Maze Pillars & Corridors
    const walls = [
      [-28, -24, 24, 3], [28, -24, 24, 3], [-28, 24, 24, 3], [28, 24, 24, 3],
      [-42, 0, 3, 38], [42, 0, 3, 38], [0, -44, 38, 3], [0, 44, 38, 3],
      [-18, -5, 3, 18], [18, 5, 3, 18], [-52, -46, 20, 3], [52, 46, 20, 3]
    ];
    walls.forEach(([x, z, sx, sz], idx) => {
      parts.push(p({ name: `LabirentDuvar_${idx}`, position: [x, 8, z], size: [sx, 14, sz], color: '#cbb365', material: 'Wood' }));
    });

    // Escape Ramps & Safe Catwalk + Jump Pads
    parts.push(p({ name: 'UstKopru', position: [0, 11, -24], size: [36, 1.2, 7], color: '#64748b', material: 'Metal' }));
    parts.push(p({ name: 'RampaSol', shape: 'Wedge', position: [-23, 5.5, -24], size: [7, 10, 14], rotation: [0, 90, 0], color: '#94a3b8', material: 'Metal' }));
    parts.push(p({ name: 'KacisZiplama_1', position: [-55, 1.4, 55], size: [5, 0.6, 5], color: '#00e5ff', material: 'Neon', behavior: 'JumpPad', params: { power: 76 } }));
    parts.push(p({ name: 'KacisZiplama_2', position: [55, 1.4, -55], size: [5, 0.6, 5], color: '#00e5ff', material: 'Neon', behavior: 'JumpPad', params: { power: 76 } }));

    // Coins scattered around the maze
    const coinCoords = [[-35, -35], [35, -35], [-35, 35], [35, 35], [0, -60], [0, 60], [-60, 0], [60, 0], [0, 14]];
    coinCoords.forEach(([cx, cz], idx) => {
      const cy = idx === 8 ? 13.5 : 3.2;
      parts.push(p({ name: `EnerjiAltini_${idx}`, shape: 'Cylinder', position: [cx, cy, cz], size: [2, 0.5, 2], rotation: [0, 0, 90], color: '#fde047', material: 'Neon', canCollide: false, behavior: 'Coin', params: { value: 20 } }));
    });

    // 3 Distinct Nextbots!
    parts.push(p({ name: 'Nextbot_Obunga', position: [-52, 5, -52], size: [4, 8, 1], color: '#ff0044', behavior: 'Nextbot', params: { variant: 'obunga', speed: 18.5, label: 'OBUNGA' } }));
    parts.push(p({ name: 'Nextbot_Troll', position: [54, 5, 52], size: [4, 8, 1], color: '#ffffff', behavior: 'Nextbot', params: { variant: 'troll', speed: 17.2, label: 'TROLLGE' } }));
    parts.push(p({ name: 'Nextbot_Skull', position: [0, 5, -64], size: [4, 8, 1], color: '#ef4444', behavior: 'Nextbot', params: { variant: 'skull', speed: 19.4, label: 'KAFATASI' } }));

    return {
      meta: {
        id: 'builtin_nextbot',
        title: 'Nextbot Kaçış: Arka Odalar',
        author: 'GekkyBlox Resmi',
        description: 'Sarı labirentte 3 korkunç Nextbot peşinde! Hız yayını kullan, zıplama pedleriyle çatıya kaç ve altınları topla!',
        sky: 'backrooms',
        gravity: 115,
        walkSpeed: 23,
        jumpPower: 54,
        starterTools: ['coil', 'rocket']
      },
      parts
    };
  }

  // ==================== 3. SÜPER FABRİKA TYCOON ====================
  function createTycoonWorld() {
    _uid = 500;
    const parts = [];
    parts.push(p({ name: 'CimenZemin', position: [0, 0, 0], size: [120, 2, 120], color: '#3f9b42', material: 'Grass' }));
    parts.push(p({ name: 'FabrikaTabani', position: [0, 1.3, 0], size: [54, 0.6, 64], color: '#475569', material: 'Metal' }));
    parts.push(p({ name: 'SpawnLocation', position: [-14, 1.85, 22], size: [6, 0.5, 6], color: '#38bdf8', behavior: 'SpawnLocation' }));

    // Conveyor Belt running from z = -22 to z = +16 at x = 8
    parts.push(p({ name: 'AnaKonveyor', position: [8, 2.2, -3], size: [5, 1.2, 38], color: '#1e293b', behavior: 'Conveyor', params: { speed: 12, dirX: 0, dirZ: 1 } }));
    parts.push(p({ name: 'BantKorkulukSol', position: [5.2, 3.1, -3], size: [0.6, 1.2, 38], color: '#94a3b8', material: 'Metal' }));
    parts.push(p({ name: 'BantKorkulukSag', position: [10.8, 3.1, -3], size: [0.6, 1.2, 38], color: '#94a3b8', material: 'Metal' }));

    // Collector at z = +17.5
    parts.push(p({ name: 'Altinalicisi', position: [8, 2.6, 18], size: [6.4, 2.2, 3.5], color: '#22c55e', material: 'Neon', behavior: 'TycoonCollector' }));

    // Starter Free Button -> Unlocks Dropper 1
    parts.push(p({
      name: 'Buton_BaslangicUretici',
      shape: 'Cylinder',
      position: [-6, 1.9, 10],
      size: [4.2, 0.6, 4.2],
      color: '#22c55e',
      material: 'Neon',
      behavior: 'TycoonButton',
      params: { cost: 0, targetTag: 'dropper1', title: 'Üretici #1 (ÜCRETSİZ)' }
    }));

    // Dropper 1 (Unlocked by dropper1)
    parts.push(p({ name: 'Uretici1_Govde', position: [2, 5.5, -19], size: [4, 7, 4], color: '#0ea5e9', material: 'Metal', params: { tycoonTag: 'dropper1' } }));
    parts.push(p({ name: 'Uretici1_Boru', position: [6, 7.8, -19], size: [6, 1.6, 2], color: '#38bdf8', material: 'Metal', behavior: 'TycoonDropper', params: { tycoonTag: 'dropper1', interval: 1.7, value: 15, dropOffset: [2, -1.8, 0], oreColor: '#38bdf8' } }));

    // Button 2: Dropper #2 (Cost 60)
    parts.push(p({
      name: 'Buton_Uretici2',
      shape: 'Cylinder',
      position: [-6, 1.9, 1],
      size: [4.2, 0.6, 4.2],
      color: '#eab308',
      material: 'Neon',
      behavior: 'TycoonButton',
      params: { cost: 60, targetTag: 'dropper2', title: 'Altın Üretici #2 (60 Altın)' }
    }));
    parts.push(p({ name: 'Uretici2_Govde', position: [2, 5.5, -10], size: [4, 7, 4], color: '#f59e0b', material: 'Metal', params: { tycoonTag: 'dropper2' } }));
    parts.push(p({ name: 'Uretici2_Boru', position: [6, 7.8, -10], size: [6, 1.6, 2], color: '#fbbf24', material: 'Metal', behavior: 'TycoonDropper', params: { tycoonTag: 'dropper2', interval: 1.4, value: 30, dropOffset: [2, -1.8, 0], oreColor: '#fbbf24' } }));

    // Button 3: x2 Neon Upgrader Gate (Cost 150)
    parts.push(p({
      name: 'Buton_Katlayici',
      shape: 'Cylinder',
      position: [-6, 1.9, -8],
      size: [4.2, 0.6, 4.2],
      color: '#a855f7',
      material: 'Neon',
      behavior: 'TycoonButton',
      params: { cost: 150, targetTag: 'upgrader1', title: 'x2 Lazer Katlayıcı (150 Altın)' }
    }));
    parts.push(p({ name: 'KatlayiciKemer', position: [8, 4.5, 4], size: [5.4, 3.2, 1.2], color: '#c084fc', material: 'ForceField', canCollide: false, behavior: 'TycoonUpgrader', params: { tycoonTag: 'upgrader1', multiplier: 2, newColor: '#d946ef' } }));

    // Button 4: Factory Walls & Neon Roof (Cost 260)
    parts.push(p({
      name: 'Buton_FabrikaDuvarlari',
      shape: 'Cylinder',
      position: [-16, 1.9, 1],
      size: [4.2, 0.6, 4.2],
      color: '#3b82f6',
      material: 'Neon',
      behavior: 'TycoonButton',
      params: { cost: 260, targetTag: 'walls', title: 'Fabrika Binası (260 Altın)' }
    }));
    parts.push(p({ name: 'FabDuvarSol', position: [-26.5, 8, 0], size: [1.2, 13, 64], color: '#cbd5e1', material: 'Brick', params: { tycoonTag: 'walls' } }));
    parts.push(p({ name: 'FabDuvarSag', position: [26.5, 8, 0], size: [1.2, 13, 64], color: '#cbd5e1', material: 'Brick', params: { tycoonTag: 'walls' } }));
    parts.push(p({ name: 'FabDuvarArka', position: [0, 8, -31.5], size: [54, 13, 1.2], color: '#cbd5e1', material: 'Brick', params: { tycoonTag: 'walls' } }));

    // Button 5: VIP Armory + Mega Diamond Dropper (Cost 450)
    parts.push(p({
      name: 'Buton_VIPSilahlar',
      shape: 'Cylinder',
      position: [-16, 1.9, -10],
      size: [4.2, 0.6, 4.2],
      color: '#f43f5e',
      material: 'Neon',
      behavior: 'TycoonButton',
      params: { cost: 450, targetTag: 'vip', title: 'Elmas Üretici + VIP Cephanelik (450 Altın)' }
    }));
    parts.push(p({ name: 'ElmasUretici_Govde', position: [14, 5.5, -15], size: [4, 7, 4], color: '#06b6d4', material: 'Neon', params: { tycoonTag: 'vip' } }));
    parts.push(p({ name: 'ElmasUretici_Boru', position: [10, 7.8, -15], size: [6, 1.6, 2], color: '#22d3ee', material: 'Metal', behavior: 'TycoonDropper', params: { tycoonTag: 'vip', interval: 1.1, value: 75, dropOffset: [-2, -1.8, 0], oreColor: '#00ffff' } }));
    parts.push(p({ name: 'VIP_Roket', position: [-18, 2.0, -22], size: [4, 0.7, 4], color: '#ef4444', material: 'Neon', behavior: 'ToolGiver', params: { tycoonTag: 'vip', tool: 'rocket' } }));
    parts.push(p({ name: 'VIP_Kilic', position: [-11, 2.0, -22], size: [4, 0.7, 4], color: '#fbbf24', material: 'Neon', behavior: 'ToolGiver', params: { tycoonTag: 'vip', tool: 'sword' } }));

    return {
      meta: {
        id: 'builtin_tycoon',
        title: 'Süper Fabrika Tycoon',
        author: 'GekkyBlox Resmi',
        description: 'Sıfırdan dev bir otomasyon fabrikası kur! Üreticileri aç, x2 Lazer Katlayıcı ekle, duvarları inşa et ve VIP silahları kap!',
        sky: 'sunset',
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 52,
        starterTools: []
      },
      parts
    };
  }

  // ==================== 4. KILIÇ ARENASI: YÜKSEK TEPELER (SFOTH) ====================
  function createArenaWorld() {
    _uid = 700;
    const parts = [];
    // Center Battle Arena
    parts.push(p({ name: 'MerkezArena', shape: 'Cylinder', position: [0, 8, 0], size: [44, 3, 44], color: '#cbd5e1', material: 'Plastic' }));
    parts.push(p({ name: 'ArenaIcHalka', shape: 'Cylinder', position: [0, 9.6, 0], size: [22, 0.3, 22], color: '#ef4444', material: 'Neon' }));
    parts.push(p({ name: 'SpawnLocation', position: [0, 9.8, 14], size: [6, 0.5, 6], color: '#38bdf8', behavior: 'SpawnLocation' }));

    // Bridges + 4 Outer Sky Islands
    const dirs = [
      { x: 0, z: -42, bx: 0, bz: -26, bSize: [6, 1, 16], col: '#f59e0b' },
      { x: 0, z: 42, bx: 0, bz: 26, bSize: [6, 1, 16], col: '#10b981' },
      { x: -42, z: 0, bx: -26, bz: 0, bSize: [16, 1, 6], col: '#3b82f6' },
      { x: 42, z: 0, bx: 26, bz: 0, bSize: [16, 1, 6], col: '#a855f7' }
    ];
    dirs.forEach((d, idx) => {
      parts.push(p({ name: `Kopru_${idx}`, position: [d.bx, 9, d.bz], size: d.bSize, color: '#92400e', material: 'Wood' }));
      parts.push(p({ name: `KuleAda_${idx}`, position: [d.x, 8.5, d.z], size: [22, 2.5, 22], color: d.col, material: 'Plastic' }));
      parts.push(p({ name: `ZiplamaPedi_${idx}`, position: [d.x, 10.1, d.z], size: [4.5, 0.6, 4.5], color: '#00e5ff', material: 'Neon', behavior: 'JumpPad', params: { power: 75 } }));
    });

    // Gladiator Enemy Bots!
    parts.push(p({ name: 'Gladyator_Kirmizi', position: [0, 11, -42], size: [2.5, 5, 2.5], color: '#ef4444', behavior: 'NPC', params: { name: 'Kızıl Şövalye', hp: 100, speed: 14.5, damage: 18, torsoColor: '#dc2626' } }));
    parts.push(p({ name: 'Gladyator_Mor', position: [-42, 11, 0], size: [2.5, 5, 2.5], color: '#9333ea', behavior: 'NPC', params: { name: 'Gölge Savaşçı', hp: 100, speed: 15.5, damage: 20, torsoColor: '#7e22ce' } }));
    parts.push(p({ name: 'Gladyator_Altin', position: [42, 11, 0], size: [2.5, 5, 2.5], color: '#eab308', behavior: 'NPC', params: { name: 'Altın Muhafız', hp: 120, speed: 13.5, damage: 22, torsoColor: '#ca8a04' } }));

    return {
      meta: {
        id: 'builtin_arena',
        title: 'Kılıç Arenası: Yüksek Tepeler',
        author: 'GekkyBlox Resmi',
        description: 'Gökyüzü adalarında Kılıç ve Roketatar ile yapay zekalı Gladyatör Botlara karşı savaş! Düşmanları aşağı uçur ve puan topla!',
        sky: 'sunset',
        gravity: 112,
        walkSpeed: 21,
        jumpPower: 54,
        starterTools: ['sword', 'rocket', 'coil']
      },
      parts
    };
  }

  // ==================== 5. SERBEST İNŞA ADASI (SANDBOX BASEPLATE) ====================
  function createSandboxWorld() {
    _uid = 900;
    const parts = [];
    parts.push(p({ name: 'Baseplate', position: [0, 0, 0], size: [160, 2, 160], color: '#4b974b', material: 'Plastic' }));
    parts.push(p({ name: 'SpawnLocation', position: [0, 1.25, 16], size: [6, 0.5, 6], color: '#94a3b8', behavior: 'SpawnLocation' }));

    // Classic Roblox Red-Roof Starter House
    parts.push(p({ name: 'EvZemin', position: [-18, 1.3, -12], size: [20, 0.6, 20], color: '#d6d3d1', material: 'Wood' }));
    parts.push(p({ name: 'EvDuvarArka', position: [-18, 6.5, -21.5], size: [20, 10, 1], color: '#fde047', material: 'Brick' }));
    parts.push(p({ name: 'EvDuvarSol', position: [-27.5, 6.5, -12], size: [1, 10, 20], color: '#fde047', material: 'Brick' }));
    parts.push(p({ name: 'EvDuvarSag', position: [-8.5, 6.5, -12], size: [1, 10, 20], color: '#fde047', material: 'Brick' }));
    parts.push(p({ name: 'EvCatiSol', shape: 'Wedge', position: [-18, 14, -17], size: [22, 5, 11], rotation: [0, 180, 0], color: '#dc2626', material: 'Plastic' }));
    parts.push(p({ name: 'EvCatiSag', shape: 'Wedge', position: [-18, 14, -7], size: [22, 5, 11], rotation: [0, 0, 0], color: '#dc2626', material: 'Plastic' }));

    // Classic Trees
    [[22, -16], [30, 8], [-32, 18]].forEach(([tx, tz], i) => {
      parts.push(p({ name: `AgacGovde_${i}`, shape: 'Cylinder', position: [tx, 5, tz], size: [2.2, 8, 2.2], color: '#78350f', material: 'Wood' }));
      parts.push(p({ name: `AgacYaprak_${i}`, shape: 'Sphere', position: [tx, 11, tz], size: [9, 8, 9], color: '#15803d', material: 'Grass' }));
    });

    // Skate / Jump Ramp & Trampoline
    parts.push(p({ name: 'EglenceRampasi', shape: 'Wedge', position: [18, 4, -2], size: [10, 6, 16], rotation: [0, 180, 0], color: '#0ea5e9', material: 'Plastic' }));
    parts.push(p({ name: 'Trambolin', shape: 'Cylinder', position: [18, 1.5, -18], size: [8, 1, 8], color: '#a855f7', material: 'Neon', behavior: 'JumpPad', params: { power: 82 } }));

    // Interactive scripted disco block example!
    parts.push(p({
      name: 'SihirliDiskoBlogu',
      position: [0, 1.6, -4],
      size: [8, 1.2, 8],
      color: '#ec4899',
      material: 'Neon',
      script: `// Dokununca renk değiştiren ve altın veren BloxScript örneği!\nfunction onTouch(player) {\n  const renkler = ['#ff006e', '#00f5d4', '#fee440', '#8338ec', '#3a86ff'];\n  part.setColor(renkler[Math.floor(Math.random() * renkler.length)]);\n  player.giveCoins(5);\n  print('Sihirli bloğa bastın! +5 Altın');\n}`
    }));

    return {
      meta: {
        id: 'builtin_sandbox',
        title: 'Serbest İnşa Adası (Baseplate)',
        author: 'GekkyBlox Resmi',
        description: 'Klasik çivili Roblox Baseplate, başlangıç evi, trambolin, kodlanmış sihirli blok ve canlı İnşa Çekici (BTools)!',
        sky: 'day',
        gravity: 115,
        walkSpeed: 20,
        jumpPower: 52,
        starterTools: ['btools', 'sword', 'rocket', 'coil']
      },
      parts
    };
  }

  function createEmptyBaseplate() {
    _uid = 1;
    return {
      meta: {
        id: 'custom_' + Date.now(),
        title: 'Yeni Oyun Dünyam',
        author: 'Stüdyo Geliştiricisi',
        description: 'GekkyBlox Studio ile tasarlandı.',
        sky: 'day',
        gravity: 115,
        walkSpeed: 20,
        jumpPower: 52,
        starterTools: ['sword', 'btools']
      },
      parts: [
        p({ name: 'Baseplate', position: [0, 0, 0], size: [128, 2, 128], color: '#64748b', material: 'Plastic' }),
        p({ name: 'SpawnLocation', position: [0, 1.25, 0], size: [6, 0.5, 6], color: '#94a3b8', behavior: 'SpawnLocation' })
      ]
    };
  }

  window.BloxPresets = {
    getBuiltInGames() {
      return [
        { id: 'builtin_obby', icon: '🌈', badge: 'PARKUR • 5 ETAP', gradient: 'linear-gradient(135deg, #f43f5e, #f59e0b, #10b981, #3b82f6)', factory: createObbyWorld },
        { id: 'builtin_nextbot', icon: '👁️', badge: 'KORKU • KAÇIŞ', gradient: 'linear-gradient(135deg, #422006, #a16207, #09090b)', factory: createNextbotWorld },
        { id: 'builtin_tycoon', icon: '🏭', badge: 'TYCOON • OTOMASYON', gradient: 'linear-gradient(135deg, #0284c7, #7c3aed, #db2777)', factory: createTycoonWorld },
        { id: 'builtin_arena', icon: '⚔️', badge: 'SAVAŞ • BOT ARENA', gradient: 'linear-gradient(135deg, #991b1b, #ea580c, #facc15)', factory: createArenaWorld },
        { id: 'builtin_sandbox', icon: '🧱', badge: 'SANDBOX • BTOOLS', gradient: 'linear-gradient(135deg, #15803d, #0d9488, #2563eb)', factory: createSandboxWorld }
      ].map(item => {
        const w = item.factory();
        return Object.assign(item, { title: w.meta.title, description: w.meta.description });
      });
    },
    createById(id) {
      if (id === 'builtin_obby') return createObbyWorld();
      if (id === 'builtin_nextbot') return createNextbotWorld();
      if (id === 'builtin_tycoon') return createTycoonWorld();
      if (id === 'builtin_arena') return createArenaWorld();
      if (id === 'builtin_sandbox') return createSandboxWorld();
      return createEmptyBaseplate();
    },
    createEmptyBaseplate,
    makePart: p
  };
})();
