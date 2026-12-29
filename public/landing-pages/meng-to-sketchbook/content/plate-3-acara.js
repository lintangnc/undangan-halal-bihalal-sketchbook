import { EVENT_CONFIG } from "./config.js";

/**
 * KONTEN PLATE III — RANGKAIAN ACARA & LOKASI (HALAL BIHALAL)
 * Edit susunan jam acara, dress code, dan label tombol lokasi di sini.
 * (Alamat lengkap & link Google Maps otomatis diambil dari content/config.js)
 */
export const PLATE_3_ACARA = {
  roman: "III",
  shortTitle: "Rangkaian Acara",
  specimen: "RANGKAIAN ACARA",
  chapter: "RANGKAIAN ACARA & LOKASI",
  image: "meng-to-sketchbook/plate-03-hb-acara.jpg",
  alt: "Sketsa arsitektur Pendopo Halal Bihalal bermandikan cahaya pagi dengan lentera kuningan dan tanaman melati",
  stamp: "Wajan Sunda Resto · 10.00 WIB",
  caption: "Cahaya pagi & lentera hangat di Tempat acara",
  footer: `${EVENT_CONFIG.dateDisplay} · ${EVENT_CONFIG.timeDisplay}`,

  // Teks halaman kanan
  kicker: "Rangkaian Acara",
  title: "Jadwal & Lokasi Acara",
  lead:
    "Acara silaturahmi dilangsungkan dalam suasana hangat penuh kekeluargaan dengan rangkaian kegiatan berikut:",

  dateLabel: "Hari / Tgl",
  timeLabel: "Waktu",
  agenda: [
    "10.00 · Registrasi & Sapa Hangat",
    "10.30 · Pembukaan, Sambutan & Hikmah Syawal",
    "11.15 · Ikrar Halal Bihalal & Ramah Tamah",
    "12.00 · Jamuan Makan Siang & Foto Bersama",
  ],

  dressCodeLabel: "Busana",
  dressCodeNote: "Busana Muslim / Rapi bernuansa lembut:",
  swatches: [
    { name: "Ivory", color: "#f4ede0" },
    { name: "Linen", color: "#d9ccb7" },
    { name: "Sage", color: "#5a7360" },
    { name: "Warm Gold", color: "#b8925a" },
  ],

  locationTitle: "Lokasi & Alamat Lengkap",
  mapsButton: "Buka Lokasi (Google Maps) ↗",
  copyAddressButton: "Salin Alamat",
};
