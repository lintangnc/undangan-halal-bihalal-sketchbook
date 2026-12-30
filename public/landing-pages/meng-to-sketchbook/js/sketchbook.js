import { EVENT_CONFIG } from "../content/config.js";
import { PLATE_4_KONFIRMASI } from "../content/plate-4-konfirmasi.js";
import { PLATES, renderRsvpSummaryAndList } from "./renderers.js";

const RSVP_PLATE_INDEX = 2;

const params = new URLSearchParams(window.location.search);
const initialGuest = (
  params.get("to") ||
  params.get("kepada") ||
  params.get("guest") ||
  ""
).trim();

function loadWishes() {
  try {
    const raw = window.localStorage.getItem(PLATE_4_KONFIRMASI.storageKey);
    if (!raw) return PLATE_4_KONFIRMASI.defaultWishes.slice();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback ke defaultWishes
  }
  return PLATE_4_KONFIRMASI.defaultWishes.slice();
}

function saveWishes(list) {
  try {
    window.localStorage.setItem(
      PLATE_4_KONFIRMASI.storageKey,
      JSON.stringify(list)
    );
  } catch {
    // Abaikan jika storage dibatasi
  }
}

const state = {
  plateIndex: 0,
  isTurning: false,
  guestName: initialGuest || EVENT_CONFIG.defaultGuestName,
  hasCustomGuest: Boolean(initialGuest),
  loupeVisible: false,
  loupeX: 0,
  loupeY: 0,
  loupeDragging: false,
  loupeOffsetX: 0,
  loupeOffsetY: 0,
  targetTiltX: 0,
  targetTiltY: 0,
  currentTiltX: 0,
  currentTiltY: 0,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  hidden: document.hidden,
  wishes: loadWishes(),
  rsvpMode: "local",
  rsvpLoading: false,
  rsvpSubmitting: false,
};

const el = {
  atelier: document.getElementById("atelier"),
  headerTitle: document.getElementById("header-title"),
  headerSubtitle: document.getElementById("header-subtitle"),
  stage: document.getElementById("stage"),
  bookRig: document.getElementById("book-rig"),
  bookSpread: document.getElementById("book-spread"),
  leftRoman: document.getElementById("left-roman"),
  leftSpecimen: document.getElementById("left-specimen"),
  plateImage: document.getElementById("plate-image"),
  plateStamp: document.getElementById("plate-stamp"),
  leftCaption: document.getElementById("left-caption"),
  leftFolio: document.getElementById("left-folio"),
  rightChapter: document.getElementById("right-chapter"),
  rightPageNum: document.getElementById("right-page-num"),
  rightContent: document.getElementById("right-content"),
  rightFooter: document.getElementById("right-footer-note"),
  rightFolio: document.getElementById("right-folio"),
  turnOverlay: document.getElementById("turn-overlay"),
  turnShadow: document.getElementById("turn-shadow"),
  turnLeaf: document.getElementById("turn-leaf"),
  cornerPrev: document.getElementById("corner-prev"),
  cornerNext: document.getElementById("corner-next"),
  btnPrev: document.getElementById("btn-prev"),
  btnNext: document.getElementById("btn-next"),
  dockReadout: document.getElementById("dock-readout"),
  btnLoupeTop: document.getElementById("btn-loupe-top"),
  btnLoupeDock: document.getElementById("btn-loupe-dock"),
  loupe: document.getElementById("loupe"),
  loupeCanvas: document.getElementById("loupe-canvas"),
  btnIndex: document.getElementById("btn-index"),
  btnIndexClose: document.getElementById("btn-index-close"),
  indexBackdrop: document.getElementById("index-backdrop"),
  indexDrawer: document.getElementById("index-drawer"),
  indexList: document.getElementById("index-list"),
  swipeGuide: document.getElementById("swipe-guide"),
  btnSwipeGuideOk: document.getElementById("btn-swipe-guide-ok"),
  toast: document.getElementById("toast"),
};

// Sinkronkan judul header dari content/config.js
if (el.headerTitle) el.headerTitle.textContent = EVENT_CONFIG.headerTitle;
if (el.headerSubtitle) el.headerSubtitle.textContent = EVENT_CONFIG.headerSubtitle;

/* ======================================================
   TOAST & CLIPBOARD
====================================================== */
let toastTimer = null;

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove("is-visible");
  }, 2500);
}

async function copyText(text, successMsg) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    }
  } catch {
    // Fallback textarea
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(successMsg);
  } catch {
    showToast("Gagal menyalin otomatis");
  }
  document.body.removeChild(ta);
}

