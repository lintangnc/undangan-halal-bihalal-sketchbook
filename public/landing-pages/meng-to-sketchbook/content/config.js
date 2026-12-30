/**
 * KONFIGURASI UTAMA UNDANGAN HALAL BIHALAL
 * Edit header, tanggal, jam, lokasi, alamat, dan tautan Google Maps di sini.
 */
export const EVENT_CONFIG = {
  // Teks di Header atas
  headerTitle: "Halal Bihalal",
  headerSubtitle: "1448 H · Silaturahmi",

  // Judul utama acara & info waktu
  eventTitle: "Halal Bihalal",
  hijriLabel: "Syawal 1448 H · Silaturahmi & Maaf Lahir Batin",
  dateIso: "2027-03-27T10:00:00+07:00",
  dateDisplay: "Sabtu, 27 Maret 2027",
  timeDisplay: "10.00 WIB - Selesai",

  // Lokasi & Google Maps
  venueName: "Wajan Sunda Resto",
  fullAddress: "Jl. TB Simatupang No. 51A, Jakarta Selatan",
  googleMapsUrl: "https://maps.app.goo.gl/uVdXVmJd9rESY5tS8",

  // Jadwal untuk file kalender (.ics) dalam format UTC (WIB = UTC+7, jadi kurangi 7 jam)
  icsStartUtc: "20270327T030000Z",
  icsEndUtc: "20270327T070000Z",
  icsFilename: "undangan-halal-bihalal.ics",

  // Nama tamu default jika URL tidak memakai ?to=Nama+Tamu
  defaultGuestName: "Saudara Kami Kel. Besar Hj. Siti Rokayah",
};
