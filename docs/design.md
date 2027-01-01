# Design Specification — Interactive 3D Room Portfolio

## 1. Referensi Visual & Atmosfer
- **Acuan Utama:** `docs/room-reference.png`
- **Nuansa:** *Cozy Modern Blue Workspace* — dominan biru gelap dengan aksen pencahayaan hangat (*warm cove ceiling LED* + lampu gantung kasur + lampu LED belakang bingkai peta) sehingga area interaktif ber-*border light* tetap terbaca jelas namun tidak menyilaukan.

## 2. Palet Warna
| Elemen | Kode / Warna Acuan | Catatan |
| :--- | :--- | :--- |
| Dinding Kamar | `#103A70` – `#1B4D89` | Biru tua *matte* |
| Cove LED Plafon & Lampu Gantung | `#F6C892` | Hangat lembut |
| Backlight Belakang Meja | `#0FA4F5` | Aksen biru neon halus |
| Border — `PROJECTS` & PC Tower | `#38BDF8` (50% opacity) | Cyan lembut |
| Border — `SERTIFIKAT` | `#C084FC` (50% opacity) | Ungu lembut |
| Border — 3 Karakter (Rak Atas) | `#F59E0B` (50% opacity) | Oranye/Emas lembut |
| Border — Cangkir Kopi | `#FBBF24` (50% opacity) | Amber lembut |
| Border — Sapu | `#4ADE80` (50% opacity) | Hijau lembut |
| Border — Lukisan Peta Kanan | `#FCD34D` (50% opacity) | Emas hangat lembut |
| Panel Modal HTML | `rgba(11, 20, 38, 0.90)` | *Glassmorphism* gelap + `backdrop-filter: blur(12px)` |

## 3. Tata Letak Zona Kamar
1. **Dinding Belakang (Atas → Bawah):**
   - **Rak Atas (Tanpa Label Teks):** Tiga figur pajangan berdiri berurutan dari kiri ke kanan: **Luffy** (*One Piece*), **Tejo** (*Valorant*), **Cristiano Ronaldo** (Portugal), dikelilingi *border light* 50% opacity.
   - **Rak Tengah — Label `PROJECTS`:** Deretan buku dengan teks label `PROJECTS` di sisi kanan, tanpa tulisan `[CLICK]`.
   - **Rak Bawah — Label `SERTIFIKAT`:** Deretan buku/binder dengan teks label `SERTIFIKAT` di sisi kanan, tanpa tulisan `[CLICK]`.
   - **Meja Kerja & 3 Monitor + 1 Monitor Samping:** Monitor tengah menampilkan pratinjau halaman `ABOUT ME`. Monitor kiri & kanan menampilkan *wallpaper* dekoratif.
   - **Cangkir Kopi:** Diletakkan di sisi kanan bawah monitor tengah di atas meja.
   - **PC Tower (RGB halus):** Diletakkan di lantai tepat di bawah monitor tengah (area pemicu *zoom in*).
2. **Sisi Kiri:**
   - Jendela besar dengan tirai biru tua, 2–3 tanaman hias di meja L kiri.
   - **Sapu** bersandar pada sudut depan kiri meja L.
3. **Sisi Kanan:**
   - Tempat tidur dengan seprai biru-abu, lampu gantung bundar di sudut atas kasur, jam/dekorasi dinding kecil di antara rak dan kasur.
   - **Lukisan Besar Dinding Kanan:** Isi lukisan diganti menjadi **gambar peta bergaya minimalis (*stylized random map*)** bernuansa biru-slate gelap & garis jalan halus/emas lembut agar menyatu dengan warna kamar, dilengkapi *pin marker* kecil di tengah dan *border light* 50% opacity.

## 4. Spesifikasi Border Light (50% Opacity)
- **Aturan Visual:** Tidak boleh terlalu mencolok atau *bloom* berlebihan. Gunakan *outline/edge line* atau *glow sprite/shader* tipis dengan **`opacity: 0.5`** saat kondisi idle.
- **Feedback Hover (Desktop) / Tap (Mobile):** Saat kursor diarahkan (desktop) atau objek ditekan (mobile), opacity border dapat naik sementara ke **`0.85`** selama 200ms lalu kembali ke **`0.5`** setelah dilepas/ditutup.
- **Teks Label di 3D:** Hanya menampilkan label bersih **`PROJECTS`**, **`SERTIFIKAT`**, dan teks ringkas **`ABOUT ME`** di monitor tengah. Dilarang menambahkan badge `[CLICK]`, `[COFFEE]`, `[BROOM]`, atau `TOYS / COLLECTION`.