/* ======================================================
   HITUNG MUNDUR ACARA
====================================================== */
const targetEventTime = new Date(EVENT_CONFIG.dateIso).getTime();

function updateCountdown() {
  const grid = document.getElementById("countdown-grid");
  if (!grid) return;
  const diff = Math.max(0, targetEventTime - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const setVal = (key, val) => {
    const node = grid.querySelector(`[data-cd="${key}"]`);
    if (node) node.textContent = String(val).padStart(2, "0");
  };
  setVal("d", days);
  setVal("h", hours);
  setVal("m", mins);
  setVal("s", secs);
}

const countdownInterval = window.setInterval(updateCountdown, 1000);

/* ======================================================
   PANDUAN GESER SETELAH SPLASH SCREEN (RAMAH USIA 50+)
====================================================== */
let swipeGuideTimer = null;

function dismissSwipeGuide() {
  if (swipeGuideTimer) {
    window.clearTimeout(swipeGuideTimer);
    swipeGuideTimer = null;
  }
  if (!el.swipeGuide) return;
  el.swipeGuide.classList.remove("is-visible");
  el.swipeGuide.setAttribute("aria-hidden", "true");
}

function showSwipeGuideAfterSplash() {
  if (!el.swipeGuide) return;
  swipeGuideTimer = window.setTimeout(() => {
    if (state.plateIndex === 0) {
      el.swipeGuide.classList.add("is-visible");
      el.swipeGuide.setAttribute("aria-hidden", "false");
    }
  }, 850);
}

/* ======================================================
   SINKRONISASI LIVE RSVP (/api/rsvp -> Redis)
====================================================== */
function patchRsvpListDom() {
  if (state.plateIndex !== RSVP_PLATE_INDEX) return;
  const summaryEl = document.getElementById("rsvp-summary-row");
  const listEl = document.getElementById("wishes-list");
  if (!summaryEl || !listEl) return;
  const { summaryHtml, listHtml } = renderRsvpSummaryAndList(state);
  summaryEl.innerHTML = summaryHtml;
  listEl.innerHTML = listHtml;
}

async function fetchSharedRsvps({ silent = false } = {}) {
  if (state.rsvpSubmitting) return;
  if (!silent) {
    state.rsvpLoading = true;
    patchRsvpListDom();
  }
  try {
    const res = await fetch("/api/rsvp", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (
      data &&
      (data.mode === "redis" || data.mode === "upstash") &&
      Array.isArray(data.entries)
    ) {
      state.rsvpMode = "redis";
      state.wishes = data.entries;
    } else {
      state.rsvpMode = "local";
      state.wishes = loadWishes();
    }
  } catch {
    state.rsvpMode = "local";
    state.wishes = loadWishes();
  } finally {
    state.rsvpLoading = false;
    patchRsvpListDom();
  }
}

// Auto-refresh live setiap 5 detik saat tamu berada di Plate RSVP dan tab aktif
const rsvpPollInterval = window.setInterval(() => {
  if (!state.hidden && state.plateIndex === RSVP_PLATE_INDEX && !state.rsvpSubmitting) {
    fetchSharedRsvps({ silent: true });
  }
}, 5000);

/* ======================================================
   RENDER PLATE & BALIK HALAMAN 3D
====================================================== */
function applyPlateContent(index, animateContent) {
  const plate = PLATES[index];
  state.plateIndex = index;

  const plateLabel = plate.shortTitle || plate.title || plate.kicker || `Plate ${plate.roman}`;

  el.leftRoman.textContent = `PLATE ${plate.roman}`;
  el.leftSpecimen.textContent = plate.specimen || "";
  el.plateImage.src = plate.image;
  el.plateImage.alt = plate.alt || "";
  el.plateStamp.textContent = plate.stamp || "";
  el.plateStamp.style.display = plate.stamp ? "" : "none";
  el.leftCaption.textContent = plate.caption || "";
  el.leftFolio.textContent = `hal. ${String(index * 2 + 1).padStart(2, "0")}`;

  el.rightChapter.textContent = plate.chapter || plate.kicker || "";
  el.rightPageNum.textContent = `${plate.roman} / III`;
  el.rightContent.innerHTML = plate.renderRight(state);
  el.rightContent.scrollTop = 0;
  if (window.innerWidth <= 860) {
    if (el.atelier) el.atelier.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  el.rightFooter.textContent = plate.footer || "";
  el.rightFolio.textContent = `hal. ${String(index * 2 + 2).padStart(2, "0")}`;

  if (animateContent && !state.reducedMotion) {
    el.plateImage.classList.remove("is-entering");
    el.rightContent.classList.remove("is-entering");
    void el.rightContent.offsetWidth;
    el.plateImage.classList.add("is-entering");
    el.rightContent.classList.add("is-entering");
  }

  el.dockReadout.textContent = `Plate ${plate.roman} · ${plateLabel}`;
  el.btnPrev.disabled = index === 0;
  el.btnNext.disabled = index === PLATES.length - 1;
  el.cornerPrev.disabled = index === 0;
  el.cornerNext.disabled = index === PLATES.length - 1;

  bindRightPageHandlers();
  updateCountdown();
  syncIndexActiveState();
  updateLoupeProjection();

  if (index === RSVP_PLATE_INDEX) {
    fetchSharedRsvps({ silent: true });
  }
}

function goToPlate(targetIndex) {
  dismissSwipeGuide();
  if (
    targetIndex < 0 ||
    targetIndex >= PLATES.length ||
    targetIndex === state.plateIndex ||
    state.isTurning
  ) {
    return;
  }

  const direction = targetIndex > state.plateIndex ? "next" : "prev";

  if (state.reducedMotion) {
    applyPlateContent(targetIndex, false);
    return;
  }

  state.isTurning = true;
  el.turnOverlay.classList.add("is-active");
  el.turnLeaf.className = `turn-leaf turn-leaf--${direction}`;
  el.turnShadow.className = `turn-shadow turn-shadow--${direction === "next" ? "right" : "left"}`;

  window.setTimeout(() => {
    applyPlateContent(targetIndex, true);
  }, 300);

  window.setTimeout(() => {
    el.turnOverlay.classList.remove("is-active");
    el.turnLeaf.className = "turn-leaf";
    state.isTurning = false;
    updateLoupeProjection();
  }, 690);
}

function bindRightPageHandlers() {
  el.rightContent.querySelectorAll("[data-go-plate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-go-plate"));
      if (!Number.isNaN(idx)) goToPlate(idx);
    });
  });

  const addrBtn = document.getElementById("btn-copy-address");
  if (addrBtn) {
    addrBtn.addEventListener("click", () => {
      copyText(
        `${EVENT_CONFIG.venueName}, ${EVENT_CONFIG.fullAddress}`,
        "Alamat lokasi acara berhasil disalin"
      );
    });
  }

  const rsvpForm = document.getElementById("rsvp-form");
  if (rsvpForm) {
    const attendanceSelect = document.getElementById("rsvp-attendance");
    const messageInput = document.getElementById("rsvp-message");
    if (attendanceSelect && messageInput) {
      const syncAttendanceInput = () => {
        const isAbsent = attendanceSelect.value === "Tidak Hadir";
        messageInput.required = !isAbsent;
        messageInput.placeholder = isAbsent
          ? "Opsional: tulis pesan atau alasan berhalangan hadir"
          : PLATE_4_KONFIRMASI.messagePlaceholder;
      };
      syncAttendanceInput();
      attendanceSelect.addEventListener("change", syncAttendanceInput);
    }

    rsvpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.rsvpSubmitting) return;

      const fd = new FormData(rsvpForm);
      const name = String(fd.get("name") || "").trim();
      const attendance = String(
        fd.get("attendance") || PLATE_4_KONFIRMASI.attendanceOptions[0]
      );
      const rawMessage = String(fd.get("message") || "").trim();
      const message =
        rawMessage || (attendance === "Tidak Hadir" ? "Berhalangan hadir" : "");
      if (!name || !message) return;

      state.rsvpSubmitting = true;
      const submitBtn = document.getElementById("btn-rsvp-submit");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Mengirim Konfirmasi…";
      }

      try {
        const res = await fetch("/api/rsvp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, attendance, message }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Gagal menyimpan konfirmasi");
        }

        const entry = data.entry || {
          name,
          attendance,
          message,
          createdAt: new Date().toISOString(),
        };

        state.rsvpMode =
          data.mode === "redis" || data.mode === "upstash" ? "redis" : "local";
        state.wishes.unshift(entry);
        if (state.rsvpMode === "local") {
          saveWishes(state.wishes);
        }

        state.rsvpSubmitting = false;
        el.rightContent.innerHTML = PLATES[RSVP_PLATE_INDEX].renderRight(state);
        bindRightPageHandlers();
        showToast(PLATE_4_KONFIRMASI.successToast);
      } catch (err) {
        state.rsvpSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = PLATE_4_KONFIRMASI.submitButton;
        }
        showToast(
          err instanceof Error ? err.message : "Gagal mengirim konfirmasi"
        );
      }
    });
  }
}

