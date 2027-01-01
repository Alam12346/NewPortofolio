import * as THREE from 'three';
import { attachBorderToObject, createBorderBox } from './borderLines.js';

const ROOM = {
  minX: -3.2,
  maxX: 3.2,
  height: 3.75,
  minZ: -3.0,
  maxZ: 3.2
};

function makeMat(color, roughness = 0.78, metalness = 0.06, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra
  });
}

function addShadowMesh(parent, geometry, material, { cast = false, receive = true } = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

/**
 * Procedural light-oak wood plank texture for the room floor.
 */
function createWoodFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9aa0a8';
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankHeight;
    const toneShift = (row % 3) * 8 - 8;
    ctx.fillStyle = `rgb(${152 + toneShift}, ${156 + toneShift}, ${160 + toneShift})`;
    ctx.fillRect(0, y, 512, plankHeight - 2);

    ctx.strokeStyle = 'rgba(70, 76, 86, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y + plankHeight - 1);
    ctx.lineTo(512, y + plankHeight - 1);
    ctx.stroke();

    const seamX = ((row * 173 + 90) % 440) + 36;
    ctx.beginPath();
    ctx.moveTo(seamX, y);
    ctx.lineTo(seamX, y + plankHeight);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural cool blue mountain/nebula wallpaper for decorative side monitors.
 */
function createMonitorWallpaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 288);
  grad.addColorStop(0, '#0b294d');
  grad.addColorStop(0.5, '#19679c');
  grad.addColorStop(1, '#091a33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 288);

  // Glowing horizon streak
  const glow = ctx.createRadialGradient(256, 150, 12, 256, 150, 210);
  glow.addColorStop(0, 'rgba(125, 226, 255, 0.55)');
  glow.addColorStop(1, 'rgba(15, 164, 245, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 288);

  // Distant mountain silhouette
  ctx.fillStyle = '#0a1f3d';
  ctx.beginPath();
  ctx.moveTo(0, 288);
  ctx.lineTo(0, 200);
  ctx.lineTo(95, 152);
  ctx.lineTo(185, 188);
  ctx.lineTo(275, 136);
  ctx.lineTo(370, 182);
  ctx.lineTo(455, 148);
  ctx.lineTo(512, 178);
  ctx.lineTo(512, 288);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates crisp center monitor preview texture featuring about-hero.webp,
 * profile-photo.webp, and the clean "ABOUT ME" heading.
 */
function createCenterMonitorTexture(aboutData) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 432;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  let heroImg = null;
  let profileImg = null;

  const draw = () => {
    // Deep browser window background
    ctx.fillStyle = '#081426';
    ctx.fillRect(0, 0, 768, 432);

    // Top mini window bar
    ctx.fillStyle = '#0f2340';
    ctx.fillRect(0, 0, 768, 28);
    ['#ef4444', '#f59e0b', '#22c55e'].forEach((dot, idx) => {
      ctx.fillStyle = dot;
      ctx.beginPath();
      ctx.arc(18 + idx * 16, 14, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hero banner top strip
    if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(heroImg, 0, 28, 768, 185);
      ctx.restore();
    } else {
      const heroGrad = ctx.createLinearGradient(0, 28, 768, 213);
      heroGrad.addColorStop(0, '#0f172a');
      heroGrad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = heroGrad;
      ctx.fillRect(0, 28, 768, 185);
    }

    // Subtle dark vignette over hero
    const overlayGrad = ctx.createLinearGradient(0, 28, 0, 225);
    overlayGrad.addColorStop(0, 'rgba(8, 20, 38, 0.28)');
    overlayGrad.addColorStop(1, 'rgba(8, 20, 38, 0.96)');
    ctx.fillStyle = overlayGrad;
    ctx.fillRect(0, 28, 768, 198);

    // Concise "ABOUT ME" label (Rule 2.2)
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 44px Inter, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ABOUT ME', 384, 138);

    // Lower content card
    ctx.fillStyle = 'rgba(15, 31, 58, 0.92)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(72, 224, 624, 174, 14);
    ctx.fill();
    ctx.stroke();

    // Profile photo thumbnail
    ctx.save();
    ctx.beginPath();
    ctx.arc(146, 311, 46, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (profileImg && profileImg.complete && profileImg.naturalWidth > 0) {
      ctx.drawImage(profileImg, 100, 255, 92, 115);
    } else {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(100, 265, 92, 92);
    }
    ctx.restore();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(146, 311, 46, 0, Math.PI * 2);
    ctx.stroke();

    // Name & simulated bio preview lines
    ctx.textAlign = 'left';
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 20px Inter, Segoe UI, sans-serif';
    ctx.fillText(aboutData?.name || 'Syukur Sidiq Nur Alam', 216, 268);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 14px Inter, Segoe UI, sans-serif';
    ctx.fillText('Software Engineering & Computer Science', 216, 294);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
    [318, 336, 354].forEach((lineY, i) => {
      ctx.fillRect(216, lineY, 440 - i * 55, 8);
    });

    tex.needsUpdate = true;
  };

  draw();

  heroImg = new Image();
  heroImg.onload = draw;
  heroImg.src = aboutData?.heroImage || './assets/textures/about-hero.webp';

  profileImg = new Image();
  profileImg.onload = draw;
  profileImg.src = aboutData?.profilePhoto || './assets/textures/profile-photo.webp';

  return tex;
}

/**
 * Generates clean 3D shelf label textures (only "PROJECTS" and "SERTIFIKAT").
 */
function createLabelTexture(text, textColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 128);
  ctx.font = '700 62px Inter, Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = textColor;
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#e2f1ff';
  ctx.fillText(text, 16, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the architectural shell: walls, wood floor, rug, tray ceiling with warm cove LED,
 * and left window with navy curtain.
 */
function buildShell(root) {
  const wallMat = makeMat('#15417a', 0.88, 0.04);
  const trimMat = makeMat('#0f2d56', 0.75, 0.08);
  const ceilingMat = makeMat('#184885', 0.85, 0.04);
  const coveLedMat = new THREE.MeshBasicMaterial({ color: '#f6c892' });

  // Floor
  const floorTex = createWoodFloorTexture();
  floorTex.repeat.set(4, 6);
  const floorMat = makeMat('#cfd6df', 0.65, 0.05, { map: floorTex });
  const floor = addShadowMesh(
    root,
    new THREE.PlaneGeometry(6.4, 10.2),
    floorMat,
    { receive: true }
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 2.1);

  // Dark blue textured rug under bed & right side
  const rug = addShadowMesh(
    root,
    new THREE.BoxGeometry(3.15, 0.02, 5.2),
    makeMat('#0f2b57', 0.96, 0.0),
    { receive: true }
  );
  rug.position.set(1.25, 0.01, 0.65);

  // Back wall
  const backWall = addShadowMesh(
    root,
    new THREE.PlaneGeometry(6.4, ROOM.height),
    wallMat
  );
  backWall.position.set(0, ROOM.height / 2, ROOM.minZ);

  // Right wall
  const rightWall = addShadowMesh(
    root,
    new THREE.PlaneGeometry(10.2, ROOM.height),
    wallMat
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(ROOM.maxX, ROOM.height / 2, 2.1);

  // Left wall constructed around window opening (z: -1.15..+1.35, y: 1.05..3.15)
  const leftSegments = [
    // Bottom below window
    { w: 10.2, h: 1.05, z: 2.1, y: 0.525 },
    // Top above window
    { w: 10.2, h: 0.6, z: 2.1, y: 3.45 },
    // Back left pillar
    { w: 1.85, h: 2.1, z: -2.075, y: 2.1 },
    // Front left pillar
    { w: 5.85, h: 2.1, z: 4.275, y: 2.1 }
  ];
  for (const seg of leftSegments) {
    const m = addShadowMesh(root, new THREE.PlaneGeometry(seg.w, seg.h), wallMat);
    m.rotation.y = Math.PI / 2;
    m.position.set(ROOM.minX, seg.y, seg.z);
  }

  // Window sky backdrop + frame + mullions
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.2),
    new THREE.MeshBasicMaterial({ color: '#cbe7ff' })
  );
  skyPlane.rotation.y = Math.PI / 2;
  skyPlane.position.set(ROOM.minX - 0.14, 2.1, 0.1);
  root.add(skyPlane);

  const frameMat = makeMat('#dce5f0', 0.45, 0.15);
  const windowBars = [
    { size: [0.16, 0.08, 2.58], pos: [ROOM.minX - 0.05, 1.05, 0.1] },
    { size: [0.16, 0.08, 2.58], pos: [ROOM.minX - 0.05, 3.15, 0.1] },
    { size: [0.16, 2.1, 0.08], pos: [ROOM.minX - 0.05, 2.1, -1.15] },
    { size: [0.16, 2.1, 0.08], pos: [ROOM.minX - 0.05, 2.1, 1.35] },
    { size: [0.06, 2.04, 0.05], pos: [ROOM.minX - 0.08, 2.1, 0.1] },
    { size: [0.06, 0.05, 2.46], pos: [ROOM.minX - 0.08, 2.15, 0.1] }
  ];
  for (const bar of windowBars) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...bar.size), frameMat);
    m.position.set(...bar.pos);
    root.add(m);
  }

  // Navy curtains on back-left corner
  const curtainGroup = new THREE.Group();
  const curtainMat = makeMat('#0a2042', 0.92, 0.02);
  for (let i = 0; i < 6; i++) {
    const fold = addShadowMesh(
      curtainGroup,
      new THREE.CylinderGeometry(0.11, 0.12, 3.35, 10),
      curtainMat,
      { cast: true }
    );
    fold.position.set(-3.04, 1.72, -2.72 + i * 0.27);
  }
  root.add(curtainGroup);

  // Tray ceiling + warm cove LED
  const outerCeiling = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 10.2), ceilingMat);
  outerCeiling.rotation.x = Math.PI / 2;
  outerCeiling.position.set(0, ROOM.height, 2.1);
  root.add(outerCeiling);

  const coveFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 3.6), trimMat);
  coveFrame.position.set(0, ROOM.height - 0.06, -0.35);
  root.add(coveFrame);

  const innerCeiling = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 3.3),
    makeMat('#1d5296', 0.85, 0.04)
  );
  innerCeiling.rotation.x = Math.PI / 2;
  innerCeiling.position.set(0, ROOM.height - 0.125, -0.35);
  root.add(innerCeiling);

  // Warm cove LED strips along inner tray perimeter
  const coveStrips = [
    { size: [3.55, 0.035, 0.04], pos: [0, ROOM.height - 0.11, -2.0] },
    { size: [3.55, 0.035, 0.04], pos: [0, ROOM.height - 0.11, 1.3] },
    { size: [0.04, 0.035, 3.34], pos: [-1.75, ROOM.height - 0.11, -0.35] },
    { size: [0.04, 0.035, 3.34], pos: [1.75, ROOM.height - 0.11, -0.35] }
  ];
  for (const strip of coveStrips) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(...strip.size), coveLedMat);
    led.position.set(...strip.pos);
    root.add(led);
  }

  // Center recessed downlight
  const downlight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16),
    coveLedMat
  );
  downlight.position.set(0, ROOM.height - 0.13, -0.35);
  root.add(downlight);
}

