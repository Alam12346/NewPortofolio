# Architecture & Data Structures — Interactive 3D Room Portfolio

## 1. Pilihan Tech Stack (100% Static / GitHub Pages Ready)
- **Bundler:** Vite (`base: './'` agar semua path relatif aman di GitHub Pages `/portofolio/`)
- **3D Engine:** Three.js (WebGL) — tanpa *physics engine*
- **UI & Modal Layer:** HTML5 + CSS3 + Vanilla JavaScript (terpisah dari render loop 3D)
- **Animasi / Tweening:** GSAP atau utilitas *lerp/easing* ringan kustom (< 2 KB)
- **Optimasi Aset:** Model 3D `.glb` (opsional, kompresi Draco/Meshopt) atau geometri *low-poly* prosedural; tekstur `.webp` maksimal `1024–2048px`.

## 2. Struktur Folder
```text
project-root/
├── docs/
│   ├── room-reference.png
│   ├── prd.md
│   ├── design.md
│   ├── architecture.md
│   ├── rules.md
│   └── task.md
├── public/
│   ├── assets/
│   │   ├── models/          # room.glb (opsional bila pakai Blender)
│   │   ├── textures/        # about-hero.webp, profile-photo.webp, wall-map.webp, baked-light.webp
│   │   ├── audio/           # slot manual untuk audio luffy/tejo/ronaldo & SFX kopi/sapu
│   │   └── cv/              # resume.pdf
│   └── data/
│       ├── about.json
│       ├── projects.json
│       ├── certificates.json
│       ├── characters.json
│       └── location.json
├── src/
│   ├── main.js              # entry point, inisialisasi scene & UI
│   ├── scene/
│   │   ├── createScene.js   # renderer, camera, lighting, resize handler
│   │   ├── buildRoom.js     # rak, meja, monitor, PC, kasur, jendela, lukisan peta
│   │   ├── borderLines.js   # generator border light 50% opacity
│   │   └── hitboxes.js      # BoxGeometry transparan untuk area klik kategori & objek
│   ├── interactions/
│   │   ├── raycaster.js     # deteksi click/tap & membedakan drag vs tap
│   │   ├── cameraRig.js     # transisi kamera OVERVIEW <-> PC_ZOOM
│   │   ├── propsAnim.js     # animasi kopi tumpah, sapu merapikan, wobble karakter
│   │   └── audioManager.js  # manajemen mute default & guard untuk soundUrl === "#"
│   ├── ui/
│   │   ├── modalManager.js  # render HTML modal ABOUT, PROJECTS, SERTIFIKAT, LOKASI
│   │   ├── hud.js           # Mode CV Cepat, tombol Audio, toggle Kualitas Grafis, toast
│   │   └── styles.css       # tema glassmorphism & responsivitas HP
│   └── state/
│       └── appState.js      # state tunggal aplikasi
├── index.html
├── package.json
└── vite.config.js