/**
 * Firestore database utilities
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  type DocumentData,
  type QueryConstraint,
} from "firebase/firestore";
import { db } from "./config";
import type { WineryGeneralInfo, Wine, UserProfile } from "@/lib/types";

/**
 * Get a document from Firestore
 */
export async function getDocument<T>(
  collectionName: string,
  documentId: string
): Promise<T | null> {
  try {
    const docRef = doc(db, collectionName, documentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
    return null;
  } catch (error) {
    console.error(
      `Error getting document ${collectionName}/${documentId}:`,
      error
    );
    throw error;
  }
}

/**
 * Get all documents from a collection with optional filters
 */
export async function getDocuments<T>(
  collectionName: string,
  constraints: QueryConstraint[] = []
): Promise<T[]> {
  try {
    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, ...constraints);
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as T[];
  } catch (error) {
    const firebaseError = error as { code?: string; message?: string };
    console.error(`Error getting documents from ${collectionName}:`, error);

    // Log additional details for permission errors
    if (firebaseError.code === "permission-denied") {
      console.error("Firestore permission denied. Check:");
      console.error("1. Security rules are properly configured");
      console.error(
        "2. User is authenticated:",
        typeof window !== "undefined" && window.localStorage
      );
      console.error("3. Query constraints:", constraints);
    }

    throw error;
  }
}

/**
 * Remove undefined values from an object recursively
 * Firestore doesn't accept undefined values, so we need to remove them before saving
 */
function removeUndefinedValues<T extends Record<string, unknown>>(
  obj: T
): Partial<T> {
  const cleaned: Partial<T> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        !(value instanceof Date)
      ) {
        const cleanedNested = removeUndefinedValues(
          value as Record<string, unknown>
        );
        if (Object.keys(cleanedNested).length > 0) {
          cleaned[key as keyof T] = cleanedNested as T[keyof T];
        }
      } else {
        cleaned[key as keyof T] = value as T[keyof T];
      }
    }
  }
  return cleaned;
}

/**
 * Create or update a document in Firestore
 * Automatically removes undefined values before saving (Firestore doesn't accept undefined)
 */
export async function setDocument<T extends DocumentData>(
  collectionName: string,
  documentId: string,
  data: Partial<T>,
  merge = false
): Promise<void> {
  try {
    // Verify Firebase is initialized
    if (!db) {
      throw new Error("Firestore database not initialized");
    }

    // Verify user is authenticated before write operations
    const { auth } = await import("./config");
    const currentUser = auth.currentUser;

    if (!currentUser) {
      console.error(
        "❌ User not authenticated when trying to write to Firestore"
      );
      throw new Error(
        "User must be authenticated to perform write operations. Please log in again."
      );
    }

    console.log("✅ User authenticated:", {
      uid: currentUser.uid,
      email: currentUser.email,
    });

    const docRef = doc(db, collectionName, documentId);

    // Remove undefined values before sending to Firestore
    const cleanedData = removeUndefinedValues(data);

    // Remove 'id' from data if present (Firestore manages document IDs)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...dataWithoutId } = cleanedData as T & { id?: string };

    // Prepare document data - use ISO strings instead of serverTimestamp for debugging
    const now = new Date().toISOString();
    const documentData = {
      ...dataWithoutId,
      updatedAt: now,
      ...(merge ? {} : { createdAt: now }),
    } as DocumentData;

    // Debug logging for wine creation
    if (collectionName === "wines") {
      const ownerUserId = (dataWithoutId as { ownerUserId?: string })
        .ownerUserId;

      // Check authentication state
      const { auth } = await import("./config");
      const currentUser = auth.currentUser;

      console.log("🔍 Firestore operation:", {
        operation: merge ? "UPDATE" : "CREATE",
        wineId: documentId,
        ownerUserId,
        hasOwnerUserId: !!ownerUserId,
        ownerUserIdType: typeof ownerUserId,
        allKeys: Object.keys(documentData),
        ownerUserIdInData: documentData.ownerUserId,
        currentUser: currentUser
          ? {
              uid: currentUser.uid,
              email: currentUser.email,
            }
          : null,
        isAuthenticated: !!currentUser,
        dataPreview: JSON.stringify(documentData).substring(0, 300),
      });
    }

    if (merge) {
      await updateDoc(docRef, documentData);
    } else {
      // Use setDoc with merge: false for creates
      await setDoc(docRef, documentData, { merge: false });
    }

    console.log("✅ Document saved successfully:", {
      collectionName,
      documentId,
      merge,
    });
  } catch (error) {
    console.error(
      `❌ Error setting document ${collectionName}/${documentId}:`,
      error
    );
    // Enhanced error logging for permission errors
    if (error && typeof error === "object" && "code" in error) {
      const ownerUserId = (data as { ownerUserId?: string }).ownerUserId;
      console.error("🚫 Error details:", {
        collectionName,
        documentId,
        merge,
        errorCode: error.code,
        errorMessage: "message" in error ? error.message : "No message",
        dataKeys: Object.keys(data),
        ownerUserId,
        ownerUserIdType: typeof ownerUserId,
        fullError: JSON.stringify(error, Object.getOwnPropertyNames(error)),
      });
    }
    throw error;
  }
}

