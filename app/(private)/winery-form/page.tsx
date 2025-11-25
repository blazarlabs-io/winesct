"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/contexts/AuthContext";
import { getWineryByUserId, saveWinery } from "@/lib/firebase/firestore";
import { uploadImage, getWineryLogoPath } from "@/lib/firebase/storage";
import {
  wineryFormSchema,
  type WineryFormInput,
} from "@/lib/validations/schemas";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPicker } from "@/components/shared/MapPicker";
import { ImageUploader } from "@/components/shared/ImageUploader";
import { Loader2, MapPin } from "lucide-react";
import type { WineryGeneralInfo, CoordinateInterface } from "@/lib/types";
import Link from "next/link";

const EU_CERTIFICATIONS = [
  "PDO (Denominación de Origen Protegida)",
  "PGI (Indicación Geográfica Protegida)",
  "Organic (Orgánico)",
  "Biodynamic (Biodinámico)",
  "Vegan",
  "ISO 14001",
  "HACCP",
];

export default function WineryFormPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [existingWinery, setExistingWinery] =
    useState<WineryGeneralInfo | null>(null);
  const [selectedCertifications, setSelectedCertifications] = useState<
    string[]
  >([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<WineryFormInput>({
    resolver: zodResolver(wineryFormSchema),
    defaultValues: {
      name: "",
      foundedOn: "",
      collections: "",
      vineyardsSurface: "",
      noOfBottlesProducedPerYear: "",
      grapeVarieties: "",
      wineryHeadquarters: {
        latitude: 47.009435,
        longitude: 28.834356,
        address: "",
      },
      wineryRepresentative: {
        name: "",
        email: "",
        phone: "",
      },
      certifications: [],
    },
  });

  const watchedCoordinates = watch("wineryHeadquarters");
  const defaultCoordinates = {
    latitude: 47.009435,
    longitude: 28.834356,
    address: "",
  };
  useEffect(() => {
    if (user) {
      loadWineryData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadWineryData = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const winery = await getWineryByUserId(user.uid);

      if (winery) {
        setExistingWinery(winery);
        setSelectedCertifications(winery.certifications || []);

        // Set form values
        setValue("name", winery.name);
        setValue("foundedOn", winery.foundedOn);
        setValue("collections", winery.collections);
        setValue("vineyardsSurface", winery.vineyardsSurface);
        setValue(
          "noOfBottlesProducedPerYear",
          winery.noOfBottlesProducedPerYear
        );
        setValue("grapeVarieties", winery.grapeVarieties);
        setValue(
          "wineryHeadquarters",
          winery.wineryHeadquarters || defaultCoordinates
        );
        setValue("wineryRepresentative", winery.wineryRepresentative);
        setValue("certifications", winery.certifications);
      }
    } catch (error) {
      console.error("Error loading winery:", error);
      toast({
        title: "Error",
        description: "Error loading winery information",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMapSelect = (coordinates: CoordinateInterface) => {
    setValue("wineryHeadquarters", coordinates);
    setShowMapPicker(false);
  };

  const onSubmit = async (data: WineryFormInput) => {
    if (!user) return;

    setIsSaving(true);
    try {
      let logoUrl = existingWinery?.logo || "";

      // Upload logo if new file selected
      if (logoFile) {
        const wineryId = existingWinery?.id || user.uid;
        const logoPath = getWineryLogoPath(wineryId, logoFile.name);
        logoUrl = await uploadImage(logoPath, logoFile);
      }

      const wineryId = existingWinery?.id || user.uid;

      // Build winery data object with only provided fields (no undefined values)
      const wineryData: Partial<WineryGeneralInfo> = {
        id: wineryId,
        userId: user.uid,
        name: data.name,
        lastUpdated: new Date().toISOString(),
      };

      // Only include logo if it has a value (not empty string or undefined)
      if (logoUrl && logoUrl.trim()) {
        wineryData.logo = logoUrl;
      }

      // Only include optional fields if they have values
      if (data.foundedOn && data.foundedOn.trim()) {
        wineryData.foundedOn = data.foundedOn;
      }
      if (data.collections && data.collections.trim()) {
        wineryData.collections = data.collections;
      }
      if (data.vineyardsSurface && data.vineyardsSurface.trim()) {
        wineryData.vineyardsSurface = data.vineyardsSurface;
      }
      if (
        data.noOfBottlesProducedPerYear &&
        data.noOfBottlesProducedPerYear.trim()
      ) {
        wineryData.noOfBottlesProducedPerYear = data.noOfBottlesProducedPerYear;
      }
      if (data.grapeVarieties && data.grapeVarieties.trim()) {
        wineryData.grapeVarieties = data.grapeVarieties;
      }
      if (data.wineryHeadquarters && data.wineryHeadquarters.address) {
        wineryData.wineryHeadquarters = data.wineryHeadquarters;
      }
      if (data.wineryRepresentative) {
        const rep = data.wineryRepresentative;
        // Only include representative if at least name is provided
        if (rep.name && rep.name.trim()) {
          wineryData.wineryRepresentative = {
            name: rep.name || "",
            email: rep.email || "",
            phone: rep.phone || "",
          };
        }
      }
      if (selectedCertifications.length > 0) {
        wineryData.certifications = selectedCertifications;
      }

      await saveWinery(wineryId, wineryData);

      toast({
        title: "Success",
        description: "Winery information saved successfully",
      });

      router.push("/home");
    } catch (error) {
      console.error("Error saving winery:", error);
      toast({
        title: "Error",
        description: "Error saving winery information",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Winery Information</h1>
            <p className="text-muted-foreground">
              Complete your winery information
            </p>
          </div>
          <Link href="/home">
            <Button variant="outline">Back</Button>
          </Link>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="production">Production</TabsTrigger>
              <TabsTrigger value="location">Location</TabsTrigger>
              <TabsTrigger value="representative">Representative</TabsTrigger>
            </TabsList>

            {/* General Info Tab */}
            <TabsContent value="general" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>General Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Winery Name *</Label>
                    <Input
                      id="name"
                      {...register("name")}
                      placeholder="e.g., Torres Family Winery"
                    />
                    {errors.name && (
                      <p className="text-sm text-destructive">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="foundedOn">Year Founded</Label>
                    <Input
                      id="foundedOn"
                      {...register("foundedOn")}
                      placeholder="e.g., 1870"
                    />
                    {errors.foundedOn && (
                      <p className="text-sm text-destructive">
                        {errors.foundedOn.message}
                      </p>
                    )}
                  </div>

                  <ImageUploader
                    currentImageUrl={existingWinery?.logo}
                    onImageChange={(file) => setLogoFile(file)}
                    label="Winery Logo"
                  />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Production Tab */}
            <TabsContent value="production" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Production Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="collections">Number of Collections</Label>
                    <Input
                      id="collections"
                      {...register("collections")}
                      placeholder="e.g., 12"
                    />
                    {errors.collections && (
                      <p className="text-sm text-destructive">
                        {errors.collections.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vineyardsSurface">
                      Vineyards Surface (hectares)
                    </Label>
                    <Input
                      id="vineyardsSurface"
                      {...register("vineyardsSurface")}
                      placeholder="e.g., 1200"
                    />
                    {errors.vineyardsSurface && (
                      <p className="text-sm text-destructive">
                        {errors.vineyardsSurface.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="noOfBottlesProducedPerYear">
                      Number of Bottles Produced Per Year
                    </Label>
                    <Input
                      id="noOfBottlesProducedPerYear"
                      {...register("noOfBottlesProducedPerYear")}
                      placeholder="e.g., 500000"
                    />
                    {errors.noOfBottlesProducedPerYear && (
                      <p className="text-sm text-destructive">
                        {errors.noOfBottlesProducedPerYear.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="grapeVarieties">
                      Grape Varieties (comma separated)
                    </Label>
                    <Input
                      id="grapeVarieties"
                      {...register("grapeVarieties")}
                      placeholder="e.g., Tempranillo, Garnacha, Cabernet Sauvignon"
                    />
                    {errors.grapeVarieties && (
                      <p className="text-sm text-destructive">
                        {errors.grapeVarieties.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Certifications</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {EU_CERTIFICATIONS.map((cert) => (
                        <label
                          key={cert}
                          className="flex items-center space-x-2 rounded-md border p-2 hover:bg-accent cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedCertifications.includes(cert)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCertifications([
                                  ...selectedCertifications,
                                  cert,
                                ]);
                              } else {
                                setSelectedCertifications(
                                  selectedCertifications.filter(
                                    (c) => c !== cert
                                  )
                                );
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-sm">{cert}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Location Tab */}
            <TabsContent value="location" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Headquarters Location</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Coordinates and Address</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={
                          watchedCoordinates?.address ||
                          `${watchedCoordinates?.latitude.toFixed(
                            4
                          )}, ${watchedCoordinates?.longitude.toFixed(4)}`
                        }
                        readOnly
                        placeholder="Select location on map"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowMapPicker(true)}
                      >
                        <MapPin className="mr-2 h-4 w-4" />
                        Select on Map
                      </Button>
                    </div>
                    {errors.wineryHeadquarters && (
                      <p className="text-sm text-destructive">
                        {errors.wineryHeadquarters.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Lat: {watchedCoordinates?.latitude.toFixed(6)}, Lng:{" "}
                      {watchedCoordinates?.longitude.toFixed(6)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Representative Tab */}
            <TabsContent value="representative" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Winery Representative</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="representativeName">Name</Label>
                    <Input
                      id="representativeName"
                      {...register("wineryRepresentative.name")}
                      placeholder="Representative name"
                    />
                    {errors.wineryRepresentative?.name && (
                      <p className="text-sm text-destructive">
                        {errors.wineryRepresentative.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="representativeEmail">Email</Label>
                    <Input
                      id="representativeEmail"
                      type="email"
                      {...register("wineryRepresentative.email")}
                      placeholder="email@example.com"
                    />
                    {errors.wineryRepresentative?.email && (
                      <p className="text-sm text-destructive">
                        {errors.wineryRepresentative.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="representativePhone">Phone</Label>
                    <Input
                      id="representativePhone"
                      {...register("wineryRepresentative.phone")}
                      placeholder="+1 123 456 7890"
                    />
                    {errors.wineryRepresentative?.phone && (
                      <p className="text-sm text-destructive">
                        {errors.wineryRepresentative.phone.message}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Submit Button */}
          <div className="mt-6 flex justify-end gap-4">
            <Link href="/home">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Information
            </Button>
          </div>
        </form>

        {/* Map Picker Modal */}
        {showMapPicker && (
          <MapPicker
            initialCoordinates={watchedCoordinates}
            onSelect={handleMapSelect}
            onClose={() => setShowMapPicker(false)}
          />
        )}
      </div>
    </div>
  );
}
