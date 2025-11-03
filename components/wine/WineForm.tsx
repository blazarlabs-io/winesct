"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/contexts/AuthContext";
import { getWineryByUserId } from "@/lib/firebase/firestore";
import { saveWine } from "@/lib/firebase/firestore";
import {
  uploadImage,
  getWineImagePath,
  uploadFile,
  getQRCodePath,
} from "@/lib/firebase/storage";
import QRCode from "qrcode";
import { wineFormSchema, type WineFormInput } from "@/lib/validations/schemas";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImageUploader } from "@/components/shared/ImageUploader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, Trash2, ChevronRight, ChevronLeft } from "lucide-react";
import type { Wine } from "@/lib/types";

const COUNTRIES = [
  { code: "ES", name: "España" },
  { code: "FR", name: "Francia" },
  { code: "IT", name: "Italia" },
  { code: "PT", name: "Portugal" },
  { code: "DE", name: "Alemania" },
  { code: "AT", name: "Austria" },
  { code: "GR", name: "Grecia" },
  { code: "HR", name: "Croacia" },
  { code: "HU", name: "Hungría" },
  { code: "RO", name: "Rumanía" },
];

const WINE_TYPES = ["Still", "Sparkling", "Fortified"];
const WINE_COLORS = ["Red", "White", "Rosé"];
const BOTTLE_SIZES = ["375ml", "500ml", "750ml", "1L", "1.5L", "3L"];

interface WineFormProps {
  wineId?: string;
  initialData?: Wine;
}

