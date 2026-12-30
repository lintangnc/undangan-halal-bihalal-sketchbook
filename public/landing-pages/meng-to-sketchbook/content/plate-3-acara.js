import { EVENT_CONFIG } from "./config.js";

/**
 * KONTEN PLATE III — RANGKAIAN ACARA & LOKASI (HALAL BIHALAL)
 * Edit susunan jam acara, dress code, dan label tombol lokasi di sini.
 * (Alamat lengkap & link Google Maps otomatis diambil dari content/config.js)
 */
export const PLATE_3_ACARA = {
  roman: "II",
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
  timeLabel: "Rundown",
  agenda: [
    {
      time: "10.00 – 10.30",
      text: "Para undangan hadir dan mengisi buku tamu",
    },
    {
      time: "10.30 – 10.35",
      text: "Pembukaan MC",
    },
    {
      time: "10.35 – 10.45",
      text: "Pembacaan Ayat Suci Al-Qur'an dan terjemahan",
    },
    {
      time: "10.45 – 11.05",
      text: "Sambutan Shahibul Bait / Tuan Rumah, Tausiyah Singkat & Doa Bersama",
    },
    {
      time: "11.05 – 12.00",
      subitems: [
        "1. Pemberian Souvenir",
        "2. Sesi Games",
        "3. Musafahah (saling bersalaman)",
        "4. Foto Bersama"
      ],
    },
    {
      time: "12.00 – 13.00",
      subitems: [
        "1. Ramah Tamah / Makan Siang",
        "2. Hiburan Organ Tunggal",
      ],
    },
    {
      time: "13.00",
      text: "Penutup — Seluruh keluarga meninggalkan acara",
    },
  ],

  locationTitle: "Lokasi & Alamat Lengkap",
  mapsButton: "Buka Lokasi (Google Maps) ↗",
  copyAddressButton: "Salin Alamat",
};
