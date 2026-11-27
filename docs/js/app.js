// GekkyBlox Master App Controller: Login/SignUp (Gekdake Founder), 10-Language i18n, 1:1 Roblox UI, ESC Settings & Studio Bridge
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
          defaultName: (worldData.meta?.title || 'Place1').replace(/[^a-zA-Z0-9ığüşöçİĞÜŞÖÇ_-]/g, '_') + '.blox',
          json: JSON.stringify(worldData, null, 2)
        });
        if (res?.saved) window.app?.showToast('💾 .blox kaydedildi: ' + res.path);
      } else {
        const blob = new Blob([JSON.stringify(worldData, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (worldData.meta?.title || 'Place1') + '.blox';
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
          title: worldData.meta?.title || 'GekkyGame',
          json: JSON.stringify(worldData, null, 2)
        });
        if (res?.ok) {
          window.app?.showToast('🚀 Bağımsız .EXE oluşturuldu: ' + res.exePath);
          window.app?.engine?.log('🚀 Bağımsız .EXE hazır: ' + res.exePath, 'success');
        }
      } else {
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
      this.authMode = 'login'; // login | signup
      this.pendingBootTarget = null;

      this.engine.onLog = (msg, level) => this.appendConsoleLog(msg, level);
      this.engine.onToast = (msg) => this.showToast(msg);
      this.engine.onHudUpdate = (player, meta) => this.updatePlayHud(player, meta);

      this._populateLanguageSelectors();
      this._bindEvents();
      this.init();
    }

    _populateLanguageSelectors() {
      document.querySelectorAll('.lang-select-sync').forEach(sel => {
        sel.innerHTML = window.I18N.LANGUAGES.map(l =>
          `<option value="${l.code}">${l.flag} ${l.label}</option>`
        ).join('');
        sel.value = window.I18N.getLang();
        sel.onchange = (e) => window.I18N.setLanguage(e.target.value);
      });
      window.I18N.applyTranslations();
    }

    onLanguageChanged() {
      this.renderDiscoverGrid();
      this.renderShopGrid();
      this.renderMyWorldsGrid();
      this.renderEscSettingsUI();
    }

    async init() {
      if (!window.HostBridge.isNative) {
        document.getElementById('web-download-bar')?.classList.remove('hidden');
      }

      await this.loadCustomWorldsList();
      this.renderEscSettingsUI();

      const boot = window.__BOOT_CONFIG__ || {};
      const activeAcc = window.GekkyAuth.getCurrentAccount();

      if (boot.mode === 'play_custom' && boot.world) {
        if (!activeAcc) window.GekkyAuth.loginAsFounder();
        this.playWorld(boot.world, true);
        return;
      }

      this.pendingBootTarget = boot.mode === 'studio' ? 'studio' : 'hub';
      this.pendingStudioWorld = boot.world || null;

      if (!activeAcc) {
        this.showLoginScreen();
      } else {
        this._enterPostAuth();
      }
    }

    showLoginScreen() {
      this.studio.closeStudio();
      this.engine.clearScene();
      this.engine.mode = 'idle';
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('login-screen')?.classList.remove('hidden');
      const uIn = document.getElementById('auth-username');
      if (uIn && !uIn.value) uIn.value = 'Gekdake';
    }

    _enterPostAuth() {
      document.getElementById('login-screen')?.classList.add('hidden');
      this.refreshAccountHeader();
      this.renderDiscoverGrid();
      this.renderShopGrid();
      this.renderMyWorldsGrid();

      if (this.pendingBootTarget === 'studio') {
        this.pendingBootTarget = 'hub';
        this.openInStudio(this.pendingStudioWorld || window.BloxPresets.createEmptyBaseplate());
      } else {
        this.showHub('discover');
      }
    }

    refreshAccountHeader() {
      const acc = window.GekkyAuth.getCurrentAccount();
      const eco = window.BloxAvatar.loadEconomy();
      if (!acc) return;

      const isFounder = acc.role === 'founder';
      const buxStr = isFounder ? '∞ 999,999,999 G$' : `${eco.gekkyBux.toLocaleString()} G$`;

      document.querySelectorAll('.gekkybux-amount').forEach(el => { el.textContent = buxStr; });
      document.querySelectorAll('.active-username-label').forEach(el => { el.textContent = acc.displayName || acc.username; });
      document.querySelectorAll('.founder-only-badge').forEach(el => el.classList.toggle('hidden', !isFounder));
      document.getElementById('unibar-admin-btn')?.classList.toggle('hidden', !isFounder);
      document.getElementById('esc-tab-admin-btn')?.classList.toggle('hidden', !isFounder);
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
      if (!window.GekkyAuth.getCurrentAccount()) { this.showLoginScreen(); return; }
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.studio.closeStudio();
      this.engine.clearScene();
      this.engine.mode = 'idle';
      document.getElementById('play-hud')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.remove('hidden');
      this.refreshAccountHeader();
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

    // ==================== MARKETPLACE ====================
    renderShopGrid() {
      const grid = document.getElementById('shop-grid');
      if (!grid) return;
      grid.innerHTML = '';

      const eco = window.BloxAvatar.loadEconomy();
      const av = window.BloxAvatar.loadAvatarConfig();
      const isFounder = eco.isFounder;
      this.refreshAccountHeader();

      const list = window.BloxAvatar.SHOP_CATALOG.filter(item => {
        if (this.shopFilter === 'all') return true;
        if (this.shopFilter === 'founder') return !!item.founderOnly;
        if (this.shopFilter === 'hat') return item.category === 'hat';
        if (this.shopFilter === 'back') return item.category === 'backItem';
        if (this.shopFilter === 'fx') return item.category === 'face' || item.category === 'trail';
        if (this.shopFilter === 'gear') return item.category === 'gear';
        return true;
      });

      list.forEach(item => {
        const lockedFounder = item.founderOnly && !isFounder;
        const owned = !lockedFounder && (isFounder || item.price === 0 || eco.ownedIds.includes('ALL') || eco.ownedIds.includes(item.id));
        let equipped = false;
        if (item.category === 'gear') equipped = eco.equippedGears.includes(item.value);
        else equipped = av[item.category] === item.value;

        const card = document.createElement('div');
        card.className = 'shop-card' + (item.founderOnly ? ' founder-card' : '');
        const tagLabel = item.founderOnly
          ? (isFounder ? '👑 GEKDAKE AÇIK' : window.I18N.t('founder_only'))
          : (owned ? `✓ ${window.I18N.t('owned')}` : `${item.price} G$`);

        const btnLabel = lockedFounder
          ? window.I18N.t('founder_only')
          : equipped
            ? `✓ ${window.I18N.t('equipped')}`
            : owned
              ? `👕 ${window.I18N.t('equip')}`
              : `🪙 ${window.I18N.t('buy')} (${item.price} G$)`;

        card.innerHTML = `
          <div class="shop-icon-box">
            <span>${item.icon}</span>
            <span class="shop-price-tag">${tagLabel}</span>
          </div>
          <div style="font-weight:800;font-size:14.5px">${item.name}</div>
          <div style="font-size:11.5px;color:var(--rbx-muted);flex:1;line-height:1.38">${item.desc}</div>
          <button class="btn ${lockedFounder ? '' : (equipped ? '' : (owned ? 'btn-accent' : 'btn-play'))}" style="justify-content:center;width:100%;opacity:${lockedFounder ? 0.55 : 1}">
            ${btnLabel}
          </button>
        `;

        card.querySelector('button').onclick = () => {
          if (lockedFounder) {
            window.SFX?.oof();
            alert('Bu eşya SADECE Kurucu "Gekdake" hesabına özeldir! Sol alttan Çıkış Yap diyerek Gekdake hesabına geçebilirsin.');
            return;
          }
          const curEco = window.BloxAvatar.loadEconomy();
          const curAv = window.BloxAvatar.loadAvatarConfig();
          const isOwn = curEco.isFounder || item.price === 0 || curEco.ownedIds.includes('ALL') || curEco.ownedIds.includes(item.id);

          if (!isOwn) {
            if (curEco.gekkyBux < item.price) {
              window.SFX?.oof();
              alert(`Yetersiz GekkyBux! (${item.price} G$)`);
              return;
            }
            curEco.gekkyBux -= item.price;
            curEco.ownedIds.push(item.id);
            window.SFX?.buy();
          } else {
            window.SFX?.click();
          }

          if (item.category === 'gear') {
            if (curEco.equippedGears.includes(item.value)) curEco.equippedGears = curEco.equippedGears.filter(x => x !== item.value);
            else curEco.equippedGears.push(item.value);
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

    // ==================== DISCOVER & SEARCH ====================
    renderDiscoverGrid() {
      const grid = document.getElementById('discover-grid');
      if (!grid) return;
      grid.innerHTML = '';
      const q = (document.getElementById('hub-game-search')?.value || '').toLowerCase().trim();
      const ratings = ['97%', '95%', '98%', '94%', '96%'];
      const players = ['14.2B', '9.8B', '21.4B', '7.6B', '11.9B'];

      window.BloxPresets.getBuiltInGames().forEach((g, idx) => {
        if (q && !g.title.toLowerCase().includes(q) && !g.description.toLowerCase().includes(q)) return;
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
          <div class="game-thumb" style="background:${g.gradient}">
            <div class="game-thumb-icon">${g.icon}</div>
            <span class="game-badge">${g.badge}</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${g.title}</div>
            <div class="game-card-meta"><span>👍 ${ratings[idx % 5]}</span><span>👤 ${players[idx % 5]}</span><span>👑 Gekdake ☑️</span></div>
            <div class="game-card-desc">${g.description}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-play="${g.id}">▶ ${window.I18N.t('play_now')}</button>
              <button class="btn" data-edit="${g.id}">🛠️</button>
            </div>
          </div>
        `;
        card.querySelector('[data-play]').onclick = () => { window.SFX?.click(); this.playWorld(window.BloxPresets.createById(g.id)); };
        card.querySelector('[data-edit]').onclick = () => {
          window.SFX?.click();
          const copy = window.BloxPresets.createById(g.id);
          copy.meta.id = 'custom_' + Date.now();
          copy.meta.title = copy.meta.title + ' (Edit)';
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
          <div style="grid-column:1/-1;background:var(--rbx-card);border:1px dashed var(--rbx-border);border-radius:12px;padding:36px;text-align:center">
            <div style="font-size:40px;margin-bottom:8px">🛠️</div>
            <h3 style="margin-bottom:6px">${window.I18N.t('my_creations')}</h3>
            <p style="color:var(--rbx-muted);font-size:13px;margin-bottom:14px">GekkyBlox Studio IDE ile kendi dünyanı oluştur, BloxScript yaz ve tek tıkla bağımsız .EXE oyuna dönüştür!</p>
            <button id="empty-create-btn" class="btn btn-accent">${window.I18N.t('new_experience')}</button>
          </div>
        `;
        grid.querySelector('#empty-create-btn').onclick = () => this.openInStudio(window.BloxPresets.createEmptyBaseplate());
        return;
      }

      this.customWorlds.forEach(w => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
          <div class="game-thumb" style="background:linear-gradient(135deg, #0072ff, #002b5e)">
            <div class="game-thumb-icon">🏗️</div>
            <span class="game-badge">${w.parts?.length || 0} PARTS</span>
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${w.meta?.title || 'Place1'}</div>
            <div class="game-card-desc">${w.meta?.description || 'GekkyBlox Studio Place'}</div>
            <div class="game-card-actions">
              <button class="btn btn-play" data-act="play">▶ ${window.I18N.t('play_now')}</button>
              <button class="btn" data-act="edit">🛠️</button>
              <button class="btn btn-accent" data-act="exe">📦 .EXE</button>
              <button class="btn btn-danger" data-act="del">🗑️</button>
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
      document.getElementById('login-screen')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('pause-modal')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.remove('hidden');
      this.refreshAccountHeader();
      this.engine.loadWorld(worldJson, 'play');
      const acc = window.GekkyAuth.getCurrentAccount();
      const prefix = acc?.role === 'founder' ? '👑 [KURUCU] Gekdake ☑️' : (acc?.username || 'Player');
      this.addChatMessage('Sistem', `${prefix} sunucuya katıldı! (ESC: Ayarlar & Grafik | Shift: Shift-Lock)`, '#fde047');
    }

    openInStudio(worldJson) {
      if (!window.GekkyAuth.getCurrentAccount()) {
        this.pendingBootTarget = 'studio';
        this.pendingStudioWorld = worldJson;
        this.showLoginScreen();
        return;
      }
      document.getElementById('login-screen')?.classList.add('hidden');
      document.getElementById('hub-screen')?.classList.add('hidden');
      document.getElementById('play-hud')?.classList.add('hidden');
      this.refreshAccountHeader();
      this.studio.openWorld(worldJson || window.BloxPresets.createEmptyBaseplate());
    }

    // ==================== AVATAR CREATOR (R6/R15 + PIXEL STUDIO) ====================
    initAvatarCustomizer() {
      const wrap = document.getElementById('avatar-preview-canvas-wrap');
      if (!wrap) return;

      if (!this.avatarPreview) {
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(44, Math.max(1, wrap.clientWidth) / Math.max(1, wrap.clientHeight), 0.1, 100);
        cam.position.set(0, 3.8, 11.4);
        cam.lookAt(0, 3.1, 0);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(wrap.clientWidth || 340, wrap.clientHeight || 460);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        wrap.innerHTML = '';
        wrap.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.08));
        const dir = new THREE.DirectionalLight(0xffffff, 1.3);
        dir.position.set(6, 12, 8);
        scene.add(dir);

        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(2.6, 2.9, 0.5, 28),
          new THREE.MeshStandardMaterial({ color: '#232527', metalness: 0.4, roughness: 0.3 })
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
            this.avatarPreview.rig?.animate(0.016, 4.2, true);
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
        if (!Array.isArray(cfg.customPixels) || cfg.customPixels.length !== 64) cfg.customPixels = Array(64).fill('transparent');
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
      const isFounder = window.GekkyAuth.isFounder();
      this.refreshAccountHeader();

      // Hide/disable founder-only buttons for non-founder
      document.querySelectorAll('[data-founder-item]').forEach(el => {
        el.classList.toggle('hidden', !isFounder);
      });

      const grid = document.getElementById('tshirt-pixel-grid');
      if (grid && grid.children.length === 64 && Array.isArray(cfg.customPixels)) {
        for (let i = 0; i < 64; i++) {
          const c = cfg.customPixels[i];
          grid.children[i].style.background = (!c || c === 'transparent') ? '#111214' : c;
        }
      }

      if (this.avatarPreview) {
        while (this.avatarPreview.holder.children.length) this.avatarPreview.holder.remove(this.avatarPreview.holder.children[0]);
        this.avatarPreview.rig = window.BloxAvatar.createR6Character(cfg, true);
        const eco = window.BloxAvatar.loadEconomy();
        this.avatarPreview.rig.setTool(eco.equippedGears[0] || (isFounder ? 'banhammer' : 'sword'));
        this.avatarPreview.holder.add(this.avatarPreview.rig.root);
      }

      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        const el = document.getElementById('av-' + k);
        if (el) el.value = cfg[k] || '#f5cd30';
      });
      ['rigType', 'bodyScale', 'face', 'hat', 'backItem', 'tShirt', 'trail'].forEach(prop => {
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
      (eco.savedOutfits || []).forEach((slot) => {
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

    // ==================== 1:1 ROBLOX ESC MENU & SETTINGS ====================
    openEscMenu(defaultTab = 'settings') {
      const pm = document.getElementById('pause-modal');
      if (!pm) return;
      pm.classList.remove('hidden');
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.switchEscTab(defaultTab);
      this.renderEscPeopleTab();
      this.renderEscSettingsUI();
    }

    switchEscTab(tab) {
      document.querySelectorAll('[data-esc-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-esc-tab') === tab));
      ['people', 'settings', 'admin', 'help'].forEach(t => {
        document.getElementById('esc-pane-' + t)?.classList.toggle('hidden', t !== tab);
      });
    }

    renderEscPeopleTab() {
      const box = document.getElementById('esc-people-list');
      if (!box) return;
      const acc = window.GekkyAuth.getCurrentAccount();
      const isF = acc?.role === 'founder';
      let html = `
        <div style="display:flex;align-items:center;justify-content:space-between;background:var(--rbx-card);padding:12px 16px;border-radius:8px;border:1px solid ${isF ? '#fbbf24' : 'var(--rbx-border)'};margin-bottom:8px">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:22px">${isF ? '👑' : '👤'}</span>
            <div>
              <div style="font-weight:800">${acc?.displayName || 'Player'} ${isF ? '<span class="verified-check">✓</span> <span class="founder-pill">KURUCU</span>' : ''}</div>
              <div style="font-size:11.5px;color:var(--rbx-muted)">@${acc?.username || 'player'}</div>
            </div>
          </div>
          <div style="font-weight:800;color:#4ade80">Etap ${this.engine.player.stage} • ${this.engine.player.score} Skor</div>
        </div>
      `;
      for (const rt of this.engine.partRuntime.values()) {
        if (rt.data.behavior === 'NPC' || rt.data.behavior === 'Nextbot') {
          const nm = rt.data.params?.name || rt.data.params?.label || rt.data.name;
          html += `
            <div style="display:flex;align-items:center;justify-content:space-between;background:#1b1d1f;padding:9px 14px;border-radius:7px;margin-bottom:6px;font-size:13px">
              <span>🤖 ${nm} <span style="color:var(--rbx-muted);font-size:11px">[AI Bot]</span></span>
              <span style="color:#f87171">${rt.data.behavior}</span>
            </div>
          `;
        }
      }
      box.innerHTML = html;
    }

    renderEscSettingsUI() {
      const s = window.GekkyAuth.loadSettings();
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal('set-cam-mode', s.cameraMode);
      setVal('set-sens', s.sensitivity);
      setVal('set-fov', s.fov);
      setVal('set-vol', s.volume);
      setVal('set-gfx-mode', s.graphicsMode);

      const lbl = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      lbl('lbl-sens', `${Number(s.sensitivity).toFixed(1)}x`);
      lbl('lbl-fov', `${s.fov}°`);
      lbl('lbl-vol', `${s.volume}%`);

      document.getElementById('btn-toggle-shiftlock').textContent = s.shiftLockEnabled !== false ? window.I18N.t('on') : window.I18N.t('off');
      document.getElementById('btn-toggle-shadows').textContent = s.shadows !== false ? window.I18N.t('on') : window.I18N.t('off');
      document.getElementById('btn-toggle-fps').textContent = s.showStats ? window.I18N.t('on') : window.I18N.t('off');

      // Render 10-segment Roblox Graphics Quality Bar!
      const barWrap = document.getElementById('gfx-bars-wrap');
      if (barWrap) {
        barWrap.innerHTML = '';
        const q = s.graphicsMode === 'auto' ? 8 : (s.graphicsQuality || 8);
        for (let i = 1; i <= 10; i++) {
          const seg = document.createElement('div');
          seg.className = 'gfx-bar-seg' + (i <= q ? ' lit' : '');
          seg.title = `Kalite ${i}/10`;
          seg.onclick = () => {
            s.graphicsMode = 'manual';
            s.graphicsQuality = i;
            window.GekkyAuth.saveSettings(s);
            this.engine.applySettings(s);
            this.renderEscSettingsUI();
            window.SFX?.click();
          };
          barWrap.appendChild(seg);
        }
      }
    }

    updatePlayHud(player) {
      const pct = Math.max(0, Math.min(100, Math.round((player.hp / player.maxHp) * 100)));
      const bar = document.getElementById('hud-hp-fill');
      if (bar) {
        bar.style.width = pct + '%';
        bar.style.background = pct > 45 ? '#00b06f' : '#f74b52';
      }

      const acc = window.GekkyAuth.getCurrentAccount();
      const isF = acc?.role === 'founder';
      const ls = document.getElementById('hud-leaderstats-rows');
      if (ls) {
        ls.innerHTML = `
          <div class="leaderstats-row">
            <span>${isF ? '👑' : '👤'} ${acc?.displayName || 'Player'} ${isF ? '<span class="verified-check">✓</span>' : ''}</span>
            <span style="color:#38bdf8">S-${player.stage}</span>
          </div>
          <div class="leaderstats-row"><span>🪙 Coins</span><span style="color:#fbbf24">${player.coins}</span></div>
          <div class="leaderstats-row"><span>⭐ Score</span><span style="color:#4ade80">${player.score}</span></div>
        `;
      }

      const hbKey = player.tools.join(',') + '|' + player.equippedIdx;
      const hb = document.getElementById('hud-hotbar');
      if (hb && hb.dataset.key !== hbKey) {
        hb.dataset.key = hbKey;
        hb.innerHTML = '';
        const metaMap = {
          banhammer: { icon: '🔨', name: 'BanHammer' },
          sword: { icon: '⚔️', name: 'Sword' },
          lasersword: { icon: '🗡️', name: 'HyperLaser' },
          rocket: { icon: '🚀', name: 'Rocket' },
          jetpack: { icon: '🛸', name: 'Jetpack' },
          coil: { icon: '⚡', name: 'SpeedCoil' },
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
      // ==================== LOGIN / SIGNUP EVENTS ====================
      document.querySelectorAll('[data-auth-tab]').forEach(btn => {
        btn.onclick = () => {
          this.authMode = btn.getAttribute('data-auth-tab');
          document.querySelectorAll('[data-auth-tab]').forEach(b => b.classList.toggle('active', b === btn));
          document.getElementById('auth-submit-btn').textContent =
            this.authMode === 'login' ? window.I18N.t('login_btn') : window.I18N.t('signup_btn');
          document.getElementById('auth-error').textContent = '';
        };
      });

      document.getElementById('auth-submit-btn')?.addEventListener('click', () => {
        const u = document.getElementById('auth-username').value;
        const p = document.getElementById('auth-password').value;
        const res = this.authMode === 'login' ? window.GekkyAuth.login(u, p) : window.GekkyAuth.signup(u, p);
        if (!res.ok) {
          document.getElementById('auth-error').textContent = res.error;
          window.SFX?.oof();
          return;
        }
        window.SFX?.buy();
        this._enterPostAuth();
      });

      document.getElementById('btn-founder-quick')?.addEventListener('click', () => {
        window.GekkyAuth.loginAsFounder();
        window.SFX?.victory();
        this._enterPostAuth();
      });

      document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
        btn.onclick = () => {
          window.GekkyAuth.logout();
          this.pendingBootTarget = this.studio.active ? 'studio' : 'hub';
          this.showLoginScreen();
        };
      });

      // ==================== HUB NAVIGATION & SEARCH ====================
      document.querySelectorAll('.nav-btn[data-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchHubTab(btn.getAttribute('data-tab')); };
      });
      document.getElementById('hub-game-search')?.addEventListener('input', () => this.renderDiscoverGrid());

      document.querySelectorAll('[data-shop-filter]').forEach(btn => {
        btn.onclick = () => {
          this.shopFilter = btn.getAttribute('data-shop-filter');
          document.querySelectorAll('[data-shop-filter]').forEach(b => b.classList.toggle('active', b === btn));
          this.renderShopGrid();
        };
      });

      document.getElementById('btn-open-studio-main')?.addEventListener('click', () => { window.SFX?.click(); this.openInStudio(window.BloxPresets.createEmptyBaseplate()); });
      document.getElementById('btn-new-world')?.addEventListener('click', () => this.openInStudio(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-import-blox')?.addEventListener('click', async () => {
        const loaded = await window.HostBridge.openWorldDialog();
        if (loaded && loaded.parts) { this.saveCustomWorld(loaded); this.openInStudio(loaded); }
      });

      // ==================== AVATAR CREATOR ====================
      const updateAvatar = (patch) => {
        const cfg = Object.assign(window.BloxAvatar.loadAvatarConfig(), patch);
        window.BloxAvatar.saveAvatarConfig(cfg);
        this.rebuildAvatarPreview();
      };
      ['headColor', 'torsoColor', 'leftArmColor', 'rightArmColor', 'leftLegColor', 'rightLegColor'].forEach(k => {
        document.getElementById('av-' + k)?.addEventListener('input', (e) => updateAvatar({ [k]: e.target.value }));
      });
      document.querySelectorAll('[data-outfit]').forEach(btn => {
        btn.onclick = () => {
          const key = btn.getAttribute('data-outfit');
          if (key === 'gekdake_founder' && !window.GekkyAuth.isFounder()) {
            alert('Bu kombin sadece Kurucu Gekdake hesabına özeldir!');
            return;
          }
          window.SFX?.click();
          const p = window.BloxAvatar.OUTFIT_PRESETS[key];
          if (p) updateAvatar(p);
        };
      });
      ['rigType', 'bodyScale', 'face', 'hat', 'backItem', 'tShirt', 'trail'].forEach(prop => {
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
        eco.savedOutfits.unshift({ label: `Outfit #${eco.savedOutfits.length + 1}`, config: cfg });
        if (eco.savedOutfits.length > 8) eco.savedOutfits.pop();
        window.BloxAvatar.saveEconomy(eco);
        window.SFX?.buy();
        this.renderSavedOutfits();
      });

      // ==================== IN-GAME UNIBAR & ESC MENU ====================
      document.getElementById('unibar-esc-btn')?.addEventListener('click', () => this.openEscMenu('settings'));
      document.getElementById('unibar-chat-btn')?.addEventListener('click', () => {
        document.getElementById('hud-chat-box')?.classList.toggle('hidden');
      });
      document.getElementById('unibar-admin-btn')?.addEventListener('click', () => this.openEscMenu('admin'));

      document.querySelectorAll('[data-esc-tab]').forEach(btn => {
        btn.onclick = () => { window.SFX?.click(); this.switchEscTab(btn.getAttribute('data-esc-tab')); };
      });

      // ESC Settings Live Wiring!
      const updateSetting = (patch) => {
        const s = Object.assign(window.GekkyAuth.loadSettings(), patch);
        window.GekkyAuth.saveSettings(s);
        this.engine.applySettings(s);
        this.renderEscSettingsUI();
      };
      document.getElementById('set-cam-mode')?.addEventListener('change', (e) => updateSetting({ cameraMode: e.target.value }));
      document.getElementById('set-sens')?.addEventListener('input', (e) => updateSetting({ sensitivity: parseFloat(e.target.value) || 1.0 }));
      document.getElementById('set-fov')?.addEventListener('input', (e) => updateSetting({ fov: parseInt(e.target.value, 10) || 70 }));
      document.getElementById('set-vol')?.addEventListener('input', (e) => updateSetting({ volume: parseInt(e.target.value, 10) || 0 }));
      document.getElementById('set-gfx-mode')?.addEventListener('change', (e) => updateSetting({ graphicsMode: e.target.value }));

      document.getElementById('btn-toggle-shiftlock')?.addEventListener('click', () => {
        const s = window.GekkyAuth.loadSettings();
        updateSetting({ shiftLockEnabled: !(s.shiftLockEnabled !== false) });
      });
      document.getElementById('btn-toggle-shadows')?.addEventListener('click', () => {
        const s = window.GekkyAuth.loadSettings();
        updateSetting({ shadows: !(s.shadows !== false) });
      });
      document.getElementById('btn-toggle-fps')?.addEventListener('click', () => {
        const s = window.GekkyAuth.loadSettings();
        updateSetting({ showStats: !s.showStats });
      });
      document.getElementById('btn-toggle-fullscreen')?.addEventListener('click', () => window.HostBridge.toggleFullscreen());

      // Gekdake Admin Panel Buttons!
      document.getElementById('adm-fly')?.addEventListener('click', (e) => {
        this.engine.admin.flyMode = !this.engine.admin.flyMode;
        e.target.textContent = this.engine.admin.flyMode ? '✈️ Fly: AÇIK (WASD+Space/Q)' : '✈️ Fly (Uçuş): KAPALI';
        this.showToast(this.engine.admin.flyMode ? '👑 Serbest Uçuş Aktif!' : 'Uçuş Kapatıldı');
      });
      document.getElementById('adm-god')?.addEventListener('click', (e) => {
        this.engine.admin.godMode = !this.engine.admin.godMode;
        e.target.textContent = this.engine.admin.godMode ? '🛡️ Ölümsüzlük: AÇIK' : '🛡️ Ölümsüzlük: KAPALI';
        this.showToast(this.engine.admin.godMode ? '👑 Ölümsüzlük Aktif!' : 'Ölümsüzlük Kapatıldı');
      });
      document.getElementById('adm-speed')?.addEventListener('click', () => {
        this.engine.admin.speedMult = this.engine.admin.speedMult >= 3 ? 1 : this.engine.admin.speedMult + 1;
        this.showToast(`⚡ Hız Çarpanı: ${this.engine.admin.speedMult}x`);
      });
      document.getElementById('adm-coinrain')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        this.engine.adminCoinRain();
      });
      document.getElementById('adm-banhammer')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        this.engine.givePlayerTool('banhammer');
      });
      document.getElementById('adm-spawnbot')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        this.engine.adminSpawnEntity('npc');
      });
      document.getElementById('adm-spawnnextbot')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        this.engine.adminSpawnEntity('nextbot');
      });
      document.getElementById('adm-nuke')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        this.engine.spawnExplosion(this.engine.player.pos.clone().add(new THREE.Vector3(0, 2, -16)), 28);
      });
      document.querySelectorAll('[data-adm-sky]').forEach(btn => {
        btn.onclick = () => this.engine.applySky(btn.getAttribute('data-adm-sky'));
      });

      // ESC Bottom Footer Actions
      document.getElementById('pause-resume')?.addEventListener('click', () => document.getElementById('pause-modal')?.classList.add('hidden'));
      document.getElementById('pause-reset')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        this.engine.killPlayer('Karakter sıfırlandı!', true);
      });
      document.getElementById('pause-leave')?.addEventListener('click', () => {
        document.getElementById('pause-modal')?.classList.add('hidden');
        if (this.studio.playtesting) this.studio.stopPlaytest();
        else if (this.isStandaloneGame) this.playWorld(this.engine.worldData, true);
        else this.showHub('discover');
      });

      // Global Keys (ESC, Slash Chat, F11, Tab Playerlist)
      const chatIn = document.getElementById('chat-input');
      window.addEventListener('keydown', (e) => {
        if (e.key === '/' && this.engine.isPlaying() && document.activeElement !== chatIn) {
          e.preventDefault();
          document.getElementById('hud-chat-box')?.classList.remove('hidden');
          chatIn?.focus();
        } else if (e.code === 'F11') {
          e.preventDefault();
          window.HostBridge.toggleFullscreen();
        } else if (e.code === 'Tab' && this.engine.isPlaying()) {
          e.preventDefault();
          document.getElementById('hud-leaderstats-box')?.classList.toggle('hidden');
        } else if (e.code === 'Escape' && this.engine.isPlaying()) {
          const pm = document.getElementById('pause-modal');
          if (pm?.classList.contains('hidden')) this.openEscMenu('settings');
          else pm?.classList.add('hidden');
        }
      });

      chatIn?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const txt = chatIn.value.trim();
          chatIn.value = ''; chatIn.blur();
          if (!txt) return;
          const acc = window.GekkyAuth.getCurrentAccount();
          const tag = acc?.role === 'founder' ? '👑 Gekdake ☑️' : (acc?.displayName || 'Player');
          this.addChatMessage(tag, txt, acc?.role === 'founder' ? '#fde047' : '#4ade80');

          if (txt === '/fly' && window.GekkyAuth.isFounder()) {
            this.engine.admin.flyMode = !this.engine.admin.flyMode;
            this.showToast(this.engine.admin.flyMode ? '✈️ Fly AÇIK' : '✈️ Fly KAPALI');
          } else if (txt === '/banhammer' && window.GekkyAuth.isFounder()) this.engine.givePlayerTool('banhammer');
          else if (txt === '/sword') this.engine.givePlayerTool('lasersword');
          else if (txt === '/jetpack') this.engine.givePlayerTool('jetpack');
          else if (txt === '/rocket') this.engine.givePlayerTool('rocket');
          else if (txt === '/btools') this.engine.givePlayerTool('btools');
          else if (txt === '/gold') {
            this.engine.player.coins += 500;
            window.BloxAvatar.addGekkyBux(250);
            window.SFX?.coin();
            this.showToast('💎 +500 Coins!');
          } else if (txt === '/night') this.engine.applySky('night');
          else if (txt === '/day') this.engine.applySky('day');
        }
      });

      // ==================== STUDIO RIBBON CONTROLS ====================
      document.getElementById('btn-studio-home')?.addEventListener('click', () => this.showHub('worlds'));
      document.getElementById('btn-studio-new')?.addEventListener('click', () => this.studio.openWorld(window.BloxPresets.createEmptyBaseplate()));
      document.getElementById('btn-studio-open')?.addEventListener('click', async () => {
        const w = await window.HostBridge.openWorldDialog();
        if (w && w.parts) this.studio.openWorld(w);
      });
      document.getElementById('btn-studio-save')?.addEventListener('click', () => this.studio.saveProject());
      document.getElementById('btn-studio-saveas')?.addEventListener('click', () => window.HostBridge.saveWorldDialog(this.engine.worldData));
      document.querySelectorAll('.btn-studio-export-exe-trigger').forEach(b => b.onclick = () => this.studio.exportStandaloneExe());

      document.querySelectorAll('.btn-studio-play-trigger').forEach(b => b.onclick = () => this.studio.startPlaytest(false));
      document.getElementById('btn-studio-playhere')?.addEventListener('click', () => this.studio.startPlaytest(true));
      document.querySelectorAll('.btn-studio-stop-trigger').forEach(b => b.onclick = () => this.studio.stopPlaytest());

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
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.app = new GekkyBloxApp();
  });
})();
