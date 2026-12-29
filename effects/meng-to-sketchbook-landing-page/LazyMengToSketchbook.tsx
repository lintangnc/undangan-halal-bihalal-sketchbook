"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { MengToSketchbookLandingPageProps } from "./MengToSketchbookLandingPage";
import "./styles.css";

const MengToSketchbookLandingPage = dynamic(
  () =>
    import("./MengToSketchbookLandingPage").then(
      (mod) => mod.MengToSketchbookLandingPage
    ),
  {
    ssr: false,
    loading: () => (
      <div className="sketchbook-host" data-loaded="false">
        <div className="sketchbook-host-loading" role="status" aria-live="polite">
          <div className="sketchbook-host-spinner" aria-hidden="true" />
          <p className="sketchbook-host-loading-label">
            Menyiapkan Lembar Sketsa…
          </p>
        </div>
      </div>
    ),
  }
);

function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getGuestFromUrl(): string | undefined {
  const params = new URLSearchParams(window.location.search);
  const to = params.get("to") || params.get("kepada") || params.get("guest");
  return to && to.trim() ? to.trim() : undefined;
}

function getServerGuest(): string | undefined {
  return undefined;
}

export function SketchbookInvitationScene(
  props: MengToSketchbookLandingPageProps
) {
  const urlGuestName = useSyncExternalStore(
    subscribeLocation,
    getGuestFromUrl,
    getServerGuest
  );

  const effectiveGuestName = props.guestName ?? urlGuestName;

  return (
    <div className="effect-frame">
      <MengToSketchbookLandingPage {...props} guestName={effectiveGuestName} />
    </div>
  );
}