## 5. Spesifikasi Konten Layar Komputer (`ABOUT ME`)
Saat **PC Tower** diklik → kamera *tween* ke monitor tengah → tampilkan antarmuka *overlay* HTML bergaya layar monitor yang responsif (agar teks tajam dan bisa di-*scroll* lancar di HP). Isinya mengikuti portofolio asli dari atas hingga bagian *Education*:

1. **Hero Banner**
   - Latar gelap ilustrasi developer depan laptop dengan aksen nama bahasa pemrograman (JavaScript, PHP, Ruby on Rails, HTML, JAVA) & bentuk geometris.
   - Judul utama: **`Syukur Sidiq Nur Alam`**
   - 3 Ikon Sosial: **LinkedIn**, **GitHub**, **Instagram**.
2. **Section `ABOUT`**
   - Foto formal jas hitam & dasi berlatar biru tua dengan sudut membulat (*rounded rectangle*).
   - Teks perkenalan persis:
     > *"With a passion for technology and a strong educational background, the focus is on contributing skills and knowledge to a dynamic organization. Pursuing an education in Information Technology has resulted in a solid foundation in various IT concepts and technologies. The excitement lies in applying these skills and making a valuable contribution to the success of a team or organization in the IT industry."*
   - Tombol **`Download Resume`** (tautan file CV PDF).
3. **Section `What I Learned`**
   - Grid ikon 2–5 kolom responsif berisi 10 keahlian:
     `HTML`, `CSS`, `JavaScript`, `ReactJS`, `Bootstrap`, `WordPress`, `MySQL`, `Android (Kotlin)`, `Figma`, `Java`.
4. **Section `EDUCATION` (Timeline Vertikal)**
   - **Lithan Education** (`September 2022 - January 2024 (not continued financial problems)`) — *Software Engineering | Singapore*
     Gained hands-on exposure to a broad range of software engineering disciplines, including front-end and back-end development, API integration, UI/UX design, Quality Assurance, and data analytics.
   - **Universitas Teknologi Bandung** (`August 2022 - February 2026`) — *Computer Science | Bandung, Indonesia*
     Advancing my technical expertise and problem-solving skills through a comprehensive Computer Science curriculum, building a strong academic foundation for a career in technology.
   - **Assalaam Bandung High School** (`2019 - 2022`) — *Vocational High School | Bandung, Indonesia*
     Majored in Software Engineering (RPL) to establish a solid technical foundation in programming fundamentals, software development, and basic computer science principles.
5. **Tombol Keluar:** Tombol `Kembali ke Kamar` / `Esc` di pojok kanan atas layar monitor agar kamera mundur mulus ke posisi `OVERVIEW`.

## 6. Desain Modal Interaktif Lainnya
- **Modal `PROJECTS`:** Kartu proyek dengan thumbnail/badge kategori, judul, peran, deskripsi singkat + angka dampak (mis. 130 responden TAM pada Codey), *tech stack tags*, tombol `Live Demo` & `Source Code`.
- **Modal `SERTIFIKAT`:** Daftar/kartu rapi berisi judul sertifikat, penerbit, tahun, kategori, dan tombol `Lihat Kredensial`.
- **Modal `LOKASI / DOMISILI` (dari Lukisan Peta):** Menampilkan pratinjau peta kecil, label domisili (**Margahayu, Kabupaten Bandung, Jawa Barat, Indonesia** — dapat diubah ke tingkat kota saja jika diperlukan untuk privasi), dan tombol **`Buka di Google Maps`** (membuka tab baru bila `googleMapsUrl` bukan `"#"`).

## 7. Responsivitas HP vs Desktop
- **Desktop (`>= 1024px`):** Bidang pandang kamera lebih lebar menampilkan kasur kanan hingga tanaman kiri secara utuh; modal menempati maksimal `720px–900px` di tengah.
- **Mobile Portrait (`< 768px`):** Jarak kamera ditarik sedikit lebih jauh atau `fov` disesuaikan agar rak, meja, PC tower, kopi, sapu, dan lukisan peta tetap mudah dijangkau dengan jempol; modal tampil bergaya *bottom-sheet* atau hampir penuh (`92vw`, max-height `85vh`) agar nyaman di-*scroll*.
- **Tipografi:** Gunakan font sans-serif bersih seperti `Inter` atau `Plus Jakarta Sans` (minimum `14px` untuk isi modal di HP).