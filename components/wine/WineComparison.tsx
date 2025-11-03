"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import Link from "next/link";
import type { Wine } from "@/lib/types";
import { X } from "lucide-react";

interface WineComparisonProps {
  wines: Wine[];
}

export function WineComparison({ wines }: WineComparisonProps) {
  const [selectedWineIds, setSelectedWineIds] = useState<string[]>([]);

  const addWineToComparison = (wineId: string) => {
    if (selectedWineIds.length >= 3) {
      alert("You can compare up to 3 wines at a time");
      return;
    }
    if (!selectedWineIds.includes(wineId)) {
      setSelectedWineIds([...selectedWineIds, wineId]);
    }
  };

  const removeWineFromComparison = (wineId: string) => {
    setSelectedWineIds(selectedWineIds.filter((id) => id !== wineId));
  };

  const selectedWines = selectedWineIds
    .map((id) => wines.find((w) => w.id === id))
    .filter((w): w is Wine => w !== undefined);

  const availableWines = wines.filter((w) => !selectedWineIds.includes(w.id));

  return (
    <div className="space-y-4">
      {/* Add wines to comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Compare Wines</CardTitle>
          <CardDescription>
            Select up to 3 wines to compare side by side
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Select
              value=""
              onValueChange={(value) => {
                if (value) addWineToComparison(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Add wine to compare" />
              </SelectTrigger>
              <SelectContent>
                {availableWines.map((wine) => (
                  <SelectItem key={wine.id} value={wine.id}>
                    {wine.wineCollectionName} - {wine.wineryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Comparison table */}
      {selectedWines.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Comparison</CardTitle>
            <CardDescription>
              Comparing {selectedWines.length} wine(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border p-2 text-left">Property</th>
                    {selectedWines.map((wine) => (
                      <th
                        key={wine.id}
                        className="border p-2 text-left relative"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-2"
                          onClick={() => removeWineFromComparison(wine.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <div className="pr-8">
                          {wine.wineImageUrl && (
                            <Image
                              src={wine.wineImageUrl}
                              alt={wine.wineCollectionName}
                              width={100}
                              height={133}
                              className="mb-2 rounded object-cover"
                            />
                          )}
                          <Link
                            href={`/wine/${wine.id}`}
                            className="font-semibold hover:underline"
                          >
                            {wine.wineCollectionName}
                          </Link>
                          <p className="text-sm text-muted-foreground">
                            {wine.wineryName}
                          </p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-2 font-medium">Country</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.country}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">Type</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.wineType}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">Color</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.wineColour}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">Alcohol %</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.alcoholLevel}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">Bottle Size</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.bottleSize}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">UPC</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.upc}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">Grapes</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.grapes
                          ?.map((g) => `${g.variety} (${g.percentage}%)`)
                          .join(", ") || "N/A"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border p-2 font-medium">Designation</td>
                    {selectedWines.map((wine) => (
                      <td key={wine.id} className="border p-2">
                        {wine.controlledDesignationOfOrigin || "N/A"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
