/**
 * Utility function for conditional class names
 * Used with Tailwind CSS and shadcn/ui components
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
