// Hit resolution for Ember vs Frost: starting attacks, checking whether a
// strike connects, and applying damage, block, knockback and hitstop.

/** Start an attack of `kind` ('jab', 'kick' or 'air') on a fighter. */
function startAttack(fighter, kind) {
  fighter.attack = { kind, time: 0 };
  fighter.attackHasHit = false;
  fighter.state = 'attack';
  fighter.stateTime = 0;
  fighter.vx = 0;
}

/** The reach box of an attack in progress, or null when it cannot hit yet. */
function attackBox(fighter) {
  if (!fighter.attack) return null;
  const move = currentMove(fighter);
  const t = fighter.attack.time;
  if (t < move.startup || t >= move.startup + move.active) return null;
  const reach = move.range;
  const front = fighter.x + fighter.facing * (fighter.def.width / 2);
  const top = fighter.attack.kind === 'kick' ? fighter.y - 110 : fighter.y - 130;
  return {
    left: Math.min(front, front + fighter.facing * reach),
    right: Math.max(front, front + fighter.facing * reach),
    top,
    bottom: fighter.y - 30,
  };
}

/** True when an attack box overlaps the defender's body box. */
function attackConnects(box, defender) {
  const b = bodyBox(defender);
  return box.left < b.right && box.right > b.left && box.top < b.bottom && box.bottom > b.top;
}

/**
 * Resolve one frame of an attacker's attack against a defender.
 * Returns an event object when the strike lands, or null.
 * A defender who is blocking takes only chip damage and no knockback.
 */
function resolveAttack(attacker, defender) {
  if (!attacker.attack || attacker.attackHasHit) return null;
  const box = attackBox(attacker);
  if (!box) return null;
  if (!attackConnects(box, defender)) return null;
  attacker.attackHasHit = true;
  const move = currentMove(attacker);
  const blocked = defender.blocking && defender.onGround && defender.state !== 'hit';
  const damage = blocked ? move.chip : move.damage;
  defender.hp = Math.max(0, defender.hp - damage);
  const hitX = defender.x - defender.facing * defender.def.width / 2;
  const hitY = defender.y - 120;
  if (blocked) {
    defender.state = 'block';
    defender.stateTime = 0;
    return { type: 'block', damage, x: hitX, y: hitY, hitstop: 3, shake: 2 };
  }
  defender.state = 'hit';
  defender.stateTime = 0;
  defender.flash = 6;
  defender.vx = attacker.facing * move.knockback;
  defender.attack = null;
  return { type: 'hit', damage, x: hitX, y: hitY, hitstop: move.hitstop, shake: move.damage >= 9 ? 7 : 3, ko: defender.hp <= 0 };
}

/** Advance an attack's timer; when its recovery ends, the fighter is idle again. */
function stepAttack(fighter) {
  if (!fighter.attack) return;
  const move = currentMove(fighter);
  fighter.attack.time += 1;
  const total = move.startup + move.active + move.recover;
  if (fighter.attack.time >= total) {
    fighter.attack = null;
    if (fighter.state === 'attack') {
      fighter.state = 'idle';
      fighter.stateTime = 0;
    }
  }
}