/**
 * Builds a single monitor mesh with stand and screen texture.
 */
function createMonitor(width, height, screenTexture, bevelColor = '#111827') {
  const group = new THREE.Group();
  const bodyMat = makeMat(bevelColor, 0.45, 0.35);

  // Screen housing
  addShadowMesh(group, new THREE.BoxGeometry(width, height, 0.035), bodyMat, { cast: true });

  // Screen plane
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.035, height - 0.035),
    new THREE.MeshBasicMaterial({ map: screenTexture })
  );
  screen.position.z = 0.019;
  group.add(screen);

  // Stand neck & foot
  const neck = addShadowMesh(group, new THREE.BoxGeometry(0.05, 0.16, 0.04), bodyMat);
  neck.position.set(0, -height / 2 - 0.07, -0.02);

  const foot = addShadowMesh(group, new THREE.BoxGeometry(0.24, 0.018, 0.16), bodyMat);
  foot.position.set(0, -height / 2 - 0.145, 0.01);

  return group;
}

/**
 * Builds a potted leafy plant on the left desk wing.
 */
function createPlant(scale = 1) {
  const group = new THREE.Group();
  const potMat = makeMat('#1f2937', 0.75, 0.05);
  const leafMat = makeMat('#2f7d46', 0.65, 0.02);

  const pot = addShadowMesh(
    group,
    new THREE.CylinderGeometry(0.11 * scale, 0.08 * scale, 0.16 * scale, 12),
    potMat,
    { cast: true }
  );
  pot.position.y = 0.08 * scale;

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1 * scale, 0.1 * scale, 0.02 * scale, 10),
    makeMat('#2b211a', 0.95, 0)
  );
  soil.position.y = 0.155 * scale;
  group.add(soil);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const leaf = addShadowMesh(
      group,
      new THREE.ConeGeometry(0.055 * scale, 0.24 * scale, 5),
      leafMat,
      { cast: true }
    );
    leaf.position.set(
      Math.cos(angle) * 0.07 * scale,
      0.24 * scale + (i % 2) * 0.04 * scale,
      Math.sin(angle) * 0.07 * scale
    );
    leaf.rotation.z = -Math.cos(angle) * 0.55;
    leaf.rotation.x = Math.sin(angle) * 0.55;
  }

  return group;
}

