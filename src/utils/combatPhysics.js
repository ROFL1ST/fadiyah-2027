export const MAX_HEARTS = 3;
export const STOMP_BOUNCE_VELOCITY = 560;
export const PERFECT_PARRY_WINDOW = 0.26;
export const DASH_DURATION = 0.2;
export const DASH_INVULN_DURATION = 0.3;
export const DASH_COOLDOWN = 0.62;
export const DASH_SPEED = 1180;
export const COMBO_RESET_WINDOW = 0.95;

const PROJECTILE_GRAVITY = -680;

export function evaluateGuardResult(isGuarding, guardElapsed) {
  if (!isGuarding) return 'none';
  if (guardElapsed >= 0 && guardElapsed <= PERFECT_PARRY_WINDOW) return 'parry';
  return 'block';
}

export function reflectProjectile(proj, bossX) {
  const dir = bossX >= proj.x ? 1 : -1;
  return {
    ...proj,
    owner: 'player',
    kind: 'reflected-orb',
    damage: 2,
    arc: false,
    vy: 0,
    vx: dir * Math.max(540, Math.abs(proj.vx || 280) * 1.8),
    age: 0,
    maxAge: 1.8,
  };
}

export function getNextComboStep(prevStep, timeSinceLast) {
  if (!Number.isFinite(timeSinceLast) || timeSinceLast > COMBO_RESET_WINDOW) {
    return 1;
  }
  if (prevStep === 1) return 2;
  if (prevStep === 2) return 3;
  return 1;
}

export function stepPatrol(x, dir, minX, maxX, speed, dt) {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  let nextDir = dir >= 0 ? 1 : -1;
  let nextX = x + nextDir * speed * safeDt;

  if (nextX >= maxX) {
    nextX = maxX;
    nextDir = -1;
  } else if (nextX <= minX) {
    nextX = minX;
    nextDir = 1;
  }

  return { x: nextX, dir: nextDir };
}

export function checkObstacleHit(playerX, playerY, playerVy, obstacle, currentX = obstacle.x) {
  const width = obstacle.width || 52;
  const height = obstacle.height || 44;
  const dx = Math.abs(currentX - playerX);
  const hitHalfW = width * 0.5 + 14;

  if (dx > hitHalfW || playerY > height + 12) return 'none';
  if (obstacle.stompable && playerVy <= 0 && playerY >= height * 0.52) return 'stomp';
  if (playerY <= height * 0.85) return 'hurt';
  return 'none';
}

export function checkBossHit(playerX, playerY, playerVy, boss, currentX = boss.x) {
  const dx = Math.abs(currentX - playerX);
  const hitHalfW = boss.width * 0.5 + 16;

  if (dx > hitHalfW || playerY > boss.height + 16) return 'none';
  if (playerVy <= 0 && playerY >= boss.height * 0.55) return 'stomp';
  if (playerY <= boss.height * 0.82) return 'hurt';
  return 'none';
}

export function findActiveBoss(playerX, bosses = [], defeatedIds = []) {
  const defeated = new Set(defeatedIds);
  for (const boss of bosses) {
    if (defeated.has(boss.id)) continue;
    if (playerX >= boss.arenaMinX && playerX <= boss.arenaMaxX) {
      return boss;
    }
  }
  return null;
}

export function stepProjectiles(projectiles = [], dt) {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const next = [];

  for (const proj of projectiles) {
    const age = (proj.age || 0) + safeDt;
    const maxAge = proj.maxAge || 3.2;
    if (age >= maxAge) continue;

    let vy = proj.vy || 0;
    let y = proj.y;
    if (proj.arc) {
      vy += PROJECTILE_GRAVITY * safeDt;
      y = Math.max(18, y + vy * safeDt);
      if (y === 18 && vy < 0) vy = -vy * 0.45;
    } else {
      y += vy * safeDt;
    }

    const x = proj.x + (proj.vx || 0) * safeDt;
    if (x < 0 || x > 5800) continue;

    next.push({ ...proj, x, y, vy, age });
  }

  return next;
}
