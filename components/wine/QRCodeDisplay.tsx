"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface QRCodeDisplayProps {
  qrCodeUrl: string;
  wineName: string;
}

export function QRCodeDisplay({ qrCodeUrl, wineName }: QRCodeDisplayProps) {
  const handleDownload = async () => {
    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-${wineName.replace(/\s+/g, "-")}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading QR code:", error);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative h-64 w-64 overflow-hidden rounded-lg border">
        <Image
          src={qrCodeUrl}
          alt={`QR Code for ${wineName}`}
          fill
          className="object-contain"
        />
      </div>
      <Button onClick={handleDownload} variant="outline" className="w-full">
        <Download className="mr-2 h-4 w-4" />
        Descargar QR
      </Button>
    </div>
  );
}
