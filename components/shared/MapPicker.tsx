"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CoordinateInterface } from "@/lib/types";
import { X, MapPin } from "lucide-react";

interface MapPickerProps {
  initialCoordinates?: CoordinateInterface;
  onSelect: (coordinates: CoordinateInterface) => void;
  onClose: () => void;
}

export function MapPicker({
  initialCoordinates,
  onSelect,
  onClose,
}: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const initialCoordsRef = useRef(initialCoordinates);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Update ref when initialCoordinates changes (for remount scenarios)
  useEffect(() => {
    initialCoordsRef.current = initialCoordinates;
  }, [initialCoordinates]);

  // Define updateCoordinates before useEffect
  const updateCoordinates = useCallback(
    async (
      latLng: google.maps.LatLng,
      geocoderInstance?: google.maps.Geocoder
    ) => {
      const latitude = latLng.lat();
      const longitude = latLng.lng();

      // Reverse geocode to get address
      let address = "";
      const geocoderToUse = geocoderInstance || geocoderRef.current;
      if (geocoderToUse) {
        try {
          const results = await geocoderToUse.geocode({
            location: { lat: latitude, lng: longitude },
          });

          if (results.results[0]) {
            address = results.results[0].formatted_address;
          }
        } catch (error) {
          console.error("Error geocoding:", error);
        }
      }

      onSelect({
        latitude,
        longitude,
        address,
      });
    },
    [onSelect]
  );

  // Initialize map
  useEffect(() => {
    let isMounted = true;

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.error("Google Maps API key is not set");
      setIsLoading(false);
      return;
    }

    // Initialize map using new functional API
    const initializeMap = async () => {
      try {
        if (!isMounted || !mapRef.current || mapInstanceRef.current) {
          if (!isMounted) setIsLoading(false);
          return;
        }

        // Load Google Maps script with API key (without loading=async for compatibility)
        const existingScript = document.querySelector(
          `script[src*="maps.googleapis.com"]`
        );
        if (!existingScript) {
          const script = document.createElement("script");
          script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
          script.async = true;
          script.defer = true;

          await new Promise<void>((resolve, reject) => {
            script.onload = () => {
              // Wait a bit more to ensure google.maps is fully initialized
              setTimeout(() => {
                if (
                  typeof window.google !== "undefined" &&
                  typeof window.google.maps !== "undefined" &&
                  typeof window.google.maps.Map === "function"
                ) {
                  resolve();
                } else {
                  // Retry checking
                  const checkInterval = setInterval(() => {
                    if (
                      typeof window.google !== "undefined" &&
                      typeof window.google.maps !== "undefined" &&
                      typeof window.google.maps.Map === "function"
                    ) {
                      clearInterval(checkInterval);
                      resolve();
                    }
                  }, 50);

                  // Timeout after 10 seconds
                  setTimeout(() => {
                    clearInterval(checkInterval);
                    reject(new Error("Google Maps failed to initialize"));
                  }, 10000);
                }
              }, 100);
            };
            script.onerror = () =>
              reject(new Error("Failed to load Google Maps script"));
            document.head.appendChild(script);
          });
        } else {
          // Script already exists, wait for it to be ready
          let retries = 0;
          while (
            (typeof window.google === "undefined" ||
              typeof window.google.maps === "undefined" ||
              typeof window.google.maps.Map !== "function") &&
            retries < 100
          ) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            retries++;
          }

          if (
            typeof window.google === "undefined" ||
            typeof window.google.maps === "undefined" ||
            typeof window.google.maps.Map !== "function"
          ) {
            throw new Error("Google Maps API is not available");
          }
        }

        // Default center: Europe (Paris)
        const defaultCenter = initialCoordsRef.current
          ? {
              lat: initialCoordsRef.current.latitude,
              lng: initialCoordsRef.current.longitude,
            }
          : { lat: 48.8566, lng: 2.3522 };

        // Double-check that ref and component are still mounted
        if (!isMounted || !mapRef.current) {
          setIsLoading(false);
          return;
        }

        const newMap = new google.maps.Map(mapRef.current, {
          center: defaultCenter,
          zoom: 8,
          mapTypeControl: true,
          streetViewControl: false,
          mapTypeId: google.maps.MapTypeId.HYBRID,
        });

        const newGeocoder = new google.maps.Geocoder();
        geocoderRef.current = newGeocoder;
        mapInstanceRef.current = newMap;

        // Add marker if initial coordinates provided
        if (initialCoordsRef.current && isMounted) {
          const newMarker = new google.maps.Marker({
            position: defaultCenter,
            map: newMap,
            draggable: true,
          });
          markerRef.current = newMarker;

          // Add click listener for marker
          newMarker.addListener("dragend", () => {
            if (!isMounted) return;
            const position = newMarker.getPosition();
            if (position) {
              updateCoordinates(position, newGeocoder);
            }
          });
        }

        // Add click listener to map
        newMap.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            // Remove existing marker
            if (markerRef.current) {
              markerRef.current.setMap(null);
            }

            // Add new marker
            const newMarker = new google.maps.Marker({
              position: e.latLng,
              map: newMap,
              draggable: true,
            });
            markerRef.current = newMarker;
            updateCoordinates(e.latLng, newGeocoder);

            // Make marker draggable
            newMarker.addListener("dragend", () => {
              const position = newMarker.getPosition();
              if (position) {
                updateCoordinates(position, newGeocoder);
              }
            });
          }
        });

        if (isMounted) {
          setIsLoading(false);
        }
      } catch (error: unknown) {
        console.error("Error loading Google Maps:", error);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    // Small delay to ensure DOM is ready
    const timeoutId = setTimeout(() => {
      initializeMap();
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      // Cleanup map instance
      if (mapInstanceRef.current) {
        // Google Maps doesn't have a destroy method, but we can clear the ref
        mapInstanceRef.current = null;
      }
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount - initialCoordinates is stored in ref

  const handleSearch = async () => {
    if (!geocoderRef.current || !mapInstanceRef.current || !searchQuery.trim())
      return;

    try {
      const results = await geocoderRef.current.geocode({
        address: searchQuery,
      });
      if (results.results[0]) {
        const location = results.results[0].geometry.location;
        mapInstanceRef.current.setCenter(location);
        mapInstanceRef.current.setZoom(12);

        // Remove existing marker
        if (markerRef.current) {
          markerRef.current.setMap(null);
        }

        // Add new marker
        const newMarker = new google.maps.Marker({
          position: location,
          map: mapInstanceRef.current,
          draggable: true,
        });
        markerRef.current = newMarker;

        // Add drag listener
        newMarker.addListener("dragend", () => {
          const position = newMarker.getPosition();
          if (position) {
            updateCoordinates(position, geocoderRef.current || undefined);
          }
        });

        await updateCoordinates(location, geocoderRef.current);
      }
    } catch (error) {
      console.error("Error searching location:", error);
    }
  };

  const handleConfirm = () => {
    if (markerRef.current) {
      const position = markerRef.current.getPosition();
      if (position) {
        updateCoordinates(position);
      }
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Select Location
              </CardTitle>
              <CardDescription>
                Click on the map or search for an address
              </CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search bar */}
          <div className="flex gap-2">
            <Input
              placeholder="Search address (e.g., Paris, France)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
            />
            <Button onClick={handleSearch} disabled={isLoading}>
              Search
            </Button>
          </div>

          {/* Map container */}
          <div className="relative h-96 w-full overflow-hidden rounded-lg border">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <p className="text-muted-foreground">Loading map...</p>
              </div>
            )}
            <div ref={mapRef} className="h-full w-full" />
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleConfirm}>Confirm</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
