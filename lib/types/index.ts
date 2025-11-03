/**
 * Core TypeScript interfaces for Wine Traceability Platform
 * All types follow strict TypeScript patterns with no 'any' types
 */

export interface CoordinateInterface {
  latitude: number;
  longitude: number;
  address?: string; // Optional formatted address
}

export interface WineryRepresentative {
  name: string;
  email: string;
  phone: string;
}

export interface WineryGeneralInfo {
  id: string;
  userId: string; // Firebase Auth UID
  name: string;
  foundedOn: string; // ISO date string
  logo: string; // Firebase Storage URL
  collections: string; // Number of wine collections
  vineyardsSurface: string; // In hectares
  noOfBottlesProducedPerYear: string;
  grapeVarieties: string; // Comma-separated list
  lastUpdated: string; // ISO timestamp
  certifications: string[]; // EU certifications
  wineryHeadquarters: CoordinateInterface;
  wineryRepresentative: WineryRepresentative;
  createdAt: string; // Firestore timestamp
  updatedAt: string; // Firestore timestamp
}

export interface Grape {
  variety: string;
  percentage: number;
  origin?: string; // Vineyard or region
}

export interface BlendIngredients {
  grapes: Grape[];
  additionalNotes?: string;
}

export interface Wine {
  id: string; // Firestore document ID
  upc: string; // Universal Product Code
  wineryName: string;
  wineryId: string; // Reference to winery
  ownerUserId?: string; // User ID of the winery owner (for security rules, optional for old wines)
  wineCollectionName: string;
  country: string; // ISO country code (e.g., "FR", "IT", "ES")
  wineType: string; // "Still", "Sparkling", "Fortified"
  bottleSize: string; // "750ml", "1.5L", etc.
  wineColour: string; // "Red", "White", "Rosé"
  alcoholLevel: string; // ABV percentage
  controlledDesignationOfOrigin: string; // EU PDO/PGI
  wineImageUrl: string; // Firebase Storage URL
  qrCodeUrl: string; // Firebase Storage URL
  grapes: Grape[];
  blendIngredients: BlendIngredients;
  residualSugar: string; // Grams per liter
  isPublished: boolean; // Visibility in public explorer
  createdAt: string; // Firestore timestamp
  updatedAt: string; // Firestore timestamp
}

export interface UserProfile {
  uid: string; // Firebase Auth UID
  email: string;
  displayName: string;
  wineryId?: string; // Reference to associated winery
  role: "winery_owner" | "admin";
  createdAt: string;
  lastLogin: string;
}

// Form input types
export interface WineryFormData {
  name: string;
  foundedOn: string;
  logo?: File | string; // File for new upload, string for existing URL
  collections: string;
  vineyardsSurface: string;
  noOfBottlesProducedPerYear: string;
  grapeVarieties: string;
  certifications: string[];
  wineryHeadquarters: CoordinateInterface;
  wineryRepresentative: WineryRepresentative;
}

export interface WineFormData {
  upc: string;
  wineCollectionName: string;
  country: string;
  wineType: string;
  bottleSize: string;
  wineColour: string;
  alcoholLevel: string;
  controlledDesignationOfOrigin: string;
  wineImage?: File | string;
  grapes: Grape[];
  residualSugar: string;
  isPublished: boolean;
}
