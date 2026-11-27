// GekkyBlox Authentic R6 & R15 Character Builder (Cylindrical Beveled Roblox Head, Knee/Elbow Joints, Gekdake Founder Items & Marketplace)
(function () {
  const DEFAULT_AVATAR = {
    name: 'Gekdake',
    rigType: 'R15', // R6 | R15
    headColor: '#f5cd30',
    torsoColor: '#0d69ac',
    leftArmColor: '#f5cd30',
    rightArmColor: '#f5cd30',
    leftLegColor: '#4b974b',
    rightLegColor: '#4b974b',
    bodyScale: 'classic',
    face: 'smile',
    hat: 'crown',
    backItem: 'none',
    tShirt: 'gekky',
    trail: 'none',
    isFounder: false,
    customPixels: Array(64).fill('transparent')
  };

  const OUTFIT_PRESETS = {
    gekdake_founder: {
      rigType: 'R15', headColor: '#f5cd30', torsoColor: '#111827', leftArmColor: '#111827', rightArmColor: '#111827',
      leftLegColor: '#09090b', rightLegColor: '#09090b', bodyScale: 'classic', face: 'gold', hat: 'gekky_founder', backItem: 'galaxy_wings', tShirt: 'gekky', trail: 'founder_lightning'
    },
    noob: {
      rigType: 'R6', headColor: '#f5cd30', torsoColor: '#0d69ac', leftArmColor: '#f5cd30', rightArmColor: '#f5cd30',
      leftLegColor: '#4b974b', rightLegColor: '#4b974b', bodyScale: 'classic', face: 'smile', hat: 'none', backItem: 'none', tShirt: 'none', trail: 'none'
    },
    bacon_pro: {
      rigType: 'R15', headColor: '#e5c29f', torsoColor: '#334155', leftArmColor: '#e5c29f', rightArmColor: '#e5c29f',
      leftLegColor: '#1e293b', rightLegColor: '#1e293b', bodyScale: 'classic', face: 'cool', hat: 'headphones', backItem: 'katanas', tShirt: 'cybercore', trail: 'cyber'
    },
    dominuslord: {
      rigType: 'R15', headColor: '#09090b', torsoColor: '#991b1b', leftArmColor: '#18181b', rightArmColor: '#18181b',
      leftLegColor: '#09090b', rightLegColor: '#09090b', bodyScale: 'tank', face: 'vampire', hat: 'dominus', backItem: 'wings', tShirt: 'flame', trail: 'fire'
    },
    gentleman: {
      rigType: 'R15', headColor: '#fed7aa', torsoColor: '#18181b', leftArmColor: '#18181b', rightArmColor: '#18181b',
      leftLegColor: '#27272a', rightLegColor: '#27272a', bodyScale: 'tall', face: 'cool', hat: 'tophat', backItem: 'cape', tShirt: 'tuxedo', trail: 'none'
    }
  };

  const SHOP_CATALOG = [
    // Gekdake Founder Exclusive Items!
    { id: 'founder_dominus', founderOnly: true, category: 'hat', value: 'gekky_founder', name: 'Gekdake Kurucu Dominus & Halo', icon: '👑', price: 0, desc: 'SADECE Gekdake hesabına özel dönen altın haleli Kurucu Dominus!' },
    { id: 'founder_wings', founderOnly: true, category: 'backItem', value: 'galaxy_wings', name: 'Gekdake Galaksi Altın Kanatları', icon: '🌌', price: 0, desc: 'SADECE Gekdake hesabına özel 6 kanatlı animasyonlu kozmik kanat!' },
    { id: 'founder_trail', founderOnly: true, category: 'trail', value: 'founder_lightning', name: 'Gekdake Kurucu Yıldırım Aurası', icon: '⚡', price: 0, desc: 'SADECE Gekdake hesabına özel altın ve mavi şimşek aurası!' },
    { id: 'founder_banhammer', founderOnly: true, category: 'gear', value: 'banhammer', name: 'Gekdake Ban Çekici (Ban Hammer)', icon: '🔨', price: 0, desc: 'SADECE Gekdake özel! Tek vuruşta botları yok eder ve şok dalgası yayar!' },

    // Standard Marketplace Items
    { id: 'hat_crown', category: 'hat', value: 'crown', name: 'Altın Kral Tacı', icon: '👑', price: 0, desc: 'Klasik mücevherli altın taç.' },
    { id: 'hat_tophat', category: 'hat', value: 'tophat', name: 'Roblox Silindir Şapka', icon: '🎩', price: 60, desc: 'Kırmızı kuşaklı ikonik silindir şapka.' },
    { id: 'hat_headphones', category: 'hat', value: 'headphones', name: 'Clockwork Kulaklık', icon: '🎧', price: 95, desc: 'Parlayan neon mavi oyuncu kulaklığı.' },
    { id: 'hat_valkyrie', category: 'hat', value: 'valkyrie', name: 'Valkyrie Helm', icon: '🪽', price: 250, desc: 'Altın kanatlı efsanevi Valkyrie miğferi.' },
    { id: 'hat_dominus', category: 'hat', value: 'dominus', name: 'Dominus Infernus', icon: '😈', price: 480, desc: 'Karanlık alevli nadir Dominus kapüşonu.' },
    { id: 'hat_astronaut', category: 'hat', value: 'astronaut', name: 'Uzay Kaşifi Kaskı', icon: '👨‍🚀', price: 150, desc: 'Altın vizörlü astronot kaskı.' },

    { id: 'back_cape', category: 'backItem', value: 'cape', name: 'Kraliyet Pelerini', icon: '🧣', price: 90, desc: 'Koşarken dalgalanan kırmızı pelerin.' },
    { id: 'back_katanas', category: 'backItem', value: 'katanas', name: 'Çift Samuray Katanası', icon: '⚔️', price: 170, desc: 'Sırtta çapraz samuray kılıçları.' },
    { id: 'back_wings', category: 'backItem', value: 'wings', name: 'Ateş Ejderha Kanatları', icon: '🦇', price: 320, desc: 'Parlayan neon ateş kanatları.' },
    { id: 'back_jetpack', category: 'backItem', value: 'jetpack', name: 'Siber İtici Sırt Çantası', icon: '🚀', price: 210, desc: 'Çift türbinli siber sırt roketi.' },

    { id: 'face_epic', category: 'face', value: 'epic', name: 'Epic Face', icon: '😄', price: 85, desc: 'Efsanevi Roblox Epic Face!' },
    { id: 'face_vampire', category: 'face', value: 'vampire', name: 'Kızıl Vampir', icon: '🧛', price: 110, desc: 'Kırmızı gözler ve keskin dişler.' },
    { id: 'face_gold', category: 'face', value: 'gold', name: 'Altın Milyarder Yüzü', icon: '🤩', price: 220, desc: 'Saf altından parlayan gözler.' },
    { id: 'trail_fire', category: 'trail', value: 'fire', name: 'Ateş Koşu İzi', icon: '🔥', price: 140, desc: 'Yürürken arkanda alev izi bırakır.' },
    { id: 'trail_rainbow', category: 'trail', value: 'rainbow', name: 'Gökkuşağı Yıldız İzi', icon: '🌈', price: 230, desc: 'Rengarenk neon yıldız parçacıkları.' },
    { id: 'trail_cyber', category: 'trail', value: 'cyber', name: 'Siber Elektrik İzi', icon: '⚡', price: 180, desc: 'Mavi enerji kıvılcımları.' },

    { id: 'gear_lasersword', category: 'gear', value: 'lasersword', name: 'HyperLaser Kılıcı (Gamepass)', icon: '🗡️', price: 260, desc: 'Tüm oyunlara neon Lazer Kılıcı ile başla!' },
    { id: 'gear_jetpack', category: 'gear', value: 'jetpack', name: 'Uçan Jetpack (Gamepass)', icon: '🛸', price: 340, desc: 'Tüm oyunlarda Space basılı tutarak uç!' },
    { id: 'gear_rocket', category: 'gear', value: 'rocket', name: 'Klasik Roketatar (Gamepass)', icon: '🚀', price: 220, desc: 'Her oyuna Roketatar ile başla!' },
    { id: 'gear_coil', category: 'gear', value: 'coil', name: 'Speed & Gravity Coil (Gamepass)', icon: '🌀', price: 160, desc: 'Her oyuna 1.5x Hız ve Zıplama yayıyla başla!' }
  ];

  // Sync Economy & Avatar with Active Logged-in User Account!
  function loadEconomy() {
    const acc = window.GekkyAuth?.getCurrentAccount();
    if (acc) {
      return {
        gekkyBux: acc.role === 'founder' ? 999999999 : (acc.gekkyBux ?? 1000),
        ownedIds: acc.role === 'founder' ? ['ALL'] : (acc.ownedIds || ['hat_crown']),
        equippedGears: acc.equippedGears || [],
        savedOutfits: acc.savedOutfits || [],
        isFounder: acc.role === 'founder'
      };
    }
    return { gekkyBux: 1000, ownedIds: ['hat_crown'], equippedGears: [], savedOutfits: [], isFounder: false };
  }

  function saveEconomy(eco) {
    const acc = window.GekkyAuth?.getCurrentAccount();
    if (acc) {
      acc.gekkyBux = acc.role === 'founder' ? 999999999 : eco.gekkyBux;
      acc.ownedIds = acc.role === 'founder' ? ['ALL'] : eco.ownedIds;
      acc.equippedGears = eco.equippedGears;
      acc.savedOutfits = eco.savedOutfits;
      window.GekkyAuth.saveCurrentAccount(acc);
    }
  }

  function addGekkyBux(amount) {
    const acc = window.GekkyAuth?.getCurrentAccount();
    if (!acc) return 0;
    if (acc.role === 'founder') return 999999999;
    acc.gekkyBux = Math.max(0, Math.round((acc.gekkyBux || 0) + amount));
    window.GekkyAuth.saveCurrentAccount(acc);
    return acc.gekkyBux;
  }

  function loadAvatarConfig() {
    const acc = window.GekkyAuth?.getCurrentAccount();
    if (acc && acc.avatar) {
      return Object.assign({}, DEFAULT_AVATAR, acc.avatar, {
        name: acc.displayName || acc.username,
        isFounder: acc.role === 'founder'
      });
    }
    return Object.assign({}, DEFAULT_AVATAR);
  }

  function saveAvatarConfig(cfg) {
    const acc = window.GekkyAuth?.getCurrentAccount();
    if (acc) {
      acc.avatar = Object.assign({}, DEFAULT_AVATAR, cfg);
      if (cfg.name && acc.role !== 'founder') acc.displayName = cfg.name;
      window.GekkyAuth.saveCurrentAccount(acc);
    }
  }

  // Authentic Roblox Beveled Cylindrical Head!
  function buildRobloxHead(headColor, faceType) {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.32 });

    // Main cylinder + smooth top & bottom bevel rings (true Roblox classic head silhouette!)
    const mainCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.96, 24), skinMat);
    mainCyl.castShadow = true;
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.655, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), skinMat);
    topCap.scale.y = 0.28;
    topCap.position.y = 0.46;
    const botCap = new THREE.Mesh(new THREE.SphereGeometry(0.655, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), skinMat);
    botCap.scale.y = 0.25;
    botCap.position.y = -0.46;
    group.add(mainCyl, topCap, botCap);

    // Curved front face decal wrapped onto +Z arc of the cylinder
    const faceTex = window.BloxTextures.getFaceTexture(faceType, headColor);
    const faceArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.668, 0.668, 0.94, 18, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.32 })
    );
    group.add(faceArc);
    return group;
  }

  function buildHat(hatType) {
    const g = new THREE.Group();
    if (!hatType || hatType === 'none') return g;

    if (hatType === 'gekky_founder') {
      // Exclusive Gekdake Founder Obsidian-Gold Dominus + Floating Halo!
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.54, 1.56), new THREE.MeshStandardMaterial({ color: '#09090b', metalness: 0.55, roughness: 0.2 }));
      hood.position.y = 0.08;
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 1.62), new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#d97706', emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.1 }));
      goldTrim.position.y = 0.76;
      for (let s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 1.45), new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 0.5, metalness: 0.85 }));
        wing.position.set(s * 0.92, 0.55, -0.22);
        wing.rotation.x = -0.4;
        wing.rotation.z = s * -0.28;
        g.add(wing);
      }
      // Floating Neon Halo
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.085, 12, 32),
        new THREE.MeshStandardMaterial({ color: '#00f5d4', emissive: '#00e5ff', emissiveIntensity: 1.2 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.48;
      halo.name = 'founder_halo';
      g.add(hood, goldTrim, halo);
    } else if (hatType === 'crown') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.35, 16), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8, roughness: 0.2 }));
      base.position.y = 0.68;
      g.add(base);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.18 }));
        spike.position.set(Math.cos(a) * 0.62, 0.98, Math.sin(a) * 0.62);
        g.add(spike);
      }
    } else if (hatType === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 22), new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.4 }));
      brim.position.y = 0.62;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 1.05, 22), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 }));
      top.position.y = 1.16;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 0.18, 22), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
      band.position.y = 0.76;
      g.add(brim, top, band);
    } else if (hatType === 'headphones') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.09, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.5 }));
      arc.position.y = 0.08;
      const earGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.22, 16);
      const earMat = new THREE.MeshStandardMaterial({ color: '#0284c7', emissive: '#00b4d8', emissiveIntensity: 0.5 });
      const earL = new THREE.Mesh(earGeo, earMat); earL.rotation.z = Math.PI / 2; earL.position.set(-0.74, 0.02, 0);
      const earR = earL.clone(); earR.position.x = 0.74;
      g.add(arc, earL, earR);
    } else if (hatType === 'valkyrie') {
      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.74, 0.48, 16), new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.75, roughness: 0.2 }));
      helm.position.y = 0.64;
      const wingMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.75, roughness: 0.2 });
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 1.25), wingMat);
      wingL.position.set(-0.8, 0.92, -0.2); wingL.rotation.x = -0.45; wingL.rotation.z = 0.32;
      const wingR = wingL.clone(); wingR.position.x = 0.8; wingR.rotation.z = -0.32;
      g.add(helm, wingL, wingR);
    } else if (hatType === 'dominus') {
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.35 }));
      hood.position.y = 0.08;
      const glowTrim = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.22, 1.54), new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 0.8 }));
      glowTrim.position.y = 0.74;
      g.add(hood, glowTrim);
    } else if (hatType === 'astronaut') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 20, 16), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }));
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 14), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.1 }));
      visor.position.set(0, 0.04, 0.26);
      g.add(dome, visor);
    }
    return g;
  }

  function buildBackItem(backType) {
    const g = new THREE.Group();
    if (!backType || backType === 'none') return g;

    if (backType === 'galaxy_wings') {
      const colors = ['#fbbf24', '#a855f7', '#00e5ff'];
      for (let side of [-1, 1]) {
        const wingPivot = new THREE.Group();
        wingPivot.name = side < 0 ? 'wing_l' : 'wing_r';
        for (let b = 0; b < 3; b++) {
          const mat = new THREE.MeshStandardMaterial({ color: colors[b], emissive: colors[b], emissiveIntensity: 0.65, metalness: 0.7, roughness: 0.15 });
          const blade = new THREE.Mesh(new THREE.BoxGeometry(2.15 - b * 0.3, 0.36, 0.14), mat);
          blade.position.set(side * (1.35 + b * 0.24), 0.65 - b * 0.55, -0.62);
          blade.rotation.z = side * (0.38 - b * 0.24);
          blade.rotation.y = side * -0.22;
          wingPivot.add(blade);
        }
        g.add(wingPivot);
      }
    } else if (backType === 'wings') {
      const mat = new THREE.MeshStandardMaterial({ color: '#ff2a00', emissive: '#ea580c', emissiveIntensity: 0.65, roughness: 0.25 });
      for (let side of [-1, 1]) {
        for (let b = 0; b < 3; b++) {
          const feather = new THREE.Mesh(new THREE.BoxGeometry(1.7 - b * 0.28, 0.38, 0.14), mat);
          feather.position.set(side * (1.2 + b * 0.22), 0.55 - b * 0.52, -0.62);
          feather.rotation.z = side * (0.35 - b * 0.22);
          g.add(feather);
        }
      }
    } else if (backType === 'katanas') {
      const bladeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
      const hiltMat = new THREE.MeshStandardMaterial({ color: '#dc2626' });
      for (let side of [-1, 1]) {
        const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.12), bladeMat);
        scabbard.position.set(0, 0.1, -0.62); scabbard.rotation.z = side * 0.68;
        const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.7, 0.18), hiltMat);
        hilt.position.set(side * -0.82, 1.1, -0.64); hilt.rotation.z = side * 0.68;
        g.add(scabbard, hilt);
      }
    } else if (backType === 'jetpack') {
      const tankMat = new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.6, roughness: 0.25 });
      const glowMat = new THREE.MeshStandardMaterial({ color: '#00ffff', emissive: '#00e5ff', emissiveIntensity: 0.9 });
      for (let x of [-0.45, 0.45]) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.65, 12), tankMat);
        cyl.position.set(x, 0, -0.78);
        const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 10), glowMat);
        nozzle.position.set(x, -1.0, -0.78); nozzle.rotation.x = Math.PI;
        g.add(cyl, nozzle);
      }
    } else if (backType === 'cape') {
      const cape = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.9, 0.09), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.6 }));
      cape.position.set(0, -0.55, -0.62); cape.rotation.x = 0.16;
      g.add(cape);
    }
    return g;
  }

  function buildToolMesh(toolId) {
    const g = new THREE.Group();
    if (!toolId) return g;

    if (toolId === 'banhammer') {
      // Legendary Gekdake Golden-Crimson Ban Hammer!
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 12), new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.7, roughness: 0.25 }));
      shaft.position.y = 1.2;
      const headCore = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.95, 0.95), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.9, roughness: 0.12 }));
      headCore.position.y = 2.75;
      const glowBand = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.32, 1.02), new THREE.MeshStandardMaterial({ color: '#ff0044', emissive: '#ff0044', emissiveIntensity: 1.1 }));
      glowBand.position.y = 2.75;
      g.add(shaft, headCore, glowBand);
      g.rotation.x = Math.PI / 2.3;
      g.position.set(0, -0.95, 0.35);
    } else if (toolId === 'sword' || toolId === 'lasersword') {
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

  function createNameTagSprite(nameText, color = '#ffffff', isFounder = false) {
    const c = document.createElement('canvas');
    c.width = 384; c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isFounder ? 'rgba(15, 12, 3, 0.82)' : 'rgba(15, 18, 24, 0.72)';
    ctx.beginPath(); ctx.roundRect(16, 16, 352, 64, 18); ctx.fill();
    if (isFounder) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = '900 17px Segoe UI, sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.fillText('👑 KURUCU • OWNER', 192, 35);
      ctx.font = 'bold 24px Segoe UI, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${nameText} ☑️`, 192, 64);
    } else {
      ctx.font = 'bold 26px Segoe UI, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((nameText || 'Player').slice(0, 18), 192, 49);
    }
    const tex = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sprite.scale.set(4.4, 1.1, 1);
    return sprite;
  }

  function createR6Character(cfg, showNametag = true) {
    const config = Object.assign({}, DEFAULT_AVATAR, cfg || {});
    const isR15 = config.rigType === 'R15';
    const lArmCol = config.leftArmColor || config.armColor || '#f5cd30';
    const rArmCol = config.rightArmColor || config.armColor || '#f5cd30';
    const lLegCol = config.leftLegColor || config.legColor || '#4b974b';
    const rLegCol = config.rightLegColor || config.legColor || '#4b974b';

    const root = new THREE.Group();
    const bodyHolder = new THREE.Group();
    root.add(bodyHolder);

    if (config.bodyScale === 'tall') bodyHolder.scale.set(0.95, 1.16, 0.95);
    else if (config.bodyScale === 'chibi') bodyHolder.scale.set(0.85, 0.76, 0.85);
    else if (config.bodyScale === 'tank') bodyHolder.scale.set(1.25, 1.04, 1.2);

    const torsoSideMat = new THREE.MeshStandardMaterial({ color: config.torsoColor, roughness: 0.4 });
    const torsoFrontMat = new THREE.MeshStandardMaterial({
      map: window.BloxTextures.getTorsoFrontTexture(config.torsoColor, config.tShirt || 'none', config.customPixels),
      roughness: 0.4
    });
    const torsoMats = [torsoSideMat, torsoSideMat, torsoSideMat, torsoSideMat, torsoFrontMat, torsoSideMat];

    // Torso (R15 splits upper & lower waist slightly for authentic silhouette!)
    const torso = new THREE.Group();
    torso.position.set(0, 3.0, 0);
    if (isR15) {
      const upperTorso = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.35, 1.02), torsoMats);
      upperTorso.position.y = 0.32;
      upperTorso.castShadow = true;
      const lowerTorso = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.62, 0.96), torsoSideMat);
      lowerTorso.position.y = -0.68;
      lowerTorso.castShadow = true;
      torso.add(upperTorso, lowerTorso);
    } else {
      const blockTorso = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 1.0), torsoMats);
      blockTorso.castShadow = true;
      torso.add(blockTorso);
    }
    bodyHolder.add(torso);

    const backGroup = buildBackItem(config.backItem);
    backGroup.position.set(0, 3.1, 0);
    bodyHolder.add(backGroup);

    // Cylindrical Beveled Roblox Head!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 4.05, 0);
    const headMesh = buildRobloxHead(config.headColor, config.face);
    headMesh.position.y = 0.62;
    headPivot.add(headMesh);

    const hatGroup = buildHat(config.hat);
    hatGroup.position.y = 0.62;
    headPivot.add(hatGroup);
    bodyHolder.add(headPivot);

    // Limb factory supporting both R6 solid limb and R15 Upper+Lower+Elbow/Knee joints!
    function makeArm(col, isRight) {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 });
      const shoulder = new THREE.Group();
      shoulder.position.set(isRight ? -1.52 : 1.52, 3.9, 0);
      const elbow = new THREE.Group();
      if (isR15) {
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), mat);
        upper.position.y = -0.45; upper.castShadow = true;
        elbow.position.y = -0.95;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.98, 0.92), mat);
        lower.position.y = -0.48; lower.castShadow = true;
        elbow.add(lower);
        shoulder.add(upper, elbow);
      } else {
        const solid = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.0, 0.96), mat);
        solid.position.y = -0.9; solid.castShadow = true;
        elbow.position.y = -0.9;
        shoulder.add(solid, elbow);
      }
      return { shoulder, elbow };
    }

    function makeLeg(col, isRight) {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 });
      const hip = new THREE.Group();
      hip.position.set(isRight ? -0.51 : 0.51, 2.0, 0);
      const knee = new THREE.Group();
      if (isR15) {
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.98, 0.95), mat);
        upper.position.y = -0.48; upper.castShadow = true;
        knee.position.y = -0.98;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.0, 0.92), mat);
        lower.position.y = -0.5; lower.castShadow = true;
        knee.add(lower);
        hip.add(upper, knee);
      } else {
        const solid = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.0, 0.96), mat);
        solid.position.y = -1.0; solid.castShadow = true;
        hip.add(solid, knee);
      }
      return { hip, knee };
    }

    const lArm = makeArm(lArmCol, false);
    const rArm = makeArm(rArmCol, true);
    const lLeg = makeLeg(lLegCol, false);
    const rLeg = makeLeg(rLegCol, true);

    const toolMount = new THREE.Group();
    if (isR15) {
      toolMount.position.y = 0.05;
      rArm.elbow.add(toolMount);
    } else {
      rArm.shoulder.add(toolMount);
    }

    bodyHolder.add(lArm.shoulder, rArm.shoulder, lLeg.hip, rLeg.hip);

    if (showNametag && config.name) {
      const tag = createNameTagSprite(config.name, config.tagColor || '#ffffff', !!config.isFounder);
      tag.position.set(0, config.isFounder ? 6.85 : 6.45, 0);
      root.add(tag);
    }

    return {
      root,
      config,
      torso,
      headPivot,
      leftShoulder: lArm.shoulder,
      rightShoulder: rArm.shoulder,
      leftHip: lLeg.hip,
      rightHip: rLeg.hip,
      toolMount,
      walkPhase: 0,
      idlePhase: 0,
      swingTimer: 0,
      equippedTool: null,
      setTool(toolId) {
        this.equippedTool = toolId;
        while (toolMount.children.length) toolMount.remove(toolMount.children[0]);
        if (toolId) toolMount.add(buildToolMesh(toolId));
      },
      triggerSwing() {
        this.swingTimer = 0.28;
      },
      animate(dt, horizSpeed, onGround) {
        this.idlePhase += dt * 2.2;
        if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dt);

        // Animate Gekdake Founder Halo & Galaxy Wings!
        const halo = hatGroup.getObjectByName('founder_halo');
        if (halo) {
          halo.rotation.z += dt * 2.2;
          halo.position.y = 1.48 + Math.sin(this.idlePhase * 1.8) * 0.08;
        }
        const wingL = backGroup.getObjectByName('wing_l');
        const wingR = backGroup.getObjectByName('wing_r');
        if (wingL && wingR) {
          const flap = Math.sin(this.idlePhase * (onGround ? 2.2 : 6.0)) * 0.22;
          wingL.rotation.y = flap;
          wingR.rotation.y = -flap;
        }

        if (!onGround) {
          lArm.shoulder.rotation.x = THREE.MathUtils.lerp(lArm.shoulder.rotation.x, -2.55, dt * 12);
          if (this.swingTimer <= 0) rArm.shoulder.rotation.x = THREE.MathUtils.lerp(rArm.shoulder.rotation.x, -2.55, dt * 12);
          lLeg.hip.rotation.x = THREE.MathUtils.lerp(lLeg.hip.rotation.x, 0.35, dt * 10);
          rLeg.hip.rotation.x = THREE.MathUtils.lerp(rLeg.hip.rotation.x, -0.35, dt * 10);
          if (isR15) {
            lLeg.knee.rotation.x = 0.45;
            rLeg.knee.rotation.x = 0.45;
            lArm.elbow.rotation.x = -0.25;
          }
        } else if (horizSpeed > 0.6) {
          this.walkPhase += dt * Math.min(15, horizSpeed * 0.68);
          const s = Math.sin(this.walkPhase) * 0.82;
          lLeg.hip.rotation.x = s;
          rLeg.hip.rotation.x = -s;
          lArm.shoulder.rotation.x = -s * 0.85;
          if (isR15) {
            lLeg.knee.rotation.x = Math.max(0, -s * 0.75);
            rLeg.knee.rotation.x = Math.max(0, s * 0.75);
            lArm.elbow.rotation.x = -Math.abs(s) * 0.45;
            rArm.elbow.rotation.x = this.equippedTool ? -0.35 : -Math.abs(s) * 0.45;
          }
          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = this.equippedTool ? -1.35 - s * 0.18 : s * 0.85;
          }
        } else {
          const breathe = Math.sin(this.idlePhase) * 0.04;
          lLeg.hip.rotation.x = THREE.MathUtils.lerp(lLeg.hip.rotation.x, 0, dt * 12);
          rLeg.hip.rotation.x = THREE.MathUtils.lerp(rLeg.hip.rotation.x, 0, dt * 12);
          lArm.shoulder.rotation.x = THREE.MathUtils.lerp(lArm.shoulder.rotation.x, breathe, dt * 12);
          lArm.shoulder.rotation.z = 0.04 + breathe * 0.5;
          rArm.shoulder.rotation.z = -0.04 - breathe * 0.5;
          if (isR15) {
            lLeg.knee.rotation.x = THREE.MathUtils.lerp(lLeg.knee.rotation.x, 0, dt * 12);
            rLeg.knee.rotation.x = THREE.MathUtils.lerp(rLeg.knee.rotation.x, 0, dt * 12);
            lArm.elbow.rotation.x = THREE.MathUtils.lerp(lArm.elbow.rotation.x, 0, dt * 12);
            rArm.elbow.rotation.x = THREE.MathUtils.lerp(rArm.elbow.rotation.x, 0, dt * 12);
          }
          if (this.swingTimer <= 0) {
            rArm.shoulder.rotation.x = THREE.MathUtils.lerp(rArm.shoulder.rotation.x, this.equippedTool ? -1.4 : -breathe, dt * 12);
          }
        }

        if (this.swingTimer > 0) {
          const prog = 1 - this.swingTimer / 0.28;
          rArm.shoulder.rotation.x = -2.65 + prog * 2.6;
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
