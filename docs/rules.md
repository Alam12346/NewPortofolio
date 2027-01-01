---

### 4. `docs/rules.md`

```markdown
# Engineering, Performance & AI Coding Rules

Aturan wajib untuk seluruh pengembangan (mencakup aturan *client-side* dan standar kode AI *assistant*):

## 1. Performa & Anti-Lag (Mobile-First)
1. **Pixel Ratio Cap:** Batasi `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))` pada mode `high` dan `1` pada mode `low`.
2. **No Physics Engine:** Dilarang menginstal atau memakai Rapier, Cannon, Ammo, atau library fisika sejenis. Semua gerakan jatuh/sapu/goyang wajib menggunakan *tweening* atau interpolasi rotasi + posisi ringan.
3. **Render On Demand / Pause on Modal:** Saat `activeModal !== null` menutupi sebagian besar layar, jeda pemanggilan `requestAnimationFrame` agar GPU HP dingin dan hemat baterai. Lanjutkan segera saat modal ditutup.
4. **Shadow & Lighting Hemat:** Hindari banyak *real-time shadow-casting lights*. Gunakan pencahayaan statis ringan atau *baked texture* dari Blender; aktifkan bayangan dinamis maksimal 1 lampu hanya di mode `high`, dan matikan di mode `low`.
5. **Batas Geometri & Tekstur:** Jaga ukuran total aset awal di bawah ~4–5 MB; resolusi tekstur maksimal `1024px` (`2048px` khusus *lightmap* ruangan jika diperlukan) dengan format `.webp`.

## 2. Aturan Interaksi & Visual yang Tidak Boleh Dilanggar
1. **Border Light 50% Opacity:** Seluruh garis/cahaya penanda objek interaktif wajib memiliki opacity dasar **`0.5`**. Dilarang membuat efek neon *full brightness* atau *post-processing bloom* berat yang merusak keterbacaan di HP.
2. **Tanpa Teks Berlebih di Ruang 3D:** Jangan menambahkan teks `[CLICK]`, `[COFFEE]`, `[BROOM]`, atau `TOYS / COLLECTION`.
3. **Trigger `ABOUT ME` Hanya PC Tower:** Hanya klik pada **PC Tower** di bawah meja yang memicu *zoom in* ke monitor tengah. Jangan pasang *click zoom* pada mesh monitor.
4. **Satu Hitbox Besar per Rak:** Kategori `PROJECTS` dan `SERTIFIKAT` wajib masing-masing memiliki 1 *hitbox* `BoxGeometry` transparan yang menutupi seluruh raknya—bukan deteksi klik per buku.
5. **Animasi Relasi Kopi & Sapu:** Kopi yang diklik berubah menjadi `spilled`; sapu yang diklik saat `spilled` mengembalikan status ke `clean` (dengan animasi menyapu).
6. **Lukisan Peta Kanan:** Lukisan di dinding kanan wajib memuat gambar peta acak (`wall-map.webp`) dan membuka modal Domisili + tombol Google Maps saat diklik.

## 3. Aturan Audio & Fallback Aman (`"#"`)
1. **Mute by Default:** Status awal `isMuted = true`. Browser tidak boleh dipaksa memutar audio sebelum interaksi pengguna.
2. **Aman terhadap Nilai `"#"`:**
   - Pada `characters.json`, `soundUrl: "#"` tidak boleh memanggil `new Audio("#")` atau menghasilkan *404 / Uncaught Promise Error* di console. Cukup jalankan animasi goyang karakter + tampilkan *toast* kutipan singkat bila audio belum diisi.
   - Pada `location.json`, `about.json`, dan `projects.json`, jika `googleMapsUrl`, `resumeUrl`, `demoUrl`, atau `instagramUrl` bernilai `"#"`, cegah navigasi halaman melompat ke atas (`e.preventDefault()`) dan tampilkan status belum tersedia / *disabled* yang rapi.

## 4. Kompatibilitas GitHub Pages & Kualitas Kode
1. **Path Relatif Wajib:** Gunakan `./assets/...` dan `./data/...` serta `base: './'` pada Vite. Dilarang memakai path absolut dari root (`/assets/...`).
2. **Pisahkan Data dari Logika 3D:** Dilarang melakukan *hardcode* teks biografi, proyek, sertifikat, atau tautan sosial di dalam file `.js` *scene* Three.js—semuanya wajib dibaca dari `public/data/*.json`.
3. **Mobile First Event Handling:** Gunakan `pointerdown` / `pointerup` dengan batas toleransi *tap vs drag* (`< 8px`) agar pengguna ponsel tidak salah klik saat menggeser kamera.
4. **Aksesibilitas & Fallback Rekruter:** Tombol **Mode CV Cepat** harus selalu terlihat sejak layar pertama bahkan jika WebGL gagal dimuat (*fallback* error WebGL).
5. **Bebas *Hardcode* Alamat Rumah Persis:** Di lingkungan repositori publik, hanya cantumkan tingkat kecamatan/kota pada `location.json` kecuali pemilik repositori secara eksplisit menggantinya.