// Reachability check – paste into the browser console with the game open (or run headless).
// For every treasure cavern: can the hero (10x22 px, flying) reach every nugget and gem?
// For every level: can every ore vein be mined (laser at head height, or dynamite at his feet),
// and can every nugget be picked up where it settles? Brick walls and secret doors count as broken.
(() => {
  const STEP = 2;
  function reachMap() {                                   // every hero position (2 px grid) reachable by flying from the start
    const W = level.cols * TILE, H = level.rows * TILE, nx = Math.ceil(W / STEP), ny = Math.ceil(H / STEP);
    const seen = new Uint8Array(nx * ny), q = [];
    const free = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && !rectHitsSolid(i * STEP, j * STEP, PW, PH);
    const si = Math.round(player.x / STEP), sj = Math.round(player.y / STEP);
    let s0 = null;
    for (let d = 0; d < 6 && !s0; d++) for (const [a, b] of [[si, sj - d], [si, sj + d], [si - d, sj], [si + d, sj]]) if (!s0 && free(a, b)) s0 = [a, b];
    seen[s0[1] * nx + s0[0]] = 1; q.push(s0);
    while (q.length) { const [i, j] = q.pop();
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (free(a, b) && !seen[b * nx + a]) { seen[b * nx + a] = 1; q.push([a, b]); } }
    return { seen, nx, ny, at: (x, y) => { const i = Math.round(x / STEP), j = Math.round(y / STEP); return i >= 0 && j >= 0 && i < nx && j < ny && seen[j * nx + i]; } };
  }
  function canGrab(M, n) {                                // some reachable hero spot whose pickup box touches the nugget
    for (let y = n.y - PH - 2; y <= n.y + n.h + 2; y += STEP) for (let x = n.x - PW - 2; x <= n.x + n.w + 2; x += STEP)
      if (M.at(x, y) && overlap({ x: x - 2, y: y - 2, w: PW + 4, h: PH + 4 }, n)) return true;
    return false;
  }
  const out = [];
  // --- the three caverns
  for (let L = 0; L < 3; L++) {
    startGame(L); destroyWall(level.secret.c, level.secret.r); enterCave();
    const M = reachMap(), bad = nuggets.filter(n => !canGrab(M, n));
    out.push(`CAVERN ${cave.name}: ${nuggets.length - bad.length}/${nuggets.length} reachable` + (bad.length ? ' UNREACHABLE: ' + bad.map(n => `${n.kind}@(${(n.x + n.w / 2) | 0},${(n.y + n.h / 2) | 0})`).join(' ') : ''));
  }
  // --- the ten levels: can every vein be lasered, and can its nuggets be picked up where they land?
  for (let L = 0; L < LEVELS.length; L++) {
    startGame(L); enemies.forEach(e => e.alive = false);
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) if (level.tiles[r][c] === 'W' || level.tiles[r][c] === 'H') level.tiles[r][c] = '.';
    const M = reachMap(), ores = [];
    for (let r = 0; r < level.rows; r++) for (let c = 0; c < level.cols; c++) if (ORE[level.tiles[r][c]]) ores.push([c, r, level.tiles[r][c]]);
    const hit = new Set();
    for (let j = 0; j < M.ny; j++) for (let i = 0; i < M.nx; i++) if (M.seen[j * M.nx + i]) {
      const x = i * STEP, y = j * STEP, row = Math.floor((y + 5) / TILE);
      for (const dir of [-1, 1]) {
        const x0 = dir > 0 ? x + PW : x;
        for (let d = 0; d <= LASER_LEN; d += 2) { const c = Math.floor((x0 + dir * d) / TILE), t = tileAt(c, row);
          if (isSolid(t)) { if (ORE[t]) hit.add(c + ',' + row); break; } }
      }
    }
    // dynamite: dropped at the hero's feet wherever he can stand; mines any vein within the blast
    const viaDyn = new Set();
    for (let j = 0; j < M.ny; j++) for (let i = 0; i < M.nx; i++) if (M.seen[j * M.nx + i]) {
      const x = i * STEP, y = j * STEP;
      if (!rectHitsSolid(x, y + 2, PW, PH)) continue;                      // not standing on anything
      const cx = x + PW / 2, cy = y + PH - 5;
      for (const [c, r] of ores) if (Math.hypot(c * TILE + 8 - cx, r * TILE + 8 - cy) <= BLAST_RADIUS) viaDyn.add(c + ',' + r);
    }
    const laserOnly = ores.filter(([c, r]) => !hit.has(c + ',' + r) && viaDyn.has(c + ',' + r)).length;
    for (const k of viaDyn) hit.add(k);
    const unminable = ores.filter(([c, r]) => !hit.has(c + ',' + r));
    // mine each reachable vein, let its nuggets fall and settle, then check they can be picked up
    let lost = 0, stuck = [], total = 0;
    for (const [c, r, k] of ores) {
      if (!hit.has(c + ',' + r)) continue;
      nuggets = []; mineOre(c, r); total += nuggets.length;
      for (let f = 0; f < 240; f++) for (const n of nuggets) {
        if (n.life <= 0) continue;
        n.vy = Math.min(n.vy + 480 / 60, 200);
        if (moveX(n, n.vx / 60)) n.vx *= -0.5;
        n.onGround = false;
        if (moveY(n, n.vy / 60)) { if (n.vy > 0) { n.onGround = true; n.vy = Math.abs(n.vy) > 40 ? -n.vy * 0.35 : 0; } else n.vy = 0; }
        if (n.onGround) n.vx *= Math.pow(0.02, 1 / 60);
        if (touchesTile(n, 'L')) n.life = 0;
      }
      for (const n of nuggets) { if (n.life <= 0) lost++; else if (!canGrab(M, n)) stuck.push(`${k}@tile(${c},${r})->(${n.x | 0},${n.y | 0})`); }
    }
    out.push(`L${L + 1} ${LEVELS[L].name}: veins ${ores.length} (${laserOnly} need dynamite), unreachable ${unminable.length}` + (unminable.length ? ' [' + unminable.map(([c, r, k]) => `${k}(${c},${r})`).join(' ') + ']' : '') +
             `; nuggets ${total}, into lava ${lost}, stuck ${stuck.length}` + (stuck.length ? ' [' + stuck.slice(0, 8).join(' ') + ']' : ''));
  }
  return out.join('\n');
})()
