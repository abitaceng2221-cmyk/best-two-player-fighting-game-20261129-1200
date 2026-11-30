// The match itself for Ember vs Frost: keyboard input, the round flow
// (title -> intro -> fight -> round end -> winner), the timer, hitstop and
// screen shake, and the frame loop. It ties the other files together.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const ROUND_SECONDS = 99;
const ROUNDS_TO_WIN = 2;

const game = {
  screen: 'title',
  a: null,
  b: null,
  round: 1,
  timerFrames: ROUND_SECONDS * 60,
  introFrames: 0,
  endFrames: 0,
  hitstop: 0,
  shake: 0,
  sparks: [],
  frame: 0,
  demo: false,
  banner: null,
  winner: null,
  shot: null,
};
const screenButtons = [];
const keys = {};

/** Fit the 1280x720 canvas into the window without stretching it. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.style.width = Math.floor(STAGE.width * scale) + 'px';
  canvas.style.height = Math.floor(STAGE.height * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/** Start a fresh match. `demo` means both fighters are CPU-driven. */
function startMatch(demo) {
  game.a = makeFighter('ember', 480, 1);
  game.b = makeFighter('frost', 800, -1);
  game.round = 1;
  game.demo = demo;
  game.sparks = [];
  game.hitstop = 0;
  game.shake = 0;
  game.winner = null;
  game.banner = null;
  startRound();
}

/** Begin one round: reset positions and health, show the intro banner. */
function startRound() {
  game.a.x = 480;
  game.b.x = 800;
  game.a.y = FLOOR_Y;
  game.b.y = FLOOR_Y;
  game.a.hp = 100;
  game.b.hp = 100;
  game.a.state = 'idle';
  game.b.state = 'idle';
  game.a.attack = null;
  game.b.attack = null;
  game.a.vx = 0;
  game.b.vx = 0;
  game.a.facing = 1;
  game.b.facing = -1;
  game.timerFrames = ROUND_SECONDS * 60;
  game.introFrames = 80;
  game.screen = 'intro';
  game.banner = { text: 'ROUND ' + game.round, sub: '', color: '#ffffff' };
}

/** End the current round for `winner` ('a', 'b' or 'draw'); `how` is 'ko' or 'time'. */
function endRound(winner, how) {
  game.screen = 'roundEnd';
  game.endFrames = 120;
  game.shake = 10;
  if (winner === 'draw') {
    game.banner = { text: 'DRAW', sub: 'THE ROUND IS REPLAYED', color: '#ffffff' };
    return;
  }
  const w = winner === 'a' ? game.a : game.b;
  const l = winner === 'a' ? game.b : game.a;
  w.roundsWon += 1;
  w.attack = null;
  if (how === 'time') {
    l.state = 'idle';
    l.attack = null;
    game.banner = { text: 'TIME UP!', sub: w.def.name + ' TAKES THE ROUND', color: w.def.color };
    sfxBell();
    return;
  }
  l.state = 'ko';
  l.stateTime = 0;
  l.attack = null;
  w.state = 'win';
  game.banner = { text: 'K.O.!', sub: w.def.name + ' TAKES THE ROUND', color: w.def.color };
  sfxKo();
}

/** After a round ends, start the next one or declare the match winner. */
function afterRound() {
  if (game.a.roundsWon >= ROUNDS_TO_WIN || game.b.roundsWon >= ROUNDS_TO_WIN) {
    game.winner = game.a.roundsWon >= ROUNDS_TO_WIN ? 'ember' : 'frost';
    game.screen = 'matchEnd';
    game.banner = null;
    return;
  }
  if (game.banner && game.banner.text === 'DRAW') {
    startRound();
    return;
  }
  game.round += 1;
  startRound();
}

/** Apply one frame of input to a fighter: move, jump, block, attack. */
function applyInput(f, input) {
  if (f.state === 'hit' || f.state === 'ko' || f.state === 'win') return;
  if (f.attack) return;
  f.blocking = false;
  if (input.block && f.onGround) {
    f.blocking = true;
    f.state = 'block';
    f.vx = 0;
    return;
  }
  if (input.jump) {
    if (f.onGround && f.jumpArmed !== false) {
      f.vy = -f.def.jumpSpeed;
      f.onGround = false;
      f.state = 'jump';
      f.jumpArmed = false;
      sfxJump();
    }
  }
  if (!input.jump) f.jumpArmed = true;
  if (input.jab || input.kick) {
    const kind = f.onGround ? (input.kick ? 'kick' : 'jab') : 'air';
    startAttack(f, kind);
    if (kind === 'kick') sfxKick();
    return;
  }
  if (!f.onGround) return;
  let move = 0;
  if (input.left) move -= 1;
  if (input.right) move += 1;
  if (move !== 0) {
    f.vx = move * f.def.speed;
    f.state = 'walk';
    f.walkPhase += 0.35;
  } else {
    f.vx = 0;
    if (f.state === 'walk' || f.state === 'block' || f.state === 'jump') f.state = 'idle';
  }
}

/** Advance one fighter a frame: timers, attack, physics, hit flash. */
function stepFighter(f) {
  f.stateTime += 1;
  if (f.flash > 0) f.flash -= 1;
  if (f.state === 'hit') {
    f.vx *= 0.8;
    if (Math.abs(f.vx) < 0.2) f.vx = 0;
    if (f.stateTime > 16) {
      f.state = 'idle';
      f.stateTime = 0;
    }
  }
  stepAttack(f);
  stepPhysics(f);
}

