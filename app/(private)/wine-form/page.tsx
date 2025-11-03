"use client";

import { Suspense } from "react";
import { WineFormPageContent } from "./WineFormPageContent";

export default function WineFormPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      }
    >
      <WineFormPageContent />
    </Suspense>
  );
}
