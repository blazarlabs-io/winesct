"use client";

import { useEffect, useState } from "react";
import { getAllWineries } from "@/lib/firebase/admin";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Building2, ArrowLeft, MapPin } from "lucide-react";
import Link from "next/link";
import type { WineryGeneralInfo } from "@/lib/types";

export default function AdminWineriesPage() {
  const [wineries, setWineries] = useState<WineryGeneralInfo[]>([]);
  const [filteredWineries, setFilteredWineries] = useState<WineryGeneralInfo[]>(
    []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWineries();
  }, []);

  useEffect(() => {
    filterWineries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wineries, searchQuery]);

  const loadWineries = async () => {
    try {
      setLoading(true);
      const allWineries = await getAllWineries();
      setWineries(allWineries);
      setFilteredWineries(allWineries);
    } catch (error) {
      console.error("Error loading wineries:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterWineries = () => {
    let filtered = [...wineries];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (winery) =>
          winery.name.toLowerCase().includes(query) ||
          winery.grapeVarieties.toLowerCase().includes(query)
      );
    }

    setFilteredWineries(filtered);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading wineries...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <Link href="/admin/dashboard">
            <Button variant="ghost" size="sm" className="mb-2">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Winery Management</h1>
          <p className="text-muted-foreground">
            Manage all wineries in the system
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name or grape varieties..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                {filteredWineries.length}{" "}
                {filteredWineries.length === 1 ? "winery" : "wineries"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wineries Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredWineries.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center text-muted-foreground">
                No wineries found
              </CardContent>
            </Card>
          ) : (
            filteredWineries.map((winery) => (
              <Card key={winery.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    {winery.name}
                  </CardTitle>
                  <CardDescription>
                    Founded in {winery.foundedOn}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">
                      Wine Collections:{" "}
                    </span>
                    <span className="font-medium">{winery.collections}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Surface: </span>
                    <span className="font-medium">
                      {winery.vineyardsSurface} ha
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">
                      Bottles/year:{" "}
                    </span>
                    <span className="font-medium">
                      {winery.noOfBottlesProducedPerYear}
                    </span>
                  </div>
                  {winery.wineryHeadquarters?.address && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mt-0.5" />
                      <span className="line-clamp-2">
                        {winery.wineryHeadquarters.address}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 text-xs text-muted-foreground">
                    Updated: {new Date(winery.updatedAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
