export const WORLD_WIDTH = 5800;
export const FADIYAH_X = 5140;

export const ZONES = [
  {
    id: 'sep-2025',
    index: 0,
    x: 560,
    shortLabel: 'Level 1',
    dateLabel: 'Sep 2025',
    title: 'Taman Kaca & Kafe',
    hobbyTag: 'Fotografi',
    promptLabel: 'Fokuskan Lensa',
    morphShapeKey: 'lens',
    previewFile: '20250903_163202.jpg',
    description: 'Pantulan kaca pertama dan meja kue keju di pagi cerah September 2025.',
  },
  {
    id: 'okt-2025',
    index: 1,
    x: 1640,
    shortLabel: 'Level 2',
    dateLabel: 'Okt 2025',
    title: 'Toko Buku & Bilik Foto',
    hobbyTag: 'Membaca',
    promptLabel: 'Buka Studio',
    morphShapeKey: 'book',
    previewFile: '20251005_102621.jpg',
    description: 'Rak buku tinggi dan 4 Polaroid 10 Oktober yang bisa dilempar bebas.',
  },
  {
    id: 'des-2025',
    index: 2,
    x: 2740,
    shortLabel: 'Level 3',
    dateLabel: '3 Des 2025',
    title: 'Bioskop Malam',
    hobbyTag: 'Film',
    promptLabel: 'Sobek Tiket',
    morphShapeKey: 'film',
    previewFile: '20251203_122949.jpg',
    description: 'Tiket Ka Fadia dan pemutaran rekaman pottery di layar lebar.',
  },
  {
    id: 'mar-2026',
    index: 3,
    x: 3860,
    shortLabel: 'Level 4',
    dateLabel: 'Jan hingga Mar 2026',
    title: 'Pottery & Jakarta Malam',
    hobbyTag: 'Perjalanan',
    promptLabel: 'Galeri Jakarta',
    morphShapeKey: 'moon',
    previewFile: '20260315_182437.jpg',
    description: 'Studio tembikar, bus kuning Jakarta, dan 6 foto sore menuju malam.',
  },
  {
    id: 'des-2026',
    index: 4,
    x: 4980,
    shortLabel: 'Level 5',
    dateLabel: '21 Des 2026 & 2027',
    title: 'Pertemuan & Tahun Baru',
    hobbyTag: 'Hari Jadian',
    promptLabel: 'Surat & 2027',
    morphShapeKey: 'star',
    previewFile: 'IMG-20251010-WA0022.jpg',
    description: 'Fadiyah menunggu di bawah gerbang 21.12 bersama surat dan langit 2027.',
  },
];

export const SKY_BANNERS = [
  { id: 'ban-1', x: 560, kicker: 'BAB I · SEPTEMBER 2025', title: 'Taman Kaca & Kafe' },
  { id: 'ban-2', x: 1640, kicker: 'BAB II · OKTOBER 2025', title: 'Toko Buku & Bilik Foto' },
  { id: 'ban-3', x: 2740, kicker: 'BAB III · 3 DESEMBER 2025', title: 'Bioskop Malam' },
  { id: 'ban-4', x: 3860, kicker: 'BAB IV · JANUARI HINGGA MARET 2026', title: 'Pottery & Jakarta Malam' },
  { id: 'ban-5', x: 4980, kicker: 'FINALE · 21 DESEMBER 2026', title: 'Pertemuan & 2027' },
];

export const PLATFORMS = [
  { id: 'plat-1', x: 860, width: 170, height: 96, style: 'awning', label: 'Teras Kafe' },
  { id: 'plat-2', x: 1120, width: 160, height: 150, style: 'cloud', label: 'Awan Pagi' },
  { id: 'plat-3', x: 1940, width: 180, height: 102, style: 'books', label: 'Tumpukan Buku' },
  { id: 'plat-4', x: 2220, width: 160, height: 156, style: 'books', label: 'Rak Atas' },
  { id: 'plat-5', x: 3060, width: 185, height: 108, style: 'marquee', label: 'Balkon Bioskop' },
  { id: 'plat-6', x: 3360, width: 160, height: 160, style: 'cloud', label: 'Senja' },
  { id: 'plat-7', x: 4160, width: 210, height: 116, style: 'bus', label: 'Atap Bus' },
  { id: 'plat-8', x: 4480, width: 165, height: 152, style: 'cloud', label: 'Menuju 21.12' },
];

export const COLLECTIBLES = [
  { id: 'star-01', x: 390, y: 46 },
  { id: 'star-02', x: 710, y: 46 },
  { id: 'star-03', x: 860, y: 152 },
  { id: 'star-04', x: 1120, y: 206 },
  { id: 'star-05', x: 1410, y: 52 },
  { id: 'star-06', x: 1940, y: 158 },
  { id: 'star-07', x: 2220, y: 214 },
  { id: 'star-08', x: 2500, y: 50 },
  { id: 'star-09', x: 3060, y: 164 },
  { id: 'star-10', x: 3360, y: 216 },
  { id: 'star-11', x: 3630, y: 52 },
  { id: 'star-12', x: 4160, y: 172 },
  { id: 'star-13', x: 4480, y: 208 },
  { id: 'star-14', x: 4720, y: 54 },
  { id: 'star-15', x: 5260, y: 66 },
];