/**
 * Builds the ergonomic swivel office chair.
 */
function createOfficeChair() {
  const chair = new THREE.Group();
  const blackMat = makeMat('#151922', 0.6, 0.18);
  const meshMat = makeMat('#1f2633', 0.85, 0.05);

  // 5-star base
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = addShadowMesh(chair, new THREE.BoxGeometry(0.32, 0.035, 0.04), blackMat, {
      cast: true
    });
    leg.position.set(Math.cos(angle) * 0.16, 0.05, Math.sin(angle) * 0.16);
    leg.rotation.y = -angle;

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 8), blackMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.cos(angle) * 0.29, 0.025, Math.sin(angle) * 0.29);
    chair.add(wheel);
  }

  const stem = addShadowMesh(chair, new THREE.CylinderGeometry(0.03, 0.035, 0.38, 10), blackMat);
  stem.position.y = 0.24;

  const seat = addShadowMesh(chair, new THREE.BoxGeometry(0.52, 0.08, 0.5), meshMat, {
    cast: true
  });
  seat.position.y = 0.46;

  const backrest = addShadowMesh(chair, new THREE.BoxGeometry(0.46, 0.62, 0.07), meshMat, {
    cast: true
  });
  backrest.position.set(0, 0.82, 0.23);
  backrest.rotation.x = 0.12;

  const headrest = addShadowMesh(chair, new THREE.BoxGeometry(0.28, 0.14, 0.06), blackMat, {
    cast: true
  });
  headrest.position.set(0, 1.2, 0.25);

  for (const side of [-1, 1]) {
    const armSupport = addShadowMesh(chair, new THREE.BoxGeometry(0.04, 0.2, 0.04), blackMat);
    armSupport.position.set(side * 0.27, 0.56, 0.04);
    const armPad = addShadowMesh(chair, new THREE.BoxGeometry(0.06, 0.03, 0.28), blackMat);
    armPad.position.set(side * 0.27, 0.66, 0.01);
  }

  return chair;
}

/**
 * Builds the 3 collectible figures on the top shelf: Luffy, Tejo, Cristiano Ronaldo.
 */
