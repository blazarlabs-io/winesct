"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { CoordinateInterface } from "@/lib/types";

interface MapPickerProps {
  initialCoordinates?: CoordinateInterface;
  onSelect: (coordinates: CoordinateInterface) => void;
  onClose: () => void;
}

// Lazy load MapPicker to reduce initial bundle size
const MapPicker = dynamic(
  () => import("./MapPicker").then((mod) => ({ default: mod.MapPicker })),
  {
    loading: () => (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
    ssr: false, // Google Maps requires client-side only
  }
);

export function LazyMapPicker(props: MapPickerProps) {
  return <MapPicker {...props} />;
}
