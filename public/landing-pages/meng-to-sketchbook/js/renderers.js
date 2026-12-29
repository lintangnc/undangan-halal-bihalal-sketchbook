import { EVENT_CONFIG } from "../content/config.js";
import { PLATE_1_SAMPUL } from "../content/plate-1-sampul.js";
import { PLATE_2_FOLIO } from "../content/plate-2-folio.js";
import { PLATE_3_ACARA } from "../content/plate-3-acara.js";
import { PLATE_4_KONFIRMASI } from "../content/plate-4-konfirmasi.js";

const ORNAMENT_SVG = `
  <svg class="kicker-ornament" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="5" y="5" width="14" height="14" />
    <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" />
  </svg>
`;

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderPlateCover(state) {
  const c = PLATE_1_SAMPUL;
  return `
    <div class="kicker">${ORNAMENT_SVG}<span>${escapeHtml(c.kicker)}</span></div>
    <h1 class="display-title">${escapeHtml(c.title)}</h1>
    <p class="editorial-lead">
      <em>${escapeHtml(c.greetingItalic)}</em> ${escapeHtml(c.openingText)}
    </p>
    <div class="guest-card">
      <div class="guest-card-label">${escapeHtml(c.guestLabel)}</div>
      <div class="guest-card-name" id="cover-guest-name">${escapeHtml(state.guestName)}</div>
    </div>
    <div class="detail-row" style="padding-bottom:6px;">
      <span class="detail-label">${escapeHtml(c.timeLabel)}</span>
      <span class="detail-val"><strong>${escapeHtml(EVENT_CONFIG.dateDisplay)}</strong> · ${escapeHtml(EVENT_CONFIG.timeDisplay)}</span>
    </div>
    <div class="detail-row" style="border-bottom:0;padding-top:4px;padding-bottom:2px;">
      <span class="detail-label">Tempat</span>
      <span class="detail-val"><strong>${escapeHtml(EVENT_CONFIG.venueName)}</strong> · ${escapeHtml(EVENT_CONFIG.fullAddress)}</span>
    </div>
    <div class="countdown-grid" id="countdown-grid" aria-label="Hitung mundur acara Halal Bihalal">
      <div class="countdown-cell"><span class="countdown-num" data-cd="d">--</span><span class="countdown-lbl">Hari</span></div>
      <div class="countdown-cell"><span class="countdown-num" data-cd="h">--</span><span class="countdown-lbl">Jam</span></div>
      <div class="countdown-cell"><span class="countdown-num" data-cd="m">--</span><span class="countdown-lbl">Menit</span></div>
      <div class="countdown-cell"><span class="countdown-num" data-cd="s">--</span><span class="countdown-lbl">Detik</span></div>
    </div>
    <div class="action-row">
      <button type="button" class="editorial-btn" data-go-plate="1">${escapeHtml(c.primaryButton)}</button>
      <button type="button" class="editorial-btn editorial-btn--ghost" data-go-plate="3">${escapeHtml(c.secondaryButton)}</button>
    </div>
    <p style="margin-top:12px;font-size:0.75rem;color:var(--ink-muted);font-style:italic;">
      ${escapeHtml(c.tipText)}
    </p>
  `;
}

function renderPlateFolio() {
  const c = PLATE_2_FOLIO;
  const itemsHtml = c.items
    .map(
      (item) => `
        <div class="timeline-item">
          <div class="timeline-year">${escapeHtml(item.label)}</div>
          <div class="timeline-heading">${escapeHtml(item.heading)}</div>
          <p class="timeline-desc">${escapeHtml(item.description)}</p>
        </div>
      `
    )
    .join("");

  return `
    <div class="kicker">${ORNAMENT_SVG}<span>${escapeHtml(c.kicker)}</span></div>
    <h2 class="plate-title">${escapeHtml(c.title)}</h2>
    <p class="editorial-lead">${escapeHtml(c.lead)}</p>
    <div class="timeline">${itemsHtml}</div>
    ${
      c.nextButton
        ? `<div class="action-row"><button type="button" class="editorial-btn editorial-btn--ghost" data-go-plate="2">${escapeHtml(c.nextButton)}</button></div>`
        : ""
    }
  `;
}

function renderPlateAcara() {
  const c = PLATE_3_ACARA;
  const agendaHtml = c.agenda
    .map((line) => `<span>${escapeHtml(line)}</span>`)
    .join("");
  const swatchesHtml = c.swatches
    .map(
      (s) =>
        `<span class="swatch"><span class="swatch-dot" style="background:${escapeHtml(s.color)};"></span>${escapeHtml(s.name)}</span>`
    )
    .join("");

  return `
    <div class="kicker">${ORNAMENT_SVG}<span>${escapeHtml(c.kicker)}</span></div>
    <h2 class="plate-title">${escapeHtml(c.title)}</h2>
    <p class="editorial-lead">${escapeHtml(c.lead)}</p>
    <div class="detail-list">
      <div class="detail-row">
        <span class="detail-label">${escapeHtml(c.dateLabel)}</span>
        <span class="detail-val"><strong>${escapeHtml(EVENT_CONFIG.dateDisplay)}</strong></span>
      </div>
      <div class="detail-row">
        <span class="detail-label">${escapeHtml(c.timeLabel)}</span>
        <span class="detail-val">
          <strong>${escapeHtml(EVENT_CONFIG.timeDisplay)}</strong>
          <div class="agenda-mini">${agendaHtml}</div>
        </span>
      </div>
      <div class="detail-row" style="border-bottom:0;padding-bottom:2px;">
        <span class="detail-label">${escapeHtml(c.dressCodeLabel)}</span>
        <span class="detail-val">
          ${escapeHtml(c.dressCodeNote)}
          <div class="swatch-row">${swatchesHtml}</div>
        </span>
      </div>
    </div>

    <div class="location-card">
      <div class="location-card-title">${escapeHtml(c.locationTitle)}</div>
      <div class="location-card-address">
        <strong>${escapeHtml(EVENT_CONFIG.venueName)}</strong><br />
        ${escapeHtml(EVENT_CONFIG.fullAddress)}
      </div>
    </div>

    <div class="action-row">
      <a
        class="editorial-btn"
        href="${escapeHtml(EVENT_CONFIG.googleMapsUrl)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M12 21s7-5.686 7-11a7 7 0 10-14 0c0 5.314 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
        <span>${escapeHtml(c.mapsButton)}</span>
      </a>
      <button type="button" class="editorial-btn editorial-btn--ghost" id="btn-copy-address">${escapeHtml(c.copyAddressButton)}</button>
    </div>
  `;
}

