// GANTI ASET DI SINI
// 1. taruh file barumu di folder assets
// 2. ubah nama file di sebelah kanan (yang kiri jangan diubah)
const ASET = {
  'latar': 'assets/latar.jpg',
  'kotak-surat': 'assets/kotak-surat.png',
  'kertas-surat': 'assets/kertas-surat.png',
  'segel': 'assets/segel.svg',
  'pita-surat': 'assets/pita-surat.png',
  'panah': 'assets/panah.svg',
  'ornamen-atas': 'assets/ornamen-atas.png',
  'foto-1': 'assets/foto-1.png',
  'pita-foto': 'assets/pita-foto.png',
  'foto-2': 'assets/foto-2.png',
  'foto-3': 'assets/foto-3.png',
  'jingle-bell': 'assets/jingle-bell.png',
  'pohon': 'assets/pohon.png',
  'ornamen-bawah': 'assets/ornamen-bawah.png',
  'musik': 'assets/Justin Bieber - Mistletoe.mp3',
  'kepala-shane': 'assets/shane.png',
  'kepala-jeremy-1': 'assets/jeremy.png',
  'kepala-juwi': 'assets/juwi.png',
  'kepala-abeyie': 'assets/abeyie.png',
  'kepala-garren': 'assets/garren.png',
  'kepala-jeremiah': 'assets/jeremiah.png',
  'kepala-jeremy-2': 'assets/savia.png',
  'kepala-mori': 'assets/mori.png',
};

// pasang ke halaman
document.querySelectorAll('[data-aset]').forEach(e => e.src = ASET[e.dataset.aset]);
document.body.style.setProperty('--latar', `url("${ASET.latar}")`);