// Movement, gravity and body collision for Ember vs Frost. This file only
// moves fighters around the stage; it never decides damage or rounds.

const STAGE = { width: 1280, height: 720, left: 60, right: 1220 };
const FLOOR_Y = 600;
const GRAVITY = 0.85;

/** Small deterministic random source so the demo CPU plays the same every run. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The body box a fighter occupies, in stage coordinates. */
function bodyBox(f) {
  return {
    left: f.x - f.def.width / 2,
    right: f.x + f.def.width / 2,
    top: f.y - f.def.height,
    bottom: f.y,
  };
}

/** True when the two body boxes overlap. */
function bodiesOverlap(a, b) {
  const A = bodyBox(a);
  const B = bodyBox(b);
  return A.left < B.right && A.right > B.left && A.top < B.bottom && A.bottom > B.top;
}

/** Keep a fighter on the floor and inside the stage walls. */
function clampToStage(f) {
  const half = f.def.width / 2;
  if (f.x < STAGE.left + half) f.x = STAGE.left + half;
  if (f.x > STAGE.right - half) f.x = STAGE.right - half;
  if (f.y >= FLOOR_Y) {
    f.y = FLOOR_Y;
    f.vy = 0;
    f.onGround = true;
  }
}

/** Push two overlapping fighters apart so they cannot stand inside each other. */
function separateBodies(a, b) {
  if (!bodiesOverlap(a, b)) return;
  const overlap = (a.def.width + b.def.width) / 2 - Math.abs(a.x - b.x);
  if (overlap <= 0) return;
  const push = overlap / 2 + 0.5;
  if (a.x < b.x) {
    a.x -= push;
    b.x += push;
  } else {
    a.x += push;
    b.x -= push;
  }
  clampToStage(a);
  clampToStage(b);
}

/** Advance one fighter's position for a frame: horizontal move, gravity, landing. */
function stepPhysics(f) {
  f.x += f.vx;
  f.y += f.vy;
  if (!f.onGround) f.vy += GRAVITY;
  clampToStage(f);
  if (f.onGround) f.vy = 0;
}

/** Face each fighter toward the other one. Called when neither is attacking. */
function faceEachOther(a, b) {
  a.facing = a.x < b.x ? 1 : -1;
  b.facing = b.x < a.x ? 1 : -1;
}
