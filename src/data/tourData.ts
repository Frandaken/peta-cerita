export interface AudioLine {
  id: string;
  speaker: string;
  text: string;
  startSec: number;
  endSec: number;
}

export interface HistoricalSource {
  title: string;
  authorOrInstitution: string;
  yearOrArchive: string;
}

export interface StudentNote {
  extraFactTitle: string;
  extraFact: string;
  explorationQuestion: string;
  discussionPrompt: string;
}

export interface TourStop {
  id: number;
  code: string;
  accessionId: string;
  era: string;
  siteName: string;
  shortName: string;
  culturalThread: string;
  chapterTitle: string;
  subtitle: string;
  address: string;
  coordinates: { lat: number; lng: number };
  mapPosition: { x: number; y: number };
  walkFromPrev: string;
  walkMinutesFromPrev: number;
  audioDurationSec: number;
  audioDurationLabel: string;
  openingHook: string;
  etiquetteNote: string;
  audioLines: AudioLine[];
  cluePrompt: string;
  riddleQuestion: string;
  acceptedCodes: string[];
  canonicalCode: string;
  hints: [string, string];
  letterFragmentTitle: string;
  letterFragmentText: string;
  historicalSources: [HistoricalSource, HistoricalSource];
  studentMode: StudentNote;
  googleMapsUrl: string;
}

export const PITCH_INTRO_AUDIO: {
  title: string;
  subtitle: string;
  durationSec: number;
  durationLabel: string;
  lines: AudioLine[];
} = {
  title: 'Prolog 30 Detik: Surat yang Hilang dari Kota Udang',
  subtitle: 'Cuplikan pembuka untuk pengunjung & presentasi panggung',
  durationSec: 32,
  durationLabel: '00:32',
  lines: [
    {
      id: 'intro-1',
      speaker: 'Narator (Detektif Arsip)',
      text: 'Tahun 1924, di sebuah kapal dagang yang bersandar di Pelabuhan Cirebon, selembar surat bersampul tinta biru menghilang sebelum sempat dibaca penerimanya.',
      startSec: 0,
      endSec: 11,
    },
    {
      id: 'intro-2',
      speaker: 'Narator (Detektif Arsip)',
      text: 'Surat itu tidak menyimpan peta harta karun, melainkan rahasia mengapa empat budaya—Jawa, Sunda, Tionghoa, dan Eropa—bisa hidup berdampingan di kota pesisir ini.',
      startSec: 11,
      endSec: 22,
    },
    {
      id: 'intro-3',
      speaker: 'Narator (Detektif Arsip)',
      text: 'Kenakan earphone Anda, berjalanlah melalui lima titik bersejarah Cirebon, kumpulkan potongan kode rahasia, dan pecahkan misteri Kota Udang hari ini.',
      startSec: 22,
      endSec: 32,
    },
  ],
};

export const FINAL_MYSTERY = {
  title: 'Kunci Akhir: Isi Surat yang Hilang (1924)',
  prompt:
    'Keempat potongan surat dari Keraton Kasepuhan, Vihara Dewi Welas Asih, Gedung BAT, dan Pasar Kanoman bermuara pada satu nama kuno Cirebon yang berarti "campuran atau perjumpaan". Kata apakah yang menjadi kunci penutup surat tersebut?',
  acceptedAnswers: ['CARUBAN', 'CARUBAN NAGARI', 'SARUMBAN', 'PERJUMPAAN'],
  canonicalAnswer: 'CARUBAN',
  hint: 'Dengarkan kembali kesaksian pedagang di Pasar Kanoman (Titik 04) tentang asal nama Cirebon yang bermakna campuran berbagai suku dan budaya.',
  epilogueLines: [
    {
      id: 'epi-1',
      speaker: 'Suara Penulis Surat (1924)',
      text: 'Kepada siapa pun yang menemukan keempat fragmen ini di masa depan: ketahuilah bahwa kekuatan Cirebon bukan terletak pada tembok yang memisahkan, melainkan pada meja yang menyatukan.',
      startSec: 0,
      endSec: 13,
    },
    {
      id: 'epi-2',
      speaker: 'Suara Penulis Surat (1924)',
      text: 'Dari batu bata merah Keraton, porselen biru di Vihara, menara dagang Kota Tua, hingga aroma rempah dan rebon di Pasar Kanoman—semuanya adalah Caruban, perjumpaan yang saling menjaga.',
      startSec: 13,
      endSec: 27,
    },
    {
      id: 'epi-3',
      speaker: 'Narator (Detektif Arsip)',
      text: 'Selamat, Detektif Sejarah. Anda telah menuntaskan seluruh rute Peta Cerita dan menyatukan kembali Surat yang Hilang dari Kota Udang.',
      startSec: 27,
      endSec: 38,
    },
  ] as AudioLine[],
};