/* ======================================================
   DAFTAR ISI (INDEKS EDITORIAL)
====================================================== */
function buildEditorialIndex() {
  el.indexList.innerHTML = PLATES.map((p, i) => {
    const label = p.shortTitle || p.title || p.kicker || `Halaman ${p.roman}`;
    const sub = p.stamp || p.caption || "";
    return `
      <button type="button" class="index-item" data-index-plate="${i}">
        <img class="index-thumb" src="${p.image}" alt="" loading="lazy" />
        <span>
          <span class="index-item-title">${label}</span>
          ${sub ? `<span class="index-item-sub">${sub}</span>` : ""}
        </span>
        <span class="index-item-roman">${p.roman}</span>
      </button>
    `;
  }).join("");

  el.indexList.querySelectorAll("[data-index-plate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-index-plate"));
      toggleIndexDrawer(false);
      goToPlate(idx);
    });
  });
}

function syncIndexActiveState() {
  el.indexList.querySelectorAll("[data-index-plate]").forEach((btn) => {
    const idx = Number(btn.getAttribute("data-index-plate"));
    btn.classList.toggle("is-current", idx === state.plateIndex);
  });
}

function toggleIndexDrawer(force) {
  const nextOpen =
    typeof force === "boolean"
      ? force
      : !el.indexDrawer.classList.contains("is-open");
  el.indexDrawer.classList.toggle("is-open", nextOpen);
  el.indexBackdrop.classList.toggle("is-open", nextOpen);
  el.btnIndex.setAttribute("aria-expanded", String(nextOpen));
}

