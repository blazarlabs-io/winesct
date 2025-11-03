/**
 * CSV import/export utilities for wine collections
 */

import type { Wine } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

/**
 * Convert wines array to CSV format
 */
export function exportWinesToCSV(wines: Wine[]): string {
  const headers = [
    "ID",
    "Wine Collection Name",
    "Winery Name",
    "Country",
    "Wine Type",
    "Wine Colour",
    "UPC",
    "Bottle Size",
    "Alcohol Level",
    "Residual Sugar",
    "Controlled Designation of Origin",
    "Is Published",
    "Grapes (variety:percentage)",
    "Created At",
  ];

  const rows = wines.map((wine) => {
    const grapes =
      wine.grapes?.map((g) => `${g.variety}:${g.percentage}`).join(";") || "";

    return [
      wine.id,
      wine.wineCollectionName,
      wine.wineryName,
      wine.country,
      wine.wineType,
      wine.wineColour,
      wine.upc,
      wine.bottleSize,
      wine.alcoholLevel,
      wine.residualSugar || "",
      wine.controlledDesignationOfOrigin || "",
      wine.isPublished ? "true" : "false",
      grapes,
      wine.createdAt,
    ].map((field) => {
      // Escape fields containing commas or quotes
      const str = String(field || "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
  });

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
}

/**
 * Parse CSV file and convert to Wine objects
 */
export function importWinesFromCSV(csvContent: string): Partial<Wine>[] {
  const lines = csvContent.split("\n").filter((line) => line.trim());
  if (lines.length < 2) {
    throw new Error(
      "CSV file must contain at least a header row and one data row"
    );
  }

  const headers = lines[0]
    .split(",")
    .map((h) => h.trim().replace(/^"|"$/g, ""));

  const wines: Partial<Wine>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const values = parseCSVLine(line);

    if (values.length !== headers.length) {
      console.warn(
        `Row ${i + 1} has ${values.length} columns, expected ${headers.length}`
      );
      continue;
    }

    const wine: Partial<Wine> = {
      id: uuidv4(),
      wineCollectionName: values[headers.indexOf("Wine Collection Name")] || "",
      wineryName: values[headers.indexOf("Winery Name")] || "",
      country: values[headers.indexOf("Country")] || "",
      wineType: values[headers.indexOf("Wine Type")] || "Still",
      wineColour: values[headers.indexOf("Wine Colour")] || "Red",
      upc: values[headers.indexOf("UPC")] || "",
      bottleSize: values[headers.indexOf("Bottle Size")] || "",
      alcoholLevel: values[headers.indexOf("Alcohol Level")] || "",
      residualSugar: values[headers.indexOf("Residual Sugar")] || undefined,
      controlledDesignationOfOrigin:
        values[headers.indexOf("Controlled Designation of Origin")] ||
        undefined,
      isPublished: values[headers.indexOf("Is Published")] === "true",
      createdAt:
        values[headers.indexOf("Created At")] || new Date().toISOString(),
    };

    // Parse grapes
    const grapesStr = values[headers.indexOf("Grapes (variety:percentage)")];
    if (grapesStr) {
      wine.grapes = grapesStr
        .split(";")
        .map((g) => {
          const [variety, percentage] = g.split(":");
          return {
            variety: variety.trim(),
            percentage: parseFloat(percentage.trim()) || 0,
          };
        })
        .filter((g) => g.variety && g.percentage > 0);
    }

    wines.push(wine);
  }

  return wines;
}

/**
 * Parse a CSV line handling quoted fields
 */
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      // End of field
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  // Push last field
  values.push(current.trim());

  return values;
}

/**
 * Download CSV file
 */
export function downloadCSV(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
