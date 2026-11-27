// GekkyBlox Procedural Roblox-Style Textures, Faces, Custom T-Shirts & Materials
(function () {
  const cache = {};

  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    return c;
  }

  function getStudTexture() {
    if (cache.stud) return cache.stud;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.09)';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
      ctx.beginPath();
      ctx.arc(66, 68, 34, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(64, 64, 33, 0, Math.PI * 2);
      ctx.fillStyle = '#f4f4f4';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(64, 64, 18, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    cache.stud = tex;
    return tex;
  }

  function getGrassTexture() {
    if (cache.grass) return cache.grass;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#d9f2d0';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.12)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 8);
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    cache.grass = tex;
    return tex;
  }

  function getBrickTexture() {
    if (cache.brick) return cache.brick;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e5e5e5';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 4;
      for (let row = 0; row < 4; row++) {
        const y = row * 32;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const offset = (row % 2) * 32;
        for (let col = 0; col < 3; col++) {
          const x = (col * 64 + offset) % w;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
        }
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    cache.brick = tex;
    return tex;
  }

  function getWoodTexture() {
    if (cache.wood) return cache.wood;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ece0d1';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(80,45,15,0.08)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, i * 4.6, w, 2.2);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, 64);
      ctx.strokeRect(0, 64, w, 64);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    cache.wood = tex;
    return tex;
  }

  function getConveyorTexture() {
    if (cache.conveyor) return cache.conveyor;
    const c = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#252a34';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      for (let y of [36, 96]) {
        ctx.beginPath();
        ctx.moveTo(26, y + 18); ctx.lineTo(64, y - 16); ctx.lineTo(102, y + 18);
        ctx.stroke();
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    cache.conveyor = tex;
    return tex;
  }

  function getSpawnDecalTexture() {
    if (cache.spawn) return cache.spawn;
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(14, 14, w - 28, h - 28);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(128, 128, 52, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * 68, 128 + Math.sin(a) * 68);
        ctx.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96);
        ctx.stroke();
      }
    });
    const tex = new THREE.CanvasTexture(c);
    cache.spawn = tex;
    return tex;
  }

  function getFaceTexture(faceType = 'smile', bgHex = '#f5cd30') {
    const key = `face_${faceType}_${bgHex}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#111111';
      ctx.strokeStyle = '#111111';
      ctx.lineCap = 'round';

      if (faceType === 'cool') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(34, 82, 82, 46);
        ctx.fillRect(140, 82, 82, 46);
        ctx.fillRect(114, 92, 28, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(46, 90, 26, 10);
        ctx.fillRect(152, 90, 26, 10);
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(128, 155, 36, 0.15 * Math.PI, 0.78 * Math.PI);
        ctx.stroke();
      } else if (faceType === 'epic') {
        ctx.beginPath();
        ctx.arc(86, 96, 16, 0, Math.PI * 2);
        ctx.arc(170, 96, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(81, 91, 5, 0, Math.PI * 2);
        ctx.arc(165, 91, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(128, 142, 52, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(128, 168, 26, Math.PI, Math.PI * 2);
        ctx.fill();
      } else if (faceType === 'angry') {
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(62, 76); ctx.lineTo(106, 96);
        ctx.moveTo(194, 76); ctx.lineTo(150, 96);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(86, 108, 12, 0, Math.PI * 2);
        ctx.arc(170, 108, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(128, 186, 34, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (faceType === 'robot') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(46, 78, 164, 52);
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(66, 92, 42, 24);
        ctx.fillRect(148, 92, 42, 24);
        ctx.fillRect(78, 162, 100, 14);
      } else if (faceType === 'vampire') {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(86, 96, 14, 0, Math.PI * 2);
        ctx.arc(170, 96, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(76, 158); ctx.lineTo(180, 158);
        ctx.stroke();
        // White fangs
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(90, 158); ctx.lineTo(100, 184); ctx.lineTo(110, 158); ctx.fill();
        ctx.beginPath(); ctx.moveTo(146, 158); ctx.lineTo(156, 184); ctx.lineTo(166, 158); ctx.fill();
      } else if (faceType === 'gold') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(86, 98, 18, 0, Math.PI * 2);
        ctx.arc(170, 98, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(80, 90, 10, 10);
        ctx.fillRect(164, 90, 10, 10);
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(128, 142, 38, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(88, 98, 11, 17, 0, 0, Math.PI * 2);
        ctx.ellipse(168, 98, 11, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(128, 136, 42, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    });
    const tex = new THREE.CanvasTexture(c);
    cache[key] = tex;
    return tex;
  }

  function getTorsoFrontTexture(torsoColor = '#0d69ac', tShirt = 'none', customPixels = null) {
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = torsoColor;
      ctx.fillRect(0, 0, w, h);

      if (tShirt === 'gekky') {
        // Bold GekkyBlox G-Crown emblem
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath(); ctx.roundRect(48, 48, 160, 160, 24); ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.font = '900 105px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('G', 128, 138);
      } else if (tShirt === 'flame') {
        ctx.fillStyle = '#ff2a00';
        ctx.beginPath();
        ctx.moveTo(128, 44); ctx.quadraticCurveTo(196, 120, 168, 198);
        ctx.lineTo(88, 198); ctx.quadraticCurveTo(60, 120, 128, 44);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(128, 92); ctx.quadraticCurveTo(164, 145, 148, 198);
        ctx.lineTo(108, 198); ctx.quadraticCurveTo(92, 145, 128, 92);
        ctx.fill();
      } else if (tShirt === 'tuxedo') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(88, 0); ctx.lineTo(168, 0); ctx.lineTo(128, 140); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(120, 18, 16, 95);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 218, 256, 38);
      } else if (tShirt === 'cybercore') {
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 8;
        ctx.strokeRect(52, 52, 152, 152);
        ctx.fillStyle = '#00e5ff';
        ctx.beginPath(); ctx.arc(128, 128, 36, 0, Math.PI * 2); ctx.fill();
      } else if (tShirt === 'custom' && Array.isArray(customPixels) && customPixels.length === 64) {
        const cell = 20;
        const start = (256 - cell * 8) / 2;
        for (let i = 0; i < 64; i++) {
          const col = customPixels[i];
          if (col && col !== 'transparent') {
            const px = start + (i % 8) * cell;
            const py = start + Math.floor(i / 8) * cell;
            ctx.fillStyle = col;
            ctx.fillRect(px, py, cell + 0.6, cell + 0.6);
          }
        }
      }
    });
    return new THREE.CanvasTexture(c);
  }

  function getNextbotTexture(variant = 'obunga') {
    const key = `nextbot_${variant}`;
    if (cache[key]) return cache[key];
    const c = makeCanvas(256, 256, (ctx, w, h) => {
      if (variant === 'troll') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(12, 12, w - 24, h - 24);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(82, 92, 18, 0, Math.PI * 2);
        ctx.arc(174, 92, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(128, 132, 74, 0.08 * Math.PI, 0.92 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(68, 86, 10, 10);
        ctx.fillRect(160, 86, 10, 10);
      } else if (variant === 'skull') {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(128, 110, 82, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(82, 150, 92, 66);
        ctx.fillStyle = '#ff0044';
        ctx.beginPath();
        ctx.arc(94, 112, 24, 0, Math.PI * 2);
        ctx.arc(162, 112, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#09090b';
        for (let x = 94; x <= 162; x += 17) ctx.fillRect(x, 178, 8, 34);
      } else {
        const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 130);
        grad.addColorStop(0, '#3b2418');
        grad.addColorStop(1, '#090607');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(82, 98, 28, 20, 0, 0, Math.PI * 2);
        ctx.ellipse(174, 98, 28, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050505';
        ctx.beginPath();
        ctx.arc(84, 98, 11, 0, Math.PI * 2);
        ctx.arc(172, 98, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(128, 184, 42, 34, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const tex = new THREE.CanvasTexture(c);
    cache[key] = tex;
    return tex;
  }

  function createPartMaterial(partData) {
    const color = new THREE.Color(partData.color || '#a3a2a5');
    const matType = partData.material || 'Plastic';
    const opacity = 1 - (partData.transparency || 0);
    const transparent = opacity < 0.99 || matType === 'Glass' || matType === 'ForceField';

    if (matType === 'Neon' || matType === 'Lava') {
      return new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: matType === 'Lava' ? 0.95 : 0.8,
        roughness: 0.2,
        metalness: 0.05,
        transparent,
        opacity
      });
    }

    if (partData.behavior === 'SpawnLocation') {
      const topMat = new THREE.MeshStandardMaterial({ map: getSpawnDecalTexture(), roughness: 0.45, transparent, opacity });
      const sideMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, transparent, opacity });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    if (partData.behavior === 'Conveyor') {
      const convTex = getConveyorTexture().clone();
      convTex.needsUpdate = true;
      convTex.wrapS = THREE.RepeatWrapping;
      convTex.wrapT = THREE.RepeatWrapping;
      convTex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[2] || 8) / 4));
      const topMat = new THREE.MeshStandardMaterial({ map: convTex, roughness: 0.6 });
      const sideMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    if (matType === 'Plastic' && (!partData.shape || partData.shape === 'Block')) {
      const sx = Math.max(1, Math.round((partData.size?.[0] || 4) / 1.5));
      const sz = Math.max(1, Math.round((partData.size?.[2] || 4) / 1.5));
      const studTex = getStudTexture().clone();
      studTex.needsUpdate = true;
      studTex.wrapS = THREE.RepeatWrapping;
      studTex.wrapT = THREE.RepeatWrapping;
      studTex.repeat.set(sx, sz);
      const topMat = new THREE.MeshStandardMaterial({ color, map: studTex, roughness: 0.38, metalness: 0.04, transparent, opacity });
      const sideMat = new THREE.MeshStandardMaterial({ color, roughness: 0.44, metalness: 0.04, transparent, opacity });
      return [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    }

    const opts = { color, roughness: 0.45, metalness: 0.05, transparent, opacity };
    if (matType === 'SmoothPlastic') opts.roughness = 0.25;
    else if (matType === 'Metal') { opts.roughness = 0.22; opts.metalness = 0.78; }
    else if (matType === 'Glass') { opts.roughness = 0.08; opts.metalness = 0.15; opts.transparent = true; opts.opacity = Math.min(opacity, 0.45); }
    else if (matType === 'Ice') { opts.roughness = 0.06; opts.metalness = 0.1; }
    else if (matType === 'Grass') {
      const tex = getGrassTexture().clone();
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[2] || 4) / 4));
      opts.map = tex; opts.roughness = 0.85;
    } else if (matType === 'Brick') {
      const tex = getBrickTexture().clone();
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[1] || 4) / 4));
      opts.map = tex; opts.roughness = 0.75;
    } else if (matType === 'Wood') {
      const tex = getWoodTexture().clone();
      tex.needsUpdate = true; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, (partData.size?.[0] || 4) / 4), Math.max(1, (partData.size?.[2] || 4) / 4));
      opts.map = tex; opts.roughness = 0.65;
    } else if (matType === 'ForceField') {
      opts.emissive = color; opts.emissiveIntensity = 0.5; opts.transparent = true; opts.opacity = 0.38;
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  window.BloxTextures = {
    createPartMaterial,
    getFaceTexture,
    getTorsoFrontTexture,
    getNextbotTexture,
    getSpawnDecalTexture
  };
})();