/* ======================================================
   KACA PEMBESAR OPTIK (LOUPE)
====================================================== */
const LOUPE_SIZE = 154;
const LOUPE_MAGNIFICATION = 2.3;

function positionLoupeOverPlate() {
  const rect = el.plateImage.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    state.loupeX = rect.left + rect.width * 0.52 - LOUPE_SIZE / 2;
    state.loupeY = rect.top + rect.height * 0.46 - LOUPE_SIZE / 2;
  } else {
    state.loupeX = window.innerWidth * 0.3 - LOUPE_SIZE / 2;
    state.loupeY = window.innerHeight * 0.45 - LOUPE_SIZE / 2;
  }
  renderLoupePosition();
}

function setLoupeVisible(visible) {
  state.loupeVisible = visible;
  el.loupe.classList.toggle("is-visible", visible);
  el.btnLoupeTop.setAttribute("aria-pressed", String(visible));
  el.btnLoupeTop.classList.toggle("is-active", visible);
  el.btnLoupeDock.setAttribute("aria-pressed", String(visible));
  el.btnLoupeDock.classList.toggle("is-active", visible);
  if (visible) {
    if (state.loupeX === 0 && state.loupeY === 0) {
      positionLoupeOverPlate();
    } else {
      renderLoupePosition();
    }
    updateLoupeProjection();
  }
}

function renderLoupePosition() {
  const pad = 16;
  state.loupeX = Math.max(pad, Math.min(window.innerWidth - LOUPE_SIZE - pad, state.loupeX));
  state.loupeY = Math.max(pad, Math.min(window.innerHeight - LOUPE_SIZE - pad, state.loupeY));
  el.loupe.style.transform = `translate3d(${state.loupeX}px, ${state.loupeY}px, 0)`;
  updateLoupeProjection();
}

function updateLoupeProjection() {
  if (!state.loupeVisible) return;
  const imgRect = el.plateImage.getBoundingClientRect();
  const plate = PLATES[state.plateIndex];
  el.loupeCanvas.style.backgroundImage = `url("${plate.image}")`;

  if (imgRect.width <= 0 || imgRect.height <= 0) return;

  const centerX = state.loupeX + LOUPE_SIZE / 2;
  const centerY = state.loupeY + LOUPE_SIZE / 2;

  const relX = centerX - imgRect.left;
  const relY = centerY - imgRect.top;

  const bgW = imgRect.width * LOUPE_MAGNIFICATION;
  const bgH = imgRect.height * LOUPE_MAGNIFICATION;
  const bgPosX = LOUPE_SIZE / 2 - relX * LOUPE_MAGNIFICATION;
  const bgPosY = LOUPE_SIZE / 2 - relY * LOUPE_MAGNIFICATION;

  el.loupeCanvas.style.backgroundSize = `${bgW}px ${bgH}px`;
  el.loupeCanvas.style.backgroundPosition = `${bgPosX}px ${bgPosY}px`;
}

