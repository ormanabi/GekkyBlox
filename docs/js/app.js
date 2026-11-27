// GekkyBlox Application Controller: Hub, GekkyBux Shop, Full Avatar Creator (with 8x8 Pixel T-Shirt Maker), Studio & Native C# Bridge
(function () {
  const pendingCallbacks = new Map();
  let reqSeq = 1;

  window.HostBridge = {
    isNative: !!(window.chrome && window.chrome.webview),
    send(action, payload = {}) {
      return new Promise((resolve) => {
        if (!this.isNative) { resolve(null); return; }
        const reqId = 'req_' + (reqSeq++);
        pendingCallbacks.set(reqId, resolve);
        window.chrome.webview.postMessage(JSON.stringify({ reqId, action, payload }));
      });
    },
    toggleFullscreen() {
      if (this.isNative) this.send('toggleFullscreen');
      else if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    },
    async saveWorldDialog(worldData) {
      if (this.isNative) {
        const res = await this.send('saveFileDialog', {
          defaultName: (worldData.meta?.title || 'Oyunum').replace(/[^a-zA-Z0-9ığüşöçİĞÜŞÖÇ_-]/g, '_') + '.blox',
          json: JSON.stringify(worldData, null, 2)
        });
        if (res?.saved) window.app?.showToast('💾 .blox dosyası kaydedildi: ' + res.path);
      } else {
        const blob = new Blob([JSON.stringify(worldData, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (worldData.meta?.title || 'oyunum') + '.blox';
        a.click();
      }
    },
    async openWorldDialog() {
      if (this.isNative) {
        const res = await this.send('openFileDialog');
        if (res?.json) return JSON.parse(res.json);
      } else {
        return new Promise((resolve) => {
          const inp = document.createElement('input');
          inp.type = 'file';
          inp.accept = '.blox,.json';
          inp.onchange = async () => {
            if (inp.files?.[0]) {
              const txt = await inp.files[0].text();
              try { resolve(JSON.parse(txt)); } catch (_) { resolve(null); }
            } else resolve(null);
          };
          inp.click();
        });
      }
      return null;
    },
    async exportGameExe(worldData) {
      if (this.isNative) {
        const res = await this.send('exportStandaloneExe', {
          title: worldData.meta?.title || 'GekkyOyunum',
          json: JSON.stringify(worldData, null, 2)
        });
        if (res?.ok) {
          window.app?.showToast('🚀 Bağımsız .EXE oluşturuldu: ' + res.exePath);
          window.app?.engine?.log('🚀 Bağımsız .EXE hazır: ' + res.exePath, 'success');
        }
      } else {
        window.app?.showToast('💡 Web sürümündesin: .blox dosyası indiriliyor (Masaüstü .EXE için GekkyBloxStudio.exe indir!)');
        this.saveWorldDialog(worldData);
      }
    },
    async saveToDiskWorlds(worldData) {
      if (this.isNative) await this.send('saveLibraryWorld', { id: worldData.meta.id, json: JSON.stringify(worldData, null, 2) });
    },
    async listDiskWorlds() {
      if (this.isNative) { const res = await this.send('listLibraryWorlds'); return res?.worlds || []; }
      return [];
    },
    async deleteDiskWorld(id) {
      if (this.isNative) await this.send('deleteLibraryWorld', { id });
    }
  };

  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener('message', (ev) => {
      try {
        const msg = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        if (msg.reqId && pendingCallbacks.has(msg.reqId)) {
          const cb = pendingCallbacks.get(msg.reqId);
          pendingCallbacks.delete(msg.reqId);
          cb(msg);
        }
      } catch (_) {}
    });
  }

  class GekkyBloxApp {
    constructor() {
      this.engine = new window.BloxEngine(document.getElementById('viewport-container'));
      this.studio = new window.BloxStudio(this.engine, this);
      this.customWorlds = [];
      this.toastTimer = null;
      this.avatarPreview = null;
      this.shopFilter = 'all';
      this.brushColor = '#fde047';

      this.engine.onLog = (msg, level) => this.appendConsoleLog(msg, level);
      this.engine.onToast = (msg) => this.showToast(msg);
      this.engine.onHudUpdate = (player, meta) => this.updatePlayHud(player, meta);

      this._bindEvents();
      this.init();
    }

    async init() {
      // Show Web Download Bar when accessed via GitHub Pages / Browser!
      if (!window.HostBridge.isNative) {
        document.getElementById('web-download-bar')?.classList.remove('hidden');
      }

      await this.loadCustomWorldsList();
      this.renderDiscoverGrid();
      this.renderShopGrid();
      this.renderMyWorldsGrid();
      this.refreshMiniProfile();

      const boot = window.__BOOT_CONFIG__ || {};
      if (boot.mode === 'play_custom' && boot.world) {
        this.playWorld(boot.world, true);
      } else if (boot.mode === 'studio') {
        this.openInStudio(boot.world || window.BloxPresets.createEmptyBaseplate());
      } else {
        this.showHub('discover');
      }
    }

    async loadCustomWorldsList() {
      const map = new Map();
      try {
        const localRaw = localStorage.getItem('gekkyblox_custom_worlds');
        if (localRaw) JSON.parse(localRaw).forEach(w => map.set(w.meta.id, w));
      } catch (_) {}
      const diskList = await window.HostBridge.listDiskWorlds();
      diskList.forEach(raw => {
        try { const w = JSON.parse(raw); if (w?.meta?.id) map.set(w.meta.id, w); } catch (_) {}
      });
      this.customWorlds = Array.from(map.values());
    }

    saveCustomWorld(worldData) {
      if (!worldData.meta.id || worldData.meta.id.startsWith('builtin_')) {
        worldData.meta.id = 'custom_' + Date.now();
      }
      const idx = this.customWorlds.findIndex(w => w.meta.id === worldData.meta.id);
      const clone = JSON.parse(JSON.stringify(worldData));
      if (idx >= 0) this.customWorlds[idx] = clone;
      else this.customWorlds.unshift(clone);

      try { localStorage.setItem('gekkyblox_custom_worlds', JSON.stringify(this.customWorlds)); } catch (_) {}
      window.HostBridge.saveToDiskWorlds(clone);
      this.renderMyWorldsGrid();
    }

    async deleteCustomWorld(id) {
      this.customWorlds = this.customWorlds.filter(w => w.meta.id !== id);
      try { localStorage.setItem('gekkyblox_custom_worlds', JSON.stringify(this.customWorlds)); } catch (_) {}
      await window.HostBridge.deleteDiskWorld(id);
      this.renderMyWorldsGrid();
    }

    showHub(tab = 'discover') {
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.studio.closeStudio();
      this.engine.clearScene();
      this.engine.mode = 'idle';
      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.remove('hidden');
      this.refreshMiniProfile();
      this.switchHubTab(tab);
    }

    switchHubTab(tab) {
      document.querySelectorAll('.nav-btn[data-tab]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-tab') === tab);
      });
      ['discover', 'shop', 'avatar', 'worlds'].forEach(t => {
        document.getElementById('tab-' + t)?.classList.toggle('hidden', t !== tab);
      });
      if (tab === 'avatar') this.initAvatarCustomizer();
      if (tab === 'shop') this.renderShopGrid();
      if (tab === 'worlds') this.renderMyWorldsGrid();
    }

    refreshMiniProfile() {
      const cfg = window.BloxAvatar.loadAvatarConfig();
      const eco = window.BloxAvatar.loadEconomy();
      const nameEl = document.getElementById('sidebar-player-name');
      if (nameEl) nameEl.textContent = cfg.name;
      document.querySelectorAll('.gekkybux-amount').forEach(el => {
        el.textContent = `${eco.gekkyBux} G$`;
      });
    }

    // ==================== GEKKYBUX SHOP ====================
    renderShopGrid() {
      const grid = document.getElementById('shop-grid');
      if (!grid) return;
      grid.innerHTML = '';

      const eco = window.BloxAvatar.loadEconomy();
      const av = window.BloxAvatar.loadAvatarConfig();
      this.refreshMiniProfile();

      const list = window.BloxAvatar.SHOP_CATALOG.filter(item => {
        if (this.shopFilter === 'all') return true;
        if (this.shopFilter === 'hat') return item.category === 'hat';
        if (this.shopFilter === 'back') return item.category === 'backItem';
        if (this.shopFilter === 'fx') return item.category === 'face' || item.category === 'trail';
        if (this.shopFilter === 'gear') return item.category === 'gear';
        return true;
      });

      list.forEach(item => {
        const owned = item.price === 0 || eco.ownedIds.includes(item.id);
        let equipped = false;
        if (item.category === 'gear') equipped = eco.equippedGears.includes(item.value);
        else equipped = av[item.category] === item.value;

        const card = document.createElement('div');
        card.className = 'shop-card';
        card.innerHTML = `
          <div class="shop-icon-box">
            <span>${item.icon}</span>
            <span class="shop-price-tag">${owned ? '✓ SAHİPSİN' : item.price + ' G$'}</span>
          </div>
          <div style="font-weight:800;font-size:15px">${item.name}</div>
          <div style="font-size:12px;color:var(--text-muted);flex:1;line-height:1.4">${item.desc}</div>
          <button class="btn ${equipped ? '' : (owned ? 'btn-accent' : 'btn-play')}" style="justify-content:center;width:100%">
            ${equipped ? '✓ Kuşanıldı (Çıkar)' : (owned ? '👕 Hemen Kuşan' : `🪙 Satın Al (${item.price} G$)`)}
          </button>
        `;

        card.querySelector('button').onclick = () => {
          const curEco = window.BloxAvatar.loadEconomy();
          const curAv = window.BloxAvatar.loadAvatarConfig();
          const isOwned = item.price === 0 || curEco.ownedIds.includes(item.id);

          if (!isOwned) {
            if (curEco.gekkyBux < item.price) {
              window.SFX?.oof();
              alert(`Yetersiz GekkyBux! Bu ürün için ${item.price} G$ gerekiyor. Oyun oynayarak G$ kazanabilirsin!`);
              return;
            }
            curEco.gekkyBux -= item.price;
            curEco.ownedIds.push(item.id);
            window.SFX?.buy();
          } else {
            window.SFX?.click();
          }

          // Toggle equip
          if (item.category === 'gear') {
            if (curEco.equippedGears.includes(item.value)) {
              curEco.equippedGears = curEco.equippedGears.filter(x => x !== item.value);
            } else {
              curEco.equippedGears.push(item.value);
            }
          } else {
            curAv[item.category] = (curAv[item.category] === item.value) ? (item.category === 'face' ? 'smile' : 'none') : item.value;
            window.BloxAvatar.saveAvatarConfig(curAv);
          }

          window.BloxAvatar.saveEconomy(curEco);
          this.renderShopGrid();
          this.rebuildAvatarPreview();
        };
        grid.appendChild(card);
      });
    }

    // ==================== DISCOVER & WORLDS ====================
    renderDiscoverGrid() {
      const grid = document.getElementById('discover-grid');
      if (!grid) return;
      grid.innerHTML = '';
      window.BloxPresets.getBuiltInGames().forEach(g => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
          <div class="game-thumb" style="background:${g.gradient}">
            <div class="game-thumb-icon">${g.icon}</div>
            <span class="game-badge">${g.badge}</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${g.title}</div>
            <div class="game-card-desc">${g.description}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-play="${g.id}">▶ OYNA</button>
              <button class="btn" title="Stüdyo'da Düzenle" data-edit="${g.id}">🛠️ Stüdyo</button>
            </div>
          </div>
        `;
        card.querySelector('[data-play]').onclick = () => {
          window.SFX?.click();
          this.playWorld(window.BloxPresets.createById(g.id));
        };
        card.querySelector('[data-edit]').onclick = () => {
          window.SFX?.click();
          const copy = window.BloxPresets.createById(g.id);
          copy.meta.id = 'custom_' + Date.now();
          copy.meta.title = copy.meta.title + ' (Düzenleme)';
          this.openInStudio(copy);
        };
        grid.appendChild(card);
      });
    }

    renderMyWorldsGrid() {
      const grid = document.getElementById('myworlds-grid');
      if (!grid) return;
      grid.innerHTML = '';

      if (this.customWorlds.length === 0) {
        grid.innerHTML = `
          <div style="grid-column:1/-1;background:var(--bg-card);border:1px dashed var(--border);border-radius:14px;padding:36px;text-align:center">
            <div style="font-size:40px;margin-bottom:10px">🛠️</div>
            <h3 style="margin-bottom:6px">Henüz Kayıtlı Dünyan Yok</h3>
            <p style="color:var(--text-muted);font-size:13.5px;margin-bottom:16px">GekkyBlox Studio ile 30+ hazır model ve BloxScript kullanarak kendi 3D oyununu yap, kaydet ve .EXE olarak paylaş!</p>
            <button id="empty-create-btn" class="btn btn-accent">+ Yeni Stüdyo Projesi Başlat</button>
          </div>
        `;
        grid.querySelector('#empty-create-btn').onclick = () => this.openInStudio(window.BloxPresets.createEmptyBaseplate());
        return;
      }

      this.customWorlds.forEach(w => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
          <div class="game-thumb" style="background:linear-gradient(135deg, #0077b6, #03045e)">
            <div class="game-thumb-icon">🏗️</div>
            <span class="game-badge">${w.parts?.length || 0} PARÇA</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${w.meta?.title || 'Özel Dünya'}</div>
            <div class="game-card-desc">${w.meta?.description || 'GekkyBlox Studio projesi'}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-act="play">▶ Oyna</button>
              <button class="btn" data-act="edit">🛠️ Düzenle</button>
              <button class="btn btn-accent" title="Bağımsız .EXE Yap" data-act="exe">📦 .EXE</button>
              <button class="btn btn-danger" title="Sil" data-act="del">🗑️</button>
            </div>
          </div>
        `;
        card.querySelector('[data-act="play"]').onclick = () => this.playWorld(w);
        card.querySelector('[data-act="edit"]').onclick = () => this.openInStudio(w);
        card.querySelector('[data-act="exe"]').onclick = () => window.HostBridge.exportGameExe(w);
        card.querySelector('[data-act="del"]').onclick = () => this.deleteCustomWorld(w.meta.id);
        grid.appendChild(card);
      });
    }

    playWorld(worldJson, isStandaloneGame = false) {
      this.isStandaloneGame = isStandaloneGame;
      this.studio.closeStudio();
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.remove('hidden');
      document.getElementById('hud-leave-btn').textContent = isStandaloneGame ? '🔄 Yeniden Başlat' : '🏠 Ana Menü';
      this.engine.loadWorld(worldJson, 'play');
      this.addChatMessage('GekkyBlox', `"${worldJson.meta?.title || 'Oyun'}" başladı! WASD + Space | Sağ Tık: Kamera | Shift: Shift-Lock`, '#38bdf8');
    }

    openInStudio(worldJson) {
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.add('hidden');
      this.studio.openWorld(worldJson || window.BloxPresets.createEmptyBaseplate());
    }

    // ==================== AVATAR CREATOR & PIXEL T-SHIRT DESIGNER ====================
    initAvatarCustomizer() {
      const wrap = document.getElementById('avatar-preview-canvas-wrap');
      if (!wrap) return;

      if (!this.avatarPreview) {
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(45, Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight), 0.1, 100);
        cam.position.set(0, 3.8, 11.2);
        cam.lookAt(0, 3.0, 0);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(wrap.clientWidth || 340, wrap.clientHeight || 400);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.05));
        const dir = new THREE.DirectionalLight(0xffffff, 1.25);
        dir.position.set(6, 12, 8);
        scene.add(dir);

        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(2.5, 2.8, 0.5, 24),
          new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.45, roughness: 0.3 })
        );
        pedestal.position.y = -0.25;
        scene.add(pedestal);

        const holder = new THREE.Group();
        scene.add(holder);

        let dragging = false, lastX = 0, autoSpin = true;
        renderer.domElement.addEventListener('mousedown', (e) => { dragging = true; autoSpin = false; lastX = e.clientX; });
        window.addEventListener('mouseup', () => { dragging = false; });
        window.addEventListener('mousemove', (e) => {
          if (dragging) { holder.rotation.y += (e.clientX - lastX) * 0.015; lastX = e.clientX; }
        });

        this.avatarPreview = { scene, cam, renderer, holder, rig: null };
        const anim = () => {
          requestAnimationFrame(anim);
          if (!document.getElementById('tab-avatar')?.classList.contains('hidden')) {
            if (autoSpin) holder.rotation.y += 0.011;
            this.avatarPreview.rig?.animate(0.016, 4.5, true);
            renderer.render(scene, cam);
          }
        };
        anim();
      }

      this._initPixelGrid();
      this.rebuildAvatarPreview();
      this.renderSavedOutfits();
    }

    _initPixelGrid() {
      const grid = document.getElementById('tshirt-pixel-grid');
      if (!grid || grid.children.length === 64) return;
      grid.innerHTML = '';
      let painting = false;
      window.addEventListener('mouseup', () => { painting = false; });

      const paintIdx = (idx, erase = false) => {
        const cfg = window.BloxAvatar.loadAvatarConfig();
        if (!Array.isArray(cfg.customPixels) || cfg.customPixels.length !== 64) {
          cfg.customPixels = Array(64).fill('transparent');
        }
        cfg.customPixels[idx] = erase ? 'transparent' : this.brushColor;
        cfg.tShirt = 'custom';
        window.BloxAvatar.saveAvatarConfig(cfg);
        this.rebuildAvatarPreview();
      };

      for (let i = 0; i < 64; i++) {
        const cell = document.createElement('div');
        cell.className = 'pixel-cell';
        cell.onmousedown = (e) => { e.preventDefault(); painting = true; paintIdx(i, e.button === 2); };
        cell.onmouseenter = (e) => { if (painting) paintIdx(i, e.buttons === 2); };
        cell.oncontextmenu = (e) => e.preventDefault();
        grid.appendChild(cell);
      }
    }

    rebuildAvatarPreview() {
      const cfg = window.BloxAvatar.loadAvatarConfig();
      this.refreshMiniProfile();

      // Sync pixel grid cells
      const grid = document.getElementById('tshirt-pixel-grid');
      if (grid && grid.children.length === 64 && Array.isArray(cfg.customPixels)) {
        for (let i = 0; i < 64; i++) {
          const c = cfg.customPixels[i];
          grid.children[i].style.background = (!c || c === 'transparent') ? '#0f172a' : c;
        }
      }

      if (this.avatarPreview) {
        while (this.avatarPreview.holder.children.length) {
          this.avatarPreview.holder.remove(this.avatarPreview.holder.children[0]);
        }
        this.avatarPreview.rig = window.BloxAvatar.createR6Character(cfg, true);
        const eco = window.BloxAvatar.loadEconomy();
        this.avatarPreview.rig.setTool(eco.equippedGears[0] || 'sword');
        this.avatarPreview.holder.add(this.avatarPreview.rig.root);
      }

      const nameInput = document.getElementById('av-name');
      if (nameInput && document.activeElement !== nameInput) nameInput.value = cfg.name;
      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        const el = document.getElementById('av-' + k);
        if (el) el.value = cfg[k] || '#f5cd30';
      });
      ['bodyScale', 'face', 'hat', 'backItem', 'tShirt', 'trail'].forEach(prop => {
        document.querySelectorAll(`[data-${prop}]`).forEach(b => {
          b.classList.toggle('active', b.getAttribute(`data-${prop}`) === cfg[prop]);
        });
      });
    }

    renderSavedOutfits() {
      const row = document.getElementById('saved-outfits-list');
      if (!row) return;
      const eco = window.BloxAvatar.loadEconomy();
      row.innerHTML = '';
      (eco.savedOutfits || []).forEach((slot, idx) => {
        const btn = document.createElement('button');
        btn.className = 'pill-btn';
        btn.textContent = `👕 ${slot.label}`;
        btn.onclick = () => {
          window.BloxAvatar.saveAvatarConfig(slot.config);
          window.SFX?.click();
          this.rebuildAvatarPreview();
        };
        row.appendChild(btn);
      });
    }

    updatePlayHud(player, meta) {
      const pct = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
      const bar = document.getElementById('hud-hp-fill');
      const txt = document.getElementById('hud-hp-text');
      if (bar) {
        bar.style.width = pct + '%';
        bar.style.background = pct > 45 ? 'linear-gradient(90deg, #00e676, #69f0ae)' : 'linear-gradient(90deg, #ff3b5c, #ff8a65)';
      }
      if (txt) txt.textContent = `CAN: ${player.hp} / ${player.maxHp}`;

      const cfg = window.BloxAvatar.loadAvatarConfig();
      const eco = window.BloxAvatar.loadEconomy();
      const ls = document.getElementById('hud-leaderstats-rows');
      if (ls) {
        ls.innerHTML = `
          <div class="leaderstats-row"><span>👤 ${cfg.name}</span><span style="color:#38bdf8">Etap ${player.stage}</span></div>
          <div class="leaderstats-row"><span>🪙 Altın</span><span style="color:#fbbf24">${player.coins}</span></div>
          <div class="leaderstats-row"><span>💎 GekkyBux</span><span style="color:#fde047">${eco.gekkyBux} G$</span></div>
          <div class="leaderstats-row"><span>⭐ Skor</span><span style="color:#4ade80">${player.score}</span></div>
        `;
      }

      const hbKey = player.tools.join(',') + '|' + player.equippedIdx;
      const hb = document.getElementById('hud-hotbar');
      if (hb && hb.dataset.key !== hbKey) {
        hb.dataset.key = hbKey;
        hb.innerHTML = '';
        const metaMap = {
          sword: { icon: '⚔️', name: 'Kılıç' },
          lasersword: { icon: '🗡️', name: 'Lazer' },
          rocket: { icon: '🚀', name: 'Roket' },
          jetpack: { icon: '🛸', name: 'Jetpack' },
          coil: { icon: '⚡', name: 'Hız Yayı' },
          btools: { icon: '🔨', name: 'BTools' }
        };
        player.tools.forEach((tId, idx) => {
          const info = metaMap[tId] || { icon: '🎒', name: tId };
          const slot = document.createElement('div');
          slot.className = 'hotbar-slot' + (player.equippedIdx === idx ? ' equipped' : '');
          slot.innerHTML = `<span class="hotbar-key">${idx + 1}</span><span class="hotbar-icon">${info.icon}</span><span class="hotbar-name">${info.name}</span>`;
          slot.onclick = () => this.engine.equipToolSlot(idx);
          hb.appendChild(slot);
        });
      }
    }

    showToast(msg) {
      const el = document.getElementById('hud-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
    }

    appendConsoleLog(msg, level = 'info') {
      const out = document.getElementById('studio-output');
      if (!out) return;
      const div = document.createElement('div');
      div.className = 'log-' + level;
      const t = new Date().toLocaleTimeString('tr-TR', { hour12: false });
      div.textContent = `[${t}] ${msg}`;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    }

    addChatMessage(sender, text, color = '#fbbf24') {
      const box = document.getElementById('chat-messages');
      if (!box) return;
      const line = document.createElement('div');
      line.innerHTML = `<strong style="color:${color}">[${sender}]:</strong> ${text.replace(/</g, '&lt;')}`;
      box.appendChild(line);
      box.scrollTop = box.scrollHeight;
    }

    _bindEvents() {
      document.querySelectorAll('.nav-btn[data-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchHubTab(btn.getAttribute('data-tab')); };
      });

      document.querySelectorAll('[data-shop-filter]').forEach(btn => {
        btn.onclick = () => {
          this.shopFilter = btn.getAttribute('data-shop-filter');
          document.querySelectorAll('[data-shop-filter]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderShopGrid();
        };
      });

      document.getElementById('btn-open-studio-main')?.addEventListener('click', () => { window.SFX?.click(); this.openInStudio(window.BloxPresets.createEmptyBaseplate()); });
      document.getElementById('btn-banner-studio')?.addEventListener('click', () => { window.SFX?.click(); this.openInStudio(window.BloxPresets.createEmptyBaseplate()); });
      document.getElementById('btn-new-world')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-import-blox')?.addEventListener('click', async () => {
        const loaded = await window.HostBridge.openWorldDialog();
        if (loaded && loaded.parts) { this.saveCustomWorld(loaded); this.openInStudio(loaded); }
      });

      // Avatar Creator Bindings
      const updateAvatar = (patch) => {
        const cfg = Object.assign(window.BloxAvatar.loadAvatarConfig(), patch);
        window.BloxAvatar.saveAvatarConfig(cfg);
        this.rebuildAvatarPreview();
      };

      document.getElementById('av-name')?.addEventListener('input', (e) => updateAvatar({ name: e.target.value || 'GekkyOyuncu' }));
      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        document.getElementById('av-' + k)?.addEventListener('input', (e) => updateAvatar({ [k]: e.target.value }));
      });
      document.querySelectorAll('[data-outfit]').forEach(btn => {
        btn.onclick = () => {
          window.SFX?.click();
          const p = window.BloxAvatar.OUTFIT_PRESETS[btn.getAttribute('data-outfit')];
          if (p) updateAvatar(p);
        };
      });
      ['bodyScale', 'face', 'hat', 'backItem', 'tShirt', 'trail'].forEach(prop => {
        document.querySelectorAll(`[data-${prop}]`).forEach(btn => {
          btn.onclick = () => { window.SFX?.click(); updateAvatar({ [prop]: btn.getAttribute(`data-${prop}`) }); };
        });
      });

      document.getElementById('pixel-brush-color')?.addEventListener('input', (e) => { this.brushColor = e.target.value; });
      document.getElementById('btn-clear-pixels')?.addEventListener('click', () => {
        updateAvatar({ customPixels: Array(64).fill('transparent'), tShirt: 'custom' });
      });
      document.getElementById('btn-save-outfit')?.addEventListener('click', () => {
        const eco = window.BloxAvatar.loadEconomy();
        const cfg = window.BloxAvatar.loadAvatarConfig();
        eco.savedOutfits = eco.savedOutfits || [];
        eco.savedOutfits.unshift({ label: `Kombin #${eco.savedOutfits.length + 1}`, config: cfg });
        if (eco.savedOutfits.length > 8) eco.savedOutfits.pop();
        window.BloxAvatar.saveEconomy(eco);
        window.SFX?.buy();
        this.renderSavedOutfits();
      });

      // HUD & Chat
      document.getElementById('hud-leave-btn')?.addEventListener('click', () => {
        if (this.studio.playtesting) this.studio.stopPlaytest();
        else if (this.isStandaloneGame) this.playWorld(this.engine.worldData, true);
        else this.showHub('discover');
      });
      document.getElementById('hud-reset-btn')?.addEventListener('click', () => this.engine.killPlayer('Karakter sıfırlandı!'));
      document.getElementById('hud-fullscreen-btn')?.addEventListener('click', () => window.HostBridge.toggleFullscreen());

      const chatIn = document.getElementById('chat-input');
      window.addEventListener('keydown', (e) => {
        if (e.key === '/' && this.engine.isPlaying() && document.activeElement !== chatIn) {
          e.preventDefault(); chatIn?.focus();
        } else if (e.code === 'F11') {
          e.preventDefault(); window.HostBridge.toggleFullscreen();
        } else if (e.code === 'Escape' && this.engine.mode === 'play') {
          const pm = document.getElementById('pause-modal');
          pm?.classList.toggle('hidden');
          if (!pm?.classList.contains('hidden') && document.pointerLockElement) document.exitPointerLock?.();
        }
      });

      chatIn?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const txt = chatIn.value.trim();
          chatIn.value = ''; chatIn.blur();
          if (!txt) return;
          const cfg = window.BloxAvatar.loadAvatarConfig();
          this.addChatMessage(cfg.name, txt, '#4ade80');
          if (txt === '/sword') this.engine.givePlayerTool('lasersword');
          else if (txt === '/jetpack') this.engine.givePlayerTool('jetpack');
          else if (txt === '/rocket') this.engine.givePlayerTool('rocket');
          else if (txt === '/btools') this.engine.givePlayerTool('btools');
          else if (txt === '/gold') {
            this.engine.player.coins += 500;
            window.BloxAvatar.addGekkyBux(250);
            window.SFX?.coin();
            this.showToast('💎 +500 Altın & +250 G$ Eklendi!');
          }
          else if (txt === '/speed') { if (this.engine.worldData?.meta) this.engine.worldData.meta.walkSpeed = 42; this.showToast('⚡ Süper Hız Aktif!'); }
          else if (txt === '/night') this.engine.applySky('night');
          else if (txt === '/day') this.engine.applySky('day');
        }
      });

      document.getElementById('pause-resume')?.addEventListener('click', () => document.getElementById('pause-modal')?.classList.add('hidden'));
      document.getElementById('pause-reset')?.addEventListener('click', () => { document.getElementById('pause-modal')?.classList.add('hidden'); this.engine.killPlayer('Karakter sıfırlandı!'); });
      document.getElementById('pause-leave')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        if (this.isStandaloneGame) this.playWorld(this.engine.worldData, true);
        else this.showHub('discover');
      });

      // Studio Ribbon
      document.getElementById('btn-studio-home')?.addEventListener('click', () => this.showHub('worlds'));
      document.getElementById('btn-studio-new')?.addEventListener('click', () => this.studio.openWorld(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-studio-open')?.addEventListener('click', async () => {
        const w = await window.HostBridge.openWorldDialog();
        if (w && w.parts) this.studio.openWorld(w);
      });
      document.getElementById('btn-studio-save')?.addEventListener('click', () => this.studio.saveProject());
      document.getElementById('btn-studio-saveas')?.addEventListener('click', () => window.HostBridge.saveWorldDialog(this.engine.worldData));
      document.getElementById('btn-studio-export-exe')?.addEventListener('click', () => this.studio.exportStandaloneExe());
      document.getElementById('btn-studio-play')?.addEventListener('click', () => this.studio.startPlaytest());
      document.getElementById('btn-studio-stop')?.addEventListener('click', () => this.studio.stopPlaytest());

      document.querySelectorAll('[data-gizmo-mode]').forEach(btn => {
        btn.onclick = () => this.studio.setToolMode(btn.getAttribute('data-gizmo-mode'));
      });
      document.getElementById('studio-snap-select')?.addEventListener('change', (e) => this.studio.setGridSnap(e.target.value));
      document.getElementById('btn-studio-dup')?.addEventListener('click', () => this.studio.duplicateSelected());
      document.getElementById('btn-studio-del')?.addEventListener('click', () => this.studio.deleteSelected());
      document.getElementById('btn-studio-undo')?.addEventListener('click', () => this.studio.undo());
      document.getElementById('btn-studio-redo')?.addEventListener('click', () => this.studio.redo());
      document.getElementById('btn-clear-output')?.addEventListener('click', () => {
        const o = document.getElementById('studio-output'); if (o) o.innerHTML = '';
      });
      document.getElementById('btn-script-save')?.addEventListener('click', () => this.studio.saveScriptEditor());
      document.getElementById('btn-script-cancel')?.addEventListener('click', () => document.getElementById('script-modal')?.classList.add('hidden'));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.app = new GekkyBloxApp();
  });
})();
