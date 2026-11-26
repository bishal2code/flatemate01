"use client";

import { Suspense } from "react";
import HeaderContent from "./HeaderContent";

export function SiteHeader() {
  return (
    <Suspense fallback={null}>
      <HeaderContent />
    </Suspense>
  );
}
