// Fighter definitions for Ember vs Frost: who each fighter is, how they look,
// and what their moves do. Nothing here moves or draws anything; it only
// describes the two fighters so the other files can build them.

const FIGHTER_DEFS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'the coal-fist brawler',
    color: '#e2482a',
    dark: '#8f1f0e',
    accent: '#ffb347',
    skin: '#f2c094',
    height: 168,
    width: 86,
    speed: 3.4,
    jumpSpeed: 13.5,
    // Bulky, short reach, heavy hands: his jab is quick but stubby, his
    // roundhouse is the hardest single hit in the game.
    moves: {
      jab:  { range: 82,  damage: 5,  startup: 4,  active: 3, recover: 9,  hitstop: 4, knockback: 3,  chip: 1 },
      kick: { range: 128, damage: 11, startup: 11, active: 4, recover: 22, hitstop: 8, knockback: 9,  chip: 2 },
      air:  { range: 92,  damage: 7,  startup: 2,  active: 6, recover: 0,  hitstop: 5, knockback: 5,  chip: 1 },
    },
  },
  frost: {
    id: 'frost',
    name: 'FROST',
    title: 'the glacier striker',
    color: '#2f9be8',
    dark: '#0d4d85',
    accent: '#aee9ff',
    skin: '#d9ecf7',
    height: 198,
    width: 62,
    speed: 4.1,
    jumpSpeed: 14.5,
    // Tall and lean with long legs: her jab is weaker, but her roundhouse
    // reaches further than anything Ember has, at the cost of a long recovery.
    moves: {
      jab:  { range: 72,  damage: 4,  startup: 3,  active: 3, recover: 8,  hitstop: 4, knockback: 2,  chip: 1 },
      kick: { range: 152, damage: 9,  startup: 13, active: 4, recover: 26, hitstop: 8, knockback: 8,  chip: 2 },
      air:  { range: 100, damage: 7,  startup: 2,  active: 6, recover: 0,  hitstop: 5, knockback: 5,  chip: 1 },
    },
  },
};

/** A fresh fighter object in its starting pose, standing on the floor. */
function makeFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    def,
    x,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    facing,
    hp: 100,
    maxHp: 100,
    roundsWon: 0,
    state: 'idle',
    stateTime: 0,
    onGround: true,
    blocking: false,
    attack: null,
    attackHasHit: false,
    flash: 0,
    walkPhase: 0,
  };
}

/** The move data for the attack a fighter is currently doing, or null. */
function currentMove(fighter) {
  if (!fighter.attack) return null;
  return fighter.def.moves[fighter.attack.kind];
}