export const WORLD_PROPS = [
  { id: 'prop-cup', x: 760, kind: 'cup', label: 'Kopi' },
  { id: 'prop-book-1', x: 1440, kind: 'book', label: 'Novel' },
  { id: 'prop-book-2', x: 1495, kind: 'book', label: 'Komik' },
  { id: 'prop-popcorn', x: 2520, kind: 'popcorn', label: 'Popcorn' },
  { id: 'prop-vase-1', x: 3660, kind: 'vase', label: 'Pottery' },
  { id: 'prop-vase-2', x: 3720, kind: 'vase', label: 'Vas Biru' },
  { id: 'prop-2', x: 5320, kind: 'block', label: '2' },
  { id: 'prop-0', x: 5386, kind: 'block', label: '0' },
  { id: 'prop-2b', x: 5452, kind: 'block', label: '2' },
  { id: 'prop-7', x: 5518, kind: 'block', label: '7' },
];

export const MILEPOSTS = [
  { x: 560, label: 'Sep 2025' },
  { x: 1640, label: 'Okt 2025' },
  { x: 2740, label: '3 Des 2025' },
  { x: 3860, label: 'Mar 2026' },
  { x: 4980, label: '21 Des 2026' },
  { x: 5420, label: '2027' },
];

export const OBSTACLES = [
  { id: 'obs-puddle-1', x: 980, kind: 'puddle', label: 'Genangan Hujan', width: 64, height: 26 },
  { id: 'obs-clock-1', x: 1290, minX: 1210, maxX: 1370, speed: 68, kind: 'clock', label: 'Jam Penantian', width: 46, height: 48, stompable: true },
  { id: 'obs-paper-1', x: 2070, kind: 'papers', label: 'Tumpukan Ragu', width: 52, height: 46 },
  { id: 'obs-barrier-1', x: 3210, kind: 'barrier', label: 'Palang Macet', width: 66, height: 42 },
  { id: 'obs-cloud-1', x: 3510, minX: 3440, maxX: 3580, speed: 74, kind: 'cloud', label: 'Awan Gengsi', width: 52, height: 46, stompable: true },
  { id: 'obs-puddle-2', x: 4320, kind: 'puddle', label: 'Hujan Malam', width: 64, height: 26 },
];

export const BOSSES = [
  {
    id: 'mini-boss',
    tier: 'mini',
    name: 'Tuan Ragu',
    subtitle: 'Mini Bos · Penjaga Gerbang Bioskop',
    x: 2370,
    minX: 2290,
    maxX: 2440,
    arenaMinX: 2140,
    arenaMaxX: 2540,
    maxHp: 4,
    speed: 78,
    fireInterval: 2.25,
    telegraphDuration: 0.52,
    width: 84,
    height: 92,
    victoryText: 'Tuan Ragu kalah! Jalan ke Bioskop Malam terbuka.',
  },
  {
    id: 'big-boss',
    tier: 'big',
    name: 'Raja Waktu 1,5 Tahun',
    subtitle: 'Big Bos · Penjaga 21 Desember 2026',
    x: 4670,
    minX: 4570,
    maxX: 4760,
    arenaMinX: 4440,
    arenaMaxX: 4840,
    maxHp: 6,
    speed: 92,
    fireInterval: 1.85,
    telegraphDuration: 0.48,
    width: 108,
    height: 122,
    victoryText: 'Raja Waktu 1,5 Tahun takluk! Fadiyah menunggumu di 21.12!',
  },
];

export const MORPH_PATHS = {
  lens: 'M12,4 C16.4,4 20,7.6 20,12 C20,16.4 16.4,20 12,20 C7.6,20 4,16.4 4,12 C4,7.6 7.6,4 12,4 Z',
  book: 'M3,6 C6,4.5 9,4.5 12,6.5 C15,4.5 18,4.5 21,6 L21,18.5 C18,17 15,17 12,19 C9,17 6,17 3,18.5 Z',
  film: 'M3,6 L21,6 L21,18 L3,18 L3,6 Z',
  moon: 'M15.5,4 C10.8,4 7,7.8 7,12.5 C7,17.2 10.8,21 15.5,21 C17.1,21 18.6,20.5 19.9,19.7 C15.8,19.2 12.6,15.9 12.6,11.7 C12.6,8.2 14.9,5.2 18.1,4.2 C17.3,4.1 16.4,4 15.5,4 Z',
  star: 'M12,2.5 L14.8,9 L21.5,9.5 L16.3,14 L18,20.8 L12,17 L6,20.8 L7.7,14 L2.5,9.5 L9.2,9 Z',
};

export function findNearestZone(playerWorldX, maxDistance = 240) {
  let nearest = null;
  let bestDist = Infinity;
  for (const zone of ZONES) {
    const dist = Math.abs(zone.x - playerWorldX);
    if (dist <= maxDistance && dist < bestDist) {
      bestDist = dist;
      nearest = zone;
    }
  }
  return nearest;
}

export function getActiveZoneIndex(playerWorldX) {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (const zone of ZONES) {
    const dist = Math.abs(zone.x - playerWorldX);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = zone.index;
    }
  }
  return bestIdx;
}

export function checkCollectibleCollisions(
  playerWorldX,
  playerY,
  items,
  collectedIds,
  hitRadiusX = 58,
  hitRadiusY = 62
) {
  const collectedSet = new Set(collectedIds);
  const newlyCollected = [];
  for (const item of items) {
    if (collectedSet.has(item.id)) continue;
    const dx = Math.abs(item.x - playerWorldX);
    const dy = Math.abs(item.y - (playerY + 42));
    if (dx <= hitRadiusX && dy <= hitRadiusY) {
      newlyCollected.push(item.id);
    }
  }
  return newlyCollected;
}
