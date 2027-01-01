# PRD — Interactive 3D Room Portfolio (Syukur Sidiq Nur Alam)

## 1. Tujuan Proyek
Mengubah portofolio web statis menjadi pengalaman diorama kamar 3D interaktif satu ruangan yang menghibur, berkarakter, dan langsung membuktikan kemampuan teknis (Front-End, Android/Kotlin, QA/Testing, Data Analytics) tanpa mengorbankan performa di ponsel maupun kecepatan akses informasi bagi rekruter.

## 2. Target Pengguna
- **Rekruter / HR / User Teknis:** Membutuhkan akses cepat ke profil, skill, pendidikan, proyek, sertifikat, dan tautan unduh CV (baik melalui interaksi ruangan maupun tombol **Mode CV Cepat**).
- **Pengunjung Umum / Developer / Rekan:** Menikmati eksplorasi santai, efek interaksi (*easter egg*), dan kejutan kecil di dalam kamar.

## 3. Ruang Lingkup Fitur (In-Scope)

### A. Ruangan Diorama 3D Tunggal (Single-Room)
- Ruangan kamar kerja modern bernuansa biru gelap mengacu pada `docs/room-reference.png` (dinding biru tua, *ceiling cove LED* hangat, jendela kiri, tanaman hias, kursi kerja, meja L, kasur & lampu gantung kanan).
- Kamera dapat digeser terbatas (*constrained orbit/pan*) untuk melihat sekeliling tanpa risiko keluar ruangan atau tersangkut.

### B. Interaksi Utama & Alur Pengguna
| Objek / Zona | Trigger Klik | Aksi / Hasil | Border Light |
| :--- | :--- | :--- | :--- |
| **PC Tower** (bawah meja) | Klik PC Tower *(bukan monitor)* | Kamera *zoom in* otomatis ke monitor tengah, lalu membuka panel **`ABOUT ME`** (Hero, About, Download Resume, What I Learned, Education). | Cyan, 50% opacity |
| **Rak `PROJECTS`** (tengah) | Klik sisi mana pun pada papan rak | Membuka modal HTML daftar proyek (Abyssal Pulse, Codey, dll.) lengkap dengan peran, *tech stack*, dan link demo/repo. | Cyan, 50% opacity |
| **Rak `SERTIFIKAT`** (bawah) | Klik sisi mana pun pada papan rak | Membuka modal HTML daftar sertifikat (kursus, *bootcamp*, kompetensi) dengan opsi lihat/tautan kredensial. | Ungu, 50% opacity |
| **Figur Luffy, Tejo, Cristiano Ronaldo** (rak atas) | Klik masing-masing karakter | Animasi goyang/pantul ringan (*wobble*) + memutar audio manual dari `soundUrl` (default `"#"`). | Oranye/Emas, 50% opacity |
| **Cangkir Kopi** (di meja) | Klik cangkir kopi | Animasi terguling/tumpah ke samping + *toast* singkat (mis. *"Yah, kopinya tumpah… coba klik sapu!"*). Status meja berubah menjadi `dirty`. | Amber, 50% opacity |
| **Sapu** (kiri depan meja) | Klik sapu | Jika kopi sedang tumpah (`dirty`): animasi menyapu dan mengembalikan kopi ke posisi semula (`clean`). Jika meja sudah bersih: animasi jatuh/tersenggol ringan lalu berdiri kembali. | Hijau lembut, 50% opacity |
| **Lukisan Peta** (dinding kanan) | Klik bingkai lukisan | Membuka modal/popover **Lokasi / Domisili** berisi wilayah domisili dan tombol tautan **Buka di Google Maps** (`googleMapsUrl`, default `"#"`). | Emas hangat/Putih lembut, 50% opacity |

### C. Akses Cepat & Utilitas (HUD)
- **Tombol `Mode CV Cepat`:** Membuka tampilan klasik / *quick resume* (atau menautkan ke portofolio lama) langsung di sudut layar tanpa perlu menjelajah 3D.
- **Tombol `Audio Mute / Unmute`:** Default dalam keadaan **Mute**.
- **Tombol `Kualitas Grafis` (Tinggi / Hemat):** Memudahkan pengguna ponsel berspesifikasi rendah agar tetap lancar.
- **Petunjuk Awal Tipis:** Satu baris petunjuk non-intrusif di layar awal (mis. *"Geser layar untuk melihat sekitar • Ketuk benda bercahaya"*), otomatis memudar setelah interaksi pertama.

## 4. Batasan Proyek (Out-of-Scope)
- **Tidak ada** sistem *open-world*, karakter berjalan (`WASD`), atau *virtual joystick*.
- **Tidak ada** *physics engine* berat (Rapier, Cannon.js, Ammo.js).
- **Tidak ada** *backend*, *database*, login, maupun fitur *multiplayer*.
- **Tidak ada** label teks `[CLICK]` atau teks `TOYS / COLLECTION` di dalam ruangan 3D.
- Monitor kiri dan kanan bersifat dekoratif (tidak membuka halaman terpisah).

## 5. Kriteria Keberhasilan
- Waktu muat awal terasa cepat di koneksi mobile dan stabil di ponsel kelas menengah maupun entri (seperti Infinix Hot 10 Play dan Redmi Note 14).
- Pengunjung dapat mengakses seluruh informasi CV, proyek, sertifikat, dan domisili maksimal dalam 1–2 ketukan.
- Tidak ada *console error* walaupun file audio, Instagram, atau link Google Maps masih berisi tanda `"#"`.