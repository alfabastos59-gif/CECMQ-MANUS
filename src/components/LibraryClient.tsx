import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";

const LibraryRoot = lazy(() => import("@/LibraryRoot"));

export function LibraryClient() {
  return (
    <ClientOnly fallback={<div className="min-h-screen bg-background" />}>
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <LibraryRoot />
      </Suspense>
    </ClientOnly>
  );
}
