import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { getTimeBreakdown, padTwo } from '../src/utils/countdown.js';
import { validateWishText } from '../src/utils/storyState.js';
import {
  COLLECTIBLES,
  MORPH_PATHS,
  PLATFORMS,
  WORLD_PROPS,
  WORLD_WIDTH,
  ZONES,
  checkCollectibleCollisions,
  findNearestZone,
  getActiveZoneIndex,
} from '../src/utils/worldData.js';
import {
  JUMP_VELOCITY,
  PLAYER_MAX_X,
  PLAYER_MIN_X,
  checkPropCollisions,
  computeCameraX,
  playerXToProgress,
  progressToPlayerX,
  stepVerticalPhysics,
} from '../src/utils/worldPhysics.js';

// 1. Countdown edge cases
{
  const onDec24 = Date.parse('2026-12-24T10:30:00+07:00');
  const res = getTimeBreakdown(onDec24);
  assert.equal(res.isAnniversaryReached, true);
  assert.equal(res.elapsedSinceAnniversary.days, 3);
  assert.equal(res.isNewYear, false);
  assert.equal(res.untilNewYear2027.days, 7);

  const exactMidnight = Date.parse('2027-01-01T00:00:00+07:00');
  const resMidnight = getTimeBreakdown(exactMidnight);
  assert.equal(resMidnight.isNewYear, true);
  assert.equal(resMidnight.untilNewYear2027.days, 0);
  assert.equal(padTwo(4), '04');
  assert.equal(padTwo(-2), '00');
}

// 2. Platformer physics unit checks
{
  const launched = stepVerticalPhysics({ y: 0, vy: JUMP_VELOCITY, dt: 0.016, playerX: 200, platforms: PLATFORMS });
  assert.ok(launched.y > 0, 'Jump must move player upward');
  assert.equal(launched.grounded, false);

  const landingOnPlat = stepVerticalPhysics({
    y: 98,
    vy: -240,
    dt: 0.03,
    playerX: 860,
    platforms: PLATFORMS,
  });
  assert.equal(landingOnPlat.y, 96, 'Falling player over platform must land on top');
  assert.equal(landingOnPlat.grounded, true);
  assert.equal(landingOnPlat.vy, 0);

  const hitGround = stepVerticalPhysics({
    y: 10,
    vy: -380,
    dt: 0.03,
    playerX: 100,
    platforms: PLATFORMS,
  });
  assert.equal(hitGround.y, 0, 'Player must clamp at ground road');
  assert.equal(hitGround.grounded, true);
  assert.equal(hitGround.landed, true);

  const knocked = checkPropCollisions(760, 0, WORLD_PROPS, []);
  assert.deepEqual(knocked, ['prop-cup']);
  const highJumpMiss = checkPropCollisions(760, 120, WORLD_PROPS, []);
  assert.deepEqual(highJumpMiss, [], 'Jumping over prop must not knock it');

  // Single-source-of-truth playerX & camera math (fixes 1920px stuck bug!)
  assert.equal(progressToPlayerX(0), PLAYER_MIN_X);
  assert.equal(progressToPlayerX(1), PLAYER_MAX_X);
  assert.ok(PLAYER_MAX_X >= 5518, 'Player MUST reach the final 7 block at 5518');
  assert.ok(Math.abs(progressToPlayerX(playerXToProgress(4980)) - 4980) < 0.01);
  assert.equal(computeCameraX(180, 1920, WORLD_WIDTH), 0);
  assert.equal(computeCameraX(5518, 1920, WORLD_WIDTH), WORLD_WIDTH - 1920);
  assert.equal(computeCameraX(PLAYER_MAX_X, 390, WORLD_WIDTH), WORLD_WIDTH - 390);
  assert.ok(computeCameraX(5518, 390, WORLD_WIDTH) <= WORLD_WIDTH - 390);
}

// 3. World data integrity
{
  assert.equal(ZONES.length, 5, 'Must define 5 illustrated levels');
  for (let i = 1; i < ZONES.length; i += 1) {
    assert.ok(ZONES[i].x > ZONES[i - 1].x && ZONES[i].x < WORLD_WIDTH);
  }
  assert.equal(PLATFORMS.length, 8, 'Must define 8 elevated platforms');
  assert.equal(COLLECTIBLES.length, 15, 'Must define 15 collectible stars');
  assert.equal(WORLD_PROPS.length, 10, 'Must define 10 knockable props');
  assert.equal(
    WORLD_PROPS.filter((p) => p.kind === 'block').map((p) => p.label).join(''),
    '2027',
    'Giant blocks must spell 2027'
  );

  for (const key of ['lens', 'book', 'film', 'moon', 'star']) {
    assert.ok(typeof MORPH_PATHS[key] === 'string' && MORPH_PATHS[key].startsWith('M'));
  }

  assert.equal(findNearestZone(ZONES[0].x + 20)?.id, 'sep-2025');
  assert.equal(findNearestZone(ZONES[4].x + 420), null);
  assert.equal(getActiveZoneIndex(0), 0);
  assert.equal(getActiveZoneIndex(5200), 4);

  const hit = checkCollectibleCollisions(390, 4, COLLECTIBLES, []);
  assert.deepEqual(hit, ['star-01']);
  assert.deepEqual(checkCollectibleCollisions(390, 4, COLLECTIBLES, ['star-01']), []);

  assert.equal(validateWishText('').ok, false);
  assert.deepEqual(validateWishText('  Nonton film  '), { ok: true, text: 'Nonton film' });
}

// 4. Zero em dashes in src/ and index.html (R-02)
function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full));
    else if (/\.(js|jsx|css|html|json)$/.test(entry.name)) results.push(full);
  }
  return results;
}

const filesToScan = [path.resolve('index.html'), ...walkFiles(path.resolve('src'))];
for (const file of filesToScan) {
  assert.equal(readFileSync(file, 'utf8').includes('\u2014'), false, `Em dash found in ${file}`);
}

// 5. Media dimensions verified (R-40)
const dims = JSON.parse(readFileSync(path.resolve('src/data/mediaDimensions.json'), 'utf8'));
const entries = Object.entries(dims);
for (const [filename, size] of entries) {
  assert.ok(existsSync(path.resolve('public/media', filename)));
  assert.ok(Number.isInteger(size.width) && size.width > 0);
  assert.ok(Number.isInteger(size.height) && size.height > 0);
}
assert.ok(existsSync(path.resolve('public/media/pottery-20260315.mp4')));

console.log(`Self-check passed: physics OK, 5 levels, 8 platforms, 15 stars, 10 props (2027), 0 em dashes across ${filesToScan.length} files, ${entries.length} images + video verified.`);
