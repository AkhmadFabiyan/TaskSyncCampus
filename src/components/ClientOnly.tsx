"use client";
import { Suspense, use } from "react";
import { browser } from "react-dom";

function Gate({ children }: { children: React.ReactNode }) {
  use(browser("Data tersimpan di localStorage browser."));
  return children;
}

/** Renders children only in the browser; the fallback is the prerendered HTML. */
export function ClientOnly({ children, fallback = null }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
