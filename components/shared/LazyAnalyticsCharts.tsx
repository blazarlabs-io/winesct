"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

interface WineChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

interface LazyAnalyticsChartsProps {
  winesByType: WineChartData[];
  winesByColor: WineChartData[];
  winesOverTime: WineChartData[];
  avgAlcoholByType: WineChartData[];
  winesByCountry: WineChartData[];
}

// Lazy load Recharts to reduce initial bundle size
const AnalyticsCharts = dynamic(
  () =>
    import("./AnalyticsCharts").then((mod) => ({
      default: mod.AnalyticsCharts,
    })),
  {
    loading: () => (
      <div className="flex h-[300px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
    ssr: false, // Charts require client-side rendering
  }
);

export function LazyAnalyticsCharts(props: LazyAnalyticsChartsProps) {
  return <AnalyticsCharts {...props} />;
}
