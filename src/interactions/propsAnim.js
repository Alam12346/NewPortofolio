import * as THREE from 'three';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Lightweight frame-driven animator for coffee spill, broom cleanup/nudge,
 * and character figure sway/bounce without any physics engine (Rule 1.2).
 */
export function createPropsAnimator(interactiveTargets, appState) {
  const coffee = interactiveTargets.coffee;
  const broom = interactiveTargets.broom;
  const puddle = coffee?.userData?.puddle || null;

  const coffeeRestPos = coffee ? coffee.position.clone() : new THREE.Vector3(-0.56, 0.805, -2.26);
  const coffeeRestRot = coffee ? coffee.rotation.clone() : new THREE.Euler();

  const broomRestPos = broom ? broom.position.clone() : new THREE.Vector3(-2.12, 0, 0.58);
  const broomRestRot = broom ? broom.rotation.clone() : new THREE.Euler(-0.08, 0, -0.17);

  let coffeeAnim = null;
  let broomAnim = null;
  const figureAnims = new Map();

  function triggerCoffeeSpill() {
    if (!coffee || broomAnim?.mode === 'sweep') return false;
    if (appState.coffeeState === 'spilled') return false;

    appState.coffeeState = 'spilled';
    if (puddle) {
      puddle.visible = true;
      puddle.scale.set(0.01, 1, 0.01);
    }

    coffeeAnim = {
      type: 'spill',
      elapsed: 0,
      duration: 0.55,
      fromPos: coffee.position.clone(),
      fromRotZ: coffee.rotation.z,
      toPos: new THREE.Vector3(coffeeRestPos.x - 0.04, coffeeRestPos.y + 0.052, coffeeRestPos.z),
      toRotZ: Math.PI / 2
    };
    return true;
  }

  function triggerBroomAction() {
    if (!broom || broomAnim) return null;

    if (appState.coffeeState === 'spilled') {
      // Sweep animation: glide to desk, sweep puddle away, restore coffee mug, return to rest
      broomAnim = {
        mode: 'sweep',
        elapsed: 0,
        duration: 1.65
      };
      return 'sweep';
    }

    // Clean state: light nudge/tip and spring back up
    broomAnim = {
      mode: 'nudge',
      elapsed: 0,
      duration: 0.75
    };
    return 'nudge';
  }

  function triggerCharacterSway(charId) {
    const figure = interactiveTargets[charId];
    if (!figure) return false;

    const existing = figureAnims.get(charId);
    const baseY = existing ? existing.baseY : figure.position.y;
    const baseRotY = existing ? existing.baseRotY : figure.rotation.y;

    figureAnims.set(charId, {
      figure,
      elapsed: 0,
      duration: 0.85,
      baseY,
      baseRotY
    });
    return true;
  }

  function updateCoffee(delta) {
    if (!coffeeAnim || !coffee) return;
    coffeeAnim.elapsed += delta;
    const t = Math.min(coffeeAnim.elapsed / coffeeAnim.duration, 1);
    const eased = easeOutCubic(t);

    coffee.position.lerpVectors(coffeeAnim.fromPos, coffeeAnim.toPos, eased);
    coffee.rotation.z = THREE.MathUtils.lerp(coffeeAnim.fromRotZ, coffeeAnim.toRotZ, eased);

    if (puddle && coffeeAnim.type === 'spill') {
      const puddleT = easeOutCubic(Math.min(Math.max((t - 0.2) / 0.8, 0), 1));
      const s = 0.01 + 0.99 * puddleT;
      puddle.scale.set(s, 1, s);
    }

    if (t >= 1) {
      coffeeAnim = null;
    }
  }

  function updateBroom(delta) {
    if (!broomAnim || !broom) return;
    broomAnim.elapsed += delta;
    const t = Math.min(broomAnim.elapsed / broomAnim.duration, 1);

    if (broomAnim.mode === 'nudge') {
      // Quick tip outward and damped spring back to resting lean
      const decay = 1 - t;
      const sway = Math.sin(t * Math.PI * 3) * 0.26 * decay;
      broom.rotation.set(broomRestRot.x, broomRestRot.y, broomRestRot.z - Math.abs(sway));
      if (t >= 1) {
        broom.position.copy(broomRestPos);
        broom.rotation.copy(broomRestRot);
        broomAnim = null;
      }
      return;
    }

    // Sweep sequence phases: 0..0.28 move to desk, 0.28..0.72 sweep & clean, 0.72..1.0 return
    const sweepStart = new THREE.Vector3(-0.74, 0.80, -2.14);
    const sweepRot = new THREE.Euler(0.28, 0.2, 0.14);

    if (t < 0.28) {
      const p = easeInOutQuad(t / 0.28);
      broom.position.lerpVectors(broomRestPos, sweepStart, p);
      broom.rotation.set(
        THREE.MathUtils.lerp(broomRestRot.x, sweepRot.x, p),
        THREE.MathUtils.lerp(broomRestRot.y, sweepRot.y, p),
        THREE.MathUtils.lerp(broomRestRot.z, sweepRot.z, p)
      );
    } else if (t < 0.72) {
      const p = (t - 0.28) / 0.44;
      const swing = Math.sin(p * Math.PI * 4);
      broom.position.set(
        sweepStart.x + swing * 0.14,
        sweepStart.y + Math.abs(swing) * 0.02,
        sweepStart.z + Math.cos(p * Math.PI * 2) * 0.05
      );
      broom.rotation.set(sweepRot.x, sweepRot.y, sweepRot.z + swing * 0.24);

      // Shrink puddle and stand coffee mug back upright smoothly during sweep
      if (puddle) {
        const s = Math.max(0.001, 1 - easeInOutQuad(p));
        puddle.scale.set(s, 1, s);
        if (p > 0.92) puddle.visible = false;
      }
      if (coffee) {
        const mugT = easeOutCubic(Math.min(Math.max((p - 0.35) / 0.65, 0), 1));
        coffee.position.lerpVectors(
          new THREE.Vector3(coffeeRestPos.x - 0.04, coffeeRestPos.y + 0.052, coffeeRestPos.z),
          coffeeRestPos,
          mugT
        );
        coffee.rotation.z = THREE.MathUtils.lerp(Math.PI / 2, coffeeRestRot.z, mugT);
      }
    } else {
      const p = easeInOutQuad((t - 0.72) / 0.28);
      broom.position.lerpVectors(sweepStart, broomRestPos, p);
      broom.rotation.set(
        THREE.MathUtils.lerp(sweepRot.x, broomRestRot.x, p),
        THREE.MathUtils.lerp(sweepRot.y, broomRestRot.y, p),
        THREE.MathUtils.lerp(sweepRot.z, broomRestRot.z, p)
      );
    }

    if (t >= 1) {
      broom.position.copy(broomRestPos);
      broom.rotation.copy(broomRestRot);
      if (coffee) {
        coffee.position.copy(coffeeRestPos);
        coffee.rotation.copy(coffeeRestRot);
      }
      if (puddle) {
        puddle.visible = false;
        puddle.scale.set(0.01, 1, 0.01);
      }
      appState.coffeeState = 'clean';
      broomAnim = null;
    }
  }

  function updateFigures(delta) {
    for (const [charId, anim] of figureAnims.entries()) {
      anim.elapsed += delta;
      const t = Math.min(anim.elapsed / anim.duration, 1);
      const decay = 1 - t;

      // Damped sway + gentle bounce
      const swayZ = Math.sin(t * Math.PI * 5) * 0.20 * decay;
      const twistY = Math.sin(t * Math.PI * 3) * 0.28 * decay;
      const bounceY = Math.abs(Math.sin(t * Math.PI * 2)) * 0.055 * decay;

      anim.figure.rotation.z = swayZ;
      anim.figure.rotation.y = anim.baseRotY + twistY;
      anim.figure.position.y = anim.baseY + bounceY;

      if (t >= 1) {
        anim.figure.rotation.z = 0;
        anim.figure.rotation.y = anim.baseRotY;
        anim.figure.position.y = anim.baseY;
        figureAnims.delete(charId);
      }
    }
  }

  function update(deltaSeconds) {
    const dt = Math.min(deltaSeconds, 0.05);
    updateCoffee(dt);
    updateBroom(dt);
    updateFigures(dt);
  }

  return {
    triggerCoffeeSpill,
    triggerBroomAction,
    triggerCharacterSway,
    update,
    isBusy: () => coffeeAnim !== null || broomAnim !== null || figureAnims.size > 0
  };
}