function createFigures() {
  const createLuffy = () => {
    const fig = new THREE.Group();
    fig.name = 'char_luffy';

    const skin = makeMat('#f3c19d', 0.7, 0);
    const vestRed = makeMat('#d92b2b', 0.65, 0.05);
    const shortsBlue = makeMat('#2563eb', 0.75, 0.02);
    const straw = makeMat('#f4c44e', 0.8, 0);

    // Legs & shorts
    for (const sx of [-0.032, 0.032]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.13, 8), skin);
      leg.position.set(sx, 0.075, 0);
      fig.add(leg);
      const sandal = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.016, 0.055), makeMat('#78350f'));
      sandal.position.set(sx, 0.008, 0.01);
      fig.add(sandal);
    }
    const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.07), shortsBlue);
    shorts.position.y = 0.15;
    fig.add(shorts);

    // Torso & vest
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.13, 0.062), skin);
    torso.position.y = 0.25;
    fig.add(torso);
    for (const sx of [-0.034, 0.034]) {
      const vestSide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.132, 0.068), vestRed);
      vestSide.position.set(sx, 0.25, 0);
      fig.add(vestSide);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.11, 8), skin);
      arm.position.set(sx * 2.1, 0.24, 0);
      arm.rotation.z = sx > 0 ? -0.22 : 0.22;
      fig.add(arm);
    }

    // Head + Straw Hat
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), skin);
    head.position.y = 0.36;
    fig.add(head);

    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 14), straw);
    hatBrim.position.y = 0.39;
    fig.add(hatBrim);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.038, 14), straw);
    hatCrown.position.y = 0.41;
    fig.add(hatCrown);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.057, 0.012, 14), vestRed);
    hatBand.position.y = 0.398;
    fig.add(hatBand);

    return fig;
  };

  const createTejo = () => {
    const fig = new THREE.Group();
    fig.name = 'char_tejo';

    const skin = makeMat('#dba882', 0.7, 0);
    const tacticalOlive = makeMat('#4b5d3f', 0.75, 0.08);
    const darkGear = makeMat('#1f2937', 0.6, 0.2);
    const goldTrim = makeMat('#eab308', 0.4, 0.5);

    for (const sx of [-0.035, 0.035]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.17, 8), tacticalOlive);
      leg.position.set(sx, 0.095, 0);
      fig.add(leg);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.07), darkGear);
      boot.position.set(sx, 0.02, 0.01);
      fig.add(boot);
    }

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.15, 0.075), darkGear);
    torso.position.y = 0.25;
    fig.add(torso);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.11, 0.082), tacticalOlive);
    vest.position.y = 0.255;
    fig.add(vest);

    for (const sx of [-0.085, 0.085]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.13, 8), darkGear);
      arm.position.set(sx, 0.245, 0);
      arm.rotation.z = sx > 0 ? -0.15 : 0.15;
      fig.add(arm);
    }

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), skin);
    head.position.y = 0.375;
    fig.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.038, 0.09), makeMat('#292524'));
    hair.position.set(0, 0.405, -0.004);
    fig.add(hair);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.018, 0.02), goldTrim);
    visor.position.set(0, 0.378, 0.042);
    fig.add(visor);

    return fig;
  };

  const createRonaldo = () => {
    const fig = new THREE.Group();
    fig.name = 'char_ronaldo';

    const skin = makeMat('#e5b08a', 0.68, 0);
    const portugalRed = makeMat('#c81e1e', 0.6, 0.05);
    const portugalGreen = makeMat('#15803d', 0.65, 0.05);
    const hairDark = makeMat('#1c1917', 0.7, 0.05);

    for (const sx of [-0.034, 0.034]) {
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.11, 8), portugalRed);
      sock.position.set(sx, 0.065, 0);
      fig.add(sock);
      const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.019, 0.05, 8), skin);
      knee.position.set(sx, 0.135, 0);
      fig.add(knee);
      const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.022, 0.062), makeMat('#f8fafc'));
      cleat.position.set(sx, 0.011, 0.01);
      fig.add(cleat);
    }

    const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.07), portugalGreen);
    shorts.position.y = 0.18;
    fig.add(shorts);

    const jersey = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.068), portugalRed);
    jersey.position.y = 0.28;
    fig.add(jersey);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.072), portugalGreen);
    collar.position.y = 0.345;
    fig.add(collar);

    for (const sx of [-0.078, 0.078]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.12, 8), skin);
      sleeve.position.set(sx, 0.27, 0);
      sleeve.rotation.z = sx > 0 ? -0.25 : 0.25;
      fig.add(sleeve);
    }

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), skin);
    head.position.y = 0.395;
    fig.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.036, 0.082), hairDark);
    hair.position.set(0, 0.428, -0.004);
    fig.add(hair);

    // Football next to foot
    const ball = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.038, 1),
      makeMat('#f1f5f9', 0.45, 0.1)
    );
    ball.position.set(0.085, 0.038, 0.04);
    fig.add(ball);

    return fig;
  };

  return {
    luffy: createLuffy(),
    tejo: createTejo(),
    ronaldo: createRonaldo()
  };
}

/**
 * Builds the 3-tier shelves on the back wall with clean labels and 50% opacity border lights.
 */
