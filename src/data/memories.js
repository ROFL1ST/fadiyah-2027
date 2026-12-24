import dims from './mediaDimensions.json';

function photo(filename, meta) {
  const size = dims[filename];
  if (!size) {
    throw new Error(`Dimensi media tidak ditemukan untuk ${filename}`);
  }
  return {
    id: filename.replace(/\.[^.]+$/, ''),
    filename,
    src: `/media/${filename}`,
    width: size.width,
    height: size.height,
    orientation: size.width >= size.height ? 'landscape' : 'portrait',
    objectPosition: 'center 25%',
    ...meta,
  };
}

export const HERO_PHOTO = photo('IMG-20251010-WA0022.jpg', {
  dateLabel: '10 Oktober 2025',
  alt: 'Potret studio hangat bersama Fadiyah Feby Fahira yang tersenyum dan mengedipkan mata dengan pose dua jari',
  caption: 'Momen studio sederhana di Oktober 2025.',
  objectPosition: 'center 22%',
});

export const GALLERY_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'sep-oct-2025', label: 'Sep hingga Okt 2025' },
  { id: 'dec-jan-2026', label: 'Des 2025 hingga Jan 2026' },
  { id: 'pottery-jakarta', label: 'Pottery & Jakarta' },
];

export const GALLERY_ITEMS = [
  photo('20250903_163202.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '3 September 2025',
    title: 'Pantulan sore di kaca depan',
    caption: 'Berdiri berdampingan di depan dinding kaca yang memantulkan sore hari.',
    alt: 'Foto cermin berdua di depan pintu kaca dengan pantulan di langit-langit',
    objectPosition: 'center 32%',
  }),
  photo('cafe-20250911.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '11 September 2025',
    title: 'Duduk bersama kue keju',
    caption: 'Dua pasang mata melihat ke arah yang sama di meja kafe.',
    alt: 'Duduk berdampingan di kafe dengan sepotong kue keju di depan meja',
    objectPosition: 'center 25%',
  }),
  photo('20251005_102621.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '5 Oktober 2025',
    title: 'Di antara rak buku',
    caption: 'Pagi yang tenang menemani kamu memilih bacaan di depan deretan rak.',
    alt: 'Fadiyah berdiri menghadap rak buku yang penuh di toko buku',
    objectPosition: 'center 25%',
  }),
  photo('IMG-20251010-WA0022.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '10 Oktober 2025',
    title: 'Frame pertama',
    caption: 'Satu kedipan mata dan pose dua jari di bawah lampu dinding kuning.',
    alt: 'Potret studio berdua, Fadiyah mengedipkan mata dengan pose dua jari',
    objectPosition: 'center 22%',
  }),
  photo('IMG-20251010-WA0023.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '10 Oktober 2025',
    title: 'Senyum utuh ke kamera',
    caption: 'Frame berikutnya ketika tawa belum sempat hilang.',
    alt: 'Potret studio berdua sambil tersenyum dengan pose dua jari',
    objectPosition: 'center 22%',
  }),
  photo('IMG-20251010-WA0024.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '10 Oktober 2025',
    title: 'Punggung bertemu punggung',
    caption: 'Berpose seolah serius, padahal sama-sama menahan senyum.',
    alt: 'Berdiri bersandar punggung dengan tangan terlipat di studio',
    objectPosition: 'center 22%',
  }),
  photo('IMG-20251010-WA0025.jpg', {
    chapterId: 'sep-oct-2025',
    dateLabel: '10 Oktober 2025',
    title: 'Satu pose jahil',
    caption: 'Bagian paling jujur dari hari itu: saling mengganggu tepat saat jepretan.',
    alt: 'Pose jenaka berdua saat Fadiyah melirik ke samping',
    objectPosition: 'center 22%',
  }),
  photo('20251203_122949.jpg', {
    chapterId: 'dec-jan-2026',
    dateLabel: '3 Desember 2025',
    title: 'Sebelum lampu bioskop padam',
    caption: 'Layar bioskop sebelum menonton film bersama di awal Desember.',
    alt: 'Layar bioskop menampilkan surat lulus sensor film Agak Laen Menyala Pantiku',
    objectPosition: 'center 45%',
  }),
  photo('20251203_145605.jpg', {
    chapterId: 'dec-jan-2026',
    dateLabel: '3 Desember 2025',
    title: 'Struk dua donat kampoeng',
    caption: 'Tertulis nama Ka Fadia di kertas kecil yang rasanya sayang untuk dibuang.',
    alt: 'Kantong kertas berisi pesanan atas nama Ka Fadia untuk dua donat kampoeng',
    objectPosition: 'center 55%',
  }),
  photo('20260131_144027.jpg', {
    chapterId: 'dec-jan-2026',
    dateLabel: '31 Januari 2026',
    title: 'Makan siang dan jaket biru',
    caption: 'Akhir Januari dengan balutan motif biru yang selalu cocok untukmu.',
    alt: 'Fadiyah mengenakan jaket bermotif biru sedang makan di meja lesehan',
    objectPosition: 'center 35%',
  }),
  photo('20260131_153314.jpg', {
    chapterId: 'dec-jan-2026',
    dateLabel: '31 Januari 2026',
    title: 'Tamu berbulu abu-abu',
    caption: 'Seekor kucing yang santai berbaring di meja tepat di sebelah minuman kita.',
    alt: 'Kucing abu-abu tidur di atas meja kafe berwarna krem',
    objectPosition: 'center 50%',
  }),
  photo('20260131_153318.jpg', {
    chapterId: 'dec-jan-2026',
    dateLabel: '31 Januari 2026',
    title: 'Sudut santai di lantai kayu',
    caption: 'Sore yang tidak buru-buru, hanya duduk dekat dan banyak bercerita.',
    alt: 'Fadiyah duduk santai di atas lantai kayu mengenakan jaket bermotif biru',
    objectPosition: 'center 30%',
  }),
  photo('20260131_161705.jpg', {
    chapterId: 'dec-jan-2026',
    dateLabel: '31 Januari 2026',
    title: 'Di depan pintu berdaftar menu',
    caption: 'Potret dari samping sambil menunggu sore berubah menjadi malam.',
    alt: 'Potret samping Fadiyah berdiri di dekat pintu kayu dan poster donat',
    objectPosition: 'center 25%',
  }),
  photo('20260315_140624.jpg', {
    chapterId: 'pottery-jakarta',
    dateLabel: '15 Maret 2026',
    title: 'Dua pasang langkah di Jakarta',
    caption: 'Langkah siang di atas ubin batu sebelum melanjutkan rute hari itu.',
    alt: 'Dua pasang sepatu berdiri berdekatan di atas lantai batu',
    objectPosition: 'center 55%',
  }),
  photo('20260315_141246.jpg', {
    chapterId: 'pottery-jakarta',
    dateLabel: '15 Maret 2026',
    title: 'Di balik jendela bus siang',
    caption: 'Perjalanan memutari Jakarta dengan cahaya matahari jatuh di lengan.',
    alt: 'Potret dari belakang samping Fadiyah di dekat jendela bus di siang hari',
    objectPosition: 'center 30%',
  }),
  photo('20260315_182357.jpg', {
    chapterId: 'pottery-jakarta',
    dateLabel: '15 Maret 2026',
    title: 'Lampu kota mulai menyala',
    caption: 'Menjelang petang, jalanan luar mulai dipenuhi cahaya lampu.',
    alt: 'Potret samping Fadiyah di dalam bus dengan latar lampu kota saat senja',
    objectPosition: 'center 25%',
  }),
  photo('20260315_182437.jpg', {
    chapterId: 'pottery-jakarta',
    dateLabel: '15 Maret 2026',
    title: 'Pulang dengan senyum lebar',
    caption: 'Pegangan kuning di dalam bus jadi saksi betapa menyenangkannya hari itu.',
    alt: 'Swafoto berdua di dalam bus dengan pegangan kuning dan senyum hangat',
    objectPosition: 'center 28%',
  }),
  photo('20260315_182451.jpg', {
    chapterId: 'pottery-jakarta',
    dateLabel: '15 Maret 2026',
    title: 'Satu jepretan lagi sebelum turun',
    caption: 'Lelah setelah berkeliling seharian, tetapi wajahnya tetap ceria.',
    alt: 'Swafoto berdua di dalam bus sambil tersenyum ke kamera',
    objectPosition: 'center 28%',
  }),
  photo('20260315_182455.jpg', {
    chapterId: 'pottery-jakarta',
    dateLabel: '15 Maret 2026',
    title: 'Ekspresi penutup perjalanan',
    caption: 'Pose konyol yang menutup sesi pottery dan keliling Jakarta hari itu.',
    alt: 'Swafoto jenaka berdua di dalam bus dengan ekspresi lucu',
    objectPosition: 'center 28%',
  }),
];

