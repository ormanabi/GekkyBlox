// GekkyBlox Account, Authentication & Special Founder "Gekdake" System
(function () {
  const FOUNDER_USERNAME = 'Gekdake';

  const DEFAULT_SETTINGS = {
    cameraMode: 'classic', // classic | follow | firstperson
    shiftLockEnabled: true,
    sensitivity: 1.0,
    fov: 70,
    volume: 80,
    graphicsMode: 'auto', // auto | manual
    graphicsQuality: 8, // 1..10
    shadows: true,
    showStats: false
  };

  function getFounderProfile() {
    return {
      username: 'Gekdake',
      displayName: 'Gekdake',
      role: 'founder',
      verified: true,
      badgeText: '👑 KURUCU',
      gekkyBux: 999999999,
      ownedIds: ['ALL'],
      equippedGears: ['banhammer', 'lasersword', 'jetpack', 'rocket'],
      avatar: {
        name: 'Gekdake',
        rigType: 'R15',
        headColor: '#f5cd30',
        torsoColor: '#111827',
        leftArmColor: '#111827',
        rightArmColor: '#111827',
        leftLegColor: '#09090b',
        rightLegColor: '#09090b',
        bodyScale: 'classic',
        face: 'gold',
        hat: 'gekky_founder',
        backItem: 'galaxy_wings',
        tShirt: 'gekky',
        trail: 'founder_lightning',
        isFounder: true,
        customPixels: Array(64).fill('transparent')
      },
      savedOutfits: []
    };
  }

  function loadAccountsMap() {
    try {
      const raw = localStorage.getItem('gekkyblox_accounts_v2');
      if (raw) {
        const map = JSON.parse(raw);
        if (!map.gekdake) map.gekdake = getFounderProfile();
        return map;
      }
    } catch (_) {}
    return { gekdake: getFounderProfile() };
  }

  function saveAccountsMap(map) {
    try { localStorage.setItem('gekkyblox_accounts_v2', JSON.stringify(map)); } catch (_) {}
  }

  function getCurrentUserKey() {
    return localStorage.getItem('gekkyblox_active_user') || '';
  }

  function getCurrentAccount() {
    const key = getCurrentUserKey();
    if (!key) return null;
    const map = loadAccountsMap();
    return map[key] || null;
  }

  function saveCurrentAccount(acc) {
    if (!acc || !acc.username) return;
    const key = acc.username.toLowerCase();
    const map = loadAccountsMap();
    if (key === 'gekdake') {
      acc.role = 'founder';
      acc.verified = true;
      acc.gekkyBux = 999999999;
      acc.ownedIds = ['ALL'];
      acc.avatar.isFounder = true;
    }
    acc.avatar.name = acc.displayName || acc.username;
    map[key] = acc;
    saveAccountsMap(map);
  }

  function login(username, password) {
    const clean = (username || '').trim();
    if (!clean) return { ok: false, error: 'Lütfen kullanıcı adı girin.' };
    const key = clean.toLowerCase();
    const map = loadAccountsMap();

    if (key === 'gekdake') {
      if (!map.gekdake) map.gekdake = getFounderProfile();
      saveAccountsMap(map);
      localStorage.setItem('gekkyblox_active_user', 'gekdake');
      return { ok: true, account: map.gekdake };
    }

    const existing = map[key];
    if (!existing) {
      return { ok: false, error: 'Hesap bulunamadı! Kayıt Ol sekmesinden oluşturabilirsin.' };
    }
    if (existing.password && existing.password !== password) {
      return { ok: false, error: 'Şifre hatalı!' };
    }
    localStorage.setItem('gekkyblox_active_user', key);
    return { ok: true, account: existing };
  }

  function signup(username, password) {
    const clean = (username || '').trim();
    if (clean.length < 3) return { ok: false, error: 'Kullanıcı adı en az 3 karakter olmalı.' };
    const key = clean.toLowerCase();
    if (key === 'gekdake') {
      return login('Gekdake', password);
    }
    const map = loadAccountsMap();
    if (map[key]) {
      return { ok: false, error: 'Bu kullanıcı adı zaten alınmış! Giriş Yap sekmesini kullanın.' };
    }

    const newAcc = {
      username: clean,
      displayName: clean,
      password: password || '',
      role: 'player',
      verified: false,
      badgeText: 'OYUNCU',
      gekkyBux: 1000,
      ownedIds: ['hat_crown'],
      equippedGears: [],
      avatar: {
        name: clean,
        rigType: 'R15',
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
      },
      savedOutfits: []
    };
    map[key] = newAcc;
    saveAccountsMap(map);
    localStorage.setItem('gekkyblox_active_user', key);
    return { ok: true, account: newAcc };
  }

  function loginAsFounder() {
    return login('Gekdake', '');
  }

  function logout() {
    localStorage.removeItem('gekkyblox_active_user');
  }

  function isFounder() {
    const acc = getCurrentAccount();
    return !!(acc && acc.role === 'founder');
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem('gekkyblox_settings');
      if (raw) return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (_) {}
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(s) {
    try { localStorage.setItem('gekkyblox_settings', JSON.stringify(s)); } catch (_) {}
  }

  window.GekkyAuth = {
    FOUNDER_USERNAME,
    getCurrentAccount,
    saveCurrentAccount,
    login,
    signup,
    loginAsFounder,
    logout,
    isFounder,
    loadSettings,
    saveSettings
  };
})();
