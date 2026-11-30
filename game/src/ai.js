// The demo CPU for Ember vs Frost. It only drives the screenshot demo and the
// title screen's CPU vs CPU mode; a real match is two humans on one keyboard.
// The CPU is deliberately readable: walk in when far, strike when in range,
// block when the other fighter winds up, and jump now and then.

/** Decide what one CPU fighter does this frame. Returns an input object. */
function cpuDecide(self, foe, rng, frame) {
  const input = { left: false, right: false, jump: false, block: false, jab: false, kick: false };
  if (self.state === 'hit' || self.state === 'ko' || self.attack) return input;
  const gap = Math.abs(foe.x - self.x) - (self.def.width + foe.def.width) / 2;
  const toward = foe.x > self.x ? 'right' : 'left';
  const away = foe.x > self.x ? 'left' : 'right';

  // The other fighter is winding up a kick: sometimes hold block instead.
  if (foe.attack && currentMove(foe) && foe.attack.time < currentMove(foe).startup && gap < 200) {
    if (rng() < 0.45) {
      input.block = true;
      return input;
    }
  }
  // Too far away: close the distance.
  if (gap > 130) {
    input[toward] = true;
    if (rng() < 0.02) input.jump = true;
    return input;
  }
  // In kick range but not jab range: kick, or keep walking in.
  if (gap > 70) {
    if (rng() < 0.06) {
      input.kick = true;
    } else {
      input[toward] = true;
    }
    return input;
  }
  // In jab range: mix jabs and kicks, sometimes step back and block.
  const roll = rng();
  if (roll < 0.10) {
    input.kick = true;
  } else if (roll < 0.38) {
    input.jab = true;
  } else if (roll < 0.46) {
    input[away] = true;
    input.block = true;
  } else if (roll < 0.50 && self.onGround) {
    input.jump = true;
  } else if (roll < 0.56) {
    input[toward] = true;
  }
  return input;
}

/**
 * Run a short CPU vs CPU bout from a fresh match and return the live state,
 * so a screenshot can show a real mid-fight frame instead of a posed one.
 */
function simulateBout(frames, seed) {
  const rng = mulberry32(seed);
  const a = makeFighter('ember', 480, 1);
  const b = makeFighter('frost', 800, -1);
  const sparks = [];
  let frame = 0;
  for (frame = 0; frame < frames; frame += 1) {
    const inputA = cpuDecide(a, b, rng, frame);
    const inputB = cpuDecide(b, a, rng, frame);
    applyInput(a, inputA);
    applyInput(b, inputB);
    stepFighter(a);
    stepFighter(b);
    separateBodies(a, b);
    faceEachOther(a, b);
    const eventA = resolveAttack(a, b);
    const eventB = resolveAttack(b, a);
    const event = eventA || eventB;
    if (event) spawnSparks(sparks, event.x, event.y, event.type === 'hit' ? '#ffd94a' : '#9fd8ff');
    stepSparks(sparks);
    if (a.hp <= 0 || b.hp <= 0) break;
  }
  return { a, b, sparks, frame };
}
