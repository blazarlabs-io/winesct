/**
 * Admin utilities for user management and platform administration
 */

import { getDocuments } from "./firestore";
import type { UserProfile, WineryGeneralInfo, Wine } from "@/lib/types";

/**
 * Get all users (admin only)
 */
export async function getAllUsers(): Promise<UserProfile[]> {
  return getDocuments<UserProfile>("users", []);
}

/**
 * Get all wineries (admin only)
 */
export async function getAllWineries(): Promise<WineryGeneralInfo[]> {
  return getDocuments<WineryGeneralInfo>("wineries", []);
}

/**
 * Get all wines (admin only)
 */
export async function getAllWines(): Promise<Wine[]> {
  return getDocuments<Wine>("wines", []);
}

/**
 * Check if user is admin
 */
export function isAdmin(userProfile: UserProfile | null): boolean {
  return userProfile?.role === "admin";
}