/** Read the held keys into the two players' input objects. */
function readInputs() {
  const p1 = {
    left: !!keys.KeyA,
    right: !!keys.KeyD,
    jump: !!keys.KeyW,
    block: !!keys.KeyS,
    jab: !!keys.KeyF,
    kick: !!keys.KeyG,
  };
  const p2 = {
    left: !!keys.ArrowLeft,
    right: !!keys.ArrowRight,
    jump: !!keys.ArrowUp,
    block: !!keys.ArrowDown,
    jab: !!keys.KeyK,
    kick: !!keys.KeyL,
  };
  return { p1, p2 };
}

/** One frame of the fight: inputs, movement, hits, timer, round end. */
function updateFight() {
  const rng = game.rng;
  let p1;
  let p2;
  if (game.demo) {
    p1 = cpuDecide(game.a, game.b, rng, game.frame);
    p2 = cpuDecide(game.b, game.a, rng, game.frame);
  } else {
    const inputs = readInputs();
    p1 = inputs.p1;
    p2 = inputs.p2;
  }
  applyInput(game.a, p1);
  applyInput(game.b, p2);
  stepFighter(game.a);
  stepFighter(game.b);
  separateBodies(game.a, game.b);
  if (!game.a.attack && !game.b.attack) faceEachOther(game.a, game.b);
  const eventA = resolveAttack(game.a, game.b);
  const eventB = resolveAttack(game.b, game.a);
  const event = eventA || eventB;
  if (event) {
    spawnSparks(game.sparks, event.x, event.y, event.type === 'hit' ? '#ffd94a' : '#9fd8ff');
    game.hitstop = Math.max(game.hitstop, event.hitstop);
    game.shake = Math.max(game.shake, event.shake);
    if (event.type === 'hit') sfxJab();
    else sfxBlock();
    if (event.ko) {
      endRound(eventA ? 'a' : 'b');
      return;
    }
  }
  stepSparks(game.sparks);
  if (game.shake > 0) game.shake *= 0.85;
  game.timerFrames -= 1;
  if (game.timerFrames <= 0) {
    if (game.a.hp === game.b.hp) endRound('draw');
    else endRound(game.a.hp > game.b.hp ? 'a' : 'b', 'time');
  }
}

/** One frame of the whole game, whatever screen is showing. */
function update() {
  game.frame += 1;
  if (game.hitstop > 0) {
    game.hitstop -= 1;
    return;
  }
  if (game.screen === 'intro') {
    game.introFrames -= 1;
    if (game.introFrames === 30) game.banner = { text: 'FIGHT!', sub: '', color: '#ffd94a' };
    if (game.introFrames === 28) sfxBell();
    if (game.introFrames <= 0) {
      game.screen = 'fight';
      game.banner = null;
    }
    return;
  }
  if (game.screen === 'roundEnd') {
    game.endFrames -= 1;
    stepSparks(game.sparks);
    if (game.shake > 0) game.shake *= 0.85;
    if (game.endFrames <= 0) afterRound();
    return;
  }
  if (game.screen === 'fight') updateFight();
}

/** Draw the current screen. */
function draw() {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  if (game.screen === 'title') {
    drawStage(ctx, game.frame);
    drawTitle(ctx, screenButtons);
    return;
  }
  const shakeX = game.shake > 0.5 ? (Math.random() - 0.5) * game.shake : 0;
  const shakeY = game.shake > 0.5 ? (Math.random() - 0.5) * game.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawStage(ctx, game.frame);
  drawFighter(ctx, game.a, game.frame);
  drawFighter(ctx, game.b, game.frame);
  drawSparks(ctx, game.sparks);
  ctx.restore();
  const timer = game.screen === 'matchEnd' ? 0 : game.timerFrames / 60;
  drawHud(ctx, game.a, game.b, timer, game.round);
  if (game.banner) drawBanner(ctx, game.banner.text, game.banner.sub, game.banner.color);
  if (game.screen === 'matchEnd') {
    const winner = game.winner === 'ember' ? game.a : game.b;
    drawWinner(ctx, winner.def.name, winner.def.color, screenButtons);
  }
}

/** The frame loop: fixed 60 Hz updates, one draw per animation frame. */
let lastTime = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (game.shot) {
    draw();
    return;
  }
  if (now - lastTime < 1000 / 60) return;
  lastTime = now;
  update();
  draw();
}

// ---- input --------------------------------------------------------------

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = true;
  ensureAudio();
  if (e.code === 'Enter') {
    if (game.screen === 'title' || game.screen === 'matchEnd') {
      sfxSelect();
      startMatch(false);
    }
    return;
  }
  if (e.code === 'KeyD' && (game.screen === 'title' || game.screen === 'matchEnd')) {
    sfxSelect();
    startMatch(true);
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

canvas.addEventListener('click', (e) => {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * STAGE.width;
  const y = ((e.clientY - rect.top) / rect.height) * STAGE.height;
  for (const button of screenButtons) {
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      sfxSelect();
      if (button.id === 'start' || button.id === 'rematch') startMatch(false);
      if (button.id === 'demo') startMatch(true);
      return;
    }
  }
});

// ---- boot ---------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
game.rng = mulberry32(1234);
const shotName = params.get('shot');
if (shotName) {
  // A frozen staged frame for screenshots: draw it, never advance it.
  const staged = stageShot(shotName);
  game.a = staged.a;
  game.b = staged.b;
  game.sparks = staged.sparks;
  game.timerFrames = staged.timer * 60;
  game.round = staged.round;
  game.screen = staged.screen;
  game.banner = staged.banner || null;
  game.winner = staged.winner || null;
  game.shot = shotName;
  if (staged.winner) game.shake = 0;
  draw();
} else if (params.get('demo') === '1') {
  startMatch(true);
}
requestAnimationFrame(loop);
