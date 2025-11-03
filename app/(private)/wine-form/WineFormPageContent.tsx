"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { WineForm } from "@/components/wine/WineForm";
import { getWine } from "@/lib/firebase/firestore";
import type { Wine } from "@/lib/types";
import { Loader2 } from "lucide-react";

export function WineFormPageContent() {
  const searchParams = useSearchParams();
  const wineId = searchParams.get("wineId");
  const [wine, setWine] = useState<Wine | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadWine = async () => {
      if (wineId) {
        setLoading(true);
        try {
          const wineData = await getWine(wineId);
          setWine(wineData);
        } catch (error) {
          console.error("Error loading wine:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadWine();
  }, [wineId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <WineForm wineId={wineId || undefined} initialData={wine || undefined} />
  );
}
