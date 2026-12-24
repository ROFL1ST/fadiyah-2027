export const SCENES = [
  {
    id: 'scene-title',
    index: 0,
    shortLabel: 'Prolog',
    dateLabel: '21.12.2026',
    title: 'Blue Hour',
    hobbyTag: 'Pembuka',
    beatId: null,
  },
  {
    id: 'scene-focus',
    index: 1,
    shortLabel: 'Babak I',
    dateLabel: 'Sep 2025',
    title: 'Fokuskan Lensa',
    hobbyTag: 'Fotografi',
    beatId: 'focus',
  },
  {
    id: 'scene-book',
    index: 2,
    shortLabel: 'Babak II',
    dateLabel: 'Okt 2025',
    title: 'Rak Buku & Bilik Foto',
    hobbyTag: 'Membaca',
    beatId: 'booth',
  },
  {
    id: 'scene-cinema',
    index: 3,
    shortLabel: 'Babak III',
    dateLabel: '3 Des 2025',
    title: 'Bioskop Malam',
    hobbyTag: 'Film',
    beatId: 'cinema',
  },
  {
    id: 'scene-jakarta',
    index: 4,
    shortLabel: 'Babak IV',
    dateLabel: 'Jan hingga Mar 2026',
    title: 'Jendela Jakarta',
    hobbyTag: 'Perjalanan',
    beatId: null,
  },
  {
    id: 'scene-convergence',
    index: 5,
    shortLabel: 'Babak V',
    dateLabel: '21 Des 2026',
    title: 'Satukan Dua Cahaya',
    hobbyTag: 'Hari Jadian',
    beatId: 'letter',
  },
  {
    id: 'scene-newyear',
    index: 6,
    shortLabel: 'Epilog',
    dateLabel: '1 Jan 2027',
    title: 'New Game+ 2027',
    hobbyTag: 'Tahun Baru',
    beatId: 'lantern',
  },
];

export const TOTAL_INTERACTIVE_BEATS = SCENES.filter((s) => s.beatId).length;

export function getJourneyProgress(sceneIndex) {
  const maxIndex = 5;
  const clamped = Math.max(0, Math.min(maxIndex, Number(sceneIndex) || 0));
  return Math.round((clamped / maxIndex) * 100);
}

export function validateWishText(raw) {
  const text = String(raw || '').trim();
  if (text.length < 3) {
    return { ok: false, error: 'Tulis harapan minimal 3 karakter sebelum melepaskan lentera.' };
  }
  if (text.length > 160) {
    return { ok: false, error: 'Panjang harapan maksimal 160 karakter agar muat di lentera.' };
  }
  return { ok: true, text };
}
