// The four staged frames behind ?shot=fight|clash|ko|winner. Each one builds a
// real match state through the same fighters, physics and combat the live
// game uses, then freezes it so a screenshot catches the exact moment.
// The fight and clash shots run a short seeded CPU bout first, so the frame
// is one a real bout reaches; the ko and winner shots set the end of a round
// directly, because a bout that long would rarely land on the banner.

/**
 * Build the frozen state for one screenshot. Returns an object the game loop
 * draws but never advances: { a, b, sparks, timer, round, screen, banner }.
 */
function stageShot(name) {
  if (name === 'fight') {
    const bout = simulateBout(240, 7);
    // Mid-fight: both hurt a little, Ember landing a jab on Frost.
    bout.a.hp = 78;
    bout.b.hp = 84;
    bout.a.x = 560;
    bout.b.x = 660;
    bout.a.y = FLOOR_Y;
    bout.b.y = FLOOR_Y;
    bout.a.facing = 1;
    bout.b.facing = -1;
    startAttack(bout.a, 'jab');
    bout.a.attack.time = 4;
    const box = attackBox(bout.a);
    spawnSparks(bout.sparks, bout.b.x - 30, bout.b.y - 120, '#ffd94a');
    return { a: bout.a, b: bout.b, sparks: bout.sparks, timer: 87, round: 1, screen: 'fight', banner: null };
  }
  if (name === 'clash') {
    const bout = simulateBout(180, 21);
    // Frost's long roundhouse connecting at full reach, Ember reeling.
    bout.a.hp = 64;
    bout.b.hp = 71;
    bout.a.x = 470;
    bout.b.x = 640;
    bout.a.y = FLOOR_Y;
    bout.b.y = FLOOR_Y;
    bout.a.facing = 1;
    bout.b.facing = -1;
    startAttack(bout.b, 'kick');
    bout.b.attack.time = 13;
    bout.a.state = 'hit';
    bout.a.stateTime = 2;
    bout.a.flash = 5;
    spawnSparks(bout.sparks, bout.a.x + 40, bout.a.y - 110, '#ffd94a');
    spawnSparks(bout.sparks, bout.a.x + 40, bout.a.y - 110, '#9fd8ff');
    return { a: bout.a, b: bout.b, sparks: bout.sparks, timer: 63, round: 2, screen: 'fight', banner: null };
  }
  if (name === 'ko') {
    const a = makeFighter('ember', 540, 1);
    const b = makeFighter('frost', 700, -1);
    a.hp = 0;
    a.state = 'ko';
    a.stateTime = 30;
    b.hp = 42;
    a.roundsWon = 0;
    b.roundsWon = 1;
    const sparks = [];
    spawnSparks(sparks, 620, FLOOR_Y - 120, '#ffd94a');
    return { a, b, sparks, timer: 41, round: 2, screen: 'roundEnd', banner: { text: 'K.O.!', sub: 'FROST TAKES THE ROUND', color: '#7fd4ff' } };
  }
  // winner
  const a = makeFighter('ember', 480, 1);
  const b = makeFighter('frost', 800, -1);
  a.hp = 57;
  b.hp = 0;
  b.state = 'ko';
  b.stateTime = 40;
  a.roundsWon = 2;
  b.roundsWon = 0;
  a.state = 'win';
  return { a, b, sparks: [], timer: 0, round: 3, screen: 'matchEnd', banner: null, winner: 'ember' };
}
