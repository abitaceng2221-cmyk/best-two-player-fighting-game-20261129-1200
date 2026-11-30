// Everything Ember vs Frost draws: the sunset dojo rooftop, the two fighters
// in their poses, hit sparks, the health bars and timer, and the title,
// round and winner screens. It never changes game state; it only reads it.

// ---- hit sparks ---------------------------------------------------------

/** Burst of sparks at a hit point, plus one bright star flash. */
function spawnSparks(sparks, x, y, color) {
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.5;
    const speed = 2 + Math.random() * 6;
    sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 14 + Math.floor(Math.random() * 10),
      maxLife: 24,
      color,
      size: 2 + Math.random() * 4,
    });
  }
  sparks.push({ x, y, vx: 0, vy: 0, life: 6, maxLife: 6, color: '#ffffff', size: 26, star: true });
}

/** Move sparks one frame; dead ones leave the list. */
function stepSparks(sparks) {
  for (let i = sparks.length - 1; i >= 0; i -= 1) {
    const s = sparks[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.25;
    s.life -= 1;
    if (s.life <= 0) sparks.splice(i, 1);
  }
}

/** Draw sparks as glowing dots and a four-point star flash. */
function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = s.color;
    if (s.star) {
      const r = s.size * (1 - alpha * 0.5);
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - r);
      ctx.lineTo(s.x + r * 0.25, s.y - r * 0.25);
      ctx.lineTo(s.x + r, s.y);
      ctx.lineTo(s.x + r * 0.25, s.y + r * 0.25);
      ctx.lineTo(s.x, s.y + r);
      ctx.lineTo(s.x - r * 0.25, s.y + r * 0.25);
      ctx.lineTo(s.x - r, s.y);
      ctx.lineTo(s.x - r * 0.25, s.y - r * 0.25);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// ---- the stage ----------------------------------------------------------

/** A sunset dojo rooftop: warm sky, low sun, far mountains, tiled roof. */
function drawStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, '#2b1b4d');
  sky.addColorStop(0.45, '#7a2d5e');
  sky.addColorStop(0.75, '#e2603f');
  sky.addColorStop(1, '#ffb347');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE.width, FLOOR_Y);

  // Low sun and a slow cloud.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 430, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 120, 0.35)';
  const cloudX = (time * 0.15) % 1400 - 60;
  ctx.beginPath();
  ctx.ellipse(cloudX, 150, 120, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(cloudX + 90, 165, 90, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Far mountain ridge, kept dark so the fighters stay the focus.
  ctx.fillStyle = '#4a2350';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(0, 500);
  ctx.lineTo(180, 420);
  ctx.lineTo(360, 505);
  ctx.lineTo(560, 430);
  ctx.lineTo(760, 510);
  ctx.lineTo(980, 440);
  ctx.lineTo(1280, 505);
  ctx.lineTo(1280, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // Rooftop: dark tiles with a warm rim light along the top edge.
  ctx.fillStyle = '#3a2a33';
  ctx.fillRect(0, FLOOR_Y, STAGE.width, STAGE.height - FLOOR_Y);
  ctx.fillStyle = '#241a20';
  for (let x = 0; x < STAGE.width; x += 64) ctx.fillRect(x, FLOOR_Y + 46, 2, 74);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(0, FLOOR_Y, STAGE.width, 5);
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.fillRect(0, FLOOR_Y + 5, STAGE.width, 3);

  // A wooden torii gate at the left and paper lanterns at the right.
  ctx.fillStyle = '#5a2e22';
  ctx.fillRect(70, 380, 14, 220);
  ctx.fillRect(190, 380, 14, 220);
  ctx.fillRect(46, 372, 186, 16);
  ctx.fillRect(62, 412, 154, 10);
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.ellipse(1150, 470, 26, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96a2e';
  ctx.fillRect(1142, 432, 16, 6);
  ctx.fillRect(1142, 500, 16, 6);
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath();
  ctx.ellipse(1210, 500, 20, 28, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---- the fighters -------------------------------------------------------

/** Thick rounded line between two points, for arms and legs. */
function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Draw one fighter. `time` is the global frame count, for idle bobbing. */
function drawFighter(ctx, f, time) {
  const def = f.def;
  const h = def.height;
  const bob = f.state === 'idle' ? Math.sin(time * 0.07 + (def.id === 'frost' ? 2 : 0)) * 3 : 0;
  const lean = f.state === 'hit' ? -0.18 : f.state === 'attack' && f.attack && f.attack.kind === 'kick' ? 0.22 : 0;

  // Soft shadow on the roof.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, FLOOR_Y + 8, def.width * 0.62, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.scale(f.facing, 1);
  ctx.rotate(lean);

  if (f.state === 'ko') {
    drawFallen(ctx, def);
    ctx.restore();
    return;
  }

  const hipY = -h * 0.48;
  const shoulderY = -h * 0.80;
  const headY = -h * 0.92;
  const headR = def.id === 'ember' ? 17 : 15;
  const torsoW = def.id === 'ember' ? 62 : 44;
  const torsoH = h * 0.36;
  const flash = f.flash > 0;

  // Legs: walk alternates the feet; jump tucks them; kick extends the front leg.
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 22 : 0;
  if (f.attack && f.attack.kind === 'kick' && f.attack.time >= currentMove(f).startup - 2) {
    limb(ctx, 0, hipY, -14, 0, 13, def.dark);
    limb(ctx, 0, hipY, 96, -h * 0.42, 13, def.color);
  } else if (!f.onGround) {
    limb(ctx, 0, hipY, -18, -34, 13, def.dark);
    limb(ctx, 0, hipY, 20, -28, 13, def.color);
  } else {
    limb(ctx, 0, hipY, -16 + walkSwing * 0.5, 0, 13, def.dark);
    limb(ctx, 0, hipY, 16 - walkSwing * 0.5, 0, 13, def.color);
  }

  // Torso: a gi top with a sash belt.
  ctx.fillStyle = flash ? '#ffffff' : def.color;
  ctx.beginPath();
  ctx.roundRect(-torsoW / 2, shoulderY, torsoW, torsoH, 10);
  ctx.fill();
  ctx.fillStyle = flash ? '#ffffff' : def.accent;
  ctx.fillRect(-torsoW / 2, hipY - 8, torsoW, 10);

  // Arms: guard up front, jab extends the front arm, block crosses both.
  const armY = shoulderY + 12;
  if (f.blocking || f.state === 'block') {
    limb(ctx, 0, armY, 30, armY + 22, 11, def.color);
    limb(ctx, 0, armY + 6, 32, armY - 4, 11, def.dark);
  } else if (f.attack && f.attack.kind === 'jab' && f.attack.time >= currentMove(f).startup - 1) {
    limb(ctx, 0, armY, -12, armY + 26, 11, def.dark);
    limb(ctx, 0, armY, 74, armY + 2, 11, def.color);
    ctx.fillStyle = flash ? '#ffffff' : def.accent;
    ctx.beginPath();
    ctx.arc(78, armY + 2, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.attack && f.attack.kind === 'air') {
    limb(ctx, 0, armY, 26, armY - 14, 11, def.color);
    limb(ctx, 0, armY, -10, armY + 24, 11, def.dark);
  } else {
    limb(ctx, 0, armY, 24, armY + 20, 11, def.color);
    limb(ctx, 0, armY + 4, -14, armY + 26, 11, def.dark);
  }

  // Head, with a flame crest for Ember and ice spikes for Frost.
  ctx.fillStyle = flash ? '#ffffff' : def.skin;
  ctx.beginPath();
  ctx.arc(4, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flash ? '#ffffff' : def.id === 'ember' ? '#ff7a1a' : '#bfe9ff';
  ctx.beginPath();
  if (def.id === 'ember') {
    ctx.moveTo(-10, headY - headR + 4);
    ctx.lineTo(-4, headY - headR - 16);
    ctx.lineTo(2, headY - headR + 2);
    ctx.lineTo(8, headY - headR - 14);
    ctx.lineTo(16, headY - headR + 4);
  } else {
    ctx.moveTo(-12, headY - headR + 6);
    ctx.lineTo(-8, headY - headR - 18);
    ctx.lineTo(-2, headY - headR + 2);
    ctx.lineTo(4, headY - headR - 20);
    ctx.lineTo(12, headY - headR + 4);
  }
  ctx.closePath();
  ctx.fill();
  // Eye, always looking toward the opponent.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(12, headY - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** A knocked-out fighter lying flat on the roof, stars circling the head. */
function drawFallen(ctx, def) {
  ctx.fillStyle = def.dark;
  ctx.beginPath();
  ctx.roundRect(-def.height * 0.45, -16, def.height * 0.9, 30, 12);
  ctx.fill();
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.roundRect(-def.height * 0.45, -16, def.height * 0.45, 30, 12);
  ctx.fill();
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(def.height * 0.52, -2, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(def.height * 0.52 + Math.cos(a) * 26, -2 + Math.sin(a) * 18 - 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- HUD ----------------------------------------------------------------

/** One health bar. `align` is 'left' (drains toward the middle) or 'right'. */
function drawHealthBar(ctx, x, y, w, fighter, align) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  const ratio = Math.max(0, fighter.hp / fighter.maxHp);
  const fillW = (w - 6) * ratio;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (align === 'left') {
    grad.addColorStop(0, '#ff5a3c');
    grad.addColorStop(1, '#ffb347');
  } else {
    grad.addColorStop(0, '#7fd4ff');
    grad.addColorStop(1, '#2f9be8');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (align === 'left') {
    ctx.roundRect(x + 3, y + 3, Math.max(0, fillW), 20, 4);
  } else {
    ctx.roundRect(x + w - 3 - Math.max(0, fillW), y + 3, Math.max(0, fillW), 20, 4);
  }
  ctx.fill();
}

/** Names, health bars, round-win pips and the countdown timer. */
function drawHud(ctx, a, b, timerSeconds, round) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 4;
  ctx.fillText(a.def.name, 44, 30);
  ctx.textAlign = 'right';
  ctx.fillText(b.def.name, 1236, 30);
  ctx.shadowBlur = 0;
  drawHealthBar(ctx, 40, 40, 520, a, 'left');
  drawHealthBar(ctx, 720, 40, 520, b, 'right');
  // Round-win pips under each name.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < a.roundsWon ? '#ffb347' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(52 + i * 26, 82, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < b.roundsWon ? '#7fd4ff' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1228 - i * 26, 82, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Timer in the middle.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(640, 56, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = timerSeconds <= 10 ? '#ff5a3c' : '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timerSeconds))), 640, 67);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('ROUND ' + round, 640, 112);
}

/** Big centred banner text with a dark outline, for ROUND / FIGHT / K.O. */
function drawBanner(ctx, text, subtext, color) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 96px sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText(text, 640, 300);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 300);
  if (subtext) {
    ctx.font = 'bold 30px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(subtext, 640, 380);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(subtext, 640, 380);
  }
  ctx.textBaseline = 'alphabetic';
}

// ---- screens ------------------------------------------------------------

/** The title screen: name, controls for both players, and two buttons. */
function drawTitle(ctx, buttons) {
  ctx.fillStyle = 'rgba(20, 8, 32, 0.72)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.strokeText('EMBER vs FROST', 640, 170);
  const grad = ctx.createLinearGradient(420, 100, 860, 200);
  grad.addColorStop(0, '#ff7a1a');
  grad.addColorStop(0.5, '#ffd94a');
  grad.addColorStop(1, '#7fd4ff');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER vs FROST', 640, 170);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('A two-player fighting game on a sunset dojo rooftop', 640, 220);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('Best of 3 rounds  ·  99 seconds a round  ·  First to 2 round wins takes the match', 640, 254);

  drawControlsCard(ctx, 200, 300, 'PLAYER 1 — EMBER', '#ff7a1a', [
    'A / D — move      W — jump      S — block',
    'F — jab (fast, short reach)',
    'G — roundhouse (long, heavy)',
  ]);
  drawControlsCard(ctx, 700, 300, 'PLAYER 2 — FROST', '#7fd4ff', [
    '← / → — move      ↑ — jump      ↓ — block',
    'K — jab (fast, short reach)',
    'L — roundhouse (long, heavy)',
  ]);

  buttons.length = 0;
  drawButton(ctx, buttons, 'start', 390, 500, 500, 64, '▶  START MATCH  —  ENTER', '#e2482a');
  drawButton(ctx, buttons, 'demo', 390, 580, 500, 64, 'CPU vs CPU DEMO  —  D', '#2f6db3');
}

/** One controls card on the title screen. */
function drawControlsCard(ctx, x, y, title, color, lines) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.roundRect(x, y, 380, 150, 12);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(title, x + 190, y + 32);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(lines[0], x + 190, y + 66);
  ctx.fillText(lines[1], x + 190, y + 96);
  ctx.fillText(lines[2], x + 190, y + 126);
}

/** A clickable button; records its rectangle in `buttons` for hit-testing. */
function drawButton(ctx, buttons, id, x, y, w, h, label, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  buttons.push({ id, x, y, w, h });
}

/** The match winner screen, with a rematch button. */
function drawWinner(ctx, winnerName, color, buttons) {
  ctx.fillStyle = 'rgba(20, 8, 32, 0.78)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.strokeText(winnerName + ' WINS', 640, 300);
  ctx.fillStyle = color;
  ctx.fillText(winnerName + ' WINS', 640, 300);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('The rooftop belongs to ' + winnerName.toLowerCase() + ' tonight.', 640, 370);
  buttons.length = 0;
  drawButton(ctx, buttons, 'rematch', 440, 440, 400, 64, '↻  REMATCH  —  ENTER', '#e2482a');
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('or press D for a CPU vs CPU demo', 640, 540);
}
