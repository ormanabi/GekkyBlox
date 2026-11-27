// GekkyBlox 10-Language Instant Localization Engine (TR, EN, DE, FR, ES, RU, AZ, JA, KO, AR)
(function () {
  const LANGUAGES = [
    { code: 'tr', flag: '🇹🇷', label: 'Türkçe' },
    { code: 'en', flag: '🇬🇧', label: 'English' },
    { code: 'de', flag: '🇩🇪', label: 'Deutsch' },
    { code: 'fr', flag: '🇫🇷', label: 'Français' },
    { code: 'es', flag: '🇪🇸', label: 'Español' },
    { code: 'ru', flag: '🇷🇺', label: 'Русский' },
    { code: 'az', flag: '🇦🇿', label: 'Azərbaycanca' },
    { code: 'ja', flag: '🇯🇵', label: '日本語' },
    { code: 'ko', flag: '🇰🇷', label: '한국어' },
    { code: 'ar', flag: '🇸🇦', label: 'العربية' }
  ];

  const DICT = {
    tr: {
      login_title: 'GekkyBlox\'a Giriş Yap',
      signup_title: 'Yeni Hesap Oluştur',
      username_ph: 'Kullanıcı Adı',
      password_ph: 'Şifre',
      login_btn: 'Giriş Yap',
      signup_btn: 'Kayıt Ol',
      founder_quick: '👑 Gekdake (Kurucu Hesabı) ile Giriş Yap',
      founder_hint: 'Gekdake hesabında Kurucu Dominus, Ban Hammer, Sınırsız G$ ve Admin Paneli açıktır!',
      nav_home: 'Ana Sayfa',
      nav_charts: 'Keşfet',
      nav_avatar: 'Avatar',
      nav_shop: 'Mağaza',
      nav_create: 'Oluştur (Studio)',
      nav_worlds: 'Dünyalarım',
      nav_logout: 'Çıkış Yap',
      search_games: 'Deneyimlerde ve oyunlarda ara...',
      recommended: 'Önerilen Deneyimler',
      continue_playing: 'Hemen Oyna',
      play_now: 'Oyna',
      edit_studio: 'Studio\'da Düzenle',
      marketplace_title: 'GekkyBlox Mağazası (Marketplace)',
      avatar_editor_title: 'Avatar Düzenleyici & Creator',
      my_creations: 'Oluşturduklarım & Dünyalarım',
      new_experience: '+ Yeni Deneyim Oluştur',
      import_file: '📂 .blox Dosyası Aç',
      save_outfit: '💾 Kostümü Kaydet',
      rig_type: 'Karakter Tipi (Rig)',
      body_scale: 'Vücut Ölçeği',
      body_colors: 'Ten ve Uzuv Renkleri',
      hats: 'Şapkalar',
      faces: 'Yüzler',
      back_acc: 'Sırt Aksesuarları',
      trails: 'Efekt & Aura',
      tshirts: 'Tişört & Piksel Tasarım',
      esc_people: 'Oyuncular',
      esc_settings: 'Ayarlar',
      esc_help: 'Yardım',
      esc_Admin: 'Kurucu Admin',
      esc_reset: 'Karakteri Sıfırla',
      esc_leave: 'Oyundan Ayrıl',
      esc_resume: 'Oyuna Dön',
      set_cam_mode: 'Kamera Modu',
      set_shiftlock: 'Shift Lock (Omuz Kamerası)',
      set_sens: 'Kamera Hassasiyeti',
      set_fov: 'Görüş Açısı (FOV)',
      set_volume: 'Ana Ses Seviyesi',
      set_gfx_mode: 'Grafik Modu',
      set_gfx_quality: 'Grafik Kalitesi',
      set_shadows: 'Gerçek Zamanlı Gölgeler',
      set_fps: 'Performans Sayacı (FPS/Ping)',
      set_fullscreen: 'Tam Ekran Modu',
      set_language: 'Dil (Language)',
      on: 'Açık',
      off: 'Kapalı',
      auto: 'Otomatik',
      manual: 'Manuel',
      founder_only: '🔒 Gekdake Özel',
      owned: 'Sahipsin',
      equipped: 'Kuşanıldı',
      equip: 'Kuşan',
      buy: 'Satın Al'
    },
    en: {
      login_title: 'Log In to GekkyBlox',
      signup_title: 'Sign Up and Start Having Fun!',
      username_ph: 'Username',
      password_ph: 'Password',
      login_btn: 'Log In',
      signup_btn: 'Sign Up',
      founder_quick: '👑 Quick Login as Gekdake (Founder)',
      founder_hint: 'Gekdake account unlocks Founder Dominus, Ban Hammer, Infinite G$, and Live Admin Panel!',
      nav_home: 'Home',
      nav_charts: 'Charts',
      nav_avatar: 'Avatar',
      nav_shop: 'Marketplace',
      nav_create: 'Create (Studio)',
      nav_worlds: 'My Creations',
      nav_logout: 'Log Out',
      search_games: 'Search experiences...',
      recommended: 'Recommended For You',
      continue_playing: 'Featured Experiences',
      play_now: 'Play',
      edit_studio: 'Edit in Studio',
      marketplace_title: 'Marketplace',
      avatar_editor_title: 'Avatar Editor & Creator',
      my_creations: 'My Creations & Places',
      new_experience: '+ Create New Place',
      import_file: '📂 Open .blox File',
      save_outfit: '💾 Save Outfit',
      rig_type: 'Avatar Rig Type',
      body_scale: 'Body Scale',
      body_colors: 'Skin & Limb Tone',
      hats: 'Head & Hats',
      faces: 'Classic Faces',
      back_acc: 'Back Accessories',
      trails: 'Auras & Trails',
      tshirts: 'T-Shirts & Pixel Studio',
      esc_people: 'People',
      esc_settings: 'Settings',
      esc_help: 'Help',
      esc_Admin: 'Founder Admin',
      esc_reset: 'Reset Character',
      esc_leave: 'Leave',
      esc_resume: 'Resume',
      set_cam_mode: 'Camera Mode',
      set_shiftlock: 'Shift Lock Switch',
      set_sens: 'Camera Sensitivity',
      set_fov: 'Field of View (FOV)',
      set_volume: 'Master Volume',
      set_gfx_mode: 'Graphics Mode',
      set_gfx_quality: 'Graphics Quality',
      set_shadows: 'Real-Time Shadows',
      set_fps: 'Performance Stats (FPS)',
      set_fullscreen: 'Fullscreen',
      set_language: 'Language',
      on: 'On',
      off: 'Off',
      auto: 'Automatic',
      manual: 'Manual',
      founder_only: '🔒 Gekdake Exclusive',
      owned: 'Owned',
      equipped: 'Equipped',
      equip: 'Equip',
      buy: 'Buy'
    },
    de: {
      login_title: 'Bei GekkyBlox anmelden', signup_title: 'Konto erstellen', username_ph: 'Benutzername', password_ph: 'Passwort',
      login_btn: 'Anmelden', signup_btn: 'Registrieren', founder_quick: '👑 Als Gekdake (Gründer) anmelden',
      founder_hint: 'Gekdake schaltet Gründer-Dominus, Ban-Hammer, unendlich G$ und Admin-Panel frei!',
      nav_home: 'Startseite', nav_charts: 'Entdecken', nav_avatar: 'Avatar', nav_shop: 'Marktplatz', nav_create: 'Erstellen (Studio)', nav_worlds: 'Meine Welten', nav_logout: 'Abmelden',
      search_games: 'Erlebnisse suchen...', recommended: 'Empfohlene Spiele', play_now: 'Spielen', edit_studio: 'Im Studio bearbeiten',
      marketplace_title: 'GekkyBlox Marktplatz', avatar_editor_title: 'Avatar-Editor', my_creations: 'Meine Welten',
      new_experience: '+ Neue Welt', import_file: '📂 .blox öffnen', save_outfit: '💾 Outfit speichern',
      esc_people: 'Spieler', esc_settings: 'Einstellungen', esc_help: 'Hilfe', esc_Admin: 'Admin',
      esc_reset: 'Charakter zurücksetzen', esc_leave: 'Verlassen', esc_resume: 'Fortsetzen',
      set_cam_mode: 'Kameramodus', set_shiftlock: 'Shift-Lock', set_sens: 'Kameraempfindlichkeit', set_fov: 'Sichtfeld (FOV)',
      set_volume: 'Gesamtlautstärke', set_gfx_mode: 'Grafikmodus', set_gfx_quality: 'Grafikqualität', set_shadows: 'Echtzeitschatten',
      set_fps: 'FPS-Anzeige', set_fullscreen: 'Vollbild', set_language: 'Sprache', on: 'Ein', off: 'Aus', auto: 'Automatisch', manual: 'Manuell',
      founder_only: '🔒 Nur Gekdake', owned: 'Besitz', equipped: 'Ausgerüstet', equip: 'Ausrüsten', buy: 'Kaufen'
    },
    fr: {
      login_title: 'Connexion à GekkyBlox', signup_title: 'S\'inscrire', username_ph: 'Nom d\'utilisateur', password_ph: 'Mot de passe',
      login_btn: 'Connexion', signup_btn: 'S\'inscrire', founder_quick: '👑 Connexion Fondateur : Gekdake',
      founder_hint: 'Le compte Gekdake débloque Dominus Fondateur, Ban Hammer, G$ infinis et Admin !',
      nav_home: 'Accueil', nav_charts: 'Découvrir', nav_avatar: 'Avatar', nav_shop: 'Boutique', nav_create: 'Créer (Studio)', nav_worlds: 'Mes Mondes', nav_logout: 'Déconnexion',
      search_games: 'Rechercher des jeux...', recommended: 'Recommandés pour vous', play_now: 'Jouer', edit_studio: 'Modifier dans Studio',
      marketplace_title: 'Boutique GekkyBlox', avatar_editor_title: 'Éditeur d\'Avatar', my_creations: 'Mes Créations',
      new_experience: '+ Nouveau Monde', import_file: '📂 Ouvrir .blox', save_outfit: '💾 Sauvegarder',
      esc_people: 'Joueurs', esc_settings: 'Paramètres', esc_help: 'Aide', esc_Admin: 'Admin',
      esc_reset: 'Réinitialiser le personnage', esc_leave: 'Quitter', esc_resume: 'Reprendre',
      set_cam_mode: 'Mode Caméra', set_shiftlock: 'Verrouillage Maj', set_sens: 'Sensibilité', set_fov: 'Champ de vision (FOV)',
      set_volume: 'Volume principal', set_gfx_mode: 'Mode Graphique', set_gfx_quality: 'Qualité Graphique', set_shadows: 'Ombres',
      set_fps: 'Statistiques FPS', set_fullscreen: 'Plein écran', set_language: 'Langue', on: 'Activé', off: 'Désactivé', auto: 'Auto', manual: 'Manuel',
      founder_only: '🔒 Exclusif Gekdake', owned: 'Possédé', equipped: 'Équipé', equip: 'Équiper', buy: 'Acheter'
    },
    es: {
      login_title: 'Iniciar sesión en GekkyBlox', signup_title: 'Registrarse', username_ph: 'Usuario', password_ph: 'Contraseña',
      login_btn: 'Iniciar sesión', signup_btn: 'Registrarse', founder_quick: '👑 Entrar como Gekdake (Fundador)',
      founder_hint: '¡Gekdake incluye Dominus Fundador, Ban Hammer, G$ infinitos y Panel Admin!',
      nav_home: 'Inicio', nav_charts: 'Descubrir', nav_avatar: 'Avatar', nav_shop: 'Mercado', nav_create: 'Crear (Studio)', nav_worlds: 'Mis Mundos', nav_logout: 'Cerrar sesión',
      search_games: 'Buscar experiencias...', recommended: 'Recomendados para ti', play_now: 'Jugar', edit_studio: 'Editar en Studio',
      marketplace_title: 'Mercado GekkyBlox', avatar_editor_title: 'Editor de Avatar', my_creations: 'Mis Creaciones',
      new_experience: '+ Crear Mundo', import_file: '📂 Abrir .blox', save_outfit: '💾 Guardar Traje',
      esc_people: 'Jugadores', esc_settings: 'Configuración', esc_help: 'Ayuda', esc_Admin: 'Admin',
      esc_reset: 'Reiniciar personaje', esc_leave: 'Salir', esc_resume: 'Reanudar',
      set_cam_mode: 'Modo de cámara', set_shiftlock: 'Bloqueo Mayús', set_sens: 'Sensibilidad', set_fov: 'Campo de visión (FOV)',
      set_volume: 'Volumen general', set_gfx_mode: 'Modo de gráficos', set_gfx_quality: 'Calidad gráfica', set_shadows: 'Sombras',
      set_fps: 'Mostrar FPS', set_fullscreen: 'Pantalla completa', set_language: 'Idioma', on: 'Sí', off: 'No', auto: 'Auto', manual: 'Manual',
      founder_only: '🔒 Solo Gekdake', owned: 'Obtenido', equipped: 'Equipado', equip: 'Equipar', buy: 'Comprar'
    },
    ru: {
      login_title: 'Вход в GekkyBlox', signup_title: 'Регистрация', username_ph: 'Имя пользователя', password_ph: 'Пароль',
      login_btn: 'Войти', signup_btn: 'Создать аккаунт', founder_quick: '👑 Войти как Gekdake (Основатель)',
      founder_hint: 'Аккаунт Gekdake открывает Доминус Основателя, Бан-молот, ∞ G$ и Админ-панель!',
      nav_home: 'Главная', nav_charts: 'Игры', nav_avatar: 'Аватар', nav_shop: 'Магазин', nav_create: 'Создать (Studio)', nav_worlds: 'Мои миры', nav_logout: 'Выйти',
      search_games: 'Поиск игр...', recommended: 'Рекомендуемые игры', play_now: 'Играть', edit_studio: 'Открыть в Studio',
      marketplace_title: 'Магазин GekkyBlox', avatar_editor_title: 'Редактор Аватара', my_creations: 'Мои миры',
      new_experience: '+ Новый мир', import_file: '📂 Открыть .blox', save_outfit: '💾 Сохранить костюм',
      esc_people: 'Игроки', esc_settings: 'Настройки', esc_help: 'Помощь', esc_Admin: 'Админ',
      esc_reset: 'Сбросить персонажа', esc_leave: 'Выйти из игры', esc_resume: 'Продолжить',
      set_cam_mode: 'Режим камеры', set_shiftlock: 'Shift Lock', set_sens: 'Чувствительность', set_fov: 'Поле зрения (FOV)',
      set_volume: 'Громкость', set_gfx_mode: 'Режим графики', set_gfx_quality: 'Качество графики', set_shadows: 'Тени',
      set_fps: 'Счётчик FPS', set_fullscreen: 'Полный экран', set_language: 'Язык', on: 'Вкл', off: 'Выкл', auto: 'Авто', manual: 'Вручную',
      founder_only: '🔒 Только Gekdake', owned: 'Куплено', equipped: 'Надето', equip: 'Надеть', buy: 'Купить'
    },
    az: {
      login_title: 'GekkyBlox-a Daxil Ol', signup_title: 'Yeni Hesab Yarat', username_ph: 'İstifadəçi adı', password_ph: 'Şifrə',
      login_btn: 'Daxil Ol', signup_btn: 'Qeydiyyat', founder_quick: '👑 Gekdake (Qurucu) ilə Daxil Ol',
      founder_hint: 'Gekdake hesabında Qurucu Dominus, Ban Çəkici, Sonsuz G$ və Admin Paneli açıqdır!',
      nav_home: 'Ana Səhifə', nav_charts: 'Kəşf Et', nav_avatar: 'Avatar', nav_shop: 'Mağaza', nav_create: 'Yarat (Studio)', nav_worlds: 'Dünyalarım', nav_logout: 'Çıxış',
      search_games: 'Oyun axtar...', recommended: 'Tövsiyə Olunan Oyunlar', play_now: 'Oyna', edit_studio: 'Studio-da Düzəlt',
      marketplace_title: 'GekkyBlox Mağazası', avatar_editor_title: 'Avatar Redaktoru', my_creations: 'Dünyalarım',
      new_experience: '+ Yeni Dünya', import_file: '📂 .blox Aç', save_outfit: '💾 Kostyumu Saxla',
      esc_people: 'Oyunçular', esc_settings: 'Tənzimləmələr', esc_help: 'Kömək', esc_Admin: 'Admin',
      esc_reset: 'Xarakteri Sıfırla', esc_leave: 'Oyundan Çıx', esc_resume: 'Davam Et',
      set_cam_mode: 'Kamera Rejimi', set_shiftlock: 'Shift Lock', set_sens: 'Kamera Həssaslığı', set_fov: 'Görüş Bucağı (FOV)',
      set_volume: 'Səs Səviyyəsi', set_gfx_mode: 'Qrafika Rejimi', set_gfx_quality: 'Qrafika Keyfiyyəti', set_shadows: 'Kölgələr',
      set_fps: 'FPS Göstəricisi', set_fullscreen: 'Tam Ekran', set_language: 'Dil', on: 'Açıq', off: 'Bağlı', auto: 'Avtomatik', manual: 'Əl ilə',
      founder_only: '🔒 Gekdake Özəl', owned: 'Sahibsən', equipped: 'Taxılıb', equip: 'Tax', buy: 'Satın Al'
    },
    ja: {
      login_title: 'GekkyBloxにログイン', signup_title: '新規登録', username_ph: 'ユーザー名', password_ph: 'パスワード',
      login_btn: 'ログイン', signup_btn: '登録する', founder_quick: '👑 Gekdake（創設者）でクイックログイン',
      founder_hint: 'Gekdakeは創設者ドミナス、BANハンマー、無限G$、管理者パネルを所有しています！',
      nav_home: 'ホーム', nav_charts: '発見', nav_avatar: 'アバター', nav_shop: 'ショップ', nav_create: '制作 (Studio)', nav_worlds: 'マイワールド', nav_logout: 'ログアウト',
      search_games: 'ゲームを検索...', recommended: 'おすすめの体験', play_now: 'プレイ', edit_studio: 'Studioで編集',
      marketplace_title: 'マーケットプレイス', avatar_editor_title: 'アバターエディター', my_creations: 'マイワールド',
      new_experience: '+ 新規ワールド作成', import_file: '📂 .bloxを開く', save_outfit: '💾 コーデ保存',
      esc_people: 'プレイヤー', esc_settings: '設定', esc_help: 'ヘルプ', esc_Admin: '管理者',
      esc_reset: 'キャラクターをリセット', esc_leave: '退出する', esc_resume: 'ゲームに戻る',
      set_cam_mode: 'カメラモード', set_shiftlock: 'シフトロック', set_sens: 'カメラ感度', set_fov: '視野角 (FOV)',
      set_volume: 'マスター音量', set_gfx_mode: 'グラフィックモード', set_gfx_quality: 'グラフィック品質', set_shadows: '影の表示',
      set_fps: 'FPS表示', set_fullscreen: 'フルスクリーン', set_language: '言語', on: 'オン', off: 'オフ', auto: '自動', manual: '手動',
      founder_only: '🔒 Gekdake限定', owned: '所有済み', equipped: '装備中', equip: '装備', buy: '購入'
    },
    ko: {
      login_title: 'GekkyBlox 로그인', signup_title: '회원가입', username_ph: '사용자 이름', password_ph: '비밀번호',
      login_btn: '로그인', signup_btn: '가입하기', founder_quick: '👑 Gekdake (창립자 계정) 빠른 로그인',
      founder_hint: 'Gekdake 계정은 창립자 도미누스, 밴 해머, 무제한 G$, 관리자 패널을 보유합니다!',
      nav_home: '홈', nav_charts: '둘러보기', nav_avatar: '아바타', nav_shop: '상점', nav_create: '만들기 (Studio)', nav_worlds: '내 월드', nav_logout: '로그아웃',
      search_games: '체험 검색...', recommended: '추천 게임', play_now: '플레이', edit_studio: 'Studio에서 편집',
      marketplace_title: '마켓플레이스', avatar_editor_title: '아바타 편집기', my_creations: '내 작품',
      new_experience: '+ 새 월드 만들기', import_file: '📂 .blox 열기', save_outfit: '💾 복장 저장',
      esc_people: '플레이어', esc_settings: '설정', esc_help: '도움말', esc_Admin: '관리자',
      esc_reset: '캐릭터 초기화', esc_leave: '나가기', esc_resume: '계속하기',
      set_cam_mode: '카메라 모드', set_shiftlock: '시프트 락', set_sens: '카메라 감도', set_fov: '시야각 (FOV)',
      set_volume: '전체 볼륨', set_gfx_mode: '그래픽 모드', set_gfx_quality: '그래픽 품질', set_shadows: '실시간 그림자',
      set_fps: 'FPS 표시', set_fullscreen: '전체 화면', set_language: '언어', on: '켜짐', off: '꺼짐', auto: '자동', manual: '수동',
      founder_only: '🔒 Gekdake 전용', owned: '보유 중', equipped: '장착됨', equip: '장착', buy: '구매'
    },
    ar: {
      login_title: 'تسجيل الدخول إلى GekkyBlox', signup_title: 'إنشاء حساب جديد', username_ph: 'اسم المستخدم', password_ph: 'كلمة المرور',
      login_btn: 'تسجيل الدخول', signup_btn: 'إنشاء حساب', founder_quick: '👑 دخول سريع بحساب المؤسس Gekdake',
      founder_hint: 'يمتلك حساب Gekdake دومينوس المؤسس ومطرقة الحظر ورصيد غير محدود ولوحة تحكم!',
      nav_home: 'الرئيسية', nav_charts: 'استكشاف', nav_avatar: 'الأفاتار', nav_shop: 'المتجر', nav_create: 'إنشاء (Studio)', nav_worlds: 'عوالمي', nav_logout: 'تسجيل الخروج',
      search_games: 'ابحث عن الألعاب...', recommended: 'ألعاب موصى بها', play_now: 'العب', edit_studio: 'تعديل في Studio',
      marketplace_title: 'متجر GekkyBlox', avatar_editor_title: 'محرر الأفاتار', my_creations: 'إبداعاتي',
      new_experience: '+ عالم جديد', import_file: '📂 فتح .blox', save_outfit: '💾 حفظ الزي',
      esc_people: 'اللاعبون', esc_settings: 'الإعدادات', esc_help: 'مساعدة', esc_Admin: 'الإدارة',
      esc_reset: 'إعادة ضبط الشخصية', esc_leave: 'مغادرة اللعبة', esc_resume: 'استئناف',
      set_cam_mode: 'وضع الكاميرا', set_shiftlock: 'قفل الكتف', set_sens: 'حساسية الكاميرا', set_fov: 'مجال الرؤية (FOV)',
      set_volume: 'مستوى الصوت', set_gfx_mode: 'وضع الرسوميات', set_gfx_quality: 'جودة الرسوميات', set_shadows: 'الظلال',
      set_fps: 'عداد الإطارات FPS', set_fullscreen: 'ملء الشاشة', set_language: 'اللغة', on: 'مفعل', off: 'معطل', auto: 'تلقائي', manual: 'يدوي',
      founder_only: '🔒 حصري لـ Gekdake', owned: 'مملوك', equipped: 'مجهز', equip: 'تجهيز', buy: 'شراء'
    }
  };

  let currentLang = localStorage.getItem('gekkyblox_lang') || 'tr';
  if (!DICT[currentLang]) currentLang = 'tr';

  function t(key) {
    return DICT[currentLang]?.[key] || DICT.tr[key] || DICT.en[key] || key;
  }

  function applyTranslations() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (k) el.setAttribute('placeholder', t(k));
    });
    document.querySelectorAll('.lang-select-sync').forEach(sel => {
      if (sel.value !== currentLang) sel.value = currentLang;
    });
  }

  function setLanguage(code) {
    if (!DICT[code]) return;
    currentLang = code;
    try { localStorage.setItem('gekkyblox_lang', code); } catch (_) {}
    applyTranslations();
    if (window.app?.onLanguageChanged) window.app.onLanguageChanged(code);
  }

  window.I18N = {
    LANGUAGES,
    t,
    getLang: () => currentLang,
    setLanguage,
    applyTranslations
  };
})();
