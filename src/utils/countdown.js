export const ANNIVERSARY_ISO = '2026-12-21T00:00:00+07:00';
export const NEW_YEAR_2027_ISO = '2027-01-01T00:00:00+07:00';

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

function splitDuration(ms) {
  const safe = Math.max(0, Math.floor(ms));
  const days = Math.floor(safe / MS_PER_DAY);
  const hours = Math.floor((safe % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((safe % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((safe % MS_PER_MINUTE) / MS_PER_SECOND);
  return { days, hours, minutes, seconds };
}

export function getTimeBreakdown(nowMs = Date.now()) {
  const anniversaryMs = Date.parse(ANNIVERSARY_ISO);
  const newYearMs = Date.parse(NEW_YEAR_2027_ISO);

  const elapsedMs = nowMs - anniversaryMs;
  const remainingMs = newYearMs - nowMs;

  return {
    isAnniversaryReached: elapsedMs >= 0,
    elapsedSinceAnniversary: splitDuration(elapsedMs),
    isNewYear: remainingMs <= 0,
    untilNewYear2027: splitDuration(remainingMs),
  };
}

export function padTwo(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