function buildShelvesAndFigures(root, interactiveTargets, borderHandles) {
  const shelfMat = makeMat('#3b3330', 0.65, 0.08);
  const shelfWidth = 1.62;
  const shelfDepth = 0.28;
  const shelfX = -1.35;
  const shelfZ = -2.85;

  const bookColors = ['#3b82f6', '#ef4444', '#eab308', '#10b981', '#cbd5e1', '#6366f1', '#f97316'];

  // 1. Top Shelf (No text label per Rule 2.2) — 3 Figures
  const topBoard = addShadowMesh(
    root,
    new THREE.BoxGeometry(shelfWidth, 0.045, shelfDepth),
    shelfMat,
    { cast: true }
  );
  topBoard.position.set(shelfX, 2.66, shelfZ);

  const figures = createFigures();
  const figureConfigs = [
    { mesh: figures.luffy, x: shelfX - 0.50 },
    { mesh: figures.tejo, x: shelfX },
    { mesh: figures.ronaldo, x: shelfX + 0.50 }
  ];

  for (const cfg of figureConfigs) {
    cfg.mesh.position.set(cfg.x, 2.685, shelfZ + 0.02);
    root.add(cfg.mesh);
    const border = attachBorderToObject(cfg.mesh, {
      color: '#F59E0B',
      opacity: 0.5,
      padding: 0.045
    });
    interactiveTargets[cfg.mesh.name] = cfg.mesh;
    borderHandles[cfg.mesh.name] = border;
  }

  // 2. Middle Shelf — PROJECTS
  const projectsGroup = new THREE.Group();
  projectsGroup.name = 'shelf_projects';
  const midBoard = addShadowMesh(
    projectsGroup,
    new THREE.BoxGeometry(shelfWidth, 0.045, shelfDepth),
    shelfMat,
    { cast: true }
  );
  midBoard.position.set(shelfX, 2.15, shelfZ);

  for (let i = 0; i < 14; i++) {
    if (i === 5 || i === 6) continue; // Small gap for horizontal book stack like reference
    const h = 0.20 + (i % 4) * 0.022;
    const w = 0.048 + (i % 2) * 0.014;
    const book = addShadowMesh(
      projectsGroup,
      new THREE.BoxGeometry(w, h, 0.19),
      makeMat(bookColors[i % bookColors.length], 0.72, 0.05),
      { cast: true }
    );
    book.position.set(shelfX - 0.68 + i * 0.102, 2.175 + h / 2, shelfZ + 0.01);
  }
  root.add(projectsGroup);

  const projectsBorder = createBorderBox({
    width: shelfWidth,
    height: 0.34,
    depth: shelfDepth + 0.04,
    color: '#38BDF8',
    opacity: 0.5,
    padding: 0.03
  });
  projectsBorder.position.set(shelfX, 2.29, shelfZ);
  root.add(projectsBorder);
  interactiveTargets.shelf_projects = projectsGroup;
  borderHandles.shelf_projects = projectsBorder;

  const projectsLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.165),
    new THREE.MeshBasicMaterial({
      map: createLabelTexture('PROJECTS', '#38BDF8'),
      transparent: true,
      depthWrite: false
    })
  );
  projectsLabel.position.set(shelfX + shelfWidth / 2 + 0.38, 2.28, -2.97);
  root.add(projectsLabel);

  // 3. Bottom Shelf — SERTIFIKAT
  const certsGroup = new THREE.Group();
  certsGroup.name = 'shelf_certificates';
  const botBoard = addShadowMesh(
    certsGroup,
    new THREE.BoxGeometry(shelfWidth, 0.045, shelfDepth),
    shelfMat,
    { cast: true }
  );
  botBoard.position.set(shelfX, 1.64, shelfZ);

  // Binders on left
  const binderMat = makeMat('#1e293b', 0.6, 0.15);
  const ringMat = makeMat('#cbd5e1', 0.3, 0.6);
  for (let i = 0; i < 5; i++) {
    const bx = shelfX - 0.68 + i * 0.088;
    const binder = addShadowMesh(
      certsGroup,
      new THREE.BoxGeometry(0.068, 0.27, 0.21),
      binderMat,
      { cast: true }
    );
    binder.position.set(bx, 1.80, shelfZ + 0.01);

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 10), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(bx, 1.75, shelfZ + 0.118);
    certsGroup.add(ring);
  }

  // Books on right
  for (let i = 0; i < 7; i++) {
    const h = 0.21 + (i % 3) * 0.025;
    const book = addShadowMesh(
      certsGroup,
      new THREE.BoxGeometry(0.052, h, 0.19),
      makeMat(bookColors[(i + 2) % bookColors.length], 0.72, 0.05),
      { cast: true }
    );
    book.position.set(shelfX + 0.06 + i * 0.105, 1.665 + h / 2, shelfZ + 0.01);
  }
  root.add(certsGroup);

  const certsBorder = createBorderBox({
    width: shelfWidth,
    height: 0.34,
    depth: shelfDepth + 0.04,
    color: '#C084FC',
    opacity: 0.5,
    padding: 0.03
  });
  certsBorder.position.set(shelfX, 1.78, shelfZ);
  root.add(certsBorder);
  interactiveTargets.shelf_certificates = certsGroup;
  borderHandles.shelf_certificates = certsBorder;

  const certsLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.18),
    new THREE.MeshBasicMaterial({
      map: createLabelTexture('SERTIFIKAT', '#C084FC'),
      transparent: true,
      depthWrite: false
    })
  );
  certsLabel.position.set(shelfX + shelfWidth / 2 + 0.41, 1.77, -2.97);
  root.add(certsLabel);
}

