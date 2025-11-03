/**
 * Firebase Storage utilities for file uploads
 */

import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "./config";

/**
 * Upload a file to Firebase Storage
 */
export async function uploadFile(
  path: string,
  file: File | Blob,
  metadata?: { contentType?: string }
): Promise<string> {
  try {
    const storageRef = ref(storage, path);
    const uploadMetadata = metadata || {};

    await uploadBytes(storageRef, file, uploadMetadata);
    const downloadURL = await getDownloadURL(storageRef);

    return downloadURL;
  } catch (error) {
    console.error(`Error uploading file to ${path}:`, error);
    throw error;
  }
}

/**
 * Upload an image file (validates file type and size)
 */
export async function uploadImage(
  path: string,
  file: File,
  maxSizeMB = 5
): Promise<string> {
  // Validate file type
  const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!validTypes.includes(file.type)) {
    throw new Error(
      "Tipo de archivo no válido. Solo se permiten imágenes (JPG, PNG, WebP)"
    );
  }

  // Validate file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error(`El archivo es demasiado grande. Máximo ${maxSizeMB}MB`);
  }

  return uploadFile(path, file, { contentType: file.type });
}

/**
 * Delete a file from Firebase Storage
 */
export async function deleteFile(path: string): Promise<void> {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch (error) {
    console.error(`Error deleting file ${path}:`, error);
    // Don't throw if file doesn't exist
    if ((error as { code?: string }).code !== "storage/object-not-found") {
      throw error;
    }
  }
}

/**
 * Generate a unique file path for wine images
 */
export function getWineImagePath(wineId: string, filename: string): string {
  const extension = filename.split(".").pop();
  return `images/wines/${wineId}/${Date.now()}.${extension}`;
}

/**
 * Generate a unique file path for winery logos
 */
export function getWineryLogoPath(wineryId: string, filename: string): string {
  const extension = filename.split(".").pop();
  return `images/wineries/${wineryId}/logo.${extension}`;
}

/**
 * Generate a path for QR codes
 */
export function getQRCodePath(wineId: string): string {
  return `qr-codes/${wineId}.png`;
}