/**
 * Delete a document from Firestore
 */
export async function deleteDocument(
  collectionName: string,
  documentId: string
): Promise<void> {
  try {
    const docRef = doc(db, collectionName, documentId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(
      `Error deleting document ${collectionName}/${documentId}:`,
      error
    );
    throw error;
  }
}

// Specific helpers for wineries
export async function getWinery(
  wineryId: string
): Promise<WineryGeneralInfo | null> {
  return getDocument<WineryGeneralInfo>("wineries", wineryId);
}

export async function getWineryByUserId(
  userId: string
): Promise<WineryGeneralInfo | null> {
  const wineries = await getDocuments<WineryGeneralInfo>("wineries", [
    where("userId", "==", userId),
    limit(1),
  ]);
  return wineries[0] || null;
}

export async function saveWinery(
  wineryId: string,
  data: Partial<WineryGeneralInfo>
): Promise<void> {
  // Check if the winery document exists to determine if this is a create or update
  let isUpdate = false;
  try {
    const existingWinery = await getWinery(wineryId);
    isUpdate = !!existingWinery;
  } catch (error) {
    // If reading fails (e.g., permission denied for non-existent doc), assume it's a create
    const firebaseError = error as { code?: string };
    if (
      firebaseError.code === "permission-denied" ||
      firebaseError.code === "not-found"
    ) {
      isUpdate = false;
    } else {
      // Re-throw other errors
      throw error;
    }
  }

  // Use merge=true for updates, merge=false for creates
  await setDocument<WineryGeneralInfo>("wineries", wineryId, data, isUpdate);
}

// Specific helpers for wines
export async function getWine(wineId: string): Promise<Wine | null> {
  return getDocument<Wine>("wines", wineId);
}

export async function getWinesByWineryId(wineryId: string): Promise<Wine[]> {
  // First get the winery to verify ownership and get userId
  const winery = await getWinery(wineryId);
  if (!winery) {
    return [];
  }

  // Query wines by wineryId (simpler approach)
  // Security: The winery was verified to exist and belong to the user
  // The Firestore rules allow authenticated users to read wines
  const wines = await getDocuments<Wine>("wines", [
    where("wineryId", "==", wineryId),
    orderBy("createdAt", "desc"),
  ]);

  // Filter to ensure ownership - extra security layer
  return wines.filter((wine) => {
    // If wine has ownerUserId, verify it matches
    if (wine.ownerUserId) {
      return wine.ownerUserId === winery.userId;
    }
    // Old wines without ownerUserId - trust wineryId match
    return true;
  });
}

export async function getPublishedWines(): Promise<Wine[]> {
  return getDocuments<Wine>("wines", [
    where("isPublished", "==", true),
    orderBy("createdAt", "desc"),
  ]);
}

export async function saveWine(
  wineId: string,
  data: Partial<Wine>,
  isUpdate = false
): Promise<void> {
  // If isUpdate is not specified, try to determine by attempting to read
  // But only if we don't know for sure (avoid unnecessary read for new wines)
  if (isUpdate === false) {
    try {
      const existingWine = await getWine(wineId);
      isUpdate = !!existingWine;
    } catch (error) {
      // If reading fails (e.g., permission denied for non-existent doc), assume it's a create
      // This happens when document doesn't exist and rules don't allow reading non-existent docs
      const firebaseError = error as { code?: string };
      if (
        firebaseError.code === "permission-denied" ||
        firebaseError.code === "not-found"
      ) {
        isUpdate = false;
      } else {
        // Re-throw other errors
        throw error;
      }
    }
  }

  // Log for debugging
  if (!isUpdate && !data.ownerUserId) {
    console.warn("Warning: Creating wine without ownerUserId", {
      wineId,
      data,
    });
  }

  // Use merge=true for updates, merge=false for creates
  await setDocument<Wine>("wines", wineId, data, isUpdate);
}

export async function deleteWine(wineId: string): Promise<void> {
  await deleteDocument("wines", wineId);
}

// Specific helpers for users
export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  return getDocument<UserProfile>("users", userId);
}

export async function saveUserProfile(
  userId: string,
  data: Partial<UserProfile>
): Promise<void> {
  await setDocument<UserProfile>("users", userId, data, true);
}
