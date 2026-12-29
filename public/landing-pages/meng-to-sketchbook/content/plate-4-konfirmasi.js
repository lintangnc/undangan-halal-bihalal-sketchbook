/**
 * KONTEN PLATE IV — KONFIRMASI KEHADIRAN TAMU
 * Edit label form, pilihan status kehadiran, dan ucapan awal di sini.
 */
export const PLATE_4_KONFIRMASI = {
  roman: "IV",
  shortTitle: "List Kehadiran",
  specimen: "KONFIRMASI TAMU",
  chapter: "KONFIRMASI KEHADIRAN",
  image: "meng-to-sketchbook/plate-09-rsvp.jpg",
  alt: "Sketsa buku tamu kertas katun terbuka bersama pena tinta kuningan, botol tinta sepia, dan bunga melati",
  stamp: "Pena Sepia & Buku Tamu Syawal",
  caption: "Catatan Kehadiran",
  footer: "Terima Kasih Atas Kehadiran & Silaturahmi Anda",

  // Teks halaman kanan
  kicker: "Konfirmasi Tamu",
  title: "Konfirmasi Kehadiran",
  lead:
    "Mohon berkenan mengonfirmasi kehadiran Anda agar kami dapat menyiapkan tempat dan jamuan terbaik.",

  // Label & placeholder form
  nameLabel: "Nama Lengkap / Keluarga",
  namePlaceholder: "Nama Anda atau Keluarga",
  attendanceLabel: "Status Kehadiran",
  attendanceOptions: [
    "InsyaAllah Hadir",
    "Masih Diusahakan",
    "Berhalangan Hadir",
  ],
  messageLabel: "Ucapan & Pesan Silaturahmi",
  messagePlaceholder:
    "Tuliskan ucapan Idulfitri, doa, atau pesan kehadiran Anda…",
  submitButton: "Kirim Konfirmasi Kehadiran",
  successToast: "Terima kasih! Konfirmasi kehadiran Anda telah tercatat.",
  listHeading: "Daftar Konfirmasi & Ucapan",

  // Ucapan contoh awal (tersimpan terpisah di browser pengunjung lewat localStorage)
  storageKey: "halal_bihalal_sketchbook_rsvp_v1",
  defaultWishes: [
    {
      name: "Bpk. Hendra & Keluarga",
      attendance: "InsyaAllah Hadir",
      message:
        "Taqabbalallahu minna wa minkum. Mohon maaf lahir dan batin, insyaAllah kami sekeluarga hadir menyambung silaturahmi.",
    },
    {
      name: "Ibu Ratna Sari",
      attendance: "InsyaAllah Hadir",
      message:
        "Selamat Hari Raya Idulfitri, semoga pertemuan Halal Bihalal ini membawa keberkahan dan kehangatan bagi kita semua.",
    },
  ],
};
