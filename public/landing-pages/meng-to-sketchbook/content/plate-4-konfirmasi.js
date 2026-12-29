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
  nameLabel: "Nama Perwakilan Keluarga",
  namePlaceholder: "Contoh: Keluarga Bpk. Hendra",
  attendanceLabel: "Status Kehadiran",
  attendanceOptions: [
    "Hadir",
    "InsyaAllah Hadir",
  ],
  messageLabel: "Konfirmasi Jumlah Orang (Perwakilan Keluarga)",
  messagePlaceholder:
    "Contoh: 4 orang (Bpk, Ibu & 2 anak)",
  submitButton: "Kirim Konfirmasi Kehadiran",
  successToast: "Terima kasih! Konfirmasi kehadiran keluarga Anda telah tercatat.",
  listHeading: "Daftar Konfirmasi Keluarga",

  // Ucapan contoh awal (tersimpan terpisah di browser pengunjung lewat localStorage)
  storageKey: "halal_bihalal_sketchbook_rsvp_v1",
  defaultWishes: [
    {
      name: "Keluarga Bpk. Hendra",
      attendance: "Hadir",
      message: "4 orang (Bpk, Ibu & 2 anak)",
    },
    {
      name: "Keluarga Ibu Ratna Sari",
      attendance: "InsyaAllah Hadir",
      message: "2 orang (suami & istri)",
    },
  ],
};
