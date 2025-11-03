"use client";

import { useEffect, useState } from "react";
import { getAllWines } from "@/lib/firebase/admin";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Wine as WineIcon, ArrowLeft, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Wine } from "@/lib/types";

export default function AdminWinesPage() {
  const [wines, setWines] = useState<Wine[]>([]);
  const [filteredWines, setFilteredWines] = useState<Wine[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [publishedFilter, setPublishedFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWines();
  }, []);

  useEffect(() => {
    filterWines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wines, searchQuery, publishedFilter]);

  const loadWines = async () => {
    try {
      setLoading(true);
      const allWines = await getAllWines();
      setWines(allWines);
      setFilteredWines(allWines);
    } catch (error) {
      console.error("Error loading wines:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterWines = () => {
    let filtered = [...wines];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (wine) =>
          wine.wineCollectionName.toLowerCase().includes(query) ||
          wine.wineryName.toLowerCase().includes(query) ||
          wine.upc.toLowerCase().includes(query)
      );
    }

    if (publishedFilter !== "all") {
      const isPublished = publishedFilter === "published";
      filtered = filtered.filter((wine) => wine.isPublished === isPublished);
    }

    setFilteredWines(filtered);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading wines...</p>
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
          <h1 className="text-3xl font-bold">Wine Management</h1>
          <p className="text-muted-foreground">
            Manage all wines in the system
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name, winery or UPC..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select
                value={publishedFilter}
                onValueChange={setPublishedFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Publication status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="unpublished">Unpublished</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center text-sm text-muted-foreground">
                {filteredWines.length}{" "}
                {filteredWines.length === 1 ? "wine" : "wines"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wines Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredWines.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="py-8 text-center text-muted-foreground">
                No wines found
              </CardContent>
            </Card>
          ) : (
            filteredWines.map((wine) => (
              <Card key={wine.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {wine.wineCollectionName}
                      </CardTitle>
                      <CardDescription>{wine.wineryName}</CardDescription>
                    </div>
                    {wine.isPublished ? (
                      <Eye className="h-4 w-4 text-green-500" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">UPC: </span>
                    <span className="font-medium">{wine.upc}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Country: </span>
                    <span className="font-medium">{wine.country}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Type: </span>
                    <span className="font-medium">
                      {wine.wineType} - {wine.wineColour}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Alcohol: </span>
                    <span className="font-medium">{wine.alcoholLevel}%</span>
                  </div>
                  <div className="pt-2 text-xs text-muted-foreground">
                    Created: {new Date(wine.createdAt).toLocaleDateString()}
                  </div>
                  <Link href={`/wine/${wine.id}`}>
                    <Button variant="outline" className="mt-2 w-full">
                      View
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
