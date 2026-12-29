export type SketchbookFontFamily =
  | "Instrument Serif"
  | "Newsreader"
  | "Geist";

export type SketchbookHeadingWeight = 300 | 400 | 500 | 600;
export type SketchbookBodyWeight = 200 | 300 | 400 | 500 | 600;

export interface SketchbookCustomization {
  headingFont?: SketchbookFontFamily;
  bodyFont?: SketchbookFontFamily;
  headingWeight?: SketchbookHeadingWeight;
  bodyWeight?: SketchbookBodyWeight;
  /** Hex color for primary page ink and its opacity tints; warm earth accent stays authored */
  primaryColor?: string;
  headingScale?: number;
  bodyScale?: number;
  headingTracking?: string;
  guestName?: string;
}

const FONT_STACK_MAP: Record<SketchbookFontFamily, string> = {
  "Instrument Serif":
    '"Instrument Serif", "Iowan Old Style", "Palatino Linotype", Georgia, serif',
  Newsreader:
    '"Newsreader", "Iowan Old Style", "Palatino Linotype", Georgia, serif',
  Geist:
    '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function hexToRgbTuple(hex: string): string | null {
  if (!HEX_COLOR_RE.test(hex)) return null;
  let normalized = hex.slice(1);
  if (normalized.length === 3) {
    normalized = normalized
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  const intVal = parseInt(normalized, 16);
  const r = (intVal >> 16) & 255;
  const g = (intVal >> 8) & 255;
  const b = intVal & 255;
  return `${r}, ${g}, ${b}`;
}

export function buildSketchbookMessagePayload(
  options: SketchbookCustomization
): Record<string, string | number> {
  const payload: Record<string, string | number> = {};

  if (options.headingFont && FONT_STACK_MAP[options.headingFont]) {
    payload.headingFont = FONT_STACK_MAP[options.headingFont];
  }
  if (options.bodyFont && FONT_STACK_MAP[options.bodyFont]) {
    payload.bodyFont = FONT_STACK_MAP[options.bodyFont];
  }
  if (options.headingWeight) {
    payload.headingWeight = options.headingWeight;
  }
  if (options.bodyWeight) {
    payload.bodyWeight = options.bodyWeight;
  }
  if (options.primaryColor) {
    const rgb = hexToRgbTuple(options.primaryColor);
    if (rgb) {
      payload.primaryColor = options.primaryColor;
      payload.primaryRgb = rgb;
    }
  }
  if (typeof options.headingScale === "number" && Number.isFinite(options.headingScale)) {
    payload.headingScale = Math.min(1.4, Math.max(0.75, options.headingScale));
  }
  if (typeof options.bodyScale === "number" && Number.isFinite(options.bodyScale)) {
    payload.bodyScale = Math.min(1.35, Math.max(0.8, options.bodyScale));
  }
  if (options.headingTracking) {
    payload.headingTracking = options.headingTracking;
  }
  if (typeof options.guestName === "string") {
    payload.guestName = options.guestName.trim();
  }

  return payload;
}

export function applyOverridesToIframeDocument(
  iframeDoc: Document,
  options: SketchbookCustomization
): void {
  const root = iframeDoc.documentElement;
  if (!root) return;

  const payload = buildSketchbookMessagePayload(options);

  if (typeof payload.headingFont === "string") {
    root.style.setProperty("--font-heading", payload.headingFont);
  }
  if (typeof payload.bodyFont === "string") {
    root.style.setProperty("--font-body", payload.bodyFont);
  }
  if (typeof payload.headingWeight === "number") {
    root.style.setProperty("--weight-heading", String(payload.headingWeight));
  }
  if (typeof payload.bodyWeight === "number") {
    root.style.setProperty("--weight-body", String(payload.bodyWeight));
  }
  if (typeof payload.primaryColor === "string" && typeof payload.primaryRgb === "string") {
    root.style.setProperty("--ink", payload.primaryColor);
    root.style.setProperty("--ink-rgb", payload.primaryRgb);
  }
  if (typeof payload.headingScale === "number") {
    root.style.setProperty("--scale-heading", String(payload.headingScale));
  }
  if (typeof payload.bodyScale === "number") {
    root.style.setProperty("--scale-body", String(payload.bodyScale));
  }
  if (typeof payload.headingTracking === "string") {
    root.style.setProperty("--tracking-heading", payload.headingTracking);
  }
}

/**
 * Copies already self-hosted Next.js @font-face declarations (Instrument Serif,
 * Newsreader, Geist) from the parent document into the same-origin iframe so the
 * sketchbook works seamlessly with zero external font network requests.
 */
export function bridgeSelfHostedFontsToIframe(iframeDoc: Document): void {
  try {
    const existing = iframeDoc.getElementById("host-bridged-fonts");
    if (existing) return;

    const rules: string[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      let cssRules: CSSRuleList;
      try {
        cssRules = sheet.cssRules;
      } catch {
        continue;
      }
      for (const rule of Array.from(cssRules)) {
        if (rule.type === CSSRule.FONT_FACE_RULE) {
          const text = rule.cssText;
          if (/Instrument Serif|Newsreader|Geist/i.test(text)) {
            // Normalize Next.js hashed font-family names to canonical names too
            rules.push(text);
            const normalized = text
              .replace(/font-family:\s*[^;]*Instrument[_ ]Serif[^;]*;/i, 'font-family: "Instrument Serif";')
              .replace(/font-family:\s*[^;]*Newsreader[^;]*;/i, 'font-family: "Newsreader";')
              .replace(/font-family:\s*[^;]*Geist[^;]*;/i, 'font-family: "Geist";');
            if (normalized !== text) {
              rules.push(normalized);
            }
          }
        }
      }
    }

    if (rules.length > 0 && iframeDoc.head) {
      const styleEl = iframeDoc.createElement("style");
      styleEl.id = "host-bridged-fonts";
      styleEl.textContent = rules.join("\n");
      iframeDoc.head.prepend(styleEl);
    }
  } catch {
    // Graceful fallback if stylesheets cannot be inspected
  }
}