const byFile = (filename) => GALLERY_ITEMS.find((item) => item.filename === filename);

export const MIRROR_PHOTO = byFile('20250903_163202.jpg');
export const CAFE_PHOTO = byFile('cafe-20250911.jpg');
export const BOOKSTORE_PHOTO = byFile('20251005_102621.jpg');
export const CINEMA_SCREEN_PHOTO = byFile('20251203_122949.jpg');
export const CINEMA_TICKET_PHOTO = byFile('20251203_145605.jpg');

export const STUDIO_FOUR_FRAMES = [
  byFile('IMG-20251010-WA0022.jpg'),
  byFile('IMG-20251010-WA0023.jpg'),
  byFile('IMG-20251010-WA0024.jpg'),
  byFile('IMG-20251010-WA0025.jpg'),
];

export const JAKARTA_WINDOW_PHOTOS = [
  byFile('20260131_144027.jpg'),
  byFile('20260131_153314.jpg'),
  byFile('20260315_140624.jpg'),
  byFile('20260315_141246.jpg'),
  byFile('20260315_182357.jpg'),
  byFile('20260315_182437.jpg'),
];

export const POTTERY_VIDEO = {
  src: '/media/pottery-20260315.mp4',
  poster: '/media/20260315_182437.jpg',
  dateLabel: '15 Maret 2026',
  title: 'Rekaman hari pottery & muter Jakarta',
  caption: 'Potongan video asli dari sesi pottery dan jalan-jalan sore di Jakarta.',
};