export const TOUR_STOPS: TourStop[] = [
  {
    id: 1,
    code: 'titik-1',
    accessionId: 'CRB-01 · 1430 M',
    era: 'Kesultanan Cirebon · Abad XV',
    siteName: 'Keraton Kasepuhan Cirebon',
    shortName: 'Keraton Kasepuhan',
    culturalThread: 'Jejak Kesultanan & Akulturasi Awal',
    chapterTitle: 'Segel Pakuwati yang Robek',
    subtitle: 'Awal misteri di gerbang bata merah tertua Cirebon',
    address: 'Jl. Kasepuhan No. 43, Kesepuhan, Lemahwungkuk, Kota Cirebon',
    coordinates: { lat: -6.7259, lng: 108.5711 },
    mapPosition: { x: 185, y: 318 },
    walkFromPrev: 'Titik awal perjalanan',
    walkMinutesFromPrev: 0,
    audioDurationSec: 165,
    audioDurationLabel: '02:45',
    openingHook:
      'Di depan gerbang bata merah Siti Inggil, seorang juru arsip tua meninggalkan amplop pertama dengan satu kata sandi yang terukir di sejarah istana tertua di sini.',
    etiquetteNote:
      'Berpakaian sopan, menjaga ketenangan di lingkungan keraton, dan ikuti jalur kunjungan resmi pengelola Keraton Kasepuhan.',
    audioLines: [
      {
        id: 's1-1',
        speaker: 'Narator',
        text: 'Selamat datang di Titik Pertama, Keraton Kasepuhan Cirebon. Berdirilah menghadap kompleks gerbang bata merah di depan Anda, lalu bayangkan suasana Cirebon lebih dari lima abad lalu.',
        startSec: 0,
        endSec: 20,
      },
      {
        id: 's1-2',
        speaker: 'Narator',
        text: 'Sebelum bangunan utama yang kita kenal sekarang berdiri megah, Pangeran Cakrabuana merintis sebuah pedukuhan dan keraton pertama di lahan ini sekitar tahun 1430 Masehi.',
        startSec: 20,
        endSec: 42,
      },
      {
        id: 's1-3',
        speaker: 'Juru Arsip (Kilas Balik 1924)',
        text: '“Jika surat ini terpecah, simpanlah fragmen pertama di tempat asal segala garis waktu Cirebon. Perhatikan piring-piring keramik biru putih yang tertanam rapi di dinding bata merah—itu tanda bahwa Cirebon sejak awal membuka pintu bagi dunia.”',
        startSec: 42,
        endSec: 74,
      },
      {
        id: 's1-4',
        speaker: 'Narator',
        text: 'Keraton mula-mula yang dibangun oleh Pangeran Cakrabuana itu dinamai Dalem Agung Pakuwati. Di sinilah pula Sunan Gunung Jati kemudian memusatkan syiar dan diplomasi maritim pesisir utara Jawa.',
        startSec: 74,
        endSec: 105,
      },
      {
        id: 's1-5',
        speaker: 'Narator',
        text: 'Perhatikan ukiran dan susunan bata tanpa semen di Siti Inggil: pengaruh arsitektur Majapahit, Islam pesisir, hingga ornamen Tionghoa menyatu dalam satu halaman.',
        startSec: 105,
        endSec: 135,
      },
      {
        id: 's1-6',
        speaker: 'Petunjuk Misteri',
        text: 'Untuk membuka jalan menuju Titik Kedua, masukkan nama keraton pertama yang dirintis Pangeran Cakrabuana: satu kata yang tertulis pada segel robek itu—Pakuwati.',
        startSec: 135,
        endSec: 165,
      },
    ],
    cluePrompt: 'Perhatikan nama bangunan keraton mula-mula yang disebut dalam rekaman audio.',
    riddleQuestion: 'Apa nama keraton pertama (Dalem Agung ...) yang menjadi cikal bakal Keraton Kasepuhan?',
    acceptedCodes: ['PAKUWATI', 'DALEM AGUNG PAKUWATI', 'PAKUNGWATI', 'DALEM AGUNG PAKUNGWATI'],
    canonicalCode: 'PAKUWATI',
    hints: [
      'Namanya terdiri dari 8 huruf dan berawalan "PAKU...", disebut pada menit 01:14 dalam cerita.',
      'Jawabannya adalah PAKUWATI (atau PAKUNGWATI). Ketik kata tersebut untuk membuka fragmen pertama.',
    ],
    letterFragmentTitle: 'Fragmen I — Dari Pintu Gerbang Bata Merah',
    letterFragmentText:
      '“Segala perjumpaan bermula dari sebuah halaman terbuka. Di dinding Dalem Agung, porselen dari seberang lautan tidak dianggap asing, melainkan ditanam menjadi bagian dari rumah sendiri.”',
    historicalSources: [
      {
        title: 'Babad Cirebon & Dokumentasi Sejarah Keraton Kasepuhan',
        authorOrInstitution: 'Badan Pengelola Keraton Kasepuhan Cirebon',
        yearOrArchive: 'Arsip Kuratorial Situs · Verifikasi Lokal',
      },
      {
        title: 'Cirebon sebagai Bandar Jalur Sutra: Kumpulan Makalah Diskusi Ilmiah',
        authorOrInstitution: 'Departemen Pendidikan dan Kebudayaan RI',
        yearOrArchive: '1997 · Tinjauan Sejarah Maritim',
      },
    ],
    studentMode: {
      extraFactTitle: 'Fakta Tambahan: Piring Keramik di Dinding Keraton',
      extraFact:
        'Piring-piring porselen dari Tiongkok (Dinasti Ming dan Qing) serta keramik Eropa yang terpasang di dinding Keraton Kasepuhan menjadi bukti nyata kuatnya jaringan perdagangan laut Cirebon sejak abad ke-15 hingga ke-17.',
      explorationQuestion:
        'Mengapa unsur arsitektur Hindu-Majapahit (gerbang Candi Bentar), Islam, dan Tionghoa bisa ditemukan bersamaan di kompleks Keraton Kasepuhan?',
      discussionPrompt:
        'Diskusikan bersama kelompok: bagaimana akulturasi budaya membantu kota pelabuhan seperti Cirebon berkembang lebih cepat?',
    },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Keraton+Kasepuhan+Cirebon',
  },
  {
    id: 2,
    code: 'titik-2',
    accessionId: 'CRB-02 · 1595 M',
    era: 'Jejak Pesisir Tionghoa · Akhir Abad XVI',
    siteName: 'Vihara Dewi Welas Asih (Klenteng Tiao Kak Sie)',
    shortName: 'Vihara Dewi Welas Asih',
    culturalThread: 'Jejak Budaya Tionghoa & Diplomasi Pesisir',
    chapterTitle: 'Porselen Biru di Balik Dupa',
    subtitle: 'Petunjuk kedua dari rumah ibadah tertua di kawasan pelabuhan',
    address: 'Jl. Kantor No. 2, Panjunan, Lemahwungkuk, Kota Cirebon',
    coordinates: { lat: -6.7196, lng: 108.5707 },
    mapPosition: { x: 256, y: 230 },
    walkFromPrev: '±650 m dari Keraton Kasepuhan',
    walkMinutesFromPrev: 8,
    audioDurationSec: 190,
    audioDurationLabel: '03:10',
    openingHook:
      'Berjalan ke arah utara menuju kawasan pelabuhan, aroma dupa dan atap melengkung berwarna merah tua menuntun Anda pada kisah ikatan keluarga antara keraton dan pelaut Tiongkok.',
    etiquetteNote:
      'Hormati umat yang sedang beribadah. Dengarkan audio menggunakan earphone dari pelataran luar dan tidak memotret area altar tanpa izin pengelola vihara.',
    audioLines: [
      {
        id: 's2-1',
        speaker: 'Narator',
        text: 'Anda telah tiba di Titik Kedua: Vihara Dewi Welas Asih, yang sejak lama dikenal sebagai Klenteng Tiao Kak Sie. Bangunan ini berdiri sejak tahun 1595 dan menjadi salah satu klenteng tertua di Nusantara.',
        startSec: 0,
        endSec: 25,
      },
      {
        id: 's2-2',
        speaker: 'Narator',
        text: 'Lokasinya yang hanya sepelemparan batu dari pelabuhan lama bukan kebetulan. Para pelaut dan saudagar dari Tiongkok singgah di sini untuk mengucap syukur atas keselamatan pelayaran.',
        startSec: 25,
        endSec: 52,
      },
      {
        id: 's2-3',
        speaker: 'Suara Arsip (Catatan Saudagar 1924)',
        text: '“Di kota ini, kisah cinta dan persahabatan ikut membentuk motif batik hingga keramik dinding. Ingatlah nama putri bangsawan Tiongkok yang dipersunting Sunan Gunung Jati—ia membawa guci, porselen, dan kisah persaudaraan yang tak pernah padam.”',
        startSec: 52,
        endSec: 92,
      },
      {
        id: 's2-4',
        speaker: 'Narator',
        text: 'Dialah Putri Ong Tien Nio. Pengaruh budaya yang dibawanya terasa sampai hari ini, dari ornamen awan Mega Mendung pada batik Cirebon hingga tata warna merah-biru di bangunan pesisir.',
        startSec: 92,
        endSec: 128,
      },
      {
        id: 's2-5',
        speaker: 'Narator',
        text: 'Di halaman vihara ini, surat tahun 1924 itu pernah singgah untuk disalin sebelum dibawa menuju gedung perkantoran kolonial di ujung jalan.',
        startSec: 128,
        endSec: 158,
      },
      {
        id: 's2-6',
        speaker: 'Petunjuk Misteri',
        text: 'Siapakah nama putri dari Tiongkok yang kisahnya melambangkan ikatan budaya Tionghoa dan Kesultanan Cirebon? Masukkan dua kata nama depannya untuk membuka Titik Ketiga.',
        startSec: 158,
        endSec: 190,
      },
    ],
    cluePrompt: 'Dengarkan nama tokoh putri Tiongkok yang menjadi simbol akulturasi Cirebon.',
    riddleQuestion: 'Siapa nama putri bangsawan Tiongkok yang menikah dengan Sunan Gunung Jati?',
    acceptedCodes: ['ONG TIEN', 'ONGTIEN', 'ONG TIEN NIO', 'ONGTIENNIO', 'PUTRI ONG TIEN'],
    canonicalCode: 'ONG TIEN',
    hints: [
      'Namanya terdiri dari dua kata pendek (3 huruf dan 4 huruf), disebut sekitar menit 01:35.',
      'Jawabannya adalah ONG TIEN (atau ONG TIEN NIO).',
    ],
    letterFragmentTitle: 'Fragmen II — Di Balik Kepulan Dupa Pelabuhan',
    letterFragmentText:
      '“Ketika kapal berlabuh membawa teh, sutra, dan porselen, yang tertinggal di darat bukan sekadar barang dagangan, melainkan bahasa, resep dapur, dan awan biru Mega Mendung.”',
    historicalSources: [
      {
        title: 'Sejarah Klenteng Tiao Kak Sie / Vihara Dewi Welas Asih Cirebon',
        authorOrInstitution: 'Pengurus Yayasan Vihara Dewi Welas Asih & Balai Pelestarian Cagar Budaya',
        yearOrArchive: 'Data Cagar Budaya Kota Cirebon',
      },
      {
        title: 'Sejarah Cirebon dan Peran Komunitas Tionghoa Pesisir',
        authorOrInstitution: 'Sulendraningrat, P.S. · Babad Tanah Sunda',
        yearOrArchive: '1985 · Edisi Rujukan Sejarah Daerah',
      },
    ],
    studentMode: {
      extraFactTitle: 'Fakta Tambahan: Makna "Tiao Kak Sie"',
      extraFact:
        'Nama Tiao Kak Sie secara harfiah sering dimaknai sebagai tempat untuk mencapai kesadaran atau pencerahan. Pada masa lalu, kawasan sekitar vihara juga menjadi pusat interaksi pelaut lintas etnis sebelum masuk ke kota.',
      explorationQuestion:
        'Bagaimana motif Batik Mega Mendung Cirebon memperlihatkan pertemuan estetika Tiongkok dan nilai filosofis lokal?',
      discussionPrompt:
        'Amati warna dan ukiran di sekitar kawasan Jl. Kantor: unsur visual apa saja yang langsung mudah dikenali?',
    },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Vihara+Dewi+Welas+Asih+Cirebon',
  },
  {
    id: 3,
    code: 'titik-3',
    accessionId: 'CRB-03 · 1924 M',
    era: 'Masa Kolonial & Kota Tua · Awal Abad XX',
    siteName: 'Kawasan Kota Tua: Gedung BAT & Gereja Tua Cirebon',
    shortName: 'Gedung BAT & Kota Tua',
    culturalThread: 'Jejak Arsitektur Kolonial & Perdagangan Modern',
    chapterTitle: 'Telegram Tengah Malam di Kota Pelabuhan',
    subtitle: 'Menara putih Art Deco di simpang perdagangan kolonial',
    address: 'Jl. Pasuketan No. 1, Lemahwungkuk, Kota Cirebon',
    coordinates: { lat: -6.7179, lng: 108.5698 },
    mapPosition: { x: 355, y: 185 },
    walkFromPrev: '±400 m dari Vihara Dewi Welas Asih',
    walkMinutesFromPrev: 5,
    audioDurationSec: 175,
    audioDurationLabel: '02:55',
    openingHook:
      'Hanya lima menit berjalan kaki dari vihara, lanskap tiba-tiba berubah menjadi fasad putih megah bergaya Art Deco. Di sinilah telegram tentang surat yang hilang pertama kali dicatat.',
    etiquetteNote:
      'Kawasan Jl. Pasuketan memiliki arus kendaraan aktif. Berdirilah di area trotoar yang aman saat memindai QR dan mendengarkan cerita.',
    audioLines: [
      {
        id: 's3-1',
        speaker: 'Narator',
        text: 'Selamat datang di Titik Ketiga: Kawasan Kota Tua Cirebon, tepat di depan Gedung British American Tobacco—atau yang akrab disebut Gedung BAT—tidak jauh dari kompleks gereja tua di kawasan Yos Sudarso dan Pasuketan.',
        startSec: 0,
        endSec: 26,
      },
      {
        id: 's3-2',
        speaker: 'Narator',
        text: 'Lihatlah garis vertikal tegas dan dinding putih bersih bangunan di hadapan Anda. Gedung ini direnovasi besar-besaran oleh biro arsitek ternama F.D. Cuypers dan Hulswit, lalu resmi dibuka pada tahun 1924.',
        startSec: 26,
        endSec: 56,
      },
      {
        id: 's3-3',
        speaker: 'Petugas Telegraf (Kilas Balik 1924)',
        text: '“Malam peresmian tahun 1924 itu, pelabuhan dipenuhi kapal pengangkut gula, kopi, dan tembakau. Seorang juru tulis lokal berlari dari kantor dagang membawa amplop biru, lalu menitipkan salinan kodenya kepada seorang pedagang rempah di pasar selatan.”',
        startSec: 56,
        endSec: 96,
      },
      {
        id: 's3-4',
        speaker: 'Narator',
        text: 'Pada masa kolonial Hindia Belanda, Cirebon bukan kota kecil yang sunyi. Pelabuhannya terhubung dengan jalur kereta api dan perkebunan pedalaman, menjadikan kawasan Kota Tua sebagai wajah modernisasi abad ke-20.',
        startSec: 96,
        endSec: 132,
      },
      {
        id: 's3-5',
        speaker: 'Narator',
        text: 'Menariknya, hanya beberapa ratus meter dari gedung Eropa ini, denyut pasar tradisional dan keraton tetap berdetak berdampingan.',
        startSec: 132,
        endSec: 152,
      },
      {
        id: 's3-6',
        speaker: 'Petunjuk Misteri',
        text: 'Untuk melacak jejak juru tulis menuju Titik Keempat, masukkan empat digit tahun peresmian Gedung BAT yang juga menjadi tahun hilangnya surat misterius itu.',
        startSec: 152,
        endSec: 175,
      },
    ],
    cluePrompt: 'Perhatikan empat angka tahun yang terikat erat dengan peresmian Gedung BAT dan surat misterius.',
    riddleQuestion: 'Pada tahun berapa Gedung BAT Cirebon resmi dibuka (dan surat dalam misteri ini ditulis)?',
    acceptedCodes: ['1924', 'TAHUN 1924'],
    canonicalCode: '1924',
    hints: [
      'Jawabannya berupa empat angka tahun di dekade 1920-an.',
      'Masukkan angka 1924 untuk membuka fragmen ketiga dan petunjuk menuju Pasar Kanoman.',
    ],
    letterFragmentTitle: 'Fragmen III — Dari Meja Telegraf Kota Tua',
    letterFragmentText:
      '“Gedung-gedung tinggi boleh berganti bendera dan bahasa niaga, tetapi denyut kota selalu bertahan di tangan warga biasa yang menyapa satu sama lain setiap pagi di pasar.”',
    historicalSources: [
      {
        title: 'Inventarisasi Bangunan Cagar Budaya Kawasan Kota Tua Cirebon (Gedung BAT)',
        authorOrInstitution: 'Dinas Kebudayaan dan Pariwisata Kota Cirebon',
        yearOrArchive: '2021 · Katalog Cagar Budaya',
      },
      {
        title: 'Arsitektur Kolonial di Kota-Kota Pelabuhan Pesisir Utara Jawa',
        authorOrInstitution: 'Handinoto · Kajian Sejarah Arsitektur',
        yearOrArchive: '2010 · Rujukan Akademik',
      },
    ],
    studentMode: {
      extraFactTitle: 'Fakta Tambahan: Gaya Art Deco Tropis',
      extraFact:
        'Gedung BAT dirancang dengan jendela tinggi, kanopi lebar, dan ventilasi silang agar tetap sejuk di iklim pesisir Cirebon yang panas tanpa bergantung pada pendingin udara modern.',
      explorationQuestion:
        'Mengapa gedung-gedung perkantoran kolonial di Cirebon dibangun berdekatan dengan pelabuhan dan stasiun kereta api?',
      discussionPrompt:
        'Bandingkan bahan bangunan dan bentuk atap Gedung BAT dengan Keraton Kasepuhan yang baru saja Anda kunjungi.',
    },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gedung+BAT+Cirebon',
  },
  {
    id: 4,
    code: 'titik-4',
    accessionId: 'CRB-04 · ABAD XVII',
    era: 'Denyut Ekonomi Warga · Tradisi Pesisir',
    siteName: 'Pasar Kanoman',
    shortName: 'Pasar Kanoman',
    culturalThread: 'Saksi Hidup Pedagang & Asal Nama Kota Udang',
    chapterTitle: 'Bisikan Saksi Hidup di Lorong Rempah',
    subtitle: 'Kesaksian pedagang pasar tua di gerbang Keraton Kanoman',
    address: 'Jl. Kanoman, Lemahwungkuk, Kota Cirebon',
    coordinates: { lat: -6.7224, lng: 108.5679 },
    mapPosition: { x: 145, y: 215 },
    walkFromPrev: '±700 m dari Gedung BAT',
    walkMinutesFromPrev: 9,
    audioDurationSec: 185,
    audioDurationLabel: '03:05',
    openingHook:
      'Masuki riuh lorong pasar yang langsung berhadapan dengan kawasan Keraton Kanoman. Di antara aroma terasi udang dan rempah, seorang saksi hidup menyimpan petunjuk paling jujur.',
    etiquetteNote:
      'Pasar Kanoman ramai di pagi hingga siang hari. Jaga barang bawaan, berjalan di sisi jalan yang aman, dan sempatkan menyapa atau mendukung pedagang kuliner lokal jika berhenti sejenak.',
    audioLines: [
      {
        id: 's4-1',
        speaker: 'Narator',
        text: 'Anda sampai di Titik Keempat: Pasar Kanoman. Pasar ini sudah menjadi jantung perniagaan rakyat Cirebon selama ratusan tahun, tepat di depan jalur menuju Keraton Kanoman.',
        startSec: 0,
        endSec: 24,
      },
      {
        id: 's4-2',
        speaker: 'Narator',
        text: 'Jika tiga titik sebelumnya bercerita lewat batu bata, ukiran, dan beton kolonial, maka di sinilah sejarah berbicara lewat suara manusia, aroma bumbu, dan piring-piring kuliner khas Cirebon.',
        startSec: 24,
        endSec: 54,
      },
      {
        id: 's4-3',
        speaker: 'Saksi Hidup (Pedagang Generasi Ketiga)',
        text: '“Nenek saya dulu pernah bercerita soal amplop biru dari pegawai pelabuhan tahun 1924. Kata beliau, kalau mau tahu isi surat itu, cukup lihat dagangan paling khas di pasar ini: udang kecil bernama rebon.”',
        startSec: 54,
        endSec: 94,
      },
      {
        id: 's4-4',
        speaker: 'Saksi Hidup (Pedagang Generasi Ketiga)',
        text: '“Dari air olahan rebon—Ci-Rebon—lahirlah nama kota kami dan julukan Kota Udang. Orang tua dulu juga menyebut kota ini Caruban, artinya campuran: karena di pasar ini orang Jawa, Sunda, Tionghoa, Arab, dan pendatang bertransaksi sebagai tetangga.”',
        startSec: 94,
        endSec: 138,
      },
      {
        id: 's4-5',
        speaker: 'Narator',
        text: 'Catat baik-baik dua kata yang baru saja Anda dengar dari pedagang pasar itu: rebon dan Caruban. Keduanya saling terhubung dalam kunci penutup di pelabuhan lama.',
        startSec: 138,
        endSec: 162,
      },
      {
        id: 's4-6',
        speaker: 'Petunjuk Misteri',
        text: 'Untuk membuka perjalanan menuju Titik Terakhir di Pelabuhan Lama, masukkan nama udang kecil khas Cirebon yang menjadi bahan utama terasi dan asal julukan Kota Udang.',
        startSec: 162,
        endSec: 185,
      },
    ],
    cluePrompt: 'Ingat nama jenis udang kecil khas Cirebon yang disebut oleh pedagang pasar.',
    riddleQuestion: 'Apa nama udang kecil khas pesisir Cirebon yang menjadi bahan terasi dan cikal bakal julukan Kota Udang?',
    acceptedCodes: ['REBON', 'UDANG REBON'],
    canonicalCode: 'REBON',
    hints: [
      'Kata ini terdiri dari 5 huruf dan juga menjadi bagian dari etimologi populer nama "Ci-rebon".',
      'Jawabannya adalah REBON. Ketik REBON untuk membuka Titik Kelima.',
    ],
    letterFragmentTitle: 'Fragmen IV — Catatan dari Lorong Rempah',
    letterFragmentText:
      '“Sejarah tidak hanya hidup di lemari kaca. Ia bernapas dalam rebon yang dijemur di pesisir, tawar-menawar yang ramah, dan bahasa campuran warga Caruban.”',
    historicalSources: [
      {
        title: 'Toponimi dan Sejarah Sosial Pasar Kanoman Cirebon',
        authorOrInstitution: 'Tim Peneliti Sejarah Lokal Cirebon & Disbudpar',
        yearOrArchive: '2019 · Dokumentasi Budaya Pesisir',
      },
      {
        title: 'Caruban Nagari: Asal-Usul Nama dan Identitas Multikultural Cirebon',
        authorOrInstitution: 'Atja · Naskah Purwaka Caruban Nagari',
        yearOrArchive: '1986 · Suntingan Filologi',
      },
    ],
    studentMode: {
      extraFactTitle: 'Fakta Tambahan: Dua Makna Nama Cirebon',
      extraFact:
        'Dalam kajian sejarah, nama Cirebon sering dikaitkan dengan dua sumber: "Caruban" (campuran berbagai suku dan agama yang tinggal bersama) serta "Cai Rebon" (air olahan udang rebon/terasi yang dibuat oleh Ki Danusela dan Pangeran Cakrabuana).',
      explorationQuestion:
        'Mengapa pasar tradisional seperti Pasar Kanoman penting untuk memahami sejarah sebuah kota, selain keraton atau gedung pemerintahan?',
      discussionPrompt:
        'Tanyakan atau amati satu kuliner khas Cirebon di sekitar Pasar Kanoman (seperti empal gentong, docang, atau nasi jamblang) dan catat bahan lokalnya.',
    },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pasar+Kanoman+Cirebon',
  },
  {
    id: 5,
    code: 'titik-5',
    accessionId: 'CRB-05 · ABAD XV–XX',
    era: 'Bandar Maritim Pesisir Utara · Titik Penutup',
    siteName: 'Pelabuhan Lama Cirebon (Kawasan Muara Jati)',
    shortName: 'Pelabuhan Lama Cirebon',
    culturalThread: 'Kunci Jawaban & Simpul Maritim Nusantara',
    chapterTitle: 'Surat yang Hilang dari Kota Udang',
    subtitle: 'Menyatukan empat fragmen di tepi pelabuhan bersejarah',
    address: 'Jl. Perniagaan / Kawasan Pelabuhan Cirebon, Lemahwungkuk, Kota Cirebon',
    coordinates: { lat: -6.7151, lng: 108.5736 },
    mapPosition: { x: 468, y: 122 },
    walkFromPrev: '±650 m dari Pasar Kanoman',
    walkMinutesFromPrev: 8,
    audioDurationSec: 210,
    audioDurationLabel: '03:30',
    openingHook:
      'Angin Laut Jawa menyambut Anda di titik terakhir. Di tepi pelabuhan tempat kapal-kapal dari berbagai penjuru dunia dahulu bersandar, keempat fragmen surat kini siap disatukan.',
    etiquetteNote:
      'Berhenti di area publik yang aman di sekitar gerbang kawasan pelabuhan atau alun-alun pesisir. Hindari memasuki area bongkar muat aktif.',
    audioLines: [
      {
        id: 's5-1',
        speaker: 'Narator',
        text: 'Selamat datang di Titik Kelima sekaligus titik penutup perjalanan kita: kawasan Pelabuhan Lama Cirebon, yang dalam catatan sejarah tua dikenal sebagai Bandar Muara Jati.',
        startSec: 0,
        endSec: 24,
      },
      {
        id: 's5-2',
        speaker: 'Narator',
        text: 'Dari pelabuhan inilah seluruh rangkaian kisah yang baru saja Anda lewati bermula. Tanpa dermaga ini, porselen Tiongkok tidak akan menghiasi dinding Keraton Kasepuhan, Vihara Dewi Welas Asih tidak akan berdiri di tepi jalan pelabuhan, dan Gedung BAT tidak akan dibangun di Kota Tua.',
        startSec: 24,
        endSec: 64,
      },
      {
        id: 's5-3',
        speaker: 'Narator',
        text: 'Sekarang, buka kembali keempat fragmen surat yang telah Anda kumpulkan sepanjang perjalanan dua koma empat kilometer ini.',
        startSec: 64,
        endSec: 88,
      },
      {
        id: 's5-4',
        speaker: 'Suara Arsip (1924)',
        text: '“Pertama, halaman terbuka di Pakuwati. Kedua, persaudaraan budaya lewat Ong Tien. Ketiga, denyut niaga tahun 1924. Keempat, aroma rebon di lorong Pasar Kanoman.”',
        startSec: 88,
        endSec: 125,
      },
      {
        id: 's5-5',
        speaker: 'Narator',
        text: 'Keempat jejak itu membuktikan bahwa surat yang hilang tahun 1924 sebenarnya bukan catatan rahasia kekayaan, melainkan pesan pengingat tentang jati diri Cirebon yang sesungguhnya.',
        startSec: 125,
        endSec: 162,
      },
      {
        id: 's5-6',
        speaker: 'Petunjuk Akhir',
        text: 'Kini saatnya memecahkan misteri terakhir: masukkan satu kata kuno nama Cirebon yang berarti "campuran atau perjumpaan banyak budaya" untuk membuka epilog dan menyelesaikan tur Anda.',
        startSec: 162,
        endSec: 210,
      },
    ],
    cluePrompt: 'Gabungkan seluruh fragmen yang terkumpul dan jawab kunci penutup misteri di bawah ini.',
    riddleQuestion:
      'Satu kata kuno nama Cirebon yang berarti "campuran / perjumpaan budaya" dan menyatukan keempat titik sebelumnya adalah...',
    acceptedCodes: ['CARUBAN', 'CARUBAN NAGARI', 'SARUMBAN', 'PERJUMPAAN'],
    canonicalCode: 'CARUBAN',
    hints: [
      'Kata ini terdiri dari 7 huruf, berawalan "CARU...", dan disebut oleh pedagang di Pasar Kanoman serta naskah Purwaka Caruban Nagari.',
      'Jawabannya adalah CARUBAN. Ketik CARUBAN untuk membuka epilog Surat yang Hilang!',
    ],
    letterFragmentTitle: 'Kunci Penutup — Bandar Muara Jati',
    letterFragmentText:
      '“Cirebon lahir sebagai Caruban: pelabuhan tempat berbagai layar berlabuh, berbagai cerita bertukar tempat, dan sejarah tetap hidup selama kita mau berjalan dan mendengarkan.”',
    historicalSources: [
      {
        title: 'Pelabuhan Muara Jati dan Jaringan Niaga Maritim Nusantara Abad XV–XVII',
        authorOrInstitution: 'Arsip Sejarah Maritim & Tome Pires (Suma Oriental)',
        yearOrArchive: '1515 / Edisi Kajian Modern',
      },
      {
        title: 'Sejarah Pelabuhan Cirebon pada Masa Hindia Belanda',
        authorOrInstitution: 'PT Pelabuhan Indonesia & Arsip Nasional RI',
        yearOrArchive: 'Dokumentasi Sejarah Pelabuhan',
      },
    ],
    studentMode: {
      extraFactTitle: 'Fakta Tambahan: Catatan Tome Pires (1515)',
      extraFact:
        'Penjelajah Portugis Tome Pires dalam kitab Suma Oriental mencatat Cirebon (Cheroboam) pada awal abad ke-16 sebagai bandar dagang yang ramai mengekspor beras, hasil bumi, dan produk laut ke berbagai pelabuhan di Nusantara.',
      explorationQuestion:
        'Setelah melewati kelima titik hari ini, jejak budaya mana yang paling mengejutkan bagi Anda dan mengapa?',
      discussionPrompt:
        'Tulis satu paragraf singkat: bagaimana cara generasi muda menjaga kawasan cagar budaya agar tetap hidup dan berdampak bagi ekonomi warga sekitar?',
    },
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pelabuhan+Cirebon',
  },
];

export const ROUTE_SUMMARY = {
  routeTitle: 'Surat yang Hilang dari Kota Udang',
  city: 'Kawasan Kota Tua & Keraton, Cirebon',
  totalStops: 5,
  totalDistanceLabel: '±2,4 km',
  estimatedDurationLabel: '45–60 menit',
  recommendedHours: '08.00 – 16.30 WIB (Siang hari)',
};
