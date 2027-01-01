# Implementation Roadmap — Interactive 3D Room Portfolio

## Fase 1: Setup Proyek & Struktur Dasar
- [ ] Inisialisasi proyek Vite + Three.js (dengan konfigurasi `base: './'` untuk GitHub Pages).
- [ ] Buat struktur folder `src/` dan `public/assets/`, `public/data/`, lalu salin `room-reference.png` ke `docs/`.
- [ ] Buat seluruh file JSON (`about.json`, `projects.json`, `certificates.json`, `characters.json`, `location.json`) sesuai `architecture.md`.
- [ ] Siapkan gambar aset sementara/final: `about-hero.webp`, `profile-photo.webp`, `wall-map.webp` (peta acak minimalis nuansa biru gelap).

## Fase 2: Membangun Scene Kamar 3D
- [ ] Buat renderer, kamera perspektif, kontrol geser terbatas (*constrained orbit/pan*), dan *resize handler* (`createScene.js`).
- [ ] Bangun ruangan sesuai `room-reference.png`: dinding biru tua, *cove ceiling LED* hangat, jendela kiri, kasur & lampu gantung kanan, meja L, kursi kerja, 3+1 monitor, PC tower, rak 3 susun (`PROJECTS`, `SERTIFIKAT`, rak atas), kopi, sapu, dan bingkai lukisan peta kanan (`buildRoom.js`).
- [ ] Tempatkan 3 figur di rak atas (**Luffy**, **Tejo**, **Cristiano Ronaldo**) dengan model/placeholder *low-poly* proporsional.
- [ ] Pasang tekstur `about-hero.webp` pada layar monitor tengah dan `wall-map.webp` pada lukisan dinding kanan.
- [ ] Terapkan *border light* 50% opacity pada: PC Tower, Rak `PROJECTS`, Rak `SERTIFIKAT`, 3 Karakter, Kopi, Sapu, dan Lukisan Peta (`borderLines.js`).

## Fase 3: Hitbox, Raycaster & Transisi Kamera
- [ ] Buat *hitbox* `BoxGeometry` transparan untuk setiap target interaktif—pastikan **monitor tengah tidak bisa diklik untuk zoom**, hanya **PC Tower** (`hitboxes.js`).
- [ ] Implementasikan `raycaster.js` menggunakan *pointer events* dengan deteksi *tap vs drag* (`< 8px`) serta efek hover opacity `0.5` → `0.85` di desktop.
- [ ] Bangun `cameraRig.js` untuk transisi halus `OVERVIEW` → `PC_ZOOM` (menghadap monitor tengah) dan tombol kembali ke `OVERVIEW` (`Esc` / tombol UI).

## Fase 4: Animasi Properti & Audio Guard
- [ ] Implementasikan animasi `propsAnim.js`:
  - Kopi terguling/tumpah + perubahan state `clean` → `spilled`.
  - Sapu menyapu & mengembalikan kopi saat `spilled`, atau animasi jatuh ringan saat `clean`.
  - Animasi *wobble/bounce* pada Luffy, Tejo, dan Ronaldo saat diklik.
- [ ] Implementasikan `audioManager.js` dengan default `isMuted = true`, tombol toggle HUD, dan pengecekan aman agar `soundUrl === "#"` tidak menimbulkan error.

## Fase 5: Lapisan UI HTML & Data Dinamis
- [ ] Bangun `modalManager.js` dan `styles.css` bergaya *glassmorphism* responsif (desktop modal & mobile *bottom-sheet*):
  - Overlay **`ABOUT ME`** (Hero, Foto + Bio, Download Resume, What I Learned 10 ikon, Timeline Education 3 entri).
  - Modal **`PROJECTS`** (menarik data dari `projects.json`).
  - Modal **`SERTIFIKAT`** (menarik data dari `certificates.json`).
  - Modal **`DOMISILI / LOKASI`** dari lukisan peta (tampil wilayah + tombol **Buka di Google Maps** dengan guard `"#"`).
- [ ] Bangun `hud.js`: tombol **Mode CV Cepat**, **Audio Mute/Unmute**, **Kualitas Grafis (Tinggi/Hemat)**, *toast* notifikasi singkat, dan petunjuk awal yang memudar otomatis.

## Fase 6: Optimasi Mobile & Testing (QA)
- [ ] Pasang jeda *render loop* otomatis ketika modal HTML terbuka.
- [ ] Tambahkan *fallback* antarmuka CV klasik jika browser tidak mendukung WebGL.
- [ ] Uji performa dan kenyamanan *tap* di desktop serta ponsel layar kecil (resolusi 360px–412px, target mulus di perangkat setara Infinix Hot 10 Play & Redmi Note 14).
- [ ] Verifikasi tidak ada *console error* saat audio, Instagram, Resume PDF, dan Google Maps masih bernilai `"#"`.
- [ ] Verifikasi semua link, ukuran teks, dan tata letak modal di mode portrait dan landscape.

## Fase 7: Build & Deploy ke GitHub Pages
- [ ] Simpan portofolio lama di subfolder/branch `/classic` (opsional) atau jadikan target tautan **Mode CV Cepat**.
- [ ] Jalankan `npm run build`, pastikan semua path di `dist/` bersifat relatif.
- [ ] Deploy ke GitHub Pages, uji langsung URL publik dari HP & desktop.
- [ ] Isi manual file audio 3 karakter (`soundUrl`), link Google Maps (`googleMapsUrl`), Instagram (`instagramUrl`), CV PDF (`resumeUrl`), dan daftar sertifikat lengkap di `public/data/`.