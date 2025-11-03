/**
 * PDF generation utilities using jsPDF and html2canvas
 */

import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import type { Wine, WineryGeneralInfo } from "@/lib/types";

/**
 * Generate PDF for a single wine
 */
export async function generateWinePDF(
  wine: Wine,
  winery?: WineryGeneralInfo
): Promise<void> {
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  let yPosition = 20;

  // Title
  pdf.setFontSize(20);
  pdf.text(wine.wineCollectionName, pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 10;

  pdf.setFontSize(14);
  pdf.text(wine.wineryName || winery?.name || "", pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 15;

  // Basic Information Section
  pdf.setFontSize(16);
  pdf.text("Información Básica", 20, yPosition);
  yPosition += 10;

  pdf.setFontSize(12);
  const basicInfo = [
    [`UPC:`, wine.upc],
    [`País:`, wine.country],
    [`Tipo:`, wine.wineType],
    [`Color:`, wine.wineColour],
    [`Tamaño de Botella:`, wine.bottleSize],
  ];

  basicInfo.forEach(([label, value]) => {
    pdf.setFont("helvetica", "bold");
    pdf.text(label, 25, yPosition);
    pdf.setFont("helvetica", "normal");
    pdf.text(value || "N/A", 60, yPosition);
    yPosition += 7;
  });

  yPosition += 5;

  // Technical Details Section
  if (yPosition > pageHeight - 50) {
    pdf.addPage();
    yPosition = 20;
  }

  pdf.setFontSize(16);
  pdf.text("Detalles Técnicos", 20, yPosition);
  yPosition += 10;

  pdf.setFontSize(12);
  const technicalInfo = [
    [`Alcohol (ABV):`, `${wine.alcoholLevel}%`],
    [
      `Azúcar Residual:`,
      wine.residualSugar ? `${wine.residualSugar} g/L` : "N/A",
    ],
    [`Denominación:`, wine.controlledDesignationOfOrigin || "N/A"],
  ];

  technicalInfo.forEach(([label, value]) => {
    pdf.setFont("helvetica", "bold");
    pdf.text(label, 25, yPosition);
    pdf.setFont("helvetica", "normal");
    pdf.text(value, 60, yPosition);
    yPosition += 7;
  });

  yPosition += 5;

  // Grape Composition Section
  if (yPosition > pageHeight - 50) {
    pdf.addPage();
    yPosition = 20;
  }

  if (wine.grapes && wine.grapes.length > 0) {
    pdf.setFontSize(16);
    pdf.text("Composición de Uvas", 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(12);
    wine.grapes.forEach((grape) => {
      pdf.setFont("helvetica", "normal");
      pdf.text(`${grape.variety}: ${grape.percentage}%`, 25, yPosition);
      yPosition += 7;
    });
  }

  // QR Code section (if available)
  if (wine.qrCodeUrl) {
    if (yPosition > pageHeight - 80) {
      pdf.addPage();
      yPosition = 20;
    }

    yPosition += 10;
    pdf.setFontSize(14);
    pdf.text("Código QR de Trazabilidad", pageWidth / 2, yPosition, {
      align: "center",
    });
    yPosition += 5;

    // Note: To add QR code image, we would need to fetch and convert it
    pdf.setFontSize(10);
    pdf.text(
      "Escanea el código QR para más información",
      pageWidth / 2,
      yPosition,
      {
        align: "center",
      }
    );
  }

  // Footer
  pdf.setFontSize(10);
  pdf.text(
    `Generado el ${new Date().toLocaleDateString("es-ES")}`,
    pageWidth / 2,
    pageHeight - 10,
    { align: "center" }
  );

  // Save PDF
  pdf.save(`${wine.wineCollectionName.replace(/\s+/g, "-")}-${wine.id}.pdf`);
}

/**
 * Generate PDF for wine collection (list)
 */
export async function generateCollectionPDF(
  wines: Wine[],
  winery?: WineryGeneralInfo
): Promise<void> {
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  let yPosition = 20;

  // Title
  pdf.setFontSize(20);
  pdf.text(
    winery ? `Colección de Vinos - ${winery.name}` : "Colección de Vinos",
    pageWidth / 2,
    yPosition,
    { align: "center" }
  );
  yPosition += 15;

  pdf.setFontSize(12);
  pdf.text(`Total de vinos: ${wines.length}`, pageWidth / 2, yPosition, {
    align: "center",
  });
  yPosition += 15;

  // Wine list
  wines.forEach((wine, index) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 40) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text(`${index + 1}. ${wine.wineCollectionName}`, 20, yPosition);
    yPosition += 7;

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");
    const info = [
      `Bodega: ${wine.wineryName}`,
      `País: ${wine.country} | Tipo: ${wine.wineType} | Color: ${wine.wineColour}`,
      `Alcohol: ${wine.alcoholLevel}% | UPC: ${wine.upc}`,
      wine.isPublished ? "✓ Publicado" : "✗ No publicado",
    ];

    info.forEach((text) => {
      pdf.text(text, 25, yPosition);
      yPosition += 5;
    });

    yPosition += 5;
  });

  // Footer
  pdf.setFontSize(10);
  pdf.text(
    `Generado el ${new Date().toLocaleDateString("es-ES")}`,
    pageWidth / 2,
    pageHeight - 10,
    { align: "center" }
  );

  // Save PDF
  const filename = winery
    ? `Coleccion-${winery.name.replace(/\s+/g, "-")}.pdf`
    : `Coleccion-Vinos-${Date.now()}.pdf`;
  pdf.save(filename);
}
