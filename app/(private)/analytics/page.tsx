"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  getWineryByUserId,
  getWinesByWineryId,
} from "@/lib/firebase/firestore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Wine } from "@/lib/types";
import { TrendingUp, Wine as WineIcon, Eye, EyeOff } from "lucide-react";
import { LazyAnalyticsCharts } from "@/components/shared/LazyAnalyticsCharts";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

interface WineChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [wines, setWines] = useState<Wine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  const loadAnalytics = async () => {
    if (!user) return;

    try {
      setLoading(true);
      // Get winery first
      const winery = await getWineryByUserId(user.uid);
      if (winery) {
        const winesData = await getWinesByWineryId(winery.id);
        setWines(winesData);
      }
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = {
    totalWines: wines.length,
    publishedWines: wines.filter((w) => w.isPublished).length,
    unpublishedWines: wines.filter((w) => !w.isPublished).length,
  };

  // Chart data: Wines by Type
  const winesByType: WineChartData[] = Object.entries(
    wines.reduce((acc, wine) => {
      acc[wine.wineType] = (acc[wine.wineType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Chart data: Wines by Color
  const winesByColor: WineChartData[] = Object.entries(
    wines.reduce((acc, wine) => {
      acc[wine.wineColour] = (acc[wine.wineColour] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // Chart data: Wines by Country
  const winesByCountry: WineChartData[] = Object.entries(
    wines.reduce((acc, wine) => {
      acc[wine.country] = (acc[wine.country] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Chart data: Wines created over time (last 6 months)
  const winesOverTime = (() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString("es-ES", {
        month: "short",
        year: "numeric",
      });
      months[monthKey] = 0;
    }

    wines.forEach((wine) => {
      const wineDate = new Date(wine.createdAt);
      const monthKey = wineDate.toLocaleDateString("es-ES", {
        month: "short",
        year: "numeric",
      });
      if (months[monthKey] !== undefined) {
        months[monthKey]++;
      }
    });

    return Object.entries(months).map(([name, value]) => ({ name, value }));
  })();

  // Average alcohol level by type
  const avgAlcoholByType = Object.entries(
    wines.reduce((acc, wine) => {
      if (!acc[wine.wineType]) {
        acc[wine.wineType] = { sum: 0, count: 0 };
      }
      acc[wine.wineType].sum += parseFloat(wine.alcoholLevel) || 0;
      acc[wine.wineType].count++;
      return acc;
    }, {} as Record<string, { sum: number; count: number }>)
  ).map(([name, data]) => ({
    name,
    value: data.count > 0 ? data.sum / data.count : 0,
  }));

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  if (wines.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <WineIcon className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-2 text-lg font-semibold">No data to analyze</p>
            <p className="text-center text-muted-foreground">
              Add wines to your collection to see statistics and charts
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Analytics and Statistics</h1>
          <p className="text-muted-foreground">
            Detailed analysis of your wine collection
          </p>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Wines</CardTitle>
              <WineIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWines}</div>
              <p className="text-xs text-muted-foreground">
                In your collection
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Published</CardTitle>
              <Eye className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.publishedWines}</div>
              <p className="text-xs text-muted-foreground">
                {stats.totalWines > 0
                  ? Math.round((stats.publishedWines / stats.totalWines) * 100)
                  : 0}
                % of total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unpublished</CardTitle>
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.unpublishedWines}</div>
              <p className="text-xs text-muted-foreground">Drafts</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts - Lazy loaded for performance */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Wines by Type */}
          {winesByType.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Wines by Type</CardTitle>
                <CardDescription>Distribution of wines by type</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense
                  fallback={
                    <div className="flex h-[300px] items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  }
                >
                  <LazyAnalyticsCharts
                    winesByType={winesByType}
                    winesByColor={[]}
                    winesOverTime={[]}
                    avgAlcoholByType={[]}
                    winesByCountry={[]}
                  />
                </Suspense>
              </CardContent>
            </Card>
          )}

          {/* Wines by Color */}
          {winesByColor.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Wines by Color</CardTitle>
                <CardDescription>
                  Distribution of wines by color
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense
                  fallback={
                    <div className="flex h-[300px] items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  }
                >
                  <LazyAnalyticsCharts
                    winesByType={[]}
                    winesByColor={winesByColor}
                    winesOverTime={[]}
                    avgAlcoholByType={[]}
                    winesByCountry={[]}
                  />
                </Suspense>
              </CardContent>
            </Card>
          )}

          {/* Wines Over Time */}
          {winesOverTime.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Wines Created per Month</CardTitle>
                <CardDescription>
                  Timeline evolution of your collection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense
                  fallback={
                    <div className="flex h-[300px] items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  }
                >
                  <LazyAnalyticsCharts
                    winesByType={[]}
                    winesByColor={[]}
                    winesOverTime={winesOverTime}
                    avgAlcoholByType={[]}
                    winesByCountry={[]}
                  />
                </Suspense>
              </CardContent>
            </Card>
          )}

          {/* Average Alcohol by Type */}
          {avgAlcoholByType.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Average Alcohol by Type</CardTitle>
                <CardDescription>
                  Average alcohol level by wine type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense
                  fallback={
                    <div className="flex h-[300px] items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  }
                >
                  <LazyAnalyticsCharts
                    winesByType={[]}
                    winesByColor={[]}
                    winesOverTime={[]}
                    avgAlcoholByType={avgAlcoholByType}
                    winesByCountry={[]}
                  />
                </Suspense>
              </CardContent>
            </Card>
          )}

          {/* Top Countries */}
          {winesByCountry.length > 0 && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Top 5 Countries</CardTitle>
                <CardDescription>
                  Countries with most wines in your collection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense
                  fallback={
                    <div className="flex h-[300px] items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  }
                >
                  <LazyAnalyticsCharts
                    winesByType={[]}
                    winesByColor={[]}
                    winesOverTime={[]}
                    avgAlcoholByType={[]}
                    winesByCountry={winesByCountry}
                  />
                </Suspense>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
