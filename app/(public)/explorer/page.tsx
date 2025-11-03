"use client";

import { useEffect, useState } from "react";
import { getPublishedWines } from "@/lib/firebase/firestore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import type { Wine } from "@/lib/types";
import { Wine as WineIcon, Search, Filter, X } from "lucide-react";

const WINE_TYPES = ["Still", "Sparkling", "Fortified"];
const WINE_COLORS = ["Red", "White", "Rosé"];

export default function ExplorerPage() {
  const [wines, setWines] = useState<Wine[]>([]);
  const [filteredWines, setFilteredWines] = useState<Wine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [colorFilter, setColorFilter] = useState<string>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  useEffect(() => {
    loadWines();
  }, []);

  useEffect(() => {
    filterWines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wines, searchQuery, typeFilter, colorFilter, countryFilter, sortBy]);

  const loadWines = async () => {
    try {
      setLoading(true);
      const publishedWines = await getPublishedWines();
      setWines(publishedWines);
      setFilteredWines(publishedWines);
    } catch (error) {
      console.error("Error loading wines:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterWines = () => {
    let filtered = [...wines];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (wine) =>
          wine.wineCollectionName.toLowerCase().includes(query) ||
          wine.wineryName.toLowerCase().includes(query) ||
          wine.country.toLowerCase().includes(query) ||
          wine.upc.toLowerCase().includes(query) ||
          wine.grapes.some((g) => g.variety.toLowerCase().includes(query))
      );
    }

    // Type filter
    if (typeFilter !== "all") {
      filtered = filtered.filter((wine) => wine.wineType === typeFilter);
    }

    // Color filter
    if (colorFilter !== "all") {
      filtered = filtered.filter((wine) => wine.wineColour === colorFilter);
    }

    // Country filter
    if (countryFilter !== "all") {
      filtered = filtered.filter((wine) => wine.country === countryFilter);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "name-asc":
          return a.wineCollectionName.localeCompare(b.wineCollectionName);
        case "name-desc":
          return b.wineCollectionName.localeCompare(a.wineCollectionName);
        case "alcohol-asc":
          return parseFloat(a.alcoholLevel) - parseFloat(b.alcoholLevel);
        case "alcohol-desc":
          return parseFloat(b.alcoholLevel) - parseFloat(a.alcoholLevel);
        default:
          return 0;
      }
    });

    setFilteredWines(filtered);
  };

  const getUniqueCountries = () => {
    const countries = new Set(wines.map((w) => w.country));
    return Array.from(countries).sort();
  };

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setColorFilter("all");
    setCountryFilter("all");
    setSortBy("newest");
  };

  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    (typeFilter !== "all" ? 1 : 0) +
    (colorFilter !== "all" ? 1 : 0) +
    (countryFilter !== "all" ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading wines...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold">Wine Explorer</h1>
          <p className="text-muted-foreground">
            Discover our wine collection with complete traceability
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search and Basic Filters */}
              <div className="grid gap-4 md:grid-cols-4">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, winery, country, UPC or grape..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    {WINE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={colorFilter} onValueChange={setColorFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Color" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All colors</SelectItem>
                    {WINE_COLORS.map((color) => (
                      <SelectItem key={color} value={color}>
                        {color}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Advanced Filters */}
              {showAdvancedFilters && (
                <div className="grid gap-4 border-t pt-4 md:grid-cols-3">
                  <Select
                    value={countryFilter}
                    onValueChange={setCountryFilter}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All countries</SelectItem>
                      {getUniqueCountries().map((country) => (
                        <SelectItem key={country} value={country}>
                          {country}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="oldest">Oldest</SelectItem>
                      <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                      <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                      <SelectItem value="alcohol-asc">Alcohol (Low)</SelectItem>
                      <SelectItem value="alcohol-desc">
                        Alcohol (High)
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      {filteredWines.length}{" "}
                      {filteredWines.length === 1 ? "wine" : "wines"}
                      {filteredWines.length !== wines.length
                        ? ` of ${wines.length}`
                        : ""}
                    </div>
                    {activeFiltersCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="h-8"
                      >
                        <X className="mr-2 h-3 w-3" />
                        Clear ({activeFiltersCount})
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Toggle Advanced Filters */}
              {!showAdvancedFilters && (
                <div className="flex items-center justify-between border-t pt-4">
                  <div className="text-sm text-muted-foreground">
                    {filteredWines.length} vino
                    {filteredWines.length !== 1 ? "s" : ""} encontrado
                    {filteredWines.length !== wines.length
                      ? ` de ${wines.length}`
                      : ""}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvancedFilters(true)}
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Advanced Filters
                  </Button>
                </div>
              )}

              {showAdvancedFilters && (
                <div className="flex justify-end border-t pt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    Hide Filters
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Wine Grid */}
        {filteredWines.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <WineIcon className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-2 text-lg font-semibold">No wines found</p>
              <p className="text-center text-muted-foreground">
                Try adjusting your search filters
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredWines.map((wine) => (
              <Card key={wine.id} className="overflow-hidden">
                <div className="relative h-64 w-full">
                  {wine.wineImageUrl ? (
                    <Image
                      src={wine.wineImageUrl}
                      alt={wine.wineCollectionName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-muted">
                      <WineIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="line-clamp-1">
                    {wine.wineCollectionName}
                  </CardTitle>
                  <CardDescription>{wine.wineryName}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-secondary px-3 py-1">
                      {wine.country}
                    </span>
                    <span className="rounded-full bg-secondary px-3 py-1">
                      {wine.wineType}
                    </span>
                    <span className="rounded-full bg-secondary px-3 py-1">
                      {wine.wineColour}
                    </span>
                  </div>
                  <Link href={`/wine/${wine.id}`}>
                    <Button className="w-full" variant="outline">
                      View
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
