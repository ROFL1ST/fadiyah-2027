export const GRAVITY = -1850;
export const JUMP_VELOCITY = 720;
export const GROUND_Y = 0;

export const PLAYER_MIN_X = 180;
export const PLAYER_MAX_X = 5620;

export function progressToPlayerX(progress) {
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  return PLAYER_MIN_X + clamped * (PLAYER_MAX_X - PLAYER_MIN_X);
}

export function playerXToProgress(playerX) {
  const clamped = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X, Number(playerX) || PLAYER_MIN_X));
  return (clamped - PLAYER_MIN_X) / (PLAYER_MAX_X - PLAYER_MIN_X);
}

export function computeCameraX(playerX, viewportWidth, worldWidth) {
  const maxCam = Math.max(0, worldWidth - viewportWidth);
  const desired = playerX - viewportWidth * 0.36;
  return Math.max(0, Math.min(maxCam, desired));
}

/**
 * Pure vertical platformer step.
 * y = height above the ground road in px (>= 0).
 * vy = vertical velocity in px/s (positive = upward).
 */
export function stepVerticalPhysics({ y, vy, dt, playerX, platforms = [] }) {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const prevY = y;
  let nextVy = vy + GRAVITY * safeDt;
  let nextY = y + nextVy * safeDt;
  let grounded = false;
  let landed = false;

  if (nextVy <= 0) {
    for (const plat of platforms) {
      const halfW = plat.width / 2;
      const withinX = playerX >= plat.x - halfW - 14 && playerX <= plat.x + halfW + 14;
      const crossedTop = prevY >= plat.height - 6 && nextY <= plat.height;
      if (withinX && crossedTop) {
        nextY = plat.height;
        landed = prevY > plat.height + 2;
        nextVy = 0;
        grounded = true;
        break;
      }
    }
  }

  if (!grounded && nextY <= GROUND_Y) {
    landed = prevY > GROUND_Y + 4 && nextVy < -140;
    nextY = GROUND_Y;
    nextVy = 0;
    grounded = true;
  }

  return { y: nextY, vy: nextVy, grounded, landed };
}

export function checkPropCollisions(
  playerX,
  playerY,
  props,
  knockedIds,
  hitRadiusX = 52,
  hitMaxY = 64
) {
  const knockedSet = new Set(knockedIds);
  const newlyKnocked = [];
  for (const prop of props) {
    if (knockedSet.has(prop.id)) continue;
    if (Math.abs(prop.x - playerX) <= hitRadiusX && playerY <= hitMaxY) {
      newlyKnocked.push(prop.id);
    }
  }
  return newlyKnocked;
}