/**
 * Builds the L-desk, 3+1 monitors, PC Tower, coffee mug, broom, chair, and plants.
 */
function buildDeskZone(root, data, interactiveTargets, borderHandles) {
  const deskMat = makeMat('#9da3ab', 0.72, 0.08);
  const cabinetMat = makeMat('#737a84', 0.75, 0.08);
  const darkMetal = makeMat('#181f2a', 0.45, 0.45);

  // Back desk top
  const backDesk = addShadowMesh(
    root,
    new THREE.BoxGeometry(3.57, 0.05, 0.90),
    deskMat,
    { cast: true, receive: true }
  );
  backDesk.position.set(-1.335, 0.78, -2.50);

  // Left wing desk top
  const leftDesk = addShadowMesh(
    root,
    new THREE.BoxGeometry(1.00, 0.05, 2.60),
    deskMat,
    { cast: true, receive: true }
  );
  leftDesk.position.set(-2.62, 0.78, -0.75);

  // Drawer pedestals (right of back desk + front of left wing)
  const rightPedestal = addShadowMesh(
    root,
    new THREE.BoxGeometry(0.42, 0.755, 0.80),
    cabinetMat,
    { cast: true, receive: true }
  );
  rightPedestal.position.set(0.22, 0.3775, -2.48);

  const leftPedestal = addShadowMesh(
    root,
    new THREE.BoxGeometry(0.92, 0.755, 0.82),
    cabinetMat,
    { cast: true, receive: true }
  );
  leftPedestal.position.set(-2.64, 0.3775, 0.08);

  // Subtle drawer gap lines
  for (let d = 0; d < 3; d++) {
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.012, 0.02),
      makeMat('#3b424d', 0.8, 0.1)
    );
    seam.position.set(0.22, 0.22 + d * 0.21, -2.075);
    root.add(seam);
  }

  // Cyan backlight strip along back edge of desk
  const deskLed = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.03, 0.02),
    new THREE.MeshBasicMaterial({ color: '#0FA4F5' })
  );
  deskLed.position.set(-1.18, 0.84, -2.97);
  root.add(deskLed);

  // 3 Back Monitors + 1 Side Monitor
  const wallpaperTex = createMonitorWallpaperTexture();
  const centerTex = createCenterMonitorTexture(data?.about);

  const centerMonitor = createMonitor(0.92, 0.50, centerTex);
  centerMonitor.position.set(-1.18, 1.21, -2.66);
  root.add(centerMonitor);

  const leftBackMonitor = createMonitor(0.76, 0.45, wallpaperTex);
  leftBackMonitor.position.set(-2.06, 1.20, -2.54);
  leftBackMonitor.rotation.y = 0.26;
  root.add(leftBackMonitor);

  const rightBackMonitor = createMonitor(0.76, 0.45, wallpaperTex);
  rightBackMonitor.position.set(-0.30, 1.20, -2.54);
  rightBackMonitor.rotation.y = -0.26;
  root.add(rightBackMonitor);

  const sideMonitor = createMonitor(0.76, 0.45, wallpaperTex);
  sideMonitor.position.set(-2.82, 1.20, -0.82);
  sideMonitor.rotation.y = Math.PI / 2 - 0.14;
  root.add(sideMonitor);

  // Keyboards & Mice
  const kbBack = addShadowMesh(root, new THREE.BoxGeometry(0.42, 0.018, 0.14), darkMetal);
  kbBack.position.set(-1.18, 0.815, -2.26);
  const mouseBack = addShadowMesh(root, new THREE.BoxGeometry(0.06, 0.022, 0.10), darkMetal);
  mouseBack.position.set(-0.84, 0.816, -2.26);

  const kbSide = addShadowMesh(root, new THREE.BoxGeometry(0.14, 0.018, 0.40), darkMetal);
  kbSide.position.set(-2.46, 0.815, -0.82);

  // --- Interactive: PC Tower (under center monitor) ---
  const pcTower = new THREE.Group();
  pcTower.name = 'pc_tower';
  const pcCase = addShadowMesh(
    pcTower,
    new THREE.BoxGeometry(0.26, 0.50, 0.48),
    makeMat('#141c2b', 0.42, 0.45),
    { cast: true }
  );
  pcCase.position.y = 0.25;

  const frontPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.46),
    makeMat('#0b1220', 0.2, 0.6)
  );
  frontPanel.position.set(0, 0.25, 0.242);
  pcTower.add(frontPanel);

  // 3 RGB ring fans on front
  const fanColors = ['#38bdf8', '#a855f7', '#06b6d4'];
  for (let f = 0; f < 3; f++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.048, 0.008, 10, 24),
      new THREE.MeshBasicMaterial({ color: fanColors[f] })
    );
    ring.position.set(0.02, 0.12 + f * 0.125, 0.244);
    pcTower.add(ring);
  }

  // Side RGB fan glow visible from overview angle
  const sideFan = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.008, 10, 24),
    new THREE.MeshBasicMaterial({ color: '#38bdf8' })
  );
  sideFan.rotation.y = Math.PI / 2;
  sideFan.position.set(-0.132, 0.34, 0.06);
  pcTower.add(sideFan);

  pcTower.position.set(-0.82, 0, -2.42);
  root.add(pcTower);

  const pcBorder = attachBorderToObject(pcTower, {
    color: '#38BDF8',
    opacity: 0.5,
    padding: 0.03
  });
  interactiveTargets.pc_tower = pcTower;
  borderHandles.pc_tower = pcBorder;

  // --- Interactive: Coffee Mug (on desk, lower-right of center monitor) ---
  const coffee = new THREE.Group();
  coffee.name = 'coffee';
  const mugMat = makeMat('#e9d2b0', 0.38, 0.05);
  const mugBody = addShadowMesh(
    coffee,
    new THREE.CylinderGeometry(0.055, 0.048, 0.115, 18),
    mugMat,
    { cast: true }
  );
  mugBody.position.y = 0.0575;

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.046, 0.01, 16),
    makeMat('#2c1810', 0.2, 0.1)
  );
  liquid.position.y = 0.106;
  coffee.add(liquid);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.008, 8, 16, Math.PI),
    mugMat
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.052, 0.06, 0);
  coffee.add(handle);

  coffee.position.set(-0.56, 0.805, -2.26);
  root.add(coffee);

  // Hidden spilled coffee puddle on desk surface (revealed during spill animation)
  const puddleGroup = new THREE.Group();
  puddleGroup.position.set(-0.68, 0.807, -2.25);
  puddleGroup.scale.set(0.01, 1, 0.01);
  puddleGroup.visible = false;

  const puddleMat = makeMat('#2b150c', 0.16, 0.12);
  const puddleMain = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), puddleMat);
  puddleMain.rotation.x = -Math.PI / 2;
  puddleGroup.add(puddleMain);

  const puddleLobe = new THREE.Mesh(new THREE.CircleGeometry(0.065, 16), puddleMat);
  puddleLobe.rotation.x = -Math.PI / 2;
  puddleLobe.position.set(-0.075, 0.0005, 0.045);
  puddleGroup.add(puddleLobe);

  root.add(puddleGroup);
  coffee.userData.puddle = puddleGroup;

  const coffeeBorder = attachBorderToObject(coffee, {
    color: '#FBBF24',
    opacity: 0.5,
    padding: 0.025
  });
  interactiveTargets.coffee = coffee;
  borderHandles.coffee = coffeeBorder;

  // --- Interactive: Broom (leaning against front-left desk corner) ---
  const broom = new THREE.Group();
  broom.name = 'broom';
  const handleStick = addShadowMesh(
    broom,
    new THREE.CylinderGeometry(0.018, 0.018, 1.32, 10),
    makeMat('#c8b27c', 0.72, 0.02),
    { cast: true }
  );
  handleStick.position.y = 0.88;

  const bristles = addShadowMesh(
    broom,
    new THREE.ConeGeometry(0.145, 0.36, 14),
    makeMat('#b5904b', 0.92, 0),
    { cast: true }
  );
  bristles.position.y = 0.18;

  const tieBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.068, 0.04, 12),
    makeMat('#854d0e', 0.8, 0)
  );
  tieBand.position.y = 0.32;
  broom.add(tieBand);

  broom.position.set(-2.12, 0, 0.58);
  broom.rotation.set(-0.08, 0, -0.17);
  root.add(broom);

  const broomBorder = attachBorderToObject(broom, {
    color: '#4ADE80',
    opacity: 0.5,
    padding: 0.035
  });
  interactiveTargets.broom = broom;
  borderHandles.broom = broomBorder;

  // Ergonomic Chair
  const chair = createOfficeChair();
  chair.position.set(-1.62, 0, -1.42);
  chair.rotation.y = 0.36;
  root.add(chair);

  // 3 Potted Plants near left window
  const plantLocations = [
    { pos: [-2.88, 0.805, -1.58], scale: 1.05 },
    { pos: [-2.90, 0.805, -0.05], scale: 0.95 },
    { pos: [-2.54, 0.805, 0.32], scale: 0.85 }
  ];
  for (const p of plantLocations) {
    const plant = createPlant(p.scale);
    plant.position.set(...p.pos);
    root.add(plant);
  }
}

