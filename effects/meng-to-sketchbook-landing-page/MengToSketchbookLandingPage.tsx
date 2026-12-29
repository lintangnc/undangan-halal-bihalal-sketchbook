"use client";

import { useMemo } from "react";
import { LandingPageFrame } from "./LandingPageFrame";
import type { SketchbookCustomization } from "./pageTypography";

export interface MengToSketchbookLandingPageProps
  extends SketchbookCustomization {
  title?: string;
  sourceUrl?: string;
  className?: string;
}

export function MengToSketchbookLandingPage({
  title = "Halal Bihalal — Undangan Silaturahmi",
  sourceUrl = "/landing-pages/meng-to-sketchbook.html",
  headingFont,
  bodyFont,
  headingWeight,
  bodyWeight,
  primaryColor,
  headingScale,
  bodyScale,
  headingTracking,
  guestName,
  className,
}: MengToSketchbookLandingPageProps) {
  const customization = useMemo<SketchbookCustomization>(
    () => ({
      headingFont,
      bodyFont,
      headingWeight,
      bodyWeight,
      primaryColor,
      headingScale,
      bodyScale,
      headingTracking,
      guestName,
    }),
    [
      headingFont,
      bodyFont,
      headingWeight,
      bodyWeight,
      primaryColor,
      headingScale,
      bodyScale,
      headingTracking,
      guestName,
    ]
  );

  return (
    <LandingPageFrame
      title={title}
      sourceUrl={sourceUrl}
      customization={customization}
      className={className}
    />
  );
}

export default MengToSketchbookLandingPage;
