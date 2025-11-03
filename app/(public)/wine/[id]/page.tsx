"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getWine } from "@/lib/firebase/firestore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import type { Wine } from "@/lib/types";
import { QRCodeDisplay } from "@/components/wine/QRCodeDisplay";
import { generateWinePDF } from "@/lib/utils/pdf";
import { Loader2, Share2, Download } from "lucide-react";

export default function WineDetailsPage() {
  const params = useParams();
  const wineId = params.id as string;
  const [wine, setWine] = useState<Wine | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (wineId) {
      loadWine();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wineId]);

  const loadWine = async () => {
    try {
      setLoading(true);
      const wineData = await getWine(wineId);
      setWine(wineData);
    } catch (error) {
      console.error("Error loading wine:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share && wine) {
      try {
        await navigator.share({
          title: wine.wineCollectionName,
          text: `Descubre ${wine.wineCollectionName} de ${wine.wineryName}`,
          url: window.location.href,
        });
      } catch {
        // User cancelled or error
        console.log("Share cancelled");
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard");
    }
  };

  const handleExportPDF = async () => {
    if (!wine) return;
    try {
      await generateWinePDF(wine);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!wine) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold">Wine not found</p>
          <p className="text-muted-foreground">
            The wine you're looking for doesn't exist or isn't available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-2">
          {/* Left Column - Image */}
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="relative aspect-[3/4] w-full">
                {wine.wineImageUrl ? (
                  <Image
                    src={wine.wineImageUrl}
                    alt={wine.wineCollectionName}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-muted">
                    <p className="text-muted-foreground">Sin imagen</p>
                  </div>
                )}
              </div>
            </Card>

            {/* QR Code */}
            {wine.qrCodeUrl && (
              <Card>
                <CardHeader>
                  <CardTitle>QR Traceability Code</CardTitle>
                  <CardDescription>
                    Scan to access this information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <QRCodeDisplay
                    qrCodeUrl={wine.qrCodeUrl}
                    wineName={wine.wineCollectionName}
                  />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            <div>
              <h1 className="mb-2 text-4xl font-bold">
                {wine.wineCollectionName}
              </h1>
              <p className="text-xl text-muted-foreground">{wine.wineryName}</p>
            </div>

            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Country:</span>
                  <span className="font-medium">{wine.country}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium">{wine.wineType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Color:</span>
                  <span className="font-medium">{wine.wineColour}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bottle Size:</span>
                  <span className="font-medium">{wine.bottleSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">UPC:</span>
                  <span className="font-medium">{wine.upc}</span>
                </div>
              </CardContent>
            </Card>

            {/* Technical Details */}
            <Card>
              <CardHeader>
                <CardTitle>Technical Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Alcohol (ABV):</span>
                  <span className="font-medium">{wine.alcoholLevel}%</span>
                </div>
                {wine.residualSugar && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Residual Sugar:
                    </span>
                    <span className="font-medium">
                      {wine.residualSugar} g/L
                    </span>
                  </div>
                )}
                {wine.controlledDesignationOfOrigin && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Designation:</span>
                    <span className="font-medium">
                      {wine.controlledDesignationOfOrigin}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Grape Composition */}
            {wine.grapes && wine.grapes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Grapes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {wine.grapes.map((grape, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-muted-foreground">
                          {grape.variety}
                        </span>
                        <span className="font-medium">{grape.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                onClick={handleShare}
                variant="outline"
                className="flex-1"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button
                onClick={handleExportPDF}
                variant="outline"
                className="flex-1"
              >
                <Download className="mr-2 h-4 w-4" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