function formatShortDate(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function renderRsvpSummaryAndList(state) {
  const c = PLATE_4_KONFIRMASI;
  const hadirCount = state.wishes.filter(
    (w) => w.attendance === "InsyaAllah Hadir"
  ).length;

  const isLive = state.rsvpMode === "redis" || state.rsvpMode === "upstash";

  const summaryHtml = `
    <div class="kicker" style="margin-bottom:0;">${escapeHtml(c.listHeading)} (${state.wishes.length})</div>
    <div class="rsvp-stats">
      <span class="rsvp-stat-pill">${hadirCount} Hadir</span>
      ${
        isLive
          ? `<span class="rsvp-live-dot" title="Tersimpan di Redis & tampil live untuk semua tamu">Live</span>`
          : `<span class="rsvp-local-pill" title="Mode lokal browser (belum tersambung ke Redis)">Lokal</span>`
      }
    </div>
  `;

  const listHtml = state.rsvpLoading
    ? `<div class="wish-empty">Memuat daftar konfirmasi keluarga…</div>`
    : state.wishes.length === 0
      ? `<div class="wish-empty">Belum ada konfirmasi tercatat. Jadilah perwakilan keluarga pertama yang mengisi.</div>`
      : state.wishes
          .map((w) => {
            const stamp = formatShortDate(w.createdAt);
            const badgeClass =
              w.attendance === "Berhalangan Hadir"
                ? "wish-badge wish-badge--muted"
                : w.attendance === "Masih Diusahakan"
                  ? "wish-badge wish-badge--warm"
                  : "wish-badge";
            return `
              <article class="wish-item">
                <div class="wish-head">
                  <span class="wish-author">${escapeHtml(w.name)}</span>
                  <span class="${badgeClass}">${escapeHtml(w.attendance)}</span>
                </div>
                <p class="wish-text">${escapeHtml(w.message)}</p>
                ${stamp ? `<div class="wish-time">${escapeHtml(stamp)}</div>` : ""}
              </article>
            `;
          })
          .join("");

  return { summaryHtml, listHtml };
}

function renderPlateKonfirmasi(state) {
  const c = PLATE_4_KONFIRMASI;
  const prefillName = state.hasCustomGuest ? state.guestName : "";

  const attendanceOptionsHtml = c.attendanceOptions
    .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
    .join("");

  const { summaryHtml, listHtml } = renderRsvpSummaryAndList(state);

  return `
    <div class="kicker">${ORNAMENT_SVG}<span>${escapeHtml(c.kicker)}</span></div>
    <h2 class="plate-title">${escapeHtml(c.title)}</h2>
    <p class="editorial-lead" style="margin-bottom:10px;">${escapeHtml(c.lead)}</p>
    <form class="rsvp-form" id="rsvp-form">
      <div>
        <label class="field-label" for="rsvp-name">${escapeHtml(c.nameLabel)}</label>
        <input id="rsvp-name" name="name" class="field-input" type="text" required maxlength="80" placeholder="${escapeHtml(c.namePlaceholder)}" value="${escapeHtml(prefillName)}" />
      </div>
      <div>
        <label class="field-label" for="rsvp-attendance">${escapeHtml(c.attendanceLabel)}</label>
        <select id="rsvp-attendance" name="attendance" class="field-select">${attendanceOptionsHtml}</select>
      </div>
      <div>
        <label class="field-label" for="rsvp-message">${escapeHtml(c.messageLabel)}</label>
        <textarea id="rsvp-message" name="message" class="field-textarea" required maxlength="400" placeholder="${escapeHtml(c.messagePlaceholder)}"></textarea>
      </div>
      <div class="action-row" style="margin-top:2px;">
        <button type="submit" class="editorial-btn" id="btn-rsvp-submit"${state.rsvpSubmitting ? " disabled" : ""}>
          ${state.rsvpSubmitting ? "Mengirim Konfirmasi…" : escapeHtml(c.submitButton)}
        </button>
      </div>
    </form>
    <div class="hairline"></div>
    <div class="rsvp-summary-row" id="rsvp-summary-row">${summaryHtml}</div>
    <div class="wishes-list" id="wishes-list">${listHtml}</div>
  `;
}

export const PLATES = [
  { ...PLATE_1_SAMPUL, renderRight: renderPlateCover },
  { ...PLATE_2_FOLIO, renderRight: renderPlateFolio },
  { ...PLATE_3_ACARA, renderRight: renderPlateAcara },
  { ...PLATE_4_KONFIRMASI, renderRight: renderPlateKonfirmasi },
];
