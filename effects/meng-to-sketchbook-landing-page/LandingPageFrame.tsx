"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applyOverridesToIframeDocument,
  bridgeSelfHostedFontsToIframe,
  buildSketchbookMessagePayload,
  type SketchbookCustomization,
} from "./pageTypography";

export interface LandingPageFrameProps {
  title: string;
  sourceUrl: string;
  customization?: SketchbookCustomization;
  className?: string;
}

const IFRAME_SANDBOX =
  "allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-scripts allow-same-origin";

export function LandingPageFrame({
  title,
  sourceUrl,
  customization,
  className,
}: LandingPageFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  const resolvedSrc = useMemo(() => {
    const guest = customization?.guestName?.trim();
    if (!guest) return sourceUrl;
    const separator = sourceUrl.includes("?") ? "&" : "?";
    return `${sourceUrl}${separator}to=${encodeURIComponent(guest)}`;
  }, [sourceUrl, customization?.guestName]);

  const syncCustomization = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    try {
      const doc = iframe.contentDocument;
      if (doc) {
        bridgeSelfHostedFontsToIframe(doc);
        if (customization) {
          applyOverridesToIframeDocument(doc, customization);
        }
      }
    } catch {
      // Cross-origin fallback handled via postMessage
    }

    if (customization && iframe.contentWindow) {
      const payload = buildSketchbookMessagePayload(customization);
      iframe.contentWindow.postMessage(
        { type: "sketchbook:customize", payload },
        window.location.origin
      );
    }
  }, [customization]);

  const handleLoad = useCallback(() => {
    setLoaded(true);
    syncCustomization();
  }, [syncCustomization]);

  useEffect(() => {
    if (loaded) {
      syncCustomization();
    }
  }, [loaded, syncCustomization]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        {
          type: "sketchbook:visibility",
          hidden: document.hidden,
        },
        window.location.origin
      );
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div
      className={
        className
          ? `sketchbook-host ${className}`
          : "sketchbook-host"
      }
      data-loaded={loaded ? "true" : "false"}
    >
      {!loaded && (
        <div
          className="sketchbook-host-loading"
          role="status"
          aria-live="polite"
        >
          <div className="sketchbook-host-spinner" aria-hidden="true" />
          <p className="sketchbook-host-loading-label">
            Membuka Undangan Halal Bihalal…
          </p>
        </div>
      )}
      <iframe
        ref={iframeRef}
        title={title}
        src={resolvedSrc}
        sandbox={IFRAME_SANDBOX}
        allow="clipboard-write"
        loading="eager"
        onLoad={handleLoad}
        className="sketchbook-host-iframe"
      />
    </div>
  );
}