function onLoupePointerDown(e) {
  e.stopPropagation();
  state.loupeDragging = true;
  el.loupe.classList.add("is-dragging");
  el.loupe.setPointerCapture(e.pointerId);
  state.loupeOffsetX = e.clientX - state.loupeX;
  state.loupeOffsetY = e.clientY - state.loupeY;
}

function onLoupePointerMove(e) {
  if (!state.loupeDragging) return;
  state.loupeX = e.clientX - state.loupeOffsetX;
  state.loupeY = e.clientY - state.loupeOffsetY;
  renderLoupePosition();
}

function onLoupePointerUp(e) {
  if (!state.loupeDragging) return;
  state.loupeDragging = false;
  el.loupe.classList.remove("is-dragging");
  try {
    el.loupe.releasePointerCapture(e.pointerId);
  } catch {
    // Abaikan jika capture sudah dilepas
  }
}

/* ======================================================
   POINTER TILT & SWIPE
====================================================== */
let rafId = null;

function tickTilt() {
  rafId = null;
  if (state.hidden || state.reducedMotion || state.coarsePointer) return;

  const lerp = 0.09;
  state.currentTiltX += (state.targetTiltX - state.currentTiltX) * lerp;
  state.currentTiltY += (state.targetTiltY - state.currentTiltY) * lerp;

  document.documentElement.style.setProperty("--tilt-x", `${state.currentTiltX.toFixed(3)}deg`);
  document.documentElement.style.setProperty("--tilt-y", `${state.currentTiltY.toFixed(3)}deg`);

  if (state.loupeVisible) updateLoupeProjection();

  const delta =
    Math.abs(state.targetTiltX - state.currentTiltX) +
    Math.abs(state.targetTiltY - state.currentTiltY);

  if (delta > 0.008) {
    rafId = window.requestAnimationFrame(tickTilt);
  }
}

function requestTiltFrame() {
  if (rafId === null && !state.hidden && !state.reducedMotion && !state.coarsePointer) {
    rafId = window.requestAnimationFrame(tickTilt);
  }
}

function onWindowPointerMove(e) {
  if (state.reducedMotion || state.coarsePointer || state.loupeDragging) {
    state.targetTiltX = 0;
    state.targetTiltY = 0;
    requestTiltFrame();
    return;
  }

  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  state.targetTiltX = nx * 2.5;
  state.targetTiltY = -ny * 2.0;
  requestTiltFrame();
}

let touchStartX = 0;
let touchStartY = 0;

function onTouchStart(e) {
  if (e.touches.length !== 1 || state.loupeDragging) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}

function onTouchEnd(e) {
  if (state.loupeDragging || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    if (dx < 0) goToPlate(state.plateIndex + 1);
    else goToPlate(state.plateIndex - 1);
  }
}

/* ======================================================
   KEYBOARD & HOST MESSAGES
====================================================== */
function onKeyDown(e) {
  if (e.target.closest("input, textarea, select")) return;

  if (e.key === "ArrowRight" || e.key === "PageDown") {
    e.preventDefault();
    goToPlate(state.plateIndex + 1);
  } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
    e.preventDefault();
    goToPlate(state.plateIndex - 1);
  } else if (e.key === "m" || e.key === "M") {
    setLoupeVisible(!state.loupeVisible);
  } else if (e.key === "i" || e.key === "I") {
    toggleIndexDrawer();
  } else if (e.key === "Escape") {
    dismissSwipeGuide();
    toggleIndexDrawer(false);
    if (state.loupeVisible) setLoupeVisible(false);
  } else if (/^[1-3]$/.test(e.key)) {
    goToPlate(Number(e.key) - 1);
  }
}

