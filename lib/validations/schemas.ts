/**
 * Zod validation schemas for all forms and data structures
 */

import { z } from "zod";

// Coordinate validation
export const coordinateSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().optional(),
});

// Winery Representative validation (all fields optional)
export const wineryRepresentativeSchema = z
  .object({
    name: z.string().optional(),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional(),
  })
  .refine(
    (data) => {
      // If any field is provided, name must be at least 2 characters if provided
      if (data.name && data.name.length > 0) {
        return data.name.length >= 2;
      }
      return true;
    },
    {
      message: "Name must be at least 2 characters",
      path: ["name"],
    }
  );

// Winery Form validation (only name is required)
export const wineryFormSchema = z.object({
  name: z.string().min(2, "Winery name must be at least 2 characters"),
  foundedOn: z.string().optional(),
  collections: z.string().optional(),
  vineyardsSurface: z.string().optional(),
  noOfBottlesProducedPerYear: z.string().optional(),
  grapeVarieties: z.string().optional(),
  certifications: z.array(z.string()).optional(),
  wineryHeadquarters: coordinateSchema.optional(),
  wineryRepresentative: wineryRepresentativeSchema.optional(),
});

// Grape validation
export const grapeSchema = z.object({
  variety: z.string().min(1, "Variedad requerida"),
  percentage: z.number().min(0).max(100),
  origin: z.string().optional(),
});

// Wine Form validation
export const wineFormSchema = z
  .object({
    upc: z.string().min(1, "UPC requerido"),
    wineCollectionName: z.string().min(2, "Nombre de la colección requerido"),
    country: z.string().min(2, "País requerido"),
    wineType: z.string().min(1, "Tipo de vino requerido"),
    bottleSize: z.string().min(1, "Tamaño de botella requerido"),
    wineColour: z.string().min(1, "Color del vino requerido"),
    alcoholLevel: z.string().min(1, "Nivel de alcohol requerido"),
    controlledDesignationOfOrigin: z.string(),
    grapes: z.array(grapeSchema).min(1, "Debe haber al menos una uva"),
    residualSugar: z.string(),
    isPublished: z.boolean(),
  })
  .refine(
    (data) => {
      const totalPercentage = data.grapes.reduce(
        (sum, grape) => sum + grape.percentage,
        0
      );
      return Math.abs(totalPercentage - 100) < 0.01; // Allow small floating point differences
    },
    {
      message: "Los porcentajes de uvas deben sumar 100%",
      path: ["grapes"],
    }
  );

// Authentication schemas
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const signupSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  displayName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
});

// Type exports for TypeScript inference
export type WineryFormInput = z.infer<typeof wineryFormSchema>;
export type WineFormInput = z.infer<typeof wineFormSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
