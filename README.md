# 🌐 GEKKY BLOX — Next-Gen Gaming Universe (v3.0)

**GEKKY BLOX**, kendi özgün görsel kimliği, **Node.js 24 + SQLite + WebSocket** gerçek zamanlı çok oyunculu sunucusu, **Gekky Studio** 3D oyun motoru (3D Arazi Heykelleme, Animasyon & Ses Editörleri, Lua/JS hibrit **GekkyScript** API ve **AI 3D Dünya Üreticisi**), **R6 & R15** eklemli karakterleri, **Gekky Coin (`GC`)** sanal ekonomisi, sosyal topluluk sistemi, **Windows `.EXE`** ve **VR destekli Android `.APK`** istemcileriyle tam kapsamlı bir yeni nesil oyun ekosistemidir.

---

## 📦 Teslim Edilen Çalıştırılabilir Paketler

1. **`GekkyBlox.exe`** — Windows Masaüstü Oyun Platformu (Arka planda yerel SQLite + WebSocket sunucusunu otomatik başlatır).
2. **`GekkyBloxStudio.exe`** — Windows Masaüstü **Gekky Studio** 3D Oyun Geliştirme Aracı ve AI Paketi.
3. **`GekkyBlox.apk`** — Android Mobil (Dokunmatik Sanal Joystick) + **VR Gözlük (WebXR & Stereoskopik Split-Eye + Jiroskop)** destekli kurulum paketi.
4. **`server/server.js`** — Ölçeklenebilir HTTP REST API + `node:sqlite` ilişkisel veritabanı (`gekkyblox.db`) + `ws` gerçek zamanlı çok oyunculu sunucu (`http://localhost:4777`).

---

## ✅ Mimari Özellik Özeti

- **Özgün Başlangıç Deneyimleri**: Yalnızca **Klasik Baseplate** ve **Gekky Blox İnteraktif Eğitim Adası** hazır gelir; tüm yeni oyunlar **Gekky Studio** üzerinden geliştirilip yayınlanır.
- **%100 Doğru Çok Dilli Arayüz (`i18n`)**: `Türkçe`, `English`, `Deutsch`, `Français`, `Español`, `Русский`, `Azərbaycanca`, `日本語`, `한국어`, `العربية` dillerinde eksiksiz anlık çeviri + Koyu/Açık tema.
- **Güvenli Hesap, Kurucu Doğrulaması & Yönetici Paneli**: `scrypt` + `SHA-256` şifre saklama, HMAC oturum anahtarları, yalnızca doğrulanmış yönetici hesabına açık **Yönetici & Moderasyon Kontrol Merkezi** (Kullanıcı yasaklama/uyarma, oyun moderasyonu, rapor inceleme, ekonomi denetimi).
- **R6 & R15 Avatar + Gekky Coin Ekonomisi**: 6 parçalı klasik **R6** ve 15 eklemli **R15** karakterler, saç/şapka/ayakkabı/kanat/animasyon paketleri, 8x8 piksel kıyafet atölyesi, işlem geçmişi ve geliştirici gelir payı.
- **VR, Araçlar & Görevler**: Sürülebilir 4 tekerlekli **Gekky Rover (`E`)**, görev takipçisi, seviye/XP ve başarım sistemi, WebXR + Stereoskopik VR modu.