export function WineForm({ wineId, initialData }: WineFormProps) {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [hasUserClickedSave, setHasUserClickedSave] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
  } = useForm<WineFormInput>({
    resolver: zodResolver(wineFormSchema),
    defaultValues: initialData
      ? {
          upc: initialData.upc,
          wineCollectionName: initialData.wineCollectionName,
          country: initialData.country,
          wineType: initialData.wineType,
          bottleSize: initialData.bottleSize,
          wineColour: initialData.wineColour,
          alcoholLevel: initialData.alcoholLevel,
          controlledDesignationOfOrigin:
            initialData.controlledDesignationOfOrigin,
          grapes: initialData.grapes,
          residualSugar: initialData.residualSugar,
          isPublished: initialData.isPublished,
        }
      : {
          grapes: [{ variety: "", percentage: 100 }],
          isPublished: false,
        },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "grapes",
  });

  const watchedGrapes = watch("grapes");
  const totalPercentage = watchedGrapes.reduce(
    (sum, grape) => sum + (grape.percentage || 0),
    0
  );

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async (data: WineFormInput) => {
    // Only allow submission if user explicitly clicked the save button
    if (!hasUserClickedSave) {
      console.log(
        "⚠️ Form submission prevented - user did not click save button"
      );
      return;
    }

    if (!user) return;

    setIsSaving(true);
    try {
      const winery = await getWineryByUserId(user.uid);
      if (!winery) {
        toast({
          title: "Error",
          description: "You must complete your winery information first",
          variant: "destructive",
        });
        router.push("/winery-form");
        return;
      }

      let imageUrl = initialData?.wineImageUrl || "";

      // Generate wine ID first (use existing ID if editing, otherwise generate new)
      const newWineId = wineId || initialData?.id || `wine_${Date.now()}`;
      const isUpdate = !!(wineId || initialData?.id);

      // Upload image if new file selected
      if (imageFile) {
        const imagePath = getWineImagePath(newWineId, imageFile.name);
        imageUrl = await uploadImage(imagePath, imageFile);
      }

      // Generate QR code in the client
      // Only generate QR code for new wines or if explicitly needed
      let qrCodeUrl = initialData?.qrCodeUrl || "";

      // Only generate new QR code if this is a new wine (no existing QR code)
      if (!qrCodeUrl || !isUpdate) {
        const baseUrl =
          process.env.NEXT_PUBLIC_BASE_URL || window.location.origin;
        const wineUrl = `${baseUrl}/wine/${newWineId}`;

        // Generate QR code as data URL (canvas)
        const qrDataUrl = await QRCode.toDataURL(wineUrl, {
          width: 512,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });

        // Convert data URL to Blob
        const response = await fetch(qrDataUrl);
        const blob = await response.blob();

        // Upload QR code to Firebase Storage
        const qrPath = getQRCodePath(newWineId);
        qrCodeUrl = await uploadFile(qrPath, blob, {
          contentType: "image/png",
        });
      }

      // Verify user is authenticated before proceeding
      if (!user || !user.uid) {
        throw new Error("User not authenticated");
      }

      console.log("🔍 Preparing wine data:", {
        userId: user.uid,
        wineId: newWineId,
        hasWinery: !!winery,
        wineryId: winery?.id,
      });

      const wineData: Partial<Wine> = {
        id: newWineId,
        upc: data.upc,
        wineryName: winery.name,
        wineryId: winery.id,
        ownerUserId: user.uid, // ALWAYS use current user's UID for security rules
        wineCollectionName: data.wineCollectionName,
        country: data.country,
        wineType: data.wineType,
        bottleSize: data.bottleSize,
        wineColour: data.wineColour,
        alcoholLevel: data.alcoholLevel,
        controlledDesignationOfOrigin: data.controlledDesignationOfOrigin,
        wineImageUrl: imageUrl,
        qrCodeUrl,
        grapes: data.grapes,
        blendIngredients: {
          grapes: data.grapes,
        },
        residualSugar: data.residualSugar,
        isPublished: data.isPublished,
      };

      console.log("📦 Wine data prepared:", {
        wineId: newWineId,
        ownerUserId: wineData.ownerUserId,
        allFields: Object.keys(wineData),
        isUpdate,
      });

      await saveWine(newWineId, wineData, isUpdate);

      toast({
        title: "Success",
        description: "Wine saved successfully",
      });

      // Reset the flag after successful save
      setHasUserClickedSave(false);
      router.push("/home");
    } catch (error) {
      console.error("Error saving wine:", error);
      toast({
        title: "Error",
        description: "Error saving wine",
        variant: "destructive",
      });
      // Reset the flag on error too
      setHasUserClickedSave(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        {initialData && (
          <div className="mb-4">
            <h1 className="text-2xl font-bold">Edit Wine</h1>
            <p className="text-muted-foreground">
              {initialData.wineCollectionName}
            </p>
          </div>
        )}
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                    step === currentStep
                      ? "border-primary bg-primary text-primary-foreground"
                      : step < currentStep
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted text-muted-foreground"
                  }`}
                >
                  {step}
                </div>
                {step < 4 && (
                  <div
                    className={`h-1 w-20 md:w-32 ${
                      step < currentStep ? "bg-primary" : "bg-muted"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between text-sm text-muted-foreground">
            <span>Basic Info</span>
            <span>Technical</span>
            <span>Grapes</span>
            <span>Media</span>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Only proceed if the submit was triggered by the actual button
            const submitEvent = e.nativeEvent as SubmitEvent;
            const submitter = submitEvent.submitter;
            if (
              submitter &&
              submitter instanceof HTMLButtonElement &&
              submitter.type === "submit"
            ) {
              setHasUserClickedSave(true);
              handleSubmit(onSubmit)(e);
            } else {
              console.log(
                "⚠️ Form submission prevented - not triggered by submit button"
              );
            }
          }}
          onKeyDown={(e) => {
            // Prevent form submission on Enter key unless it's the submit button
            if (e.key === "Enter" && e.target instanceof HTMLButtonElement) {
              const isSubmitButton = e.target.type === "submit";
              if (!isSubmitButton) {
                e.preventDefault();
                e.stopPropagation();
              }
            } else if (
              e.key === "Enter" &&
              !(e.target instanceof HTMLButtonElement)
            ) {
              // Prevent Enter key from submitting form in input fields
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Enter the basic wine data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="upc">UPC (Universal Code) *</Label>
                  <Input
                    id="upc"
                    {...register("upc")}
                    placeholder="1234567890123"
                  />
                  {errors.upc && (
                    <p className="text-sm text-destructive">
                      {errors.upc.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="wineCollectionName">Collection Name *</Label>
                  <Input
                    id="wineCollectionName"
                    {...register("wineCollectionName")}
                    placeholder="e.g., Special Reserve 2018"
                  />
                  {errors.wineCollectionName && (
                    <p className="text-sm text-destructive">
                      {errors.wineCollectionName.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">Country *</Label>
                    <Select
                      onValueChange={(value) => setValue("country", value)}
                      defaultValue={watch("country")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a country" />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRIES.map((country) => (
                          <SelectItem key={country.code} value={country.code}>
                            {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.country && (
                      <p className="text-sm text-destructive">
                        {errors.country.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="wineType">Wine Type *</Label>
                    <Select
                      onValueChange={(value) => setValue("wineType", value)}
                      defaultValue={watch("wineType")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                      <SelectContent>
                        {WINE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.wineType && (
                      <p className="text-sm text-destructive">
                        {errors.wineType.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="wineColour">Color *</Label>
                    <Select
                      onValueChange={(value) => setValue("wineColour", value)}
                      defaultValue={watch("wineColour")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a color" />
                      </SelectTrigger>
                      <SelectContent>
                        {WINE_COLORS.map((color) => (
                          <SelectItem key={color} value={color}>
                            {color}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.wineColour && (
                      <p className="text-sm text-destructive">
                        {errors.wineColour.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bottleSize">Bottle Size *</Label>
                    <Select
                      onValueChange={(value) => setValue("bottleSize", value)}
                      defaultValue={watch("bottleSize")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a size" />
                      </SelectTrigger>
                      <SelectContent>
                        {BOTTLE_SIZES.map((size) => (
                          <SelectItem key={size} value={size}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.bottleSize && (
                      <p className="text-sm text-destructive">
                        {errors.bottleSize.message}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Technical Details */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Technical Details</CardTitle>
                <CardDescription>
                  Technical information about the wine
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="alcoholLevel">Alcohol Level (ABV %) *</Label>
                  <Input
                    id="alcoholLevel"
                    {...register("alcoholLevel")}
                    placeholder="e.g., 14.5"
                    type="number"
                    step="0.1"
                  />
                  {errors.alcoholLevel && (
                    <p className="text-sm text-destructive">
                      {errors.alcoholLevel.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="residualSugar">Residual Sugar (g/L)</Label>
                  <Input
                    id="residualSugar"
                    {...register("residualSugar")}
                    placeholder="e.g., 2.5"
                    type="number"
                    step="0.1"
                  />
                  {errors.residualSugar && (
                    <p className="text-sm text-destructive">
                      {errors.residualSugar.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="controlledDesignationOfOrigin">
                    Controlled Designation of Origin
                  </Label>
                  <Input
                    id="controlledDesignationOfOrigin"
                    {...register("controlledDesignationOfOrigin")}
                    placeholder="e.g., DO Rioja, AOC Bordeaux"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Grapes & Blend */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Grape Composition</CardTitle>
                <CardDescription>
                  Define grape varieties and their percentages
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <div className="flex-1 space-y-2">
                      <Label>Grape Variety</Label>
                      <Input
                        {...register(`grapes.${index}.variety`)}
                        placeholder="e.g., Tempranillo"
                      />
                    </div>
                    <div className="w-32 space-y-2">
                      <Label>Percentage (%)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        {...register(`grapes.${index}.percentage`, {
                          valueAsNumber: true,
                        })}
                        placeholder="100"
                      />
                    </div>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="mt-8"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append({ variety: "", percentage: 0 })}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Grape
                </Button>

                <div className="rounded-md border p-4">
                  <p className="text-sm font-medium">
                    Total: {totalPercentage.toFixed(1)}%
                  </p>
                  {totalPercentage !== 100 && (
                    <p className="text-sm text-destructive">
                      Percentages must add up to exactly 100%
                    </p>
                  )}
                </div>

                {errors.grapes && (
                  <p className="text-sm text-destructive">
                    {errors.grapes.message}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 4: Media */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Wine Image</CardTitle>
                <CardDescription>Upload a wine image</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ImageUploader
                  currentImageUrl={initialData?.wineImageUrl}
                  onImageChange={(file) => setImageFile(file)}
                  label="Wine Image"
                />

                <div className="space-y-2">
                  <Label htmlFor="isPublished">Publish in Explorer</Label>
                  <div className="flex items-center space-x-2">
                    <input
                      id="isPublished"
                      type="checkbox"
                      {...register("isPublished")}
                      className="rounded"
                    />
                    <span className="text-sm text-muted-foreground">
                      Make visible in public explorer
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Buttons */}
          <div className="mt-6 flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button type="button" onClick={nextStep}>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSaving}
                onClick={() => {
                  // Mark that user explicitly clicked the save button
                  setHasUserClickedSave(true);
                  // The form's onSubmit will handle the actual submission
                }}
              >
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {initialData ? "Update Wine" : "Save Wine"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
