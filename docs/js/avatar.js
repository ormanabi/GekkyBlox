// GekkyBlox Full Avatar Creator, Body Proportions, Hats, Wings/Backpacks, Custom Pixel T-Shirt & GekkyBux Shop!
(function () {
  const DEFAULT_AVATAR = {
    name: 'GekkyOyuncu',
    headColor: '#f5cd30',
    torsoColor: '#0d69ac',
    leftArmColor: '#f5cd30',
    rightArmColor: '#f5cd30',
    leftLegColor: '#4b974b',
    rightLegColor: '#4b974b',
    bodyScale: 'classic', // classic | tall | chibi | tank
    face: 'smile',
    hat: 'crown',
    backItem: 'none', // none | wings | katanas | jetpack | cape
    tShirt: 'gekky', // none | gekky | flame | tuxedo | cybercore | custom
    trail: 'none', // none | fire | rainbow | cyber
    customPixels: Array(64).fill('transparent')
  };

  const OUTFIT_PRESETS = {
    noob: {
      headColor: '#f5cd30', torsoColor: '#0d69ac', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#4b974b', rightLegColor: '#4b974b', bodyScale: 'classic', face: 'smile', hat: 'none', backItem: 'none', tShirt: 'none', trail: 'none'
    },
    gekkyking: {
      headColor: '#f5cd30', torsoColor: '#6d28d9', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#1e1b4b', rightLegColor: '#1e1b4b', bodyScale: 'classic', face: 'gold', hat: 'crown', backItem: 'cape', tShirt: 'gekky', trail: 'rainbow'
    },
    cyber: {
      headColor: '#0f172a', torsoColor: '#0284c7', leftArmColor: '#1e293b', rightArmColor: '#0ea5e9',
      leftLegColor: '#0f172a', rightLegColor: '#0f172a', bodyScale: 'tall', face: 'robot', hat: 'headphones', backItem: 'jetpack', tShirt: 'cybercore', trail: 'cyber'
    },
    dominuslord: {
      headColor: '#09090b', torsoColor: '#991b1b', leftArmColor: '#18181b', rightArmColor: '#18181b',
      leftLegColor: '#09090b', rightLegColor: '#09090b', bodyScale: 'tank', face: 'vampire', hat: 'dominus', backItem: 'wings', tShirt: 'flame', trail: 'fire'
    },
    gentleman: {
      headColor: '#fed7aa', torsoColor: '#18181b', leftArmColor: '#18181b', rightArmColor: '#18181b',
      leftLegColor: '#27272a', rightLegColor: '#27272a', bodyScale: 'classic', face: 'cool', hat: 'tophat', backItem: 'katanas', tShirt: 'tuxedo', trail: 'none'
    }
  };

  // GekkyBux Marketplace Catalog!
  const SHOP_CATALOG = [
    // Free starters (owned by default)
    { id: 'hat_crown', category: 'hat', value: 'crown', name: 'Altın Kral Tacı', icon: '👑', price: 0, desc: 'Klasik GekkyBlox mücevherli kral tacı.' },
    { id: 'hat_tophat', category: 'hat', value: 'tophat', name: 'Asil Silindir Şapka', icon: '🎩', price: 60, desc: 'Kırmızı kuşaklı şık silindir şapka.' },
    { id: 'hat_headphones', category: 'hat', value: 'headphones', name: 'Neon Oyuncu Kulaklığı', icon: '🎧', price: 85, desc: 'Parlayan siber mavi oyuncu kulaklığı.' },
    { id: 'hat_valkyrie', category: 'hat', value: 'valkyrie', name: 'Valkyrie Savaş Miğferi', icon: '🪽', price: 180, desc: 'Altın kanatlı efsanevi savaşçı miğferi.' },
    { id: 'hat_dominus', category: 'hat', value: 'dominus', name: 'Dominus İnfernus', icon: '😈', price: 350, desc: 'GekkyBlox mağazasının en nadir karanlık kapüşonu!' },
    { id: 'hat_astronaut', category: 'hat', value: 'astronaut', name: 'Uzay Kaşifi Kaskı', icon: '👨‍🚀', price: 150, desc: 'Altın vizörlü tam boy astronot kaskı.' },

    // Back Accessories
    { id: 'back_cape', category: 'backItem', value: 'cape', name: 'Kraliyet Pelerini', icon: '🧣', price: 90, desc: 'Koşarken arkanda dalgalanan kızıl pelerin.' },
    { id: 'back_katanas', category: 'backItem', value: 'katanas', name: 'Çift Samuray Katanası', icon: '⚔️', price: 160, desc: 'Sırtta çapraz taşınan çifte samuray kılıcı.' },
    { id: 'back_wings', category: 'backItem', value: 'wings', name: 'Ejderha Ateş Kanatları', icon: '🦇', price: 280, desc: 'Devasa parlayan neon ejderha kanatları!' },
    { id: 'back_jetpack', category: 'backItem', value: 'jetpack', name: 'Siber Jetpack Görünümü', icon: '🚀', price: 200, desc: 'Çift iticili neon sırt roketi.' },

    // Faces & Trails
    { id: 'face_epic', category: 'face', value: 'epic', name: 'Efsanevi Epic Face', icon: '😄', price: 75, desc: 'İkonik dev gülümseme yüzü!' },
    { id: 'face_vampire', category: 'face', value: 'vampire', name: 'Kızıl Vampir Yüzü', icon: '🧛', price: 110, desc: 'Parlayan kırmızı gözler ve sivri dişler.' },
    { id: 'face_gold', category: 'face', value: 'gold', name: 'Milyarder Altın Gözler', icon: '🤩', price: 190, desc: 'Saf altından parlayan gözler.' },
    { id: 'trail_fire', category: 'trail', value: 'fire', name: 'Ateş Koşu İzi (Aura)', icon: '🔥', price: 140, desc: 'Yürürken arkanda alev parçacıkları bırakır!' },
    { id: 'trail_rainbow', category: 'trail', value: 'rainbow', name: 'Gökkuşağı Yıldız İzi', icon: '🌈', price: 220, desc: 'Koşarken rengarenk neon yıldızlar saçar!' },
    { id: 'trail_cyber', category: 'trail', value: 'cyber', name: 'Siber Yıldırım Aurası', icon: '⚡', price: 175, desc: 'Elektrik mavisi enerji kıvılcımları.' },

    // Gamepass Permanent Gears (usable in ANY game!)
    { id: 'gear_lasersword', category: 'gear', value: 'lasersword', name: 'VIP Lazer Kılıcı (Gamepass)', icon: '🗡️', price: 240, desc: 'Kuşandığında TÜM oyunlara tek atan neon Lazer Kılıcı ile başlarsın!' },
    { id: 'gear_jetpack', category: 'gear', value: 'jetpack', name: 'Uçan Jetpack (Gamepass)', icon: '🛸', price: 320, desc: 'Kuşandığında TÜM oyunlarda havada uçmanı sağlayan Jetpack verir!' },
    { id: 'gear_rocket', category: 'gear', value: 'rocket', name: 'Kalıcı Roketatar (Gamepass)', icon: '🚀', price: 210, desc: 'Her oyuna çantanda hazır Roketatar ile başla!' },
    { id: 'gear_coil', category: 'gear', value: 'coil', name: 'Kalıcı Süper Yay (Gamepass)', icon: '🌀', price: 150, desc: 'Her oyuna 1.5x hız ve zıplama yayıyla başla!' }
  ];

  const DEFAULT_ECONOMY = {
    gekkyBux: 750, // Generous starter balance so the player can shop right away!
    ownedIds: ['hat_crown'],
    equippedGears: [],
    savedOutfits: []
  };

  function loadEconomy() {
    try {
      const raw = localStorage.getItem('gekkyblox_economy');
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({}, DEFAULT_ECONOMY, parsed);
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_ECONOMY));
  }

  function saveEconomy(eco) {
    try {
      localStorage.setItem('gekkyblox_economy', JSON.stringify(eco));
    } catch (_) {}
  }

  function addGekkyBux(amount) {
    const eco = loadEconomy();
    eco.gekkyBux = Math.max(0, Math.round((eco.gekkyBux || 0) + amount));
    saveEconomy(eco);
    return eco.gekkyBux;
  }

  function loadAvatarConfig() {
    try {
      const raw = localStorage.getItem('gekkyblox_avatar');
      if (raw) return Object.assign({}, DEFAULT_AVATAR, JSON.parse(raw));
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_AVATAR));
  }

  function saveAvatarConfig(cfg) {
    try {
      localStorage.setItem('gekkyblox_avatar', JSON.stringify(cfg));
    } catch (_) {}
  }

  function buildHat(hatType) {
    const g = new THREE.Group();
    if (!hatType || hatType === 'none') return g;

    if (hatType === 'crown') {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.72, 0.35, 12),
        new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.75, roughness: 0.2 })
      );
      base.position.y = 0.72;
      g.add(base);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.38, 4),
          new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.8, roughness: 0.2 })
        );
        spike.position.set(Math.cos(a) * 0.62, 1.02, Math.sin(a) * 0.62);
        g.add(spike);
        const gem = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 8, 8),
          new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#ef4444' : '#00e5ff', emissive: i % 2 === 0 ? '#7f1d1d' : '#0284c7' })
        );
        gem.position.set(Math.cos(a) * 0.72, 0.72, Math.sin(a) * 0.72);
        g.add(gem);
      }
    } else if (hatType === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 20), new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.4 }));
      brim.position.y = 0.66;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 1.05, 20), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 }));
      top.position.y = 1.2;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.18, 20), new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.3 }));
      band.position.y = 0.8;
      g.add(brim, top, band);
    } else if (hatType === 'headphones') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.5, roughness: 0.25 }));
      arc.position.y = 0.12;
      const earGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14);
      const earMat = new THREE.MeshStandardMaterial({ color: '#0284c7', emissive: '#00b4d8', emissiveIntensity: 0.45 });
      const earL = new THREE.Mesh(earGeo, earMat);
      earL.rotation.z = Math.PI / 2; earL.position.set(-0.76, 0.05, 0);
      const earR = earL.clone(); earR.position.x = 0.76;
      g.add(arc, earL, earR);
    } else if (hatType === 'valkyrie') {
      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.76, 0.5, 12), new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.75, roughness: 0.2 }));
      helm.position.y = 0.68;
      const wingMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.7, roughness: 0.25 });
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 1.2), wingMat);
      wingL.position.set(-0.82, 0.95, -0.2); wingL.rotation.x = -0.45; wingL.rotation.z = 0.32;
      const wingR = wingL.clone(); wingR.position.x = 0.82; wingR.rotation.z = -0.32;
      g.add(helm, wingL, wingR);
    } else if (hatType === 'dominus') {
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.52, 1.52), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 }));
      hood.position.y = 0.08;
      const glowTrim = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 1.56), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.8 }));
      glowTrim.position.y = 0.75;
      const hornMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.6 });
      const hL = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 6), hornMat);
      hL.position.set(-0.85, 0.85, 0); hL.rotation.z = 0.45;
      const hR = hL.clone(); hR.position.x = 0.85; hR.rotation.z = -0.45;
      g.add(hood, glowTrim, hL, hR);
    } else if (hatType === 'astronaut') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 16), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }));
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 14), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.1 }));
      visor.position.set(0, 0.05, 0.28);
      g.add(dome, visor);
    }
    return g;
  }

  function buildBackItem(backType) {
    const g = new THREE.Group();
    if (!backType || backType === 'none') return g;

    if (backType === 'wings') {
      const mat = new THREE.MeshStandardMaterial({ color: '#ff2a00', emissive: '#ea580c', emissiveIntensity: 0.65, roughness: 0.25 });
      for (let side of [-1, 1]) {
        for (let b = 0; b < 3; b++) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(1.7 - b * 0.28, 0.38, 0.14), mat);
          feather.position.set(side * (1.2 + b * 0.22), 0.55 - b * 0.52, -0.62);
          feather.rotation.z = side * (0.35 - b * 0.22);
          feather.rotation.y = side * -0.25;
          g.add(feather);
        }
      }
    } else if (backType === 'katanas') {
      const bladeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
      const hiltMat = new THREE.MeshStandardMaterial({ color: '#dc2626' });
      for (let side of [-1, 1]) {
        const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.12), bladeMat);
        scabbard.position.set(0, 0.1, -0.62);
        scabbard.rotation.z = side * 0.68;
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.7, 0.18), hiltMat);
        hilt.position.set(side * -0.82, 1.1, -0.64);
        hilt.rotation.z = side * 0.68;
        g.add(scabbard, hilt);
      }
    } else if (backType === 'jetpack') {
      const tankMat = new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.6, roughness: 0.25 });
      const glowMat = new THREE.MeshStandardMaterial({ color: '#00ffff', emissive: '#00e5ff', emissiveIntensity: 0.9 });
      for (let x of [-0.45, 0.45]) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.65, 12), tankMat);
        cyl.position.set(x, 0, -0.78);
        const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 10), glowMat);
        nozzle.position.set(x, -1.0, -0.78);
        nozzle.rotation.x = Math.PI;
        g.add(cyl, nozzle);
      }
    } else if (backType === 'cape') {
      const cape = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 2.9, 0.09),
        new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.6 })
      );
      cape.position.set(0, -0.55, -0.62);
      cape.rotation.x = 0.16;
      g.add(cape);
    }
    return g;
  }

  function buildToolMesh(toolId) {
    const g = new THREE.Group();
    if (!toolId) return g;

    if (toolId === 'sword' || toolId === 'lasersword') {
      const isLaser = toolId === 'lasersword';
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: isLaser ? '#00e5ff' : '#f59e0b', metalness: 0.7 }));
      guard.position.y = 0.35;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 2.75, 0.09),
        new THREE.MeshStandardMaterial(isLaser
          ? { color: '#ff007f', emissive: '#ff007f', emissiveIntensity: 1.1, roughness: 0.1 }
          : { color: '#e2e8f0', metalness: 0.88, roughness: 0.15 })
      );
      blade.position.y = 1.75;
      g.add(handle, guard, blade);
      g.rotation.x = Math.PI / 2.2;
      g.position.set(0, -0.95, 0.35);
    } else if (toolId === 'rocket') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.3, 12), new THREE.MeshStandardMaterial({ color: '#2563eb', metalness: 0.5 }));
      tube.rotation.x = Math.PI / 2; tube.position.set(0, -0.65, 0.65);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.32, 12), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
      tip.rotation.x = Math.PI / 2; tip.position.set(0, -0.65, 1.75);
      g.add(tube, tip);
    } else if (toolId === 'coil') {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 18), new THREE.MeshStandardMaterial({ color: '#00e5ff', emissive: '#0284c7', emissiveIntensity: 0.6 }));
      torus.position.set(0, -0.5, 0);
      g.add(torus);
    } else if (toolId === 'jetpack') {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.38), new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.8 }));
      orb.position.set(0, -0.95, 0.35);
      g.add(orb);
    } else if (toolId === 'btools') {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8), new THREE.MeshStandardMaterial({ color: '#92400e' }));
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.42), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.4 }));
      head.position.y = 0.62;
      g.add(stick, head);
      g.rotation.x = Math.PI / 2.4;
      g.position.set(0, -0.9, 0.3);
    }
    return g;
  }

  function createNameTagSprite(nameText, color = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10, 14, 24, 0.68)';
    ctx.beginPath(); ctx.roundRect(18, 12, 220, 40, 14); ctx.fill();
    ctx.font = 'bold 24px Segoe UI, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText((nameText || 'Oyuncu').slice(0, 16), 128, 33);
    const tex = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sprite.scale.set(3.4, 0.85, 1);
    return sprite;
  }

  function createR6Character(cfg, showNametag = true) {
    const config = Object.assign({}, DEFAULT_AVATAR, cfg || {});
    // Backward compatibility if single armColor/legColor passed by NPCs
    const lArmCol = config.leftArmColor || config.armColor || '#f5cd30';
    const rArmCol = config.rightArmColor || config.armColor || '#f5cd30';
    const lLegCol = config.leftLegColor || config.legColor || '#4b974b';
    const rLegCol = config.rightLegColor || config.legColor || '#4b974b';

    const root = new THREE.Group();
    const bodyHolder = new THREE.Group();
    root.add(bodyHolder);

    // Apply Body Proportions!
    if (config.bodyScale === 'tall') bodyHolder.scale.set(0.95, 1.16, 0.95);
    else if (config.bodyScale === 'chibi') bodyHolder.scale.set(0.85, 0.76, 0.85);
    else if (config.bodyScale === 'tank') bodyHolder.scale.set(1.25, 1.04, 1.2);

    const torsoSideMat = new THREE.MeshStandardMaterial({ color: config.torsoColor, roughness: 0.42 });
    const torsoFrontMat = new THREE.MeshStandardMaterial({
      map: window.BloxTextures.getTorsoFrontTexture(config.torsoColor, config.tShirt || 'none', config.customPixels),
      roughness: 0.42
    });
    const torsoMats = [torsoSideMat, torsoSideMat, torsoSideMat, torsoSideMat, torsoFrontMat, torsoSideMat];

    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 1.0), torsoMats);
    torso.position.set(0, 3.0, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyHolder.add(torso);

    const backGroup = buildBackItem(config.backItem);
    backGroup.position.set(0, 3.1, 0);
    bodyHolder.add(backGroup);

    const headSideMat = new THREE.MeshStandardMaterial({ color: config.headColor, roughness: 0.35 });
    const headFrontMat = new THREE.MeshStandardMaterial({
      map: window.BloxTextures.getFaceTexture(config.face, config.headColor),
      roughness: 0.35
    });
    const headMats = [headSideMat, headSideMat, headSideMat, headSideMat, headFrontMat, headSideMat];
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 4.05, 0);
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 1.25), headMats);
    headMesh.position.y = 0.62;
    headMesh.castShadow = true;
    headPivot.add(headMesh);

    const hatGroup = buildHat(config.hat);
    hatGroup.position.y = 0.62;
    headPivot.add(hatGroup);
    bodyHolder.add(headPivot);

    const leftShoulder = new THREE.Group();
    leftShoulder.position.set(1.52, 3.9, 0);
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.0, 0.96), new THREE.MeshStandardMaterial({ color: lArmCol, roughness: 0.42 }));
    leftArm.position.y = -0.9; leftArm.castShadow = true;
    leftShoulder.add(leftArm);
    bodyHolder.add(leftShoulder);

    const rightShoulder = new THREE.Group();
    rightShoulder.position.set(-1.52, 3.9, 0);
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.0, 0.96), new THREE.MeshStandardMaterial({ color: rArmCol, roughness: 0.42 }));
    rightArm.position.y = -0.9; rightArm.castShadow = true;
    rightShoulder.add(rightArm);

    const toolMount = new THREE.Group();
    rightShoulder.add(toolMount);
    bodyHolder.add(rightShoulder);

    const leftHip = new THREE.Group();
    leftHip.position.set(0.51, 2.0, 0);
    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.0, 0.96), new THREE.MeshStandardMaterial({ color: lLegCol, roughness: 0.42 }));
    leftLeg.position.y = -1.0; leftLeg.castShadow = true;
    leftHip.add(leftLeg);
    bodyHolder.add(leftHip);

    const rightHip = new THREE.Group();
    rightHip.position.set(-0.51, 2.0, 0);
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.0, 0.96), new THREE.MeshStandardMaterial({ color: rLegCol, roughness: 0.42 }));
    rightLeg.position.y = -1.0; rightLeg.castShadow = true;
    rightHip.add(rightLeg);
    bodyHolder.add(rightHip);

    if (showNametag && config.name) {
      const tag = createNameTagSprite(config.name, config.tagColor || '#ffffff');
      tag.position.set(0, 6.45, 0);
      root.add(tag);
    }

    return {
      root,
      config,
      torso,
      headPivot,
      leftShoulder,
      rightShoulder,
      leftHip,
      rightHip,
      toolMount,
      walkPhase: 0,
      swingTimer: 0,
      equippedTool: null,
      setTool(toolId) {
        this.equippedTool = toolId;
        while (toolMount.children.length) toolMount.remove(toolMount.children[0]);
        if (toolId) toolMount.add(buildToolMesh(toolId));
      },
      triggerSwing() {
        this.swingTimer = 0.26;
      },
      animate(dt, horizSpeed, onGround) {
        if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dt);
        if (!onGround) {
          leftShoulder.rotation.x = THREE.MathUtils.lerp(leftShoulder.rotation.x, -2.5, dt * 12);
          if (this.swingTimer <= 0) rightShoulder.rotation.x = THREE.MathUtils.lerp(rightShoulder.rotation.x, -2.5, dt * 12);
          leftHip.rotation.x = THREE.MathUtils.lerp(leftHip.rotation.x, 0.35, dt * 10);
          rightHip.rotation.x = THREE.MathUtils.lerp(rightHip.rotation.x, -0.35, dt * 10);
        } else if (horizSpeed > 0.6) {
          this.walkPhase += dt * Math.min(14, horizSpeed * 0.65);
          const s = Math.sin(this.walkPhase) * 0.78;
          leftHip.rotation.x = s;
          rightHip.rotation.x = -s;
          leftShoulder.rotation.x = -s * 0.85;
          if (this.swingTimer <= 0) rightShoulder.rotation.x = this.equippedTool ? -1.35 - s * 0.2 : s * 0.85;
        } else {
          leftHip.rotation.x = THREE.MathUtils.lerp(leftHip.rotation.x, 0, dt * 12);
          rightHip.rotation.x = THREE.MathUtils.lerp(rightHip.rotation.x, 0, dt * 12);
          leftShoulder.rotation.x = THREE.MathUtils.lerp(leftShoulder.rotation.x, 0, dt * 12);
          if (this.swingTimer <= 0) rightShoulder.rotation.x = THREE.MathUtils.lerp(rightShoulder.rotation.x, this.equippedTool ? -1.4 : 0, dt * 12);
        }
        if (this.swingTimer > 0) {
          const prog = 1 - this.swingTimer / 0.26;
          rightShoulder.rotation.x = -2.6 + prog * 2.5;
        }
      }
    };
  }

  window.BloxAvatar = {
    DEFAULT_AVATAR,
    OUTFIT_PRESETS,
    SHOP_CATALOG,
    loadEconomy,
    saveEconomy,
    addGekkyBux,
    loadAvatarConfig,
    saveAvatarConfig,
    createR6Character,
    createNameTagSprite
  };
})();
