(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  // HUD & Overlay elements
  const hudLevel = document.getElementById("hud-level");
  const hudTargets = document.getElementById("hud-targets");
  const hudScore = document.getElementById("hud-score");
  const hudTime = document.getElementById("hud-time");
  const timerBox = document.getElementById("timer-box");
  const btnRestart = document.getElementById("btn-restart");
  const btnMute = document.getElementById("btn-mute");

  const overlay = document.getElementById("overlay");
  const overlayCrest = document.getElementById("overlay-crest");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySubtitle = document.getElementById("overlay-subtitle");
  const overlayMeta = document.getElementById("overlay-meta");
  const overlayBtn = document.getElementById("overlay-btn");

  // Audio synthesizer (Web Audio API, no external files)
  let audioCtx = null;
  let muted = false;

  function playTone(freq, duration, type = "sine", volume = 0.08) {
    if (muted) return;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function sfxDeliver() {
    playTone(587.33, 0.12, "triangle", 0.1);
    setTimeout(() => playTone(880, 0.18, "triangle", 0.1), 70);
  }

  function sfxLevelWin() {
    playTone(523.25, 0.12, "triangle", 0.1);
    setTimeout(() => playTone(659.25, 0.12, "triangle", 0.1), 90);
    setTimeout(() => playTone(783.99, 0.25, "triangle", 0.12), 180);
  }

  function sfxFail() {
    playTone(220, 0.18, "sawtooth", 0.09);
    setTimeout(() => playTone(155, 0.28, "sawtooth", 0.09), 120);
  }

  // Game State
  const PLAYER_SPEED = 185;
  const PLAYER_RADIUS = 11;

  let currentLevelIdx = 0;
  let score = 0;
  let levelScoreSnapshot = 0;
  let timeLeft = 0;
  let state = "title"; // title | playing | level_complete | caught | time_up | victory

  let player = { x: 0, y: 0, vx: 0, vy: 0, facing: 1 };
  let targets = [];
  let patrols = [];
  let walls = [];
  let floatingTexts = [];
  let pulseTimer = 0;

  const keys = new Set();

  // Floor pattern cache
  let floorPattern = null;
  function getFloorPattern() {
    if (!floorPattern) {
      floorPattern = ctx.createPattern(Sprites.floorTile, "repeat");
    }
    return floorPattern;
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    const lvl = LEVELS[idx];
    walls = lvl.walls;
    timeLeft = lvl.timeLimit;
    levelScoreSnapshot = score;

    player = {
      x: lvl.spawn.x,
      y: lvl.spawn.y,
      vx: 0,
      vy: 0,
      facing: 1,
    };

    targets = lvl.targets.map((t) => ({
      x: t.x,
      y: t.y,
      delivered: false,
    }));

    patrols = lvl.patrols.map((p) => ({
      type: p.type,
      speed: p.speed,
      radius: p.radius,
      waypoints: p.waypoints,
      wpIdx: 1,
      dir: 1,
      x: p.waypoints[0].x,
      y: p.waypoints[0].y,
      facing: 1,
      angle: 0,
    }));

    floatingTexts = [];
    updateHUD();
  }

  function showOverlay(mode) {
    state = mode;
    overlay.classList.remove("hidden");

    const lvl = LEVELS[currentLevelIdx];

    if (mode === "title") {
      overlayCrest.textContent = "📜";
      overlayTitle.textContent = "Castle Courier";
      overlaySubtitle.textContent =
        "Deliver the royal dispatches before time runs out. Avoid patrolling guards and castle hazards.";
      overlayMeta.innerHTML = `<span><strong>Move:</strong> WASD / Arrows</span><span><strong>Restart:</strong> R</span>`;
      overlayBtn.textContent = "Begin Dispatch";
    } else if (mode === "level_complete") {
      overlayCrest.textContent = "🏰";
      overlayTitle.textContent = `Level ${lvl.id} Complete!`;
      overlaySubtitle.textContent = `${lvl.name} cleared. Prepare for the next wing of the castle.`;
      overlayMeta.innerHTML = `<span><strong>Score:</strong> ${score}</span><span><strong>Time Left:</strong> ${timeLeft.toFixed(1)}s</span>`;
      overlayBtn.textContent = "Next Level";
    } else if (mode === "caught") {
      overlayCrest.textContent = "⚔️";
      overlayTitle.textContent = "Intercepted!";
      overlaySubtitle.textContent = "A castle guard or hazard caught you before the dispatch was completed.";
      overlayMeta.innerHTML = `<span><strong>Level:</strong> ${lvl.name}</span><span><strong>Score:</strong> ${score}</span>`;
      overlayBtn.textContent = "Retry Level";
    } else if (mode === "time_up") {
      overlayCrest.textContent = "⏳";
      overlayTitle.textContent = "Time Expired!";
      overlaySubtitle.textContent = "The royal hourglass ran out before all dispatches were delivered.";
      overlayMeta.innerHTML = `<span><strong>Level:</strong> ${lvl.name}</span><span><strong>Score:</strong> ${score}</span>`;
      overlayBtn.textContent = "Retry Level";
    } else if (mode === "victory") {
      overlayCrest.textContent = "👑";
      overlayTitle.textContent = "Royal Dispatch Complete!";
      overlaySubtitle.textContent =
        "You navigated every corridor of the castle and delivered all five royal decrees!";
      overlayMeta.innerHTML = `<span><strong>Final Score:</strong> ${score}</span><span><strong>Levels:</strong> 5 / 5</span>`;
      overlayBtn.textContent = "Play Again";
    }
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
    state = "playing";
  }

  function handleOverlayAction() {
    if (state === "title") {
      loadLevel(0);
      hideOverlay();
    } else if (state === "level_complete") {
      loadLevel(currentLevelIdx + 1);
      hideOverlay();
    } else if (state === "caught" || state === "time_up") {
      score = levelScoreSnapshot;
      loadLevel(currentLevelIdx);
      hideOverlay();
    } else if (state === "victory") {
      score = 0;
      loadLevel(0);
      hideOverlay();
    }
  }

  function updateHUD() {
    const lvl = LEVELS[currentLevelIdx];
    const doneCount = targets.filter((t) => t.delivered).length;
    hudLevel.textContent = `Level ${lvl.id} / ${LEVELS.length} — ${lvl.name}`;
    hudTargets.textContent = `${doneCount} / ${targets.length}`;
    hudScore.textContent = score;
    hudTime.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;

    timerBox.classList.remove("warning", "danger");
    if (timeLeft <= 8) {
      timerBox.classList.add("danger");
    } else if (timeLeft <= 15) {
      timerBox.classList.add("warning");
    }
  }

  // Circle vs AABB collision check
  function circleIntersectsRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function collidesWithWalls(cx, cy, r) {
    for (let i = 0; i < walls.length; i++) {
      if (circleIntersectsRect(cx, cy, r, walls[i])) return true;
    }
    return false;
  }

  function addFloatingText(x, y, text, color = "#ffd966") {
    floatingTexts.push({ x, y, text, color, life: 1.0 });
  }

  function update(dt) {
    pulseTimer += dt;

    if (state !== "playing") return;

    // Timer
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHUD();
      sfxFail();
      showOverlay("time_up");
      return;
    }

    // Player input
    let ix = 0;
    let iy = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) ix -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) ix += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) iy -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) iy += 1;

    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    if (ix !== 0) player.facing = ix > 0 ? 1 : -1;

    // Move X then Y for smooth wall sliding
    const nextX = player.x + ix * PLAYER_SPEED * dt;
    if (!collidesWithWalls(nextX, player.y, PLAYER_RADIUS)) {
      player.x = nextX;
    }

    const nextY = player.y + iy * PLAYER_SPEED * dt;
    if (!collidesWithWalls(player.x, nextY, PLAYER_RADIUS)) {
      player.y = nextY;
    }

    // Update patrols
    for (const p of patrols) {
      const targetWp = p.waypoints[p.wpIdx];
      const dx = targetWp.x - p.x;
      const dy = targetWp.y - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 2) {
        p.x = targetWp.x;
        p.y = targetWp.y;
        // Ping-pong waypoints
        if (p.wpIdx === p.waypoints.length - 1) p.dir = -1;
        else if (p.wpIdx === 0) p.dir = 1;
        p.wpIdx += p.dir;
      } else {
        const step = Math.min(dist, p.speed * dt);
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
        if (Math.abs(dx) > 0.5) p.facing = dx > 0 ? 1 : -1;
      }

      if (p.type === "hazard") {
        p.angle += dt * 6;
      }

      // Check collision with player
      const pdx = player.x - p.x;
      const pdy = player.y - p.y;
      const hitDist = PLAYER_RADIUS + p.radius - 2;
      if (pdx * pdx + pdy * pdy < hitDist * hitDist) {
        sfxFail();
        showOverlay("caught");
        return;
      }
    }

    // Check target deliveries
    let allDelivered = true;
    for (const t of targets) {
      if (!t.delivered) {
        const dx = player.x - t.x;
        const dy = player.y - t.y;
        if (dx * dx + dy * dy < (PLAYER_RADIUS + 15) ** 2) {
          t.delivered = true;
          score += 150;
          sfxDeliver();
          addFloatingText(t.x, t.y - 16, "+150 Delivered!", "#6ef0a3");
        } else {
          allDelivered = false;
        }
      }
    }

    // Floating texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].y -= 26 * dt;
      floatingTexts[i].life -= dt * 1.1;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    if (allDelivered) {
      const timeBonus = Math.round(timeLeft * 15);
      score += timeBonus + 200;
      updateHUD();
      sfxLevelWin();
      if (currentLevelIdx === LEVELS.length - 1) {
        showOverlay("victory");
      } else {
        showOverlay("level_complete");
      }
      return;
    }

    updateHUD();
  }

  function render() {
    // 1. Cobblestone floor
    ctx.fillStyle = getFloorPattern();
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Walls
    for (const w of walls) {
      ctx.drawImage(Sprites.wallTile, w.x, w.y);
    }

    // 3. Delivery Targets
    for (const t of targets) {
      if (!t.delivered) {
        // Subtle pulsing beacon ring
        const pulse = 16 + Math.sin(pulseTimer * 5) * 3;
        ctx.strokeStyle = "rgba(229, 184, 75, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x, t.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.drawImage(Sprites.target, t.x - 16, t.y - 16);
      } else {
        ctx.drawImage(Sprites.targetDone, t.x - 16, t.y - 16);
      }
    }

    // 4. Patrols (Guards & Hazards)
    for (const p of patrols) {
      if (p.type === "hazard") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.drawImage(Sprites.hazard, -12, -12);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(p.facing, 1);
        ctx.drawImage(Sprites.guard, -14, -14);
        ctx.restore();
      }
    }

    // 5. Player (Courier)
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.scale(player.facing, 1);
    ctx.drawImage(Sprites.courier, -14, -14);
    ctx.restore();

    // 6. Floating texts
    ctx.font = "bold 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    for (const ft of floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.fillStyle = "#000";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Event Listeners
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (e.code === "KeyR" && state === "playing") {
      score = levelScoreSnapshot;
      loadLevel(currentLevelIdx);
    } else if ((e.code === "Space" || e.code === "Enter") && state !== "playing") {
      handleOverlayAction();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  btnRestart.addEventListener("click", () => {
    if (state === "title") return;
    score = levelScoreSnapshot;
    loadLevel(currentLevelIdx);
    if (state !== "playing") hideOverlay();
  });

  btnMute.addEventListener("click", () => {
    muted = !muted;
    btnMute.textContent = muted ? "🔇" : "🔊";
  });

  overlayBtn.addEventListener("click", handleOverlayAction);

  // Initialize
  loadLevel(0);
  showOverlay("title");
  requestAnimationFrame(loop);
})();
