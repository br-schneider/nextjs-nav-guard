"use client";

import { lazy, Suspense, useEffect, type ReactNode } from "react";

function Hydrated({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.providerHydrated = "";
  }, []);
  return children;
}

const Deferred = lazy(async () => {
  if (typeof window !== "undefined") {
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return { default: Hydrated };
});

export function HydrateAfterRouter({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <Deferred>{children}</Deferred>
    </Suspense>
  );
}