export const LETTER_META = {
  salutation: 'Untuk Fadiyah Feby Fahira,',
  date: '21 Desember 2026',
  sealText: '21·12',
  closing: 'Dengan penuh sabar dan syukur,',
  signature: 'Dari seseorang yang selalu memilihmu',
};

export const LETTER_PARAGRAPHS = [
  'Kalau melihat kembali setiap adegan dari September 2025 sampai hari ini, aku sadar perjalanan satu setengah tahun itu tersusun dari hal-hal sederhana yang tidak pernah terasa membosankan. Mulai dari pantulan kaca di awal September, menemanimu memilih buku di Oktober, menonton film sambil menyimpan struk dua donat kampoeng di Desember, sampai lelah yang terasa ringan setelah sesi pottery dan berkeliling Jakarta.',
  'Ada waktu ketika aku belajar untuk tidak terburu-buru, cukup hadir dengan tenang dan menjaga niat baik yang sama. Menunggu selama satu setengah tahun bukan tentang seberapa lama hari berjalan, melainkan tentang memastikan hatiku tetap menghormati langkahmu sampai kamu benar-benar yakin.',
  'Pada 21 Desember 2026, semua kesabaran dan doa itu menemukan rumahnya. Terima kasih sudah membuka pintu, sudah mau berjalan berdampingan, dan sudah membuat akhir tahun ini terasa jauh lebih hangat.',
  'Sebentar lagi kalender akan berganti ke 2027. Aku hanya ingin terus menemani cerita-ceritamu, bermain, menonton film, membaca banyak bab baru, merayakan warna biru kesukaanmu, dan mengumpulkan lebih banyak foto bersama kamu di tahun depan.',
];