function syncVisibility(hidden) {
  state.hidden = Boolean(hidden);
  el.atelier.classList.toggle("is-paused", state.hidden);
  if (state.hidden && rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function onMessage(e) {
  if (e.origin !== window.location.origin) return;
  const data = e.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "sketchbook:visibility") {
    syncVisibility(data.hidden);
    return;
  }

  if (data.type === "sketchbook:customize" && data.payload) {
    const p = data.payload;
    const root = document.documentElement;
    if (p.headingFont) root.style.setProperty("--font-heading", p.headingFont);
    if (p.bodyFont) root.style.setProperty("--font-body", p.bodyFont);
    if (p.headingWeight) root.style.setProperty("--weight-heading", String(p.headingWeight));
    if (p.bodyWeight) root.style.setProperty("--weight-body", String(p.bodyWeight));
    if (p.primaryColor && p.primaryRgb) {
      root.style.setProperty("--ink", p.primaryColor);
      root.style.setProperty("--ink-rgb", p.primaryRgb);
    }
    if (p.headingScale) root.style.setProperty("--scale-heading", String(p.headingScale));
    if (p.bodyScale) root.style.setProperty("--scale-body", String(p.bodyScale));
    if (p.headingTracking) root.style.setProperty("--tracking-heading", p.headingTracking);
    if (p.guestName) {
      state.guestName = p.guestName;
      state.hasCustomGuest = true;
      const guestNode = document.getElementById("cover-guest-name");
      if (guestNode) guestNode.textContent = p.guestName;
    }
  }
}

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
function onReducedMotionChange(e) {
  state.reducedMotion = e.matches;
  if (state.reducedMotion) {
    document.documentElement.style.setProperty("--tilt-x", "0deg");
    document.documentElement.style.setProperty("--tilt-y", "0deg");
  }
}

function onVisibilityChange() {
  syncVisibility(document.hidden);
}

const resizeObserver = new ResizeObserver(() => {
  if (state.loupeVisible) renderLoupePosition();
});

/* ======================================================
   BOOTSTRAP & TEARDOWN
====================================================== */
buildEditorialIndex();
applyPlateContent(0, false);
fetchSharedRsvps({ silent: true });
showSwipeGuideAfterSplash();

PLATES.slice(1).forEach((p) => {
  const img = new Image();
  img.src = p.image;
});

el.btnPrev.addEventListener("click", () => goToPlate(state.plateIndex - 1));
el.btnNext.addEventListener("click", () => goToPlate(state.plateIndex + 1));
el.cornerPrev.addEventListener("click", () => goToPlate(state.plateIndex - 1));
el.cornerNext.addEventListener("click", () => goToPlate(state.plateIndex + 1));
el.btnLoupeTop.addEventListener("click", () => setLoupeVisible(!state.loupeVisible));
el.btnLoupeDock.addEventListener("click", () => setLoupeVisible(!state.loupeVisible));
el.btnIndex.addEventListener("click", () => toggleIndexDrawer());
el.btnIndexClose.addEventListener("click", () => toggleIndexDrawer(false));
el.indexBackdrop.addEventListener("click", () => toggleIndexDrawer(false));

if (el.btnSwipeGuideOk) {
  el.btnSwipeGuideOk.addEventListener("click", dismissSwipeGuide);
}
if (el.swipeGuide) {
  el.swipeGuide.addEventListener("click", (e) => {
    if (e.target === el.swipeGuide) dismissSwipeGuide();
  });
}

el.loupe.addEventListener("pointerdown", onLoupePointerDown);
el.loupe.addEventListener("pointermove", onLoupePointerMove);
el.loupe.addEventListener("pointerup", onLoupePointerUp);
el.loupe.addEventListener("pointercancel", onLoupePointerUp);

el.stage.addEventListener("touchstart", onTouchStart, { passive: true });
el.stage.addEventListener("touchend", onTouchEnd, { passive: true });

window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
window.addEventListener("keydown", onKeyDown);
window.addEventListener("message", onMessage);
document.addEventListener("visibilitychange", onVisibilityChange);
if (reducedMotionQuery.addEventListener) {
  reducedMotionQuery.addEventListener("change", onReducedMotionChange);
}
resizeObserver.observe(el.bookSpread);

function teardown() {
  if (rafId !== null) window.cancelAnimationFrame(rafId);
  window.clearInterval(countdownInterval);
  window.clearInterval(rsvpPollInterval);
  if (swipeGuideTimer) window.clearTimeout(swipeGuideTimer);
  if (toastTimer) window.clearTimeout(toastTimer);
  resizeObserver.disconnect();
  window.removeEventListener("pointermove", onWindowPointerMove);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("message", onMessage);
  document.removeEventListener("visibilitychange", onVisibilityChange);
  if (reducedMotionQuery.removeEventListener) {
    reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
  }
}

window.addEventListener("pagehide", teardown, { once: true });
window.addEventListener("beforeunload", teardown, { once: true });