/**
 * Builds the right side: bed, pendant lamp, minimalist wall art, and framed Bandung map.
 */
function buildRightSide(root, data, interactiveTargets, borderHandles) {
  // Bed
  const bedGroup = new THREE.Group();
  const headboardMat = makeMat('#2f3542', 0.85, 0.05);
  const sheetMat = makeMat('#8aa4c4', 0.88, 0.02);
  const duvetMat = makeMat('#274c7d', 0.88, 0.02);
  const pillowMat = makeMat('#b8cbe0', 0.9, 0.0);

  const headboard = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(2.15, 1.05, 0.14),
    headboardMat,
    { cast: true, receive: true }
  );
  headboard.position.set(1.88, 0.56, -2.91);

  const bedBase = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(2.10, 0.38, 3.65),
    makeMat('#182438', 0.85, 0.05),
    { cast: true, receive: true }
  );
  bedBase.position.set(1.88, 0.19, -1.04);

  const mattress = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(2.04, 0.24, 3.55),
    sheetMat,
    { cast: true, receive: true }
  );
  mattress.position.set(1.88, 0.48, -1.04);

  const duvet = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(2.12, 0.22, 2.55),
    duvetMat,
    { cast: true, receive: true }
  );
  duvet.position.set(1.88, 0.52, -0.48);

  // Pillows
  const pillowLeft = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(0.76, 0.14, 0.46),
    pillowMat,
    { cast: true }
  );
  pillowLeft.position.set(1.38, 0.66, -2.52);
  pillowLeft.rotation.x = 0.18;

  const pillowRight = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(0.76, 0.14, 0.46),
    makeMat('#354b6e', 0.9, 0),
    { cast: true }
  );
  pillowRight.position.set(2.26, 0.66, -2.52);
  pillowRight.rotation.x = 0.18;

  const accentPillow = addShadowMesh(
    bedGroup,
    new THREE.BoxGeometry(0.38, 0.22, 0.16),
    makeMat('#1d3557', 0.85, 0),
    { cast: true }
  );
  accentPillow.position.set(1.82, 0.71, -2.26);
  accentPillow.rotation.set(-0.35, 0.12, 0);

  root.add(bedGroup);

  // Pendant Lamp hanging over bed corner
  const pendantGroup = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 1.65, 8),
    makeMat('#111827', 0.5, 0.3)
  );
  cord.position.set(1.72, 2.90, -2.25);
  pendantGroup.add(cord);

  const shade = addShadowMesh(
    pendantGroup,
    new THREE.ConeGeometry(0.16, 0.18, 18, 1, true),
    makeMat('#1e293b', 0.55, 0.3, { side: THREE.DoubleSide }),
    { cast: true }
  );
  shade.position.set(1.72, 2.08, -2.25);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#F6C892' })
  );
  bulb.position.set(1.72, 2.01, -2.25);
  pendantGroup.add(bulb);
  root.add(pendantGroup);

  // Quirky decorative wall piece between shelves & bed (matching reference)
  const wallDeco = new THREE.Group();
  const decoMat = makeMat('#8da3c2', 0.65, 0.1);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.03, 18), decoMat);
  body.rotation.x = Math.PI / 2;
  wallDeco.add(body);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.03), decoMat);
  neck.position.set(-0.08, 0.20, 0);
  neck.rotation.z = 0.2;
  wallDeco.add(neck);
  wallDeco.position.set(0.76, 2.15, -2.97);
  root.add(wallDeco);

  // --- Interactive: Large Right-Wall Framed Bandung Map ---
  const mapGroup = new THREE.Group();
  mapGroup.name = 'wall_map';

  const mapWidth = 2.42;
  const mapHeight = 1.18;

  // Warm recessed backlight behind map frame
  const mapBackGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(mapWidth + 0.18, mapHeight + 0.18),
    new THREE.MeshBasicMaterial({
      color: '#F6C892',
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    })
  );
  mapBackGlow.position.z = -0.02;
  mapGroup.add(mapBackGlow);

  // Frame backing
  const frameBox = addShadowMesh(
    mapGroup,
    new THREE.BoxGeometry(mapWidth + 0.08, mapHeight + 0.08, 0.045),
    makeMat('#1f2937', 0.45, 0.35),
    { cast: true }
  );
  frameBox.position.z = 0.0;

  // Map Texture Plane (Bandung map)
  const loader = new THREE.TextureLoader();
  const mapTexUrl = data?.location?.mapPreviewImage || './assets/textures/wall-map.webp';
  const mapTexture = loader.load(mapTexUrl);
  mapTexture.colorSpace = THREE.SRGBColorSpace;

  const mapCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(mapWidth, mapHeight),
    new THREE.MeshBasicMaterial({ map: mapTexture })
  );
  mapCanvas.position.z = 0.025;
  mapGroup.add(mapCanvas);

  // Small subtle center pin marker on the Bandung map
  const pinStem = new THREE.Mesh(
    new THREE.ConeGeometry(0.028, 0.075, 10),
    makeMat('#ef4444', 0.35, 0.2)
  );
  pinStem.rotation.x = Math.PI;
  pinStem.position.set(0, 0.01, 0.052);
  mapGroup.add(pinStem);

  const pinHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 12, 10),
    makeMat('#f59e0b', 0.3, 0.35)
  );
  pinHead.position.set(0, 0.052, 0.052);
  mapGroup.add(pinHead);

  mapGroup.rotation.y = -Math.PI / 2;
  mapGroup.position.set(ROOM.maxX - 0.04, 2.28, -0.58);
  root.add(mapGroup);

  const mapBorder = attachBorderToObject(mapGroup, {
    color: '#FCD34D',
    opacity: 0.5,
    padding: 0.04
  });
  interactiveTargets.wall_map = mapGroup;
  borderHandles.wall_map = mapBorder;
}

/**
 * Builds the entire interactive 3D room diorama matching room-reference.png.
 */
export function buildRoom(scene, data = {}) {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'portfolio-room';

  const interactiveTargets = {};
  const borderHandles = {};

  buildShell(roomGroup);
  buildShelvesAndFigures(roomGroup, interactiveTargets, borderHandles);
  buildDeskZone(roomGroup, data, interactiveTargets, borderHandles);
  buildRightSide(roomGroup, data, interactiveTargets, borderHandles);

  scene.add(roomGroup);

  return {
    roomGroup,
    interactiveTargets,
    borderHandles
  };
}
